import { LitElement, html, css, nothing, svg } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import { UnsubscribeFunc } from 'home-assistant-js-websocket';

import '../../components/alarmo-table.ts';
import '../../components/alarmo-settings-row';
import '../../components/alarmo-select';
import '../../components/alarmo-selector';

import { commonStyle } from '../../styles';
import { localize } from '../../../localize/localize';
import { SubscribeMixin } from '../../subscribe-mixin';
import { handleError, sortAlphabetically } from '../../helpers';
import { AlarmoConfig, Dictionary, HomeAssistant } from '../../types';
import { byDevice } from '../../common/health';
import { Path, currentTab, showTab } from '../../common/navigation';
import { TableColumn, TableData } from '../../components/alarmo-table';
import {
  ConfigFinding,
  fetchConfig,
  fetchConfigCheck,
  fetchHealthNotifications,
  fetchSensorHealth,
  HEALTH_KINDS,
  HealthNotificationSettings,
  saveConfig,
  saveHealthNotifications,
  sendHealthNotification,
  SensorHealth,
} from '../../data/websockets';

const COLORS: Record<string, string> = {
  ok: 'var(--success-color)',
  learning: 'var(--success-color)',
  watch: 'var(--warning-color)',
  check: 'var(--error-color)',
  failed: 'var(--error-color)',
};

const RANK: Record<string, number> = { failed: 0, check: 1, watch: 2, learning: 3, ok: 3 };

@customElement('alarm-view-health')
export class AlarmViewHealth extends SubscribeMixin(LitElement) {
  @property() hass?: HomeAssistant;

  @property() narrow!: boolean;

  @property() path!: Path;

  @property() health?: Dictionary<SensorHealth>;

  @property() config?: AlarmoConfig;

  @property() notifications?: HealthNotificationSettings;

  @property() findings?: ConfigFinding[];

  private get activeTab() {
    return currentTab('status');
  }

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  private async _fetchData(): Promise<void> {
    if (!this.hass) return;
    this.health = await fetchSensorHealth(this.hass);
    this.config = await fetchConfig(this.hass);
    this.notifications = await fetchHealthNotifications(this.hass);
    this.findings = await fetchConfigCheck(this.hass);
  }

  private t(key: string, ...args: any[]) {
    return localize(`panels.health.${key}`, this.hass!.language, ...args);
  }

  private duration(seconds: number): string {
    const units: [number, string][] = [
      [86400, 'd'],
      [3600, 'h'],
      [60, 'min'],
    ];
    for (const [size, label] of units) if (seconds >= size) return `${Math.round(seconds / size)} ${label}`;
    return `${Math.round(seconds)} s`;
  }

  private reason(item: SensorHealth): string {
    if (!item.reason) return '';
    if (item.reason == 'silent' && item.silent_for) return this.t('reasons.silent', '{time}', this.duration(item.silent_for));
    const key = `panels.health.reasons.${item.reason}`;
    const text = localize(key, this.hass!.language);
    return text && text !== key ? text : item.reason;
  }

