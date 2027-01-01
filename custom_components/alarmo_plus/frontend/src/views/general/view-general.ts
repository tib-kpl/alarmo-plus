import { LitElement, html } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import { UnsubscribeFunc } from 'home-assistant-js-websocket';

import {
  fetchConfig,
  saveConfig,
  fetchAreas,
  fetchAutomations,
  deleteAutomation,
  fetchLegacyAlarmo,
  importAlarmo,
} from '../../data/websockets';
import { SubscribeMixin } from '../../subscribe-mixin';
import { localize } from '../../../localize/localize';
import { pick, handleError } from '../../helpers';
import { loadHaForm } from '../../load-ha-elements';
import { AlarmoConfig, Dictionary, AlarmoArea, AlarmoAutomation, HomeAssistant } from '../../types';
import { commonStyle } from '../../styles';
import { exportPath, Path, currentTab, showTab, openSubpage } from '../../common/navigation';

import './alarm-mode-card';
import './mqtt-config-card.ts';
import './area-config-card.ts';
import '../../components/alarmo-settings-row';
import '../../dialogs/edit-master-dialog.ts';
import '../../dialogs/confirm-delete-dialog.ts';
import { fireEvent } from '../../fire_event';

@customElement('alarm-view-general')
export class AlarmViewGeneral extends SubscribeMixin(LitElement) {
  hass?: HomeAssistant;
  @property() narrow!: boolean;
  @property() path!: Path;

  @property() data?: Partial<AlarmoConfig>;

  private get activeTab() {
    return currentTab('general');
  }

  @property() legacyAvailable = false;
  @property() haUsers: { id: string; name: string; is_owner: boolean; group_ids: string[]; system_generated: boolean }[] = [];
  @property() config?: AlarmoConfig;
  @property() areas: Dictionary<AlarmoArea> = {};
  @property() automations: Dictionary<AlarmoAutomation> = {};

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  private async _fetchData(): Promise<void> {
    if (!this.hass) {
      return;
    }
    this.legacyAvailable = (await fetchLegacyAlarmo(this.hass)).available;
    try {
      // only administrators may list the users (and grant access)
      this.haUsers = await this.hass.callWS({ type: 'config/auth/list' });
    } catch (_e) {
      this.haUsers = [];
    }
    this.config = await fetchConfig(this.hass);
    this.areas = await fetchAreas(this.hass);
    this.automations = await fetchAutomations(this.hass);
    this.data = pick(this.config, ['trigger_time', 'disarm_after_trigger', 'ignore_blocking_sensors_after_trigger', 'mqtt', 'master']);
  }

  private renderImportCard() {
    if (!this.legacyAvailable) return '';
    const t = (k: string) => localize(`panels.general.cards.import_alarmo.${k}`, this.hass!.language);
    return html`
      <ha-card header="${t('title')}">
        <div class="card-content">${t('description')}</div>
        <div class="card-actions">
          <ha-button appearance="filled" @click=${this.importClick}>${t('action')}</ha-button>
        </div>
      </ha-card>
    `;
  }

  /** Home Assistant users who are not administrators (they need to be given access). */
  private accessCandidates() {
    return this.haUsers.filter(u => !u.system_generated && !u.group_ids.includes('system-admin'));
  }

  private renderAccessCard() {
    const candidates = this.accessCandidates();
    if (!candidates.length) return '';
    const t = (k: string) => localize(`panels.general.cards.panel_access.${k}`, this.hass!.language);
    const allowed = this.config?.panel_users || [];
    return html`
      <ha-card header="${t('title')}">
        <div class="card-content">${t('description')}</div>
        ${candidates.map(
      u => html`
            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${u.name}</span>
              <ha-switch
                ?checked=${allowed.includes(u.id)}
                @change=${(ev: Event) => this.toggleAccess(u.id, (ev.target as HTMLInputElement).checked)}
              ></ha-switch>
            </alarmo-settings-row>
          `
    )}
      </ha-card>
    `;
  }

  private toggleAccess(id: string, allow: boolean) {
    const current = (this.config?.panel_users || []).filter(e => e != id);
    const panel_users = allow ? [...current, id] : current;
    this.config = { ...this.config!, panel_users };
    saveConfig(this.hass!, { panel_users }).catch(e => handleError(e, this.shadowRoot!.querySelector('ha-card') as HTMLElement));
  }

