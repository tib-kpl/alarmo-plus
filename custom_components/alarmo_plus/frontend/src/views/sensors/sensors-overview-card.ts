import { UnsubscribeFunc } from 'home-assistant-js-websocket';
import { css, html, LitElement, nothing, PropertyValues, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { byDevice } from '../../common/health';

import { localize } from '../../../localize/localize';
import { TableColumn, TableData, TableFilterConfig } from '../../components/alarmo-table';
import { ESensorIcons, ESensorIconsActive, ESensorTypes } from '../../const';
import {
  fetchAreas,
  fetchSensors,
  fetchSensorHealth,
  fetchSensorActivity,
  SensorActivity,
  SensorHealth,
  saveSensor,
  deleteSensor,
} from '../../data/websockets';
import { computeName, handleError, sortAlphabetically } from '../../helpers';
import { commonStyle } from '../../styles';
import { SubscribeMixin } from '../../subscribe-mixin';
import { AlarmoArea, AlarmoSensor, Dictionary, EArmModes, HomeAssistant } from '../../types';
import { getModesList, modesByArea } from '../../common/modes';
import { exportPath, openSubpage, showTab } from '../../common/navigation';

import '../../components/alarmo-table';
import '../../components/alarmo-activity-strip';
import { mdiHelpCircleOutline } from '@mdi/js';

const noArea = 'no_area';

@customElement('sensors-overview-card')
export class SensorsOverviewCard extends SubscribeMixin(LitElement) {
  @property()
  hass!: HomeAssistant;

  @property()
  narrow!: boolean;

  @property()
  areas!: Dictionary<AlarmoArea>;

  @property()
  sensors!: Dictionary<AlarmoSensor>;

  @property({ type: Boolean })
  silent = false;

  @property()
  selection: string[] = [];

  @property()
  selectedArea?: string;

  @property()
  selectedMode?: EArmModes;

  @property()
  path!: string[] | null;

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  private async _fetchData(): Promise<void> {
    if (!this.hass) {
      return;
    }
    this.areas = await fetchAreas(this.hass);
    this.sensors = await fetchSensors(this.hass);
    try {
      this.health = await fetchSensorHealth(this.hass);
    } catch (_e) {
      this.health = {};
    }
    await this._fetchActivity();
  }

  private async _fetchActivity(): Promise<void> {
    try {
      this.activity = await fetchSensorActivity(this.hass);
    } catch (_e) {
      this.activity = undefined;
    }
  }

  @property()
  activity?: SensorActivity;

  private _activityTimer?: number;

  connectedCallback() {
    super.connectedCallback();
    // the detections keep coming: the charts are read again every few minutes
    this._activityTimer = window.setInterval(() => this._fetchActivity(), 5 * 60 * 1000);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this._activityTimer);
  }

  private activityStrip(data: AlarmoSensor) {
    const item = this.activity?.sensors[data.entity_id];
    if (!item) return html``;
    const t = (key: string) => localize(`panels.sensors.cards.sensors.activity.${key}`, this.hass.language);
    return html`<alarmo-activity-strip
      .strip=${item.strip}
      .start=${this.activity!.start}
      .window=${this.activity!.window}
      .lang=${this.hass.language}
      .texts=${{
        label: t('label'),
        total: t('total'),
        count: t('count'),
        none: t('none'),
        nothing_yet: t('nothing_yet'),
        no_data: t('no_data'),
      }}
      ?disabled=${!data.enabled}
    ></alarmo-activity-strip>`;
  }

  @property()
  health: Dictionary<SensorHealth> = {};

  async firstUpdated() {
    if (this.path && this.path.length == 2 && this.path[0] == 'filter') this.selectedArea = this.path[1];
  }

  willUpdate(changedProps: PropertyValues) {
    if (changedProps.has('silent')) this.selection = [];
  }

  shouldUpdate(changedProps: PropertyValues) {
    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    if (oldHass && changedProps.size == 1 && this.sensors) {
      return Object.keys(this.sensors).some(id => oldHass.states[id] !== this.hass.states[id]);
    }
    return true;
  }

  render() {
    if (!this.hass || !this.areas || !this.sensors) return html``;

    return html`
      <ha-card header="${localize('panels.sensors.title', this.hass.language)}">
        <div class="card-content">
          ${localize('panels.sensors.cards.sensors.description', this.hass.language)}
        </div>
        ${this.renderHealthAlert()}

        <alarmo-table
          .hass=${this.hass}
          ?selectable=${true}
          sortId="sensors"
          .searchFields=${['name', 'entity_id', 'type_name', 'area_name']}
          .columns=${this.tableColumns()}
          .data=${this.getTableData()}
          .filters=${this.getTableFilterOptions()}
          @row-click=${(ev: CustomEvent) => openSubpage(this, exportPath('sensors', { params: { edit: ev.detail.id } }))}
        >
          ${this.silent
            ? localize('panels.sensors.cards.sensors.no_silent_items', this.hass.language)
            : localize('panels.sensors.cards.sensors.table.no_items', this.hass.language)}
        </alarmo-table>
        <div class="card-actions">
          <ha-button appearance="plain" @click=${() => showTab('add', 'normal')}>
            ${localize('panels.sensors.tabs.add', this.hass.language)}
          </ha-button>
        </div>
      </ha-card>
      ${this.selection.length ? this.renderActionBar() : nothing}
    `;
  }

  private renderActionBar() {
    const t = (k: string) => localize(`panels.sensors.cards.sensors.actions.${k}`, this.hass.language);
    return html`
      <div class="action-bar">
        <span>${localize('panels.sensors.cards.sensors.actions.selected', this.hass.language, '{number}', this.selection.length)}</span>
        <ha-button appearance="plain" variant="danger" @click=${this.removeSelected}>${t('remove')}</ha-button>
        <ha-button appearance="filled" @click=${this.moveSelected}>${t(this.silent ? 'to_normal' : 'to_silent')}</ha-button>
      </div>
    `;
  }

  private toggleSelect(ev: Event, id: string) {
    const checked = (ev.target as HTMLInputElement).checked;
    this.selection = checked ? [...this.selection.filter(e => e != id), id] : this.selection.filter(e => e != id);
  }

  private moveSelected(ev: Event) {
    const ids = this.selection;
    this.selection = [];
    ids.forEach(id => saveSensor(this.hass, { entity_id: id, silent: !this.silent }).catch(e => handleError(e, ev)));
  }

  private removeSelected(ev: Event) {
    const ids = this.selection;
    this.selection = [];
    ids.forEach(id => deleteSensor(this.hass, id).catch(e => handleError(e, ev)));
  }

  private duration(seconds: number): string {
    const units: [number, string][] = [
      [86400, 'd'],
      [3600, 'h'],
      [60, 'min'],
    ];
    for (const [size, label] of units) if (seconds >= size) return `${Math.round(seconds / size)} ${label}`;
    return `${seconds} s`;
  }

  private healthReason(item: SensorHealth): string {
    if (item.reason == 'silent' && item.silent_for) {
      const base = localize('panels.sensors.cards.sensors.health.reasons.silent', this.hass.language, '{time}', this.duration(item.silent_for));
      return item.typical_gap
        ? `${base} ${localize('panels.sensors.cards.sensors.health.usually', this.hass.language, '{time}', this.duration(item.typical_gap))}`
        : base;
    }
    const key = `panels.sensors.cards.sensors.health.reasons.${item.reason}`;
    try {
      const text = localize(key, this.hass.language);
      return text && text !== key ? text : item.reason;
    } catch (_e) {
      return item.reason;
    }
  }

  private renderHealthAlert() {
    const problems = byDevice(this.health).filter(e => ['check', 'failed'].includes(e.status));
    if (!problems.length) return nothing;
    const t = (k: string) => localize(`panels.sensors.cards.sensors.health.${k}`, this.hass.language);
    return html`
      <ha-alert alert-type="warning" title="${t('alert_title')}">
        ${problems.map(
      e => html`
            <div>
              <b>${e.name}</b> – ${t(`status.${e.status}`)}${e.reason ? html`: ${this.healthReason(e)}` : nothing}
              ${e.battery !== null ? html` (${e.battery}%)` : nothing}
            </div>
          `
    )}
      </ha-alert>
    `;
  }

  private tableColumns(): Dictionary<TableColumn> {
    const formatId = (...input: string[]) => input.map(e => e.replace(".", "_")).join('_');

    return {
      checkbox: {
        width: '48px',
        renderer: (data: AlarmoSensor) => html`
          <ha-checkbox
            @click=${(ev: Event) => ev.stopPropagation()}
            @change=${(ev: Event) => this.toggleSelect(ev, data.entity_id)}
            ?checked=${this.selection.includes(data.entity_id)}
          ></ha-checkbox>
        `,
      },
      icon: {
        width: '40px',
        renderer: (data: AlarmoSensor) => {
          const stateObj = this.hass.states[data.entity_id];
          const type = Object.keys(ESensorTypes).find(e => ESensorTypes[e] == data.type) as ESensorTypes;
          const icon = stateObj ? stateObj.state === "on" ? ESensorIconsActive[type] : ESensorIcons[type] : mdiHelpCircleOutline;
          return data.area == noArea
            ? html`
              <ha-icon icon="mdi:alert" style="color: var(--error-color)" id="${formatId(data.entity_id, 'icon')}"></ha-icon>
              <ha-tooltip for="${formatId(data.entity_id, 'icon')}">${localize('panels.sensors.cards.sensors.table.no_area_warning', this.hass.language)}</ha-tooltip>
            `
            : html`
              <ha-svg-icon .path=${icon} class="${!data.enabled ? 'disabled' : ''}" id="${formatId(data.entity_id, 'icon')}"></ha-svg-icon>
              <ha-tooltip for="${formatId(data.entity_id, 'icon')}">${stateObj
                ? localize(`panels.sensors.cards.editor.fields.device_type.choose.${data.type}.name`, this.hass!.language)
                : this.hass.localize('state_badge.default.entity_not_found')}</ha-tooltip>
            `
        }
      },
      name: {
        title: this.hass.localize('ui.components.entity.entity-picker.entity'),
        width: '60%',
        grow: true,
        text: true,
        sortable: true,
        renderer: (data: AlarmoSensor & { name: string }) => html`
          <span class="${!data.enabled ? 'disabled' : ''}" id="${formatId(data.entity_id, 'name')}">
            ${data.name}
          </span>
          ${data.area == noArea
            ? html`<ha-tooltip for="${formatId(data.entity_id, 'name')}">${localize('panels.sensors.cards.sensors.table.no_area_warning', this.hass.language)}</ha-tooltip>`
            : nothing
          }
          <span class="secondary ${!data.enabled ? 'disabled' : ''}" id="${formatId(data.entity_id, 'name', 'secondary')}">
            ${data.entity_id}
          </span>
          ${data.area == noArea
            ? html`<ha-tooltip for="${formatId(data.entity_id, 'name', 'secondary')}">${localize('panels.sensors.cards.sensors.table.no_area_warning', this.hass.language)}</ha-tooltip>`
            : nothing
          }
          ${this.narrow ? html`<div style="margin-top: 4px">${this.activityStrip(data)}</div>` : nothing}
        `,
      },
      type_name: {
        title: localize('panels.sensors.cards.sensors.table.type', this.hass.language),
        width: '14%',
        hide: this.narrow,
        text: true,
        sortable: true,
        renderer: (data: any) => html`
          <span class="${!data.enabled ? 'disabled' : ''}">${data.type_name}</span>
        `,
      },
      area_name: {
        title: localize('panels.sensors.cards.sensors.table.area', this.hass.language),
        width: '14%',
        hide: this.narrow,
        text: true,
        sortable: true,
        renderer: (data: any) => html`
          <span class="${!data.enabled ? 'disabled' : ''}">${data.area_name}</span>
        `,
      },
      modes: {
        title: localize('panels.sensors.cards.sensors.table.arm_modes', this.hass.language),
        width: '22%',
        hide: this.narrow,
        text: true,
        sortValue: (data: any) => (data.always_on ? '0' : (data.modes || []).join(',')),
        sortable: true,
        renderer: (data: AlarmoSensor) => html`
          <span class="${!data.enabled ? 'disabled' : ''}" id="${formatId(data.entity_id, 'modes')}">
            ${data.always_on
            ? localize('panels.sensors.cards.sensors.table.always_on', this.hass!.language)
            : data.modes.length
              ? data.modes.map(e => localize(`common.modes_short.${e}`, this.hass!.language)).join(', ')
              : this.hass.localize('state_attributes.climate.preset_mode.none')
          }
          </span>
          ${data.area == noArea
            ? html`<ha-tooltip for="${formatId(data.entity_id, 'modes')}">${localize('panels.sensors.cards.sensors.table.no_area_warning', this.hass.language)}</ha-tooltip>`
            : nothing
          }
        `,
      },
      activity: {
        title: localize('panels.sensors.cards.sensors.activity.title', this.hass.language),
        width: '110px',
        hide: this.narrow,
        renderer: (data: AlarmoSensor) => this.activityStrip(data),
      },
      health: {
        title: localize('panels.sensors.cards.sensors.health.title', this.hass.language),
        width: '68px',
        align: 'center',
        hide: this.narrow,
        renderer: (data: AlarmoSensor) => {
          const item = this.health[data.entity_id];
          if (!item) return html``;
          const color = { ok: 'var(--success-color)', learning: 'var(--success-color)', watch: 'var(--warning-color)', check: 'var(--error-color)', failed: 'var(--error-color)' }[item.status];
          const icon = item.battery !== null || item.reason.startsWith('battery') ? 'mdi:battery-alert' : 'mdi:heart-pulse';
          const id = formatId(data.entity_id, 'health');
          return item.status == 'ok' || item.status == 'learning'
            ? html`<ha-icon icon="mdi:check-circle-outline" style="color: ${color}" id="${id}"></ha-icon><ha-tooltip for="${id}">${localize('panels.sensors.cards.sensors.health.status.ok', this.hass.language)}${item.battery !== null ? ` (${item.battery}%)` : ''}</ha-tooltip>`
            : html`<ha-icon icon="${icon}" style="color: ${color}" id="${id}"></ha-icon><ha-tooltip for="${id}">${localize(`panels.sensors.cards.sensors.health.status.${item.status}`, this.hass.language)}: ${this.healthReason(item)}</ha-tooltip>`;
        },
      },
      enabled: {
        title: localize('common.enabled', this.hass.language),
        width: '68px',
        align: 'center',
        sortable: true,
        renderer: (data: AlarmoSensor) => html`
          <ha-switch
            @click=${(ev: Event) => ev.stopPropagation()}
            ?checked=${data.enabled}
            @change=${(ev: Event) => this.toggleEnabled(ev, data.entity_id)}
          ></ha-switch>
        `,
      },
    };
  }

  private getTableData(): Record<string, any>[] {
    const sensorsList = Object.keys(this.sensors)
      .filter(id => !!this.sensors[id].silent == this.silent)
      .map(id => {
      const stateObj = this.hass!.states[id];
      const config = this.sensors[id];
      const modesList = config.area ? modesByArea(this.areas[config.area]) : getModesList(this.areas);
      const res: TableData & { name: string } = {
        ...config,
        id: id,
        name: computeName(stateObj),
        modes: config.always_on ? modesList : config.modes.filter(e => modesList.includes(e)),
        warning: !config.area,
        area: config.area || noArea,
        area_name: config.area && this.areas[config.area] ? this.areas[config.area].name : '–',
        type_name: localize(`panels.sensors.cards.editor.fields.device_type.choose.${config.type}.name`, this.hass!.language),
      };
      //if (!config.area) res = { ...res, warning: localize('panels.sensors.cards.sensors.no_area', this.hass.language) };
      return res;
    });
    sensorsList.sort(sortAlphabetically);
    return sensorsList;
  }

  toggleEnabled(ev: Event, id: string) {
    const enabled = (ev.target as HTMLInputElement).checked;
    saveSensor(this.hass!, { entity_id: id, enabled: enabled })
      .catch(e => handleError(e, ev))
      .then();
  }

  removeCustomName(id: string) {
    const data = {
      entity_id: id,
      name: '',
    };
    saveSensor(this.hass, data);
  }

  private getTableFilterOptions() {
    let areaFilterOptions = Object.values(this.areas)
      .map(e =>
        Object({
          value: e.area_id,
          name: e.name,
          badge: (list: AlarmoSensor[]) => list.filter(item => item.area == e.area_id).length,
        })
      )
      .sort(sortAlphabetically);

    if (Object.values(this.sensors).filter(e => !!e.silent == this.silent && !e.area).length)
      areaFilterOptions = [
        {
          value: noArea,
          name: this.hass.localize('state_attributes.climate.preset_mode.none'),
          badge: (list: AlarmoSensor[]) => list.filter(item => item.area == noArea).length,
        },
        ...areaFilterOptions,
      ];

    const modeFilterOptions = getModesList(this.areas).map(e =>
      Object({
        value: e,
        name: localize(`common.modes_short.${e}`, this.hass!.language),
        badge: (list: AlarmoSensor[]) => list.filter(item => item.modes.includes(e)).length,
      })
    );

    const filterConfig: TableFilterConfig = {
      area: {
        name: localize(
          'components.table.filter.item',
          this.hass.language,
          'name',
          localize('panels.actions.cards.new_action.fields.area.heading', this.hass.language)
        ),
        items: areaFilterOptions,
        value: this.selectedArea ? [this.selectedArea] : [],
      },
      modes: {
        name: localize(
          'components.table.filter.item',
          this.hass.language,
          'name',
          localize('panels.actions.cards.new_action.fields.mode.heading', this.hass.language)
        ),
        items: modeFilterOptions,
        value: this.selectedMode ? [this.selectedMode] : [],
      },
    };
    return filterConfig;
  }

  static styles = [
    commonStyle,
    css`
      :host {
        display: block;
      }
      .action-bar {
        position: sticky;
        bottom: 16px;
        z-index: 2;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: 8px 16px;
        margin-top: 16px;
        padding: 8px 16px;
        border-radius: var(--ha-card-border-radius, 12px);
        background: var(--card-background-color);
        box-shadow: var(--ha-card-box-shadow, 0 2px 8px rgba(0, 0, 0, 0.3));
      }
      .action-bar span {
        margin-right: auto;
        font-weight: 500;
      }
    `,
  ];
}
