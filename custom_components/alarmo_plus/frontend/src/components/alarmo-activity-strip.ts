import { css, html, LitElement, nothing, svg } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

const BAR = 3;
const HEIGHT = 24;

/**
 * Detections of a sensor per window of a few hours over the last days, as a
 * small bar chart. Pointing at a bar shows its window and count.
 */
@customElement('alarmo-activity-strip')
export class AlarmoActivityStrip extends LitElement {
  @property({ attribute: false }) strip: (number | null)[] = [];

  /** Start of the first window (seconds since epoch) and length of a window. */
  @property({ type: Number }) start = 0;
  @property({ type: Number }) window = 7200;

  @property() lang = 'en';

  /** Texts: label, total ({count}), count ({count}), none, nothing_yet, no_data. */
  @property({ attribute: false }) texts: Record<string, string> = {};

  @property({ type: Boolean }) disabled = false;

  @state() private index: number | null = null;
  @state() private tipLeft = 0;
  @state() private tipTop = 0;

  render() {
    const strip = this.strip || [];
    if (!strip.length) return nothing;
    const max = Math.max(1, ...strip.map(v => v || 0));
    const total = strip.reduce<number>((sum, v) => sum + (v || 0), 0);
    const bars = strip.map((value, i) => {
      const x = i * BAR;
      if (!value) {
        // no detection: a thin line, dotted when there is no data at all
        return svg`<rect x=${x} y=${HEIGHT - 1} width=${BAR - (value === null ? 2 : 0)} height="1"
          fill="var(--divider-color)" />`;
      }
      const h = 3 + ((HEIGHT - 4) * value) / max;
      return svg`<rect x=${x} y=${HEIGHT - h} width=${BAR - 1} height=${h} rx="0.5" fill="var(--strip-color)" />`;
    });
    return html`
      <div
        class="box ${this.disabled ? 'disabled' : ''}"
        @pointermove=${this.point}
        @pointerdown=${this.point}
        @pointerleave=${this.leave}
        @click=${(ev: Event) => ev.stopPropagation()}
      >
        <svg
          viewBox="0 0 ${strip.length * BAR} ${HEIGHT}"
          preserveAspectRatio="none"
          role="img"
          aria-label=${this.texts.label || ''}
        >
          ${bars}
          ${this.index !== null
            ? svg`<rect x=${this.index * BAR} y="0" width=${BAR} height=${HEIGHT}
                fill="var(--primary-text-color)" fill-opacity="0.25" />`
            : nothing}
        </svg>
        <div class="total">${(this.texts.total || '{count}').replace('{count}', String(total))}</div>
        ${this.index !== null
          ? html`<div class="tip" style="left: ${this.tipLeft}px; top: ${this.tipTop}px">${this.windowText(this.index)}</div>`
          : nothing}
      </div>
    `;
  }

  private point(ev: PointerEvent) {
    const svgEl = this.shadowRoot!.querySelector('svg')!;
    const rect = svgEl.getBoundingClientRect();
    const count = this.strip.length;
    const index = Math.min(count - 1, Math.max(0, Math.floor(((ev.clientX - rect.left) / rect.width) * count)));
    this.index = index;
    const x = rect.left + ((index + 0.5) / count) * rect.width;
    // kept inside the window (the tooltip is about 220px wide at most)
    this.tipLeft = Math.min(window.innerWidth - 110, Math.max(110, x));
    this.tipTop = rect.top - 6;
  }

  private leave() {
    this.index = null;
  }

  /** "Thu 31/12 14:00 – 16:00: 3 detections" for one window. */
  private windowText(index: number): string {
    const window = this.window || 7200;
    const first = this.start || Math.floor(Date.now() / 1000 / window) * window - (this.strip.length - 1) * window;
    const from = new Date((first + index * window) * 1000);
    const to = new Date((first + (index + 1) * window) * 1000);
    const period = `${from.toLocaleString(this.lang, {
      weekday: 'short',
      day: 'numeric',
      month: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })} – ${to.toLocaleTimeString(this.lang, { hour: '2-digit', minute: '2-digit' })}`;
    const value = this.strip[index];
    const current = index == this.strip.length - 1;
    let what: string;
    if (value === null) what = this.texts.no_data || '';
    else if (value === 0) what = (current ? this.texts.nothing_yet : this.texts.none) || '0';
    else what = (this.texts.count || '{count}').replace('{count}', String(value));
    return `${period} : ${what}`;
  }

  static styles = css`
    :host {
      display: block;
      --strip-color: var(--primary-color);
    }
    .box {
      position: relative;
      max-width: 210px;
      touch-action: pan-y;
    }
    .box.disabled {
      opacity: 0.5;
    }
    svg {
      display: block;
      width: 100%;
      height: ${HEIGHT}px;
    }
    .total {
      font-size: 0.8em;
      color: var(--secondary-text-color);
      margin-top: 2px;
    }
    .tip {
      position: fixed;
      z-index: 10;
      pointer-events: none;
      white-space: nowrap;
      transform: translate(-50%, -100%);
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      line-height: 1.4;
      color: #fff;
      background: rgba(50, 50, 50, 0.92);
    }
  `;
}
