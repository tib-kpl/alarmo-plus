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
import { AlarmoPresence, fetchPresence, importPresence, openPresenceEditor } from '../../data/presence';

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

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  private async _fetchData(): Promise<void> {
    if (!this.hass) return;
    this.simulations = await fetchPresence(this.hass);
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

    const columns: Dictionary<TableColumn> = {
      icon: { width: '40px' },
      name: { title: this.hass.localize('ui.common.name'), width: '40%', grow: true, text: true },
      entities: {
        title: localize('panels.presence.cards.simulations.fields.entities', lang),
        width: '30%',
        hide: this.narrow,
        text: true,
      },
      status: { title: localize('panels.presence.cards.simulations.fields.status', lang), width: '68px', align: 'center' },
    };

    const data = items.map(item => {
      const stateObj = item.entity_id ? this.hass!.states[item.entity_id] : undefined;
      const running = stateObj?.state == 'on';
      const output: TableData = {
        id: item.simulation_id!,
        icon: html`
          <ha-icon icon="mdi:home-clock-outline"></ha-icon>
        `,
        name: html`
          <span>${prettyPrint(item.name)}</span>
        `,
        entities: html`
          <span>${item.entities.length + item.labels.length}</span>
        `,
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
          ?selectable=${true}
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
          <ha-button appearance="plain" @click=${this.importClick}>
            ${localize('panels.presence.cards.simulations.actions.import', lang)}
          </ha-button>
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
