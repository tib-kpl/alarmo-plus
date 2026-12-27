import { LitElement, html, TemplateResult } from 'lit';
import { property, customElement, state } from 'lit/decorators.js';

import './alarmo-selector';
import './alarmo-select';
import './alarmo-settings-row';

import { fireEvent } from '../fire_event';
import { fetchSensors } from '../data/websockets';
import { localize } from '../../localize/localize';
import { sortAlphabetically } from '../helpers';
import { AutomationTrigger, EAlarmEvent, HomeAssistant } from '../types';
import { Option } from './alarmo-select';

const SENSOR_EVENTS = [
  EAlarmEvent.Triggered,
  EAlarmEvent.Pending,
  EAlarmEvent.ArmFailure,
  EAlarmEvent.SensorProblem,
  EAlarmEvent.SensorOk,
];
const SILENT_EVENTS = [EAlarmEvent.Triggered, EAlarmEvent.Pending];

/** Optional filters of a trigger: limit it to some sensors, and to (non-)silent alarms. */
@customElement('alarmo-trigger-filters')
export class AlarmoTriggerFilters extends LitElement {
  @property() hass!: HomeAssistant;

  @property() narrow!: boolean;

  @property() trigger!: AutomationTrigger;

  @state() sensors: Option[] = [];

  async firstUpdated() {
    const sensors = await fetchSensors(this.hass);
    this.sensors = Object.values(sensors)
      .map(e => ({
        value: e.entity_id,
        name: this.hass.states[e.entity_id]?.attributes.friendly_name || e.entity_id,
        description: e.entity_id,
      }))
      .sort(sortAlphabetically);
  }

  /** Events without arm modes (the modes row is hidden for them). */
  static noModes(event?: EAlarmEvent) {
    return event == EAlarmEvent.SensorProblem || event == EAlarmEvent.SensorOk;
  }

  /** Whether the filters apply to the chosen event (used by the editors for styling). */
  static applies(event?: EAlarmEvent) {
    return !!event && SENSOR_EVENTS.includes(event);
  }

  render(): TemplateResult {
    const event = this.trigger?.event;
    if (!AlarmoTriggerFilters.applies(event)) return html``;
    const t = (k: string) => localize(`panels.actions.cards.filters.${k}`, this.hass.language);
    const showSilent = SILENT_EVENTS.includes(event!);

    return html`
      <alarmo-settings-row .narrow=${this.narrow} .large=${true} ?last=${!showSilent}>
        <span slot="heading">${t('sensors.heading')}</span>
        <span slot="description">${t('sensors.description')}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${this.sensors}
          .value=${this.trigger.sensors || []}
          label=${t('sensors.heading')}
          showSearch
          @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        fireEvent(this, 'filters-changed', { sensors: ev.detail.value as string[] });
      }}
        ></alarmo-selector>
      </alarmo-settings-row>

      ${showSilent
        ? html`
            <alarmo-settings-row .narrow=${this.narrow} .large=${true} last>
              <span slot="heading">${t('silent.heading')}</span>
              <span slot="description">${t('silent.description')}</span>
              <alarmo-select
                .hass=${this.hass}
                .items=${[
            { value: 'any', name: t('silent.any') },
            { value: 'normal', name: t('silent.normal') },
            { value: 'silent', name: t('silent.silent') },
          ]}
                label=${t('silent.heading')}
                .value=${this.trigger.silent || 'any'}
                @value-changed=${(ev: Event) => {
            ev.stopPropagation();
            fireEvent(this, 'filters-changed', { silent: (ev.target as HTMLInputElement).value });
          }}
              ></alarmo-select>
            </alarmo-settings-row>
          `
        : ''}
    `;
  }
}
