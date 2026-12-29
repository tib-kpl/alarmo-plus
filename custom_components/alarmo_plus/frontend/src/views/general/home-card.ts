import { css, html, LitElement, nothing, PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { localize } from '../../../localize/localize';
import { fetchAreas, fetchSensorHealth, fetchSensors, SensorHealth } from '../../data/websockets';
import { byDevice } from '../../common/health';
import { alarmStyle, tint } from '../../common/alarm-style';
import { commonStyle } from '../../styles';
import { Dictionary, HomeAssistant } from '../../types';

type Kind = 'trigger' | 'arming' | 'failure' | 'automation' | 'other';
type Filter = 'all' | Kind;

type LogEntry = {
  when: number;
  name?: string;
  state?: string;
  message?: string;
  entity_id?: string;
};

type Item = {
  when: number;
  kind: Kind;
  icon: string;
  color: string;
  tint: string;
  title: string;
  sub: string;
  zone: string;
};

const GREEN = 'var(--success-color, #2e9e4f)';
const RED = 'var(--error-color, #d93025)';
const ORANGE = '#ef6c00';
const BLUE = '#1e88e5';
const GREY = 'var(--secondary-text-color, #727272)';

// arm modes in the order they are offered, with their supported_features bit
const MODES: [string, number][] = [
  ['armed_away', 2],
  ['armed_home', 1],
  ['armed_night', 4],
  ['armed_vacation', 32],
  ['armed_custom_bypass', 16],
];

const HOUR = 3600 * 1000;
const PAGE = 8;

@customElement('alarm-home-card')
export class AlarmHomeCard extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;

  @state() private range: 'day' | 'week' = 'day';
  @state() private filter: Filter = 'all';
  @state() private entries?: LogEntry[];
  @state() private failed = false;
  @state() private limit = PAGE;
  @state() private health: Dictionary<SensorHealth> = {};
  @state() private sensorIds: string[] = [];
  @state() private highlight?: number;
  @state() private picked?: number;
  @state() private code = '';
  @state() private busy?: string;
  @state() private feedback?: { text: string; error: boolean };
  @state() private names: Record<string, string> = {};
  @state() private disabledIds: string[] = [];

  private unsubscribeActivity?: Promise<() => void>;
  private reloadTimer?: number;
  private ticker?: number;

  private unsubscribe?: Promise<() => void>;

  private signature = '';

  private t(key: string, ...args: any[]) {
    return localize(`panels.general.cards.home.${key}`, this.hass.language, ...args);
  }

  private alarmEntities(): string[] {
    return Object.keys(this.hass.states).filter(
      id => id.startsWith('alarm_control_panel.') && 'bypassed_sensors' in this.hass.states[id].attributes
    );
  }

  private async load() {
    const ids = this.alarmEntities();
    try {
      this.health = await fetchSensorHealth(this.hass);
      const sensors = Object.entries(await fetchSensors(this.hass));
      this.sensorIds = sensors.filter(([, e]) => e.enabled !== false).map(([id]) => id);
      this.disabledIds = sensors.filter(([, e]) => e.enabled === false).map(([id]) => id);
    } catch (_e) {
      this.health = {};
    }
    try {
      // the area names, without the "Alarmo" of the entity names
      const [entities, areas] = await Promise.all([
        this.hass.callWS({ type: 'alarmo_plus/entities' }) as Promise<{ entity_id: string; area_id: string }[]>,
        fetchAreas(this.hass),
      ]);
      const names: Record<string, string> = {};
      entities.filter(e => areas[e.area_id]).forEach(e => (names[e.entity_id] = areas[e.area_id].name));
      this.names = names;
    } catch (_e) {
      this.names = {};
    }
    if (!ids.length) {
      this.entries = [];
      return;
    }
    const end = new Date();
    const start = new Date(end.getTime() - (this.range == 'day' ? 24 * HOUR : 7 * 24 * HOUR));
    try {
      const res = (await this.hass.callWS({
        type: 'logbook/get_events',
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        entity_ids: ids,
      })) as LogEntry[];
      this.entries = res
        .map(e => ({ ...e, when: typeof e.when === 'number' ? e.when * (e.when < 1e11 ? 1000 : 1) : Date.parse(String(e.when)) }))
        .sort((a, b) => b.when - a.when)
        .slice(0, 500);
      this.failed = false;
    } catch (_e) {
      this.failed = true;
      this.entries = [];
    }
  }

  firstUpdated() {
    this.load();
    this.subscribe();
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.subscribe();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.unsubscribe?.then(unsub => unsub()).catch(() => undefined);
    this.unsubscribe = undefined;
    this.unsubscribeActivity?.then(unsub => unsub()).catch(() => undefined);
    this.unsubscribeActivity = undefined;
    clearTimeout(this.reloadTimer);
    clearInterval(this.ticker);
    this.ticker = undefined;
  }

  /** a refused command only shows as an event: say why it was refused */
  private subscribe() {
    if (this.unsubscribe || !this.hass) return;
    this.unsubscribe = this.hass.connection.subscribeEvents((ev: any) => this.onFailure(ev.data || {}), 'alarmo_failed_to_arm');
    this.unsubscribe.catch(() => (this.unsubscribe = undefined));
    // an action or a notification reports a moment after the alarm changed
    this.unsubscribeActivity = this.hass.connection.subscribeEvents(() => {
      clearTimeout(this.reloadTimer);
      this.reloadTimer = window.setTimeout(() => this.load(), 800);
    }, 'alarmo_plus_activity');
    this.unsubscribeActivity.catch(() => (this.unsubscribeActivity = undefined));
  }

  private onFailure(data: { entity_id?: string; reason?: string; sensors?: string[] }) {
    if (!data.entity_id || !this.alarmEntities().includes(data.entity_id)) return;
    const area = this.areaName(data.entity_id);
    const sensors = (data.sensors || []).map(e => this.sensorName(e)).join(', ');
    const key = data.reason == 'open_sensors' ? 'open_sensors' : data.reason == 'invalid_code' ? 'invalid_code' : 'not_allowed';
    this.feedback = { text: this.t(`control.errors.${key}`, '{area}', area, '{sensors}', sensors), error: true };
  }

  private areaName(id: string) {
    return this.names[id] || String(this.hass.states[id]?.attributes.friendly_name || id);
  }

  private get isAdmin() {
    return !!(this.hass as any).user?.is_admin;
  }

  /** an administrator needs no code; anybody else gives the code of an Alarmo user */
  private async command(id: string, mode: string) {
    const s = this.hass.states[id];
    const disarm = mode == 'disarmed';
    // HA tells whether arming needs a code, not disarming: then the server decides,
    // and says so when a code was missing
    const sendCode = !this.isAdmin && !!s.attributes.code_format && !!this.code;
    if (!this.isAdmin && !disarm && s.attributes.code_format && s.attributes.code_arm_required !== false && !this.code) {
      this.feedback = { text: this.t('control.code_needed'), error: true };
      (this.shadowRoot?.querySelector('.code') as HTMLElement | null)?.focus();
      return;
    }
    this.busy = `${id}:${mode}`;
    this.feedback = undefined;
    try {
      if (this.isAdmin) {
        await this.hass.callWS({ type: 'alarmo_plus/alarm_command', entity_id: id, command: disarm ? 'disarm' : mode });
      } else {
        const service = disarm ? 'alarm_disarm' : `alarm_arm_${mode.replace(/^armed_/, '')}`;
        await this.hass.callService('alarm_control_panel', service, { entity_id: id, ...(sendCode ? { code: this.code } : {}) });
      }
      this.code = '';
    } catch (e: any) {
      this.feedback = { text: e?.message || String(e), error: true };
    } finally {
      this.busy = undefined;
    }
  }

  protected updated(changed: PropertyValues) {
    if (!changed.has('hass') || !this.entries) return;
    // reload when the state of an alarm changes
    const signature = this.alarmEntities()
      .map(id => `${id}:${this.hass.states[id].state}:${this.hass.states[id].last_changed}`)
      .join('|');
    if (this.signature && signature !== this.signature) this.load();
    this.signature = signature;
    // count down the exit and entry delays
    const counting = this.alarmEntities().some(id => this.remaining(id) > 0);
    if (counting && !this.ticker) this.ticker = window.setInterval(() => this.requestUpdate(), 1000);
    if (!counting && this.ticker) {
      clearInterval(this.ticker);
      this.ticker = undefined;
    }
  }

  /** seconds left of the exit or entry delay of an area, 0 when none runs */
  private remaining(id: string) {
    const s = this.hass.states[id];
    if (!s || !['arming', 'pending'].includes(s.state) || !s.attributes.delay) return 0;
    const left = Number(s.attributes.delay) - (Date.now() - new Date(s.last_changed).getTime()) / 1000;
    return Math.max(0, Math.ceil(left));
  }

  private setRange(range: 'day' | 'week') {
    this.range = range;
    this.picked = undefined;
    this.limit = PAGE;
    this.load();
  }

  // ---- reading of the log -------------------------------------------------

  private stateLabel(state: string) {
    return this.hass.localize(`component.alarm_control_panel.entity_component._.state.${state}`) || state;
  }

  private sensorName(id: string) {
    const stateObj = this.hass.states[id.trim()];
    return stateObj?.attributes?.friendly_name || id.trim();
  }

  private by(name?: string) {
    return name ? localize('panels.general.cards.history.messages.by', this.hass.language, '{name}', name) : '';
  }

  private sensorsText(list?: string) {
    if (!list) return '';
    const names = list.split(',').map(e => this.sensorName(e)).join(', ');
    return localize('panels.general.cards.history.messages.sensors', this.hass.language, '{sensors}', names);
  }

  private toItem(e: LogEntry, zones: Record<string, string> = {}): Item {
    // the logbook gives no name with the state changes: take the area name the
    // activity messages of the same entity carry, else the entity's name
    const id = e.entity_id || '';
    const zone = e.name || zones[id] || this.hass.states[id]?.attributes.friendly_name || '';
    const base = { when: e.when, zone };
    const make = (kind: Kind, icon: string, color: string, title: string, sub = ''): Item => ({
      ...base, kind, icon, color, tint: tint(color), title, sub,
    });
    const m = (key: string) => localize(`panels.general.cards.history.messages.${key}`, this.hass.language);

    if (e.state) {
      const label = this.stateLabel(e.state);
      const style = alarmStyle(e.state);
      const kind: Kind = e.state == 'triggered' ? 'trigger' : e.state.startsWith('armed') || e.state == 'disarmed' ? 'arming' : 'other';
      return make(kind, style.icon, style.color, label);
    }

    const message = e.message || '';
    let match;
    if ((match = message.match(/^armed(?: (\w+))?(?: by (.+))?$/))) {
      const state = match[1] ? `armed_${match[1] == 'custom' ? 'custom_bypass' : match[1]}` : 'armed_away';
      const style = alarmStyle(state);
      return make('arming', style.icon, style.color, match[1] ? this.stateLabel(state) : m('armed'), this.by(match[2]));
    }
    if ((match = message.match(/^disarmed(?: by (.+))?$/))) return make('arming', alarmStyle('disarmed').icon, alarmStyle('disarmed').color, m('disarmed'), this.by(match[1]));
    if ((match = message.match(/^triggered(?: by (.+))?$/))) return make('trigger', alarmStyle('triggered').icon, alarmStyle('triggered').color, m('triggered'), this.sensorsText(match[1]));
    if ((match = message.match(/^failed to arm(?:, open sensors: (.+))?$/))) return make('failure', 'mdi:shield-alert', ORANGE, m('failed_to_arm'), this.sensorsText(match[1]));
    if ((match = message.match(/^(notification|action) (sent|done|failed): (.+?)(?: \(reason: (.*)\))?$/))) {
      const notification = match[1] == 'notification';
      const failed = match[2] == 'failed';
      const icon = notification ? (failed ? 'mdi:message-alert-outline' : 'mdi:message-text-outline') : failed ? 'mdi:flash-alert' : 'mdi:flash';
      const key = `${notification ? 'notification' : 'action'}_${failed ? 'failed' : 'done'}`;
      return make('automation', icon, failed ? RED : BLUE, localize(`panels.general.cards.history.messages.${key}`, this.hass.language, '{name}', match[3]), match[4] || '');
    }
    if (message == 'command not allowed in the current state') return make('other', 'mdi:cancel', GREY, m('not_allowed'));
    if (message == 'invalid or missing code') return make('failure', 'mdi:key-alert-outline', ORANGE, m('invalid_code'));
    return make('other', 'mdi:text-box-outline', GREY, message);
  }

  /** the state change and the activity message of one action: keep the message, it tells who did it */
  private items(): Item[] {
    const entries = this.entries || [];
    const messages = entries.filter(e => !e.state);
    const zones: Record<string, string> = {};
    messages.forEach(m => {
      if (m.name && m.entity_id && !zones[m.entity_id]) zones[m.entity_id] = m.name;
    });
    return entries
      .filter(
        e =>
          !e.state ||
          !['triggered', 'disarmed'].concat(['armed_home', 'armed_away', 'armed_night', 'armed_custom_bypass', 'armed_vacation']).includes(e.state) ||
          !messages.some(m => m.entity_id == e.entity_id && Math.abs(m.when - e.when) <= 5000)
      )
      .map(e => this.toItem(e, zones));
  }

  // ---- presentation -------------------------------------------------------

  private time(when: number) {
    return new Intl.DateTimeFormat(this.hass.language, { hour: '2-digit', minute: '2-digit' }).format(new Date(when));
  }

  private ago(when: number) {
    const diff = Math.round((when - Date.now()) / 60000);
    const rtf = new (Intl as any).RelativeTimeFormat(this.hass.language, { numeric: 'auto' });
    if (Math.abs(diff) < 60) return rtf.format(diff, 'minute');
    if (Math.abs(diff) < 60 * 24) return rtf.format(Math.round(diff / 60), 'hour');
    return rtf.format(Math.round(diff / 1440), 'day');
  }

  private dayLabel(when: number) {
    const day = new Date(when);
    const today = new Date();
    day.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    const diff = Math.round((day.getTime() - today.getTime()) / 86400000);
    if (diff >= -1 && diff <= 1) {
      const text = new (Intl as any).RelativeTimeFormat(this.hass.language, { numeric: 'auto' }).format(diff, 'day');
      return text.charAt(0).toUpperCase() + text.slice(1);
    }
    return new Intl.DateTimeFormat(this.hass.language, { weekday: 'long', day: 'numeric', month: 'long' }).format(day);
  }

  // ---- render -------------------------------------------------------------

  private renderHero(items: Item[]) {
    const ids = this.alarmEntities();
    const triggeredNow = ids.filter(id => this.hass.states[id].state == 'triggered');
    const lastTrigger = items.find(e => e.kind == 'trigger');
    const problems = byDevice(this.health).filter(e => ['watch', 'check', 'failed'].includes(e.status));

    // the state of each area is beside, with its buttons
    let title: string, detail: string, icon: string, color: string;
    if (triggeredNow.length) {
      title = this.t('hero.triggered_now');
      icon = alarmStyle('triggered').icon;
      color = alarmStyle('triggered').color;
      detail = triggeredNow.map(id => this.areaName(id)).join(' · ');
    } else if (lastTrigger) {
      title = this.t('hero.triggered_recent', '{when}', this.ago(lastTrigger.when));
      icon = 'mdi:bell-alert';
      color = ORANGE;
      detail = [lastTrigger.zone, lastTrigger.sub].filter(Boolean).join(' · ');
    } else {
      title = this.t('hero.calm');
      const first = ids.length ? alarmStyle(this.hass.states[ids[0]].state) : alarmStyle('disarmed');
      icon = problems.length ? 'mdi:shield-half-full' : first.icon;
      color = problems.length ? ORANGE : first.color;
      detail = '';
    }

    return html`
      <ha-card class="hero" style="--accent: ${color}; --tint: ${tint(color)}">
        <div class="hero-main">
          <div class="hero-icon"><ha-icon icon="${icon}"></ha-icon></div>
          <div class="hero-text">
            <div class="hero-title">${title}</div>
            ${detail ? html`<div class="hero-detail">${detail}</div>` : nothing}
            ${lastTrigger
              ? html`<ha-button class="hero-see" appearance="plain" size="small" @click=${() => this.goTo(lastTrigger.when)}>
                  ${this.t('hero.see')}
                </ha-button>`
              : nothing}
          </div>
        </div>
        ${this.renderControls()}
      </ha-card>
    `;
  }

  private async goTo(when: number) {
    this.filter = 'all';
    this.limit = 500;
    this.highlight = when;
    await this.updateComplete;
    this.shadowRoot?.getElementById(`ev-${when}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => (this.highlight = undefined), 2500);
  }

  private renderTiles() {
    const watch = byDevice(this.health).filter(e => ['watch', 'check', 'failed'].includes(e.status));
    // the sensors open now: the open_sensors attribute of an area keeps the ones
    // that blocked the last arming until its next change, closed or not
    const open = this.sensorIds.filter(id => this.hass.states[id]?.state == 'on');
    // sensors left out of the alarm: bypassed while armed, or switched off
    const bypassed = this.alarmEntities().reduce(
      (all: string[], id) => all.concat((this.hass.states[id].attributes.bypassed_sensors as string[]) || []),
      []
    );
    const aside = [...new Set([...bypassed, ...this.disabledIds])];
    // the state of each area is in the banner, with its buttons
    const tiles = [
      {
        label: this.t('tiles.to_watch'),
        value: String(watch.length),
        sub: watch.slice(0, 2).map(e => e.name).join(' · '),
        color: watch.length ? ORANGE : GREEN,
      },
      {
        label: this.t('tiles.open'),
        value: this.sensorIds.length ? `${open.length} / ${this.sensorIds.length}` : String(open.length),
        sub: open.slice(0, 2).map(e => this.sensorName(e)).join(' · '),
        color: open.length ? ORANGE : GREY,
      },
      {
        label: this.t('tiles.aside'),
        value: String(aside.length),
        sub: aside.length
          ? aside.slice(0, 2).map(e => `${this.sensorName(e)} (${this.t(bypassed.includes(e) ? 'tiles.bypassed' : 'tiles.disabled')})`).join(' · ')
          : '',
        color: aside.length ? ORANGE : GREY,
      },
    ];
    return html`
      <div class="tiles">
        ${tiles.map(
          t => html`
            <ha-card class="tile" style="--accent: ${t.color}">
              <div class="tile-label">${t.label}</div>
              <div class="tile-value">${t.value}</div>
              <div class="tile-sub">${t.sub || html`&nbsp;`}</div>
            </ha-card>
          `
        )}
        ${this.renderPresenceTile()}
      </div>
    `;
  }

  /** each presence simulation: on or off with a switch, and what it does next */
  private renderPresenceTile() {
    const sims = Object.keys(this.hass.states).filter(
      id => id.startsWith('switch.') && 'simulation_id' in this.hass.states[id].attributes
    );
    if (!sims.length) return nothing;
    const on = sims.filter(id => this.hass.states[id].state == 'on');
    return html`
      <ha-card class="tile" style="--accent: ${on.length ? BLUE : GREY}">
        <div class="tile-label">${this.t('tiles.presence')}</div>
        ${sims.map(id => {
          const a = this.hass.states[id].attributes;
          const active = this.hass.states[id].state == 'on';
          const next =
            active && a.next_event_datetime && a.next_entity_id
              ? this.t(
                  a.next_entity_state == 'off' ? 'tiles.next_off' : 'tiles.next_on',
                  '{name}',
                  this.sensorName(String(a.next_entity_id)),
                  '{time}',
                  this.time(new Date(String(a.next_event_datetime)).getTime())
                )
              : '';
          return html`
            <div class="sim">
              <div class="sim-text">
                <div class="sim-name">${a.name || a.friendly_name}</div>
                <div class="tile-sub">${active ? next || this.t('tiles.presence_on') : this.t('tiles.presence_off')}</div>
              </div>
              <ha-switch
                .checked=${active}
                .disabled=${!this.isAdmin}
                aria-label=${String(a.name || a.friendly_name)}
                @change=${(ev: Event) =>
                  this.hass.callService('switch', (ev.target as HTMLInputElement).checked ? 'turn_on' : 'turn_off', { entity_id: id })}
              ></ha-switch>
            </div>
          `;
        })}
      </ha-card>
    `;
  }

  private renderControls() {
    const ids = this.alarmEntities();
    if (!ids.length) return nothing;
    const withCode = this.isAdmin ? [] : ids.filter(id => this.hass.states[id].attributes.code_format);
    const numeric = withCode.every(id => this.hass.states[id].attributes.code_format == 'number');
    return html`
      <div class="controls">
        ${withCode.length
          ? html`
              <ha-input
                class="code"
                type="password"
                inputmode=${numeric ? 'numeric' : 'text'}
                autocomplete="off"
                label=${this.t('control.code')}
                .value=${this.code}
                @input=${(ev: Event) => (this.code = String((ev.target as HTMLInputElement).value))}
              ></ha-input>
            `
          : nothing}
        ${ids.map(id => this.renderControlRow(id))}
        ${this.feedback
          ? html`
              <div class="feedback ${this.feedback.error ? 'error' : ''}" role="alert">
                <ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${this.feedback.text}</span>
              </div>
            `
          : nothing}
      </div>
    `;
  }

  /** one area: its state, then one button per mode, the current one with its name */
  private renderControlRow(id: string) {
    const s = this.hass.states[id];
    const features = Number(s.attributes.supported_features || 0);
    // no new mode while a delay before triggering runs or the alarm sounds: disarm first
    const blocked = ['pending', 'triggered'].includes(s.state);
    const current = s.state == 'arming' ? `armed_${String(s.attributes.arm_mode || '').replace(/^armed_/, '')}` : s.state;
    const name = this.areaName(id);
    const when = [this.time(new Date(s.last_changed).getTime()), s.attributes.changed_by ? String(s.attributes.changed_by) : '']
      .filter(Boolean)
      .join(' · ');
    const modes = ['disarmed', ...MODES.filter(([, bit]) => features & bit).map(([mode]) => mode)];
    return html`
      <div class="ctl-row">
        <div class="ctl-zone">
          <div class="ctl-name">${name}</div>
          <div class="ctl-state">
            <b>${this.stateLabel(s.state)}</b> ·
            ${this.remaining(id)
              ? html`<span class="countdown">${this.t(s.state == 'arming' ? 'control.exit_left' : 'control.entry_left', '{seconds}', this.remaining(id))}</span>`
              : when}
          </div>
        </div>
        <div class="seg" role="group" aria-label=${name}>
          ${modes.map(mode => {
            const st = alarmStyle(mode);
            const active = current == mode;
            const label =
              mode != 'disarmed'
                ? localize(`common.modes_short.${mode}`, this.hass.language)
                : this.t(active ? 'control.disarmed' : 'control.disarm');
            return html`
              <button
                class=${active ? 'active' : ''}
                style="--accent: ${st.color}; --tint: ${tint(st.color)}"
                title=${label}
                aria-label=${label}
                aria-pressed=${active ? 'true' : 'false'}
                ?disabled=${active || s.state == mode || (blocked && mode != 'disarmed') || !!this.busy}
                @click=${() => this.command(id, mode)}
              >
                <ha-icon icon=${st.icon}></ha-icon>${active ? html`<span>${label}</span>` : nothing}
              </button>
            `;
          })}
        </div>
      </div>
    `;
  }

  private renderChart(items: Item[]) {
    const day = this.range == 'day';
    const count = day ? 24 : 7;
    const step = day ? HOUR : 24 * HOUR;
    const end = Date.now();
    const buckets = Array.from({ length: count }, () => ({ n: 0, triggers: 0 }));
    for (const e of items) {
      const index = count - 1 - Math.floor((end - e.when) / step);
      if (index < 0 || index >= count) continue;
      buckets[index].n++;
      if (e.kind == 'trigger') buckets[index].triggers++;
    }
    const max = Math.max(1, ...buckets.map(b => b.n));
    const picked = this.picked !== undefined && this.picked < count ? this.picked : undefined;
    const sum = (key: 'n' | 'triggers') => buckets.reduce((all, b) => all + b[key], 0);
    const periodAt = (index: number) => {
      const from = new Date(end - (count - index) * step);
      const to = new Date(end - (count - 1 - index) * step);
      const fmt = (options: Intl.DateTimeFormatOptions, at: Date) => new Intl.DateTimeFormat(this.hass.language, options).format(at);
      return day
        ? `${fmt({ hour: '2-digit', minute: '2-digit' }, from)} – ${fmt({ hour: '2-digit', minute: '2-digit' }, to)}`
        : fmt({ weekday: 'long', day: 'numeric', month: 'long' }, to);
    };
    const detail = (n: number, triggers: number) => this.t('activity.detail', '{events}', n, '{triggers}', triggers);
    const labelAt = (index: number) => {
      const at = new Date(end - (count - 1 - index) * step);
      return day
        ? new Intl.DateTimeFormat(this.hass.language, { hour: '2-digit' }).format(at)
        : new Intl.DateTimeFormat(this.hass.language, { weekday: 'short' }).format(at);
    };
    const labels = day ? [0, 6, 12, 18].map(labelAt).concat(this.t('activity.now')) : buckets.map((_b, i) => labelAt(i));
    return html`
      <ha-card class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">${this.t('activity.title')}</div>
            <div class="secondary">${this.t(day ? 'activity.hint_day' : 'activity.hint_week')}</div>
          </div>
          <div class="segmented">
            ${(['day', 'week'] as const).map(
              r => html`
                <button class=${this.range == r ? 'on' : ''} @click=${() => this.setRange(r)}>
                  ${localize(`panels.general.cards.history.range.${r}`, this.hass.language)}
                </button>
              `
            )}
          </div>
        </div>
        <div class="summary">
          <b>${picked !== undefined ? periodAt(picked) : this.t(day ? 'activity.last_day' : 'activity.last_week')}</b>
          · ${picked !== undefined ? detail(buckets[picked].n, buckets[picked].triggers) : detail(sum('n'), sum('triggers'))}
        </div>
        <div class="plot">
          <div class="scale"><span>${max}</span><span>0</span></div>
          <div class="chart">
            ${buckets.map(
              (b, i) => html`
                <div
                  class="slot ${picked == i ? 'on' : ''}"
                  title="${periodAt(i)} · ${detail(b.n, b.triggers)}"
                  @click=${() => (this.picked = picked == i ? undefined : i)}
                >
                  <span class="count">${!day && b.n ? b.n : ''}</span>
                  <div
                    class="bar"
                    style="height: ${b.n ? 8 + Math.round((b.n / max) * 72) : 4}px; background: ${b.triggers ? RED : b.n ? 'var(--primary-color)' : 'var(--divider-color)'}"
                  ></div>
                </div>
              `
            )}
          </div>
        </div>
        <div class="axis ${day ? '' : 'even'}">${labels.map(l => html`<span>${l}</span>`)}</div>
      </ha-card>
    `;
  }

  private renderHistory(items: Item[]) {
    const kinds: { key: Filter; icon: string }[] = [
      { key: 'all', icon: '' },
      { key: 'trigger', icon: '🚨 ' },
      { key: 'arming', icon: '🔒 ' },
      { key: 'failure', icon: '⚠️ ' },
      { key: 'automation', icon: '⚡ ' },
    ];
    const visible = items.filter(e => this.filter == 'all' || e.kind == this.filter);
    const shown = visible.slice(0, this.limit);

    const groups: { label: string; items: Item[] }[] = [];
    for (const e of shown) {
      const label = this.dayLabel(e.when);
      const last = groups[groups.length - 1];
      if (last && last.label == label) last.items.push(e);
      else groups.push({ label, items: [e] });
    }

    return html`
      <ha-card class="panel">
        <div class="panel-head">
          <div class="panel-title">${localize('panels.general.cards.history.title', this.hass.language)}</div>
          <div class="chips">
            ${kinds.map(
              k => html`
                <button class="chip ${this.filter == k.key ? 'on' : ''}" @click=${() => { this.filter = k.key; this.limit = PAGE; }}>
                  ${k.icon}${this.t(`filter.${k.key}`)}
                  · ${k.key == 'all' ? items.length : items.filter(e => e.kind == k.key).length}
                </button>
              `
            )}
          </div>
        </div>
        ${this.failed
          ? html`<div class="empty">${localize('panels.general.cards.history.error', this.hass.language)}</div>`
          : !visible.length
            ? html`<div class="empty">${localize('panels.general.cards.history.empty', this.hass.language)}</div>`
            : html`
                <div class="timeline">
                  ${groups.map(
                    g => html`
                      <div class="day">${g.label}</div>
                      ${g.items.map(
                        e => html`
                          <div class="event ${this.highlight == e.when ? 'highlight' : ''}" id="ev-${e.when}">
                            <div class="rail">
                              <div class="dot" style="background: ${e.tint}; color: ${e.color}"><ha-icon icon="${e.icon}"></ha-icon></div>
                              <div class="line"></div>
                            </div>
                            <div class="body">
                              <div class="row">
                                <span class="what" style="color: ${e.kind == 'trigger' || e.kind == 'failure' || e.color == RED ? e.color : 'inherit'}">
                                  ${e.zone ? `${e.zone} · ` : ''}${e.title}
                                </span>
                                <span class="secondary" title="${this.ago(e.when)}">${this.time(e.when)}</span>
                              </div>
                              ${e.sub ? html`<div class="secondary">${e.sub}</div>` : nothing}
                            </div>
                          </div>
                        `
                      )}
                    `
                  )}
                </div>
                ${visible.length > this.limit
                  ? html`
                      <div class="more">
                        <ha-button appearance="plain" @click=${() => (this.limit += PAGE * 2)}>${this.t('show_more')}</ha-button>
                      </div>
                    `
                  : nothing}
              `}
      </ha-card>
    `;
  }

  render() {
    if (!this.hass) return nothing;
    if (!this.entries) return html`<ha-card><div class="card-content">…</div></ha-card>`;
    const items = this.items();
    return html`
      ${this.renderHero(items)} ${this.renderTiles()} ${this.renderChart(items)} ${this.renderHistory(items)}
    `;
  }

  static styles = [
    commonStyle,
    css`
      :host {
        display: block;
      }
      ha-card {
        margin-bottom: 16px;
      }
      .secondary {
        color: var(--secondary-text-color);
        font-size: 0.9em;
      }
      .hero {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        gap: 16px 32px;
        padding: 20px 24px;
        background: linear-gradient(135deg, var(--tint), var(--card-background-color) 60%);
      }
      .hero-main {
        display: flex;
        align-items: center;
        gap: 20px;
        flex: 1 1 300px;
        min-width: 0;
      }
      .hero-icon {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        background: var(--tint);
        color: var(--accent);
        display: flex;
        align-items: center;
        justify-content: center;
        flex: none;
        --mdc-icon-size: 34px;
      }
      .hero-text {
        flex: 1;
        min-width: 0;
      }
      .hero-title {
        font-size: 1.6em;
        font-weight: 500;
        line-height: 1.2;
      }
      .hero-detail {
        margin-top: 6px;
        color: var(--secondary-text-color);
        overflow-wrap: anywhere;
      }
      .hero-see {
        margin: 4px 0 0 -12px;
      }
      /* one line per area, names and buttons in two aligned columns */
      .controls {
        display: grid;
        grid-template-columns: minmax(0, auto) auto;
        align-items: center;
        column-gap: 16px;
        row-gap: 8px;
        flex: 0 1 auto;
        min-width: 0;
      }
      .controls > .code,
      .controls > .feedback {
        grid-column: 1 / -1;
        justify-self: end;
      }
      .ctl-row {
        display: contents;
      }
      .ctl-zone {
        min-width: 0;
      }
      .ctl-name {
        font-weight: 500;
      }
      .ctl-state {
        color: var(--secondary-text-color);
        font-size: 0.85em;
      }
      .ctl-state b {
        color: var(--primary-text-color);
        font-weight: 500;
      }
      .seg {
        display: inline-flex;
        gap: 2px;
        padding: 2px;
        border: 1px solid var(--divider-color);
        border-radius: 20px;
        background: var(--card-background-color);
        flex: none;
      }
      .seg button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 32px;
        min-width: 34px;
        padding: 0 7px;
        border: none;
        border-radius: 16px;
        background: transparent;
        color: var(--accent);
        font: inherit;
        font-size: 0.9em;
        cursor: pointer;
        --mdc-icon-size: 20px;
      }
      .seg button:hover:not([disabled]),
      .seg button:focus-visible {
        background: var(--tint);
        outline: none;
      }
      .seg button.active {
        background: var(--tint);
        color: var(--primary-text-color);
        font-weight: 500;
        padding: 0 12px 0 8px;
        cursor: default;
      }
      .seg button.active ha-icon {
        color: var(--accent);
      }
      .seg button[disabled]:not(.active) {
        opacity: 0.4;
        cursor: default;
      }
      .code {
        width: 150px;
        min-width: 0;
        max-width: 150px;
      }
      .feedback {
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: 460px;
        padding: 8px 12px;
        border-radius: 8px;
        font-size: 0.9em;
        background: var(--secondary-background-color);
        --mdc-icon-size: 18px;
      }
      .feedback.error {
        background: color-mix(in srgb, var(--error-color, #d93025) 12%, transparent);
        color: var(--error-color, #d93025);
      }
      @media (max-width: 600px) {
        .hero {
          padding: 16px;
        }
        .hero-icon {
          width: 44px;
          height: 44px;
          --mdc-icon-size: 24px;
        }
        .hero-title {
          font-size: 1.25em;
        }
        /* phones: the buttons always under the name of their area */
        .controls {
          flex-basis: 100%;
          grid-template-columns: minmax(0, 1fr);
          row-gap: 4px;
        }
        .controls > .code,
        .controls > .feedback {
          justify-self: stretch;
        }
        .ctl-row + .ctl-row .ctl-zone {
          margin-top: 8px;
        }
        .seg {
          justify-self: start;
        }
      }
      .sim {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-top: 6px;
      }
      .sim-text {
        flex: 1;
        min-width: 0;
      }
      .sim-name {
        font-weight: 500;
      }
      .sim ha-switch {
        flex: none;
      }
      .countdown {
        color: var(--primary-text-color);
        font-variant-numeric: tabular-nums;
      }
      .tiles {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
        gap: 16px;
        margin-bottom: 16px;
      }
      .tile {
        margin: 0;
        padding: 14px 16px;
        border-top: 4px solid var(--accent);
      }
      .tile-label {
        font-size: 0.8em;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: var(--secondary-text-color);
      }
      .tile-value {
        font-size: 1.3em;
        font-weight: 500;
        color: var(--accent);
        margin: 2px 0;
      }
      .tile-sub {
        font-size: 0.85em;
        color: var(--secondary-text-color);
      }
      .panel {
        padding: 20px 24px;
      }
      .panel-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 14px;
      }
      .panel-title {
        font-size: 1.2em;
        font-weight: 500;
      }
      .segmented {
        display: flex;
        border: 1px solid var(--divider-color);
        border-radius: 20px;
        overflow: hidden;
      }
      .segmented button {
        border: 0;
        background: none;
        color: var(--primary-text-color);
        padding: 6px 16px;
        font: inherit;
        cursor: pointer;
      }
      .segmented button.on {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .summary {
        margin-bottom: 8px;
        font-size: 0.9em;
        color: var(--secondary-text-color);
      }
      .summary b {
        color: var(--primary-text-color);
        font-weight: 500;
      }
      .plot {
        display: flex;
        gap: 8px;
      }
      .scale {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        font-size: 0.75em;
        color: var(--secondary-text-color);
        text-align: right;
        min-width: 16px;
      }
      .chart {
        flex: 1;
        display: flex;
        align-items: flex-end;
        gap: 6px;
        height: 110px;
        border-bottom: 1px solid var(--divider-color);
        background: linear-gradient(var(--divider-color), var(--divider-color)) 0 0 / 100% 1px no-repeat;
      }
      .slot {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: stretch;
        height: 100%;
        cursor: pointer;
        border-radius: 4px;
      }
      .slot:hover,
      .slot.on {
        background: var(--secondary-background-color);
      }
      .count {
        text-align: center;
        font-size: 0.75em;
        min-height: 1.2em;
        color: var(--secondary-text-color);
      }
      .bar {
        border-radius: 4px 4px 0 0;
      }
      .axis {
        margin-left: 24px;
        display: flex;
        justify-content: space-between;
        margin-top: 6px;
        font-size: 0.8em;
        color: var(--secondary-text-color);
      }
      .axis.even span {
        flex: 1;
        text-align: center;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .chip {
        border: 0;
        border-radius: 16px;
        padding: 5px 12px;
        font: inherit;
        font-size: 0.9em;
        cursor: pointer;
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
      }
      .chip.on {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
      }
      .day {
        font-size: 0.8em;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.6px;
        color: var(--secondary-text-color);
        padding: 12px 0 8px;
      }
      .event {
        display: flex;
        gap: 14px;
        border-radius: 8px;
        transition: background 0.4s;
      }
      .event.highlight {
        background: var(--secondary-background-color);
      }
      .rail {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 40px;
        flex: none;
      }
      .dot {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex: none;
        --mdc-icon-size: 20px;
      }
      .line {
        flex: 1;
        width: 2px;
        min-height: 10px;
        background: var(--divider-color);
      }
      .body {
        flex: 1;
        min-width: 0;
        padding-bottom: 12px;
      }
      .row {
        display: flex;
        justify-content: space-between;
        gap: 12px;
      }
      .what {
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .empty {
        padding: 12px 0;
        color: var(--secondary-text-color);
      }
      .more {
        display: flex;
        justify-content: center;
        margin-top: 8px;
      }
      @media (max-width: 600px) {
        .hero {
          flex-wrap: wrap;
          padding: 20px;
        }
        .panel {
          padding: 16px;
        }
      }
    `,
  ];
}
