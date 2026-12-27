import { html } from 'lit';

import { localize } from '../../../localize/localize';
import { TableColumn } from '../../components/alarmo-table';
import { computeAreaDisplay, computeEventDisplay } from '../../data/actions';
import { EAutomationTypes } from '../../const';
import { AlarmoAutomation, Dictionary, EAlarmEvent } from '../../types';
import { isDefined } from '../../helpers';

export const noArea = 'no_area';

/** The table of actions or of notifications: same columns, sortable and searchable. */
export const automationColumns = (view: any, warningTooltip: () => unknown): Dictionary<TableColumn> => ({
  type: {
    width: '40px',
    renderer: (item: AlarmoAutomation & { area: string }) =>
      item.area == noArea && !view.config.master.enabled
        ? html`
            ${warningTooltip()}
            <ha-icon icon="mdi:alert" style="color: var(--error-color)"></ha-icon>
          `
        : item.type == EAutomationTypes.Notification
          ? html`
              <ha-icon icon="hass:message-text-outline" class="${!item.enabled ? 'disabled' : ''}"></ha-icon>
            `
          : html`
              <ha-icon icon="hass:flash" class="${!item.enabled ? 'disabled' : ''}"></ha-icon>
            `,
  },
  name: {
    title: view.hass.localize('ui.common.name'),
    renderer: (item: AlarmoAutomation & { area: string }) => html`
      ${item.area == noArea && !view.config.master.enabled ? warningTooltip() : ''}
      <span class="${!item.enabled ? 'disabled' : ''}">${item.name}</span>
    `,
    width: '40%',
    grow: true,
    text: true,
    sortable: true,
  },
  event_name: {
    title: localize('panels.actions.table.event', view.hass.language),
    width: '25%',
    hide: view.narrow,
    text: true,
    sortable: true,
    renderer: (item: any) => html`
      <span class="${!item.enabled ? 'disabled' : ''}">${item.event_name}</span>
    `,
  },
  area_name: {
    title: localize('panels.actions.table.area', view.hass.language),
    width: '20%',
    hide: view.narrow,
    text: true,
    sortable: true,
    renderer: (item: any) => html`
      <span class="${!item.enabled ? 'disabled' : ''}">${item.area_name}</span>
    `,
  },
  enabled: {
    title: localize('common.enabled', view.hass.language),
    width: '68px',
    align: 'center',
    sortable: true,
    renderer: (item: AlarmoAutomation) => html`
      <ha-switch
        ?checked=${item.enabled}
        @click=${(ev: Event) => ev.stopPropagation()}
        @change=${(ev: Event) => view.toggleEnable(ev, item.automation_id!)}
      ></ha-switch>
    `,
  },
});

/** One row of the table, with the readable values that are sorted and searched. */
export const automationRow = (view: any, item: AlarmoAutomation) => {
  const area = view.getAreaForAutomation(item);
  const trigger = item.triggers[0] as { event?: EAlarmEvent };
  return Object({
    ...item,
    id: item.automation_id,
    warning: !view.config.master.enabled && !area,
    area: area || noArea,
    area_name: isDefined(area)
      ? computeAreaDisplay(area, view.areas, view.config).name
      : view.config.master.enabled
        ? view.config.master.name
        : '–',
    event_name: trigger?.event ? computeEventDisplay(trigger.event, view.hass)?.name || trigger.event : '',
  });
};