  render() {
    if (!this.hass || !this.health || !this.config || !this.notifications) return html``;

    // first the devices with a communication problem (worst first), then all the
    // others by battery level, the emptiest first (no battery last), then by name
    const problem = (e: SensorHealth) => e.status !== 'ok' && e.status !== 'learning' && e.reason !== 'battery_low';
    const items = byDevice(this.health).sort(
      (a, b) =>
        Number(problem(b)) - Number(problem(a)) ||
        (problem(a) ? RANK[b.status] - RANK[a.status] : 0) ||
        (a.battery ?? 101) - (b.battery ?? 101) ||
        sortAlphabetically(a.name, b.name)
    );
    const count = (statuses: string[]) => items.filter(e => statuses.includes(e.status)).length;

    // what says a problem first, then the alerts, the settings and how it works
    const tabs = ['status', 'config', 'notifications', 'settings', 'how'];

    return html`
      <ha-card header="${this.t('heading')}">
        <div class="card-content">${this.t('description')}</div>
      </ha-card>

      <ha-tab-group @wa-tab-show=${(ev: CustomEvent) => showTab(ev.detail.name, 'status')}>
        ${tabs.map(
          key => html`
            <ha-tab-group-tab slot="nav" panel="${key}" .active=${this.activeTab === key}>
              ${this.t(`tabs.${key}`)}
            </ha-tab-group-tab>
          `
        )}
      </ha-tab-group>

      ${this.activeTab == 'status'
        ? html`
            <ha-card>
              <div class="card-content summary">
                <span class="chip" style="--c: ${COLORS.ok}">${this.t('summary.ok', '{number}', count(['ok', 'learning']))}</span>
                <span class="chip" style="--c: ${COLORS.watch}">${this.t('summary.watch', '{number}', count(['watch']))}</span>
                <span class="chip" style="--c: ${COLORS.check}">${this.t('summary.problem', '{number}', count(['check', 'failed']))}</span>
              </div>
              <alarmo-table .columns=${this.columns()} .data=${this.rows(items)}>
                ${this.t('no_items')}
              </alarmo-table>
            </ha-card>
          `
        : nothing}
      ${this.activeTab == 'notifications'
        ? html`
            <ha-card header="${this.t('notifications.title')}">
              <div class="card-content">${this.t('notifications.description')}</div>
              ${this.renderNotifications()}
            </ha-card>
          `
        : nothing}
      ${this.activeTab == 'config' ? this.renderConfigCheck() : nothing}
      ${this.activeTab == 'settings'
        ? html`
            <ha-card header="${this.t('settings.title')}">
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">${this.t('settings.rhythm.heading')}</span>
                <span slot="description">${this.t('settings.rhythm.description')}</span>
                <ha-switch
                  ?checked=${this.config.health_rhythm !== false}
                  @change=${(ev: Event) => this.toggleRhythm((ev.target as HTMLInputElement).checked)}
                ></ha-switch>
              </alarmo-settings-row>
            </ha-card>
          `
        : nothing}
      ${this.activeTab == 'how'
        ? html`
            <ha-card header="${this.t('how.title')}">
              <div class="card-content how">
                <p>${this.t('how.intro')}</p>
                <ul>
                  <li>${this.t('how.battery')}</li>
                  <li>${this.t('how.unavailable')}</li>
                  <li>${this.t('how.rhythm')}</li>
                  <li>${this.t('how.pulse')}</li>
                </ul>
                <p>${this.t('how.heartbeat')}</p>
                <p>${this.t('how.report')}</p>
              </div>
            </ha-card>
          `
        : nothing}
    `;
  }

  private saveNotifications(changes: Record<string, any>) {
    const current = this.notifications!;
    const next: any = { ...current };
    for (const [key, value] of Object.entries(changes)) {
      next[key] = value && typeof value == 'object' && !Array.isArray(value) ? { ...(current as any)[key], ...value } : value;
    }
    this.notifications = next;
    saveHealthNotifications(this.hass!, changes).catch(e =>
      handleError(e, this.shadowRoot!.querySelector('ha-card') as HTMLElement)
    );
  }

  private sendNow(action: 'test' | 'summary' | 'simulate') {
    sendHealthNotification(this.hass!, action).catch(e =>
      handleError(e, this.shadowRoot!.querySelector('ha-card') as HTMLElement)
    );
  }

  private renderConfigCheck() {
    const findings = this.findings || [];
    const tc = (key: string, ...args: any[]) => this.t(`config.${key}`, ...args);
    const errors = findings.filter(f => f.level == 'error').length;
    const message = (f: ConfigFinding) =>
      tc('kinds.' + f.kind, '{name}', f.name ?? '', '{entity_id}', f.entity_id ?? '', '{service}', f.service ?? '');
    return html`
      <ha-card header="${tc('title')}">
        <div class="card-content">${tc('description')}</div>
        <div class="card-content summary">
          ${findings.length
            ? html`
                <span class="chip" style="--c: ${COLORS.check}">${tc('errors', '{number}', errors)}</span>
                <span class="chip" style="--c: ${COLORS.watch}">${tc('warnings', '{number}', findings.length - errors)}</span>
              `
            : html`<span class="chip" style="--c: ${COLORS.ok}">${tc('all_good')}</span>`}
        </div>
        ${findings.map(
          f => html`
            <div class="finding">
              <ha-icon
                icon="${f.level == 'error' ? 'mdi:alert-circle' : 'mdi:alert'}"
                style="color: ${f.level == 'error' ? COLORS.check : COLORS.watch}"
              ></ha-icon>
              <span>${message(f)}</span>
            </div>
          `
        )}
      </ha-card>
    `;
  }

