import { LitElement, html } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import { UnsubscribeFunc } from 'home-assistant-js-websocket';

import './presence-editor-card.ts';
import '../../components/alarmo-table.ts';

import { commonStyle } from '../../styles';
import { localize } from '../../../localize/localize';
import { SubscribeMixin } from '../../subscribe-mixin';
import { Dictionary, HomeAssistant } from '../../types';
import { handleError, prettyPrint, sortAlphabetically } from '../../helpers';
import { exportPath, Path } from '../../common/navigation';
import { TableColumn, TableData } from '../../components/alarmo-table';
import { AlarmoPresence, fetchLegacyPresence, fetchPresence, importPresence, openPresenceEditor } from '../../data/presence';

@customElement('alarm-view-presence')
export class AlarmViewPresence extends SubscribeMixin(LitElement) {
  @property()
  hass?: HomeAssistant;

  @property()
  narrow!: boolean;

  @property()
  path!: Path;

  @property()
  simulations?: Dictionary<AlarmoPresence>;

  @property()
  legacyPresence = false;

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  private async _fetchData(): Promise<void> {
    if (!this.hass) return;
    this.simulations = await fetchPresence(this.hass);
    try {
      this.legacyPresence = (await fetchLegacyPresence(this.hass)).available;
    } catch (_e) {
      this.legacyPresence = false;
    }
  }

  render() {
    if (!this.hass || !this.simulations) return html``;

    if (this.path.subpage == 'new_simulation') {
      return html`
        <presence-editor-card .hass=${this.hass} .narrow=${this.narrow}></presence-editor-card>
      `;
    }
    if (this.path.params.edit_simulation) {
      return html`
        <presence-editor-card
          .hass=${this.hass}
          .narrow=${this.narrow}
          item=${this.path.params.edit_simulation}
        ></presence-editor-card>
      `;
    }

    const lang = this.hass.language;
    const items = Object.values(this.simulations);
    items.sort(sortAlphabetically);

    const t = (k: string) => localize(`panels.presence.cards.simulations.fields.${k}`, lang);
    const columns: Dictionary<TableColumn> = {
      icon: { width: '40px' },
      name: {
        title: this.hass.localize('ui.common.name'),
        width: '25%',
        grow: true,
        text: true,
        sortable: true,
        renderer: (row: any) => html`
          <span>${prettyPrint(row.name)}</span>
        `,
      },
      lighting: {
        title: t('lighting'),
        width: '14%',
        hide: this.narrow,
        text: true,
        sortable: true,
        renderer: (row: any) => html`
          <span>${row.lighting || '–'}</span>
        `,
      },
      shutters: {
        title: t('shutters'),
        width: '12%',
        hide: this.narrow,
        text: true,
        sortable: true,
        renderer: (row: any) => html`
          <span>${row.shutters_count || '–'}</span>
        `,
      },
      modes_text: {
        title: t('modes'),
        width: '20%',
        hide: this.narrow,
        text: true,
        sortable: true,
      },
      next: {
        title: t('next'),
        width: '25%',
        hide: this.narrow,
        text: true,
        sortable: true,
        sortValue: (row: any) => row.next_time || '9999',
        renderer: (row: any) => html`
          <span>${row.next_text || '–'}</span>
        `,
      },
      status: {
        title: t('status'),
        width: '68px',
        align: 'center',
        sortable: true,
        sortValue: (row: any) => row.running,
      },
    };

    const modeNames = (modes: string[]) =>
      modes.length
        ? modes.map(m => localize(`common.modes_short.${m}`, lang)).join(', ')
        : localize('panels.presence.cards.simulations.manual', lang);

    const data = items.map(item => {
      const stateObj = item.entity_id ? this.hass!.states[item.entity_id] : undefined;
      const running = stateObj?.state == 'on';
      const attrs = (stateObj?.attributes || {}) as Record<string, any>;
      const shutters = item.shutters?.enabled ? item.shutters.entities.length : 0;

      // the next thing the simulation will do: a lamp event or a shutter move, whichever comes first
      let next_time = '';
      let next_text = '';
      if (running) {
        const candidates: { time: string; text: string }[] = [];
        const lamp = (attrs.next_events || [])[0];
        if (lamp)
          candidates.push({
            time: lamp.datetime,
            text: `${this.hass!.states[lamp.entity_id]?.attributes.friendly_name || lamp.entity_id} → ${lamp.state}`,
          });
        if (attrs.shutters_next)
          candidates.push({
            time: attrs.shutters_next.datetime,
            text: localize(`panels.presence.cards.editor.status.shutter_${attrs.shutters_next.action}`, lang),
          });
        candidates.sort((a, b) => a.time.localeCompare(b.time));
        if (candidates.length) {
          next_time = candidates[0].time;
          next_text = `${new Date(next_time).toLocaleString(undefined, {
            weekday: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })} – ${candidates[0].text}`;
        }
      }

      const output: TableData = {
        id: item.simulation_id!,
        icon: html`
          <ha-icon icon="mdi:home-clock-outline"></ha-icon>
        `,
        name: item.name,
        lighting: item.entities.length + item.labels.length,
        shutters: shutters,
        shutters_count: shutters,
        modes_text: modeNames(item.modes || []),
        next_time,
        next_text,
        running: running,
        status: html`
          <ha-switch
            @click=${(ev: Event) => ev.stopPropagation()}
            ?checked=${running}
            ?disabled=${!stateObj}
            @change=${(ev: Event) => this.toggleRunning(ev, item)}
          ></ha-switch>
        `,
      };
      return output;
    });

    return html`
      <ha-card header="${localize('panels.presence.title', lang)}">
        <div class="card-content">${localize('panels.presence.cards.simulations.description', lang)}</div>
        <alarmo-table
          .hass=${this.hass}
          ?selectable=${true}
          sortId="presence"
          .searchFields=${['name', 'modes_text']}
          .columns=${columns}
          .data=${data}
          @row-click=${(ev: CustomEvent) =>
        openPresenceEditor(exportPath('presence', { params: { edit_simulation: String(ev.detail.id) } }))}
        >
          ${localize('panels.presence.cards.simulations.no_items', lang)}
        </alarmo-table>
        <div class="card-actions">
          <ha-button appearance="plain" @click=${() => openPresenceEditor(exportPath('presence', 'new_simulation'))}>
            ${localize('panels.presence.cards.simulations.actions.new_simulation', lang)}
          </ha-button>
          ${this.legacyPresence
        ? html`
                <ha-button appearance="plain" @click=${this.importClick}>
                  ${localize('panels.presence.cards.simulations.actions.import', lang)}
                </ha-button>
              `
        : ''}
        </div>
      </ha-card>
    `;
  }

  private toggleRunning(ev: Event, item: AlarmoPresence) {
    const checked = (ev.target as HTMLInputElement).checked;
    this.hass!.callService('switch', checked ? 'turn_on' : 'turn_off', { entity_id: item.entity_id });
  }

  private importClick(ev: Event) {
    importPresence(this.hass!)
      .catch(e => handleError(e, ev))
      .then(res => {
        if (res) alert(localize('panels.presence.cards.simulations.imported', this.hass!.language, '{number}', res.imported));
      });
  }

  static styles = commonStyle;
}
