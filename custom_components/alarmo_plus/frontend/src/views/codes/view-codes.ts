import { LitElement, html } from 'lit';
import { property, customElement } from 'lit/decorators.js';

import { prettyPrint, handleError, sortAlphabetically, pick, navigate } from '../../helpers';
import { AlarmoConfig, Dictionary, AlarmoUser, HomeAssistant } from '../../types';

import './user-editor-card.ts';
import '../../components/alarmo-settings-row';
import '../../components/alarmo-table.ts';
import '../keypads/view-keypads';

import { commonStyle } from '../../styles';
import { localize } from '../../../localize/localize';
import { SubscribeMixin } from '../../subscribe-mixin';
import { UnsubscribeFunc } from 'home-assistant-js-websocket';
import { fetchConfig, fetchUsers, saveConfig, saveUser } from '../../data/websockets';
import { TableData, TableColumn } from '../../components/alarmo-table';
import { exportPath, Path } from '../../common/navigation';

@customElement('alarm-view-codes')
export class AlarmViewCodes extends SubscribeMixin(LitElement) {
  @property()
  hass?: HomeAssistant;

  @property()
  narrow!: boolean;

  @property()
  path!: Path;

  @property()
  data?: Partial<AlarmoConfig>;

  @property()
  users: Dictionary<AlarmoUser> = {};

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  private async _fetchData(): Promise<void> {
    if (!this.hass) {
      return;
    }
    const config = await fetchConfig(this.hass);
    this.data = pick(config, [
      'code_arm_required',
      'code_disarm_required',
      'code_mode_change_required',
      'code_format',
      'push_actions_without_code',
    ]);

    const users = await fetchUsers(this.hass);
    this.users = users;
  }

  /** Codes and keypads go together: the keys of a keypad send the codes. */
  private renderTabs(active: 'codes' | 'keypads') {
    return html`
      <ha-tab-group
        @wa-tab-show=${(ev: CustomEvent) => {
        const tab = ev.detail.name;
        if (tab != active) navigate(this, tab == 'keypads' ? exportPath('codes', 'keypads') : exportPath('codes'), true);
      }}
      >
        ${(['codes', 'keypads'] as const).map(
        key => html`
            <ha-tab-group-tab slot="nav" panel="${key}" .active=${active === key}>
              ${localize(`panels.codes.tabs.${key}`, this.hass!.language)}
            </ha-tab-group-tab>
          `
      )}
      </ha-tab-group>
    `;
  }

  render() {
    if (!this.hass || !this.data) return html``;

    if (this.path.subpage == 'keypads') {
      // the keypads have their own form: no tabs over it
      const editing = this.path.params.new || this.path.params.edit;
      return html`
        ${editing ? '' : this.renderTabs('keypads')}
        <alarm-view-keypads .hass=${this.hass} .narrow=${this.narrow} .path=${this.path}></alarm-view-keypads>
      `;
    } else if (this.path.subpage == 'new_user') {
      return html`
        <user-editor-card .hass=${this.hass} .narrow=${this.narrow}></user-editor-card>
      `;
    } else if (this.path.params.edit_user) {
      return html`
        <user-editor-card
          .hass=${this.hass}
          .narrow=${this.narrow}
          item=${this.path.params.edit_user}
        ></user-editor-card>
      `;
    } else {
      const codesInUse = this.data.code_arm_required || this.data.code_disarm_required || this.data.code_mode_change_required;

      return html`
        ${this.renderTabs('codes')}
        <ha-card header="${localize('panels.codes.cards.codes.title', this.hass.language)}">
          <div class="card-content">${localize('panels.codes.cards.codes.description', this.hass.language)}</div>

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${localize('panels.codes.cards.codes.fields.code_arm_required.heading', this.hass.language)}
            </span>
            <span slot="description">
              ${localize('panels.codes.cards.codes.fields.code_arm_required.description', this.hass.language)}
            </span>
            <ha-switch
              ?checked=${this.data.code_arm_required}
              @change=${(ev: Event) => {
          this.saveData({ code_arm_required: (ev.target as HTMLInputElement).checked });
        }}
            ></ha-switch>
          </alarmo-settings-row>

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${localize('panels.codes.cards.codes.fields.code_disarm_required.heading', this.hass.language)}
            </span>
            <span slot="description">
              ${localize('panels.codes.cards.codes.fields.code_disarm_required.description', this.hass.language)}
            </span>
            <ha-switch
              ?checked=${this.data.code_disarm_required}
              @change=${(ev: Event) => {
          this.saveData({ code_disarm_required: (ev.target as HTMLInputElement).checked });
        }}
            ></ha-switch>
          </alarmo-settings-row>

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${localize('panels.codes.cards.codes.fields.code_mode_change_required.heading', this.hass.language)}
            </span>
            <span slot="description">
              ${localize('panels.codes.cards.codes.fields.code_mode_change_required.description', this.hass.language)}
            </span>
            <ha-switch
              ?checked=${this.data.code_mode_change_required}
              @change=${(ev: Event) => {
          this.saveData({ code_mode_change_required: (ev.target as HTMLInputElement).checked });
        }}
            ></ha-switch>
          </alarmo-settings-row>

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${localize('panels.codes.cards.codes.fields.code_format.heading', this.hass.language)}
            </span>
            <span slot="description">
              ${localize('panels.codes.cards.codes.fields.code_format.description', this.hass.language)}
            </span>
            <ha-button
              appearance="${this.data.code_format == 'number' ? 'filled' : 'plain'}"
              variant="${this.data.code_format == 'number' ? 'brand' : 'neutral'}"
          : ''}"
              @click=${() => {
          this.saveData({ code_format: 'number' });
        }}
              ?disabled=${!codesInUse}
            >
              ${localize('panels.codes.cards.codes.fields.code_format.code_format_number', this.hass.language)}
            </ha-button>
            <ha-button
              appearance="${this.data.code_format == 'text' ? 'filled' : 'plain'}"
              variant="${this.data.code_format == 'text' ? 'brand' : 'neutral'}"
          : ''
        }"
              @click=${() => {
          this.saveData({ code_format: 'text' });
        }}
              ?disabled=${!codesInUse}
            >
              ${localize('panels.codes.cards.codes.fields.code_format.code_format_text', this.hass.language)}
            </ha-button>
          </alarmo-settings-row>
          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${localize('panels.codes.cards.codes.fields.push_actions_without_code.heading', this.hass.language)}
            </span>
            <span slot="description">
              ${localize('panels.codes.cards.codes.fields.push_actions_without_code.description', this.hass.language)}
            </span>
            <ha-switch
              ?checked=${this.data.push_actions_without_code}
              ?disabled=${!codesInUse}
              @change=${(ev: Event) => {
          this.saveData({ push_actions_without_code: (ev.target as HTMLInputElement).checked });
        }}
            ></ha-switch>
          </alarmo-settings-row>
        </ha-card>

        ${this.usersPanel()}
      `;
    }
  }