  private renderNotifications() {
    const n = this.notifications!;
    const tn = (key: string) => this.t(`notifications.${key}`);
    const levels = ['now', 'daily', 'off'].map(value => ({ value, name: tn(`levels.${value}`) }));
    const days = [0, 1, 2, 3, 4, 5, 6].map(value => ({ value: String(value), name: tn(`days.${value}`) }));
    const targets = n.available_targets.map(e => ({
      value: e.value,
      name: e.name,
      description: e.phone ? tn('phone') : undefined,
    }));
    const time = (value: string, disabled: boolean, onChange: (value: string) => void) => html`
      <input
        type="time"
        .value=${value}
        ?disabled=${disabled}
        @change=${(ev: Event) => {
          const picked = (ev.target as HTMLInputElement).value;
          if (picked) onChange(picked);
        }}
      />
    `;
    const toggle = (heading: string, checked: boolean, onChange: (value: boolean) => void) => html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${tn(`${heading}.heading`)}</span>
        <span slot="description">${tn(`${heading}.description`)}</span>
        <ha-switch ?checked=${checked} @change=${(ev: Event) => onChange((ev.target as HTMLInputElement).checked)}></ha-switch>
      </alarmo-settings-row>
    `;

    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${tn('targets.heading')}</span>
        <span slot="description">${tn('targets.description')}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${targets}
          .value=${n.targets}
          label=${tn('targets.heading')}
          showSearch
          @value-changed=${(ev: CustomEvent) => {
            ev.stopPropagation();
            this.saveNotifications({ targets: ev.detail.value as string[] });
          }}
        ></alarmo-selector>
      </alarmo-settings-row>

      ${HEALTH_KINDS.map(
        kind => html`
          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">${tn(`kinds.${kind}.heading`)}</span>
            <span slot="description">${tn(`kinds.${kind}.description`)}</span>
            <alarmo-select
              .hass=${this.hass}
              .items=${levels}
              .value=${n.levels[kind]}
              label=${tn(`kinds.${kind}.heading`)}
              @value-changed=${(ev: CustomEvent) => {
                ev.stopPropagation();
                this.saveNotifications({ levels: { [kind]: ev.detail.value } });
              }}
            ></alarmo-select>
          </alarmo-settings-row>
        `
      )}

      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${tn('summary_time.heading')}</span>
        <span slot="description">${tn('summary_time.description')}</span>
        <div class="controls">${time(n.summary_time, false, value => this.saveNotifications({ summary_time: value }))}</div>
      </alarmo-settings-row>

      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${tn('quiet.heading')}</span>
        <span slot="description">${tn('quiet.description')}</span>
        <div class="controls">
          ${time(n.quiet.start, !n.quiet.enabled, value => this.saveNotifications({ quiet: { start: value } }))}
          <span>${tn('quiet.to')}</span>
          ${time(n.quiet.end, !n.quiet.enabled, value => this.saveNotifications({ quiet: { end: value } }))}
          <ha-switch
            ?checked=${n.quiet.enabled}
            @change=${(ev: Event) => this.saveNotifications({ quiet: { enabled: (ev.target as HTMLInputElement).checked } })}
          ></ha-switch>
        </div>
      </alarmo-settings-row>

      ${toggle('recovered', n.recovered, value => this.saveNotifications({ recovered: value }))}
      ${toggle('critical', n.critical_alerts, value => this.saveNotifications({ critical_alerts: value }))}
      ${toggle('repairs', n.repairs, value => this.saveNotifications({ repairs: value }))}
      ${toggle('weekly', n.weekly_summary, value => this.saveNotifications({ weekly_summary: value }))}
      ${n.weekly_summary
        ? html`
            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${tn('weekly_day.heading')}</span>
              <alarmo-select
                .hass=${this.hass}
                .items=${days}
                .value=${String(n.weekly_day)}
                label=${tn('weekly_day.heading')}
                @value-changed=${(ev: CustomEvent) => {
                  ev.stopPropagation();
                  this.saveNotifications({ weekly_day: Number(ev.detail.value) });
                }}
              ></alarmo-select>
            </alarmo-settings-row>
          `
        : nothing}

      <div class="buttons">
        <ha-button appearance="plain" @click=${() => this.sendNow('test')}>${tn('send_test')}</ha-button>
        <ha-button appearance="plain" @click=${() => this.sendNow('summary')}>${tn('send_summary')}</ha-button>
        <ha-button appearance="plain" @click=${() => this.sendNow('simulate')}>${tn('simulate')}</ha-button>
      </div>
      <div class="card-content simulate-help">${tn('simulate_help')}</div>
    `;
  }

