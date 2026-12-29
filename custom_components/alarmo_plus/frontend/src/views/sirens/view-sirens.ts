import { LitElement, html, css } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import { UnsubscribeFunc } from 'home-assistant-js-websocket';

import '../../components/alarmo-selector';
import '../../components/alarmo-settings-row';

import { commonStyle } from '../../styles';
import { localize } from '../../../localize/localize';
import { SubscribeMixin } from '../../subscribe-mixin';
import { handleError, sortAlphabetically } from '../../helpers';
import { AlarmoArea, Dictionary, HomeAssistant } from '../../types';
import { Path } from '../../common/navigation';
import { Option } from '../../components/alarmo-select';
import { fetchAreas } from '../../data/websockets';
import { fetchSirens, saveSirens, SIREN_DOMAINS, SirensConfig, sirensAction } from '../../data/sirens';

@customElement('alarm-view-sirens')
export class AlarmViewSirens extends SubscribeMixin(LitElement) {
  @property() hass?: HomeAssistant;

  @property() narrow!: boolean;

  @property() path!: Path;

  @property() config?: SirensConfig;

  @property() areas: Dictionary<AlarmoArea> = {};

  @property() message = '';

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  private async _fetchData(): Promise<void> {
    if (!this.hass) return;
    const [config, areas] = await Promise.all([fetchSirens(this.hass), fetchAreas(this.hass)]);
    this.config = config;
    this.areas = areas;
  }

  private t(key: string) {
    return localize(`panels.sirens.${key}`, this.hass!.language);
  }

  private card() {
    return this.shadowRoot!.querySelector('ha-card') as HTMLElement;
  }

  private save(changes: Partial<SirensConfig>) {
    this.config = { ...this.config!, ...changes };
    saveSirens(this.hass!, changes).catch(e => handleError(e, this.card()));
  }

  private async action(action: 'test' | 'stop') {
    try {
      const { result } = await sirensAction(this.hass!, action);
      this.message = this.t(`actions.results.${result}`);
    } catch (e) {
      handleError(e, this.card());
    }
  }

  private sirenOptions(): Option[] {
    return Object.keys(this.hass!.states)
      .filter(id => SIREN_DOMAINS.includes(id.split('.')[0]))
      .map(id => ({
        value: id,
        name: this.hass!.states[id].attributes.friendly_name || id,
        description: id,
        icon: this.hass!.states[id].attributes.icon,
      }))
      .sort(sortAlphabetically);
  }

  private areaName(areaId: string | null) {
    return (areaId && this.areas[areaId]?.name) || '';
  }

  private renderStatus() {
    const cfg = this.config!;
    const active = cfg.active || [];
    if (active.length) {
      const names = active.map(id => this.hass!.states[id]?.attributes.friendly_name || id).join(', ');
      return html`
        <ha-alert alert-type="error" .title=${this.t(cfg.reason === 'test' ? 'status.testing' : 'status.sounding')}>
          ${names}
          <ha-button slot="action" @click=${() => this.action('stop')}>${this.t('actions.stop')}</ha-button>
        </ha-alert>
      `;
    }
    const last = cfg.last_event;
    if (!last) return html`<div class="card-content last-event">${this.t('last_event.none')}</div>`;
    const area = this.areaName(last.area);
    return html`
      <div class="card-content last-event">
        ${this.t('last_event.title')}: <b>${this.t(`last_event.actions.${last.action}`)}</b>
        (${new Date(last.at).toLocaleString()}${area ? ` – ${area}` : ''}) – ${this.t(`last_event.reasons.${last.reason}`)}
      </div>
    `;
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const cfg = this.config;
    const areaItems = Object.values(this.areas).map(a => ({ value: a.area_id, name: a.name }));

    return html`
      <ha-card header="${this.t('heading')}">
        <div class="card-content">${this.t('description')}</div>
        ${!cfg.enabled
        ? html`<ha-alert alert-type="warning">${this.t('disabled_warning')}</ha-alert>`
        : ''}
        ${this.renderStatus()}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('enabled.heading')}</span>
          <span slot="description">${this.t('enabled.description')}</span>
          <ha-switch
            ?checked=${cfg.enabled}
            @change=${(ev: Event) => this.save({ enabled: (ev.target as HTMLInputElement).checked })}
          ></ha-switch>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('sirens.heading')}</span>
          <span slot="description">${this.t('sirens.description')}</span>
          <alarmo-selector
            .hass=${this.hass}
            .items=${this.sirenOptions()}
            .value=${cfg.sirens}
            label=${this.t('sirens.heading')}
            showSearch
            @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        this.save({ sirens: ev.detail.value as string[] });
      }}
          ></alarmo-selector>
        </alarmo-settings-row>

        ${areaItems.length > 1
        ? html`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">${this.t('areas.heading')}</span>
                <span slot="description">${this.t('areas.description')}</span>
                <alarmo-selector
                  .hass=${this.hass}
                  .items=${areaItems}
                  .value=${cfg.areas}
                  label=${cfg.areas.length ? this.t('areas.heading') : this.t('areas.all')}
                  @value-changed=${(ev: CustomEvent) => {
            ev.stopPropagation();
            this.save({ areas: ev.detail.value as string[] });
          }}
                ></alarmo-selector>
              </alarmo-settings-row>
            `
        : ''}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('max_minutes.heading')}</span>
          <span slot="description">${this.t('max_minutes.description')}</span>
          <ha-input
            type="number"
            label="${this.t('max_minutes.heading')}"
            value=${String(cfg.max_minutes)}
            @change=${(ev: Event) =>
        this.save({
          max_minutes: Math.max(0, Math.min(60, Math.round(Number((ev.target as HTMLInputElement).value) || 0))),
        })}
          ></ha-input>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('volume.heading')}</span>
          <span slot="description">${this.t('volume.description')}</span>
          <ha-input
            type="number"
            label="${this.t('volume.heading')}"
            placeholder="${this.t('volume.default')}"
            value=${cfg.volume === null ? '' : String(cfg.volume)}
            @change=${(ev: Event) => {
        const raw = (ev.target as HTMLInputElement).value;
        const value = raw === '' ? null : Math.max(1, Math.min(100, Math.round(Number(raw) || 100)));
        this.save({ volume: value });
      }}
          ></ha-input>
        </alarmo-settings-row>

        <div class="card-actions">
          <ha-button ?disabled=${!cfg.sirens.length} @click=${() => this.action('test')}>
            ${this.t('actions.test')}
          </ha-button>
          <ha-button appearance="plain" ?disabled=${!cfg.sirens.length} @click=${() => this.action('stop')}>
            ${this.t('actions.stop')}
          </ha-button>
          ${this.message ? html`<span class="message">${this.message}</span>` : ''}
        </div>
      </ha-card>
    `;
  }

  static styles = [
    commonStyle,
    css`
      .last-event {
        color: var(--secondary-text-color);
        padding-top: 0;
      }
      .card-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .message {
        color: var(--secondary-text-color);
      }
      ha-alert {
        display: block;
        margin: 0 16px 16px;
      }
    `,
  ];
}
