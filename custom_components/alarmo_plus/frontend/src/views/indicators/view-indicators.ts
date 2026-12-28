import { LitElement, html, css } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import { UnsubscribeFunc } from 'home-assistant-js-websocket';

import '../../components/alarmo-selector';
import '../../components/alarmo-settings-row';

import { commonStyle } from '../../styles';
import { localize } from '../../../localize/localize';
import { SubscribeMixin } from '../../subscribe-mixin';
import { handleError, sortAlphabetically } from '../../helpers';
import { HomeAssistant } from '../../types';
import { Path } from '../../common/navigation';
import { Option } from '../../components/alarmo-select';
import {
  fetchIndicators,
  IndicatorsConfig,
  INDICATOR_ARM_MODES,
  INDICATOR_STATES,
  saveIndicators,
} from '../../data/indicators';

@customElement('alarm-view-indicators')
export class AlarmViewIndicators extends SubscribeMixin(LitElement) {
  @property() hass?: HomeAssistant;

  @property() narrow!: boolean;

  @property() path!: Path;

  @property() config?: IndicatorsConfig;

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  private async _fetchData(): Promise<void> {
    if (!this.hass) return;
    this.config = await fetchIndicators(this.hass);
  }

  private t(key: string) {
    return localize(`panels.indicators.${key}`, this.hass!.language);
  }

  private save(changes: Partial<IndicatorsConfig> | { states: Record<string, any> }) {
    this.config = { ...this.config!, ...(changes as any) };
    saveIndicators(this.hass!, changes as any).catch(e =>
      handleError(e, this.shadowRoot!.querySelector('ha-card') as HTMLElement)
    );
  }

  private saveState(
    state: string,
    values: { enabled?: boolean; color?: string; blinks?: number; only_from?: string[] }
  ) {
    const states = { ...this.config!.states, [state]: { ...this.config!.states[state], ...values } };
    this.config = { ...this.config!, states };
    saveIndicators(this.hass!, { states: { [state]: values } }).catch(e =>
      handleError(e, this.shadowRoot!.querySelector('ha-card') as HTMLElement)
    );
  }

  private lightOptions(): Option[] {
    return Object.keys(this.hass!.states)
      .filter(id => id.startsWith('light.') || id.startsWith('switch.'))
      .map(id => ({
        value: id,
        name: this.hass!.states[id].attributes.friendly_name || id,
        description: id,
        icon: this.hass!.states[id].attributes.icon,
      }))
      .sort(sortAlphabetically);
  }

