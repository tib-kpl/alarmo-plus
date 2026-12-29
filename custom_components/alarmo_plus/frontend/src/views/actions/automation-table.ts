import { html, nothing } from 'lit';

import { localize } from '../../../localize/localize';
import { TableColumn } from '../../components/alarmo-table';
import { computeAreaDisplay, computeEventDisplay } from '../../data/actions';
import { EAutomationTypes } from '../../const';
import { AlarmoAutomation, Dictionary, EAlarmEvent } from '../../types';
import { isDefined, handleError } from '../../helpers';
import { deleteAutomation, saveAutomation } from '../../data/websockets';

export const noArea = 'no_area';

/** The table of actions or of notifications: same columns, sortable and searchable. */
export const automationColumns = (view: any, warningTooltip: () => unknown): Dictionary<TableColumn> => ({
  checkbox: {
    width: '48px',
    renderer: (item: AlarmoAutomation) => html`
      <ha-checkbox
        @click=${(ev: Event) => ev.stopPropagation()}
        @change=${(ev: Event) => toggleSelect(view, ev, item.automation_id!)}
        ?checked=${(view.selection || []).includes(item.automation_id)}
      ></ha-checkbox>
    `,
  },
  type: {
    width: '40px',
    renderer: (item: AlarmoAutomation & { area: string }) =>
      item.area == noArea && !view.config.master.enabled
        ? html`
            <ha-icon icon="mdi:alert" style="color: var(--error-color)" title=${String(warningTooltip())}></ha-icon>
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
      <span
        class="${!item.enabled ? 'disabled' : ''}"
        title=${item.area == noArea && !view.config.master.enabled ? String(warningTooltip()) : ''}
        >${item.name}</span
      >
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

const toggleSelect = (view: any, ev: Event, id: string) => {
  const checked = (ev.target as HTMLInputElement).checked;
  const current: string[] = view.selection || [];
  view.selection = checked ? [...current.filter(e => e != id), id] : current.filter(e => e != id);
};

/** the bar shown when rows are selected: enable, disable or delete them */
export const selectionBar = (view: any) => {
  const ids: string[] = (view.selection || []).filter((id: string) =>
    (view.automations || []).some((e: AlarmoAutomation) => e.automation_id == id)
  );
  if (!ids.length) return nothing;
  const t = (key: string, ...args: any[]) => localize(`panels.actions.selection.${key}`, view.hass.language, ...args);
  const run = (ev: Event, job: (id: string) => Promise<boolean>) => {
    view.selection = [];
    ids.forEach(id => job(id).catch(e => handleError(e, ev)));
  };
  const remove = (ev: Event) => {
    if (!confirm(t('confirm_delete', '{number}', ids.length))) return;
    run(ev, id => deleteAutomation(view.hass, id));
  };
  return html`
    <div class="action-bar">
      <span>${localize('panels.sensors.cards.sensors.actions.selected', view.hass.language, '{number}', ids.length)}</span>
      <ha-button appearance="plain" variant="danger" @click=${remove}>${t('delete')}</ha-button>
      <ha-button appearance="plain" @click=${(ev: Event) => run(ev, id => saveAutomation(view.hass, { automation_id: id, enabled: false }))}>${t('disable')}</ha-button>
      <ha-button appearance="filled" @click=${(ev: Event) => run(ev, id => saveAutomation(view.hass, { automation_id: id, enabled: true }))}>${t('enable')}</ha-button>
    </div>
  `;
};