  private columns(): Dictionary<TableColumn> {
    return {
      name: {
        title: this.hass!.localize('ui.components.entity.entity-picker.entity'),
        width: '35%',
        grow: true,
        text: true,
        renderer: (data: any) => html`
          <span>${data.name}</span>
          <span class="secondary">${data.entity_id}</span>
          ${this.narrow ? this.sparkline(data) : nothing}
        `,
      },
      status: {
        title: this.t('columns.status'),
        width: '25%',
        text: true,
        renderer: (data: any) => html`
          <span class="chip" style="--c: ${COLORS[data.status] || COLORS.ok}">${this.t(`status.${data.status}`)}</span>
          ${data.reasonText ? html`<span class="secondary">${data.reasonText}</span>` : nothing}
          ${this.narrow && data.battery !== null && data.battery !== undefined
            ? html`<span class="secondary">${this.t('columns.battery')} ${Math.round(data.battery)}%</span>`
            : nothing}
        `,
      },
      strip: {
        title: this.t('columns.heartbeat'),
        width: '230px',
        hide: this.narrow,
        renderer: (data: any) => html`${this.sparkline(data)}`,
      },
      battery: {
        title: this.t('columns.battery'),
        width: '70px',
        hide: this.narrow,
        text: true,
        renderer: (data: any) => html`${data.battery !== null ? `${Math.round(data.battery)}%` : '–'}`,
      },
      last_seen: {
        title: this.t('columns.last_seen'),
        width: '22%',
        hide: this.narrow,
        text: true,
        renderer: (data: any) => html`
          ${data.last_seen ? new Date(data.last_seen * 1000).toLocaleString() : '–'}
          ${data.typical_gap
            ? html`<span class="secondary">${this.t('usually', '{time}', this.duration(data.typical_gap))}</span>`
            : nothing}
        `,
      },
    };
  }

  /** Reports per window of two hours over the last days, as a small heartbeat chart. */
  private sparkline(data: SensorHealth) {
    const strip = data.strip;
    if (!strip || !strip.length) return nothing;
    const status = data.status;
    const width = 3;
    const height = 28;
    const max = Math.max(1, ...strip.map(v => v || 0));
    const color = COLORS[status] || COLORS.ok;
    const bars = strip.map((value, i) => {
      const x = i * width;
      if (value === null) return svg`<rect x=${x} y=${height - 1} width=${width - 1} height="1" fill="var(--divider-color)" />`;
      if (value === 0) {
        return svg`<rect x=${x} y=${height - 3} width=${width - 1} height="3" fill="var(--error-color)" opacity="0.7" />`;
      }
      const h = 4 + ((height - 6) * value) / max;
      return svg`<rect x=${x} y=${height - h} width=${width - 1} height=${h} rx="0.5" fill=${color} />`;
    });
    // Styled inline: the table draws its cells where the styles of this view do
    // not apply. Anywhere over the chart picks the nearest window.
    return html`
      <div
        style="position: relative; max-width: 210px; margin-top: 4px; touch-action: pan-y"
        @pointermove=${(ev: PointerEvent) => this.pointStrip(ev, data)}
        @pointerdown=${(ev: PointerEvent) => this.pointStrip(ev, data)}
        @pointerleave=${this.leaveStrip}
        @click=${(ev: Event) => ev.stopPropagation()}
      >
        <svg
          viewBox="0 0 ${strip.length * width} ${height}"
          preserveAspectRatio="none"
          role="img"
          aria-label=${this.t('heartbeat_label')}
          style="display: block; width: 100%; height: ${height}px"
        >
          ${bars}
          <rect
            class="mark"
            x="0"
            y="0"
            width=${width}
            height=${height}
            fill="var(--primary-text-color)"
            fill-opacity="0.3"
            visibility="hidden"
          />
        </svg>
        <div
          class="tip"
          style="position: fixed; z-index: 10; display: none; pointer-events: none; white-space: nowrap;
            transform: translate(-50%, -100%); padding: 4px 8px; border-radius: 4px; font-size: 12px;
            line-height: 1.4; color: #fff; background: rgba(50, 50, 50, 0.92)"
        ></div>
      </div>
    `;
  }