  private async importClick(ev: Event) {
    const t = (k: string) => localize(`panels.general.cards.import_alarmo.${k}`, this.hass!.language);
    if (!confirm(t('confirm'))) return;
    try {
      const res = await importAlarmo(this.hass!);
      if (!res.success) {
        alert(res.error || t('failed'));
        return;
      }
      alert(
        localize(
          'panels.general.cards.import_alarmo.done',
          this.hass!.language,
          '{areas}',
          res.areas ?? 0,
          '{sensors}',
          res.sensors ?? 0
        )
      );
    } catch (e) {
      handleError(e, ev);
    }
  }

  firstUpdated() {
    (async () => await loadHaForm())();
  }

  render() {
    if (!this.hass || !this.config || !this.data) return html``;

    if (this.path.subpage == 'mqtt_configuration') {
      return html`
        <mqtt-config-card .hass=${this.hass} .narrow=${this.narrow}></mqtt-config-card>
      `;
    }
    if (this.path.params.edit_area) {
      return html`
        <area-editor-card
          .hass=${this.hass}
          .narrow=${this.narrow}
          item=${this.path.params.edit_area}
        ></area-editor-card>
      `;
    } else {
      // one card per tab; "access" only when there is someone to give access to
      const tabs = ['general', 'modes', 'areas', ...(this.accessCandidates().length ? ['access'] : [])];
      const activeTab = tabs.includes(this.activeTab) ? this.activeTab : 'general';
      return html`
        <ha-tab-group @wa-tab-show=${(ev: CustomEvent) => showTab(ev.detail.name, 'general')}>
          ${tabs.map(
            key => html`
              <ha-tab-group-tab slot="nav" panel="${key}" .active=${activeTab === key}>
                ${localize(`panels.general.tabs.${key}`, this.hass!.language)}
              </ha-tab-group-tab>
            `
          )}
        </ha-tab-group>

        ${activeTab == 'general' ? this.renderGeneralTab() : ''}
        ${activeTab == 'modes' ? html`<alarm-mode-card .hass=${this.hass} .narrow=${this.narrow}></alarm-mode-card>` : ''}
        ${activeTab == 'areas' ? html`<area-config-card .hass=${this.hass} .narrow=${this.narrow}></area-config-card>` : ''}
        ${activeTab == 'access' ? this.renderAccessCard() : ''}
      `;
    }
  }