  usersPanel() {
    if (!this.hass) return html``;

    const users = Object.values(this.users);
    users.sort(sortAlphabetically);

    const columns: Dictionary<TableColumn> = {
      icon: {
        width: '40px',
      },
      name: {
        title: this.hass.localize('ui.common.name'),
        width: '40%',
        grow: true,
        text: true,
        sortable: true,
        sortValue: (row: any) => row.raw_name,
      },
      code_format: {
        title: localize('panels.codes.cards.codes.fields.code_format.heading', this.hass.language),
        width: '40%',
        hide: this.narrow,
        text: true,
        sortable: true,
        sortValue: (row: any) => row.raw_format,
      },
      enabled: {
        title: localize('common.enabled', this.hass.language),
        width: '68px',
        align: 'center',
        sortable: true,
        sortValue: (row: any) => row.raw_enabled,
      },
    };

    const data = users.map(item => {
      const output: TableData = {
        id: item.user_id!,
        raw_name: item.name,
        raw_format: item.code_format || '',
        raw_enabled: item.enabled,
        icon: html`
          <ha-icon icon="mdi:account-outline" class="${item.enabled ? '' : 'disabled'}"></ha-icon>
        `,
        name: html`
          <span class="${item.enabled ? '' : 'disabled'}">
            ${prettyPrint(item.name)}
          </span>
        `,
        code_format: html`
          <span class="${item.enabled ? '' : 'disabled'}">
          ${item.code_format == 'number'
            ? prettyPrint(
              localize('panels.codes.cards.codes.fields.code_format.code_format_number', this.hass!.language)
            )
            : item.code_format == 'text'
              ? prettyPrint(localize('panels.codes.cards.codes.fields.code_format.code_format_text', this.hass!.language))
              : this.hass!.localize('state.default.unknown')
          }
          </span>
        `,
        enabled: html`
          <ha-switch
            @click=${(ev: Event) => ev.stopPropagation()}
            ?checked=${item.enabled}
            @change=${(ev: Event) => this.toggleEnabled(ev, item.user_id!)}
          ></ha-switch>
        `,
      };
      return output;
    });

    return html`
      <ha-card header="${localize('panels.codes.cards.user_management.title', this.hass.language)}">
        <div class="card-content">
          ${localize('panels.codes.cards.user_management.description', this.hass.language)}
        </div>

        <alarmo-table
          ?selectable=${true}
          sortId="codes"
          .columns=${columns}
          .data=${data}
          @row-click=${(ev: CustomEvent) => {
        const id = String(ev.detail.id);
        navigate(this, exportPath('codes', { params: { edit_user: id } }), true);
      }}
        >
          ${localize('panels.codes.cards.user_management.no_items', this.hass.language)}
        </alarmo-table>
        <div class="card-actions">
          <ha-button appearance="plain" @click=${this.addUserClick}>
            ${localize('panels.codes.cards.user_management.actions.new_user', this.hass.language)}
          </ha-button>
        </div>
      </ha-card>
    `;
  }

  addUserClick() {
    navigate(this, exportPath('codes', 'new_user'), true);
  }

  saveData(changes: Partial<AlarmoConfig>) {
    if (!this.hass) return;

    this.data = {
      ...this.data,
      ...changes,
    };

    saveConfig(this.hass, this.data)
      .catch(e => handleError(e, this.shadowRoot!.querySelector('ha-card') as HTMLElement))
      .then();
  }

  toggleEnabled(ev: Event, id: string) {
    const enabled = (ev.target as HTMLInputElement).checked;
    saveUser(this.hass!, { user_id: id, enabled: enabled })
      .catch(e => handleError(e, this.shadowRoot!.querySelector('ha-card') as HTMLElement))
      .then();
  }

  static styles = commonStyle;
}
