import { LitElement, html, css } from 'lit';
import { property, customElement, state } from 'lit/decorators.js';
import { UnsubscribeFunc } from 'home-assistant-js-websocket';

import '../../components/alarmo-select';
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
  IndicatorStateConfig,
  INDICATOR_ARM_MODES,
  INDICATOR_STATES,
  INDICATOR_UNTIL_CHANGE_STATES,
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
    values: Partial<IndicatorStateConfig>
  ) {
    const states = { ...this.config!.states, [state]: { ...this.config!.states[state], ...values } };
    this.config = { ...this.config!, states };
    saveIndicators(this.hass!, { states: { [state]: values } }).catch(e =>
      handleError(e, this.shadowRoot!.querySelector('ha-card') as HTMLElement)
    );
  }

  // states whose own lamps are being chosen (the list may still be empty)
  @state() private _ownLights = new Set<string>();

  private hasOwnLights(state: string, settings: IndicatorStateConfig): boolean {
    return (settings.lights || []).length > 0 || this._ownLights.has(state);
  }

  private setOwnLights(state: string, own: boolean) {
    const next = new Set(this._ownLights);
    if (own) next.add(state);
    else next.delete(state);
    this._ownLights = next;
    // back to the default lamps: forget the state's own list
    if (!own && (this.config!.states[state].lights || []).length) this.saveState(state, { lights: [] });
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

  private renderState(state: string) {
    const cfg = this.config!;
    const settings = cfg.states[state];
    const off = !settings.enabled;
    const canStay = INDICATOR_UNTIL_CHANGE_STATES.includes(state);
    // until the change, lamps flash until it happens: no number of flashes
    const stays = canStay && settings.until_change;
    const own = this.hasOwnLights(state, settings);
    const name = this.t(`states.names.${state}`);
    const select = (
      cls: string,
      label: string,
      items: Option[],
      value: string,
      onChange: (value: string) => void
    ) => html`
      <alarmo-select
        class="${cls}"
        .hass=${this.hass}
        label="${label}"
        .items=${items}
        .value=${value}
        @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        onChange(ev.detail.value);
      }}
      ></alarmo-select>
    `;
    const row = (heading: string, control: unknown) => html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${heading}</span>
        ${control}
      </alarmo-settings-row>
    `;
    const options = (group: string, keys: string[]) => keys.map(e => ({ value: e, name: this.t(`${group}.${e}`) }));
    // line 1: name, what the lamps will do, test and the on/off switch; then, only
    // when the state is on, its settings in the order of the questions they answer:
    // which lamps, what colour, how they behave, how long
    return html`
      <alarmo-settings-row .narrow=${this.narrow} class="state-row ${off ? '' : 'open'}">
        <span slot="heading">${name}</span>
        <span slot="description">${this.summary(state, settings)}</span>
        <div class="row-actions">
          ${off
        ? ''
        : html`
                <ha-button
                  appearance="plain"
                  ?disabled=${!(settings.lights.length || cfg.lights.length)}
                  @click=${() => this.test(state)}
                >
                  ${this.t('test')}
                </ha-button>
              `}
          <ha-switch
            aria-label="${name}"
            ?checked=${settings.enabled}
            @change=${(ev: Event) => this.saveState(state, { enabled: (ev.target as HTMLInputElement).checked })}
          ></ha-switch>
        </div>
      </alarmo-settings-row>
      ${off
        ? ''
        : html`
            <div class="state-settings ${this.narrow ? 'narrow' : ''}">
              ${row(
          this.t('lights.state_heading'),
          html`
                  <div class="lamps">
                    ${select(
            'scope',
            this.t('lights.state_heading'),
            ['default', 'own'].map(e => ({ value: e, name: this.t(`lights.state_${e}`) })),
            own ? 'own' : 'default',
            value => this.setOwnLights(state, value === 'own')
          )}
                    ${own
              ? html`
                          <alarmo-selector
                            .hass=${this.hass}
                            .items=${this.lightOptions()}
                            .value=${settings.lights || []}
                            label=${this.t('lights.state')}
                            showSearch
                            @value-changed=${(ev: CustomEvent) => {
                ev.stopPropagation();
                this.saveState(state, { lights: ev.detail.value as string[] });
              }}
                          ></alarmo-selector>
                        `
              : ''}
                  </div>
                `
        )}
              ${row(
          this.t('color'),
          html`
                  <label class="color-field" title="${this.t('color')}">
                    <span class="color-bar" style="background: ${settings.color}"></span>
                    <input
                      type="color"
                      .value=${settings.color}
                      @change=${(ev: Event) => this.saveState(state, { color: (ev.target as HTMLInputElement).value })}
                    />
                  </label>
                `
        )}
              ${row(
          this.t('effect.heading'),
          select(
            'effect',
            this.t('effect.heading'),
            options('effect', ['steady', 'blink']),
            settings.blink_color ? 'blink' : 'steady',
            value => this.saveState(state, { blink_color: value === 'blink' })
          )
        )}
              ${row(
          this.t('effect_plain.heading'),
          select(
            'effect',
            this.t('effect_plain.heading'),
            options('effect_plain', ['steady', 'blink']),
            settings.blink_plain ? 'blink' : 'steady',
            value => this.saveState(state, { blink_plain: value === 'blink' })
          )
        )}
              ${canStay
        ? row(
          this.t('length.heading'),
          select(
            'length',
            this.t('length.heading'),
            options('length', ['duration', 'until_change']),
            settings.until_change ? 'until_change' : 'duration',
            value => this.saveState(state, { until_change: value === 'until_change' })
          )
        )
        : ''}
              ${stays || !(settings.blink_color || settings.blink_plain)
        ? ''
        : row(
          this.t('blinks_count'),
          html`
                      <ha-input
                        type="number"
                        label="${this.t('blinks_count')}"
                        value=${String(settings.blinks)}
                        @change=${(ev: Event) =>
              this.saveState(state, {
                blinks: Math.max(0, Math.min(30, Math.round(Number((ev.target as HTMLInputElement).value) || 0))),
              })}
                      ></ha-input>
                    `
        )}
              ${state === 'disarmed' ? this.renderOnlyFrom() : ''}
            </div>
          `}
      ${state === 'disarmed' && off ? this.renderOnlyFrom() : ''}
    `;
  }

  /** What the lamps will do, in one sentence. */
  private summary(state: string, settings: IndicatorStateConfig) {
    if (!settings.enabled) {
      return state === 'disarmed' ? this.t('summary.off_disarmed') : this.t('summary.off');
    }
    const stay = settings.until_change && INDICATOR_UNTIL_CHANGE_STATES.includes(state);
    const blinking = stay || settings.blinks > 0;
    const colourFlash = settings.blink_color && blinking;
    const plainFlash = settings.blink_plain && blinking;
    const what = colourFlash
      ? plainFlash ? 'all_blink' : 'blink_others_lit'
      : plainFlash ? 'steady_others_blink' : 'steady_others_lit';
    const how = what === 'steady_others_lit' ? '' : stay ? '_stay' : '_count';
    return this.t(`summary.${what}${how}`).replace('{count}', String(settings.blinks))
      + this.t(stay ? 'summary.until_change' : 'summary.timed');
  }

  private renderOnlyFrom() {
    const disarmed = this.config!.states.disarmed;
    if (!disarmed.enabled) {
      return html`
        <div class="nested-note">${this.t('only_from.needs_disarmed')}</div>
      `;
    }
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${this.t('only_from.heading')}</span>
        <span slot="description">${this.t('only_from.description')}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${INDICATOR_ARM_MODES.map(mode => ({
      value: mode,
      name: localize(`common.modes_short.${mode}`, this.hass!.language),
    }))}
          .value=${disarmed.only_from || []}
          label=${(disarmed.only_from || []).length ? this.t('only_from.heading') : this.t('only_from.any')}
          @value-changed=${(ev: CustomEvent) => {
      ev.stopPropagation();
      this.saveState('disarmed', { only_from: ev.detail.value as string[] });
    }}
        ></alarmo-selector>
      </alarmo-settings-row>
    `;
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const cfg = this.config;

    return html`
      <ha-card header="${this.t('heading')}" class="${this.narrow ? 'narrow' : ''}">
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

      <ha-card header="${this.t('states.title')}" class="${this.narrow ? 'narrow' : ''}">
        <div class="card-content">${this.t('states.description')}</div>
        ${INDICATOR_STATES.map(state => this.renderState(state))}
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
      /* the settings of a state: one labelled row each (label on the left, control
         on the right like the settings above), grouped under the state's name */
      .state-settings {
        margin: 0 16px 12px;
        border-left: 3px solid var(--divider-color);
        --alarmo-row-padding: 4px 0 4px 16px;
      }
      .state-settings alarmo-settings-row {
        min-height: 0;
      }
      /* every control of the page has the same width (the whole width on a phone) */
      ha-card alarmo-settings-row > alarmo-select,
      ha-card alarmo-settings-row > alarmo-selector,
      ha-card alarmo-settings-row > ha-input,
      .lamps,
      .color-field {
        width: 260px;
        max-width: 100%;
        min-width: 0;
      }
      ha-card.narrow alarmo-settings-row > alarmo-select,
      ha-card.narrow alarmo-settings-row > alarmo-selector,
      ha-card.narrow alarmo-settings-row > ha-input,
      ha-card.narrow .lamps,
      ha-card.narrow .color-field {
        width: 100%;
      }
      /* the choice of lamps, with its picker right under it when they are the state's own */
      .lamps {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      alarmo-settings-row.state-row {
        min-height: 0;
      }
      /* an enabled state: its settings follow right under the summary */
      alarmo-settings-row.state-row.open {
        --alarmo-row-padding: 16px 16px 12px;
      }
      .row-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      /* the colour as a bar; the (invisible) colour input on top opens the picker,
         which also works on iOS where a restyled colour input shows no colour */
      .color-field {
        position: relative;
        display: block;
        box-sizing: border-box;
        height: 40px;
        padding: 6px;
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        cursor: pointer;
      }
      .color-bar {
        display: block;
        height: 100%;
        border-radius: 4px;
      }
      .color-field input[type='color'] {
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
      .nested-note {
        margin: 0 16px 16px 19px;
        color: var(--secondary-text-color);
        font-style: italic;
      }
    `,
  ];
}
