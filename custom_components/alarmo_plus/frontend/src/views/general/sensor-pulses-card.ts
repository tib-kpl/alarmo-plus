import { css, html, LitElement, nothing, PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { localize } from '../../../localize/localize';
import { alarmStyle, tint } from '../../common/alarm-style';
import { HomeAssistant } from '../../types';

/** [from, to (null: still open), detections held (close ones are merged)] */
type Pulse = [number, number | null, number];
/** [from, to (null: now), state] */
type AlarmPeriod = [number, number | null, string];

type PulsesResult = {
  start: number;
  end: number;
  sensors: Record<string, { type: string; pulses: Pulse[] }>;
  alarms: Record<string, AlarmPeriod[]>;
};

type Row = { id: string; name: string; type: string; pulses: Pulse[]; count: number; open: boolean };

type Range = 'day' | 'week';

const HOUR = 3600;
const TYPES = ['door', 'window', 'motion', 'tamper', 'environmental', 'other'];
const TYPE_COLORS: Record<string, string> = {
  door: '#3d7cc9',
  window: '#29a3a3',
  motion: '#7e57c2',
  tamper: '#8d6e63',
  environmental: '#6d8b3a',
  other: '#78909c',
};
const typeColor = (type: string) => TYPE_COLORS[type] || TYPE_COLORS.other;

/**
 * Home page: when each sensor of the alarm detected something, one line per
 * sensor, over the last 24 hours or 7 days, with the armed periods shaded
 * behind the sensors. Embedded, it is a section of the Activity card, over the
 * period that card shows (start and end given in ms); alone, it is its own card
 * with the states of the alarm above.
 */
@customElement('alarm-sensor-pulses-card')
export class SensorPulsesCard extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;

  @property({ type: Boolean }) embedded = false;

  /** embedded: the period of the Activity card, in ms */
  @property({ attribute: false }) start?: number;

  @property({ attribute: false }) end?: number;

  @state() private range: Range = 'day';
  @state() private result?: PulsesResult;
  @state() private showQuiet = false;
  @state() private tip?: { left: number; top: number; lines: string[]; color?: string };

  private timer?: number;

  private t(key: string, ...args: any[]) {
    return localize(`panels.general.cards.home.sensor_pulses.${key}`, this.hass.language, ...args);
  }

  connectedCallback() {
    super.connectedCallback();
    // embedded, it reloads with the Activity card
    if (!this.embedded) this.timer = window.setInterval(() => this.load(), 60000);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.timer);
  }

  protected firstUpdated(_changed: PropertyValues) {
    if (!this.embedded) this.load();
  }

  protected updated(changed: PropertyValues) {
    if (this.embedded && (changed.has('start') || changed.has('end')) && this.start && this.end) this.load();
  }

  private async load() {
    try {
      const now = Date.now() / 1000;
      const period =
        this.embedded && this.start && this.end
          ? { start: this.start / 1000, end: this.end / 1000 }
          : { start: now - (this.range == 'week' ? 7 * 24 : 24) * HOUR };
      this.range = period.start < now - 30 * HOUR ? 'week' : 'day';
      this.result = await this.hass.callWS<PulsesResult>({ type: 'alarmo_plus/sensor_pulses', ...period });
    } catch (_e) {
      this.result = undefined;
    }
  }

  private setRange(range: Range) {
    if (range == this.range) return;
    this.range = range;
    this.load();
  }

  private name(entityId: string): string {
    return this.hass.states[entityId]?.attributes.friendly_name || entityId;
  }

  private typeName(type: string): string {
    const name = localize(`panels.sensors.cards.editor.fields.device_type.choose.${type}.name`, this.hass.language);
    return name.startsWith('panels.') ? type : name;
  }

  private stateLabel(state: string) {
    return this.hass.localize(`component.alarm_control_panel.entity_component._.state.${state}`) || state;
  }

  private fmt(t: number, withDay: boolean): string {
    const options: Intl.DateTimeFormatOptions = withDay
      ? { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { hour: '2-digit', minute: '2-digit' };
    return new Intl.DateTimeFormat(this.hass.language, options).format(new Date(t * 1000));
  }

  private duration(seconds: number): string {
    if (seconds < 60) return `${Math.max(1, Math.round(seconds))} s`;
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours >= 48) return `${Math.round(hours / 24)} j`;
    return minutes % 60 ? `${hours} h ${String(minutes % 60).padStart(2, '0')}` : `${hours} h`;
  }

  private rows(result: PulsesResult): Row[] {
    const rows = Object.entries(result.sensors).map(([id, s]) => ({
      id,
      name: this.name(id),
      type: TYPES.includes(s.type) ? s.type : 'other',
      pulses: s.pulses,
      count: s.pulses.reduce((sum, p) => sum + p[2], 0),
      open: s.pulses.some(p => p[1] === null),
    }));
    rows.sort((a, b) => TYPES.indexOf(a.type) - TYPES.indexOf(b.type) || a.name.localeCompare(b.name));
    return rows;
  }

  private ticks(start: number, end: number, compact: boolean) {
    const span = end - start;
    const step = span <= 30 * HOUR ? 3 * HOUR : 24 * HOUR;
    const daily = step >= 24 * HOUR;
    const first = new Date(start * 1000);
    first.setMinutes(0, 0, 0);
    if (daily) first.setHours(0);
    const ticks: { at: number; label: string }[] = [];
    for (let t = first.getTime() / 1000; t < end; t += HOUR) {
      const d = new Date(t * 1000);
      if (t <= start) continue;
      if (daily ? d.getHours() != 0 : d.getHours() % (step / HOUR)) continue;
      const at = ((t - start) / span) * 100;
      const options: Intl.DateTimeFormatOptions = daily
        ? compact
          ? { day: 'numeric' }
          : { weekday: 'short', day: 'numeric' }
        : compact
          ? { hour: 'numeric' }
          : { hour: '2-digit', minute: '2-digit' };
      ticks.push({ at, label: at > 92 ? '' : new Intl.DateTimeFormat(this.hass.language, options).format(d) });
    }
    return ticks;
  }

  private showTip(ev: MouseEvent, lines: string[], color?: string) {
    const box = (this.shadowRoot?.querySelector('.timeline') as HTMLElement | null)?.getBoundingClientRect();
    if (!box) return;
    // kept inside the card (a tooltip is about 240 px wide at most)
    const half = Math.min(120, box.width / 2);
    const left = Math.min(box.width - half, Math.max(half, ev.clientX - box.left));
    this.tip = { left, top: ev.clientY - box.top, lines, color };
  }

  /** Where the pointer is on a band, as a time, and a slack of a few pixels. */
  private at(ev: MouseEvent, start: number, end: number) {
    const rect = (ev.currentTarget as HTMLElement).getBoundingClientRect();
    const span = end - start;
    return { at: start + ((ev.clientX - rect.left) / rect.width) * span, slack: (6 / rect.width) * span };
  }

  private pointRow(ev: MouseEvent, row: Row, start: number, end: number, now: number, withDay: boolean) {
    const { at, slack } = this.at(ev, start, end);
    const near = (from: number, to: number) => (at < from ? from - at : at > to ? at - to : 0);
    let best: Pulse | undefined;
    for (const p of row.pulses) {
      const d = near(p[0], p[1] ?? now);
      if (d <= slack && (!best || d < near(best[0], best[1] ?? now))) best = p;
    }
    if (!best) {
      this.showTip(ev, [row.name, this.t('nothing'), this.fmt(at, withDay)]);
      return;
    }
    const [from, to, count] = best;
    const what = count > 1 ? this.t('detections', '{count}', count) : this.t(`active.${row.type}`);
    const until = to === null ? this.t('now') : this.fmt(to, withDay);
    const lines = [`${row.name} · ${what}`, `${this.fmt(from, withDay)} → ${until} (${this.duration((to ?? now) - from)})`];
    if (count == 0) lines.push(this.t('open_before'));
    this.showTip(ev, lines, typeColor(row.type));
  }

  private pointAlarm(ev: MouseEvent, id: string, periods: AlarmPeriod[], start: number, end: number, now: number, withDay: boolean) {
    const { at } = this.at(ev, start, end);
    const period = periods.find(p => at >= p[0] && at <= (p[1] ?? now));
    if (!period) {
      this.showTip(ev, [this.name(id), this.fmt(at, withDay)]);
      return;
    }
    const until = period[1] === null ? this.t('now') : this.fmt(period[1], withDay);
    this.showTip(
      ev,
      [`${this.name(id)} · ${this.stateLabel(period[2])}`, `${this.fmt(period[0], withDay)} → ${until} (${this.duration((period[1] ?? now) - period[0])})`],
      alarmStyle(period[2]).color
    );
  }

  render() {
    if (!this.hass || !this.result || !Object.keys(this.result.sensors).length) return nothing;
    const result = this.result;
    const start = result.start;
    const end = result.end;
    const now = end;
    const span = Math.max(end - start, 60);
    const pct = (t: number) => Math.max(0, Math.min(100, ((t - start) / span) * 100));
    const withDay = this.range == 'week';
    const compact = (this.clientWidth || 1000) < 560;
    const ticks = this.ticks(start, end, compact);
    const rows = this.rows(result);
    const active = rows.filter(r => r.count > 0 || r.pulses.length);
    const quiet = rows.filter(r => !r.count && !r.pulses.length);
    const shown = this.showQuiet ? rows : active;
    const total = rows.reduce((sum, r) => sum + r.count, 0);
    const busiest = [...rows].sort((a, b) => b.count - a.count)[0];
    const openNow = rows.filter(r => r.open).length;
    const alarms = Object.entries(result.alarms).filter(([, periods]) => periods.length);
    // periods when an alarm was not disarmed, shaded behind the sensors
    const armed = alarms.reduce<AlarmPeriod[]>((all, [, periods]) => all.concat(periods.filter(p => p[2] != 'disarmed')), []);
    const types = TYPES.filter(type => shown.some(r => r.type == type));

    const figures = [
      { value: String(total), label: this.t('figures.detections') },
      { value: `${active.filter(r => r.count).length}/${rows.length}`, label: this.t('figures.sensors') },
      ...(busiest && busiest.count ? [{ value: busiest.name, label: this.t('figures.busiest'), text: true }] : []),
      ...(openNow ? [{ value: String(openNow), label: this.t('figures.open_now') }] : []),
    ];

    const grid = ticks.map(tick => html`<span class="tl-grid" style="left: ${tick.at}%"></span>`);
    const sensorRows = shown.length
      ? shown.map(
          r => html`
            <div class="tl-row">
              <div class="tl-name" title=${r.name}>${r.name}</div>
              <div class="tl-band" @mousemove=${(ev: MouseEvent) => this.pointRow(ev, r, start, end, now, withDay)}>
                ${armed.map(
                  p => html`<span
                    class="tl-armed"
                    style="left: ${pct(p[0])}%; width: ${pct(p[1] ?? now) - pct(p[0])}%; background: ${tint(alarmStyle(p[2]).color, 14)}"
                  ></span>`
                )}
                ${grid}
                ${r.pulses.map(
                  p => html`<span
                    class="tl-pulse ${p[2] > 1 ? 'many' : ''}"
                    style="left: ${pct(p[0])}%; width: ${pct(p[1] ?? now) - pct(p[0])}%; background: ${typeColor(r.type)}"
                  ></span>`
                )}
              </div>
              ${this.embedded ? html`<div class="tl-share" title=${this.t('figures.detections')}>${r.count || ''}</div>` : nothing}
            </div>
          `
        )
      : html`<div class="empty">${this.t('empty')}</div>`;
    const axis = html`
      <div class="tl-row axis-row">
        <div class="tl-name"></div>
        <div class="tl-axis">${ticks.map(tick => html`<span style="left: ${tick.at}%">${tick.label}</span>`)}</div>
        ${this.embedded ? html`<div class="tl-share"></div>` : nothing}
      </div>
    `;
    const tip = this.tip
      ? html`
          <div class="tl-tip" style="left: ${this.tip.left}px; top: ${this.tip.top}px">
            ${this.tip.lines.map((l, i) =>
              i
                ? html`<div>${l}</div>`
                : html`<b>${this.tip!.color ? html`<span class="tip-swatch" style="background: ${this.tip!.color}"></span>` : nothing}${l}</b>`
            )}
          </div>
        `
      : nothing;
    const quietLink = quiet.length
      ? html`<button class="link" @click=${() => (this.showQuiet = !this.showQuiet)}>
          ${this.showQuiet ? this.t('hide_quiet') : quiet.length == 1 ? this.t('show_quiet_one') : this.t('show_quiet', '{count}', quiet.length)}
        </button>`
      : nothing;
    const legend = html`
      <div class="legend">
        ${types.map(
          type => html`<span class="key"><span class="swatch" style="background: ${typeColor(type)}"></span>${this.typeName(type)}</span>`
        )}
        ${armed.length
          ? html`<span class="key"><span class="swatch armed" style="background: ${tint(alarmStyle('armed_away').color, 20)}"></span>${this.t('legend.armed')}</span>`
          : nothing}
      </div>
    `;

    if (this.embedded) {
      const summary = figures.map(f => (f.text ? `${f.label} : ${f.value}` : `${f.value} ${f.label}`)).join(' · ');
      return html`
        <div class="section">
          <div class="section-title">${this.t('title')}</div>
          <div class="secondary">${summary}</div>
        </div>
        <div class="timeline" @mouseleave=${() => (this.tip = undefined)}>${sensorRows} ${axis} ${tip}</div>
        ${quietLink} ${legend}
      `;
    }

    return html`
      <ha-card class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">${this.t('title')}</div>
            <div class="secondary">${this.t('hint')}</div>
          </div>
          <div class="segmented">
            ${(['day', 'week'] as const).map(
              r => html`<button class=${this.range == r ? 'on' : ''} @click=${() => this.setRange(r)}>${this.t(`range.${r}`)}</button>`
            )}
          </div>
        </div>
        <div class="figures">
          ${figures.map(
            f => html`<div class="figure">
              <div class="figure-value ${f.text ? 'text' : ''}" title=${f.value}>${f.value}</div>
              <div class="figure-label">${f.label}</div>
            </div>`
          )}
        </div>
        <div class="timeline" @mouseleave=${() => (this.tip = undefined)}>
          ${alarms.map(
            ([id, periods]) => html`
              <div class="tl-row alarm">
                <div class="tl-name" title=${this.name(id)}>${alarms.length > 1 ? this.name(id) : this.t('alarm')}</div>
                <div class="tl-band" @mousemove=${(ev: MouseEvent) => this.pointAlarm(ev, id, periods, start, end, now, withDay)}>
                  ${grid}
                  ${periods.map(
                    p => html`<span
                      class="tl-seg"
                      style="left: ${pct(p[0])}%; width: ${pct(p[1] ?? now) - pct(p[0])}%;
                        background: ${p[2] == 'disarmed' ? tint(alarmStyle(p[2]).color, 30) : alarmStyle(p[2]).color}"
                    ></span>`
                  )}
                </div>
              </div>
            `
          )}
          ${sensorRows} ${axis} ${tip}
        </div>
        ${quietLink} ${legend}
      </ha-card>
    `;
  }

  static styles = css`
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
    .empty {
      padding: 12px 0;
      color: var(--secondary-text-color);
    }
    .figures {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 32px;
      margin: 4px 0 16px;
    }
    .figure {
      min-width: 0;
    }
    .figure-value {
      font-size: 1.5em;
      font-weight: 500;
      line-height: 1.2;
    }
    .figure-value.text {
      font-size: 1.15em;
      line-height: 1.57;
      max-width: 220px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .figure-label {
      font-size: 0.8em;
      color: var(--secondary-text-color);
    }
    .timeline {
      position: relative;
    }
    .tl-row {
      display: flex;
      align-items: center;
      gap: 12px;
      height: 26px;
    }
    .section {
      margin: 20px 0 10px;
      padding-top: 14px;
      border-top: 1px solid var(--divider-color);
    }
    .section-title {
      font-weight: 500;
    }
    .tl-share {
      width: 44px;
      flex: none;
      text-align: right;
      font-size: 0.85em;
      font-variant-numeric: tabular-nums;
      color: var(--secondary-text-color);
    }
    :host([embedded]) .tl-name {
      width: var(--tl-name-width, 110px);
    }
    .tl-row.alarm {
      margin-bottom: 6px;
    }
    .tl-row.alarm .tl-name {
      color: var(--secondary-text-color);
    }
    .tl-name {
      width: 140px;
      flex: none;
      font-size: 0.85em;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tl-band {
      position: relative;
      flex: 1;
      height: 16px;
      border-radius: 4px;
      background: var(--secondary-background-color);
      overflow: hidden;
    }
    .tl-grid {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 1px;
      background: var(--divider-color);
      pointer-events: none;
    }
    .tl-seg,
    .tl-armed,
    .tl-pulse {
      position: absolute;
      top: 0;
      bottom: 0;
      pointer-events: none;
    }
    .tl-seg {
      min-width: 1px;
    }
    .tl-pulse {
      min-width: 2px;
      border-radius: 1px;
    }
    .tl-pulse.many {
      min-width: 3px;
    }
    .tl-row.axis-row {
      height: 20px;
    }
    .tl-axis {
      position: relative;
      flex: 1;
      height: 100%;
      font-size: 0.75em;
      color: var(--secondary-text-color);
    }
    .tl-axis span {
      position: absolute;
      transform: translateX(-50%);
      white-space: nowrap;
    }
    .tl-tip {
      position: absolute;
      z-index: 2;
      max-width: 240px;
      overflow: hidden;
      text-overflow: ellipsis;
      transform: translate(-50%, calc(-100% - 12px));
      padding: 6px 10px;
      border-radius: 6px;
      background: var(--primary-text-color);
      color: var(--card-background-color);
      font-size: 0.8em;
      line-height: 1.4;
      white-space: nowrap;
      pointer-events: none;
    }
    .tip-swatch {
      display: inline-block;
      width: 10px;
      height: 10px;
      margin-right: 6px;
      border-radius: 2px;
      vertical-align: -1px;
      box-shadow: 0 0 0 1px var(--card-background-color);
    }
    button.link {
      margin-top: 8px;
      padding: 0;
      border: 0;
      background: none;
      color: var(--primary-color);
      font: inherit;
      font-size: 0.85em;
      cursor: pointer;
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 16px;
      margin-top: 10px;
      font-size: 0.8em;
      color: var(--secondary-text-color);
    }
    .key {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .swatch {
      width: 14px;
      height: 10px;
      border-radius: 3px;
    }
    .swatch.armed {
      box-shadow: inset 0 0 0 1px var(--divider-color);
    }
    @media (max-width: 600px) {
      .panel {
        padding: 16px;
      }
      .tl-name {
        width: 90px;
      }
      :host([embedded]) .tl-name {
        width: 78px;
      }
      :host([embedded]) .tl-row {
        gap: 6px;
      }
      .tl-share {
        width: 34px;
      }
    }
  `;
}
