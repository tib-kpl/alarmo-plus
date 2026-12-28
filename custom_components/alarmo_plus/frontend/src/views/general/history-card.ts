import { css, html, LitElement, nothing, PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { localize } from '../../../localize/localize';
import { commonStyle } from '../../styles';
import { HomeAssistant } from '../../types';

type LogEntry = {
  when: number;
  name?: string;
  state?: string;
  message?: string;
  entity_id?: string;
};

const STATE_ICONS: Record<string, string> = {
  disarmed: 'mdi:shield-off-outline',
  armed_home: 'mdi:shield-home',
  armed_away: 'mdi:shield-lock',
  armed_night: 'mdi:shield-moon',
  armed_custom_bypass: 'mdi:shield-star',
  armed_vacation: 'mdi:shield-airplane',
  arming: 'mdi:shield-sync',
  pending: 'mdi:shield-alert',
  triggered: 'mdi:bell-ring',
};

const STATE_COLORS: Record<string, string> = {
  disarmed: 'var(--success-color)',
  triggered: 'var(--error-color)',
  pending: 'var(--warning-color)',
  arming: 'var(--warning-color)',
};

const HOURS: Record<string, number> = { day: 24, week: 24 * 7 };

@customElement('alarm-history-card')
export class AlarmHistoryCard extends LitElement {
  @property({ attribute: false }) hass!: HomeAssistant;

  @state() private range: 'day' | 'week' = 'day';
  @state() private entries?: LogEntry[];
  @state() private failed = false;

  private signature = '';

  private alarmEntities(): string[] {
    return Object.keys(this.hass.states).filter(
      id => id.startsWith('alarm_control_panel.') && 'bypassed_sensors' in this.hass.states[id].attributes
    );
  }

  private async load() {
    const ids = this.alarmEntities();
    if (!ids.length) {
      this.entries = [];
      return;
    }
    const end = new Date();
    const start = new Date(end.getTime() - HOURS[this.range] * 3600 * 1000);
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
        .slice(0, 300);
      this.failed = false;
    } catch (_e) {
      this.failed = true;
      this.entries = [];
    }
  }

  firstUpdated() {
    this.load();
  }

  protected updated(changed: PropertyValues) {
    if (!changed.has('hass') || !this.entries) return;
    // reload when the state of an alarm changes
    const signature = this.alarmEntities()
      .map(id => `${id}:${this.hass.states[id].state}:${this.hass.states[id].last_changed}`)
      .join('|');
    if (this.signature && signature !== this.signature) this.load();
    this.signature = signature;
  }

  private setRange(range: 'day' | 'week') {
    this.range = range;
    this.load();
  }

  private describe(e: LogEntry) {
    if (e.state) {
      const text = this.hass.localize(`component.alarm_control_panel.entity_component._.state.${e.state}`) || e.state;
      return { icon: STATE_ICONS[e.state] || 'mdi:shield', color: STATE_COLORS[e.state], text };
    }
    return { icon: 'mdi:text-box-outline', color: undefined, text: e.message || '' };
  }

  private t(key: string) {
    return localize(`panels.general.cards.history.${key}`, this.hass.language);
  }

  render() {
    if (!this.hass) return nothing;
    const dateFormat = new Intl.DateTimeFormat(this.hass.language, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return html`
      <ha-card header="${this.t('title')}">
        <div class="card-content">${this.t('description')}</div>
        <div class="toolbar">
          ${(['day', 'week'] as const).map(
            r => html`
              <ha-button appearance=${this.range == r ? 'filled' : 'plain'} @click=${() => this.setRange(r)}>
                ${this.t(`range.${r}`)}
              </ha-button>
            `
          )}
          <ha-button appearance="plain" @click=${() => this.load()}>
            <ha-icon slot="start" icon="mdi:refresh"></ha-icon>
            ${this.t('refresh')}
          </ha-button>
        </div>
        ${!this.entries
          ? html`<div class="card-content">…</div>`
          : this.failed
            ? html`<div class="card-content">${this.t('error')}</div>`
            : !this.entries.length
              ? html`<div class="card-content">${this.t('empty')}</div>`
              : html`
                  <div class="events">
                    ${this.entries.map(e => {
                      const d = this.describe(e);
                      return html`
                        <div class="event">
                          <ha-icon icon="${d.icon}" style="${d.color ? `color: ${d.color}` : ''}"></ha-icon>
                          <div class="what">
                            <span>${d.text}</span>
                            ${e.name ? html`<span class="secondary">${e.name}</span>` : nothing}
                          </div>
                          <span class="when">${dateFormat.format(new Date(e.when))}</span>
                        </div>
                      `;
                    })}
                  </div>
                `}
      </ha-card>
    `;
  }

  static styles = [
    commonStyle,
    css`
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding: 0 16px 8px;
      }
      .events {
        display: flex;
        flex-direction: column;
      }
      .event {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 8px 16px;
        border-top: 1px solid var(--divider-color);
      }
      .what {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .what span:first-child {
        overflow-wrap: anywhere;
      }
      .when {
        color: var(--secondary-text-color);
        font-size: 0.9em;
        white-space: nowrap;
      }
      @media (max-width: 600px) {
        .event {
          flex-wrap: wrap;
        }
        .when {
          width: 100%;
          padding-left: 40px;
          white-space: normal;
        }
      }
    `,
  ];
}
