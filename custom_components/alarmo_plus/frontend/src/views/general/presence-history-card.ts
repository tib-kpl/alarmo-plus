import { css, html, LitElement, nothing, PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { localize } from '../../../localize/localize';
import { fetchPresence } from '../../data/presence';
import { HomeAssistant } from '../../types';

type LogEvent = {
  t: number;
  sim: string;
  name?: string;
  kind: 'start' | 'stop' | 'action' | 'kept_on';
  reason?: string;
  entity_id?: string;
  service?: string;
  data?: Record<string, any>;
};

type Run = {
  sim: string;
  name?: string;
  start: number;
  end: number | null;
  reason?: string;
  stop_reason?: string;
  actions: number;
};

type LogResult = {
  start: number;
  end: number;
  now: number;
  runs: Run[];
  before: LogEvent[];
  events: LogEvent[];
};

type Segment = {
  from: number;
  to: number;
  event: LogEvent;
  color: string;
  opacity: number;
  // part of the height (covers: how open)
  height: number;
  label: string;
  details: string[];
  swatch?: string;
};

type Row = { id: string; name: string; segs: Segment[]; kept: LogEvent[] };

type Range = 'run' | 'day' | 'week';

const HOUR = 3600;
const LIGHT_DEFAULT = '#f5b942';
const OTHER = 'var(--primary-color)';
const COVER = '#5c8db8';
const GREEN = 'var(--success-color, #2e9e4f)';
const GREY = 'var(--secondary-text-color, #727272)';

const clamp = (v: number, lo = 0, hi = 255) => Math.max(lo, Math.min(hi, Math.round(v)));

/** CIE xy (at full brightness) to an sRGB colour. */
const xyToRgb = (x: number, y: number): number[] => {
  const z = 1 - x - y;
  const Y = 1;
  const X = (Y / y) * x;
  const Z = (Y / y) * z;
  let r = X * 1.656492 - Y * 0.354851 - Z * 0.255038;
  let g = -X * 0.707196 + Y * 1.655397 + Z * 0.036152;
  let b = X * 0.051713 - Y * 0.121364 + Z * 1.01153;
  const max = Math.max(r, g, b, 1e-6);
  [r, g, b] = [r, g, b].map(v => Math.max(0, v / max));
  const gamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  return [r, g, b].map(v => clamp(gamma(v) * 255));
};

/** Colour of white light of a temperature (approximation of Tanner Helland). */
const kelvinToRgb = (kelvin: number): number[] => {
  const t = kelvin / 100;
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  return [clamp(r), clamp(g), clamp(b)];
};

@customElement('alarm-presence-history-card')
export class PresenceHistoryCard extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;

  @state() private range: Range = 'run';
  @state() private runIndex?: number;
  @state() private result?: LogResult;
  @state() private hasSimulations = false;
  @state() private tip?: { left: number; top: number; lines: string[]; swatch?: string };

  private timer?: number;

  private t(key: string, ...args: any[]) {
    return localize(`panels.general.cards.home.presence_history.${key}`, this.hass.language, ...args);
  }

  connectedCallback() {
    super.connectedCallback();
    // a running simulation keeps adding: refreshed every minute
    this.timer = window.setInterval(() => this.load(), 60000);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.timer);
  }

  protected firstUpdated(_changed: PropertyValues) {
    this.load();
  }

  private async load() {
    try {
      this.hasSimulations = Object.keys(await fetchPresence(this.hass)).length > 0;
      if (!this.hasSimulations) return;
      const msg: { type: string; start?: number; end?: number } = { type: 'alarmo_plus/presence_log' };
      const now = Date.now() / 1000;
      if (this.range == 'day') msg.start = now - 24 * HOUR;
      else if (this.range == 'week') msg.start = now - 7 * 24 * HOUR;
      else if (this.runIndex !== undefined && this.result?.runs[this.runIndex]) {
        const run = this.result.runs[this.runIndex];
        msg.start = run.start;
        if (run.end) msg.end = run.end;
      }
      this.result = await this.hass.callWS<LogResult>(msg);
    } catch (_e) {
      this.result = undefined;
    }
  }

  private setRange(range: Range) {
    this.range = range;
    this.runIndex = undefined;
    this.load();
  }

  private selectRun(ev: Event) {
    this.runIndex = Number((ev.target as HTMLSelectElement).value);
    this.load();
  }

  private name(entityId: string): string {
    return this.hass.states[entityId]?.attributes.friendly_name || entityId;
  }

  private fmt(t: number, withDay: boolean): string {
    const options: Intl.DateTimeFormatOptions = withDay
      ? { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { hour: '2-digit', minute: '2-digit' };
    return new Intl.DateTimeFormat(this.hass.language, options).format(new Date(t * 1000));
  }

  private duration(seconds: number): string {
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    return minutes % 60 ? `${hours} h ${String(minutes % 60).padStart(2, '0')}` : `${hours} h`;
  }

  /** What an action did, as a segment (null: the entity is off from then). */
  private describe(event: LogEvent): Omit<Segment, 'from' | 'to' | 'event'> | null {
    const service = (event.service || '').split('.')[1] || '';
    const data = event.data || {};
    if (event.service?.startsWith('cover.')) {
      let position: number | undefined;
      if (service == 'open_cover') position = 100;
      else if (service == 'close_cover') position = 0;
      else if (service == 'set_cover_position') position = Number(data.position);
      if (position === undefined || Number.isNaN(position)) return null;
      const reason = event.reason ? this.t(`shutter_reasons.${event.reason}`) : '';
      return {
        color: COVER,
        opacity: 1,
        height: Math.max(0.12, position / 100),
        label: position >= 100 ? this.t('open') : position <= 0 ? this.t('closed') : this.t('position', '{pct}', position),
        details: reason && !reason.startsWith('panels.') ? [reason] : [],
      };
    }
    if (['turn_off', 'media_stop', 'media_pause'].includes(service)) return null;
    if (event.service?.startsWith('light.')) {
      const details: string[] = [];
      let rgb: number[] | undefined;
      if (data.rgb_color || data.rgbw_color || data.rgbww_color) rgb = (data.rgb_color || data.rgbw_color || data.rgbww_color).slice(0, 3);
      else if (data.hs_color) rgb = undefined;
      else if (data.xy_color) rgb = xyToRgb(data.xy_color[0], data.xy_color[1]);
      else if (data.color_temp_kelvin) {
        rgb = kelvinToRgb(data.color_temp_kelvin);
        details.push(this.t('white', '{kelvin}', data.color_temp_kelvin));
      }
      let color = rgb ? `rgb(${rgb.join(', ')})` : LIGHT_DEFAULT;
      if (data.hs_color) color = `hsl(${Math.round(data.hs_color[0])} ${Math.round(data.hs_color[1])}% ${Math.round(100 - data.hs_color[1] / 2)}%)`;
      const pct = data.brightness_pct ?? (data.brightness !== undefined ? Math.round((data.brightness / 255) * 100) : undefined);
      if (pct !== undefined) details.push(this.t('brightness', '{pct}', pct));
      const coloured = rgb !== undefined || data.hs_color;
      return {
        color,
        opacity: pct !== undefined ? 0.45 + (0.55 * pct) / 100 : 1,
        height: 1,
        label: this.t('on'),
        details,
        swatch: coloured ? color : undefined,
      };
    }
    if (service == 'select_option') {
      return { color: OTHER, opacity: 0.8, height: 1, label: String(data.option ?? ''), details: [] };
    }
    return { color: OTHER, opacity: 0.8, height: 1, label: this.t('on'), details: [] };
  }

  private rows(result: LogResult, start: number, end: number): Row[] {
    const stops = result.events.filter(e => e.kind == 'stop');
    const actions = [...result.before, ...result.events.filter(e => e.kind == 'action')];
    const ids = [...new Set(actions.map(e => e.entity_id!))];
    const domainOrder = (id: string) => (id.startsWith('light.') ? 0 : id.startsWith('cover.') ? 1 : 2);
    ids.sort((a, b) => domainOrder(a) - domainOrder(b) || this.name(a).localeCompare(this.name(b)));
    return ids.map(id => {
      const list = actions.filter(e => e.entity_id == id).sort((a, b) => a.t - b.t);
      const segs: Segment[] = [];
      list.forEach((event, i) => {
        const look = this.describe(event);
        if (!look) return;
        // until the next action, or the end of the simulation that did it
        const next = i < list.length - 1 ? list[i + 1].t : end;
        const stop = stops.find(s => s.sim == event.sim && s.t > event.t);
        const to = Math.min(next, stop ? stop.t : end);
        const from = Math.max(event.t, start);
        if (to > from) segs.push({ ...look, from, to, event });
      });
      const kept = result.events.filter(e => e.kind == 'kept_on' && e.entity_id == id);
      return { id, name: this.name(id), segs, kept };
    });
  }

  private ticks(start: number, end: number, compact: boolean) {
    const span = end - start;
    const step = span <= 8 * HOUR ? HOUR : span <= 30 * HOUR ? 3 * HOUR : 24 * HOUR;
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

  private showTip(ev: MouseEvent, lines: string[], swatch?: string) {
    const box = (this.shadowRoot?.querySelector('.timeline') as HTMLElement | null)?.getBoundingClientRect();
    if (!box) return;
    this.tip = { left: ev.clientX - box.left, top: ev.clientY - box.top, lines, swatch };
  }

  /** Anywhere on a row: the segment under the pointer, or the nearest one. */
  private pointRow(ev: MouseEvent, row: Row, start: number, end: number, withDay: boolean) {
    const band = ev.currentTarget as HTMLElement;
    const rect = band.getBoundingClientRect();
    const span = end - start;
    const at = start + ((ev.clientX - rect.left) / rect.width) * span;
    const slack = (8 / rect.width) * span; // 8 px
    const near = (from: number, to: number) => (at < from ? from - at : at > to ? at - to : 0);
    const kept = row.kept.find(k => near(k.t, k.t) <= slack);
    if (kept) {
      this.showTip(ev, [row.name, this.t('kept_on'), this.fmt(kept.t, withDay)]);
      return;
    }
    let best: Segment | undefined;
    for (const seg of row.segs) if (near(seg.from, seg.to) <= slack && (!best || near(seg.from, seg.to) < near(best.from, best.to))) best = seg;
    if (!best) {
      this.showTip(ev, [row.name, this.t('off'), this.fmt(at, withDay)]);
      return;
    }
    const until = best.to >= (this.result?.now ?? 0) - 60 ? this.t('now') : this.fmt(best.to, withDay);
    this.showTip(
      ev,
      [
        `${row.name} · ${best.label}`,
        `${this.fmt(best.from, withDay)} → ${until} (${this.duration(best.to - best.from)})`,
        ...best.details,
      ],
      best.swatch
    );
  }

  render() {
    if (!this.hass || !this.hasSimulations || !this.result) return nothing;
    const result = this.result;
    const start = result.start;
    const end = result.end;
    const span = Math.max(end - start, 60);
    const pct = (t: number) => Math.max(0, Math.min(100, ((t - start) / span) * 100));
    const withDay = span > 20 * HOUR || new Date(start * 1000).getDate() != new Date(end * 1000).getDate();
    const compact = (this.clientWidth || 1000) < 560;
    const rows = this.rows(result, start, end);
    const ticks = this.ticks(start, end, compact);
    const marks = result.events.filter(e => e.kind == 'start' || e.kind == 'stop');
    const actions = result.events.filter(e => e.kind == 'action').length;
    const kept = result.events.filter(e => e.kind == 'kept_on').length;
    const runs = [...result.runs].reverse();
    const shownRun =
      this.range == 'run' ? (this.runIndex !== undefined ? result.runs[this.runIndex] : result.runs[result.runs.length - 1]) : undefined;
    const runLabel = (run: Run) =>
      `${run.name ?? ''} · ${this.fmt(run.start, true)} → ${run.end ? this.fmt(run.end, true) : this.t('running')}`;

    const figures = [
      { value: String(actions), label: this.t('figures.actions') },
      { value: String(rows.length), label: this.t('figures.devices') },
      ...(shownRun ? [{ value: this.duration((shownRun.end ?? result.now) - shownRun.start), label: this.t('figures.duration') }] : []),
      ...(kept ? [{ value: String(kept), label: this.t('figures.kept') }] : []),
    ];

    return html`
      <ha-card class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">${this.t('title')}</div>
            <div class="secondary">${this.t('hint')}</div>
          </div>
          <div class="segmented">
            ${(['run', 'day', 'week'] as const).map(
              r => html`<button class=${this.range == r ? 'on' : ''} @click=${() => this.setRange(r)}>${this.t(`range.${r}`)}</button>`
            )}
          </div>
        </div>
        ${this.range == 'run' && runs.length > 1
          ? html`
              <select class="runs" @change=${this.selectRun} aria-label=${this.t('range.run')}>
                ${runs.map((run, i) => {
                  const index = result.runs.length - 1 - i;
                  const selected = this.runIndex !== undefined ? this.runIndex == index : i == 0;
                  return html`<option value=${index} ?selected=${selected}>${runLabel(run)}</option>`;
                })}
              </select>
            `
          : nothing}
        ${!result.runs.length && !rows.length
          ? html`<div class="empty">${this.t('empty')}</div>`
          : html`
              <div class="figures">
                ${figures.map(
                  f => html`<div class="figure"><div class="figure-value">${f.value}</div><div class="figure-label">${f.label}</div></div>`
                )}
              </div>
              <div class="timeline" @mouseleave=${() => (this.tip = undefined)}>
                ${rows.length
                  ? rows.map(
                      r => html`
                        <div class="tl-row">
                          <div class="tl-name" title=${r.name}>${r.name}</div>
                          <div class="tl-band" @mousemove=${(ev: MouseEvent) => this.pointRow(ev, r, start, end, withDay)}>
                            ${ticks.map(tick => html`<span class="tl-grid" style="left: ${tick.at}%"></span>`)}
                            ${marks.map(m => html`<span class="tl-line" style="left: ${pct(m.t)}%"></span>`)}
                            ${r.segs.map(
                              seg => html`
                                <span
                                  class="tl-seg"
                                  style="left: ${pct(seg.from)}%; width: ${pct(seg.to) - pct(seg.from)}%; top: ${(1 - seg.height) * 100}%;
                                    background: ${seg.color}; opacity: ${seg.opacity}"
                                ></span>
                              `
                            )}
                            ${r.kept.map(k => html`<span class="tl-kept" style="left: ${pct(k.t)}%"></span>`)}
                          </div>
                        </div>
                      `
                    )
                  : html`<div class="empty">${this.t('no_action')}</div>`}
                <div class="tl-row events">
                  <div class="tl-name">${this.t('events')}</div>
                  <div class="tl-band marks">
                    ${ticks.map(tick => html`<span class="tl-grid" style="left: ${tick.at}%"></span>`)}
                    ${marks.map(m => {
                      const startMark = m.kind == 'start';
                      const reason = this.t(`reasons.${m.kind}.${m.reason || 'manual'}`);
                      return html`
                        <span
                          class="tl-mark"
                          style="left: ${pct(m.t)}%; --accent: ${startMark ? GREEN : GREY}"
                          @mousemove=${(ev: MouseEvent) =>
                            this.showTip(ev, [
                              `${m.name ?? ''} · ${this.t(startMark ? 'start' : 'stop')}`,
                              reason.startsWith('panels.') ? '' : reason,
                              this.fmt(m.t, withDay),
                            ].filter(Boolean))}
                        ><ha-icon icon=${startMark ? 'mdi:play' : 'mdi:stop'}></ha-icon></span>
                      `;
                    })}
                  </div>
                </div>
                <div class="tl-row axis-row">
                  <div class="tl-name"></div>
                  <div class="tl-axis">
                    ${ticks.map(tick => html`<span style="left: ${tick.at}%">${tick.label}</span>`)}
                  </div>
                </div>
                ${this.tip
                  ? html`
                      <div class="tl-tip" style="left: ${this.tip.left}px; top: ${this.tip.top}px">
                        ${this.tip.lines.map((l, i) =>
                          i
                            ? html`<div>${l}</div>`
                            : html`<b>${this.tip!.swatch ? html`<span class="tip-swatch" style="background: ${this.tip!.swatch}"></span>` : nothing}${l}</b>`
                        )}
                      </div>
                    `
                  : nothing}
              </div>
              <div class="legend">
                <span class="key"><span class="swatch" style="background: ${LIGHT_DEFAULT}"></span>${this.t('legend.light')}</span>
                <span class="key"><span class="swatch" style="background: ${COVER}"></span>${this.t('legend.cover')}</span>
                <span class="key"><span class="swatch" style="background: ${OTHER}; opacity: 0.8"></span>${this.t('legend.other')}</span>
                <span class="key"><span class="dot"></span>${this.t('legend.kept')}</span>
              </div>
            `}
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
    select.runs {
      max-width: 100%;
      margin-bottom: 12px;
      padding: 6px 10px;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      background: var(--card-background-color);
      color: var(--primary-text-color);
      font: inherit;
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
    .figure-value {
      font-size: 1.5em;
      font-weight: 500;
      line-height: 1.2;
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
    .tl-row.events {
      height: 30px;
      margin-top: 4px;
    }
    .tl-name {
      width: 140px;
      flex: none;
      font-size: 0.85em;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tl-row.events .tl-name {
      color: var(--secondary-text-color);
    }
    .tl-band {
      position: relative;
      flex: 1;
      height: 16px;
      border-radius: 4px;
      background: var(--secondary-background-color);
    }
    .tl-band.marks {
      height: 26px;
      background: none;
      border-top: 1px solid var(--divider-color);
    }
    .tl-grid,
    .tl-line {
      position: absolute;
      top: -5px;
      bottom: -5px;
      width: 1px;
      background: var(--divider-color);
      pointer-events: none;
    }
    .tl-line {
      background: var(--secondary-text-color);
      opacity: 0.5;
    }
    .tl-seg {
      position: absolute;
      bottom: 0;
      min-width: 2px;
      border-radius: 3px;
      /* a thin edge: a white lamp stays visible on a light card */
      box-shadow:
        0 0 0 1px var(--card-background-color),
        inset 0 0 0 1px rgba(0, 0, 0, 0.18);
      pointer-events: none;
    }
    .tl-kept,
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #3f51b5;
      box-shadow: 0 0 0 2px var(--card-background-color);
    }
    .tl-kept {
      position: absolute;
      top: 4px;
      margin-left: -4px;
      pointer-events: none;
    }
    .tl-mark {
      position: absolute;
      top: 3px;
      width: 22px;
      height: 22px;
      margin-left: -11px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--card-background-color);
      color: var(--accent);
      box-shadow: 0 0 0 2px var(--card-background-color);
      --mdc-icon-size: 16px;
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
    @media (max-width: 600px) {
      .panel {
        padding: 16px;
      }
      .tl-name {
        width: 90px;
      }
    }
  `;
}
