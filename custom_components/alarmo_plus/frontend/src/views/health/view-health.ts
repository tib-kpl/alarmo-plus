import { LitElement, html, css, nothing } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import { UnsubscribeFunc } from 'home-assistant-js-websocket';

import '../../components/alarmo-table.ts';
import '../../components/alarmo-settings-row';

import { commonStyle } from '../../styles';
import { localize } from '../../../localize/localize';
import { SubscribeMixin } from '../../subscribe-mixin';
import { handleError, sortAlphabetically } from '../../helpers';
import { AlarmoConfig, Dictionary, HomeAssistant } from '../../types';
import { Path } from '../../common/navigation';
import { TableColumn, TableData } from '../../components/alarmo-table';
import { fetchConfig, fetchSensorHealth, saveConfig, SensorHealth } from '../../data/websockets';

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

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  private async _fetchData(): Promise<void> {
    if (!this.hass) return;
    this.health = await fetchSensorHealth(this.hass);
    this.config = await fetchConfig(this.hass);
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
    if (!this.hass || !this.health || !this.config) return html``;

    const items = Object.values(this.health).sort((a, b) => RANK[a.status] - RANK[b.status] || sortAlphabetically(a.name, b.name));
    const count = (statuses: string[]) => items.filter(e => statuses.includes(e.status)).length;

    return html`
      <ha-card header="${this.t('heading')}">
        <div class="card-content">${this.t('description')}</div>
        <div class="card-content summary">
          <span class="chip" style="--c: ${COLORS.ok}">${this.t('summary.ok', '{number}', count(['ok', 'learning']))}</span>
          <span class="chip" style="--c: ${COLORS.watch}">${this.t('summary.watch', '{number}', count(['watch']))}</span>
          <span class="chip" style="--c: ${COLORS.check}">${this.t('summary.problem', '{number}', count(['check', 'failed']))}</span>
        </div>
        <alarmo-table .columns=${this.columns()} .data=${this.rows(items)}>
          ${this.t('no_items')}
        </alarmo-table>
      </ha-card>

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

      <ha-card header="${this.t('how.title')}">
        <div class="card-content how">
          <p>${this.t('how.intro')}</p>
          <ul>
            <li>${this.t('how.battery')}</li>
            <li>${this.t('how.unavailable')}</li>
            <li>${this.t('how.rhythm')}</li>
            <li>${this.t('how.pulse')}</li>
          </ul>
          <p>${this.t('how.report')}</p>
        </div>
      </ha-card>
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
        `,
      },
      status: {
        title: this.t('columns.status'),
        width: '25%',
        text: true,
        renderer: (data: any) => html`
          <span class="chip" style="--c: ${COLORS[data.status] || COLORS.ok}">${this.t(`status.${data.status}`)}</span>
          ${data.reasonText ? html`<span class="secondary">${data.reasonText}</span>` : nothing}
        `,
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
        display: inline-block;
        padding: 2px 12px;
        margin: 0 8px 4px 0;
        border-radius: 12px;
        font-size: 0.9em;
        color: #fff;
        background: var(--c, var(--secondary-text-color));
      }
      .secondary {
        display: block;
        font-size: 0.85em;
        color: var(--secondary-text-color);
      }
      .summary {
        padding-top: 0;
      }
      .how ul {
        margin: 4px 0 8px;
        padding-left: 20px;
      }
    `,
  ];
}