  private renderGeneralTab() {
    return html`
        ${this.renderImportCard()}
        <ha-card header="${localize('panels.general.cards.general.title', this.hass!.language)}">
          <div class="card-content">
            ${localize('panels.general.cards.general.description', this.hass!.language)}
          </div>

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${localize('panels.general.cards.general.fields.disarm_after_trigger.heading', this.hass!.language)}
            </span>
            <span slot="description">
              ${localize('panels.general.cards.general.fields.disarm_after_trigger.description', this.hass!.language)}
            </span>
            <ha-switch
              ?checked=${this.data!.disarm_after_trigger}
              @change=${(ev: Event) => {
          this.saveData({ disarm_after_trigger: (ev.target as HTMLInputElement).checked });
        }}
            ></ha-switch>
          </alarmo-settings-row>

          ${this.data?.disarm_after_trigger === false
          ? html`
          <alarmo-settings-row .narrow=${this.narrow} nested>
            <span slot="heading">
              ${localize('panels.general.cards.general.fields.ignore_blocking_sensors_after_trigger.heading', this.hass!.language)}
            </span>
            <span slot="description">
              ${localize('panels.general.cards.general.fields.ignore_blocking_sensors_after_trigger.description', this.hass!.language)}
            </span>
            <ha-switch
              ?checked=${this.data!.ignore_blocking_sensors_after_trigger}
              @change=${(ev: Event) => {
              this.saveData({ ignore_blocking_sensors_after_trigger: (ev.target as HTMLInputElement).checked });
            }}
            ></ha-switch>
          </alarmo-settings-row>
          ` : ''}

          <alarmo-settings-row .narrow=${this.narrow}>
            <span slot="heading">
              ${localize('panels.general.cards.general.fields.enable_mqtt.heading', this.hass!.language)}
            </span>
            <span slot="description">
              ${localize('panels.general.cards.general.fields.enable_mqtt.description', this.hass!.language)}
            </span>
            <ha-switch
              ?checked=${this.data?.mqtt?.enabled}
              @change=${(ev: Event) => {
          this.saveData({ mqtt: { ...this.data!.mqtt!, enabled: (ev.target as HTMLInputElement).checked } });
        }}
            ></ha-switch>
          </alarmo-settings-row>

          ${this.data?.mqtt?.enabled
          ? html`
                <div style="padding: 0px 0px 16px 16px; margin-top: -8px">
                  <ha-button
                    appearance="filled"
                    @click=${() => openSubpage(this, exportPath('general', 'mqtt_configuration'))}
                  >
                    ${localize('panels.general.cards.general.actions.setup_mqtt', this.hass!.language)}
                    <ha-icon slot="end" icon="mdi:open-in-new"></ha-icon>
                  </ha-button>
                </div>
              `
          : ''}
          ${Object.keys(this.areas).length >= 2
          ? html`
                <alarmo-settings-row .narrow=${this.narrow}>
                  <span slot="heading">
                    ${localize('panels.general.cards.general.fields.enable_master.heading', this.hass!.language)}
                  </span>
                  <span slot="description">
                    ${localize('panels.general.cards.general.fields.enable_master.description', this.hass!.language)}
                  </span>
                  <ha-switch
                    ?checked=${this.data?.master?.enabled && Object.keys(this.areas).length >= 2}
                    ?disabled=${Object.keys(this.areas).length < 2}
                    @change=${this.toggleEnableMaster}
                  ></ha-switch>
                </alarmo-settings-row>
              `
          : ''}
          ${this.data?.master?.enabled && Object.keys(this.areas).length >= 2
          ? html`
                <div style="padding: 0px 0px 16px 16px; margin-top: -8px">
                  <ha-button
                    appearance="filled"
                    @click=${this.setupMasterClick}
                  >
                    ${localize('panels.general.cards.general.actions.setup_master', this.hass!.language)}
                    <ha-icon slot="end" icon="mdi:open-in-new"></ha-icon>
                  </ha-button>
                </div>
              `
          : ''}
        </ha-card>
    `;
  }

  setupMasterClick(ev: Event) {
    const element = ev.target as HTMLElement;
    fireEvent(element, 'show-dialog', {
      dialogTag: 'edit-master-dialog',
      dialogImport: () => import('../../dialogs/edit-master-dialog'),
      dialogParams: {},
    });
  }

  private async toggleEnableMaster(ev: Event) {
    const target = ev.target as HTMLInputElement;
    let enabled = target.checked;
    if (!enabled) {
      const automations = Object.values(this.automations).filter(e => e.triggers.some(e => !e.area));
      if (automations.length) {
        const result = await new Promise(resolve => {
          fireEvent(target, 'show-dialog', {
            dialogTag: 'confirm-delete-dialog',
            dialogImport: () => import('../../dialogs/confirm-delete-dialog'),
            dialogParams: {
              title: localize('panels.general.dialogs.disable_master.title', this.hass!.language),
              description: localize(
                'panels.general.dialogs.disable_master.description',
                this.hass!.language,
                'automations',
                String(automations.length)
              ),
              cancel: () => resolve(false),
              confirm: () => resolve(true),
            },
          });
        });
        if (!result) {
          enabled = true;
          target.checked = true;
        } else if (!enabled && automations.length) {
          automations.forEach(e => {
            deleteAutomation(this.hass!, e.automation_id!).catch(e => handleError(e, ev));
          });
        }
      }
    }

    this.saveData({ master: { ...this.data!.master!, enabled: enabled } });
  }

  private saveData(changes: Partial<AlarmoConfig>) {
    if (!this.hass || !this.data) return;

    this.data = {
      ...this.data,
      ...changes,
    };

    saveConfig(this.hass, this.data)
      .catch(e => handleError(e, this.shadowRoot!.querySelector('ha-card') as HTMLElement))
      .then();
  }

  static styles = commonStyle;
}