  /** Show the window under the pointer: highlighted, with its details above. */
  private pointStrip(ev: PointerEvent, data: SensorHealth) {
    const box = ev.currentTarget as HTMLElement;
    const svgEl = box.querySelector('svg')!;
    const mark = box.querySelector('rect.mark') as SVGRectElement;
    const tip = box.querySelector('.tip') as HTMLElement;
    const rect = svgEl.getBoundingClientRect();
    const count = data.strip!.length;
    const index = Math.min(count - 1, Math.max(0, Math.floor(((ev.clientX - rect.left) / rect.width) * count)));
    mark.setAttribute('x', String(index * 3));
    mark.setAttribute('visibility', 'visible');
    tip.textContent = this.windowText(data, index, data.strip![index]);
    tip.style.display = 'block';
    const x = rect.left + ((index + 0.5) / count) * rect.width;
    // kept inside the window
    const half = tip.offsetWidth / 2 + 4;
    tip.style.left = `${Math.min(window.innerWidth - half, Math.max(half, x))}px`;
    tip.style.top = `${rect.top - 6}px`;
  }

  private leaveStrip(ev: PointerEvent) {
    const box = ev.currentTarget as HTMLElement;
    box.querySelector('rect.mark')?.setAttribute('visibility', 'hidden');
    (box.querySelector('.tip') as HTMLElement).style.display = 'none';
  }

  /** "Thu 31/12 14:00 – 16:00: 5 messages" for one window of the strip. */
  private windowText(data: SensorHealth, index: number, value: number | null): string {
    const lang = this.hass!.language;
    const window = data.strip_window || 7200;
    const first = data.strip_start ?? Math.floor(Date.now() / 1000 / window) * window - (data.strip!.length - 1) * window;
    const from = new Date((first + index * window) * 1000);
    const to = new Date((first + (index + 1) * window) * 1000);
    const period = `${from.toLocaleString(lang, { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })} – ${to.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}`;
    const current = index == data.strip!.length - 1;
    let what: string;
    if (value === null) what = this.t('window.no_data');
    else if (value === 0) what = current ? this.t('window.nothing_yet') : this.t('window.nothing');
    else what = this.t('window.messages', '{count}', value);
    return `${period} : ${what}`;
  }

  private rows(items: SensorHealth[]): TableData[] {
    return items.map(item => ({
      ...(item as any),
      id: item.entity_id,
      reasonText: this.reason(item),
    }));
  }

  private toggleRhythm(health_rhythm: boolean) {
    this.config = { ...this.config!, health_rhythm };
    saveConfig(this.hass!, { health_rhythm })
      .catch(e => handleError(e, this.shadowRoot!.querySelector('ha-card') as HTMLElement))
      .then(() => this._fetchData());
  }

  static styles = [
    commonStyle,
    css`
      .chip {
        display: inline-flex;
        align-items: center;
        padding: 4px 12px;
        border-radius: 12px;
        font-size: 0.9em;
        line-height: 1.2;
        color: #fff;
        background: var(--c, var(--secondary-text-color));
      }
      .secondary {
        display: block;
        font-size: 0.85em;
        color: var(--secondary-text-color);
      }
      .finding {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8px 16px;
        border-top: 1px solid var(--divider-color);
      }
      .summary {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        padding: 16px;
      }
      .controls {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      input[type='time'] {
        font: inherit;
        color: var(--primary-text-color);
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        padding: 8px 10px;
        min-width: 110px;
      }
      input[type='time']:disabled {
        opacity: 0.4;
      }
      .simulate-help {
        padding-top: 0;
        color: var(--secondary-text-color);
        font-size: 0.9em;
      }
      .buttons {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        padding: 16px;
      }
      .how ul {
        margin: 4px 0 8px;
        padding-left: 20px;
      }
    `,
  ];
}