  private test(state: string) {
    this.hass!.callService('alarmo_plus', 'indicator_test', { state });
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const cfg = this.config;

    return html`
      <ha-card header="${this.t('heading')}">
        <div class="card-content">${this.t('description')}</div>
        ${!cfg.enabled
        ? html`
              <ha-alert alert-type="warning">${this.t('disabled_warning')}</ha-alert>
            `
        : ''}
        ${cfg.last_change
        ? html`
              <div class="card-content last-change">
                ${this.t('last_change.title')}:
                <b>${this.t(`states.names.${cfg.last_change.state}`)}</b>
                (${new Date(cfg.last_change.at).toLocaleTimeString()}) – ${this.t(`last_change.results.${cfg.last_change.result}`)}
              </div>
            `
        : html`
              <div class="card-content last-change">${this.t('last_change.none')}</div>
            `}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('enabled.heading')}</span>
          <span slot="description">${this.t('enabled.description')}</span>
          <ha-switch
            ?checked=${cfg.enabled}
            @change=${(ev: Event) => this.save({ enabled: (ev.target as HTMLInputElement).checked })}
          ></ha-switch>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('lights.heading')}</span>
          <span slot="description">${this.t('lights.description')}</span>
          <alarmo-selector
            .hass=${this.hass}
            .items=${this.lightOptions()}
            .value=${cfg.lights}
            label=${this.t('lights.heading')}
            showSearch
            @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        this.save({ lights: ev.detail.value as string[] });
      }}
          ></alarmo-selector>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('duration.heading')}</span>
          <span slot="description">${this.t('duration.description')}</span>
          <ha-input
            type="number"
            label="${this.t('duration.heading')}"
            value=${String(cfg.duration)}
            @change=${(ev: Event) =>
        this.save({ duration: Math.max(1, Math.min(120, Number((ev.target as HTMLInputElement).value) || 5)) })}
          ></ha-input>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('brightness.heading')}</span>
          <span slot="description">${this.t('brightness.description')}</span>
          <ha-input
            type="number"
            label="${this.t('brightness.heading')}"
            value=${String(cfg.brightness)}
            @change=${(ev: Event) =>
        this.save({ brightness: Math.max(1, Math.min(100, Number((ev.target as HTMLInputElement).value) || 100)) })}
          ></ha-input>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('blink_interval.heading')}</span>
          <span slot="description">${this.t('blink_interval.description')}</span>
          <ha-input
            type="number"
            label="${this.t('blink_interval.heading')}"
            value=${String(cfg.blink_interval)}
            @change=${(ev: Event) =>
        this.save({ blink_interval: Math.max(0.2, Math.min(30, Number((ev.target as HTMLInputElement).value) || 0.4)) })}
          ></ha-input>
        </alarmo-settings-row>
      </ha-card>

      <ha-card header="${this.t('states.title')}">
        <div class="card-content">${this.t('states.description')}</div>
        ${INDICATOR_STATES.map(
      state => html`
            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${this.t(`states.names.${state}`)}</span>
              <div class="state-controls ${this.narrow ? 'narrow' : ''}">
                <ha-input
                  class="blinks"
                  type="number"
                  label="${this.t('blinks')}"
                  value=${String(cfg.states[state].blinks)}
                  ?disabled=${!cfg.states[state].enabled}
                  @change=${(ev: Event) =>
          this.saveState(state, {
            blinks: Math.max(0, Math.min(30, Math.round(Number((ev.target as HTMLInputElement).value) || 0))),
          })}
                ></ha-input>
                <span class="swatch" style="background: ${cfg.states[state].color}" ?data-disabled=${!cfg.states[state].enabled}>
                  <input
                    type="color"
                    aria-label="${this.t(`states.names.${state}`)}"
                    .value=${cfg.states[state].color}
                    ?disabled=${!cfg.states[state].enabled}
                    @change=${(ev: Event) => this.saveState(state, { color: (ev.target as HTMLInputElement).value })}
                  />
                </span>
                <ha-button appearance="plain" ?disabled=${!cfg.lights.length} @click=${() => this.test(state)}>
                  ${this.t('test')}
                </ha-button>
                <ha-switch
                  ?checked=${cfg.states[state].enabled}
                  @change=${(ev: Event) => this.saveState(state, { enabled: (ev.target as HTMLInputElement).checked })}
                ></ha-switch>
              </div>
            </alarmo-settings-row>
          `
    )}
        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('only_from.heading')}</span>
          <span slot="description">${this.t('only_from.description')}</span>
          <alarmo-selector
            .hass=${this.hass}
            .items=${INDICATOR_ARM_MODES.map(mode => ({
      value: mode,
      name: localize(`common.modes_short.${mode}`, this.hass!.language),
    }))}
            .value=${cfg.states.disarmed.only_from || []}
            label=${this.t('only_from.heading')}
            @value-changed=${(ev: CustomEvent) => {
      ev.stopPropagation();
      this.saveState('disarmed', { only_from: ev.detail.value as string[] });
    }}
          ></alarmo-selector>
        </alarmo-settings-row>
      </ha-card>
    `;
  }

  static styles = [
    commonStyle,
    css`
      .last-change {
        color: var(--secondary-text-color);
        padding-top: 0;
      }
      .state-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        justify-content: flex-end;
        min-width: 0;
      }
      .state-controls.narrow {
        justify-content: flex-start;
      }
      ha-input.blinks {
        flex: 1 1 90px;
        width: 110px;
        min-width: 90px;
        max-width: 160px;
      }
      /* iOS draws no swatch in a restyled colour input: the colour is painted by
         the wrapper and the (invisible) input on top of it opens the picker. */
      .swatch {
        position: relative;
        display: inline-block;
        flex: none;
        width: 44px;
        height: 32px;
        border: 1px solid var(--divider-color);
        border-radius: 6px;
        overflow: hidden;
      }
      .swatch[data-disabled] {
        opacity: 0.4;
      }
      .swatch input[type='color'] {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
        border: none;
        opacity: 0;
        cursor: pointer;
      }
      .swatch input[type='color']:disabled {
        cursor: default;
      }
    `,
  ];
}
