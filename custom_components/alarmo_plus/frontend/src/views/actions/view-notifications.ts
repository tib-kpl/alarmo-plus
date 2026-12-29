import { LitElement, html } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import { loadHaForm } from '../../load-ha-elements';

import { AlarmEntity, AlarmoAutomation, Dictionary, AlarmoArea, AlarmoConfig, HomeAssistant } from '../../types';
import { SubscribeMixin } from '../../subscribe-mixin';
import { UnsubscribeFunc } from 'home-assistant-js-websocket';

import { actionBarStyle, commonStyle } from '../../styles';
import { fetchAutomations, saveAutomation, fetchAreas, fetchConfig } from '../../data/websockets';
import { TableColumn, TableFilterConfig } from '../../components/alarmo-table';
import { handleError, Unique, isDefined, flatten, sortAlphabetically, navigate } from '../../helpers';
import { localize } from '../../../localize/localize';

import './notification-editor-card.ts';
import '../../components/alarmo-settings-row';

import { EAutomationTypes } from '../../const';
import { getAreaOptions, computeAreaDisplay } from '../../data/actions';
import { exportPath, Path } from '../../common/navigation';
import { automationColumns, automationRow, selectionBar } from './automation-table';

const noArea = 'no_area';

@customElement('alarm-view-notifications')
export class AlarmViewNotifications extends SubscribeMixin(LitElement) {
  @property()
  hass?: HomeAssistant;

  @property()
  narrow!: boolean;

  @property()
  path!: Path;

  @property()
  alarmEntity?: AlarmEntity;

  @property()
  automations?: AlarmoAutomation[];

  @property()
  areas: Dictionary<AlarmoArea> = {};

  @property()
  config!: AlarmoConfig;

  @property()
  selectedArea?: string;

  @property()
  selection: string[] = [];

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  private async _fetchData(): Promise<void> {
    if (!this.hass) {
      return;
    }
    const automations = await fetchAutomations(this.hass);
    this.automations = Object.values(automations);
    this.areas = await fetchAreas(this.hass);
    this.config = await fetchConfig(this.hass);
  }

  firstUpdated() {
    if (this.path.filter) {
      this.selectedArea = this.path.filter?.area;
    }
    (async () => await loadHaForm())();
  }

  render() {
    if (!this.hass || !this.automations || !this.config) return html``;

    if (this.path.subpage == 'new_notification') {
      return html`
        <notification-editor-card .hass=${this.hass} .narrow=${this.narrow}></notification-editor-card>
      `;
    } else if (this.path.params.edit_notification) {
      const config = this.automations.find(
        e => e.automation_id == this.path.params.edit_notification && e.type == EAutomationTypes.Notification
      );
      return html`
        <notification-editor-card .hass=${this.hass} .narrow=${this.narrow} .item=${config}></notification-editor-card>
      `;
    } else {
      // paper-tooltip is gone from HA: its text showed in the row, a title shows on hover
      const warningTooltip = () =>
        localize('panels.actions.cards.notifications.table.no_area_warning', this.hass!.language);

      const columns: Dictionary<TableColumn> = automationColumns(this, warningTooltip);

      const notificationData = this.automations
        .filter(e => e.type == EAutomationTypes.Notification)
        .map(e => automationRow(this, e));

      return html`
        <ha-card header="${localize('panels.actions.cards.notifications.title', this.hass.language)}">
          <div class="card-content">
            ${localize('panels.actions.cards.notifications.description', this.hass.language)}
          </div>

          <alarmo-table
            .hass=${this.hass}
            ?selectable=${true}
            sortId="notifications"
            .searchFields=${['name', 'event_name', 'area_name']}
            .columns=${columns}
            .data=${notificationData}
            .filters=${this.getTableFilterOptions()}
            @row-click=${(ev: CustomEvent) =>
          navigate(this, exportPath('notifications', { params: { edit_notification: ev.detail.id } }), true)}
          >
            ${localize('panels.actions.cards.notifications.table.no_items', this.hass.language)}
          </alarmo-table>

          <div class="card-actions">
            <ha-button appearance="plain" @click=${this.addNotificationClick}>
              ${localize('panels.actions.cards.notifications.actions.new_notification', this.hass.language)}
            </ha-button>
          </div>
        </ha-card>
        ${selectionBar(this)}
      `;
    }
  }

  getAreaForAutomation = (automation: AlarmoAutomation) => {
    if (!this.config) return;
    const areaOptions = getAreaOptions(this.areas, this.config);
    let area = automation.triggers[0].area;
    return isDefined(area) && areaOptions.includes(area) ? area : undefined;
  };

  toggleEnable(ev: Event, item_id: string) {
    saveAutomation(this.hass!, { automation_id: item_id, enabled: (ev.target as HTMLInputElement).checked })
      .catch(e => handleError(e, ev))
      .then();
  }

  getTableFilterOptions() {
    if (!this.hass) return;
    let areaFilterOptions = Object.values(this.areas)
      .map(e =>
        Object({
          value: e.area_id,
          name: e.name,
          badge: (list: any[]) => list.filter(item => item.area == e.area_id).length,
        })
      )
      .sort(sortAlphabetically);

    if (Object.values(this.automations || []).filter(e => !this.getAreaForAutomation(e)).length)
      areaFilterOptions = [
        {
          value: noArea,
          name: this.config.master.enabled
            ? this.config.master.name
            : this.hass.localize('state_attributes.climate.preset_mode.none'),
          badge: (list: any[]) => list.filter(item => item.area == noArea).length,
        },
        ...areaFilterOptions,
      ];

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
    };
    return filterConfig;
  }

  addNotificationClick() {
    navigate(this, exportPath('notifications', 'new_notification'), true);
  }

  static styles = [commonStyle, actionBarStyle];
}
