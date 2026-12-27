import { LitElement, html, CSSResultGroup, css } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import { mdiClose } from '@mdi/js';

import '../../components/alarmo-selector';
import '../../components/alarmo-select';
import '../../components/alarmo-settings-row';

import { commonStyle } from '../../styles';
import { Dictionary, HomeAssistant } from '../../types';
import { localize } from '../../../localize/localize';
import { handleError, showErrorDialog, sortAlphabetically } from '../../helpers';
import { exportPath } from '../../common/navigation';
import { Option } from '../../components/alarmo-select';
import {
  AlarmoPresence,
  closePresenceEditor,
  defaultPresence,
  deletePresence,
  fetchPresence,
  PRESENCE_DOMAINS,
  PRESENCE_MODES,
  PresenceEvent,
  savePresence,
} from '../../data/presence';

interface Label {
  label_id: string;
  name: string;
}

@customElement('presence-editor-card')
export class PresenceEditorCard extends LitElement {
  @property()
  hass!: HomeAssistant;

  @property()
  narrow!: boolean;

  @property()
  item?: string;

  @property()
  data: AlarmoPresence = defaultPresence();

  @property()
  labels: Label[] = [];

  @property()
  loaded = false;

  async firstUpdated() {
    if (this.item) {
      const simulations: Dictionary<AlarmoPresence> = await fetchPresence(this.hass);
      if (simulations[this.item]) this.data = { ...simulations[this.item] };
    }
    try {
      this.labels = await this.hass.callWS<Label[]>({ type: 'config/label_registry/list' });
    } catch (_e) {
      this.labels = [];
    }
    this.loaded = true;
  }

  private get stateObj() {
    return this.data.entity_id ? this.hass.states[this.data.entity_id] : undefined;
  }

  private entityOptions(): Option[] {
    return Object.keys(this.hass.states)
      .filter(id => PRESENCE_DOMAINS.includes(id.split('.')[0]))
      .filter(id => id != this.data.entity_id)
      .map(id => ({
        value: id,
        name: this.hass.states[id].attributes.friendly_name || id,
        description: id,
        icon: this.hass.states[id].attributes.icon,
      }))
      .sort(sortAlphabetically);
  }

  private lightOptions(): Option[] {
    return this.entityOptions().filter(e => e.value.startsWith('light.') || e.value.startsWith('switch.'));
  }

  private illuminanceOptions(): Option[] {
    return Object.keys(this.hass.states)
      .filter(id => {
        if (!id.startsWith('sensor.')) return false;
        const attrs = this.hass.states[id].attributes as Record<string, string | undefined>;
        return attrs.device_class == 'illuminance' || attrs.unit_of_measurement == 'lx' || attrs.unit_of_measurement == 'lux';
      })
      .map(id => ({ value: id, name: this.hass.states[id].attributes.friendly_name || id, description: id }))
      .sort(sortAlphabetically);
  }

  private toggleMode(mode: string, checked: boolean) {
    const modes = this.data.modes.filter(e => e != mode);
    this.data = { ...this.data, modes: checked ? [...modes, mode] : modes };
  }

  private renderModes() {
    const lang = this.hass.language;
    const t = (k: string) => localize(`panels.presence.cards.editor.${k}`, lang);
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${t('fields.modes.heading')}</span>
        <span slot="description">${t('fields.modes.description')}</span>
        <div class="checkbox-list">
          ${PRESENCE_MODES.map(mode => {
      const checked = this.data.modes.includes(mode);
      return html`
              <div>
                <ha-checkbox
                  ?checked=${checked}
                  @change=${(ev: Event) => this.toggleMode(mode, (ev.target as HTMLInputElement).checked)}
                ></ha-checkbox>
                <span @click=${() => this.toggleMode(mode, !checked)}>
                  ${localize(`common.modes_short.${mode}`, lang)}
                </span>
              </div>
            `;
    })}
        </div>
      </alarmo-settings-row>
    `;
  }

  private renderKeepOn() {
    const lang = this.hass.language;
    const t = (k: string) => localize(`panels.presence.cards.editor.${k}`, lang);
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${t('fields.keep_on_entities.heading')}</span>
        <span slot="description">${t('fields.keep_on_entities.description')}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${this.lightOptions()}
          .value=${this.data.keep_on_entities}
          label=${t('fields.keep_on_entities.heading')}
          showSearch
          @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        this.data = { ...this.data, keep_on_entities: ev.detail.value as string[] };
      }}
        ></alarmo-selector>
      </alarmo-settings-row>

      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${t('fields.illuminance_entity.heading')}</span>
        <span slot="description">${t('fields.illuminance_entity.description')}</span>
        <alarmo-select
          .hass=${this.hass}
          .items=${this.illuminanceOptions()}
          .value=${this.data.illuminance_entity || ''}
          label=${t('fields.illuminance_entity.heading')}
          clearable
          @value-changed=${(ev: Event) =>
        (this.data = { ...this.data, illuminance_entity: (ev.target as HTMLInputElement).value || '' })}
        ></alarmo-select>
      </alarmo-settings-row>
      ${this.numberField('illuminance_threshold', !this.data.illuminance_entity)}
    `;
  }

  private labelOptions(): Option[] {
    return this.labels
      .map(e => ({ value: e.label_id, name: e.name }))
      .sort(sortAlphabetically);
  }

  private numberField(
    key: 'delta' | 'random' | 'interval' | 'brightness' | 'illuminance_threshold',
    disabled = false
  ) {
    const lang = this.hass.language;
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${localize(`panels.presence.cards.editor.fields.${key}.heading`, lang)}</span>
        <span slot="description">${localize(`panels.presence.cards.editor.fields.${key}.description`, lang)}</span>
        <ha-input
          type="number"
          ?disabled=${disabled}
          label="${localize(`panels.presence.cards.editor.fields.${key}.heading`, lang)}"
          value=${String(this.data[key])}
          @input=${(ev: Event) =>
        (this.data = { ...this.data, [key]: Number((ev.target as HTMLInputElement).value) || 0 })}
        ></ha-input>
      </alarmo-settings-row>
    `;
  }

  private switchField(key: 'restore_states' | 'unavailable_as_off') {
    const lang = this.hass.language;
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${localize(`panels.presence.cards.editor.fields.${key}.heading`, lang)}</span>
        <span slot="description">${localize(`panels.presence.cards.editor.fields.${key}.description`, lang)}</span>
        <ha-switch
          ?checked=${this.data[key]}
          @change=${(ev: Event) => (this.data = { ...this.data, [key]: (ev.target as HTMLInputElement).checked })}
        ></ha-switch>
      </alarmo-settings-row>
    `;
  }

  render() {
    if (!this.loaded) return html``;
    const lang = this.hass.language;
    const t = (k: string) => localize(`panels.presence.cards.editor.${k}`, lang);

    const section = (key: string, content: unknown) => html`
      <ha-card header="${t(`sections.${key}.title`)}">
        <div class="card-content section-description">${t(`sections.${key}.description`)}</div>
        ${content}
      </ha-card>
    `;

    return html`
      <ha-card>
        <div class="card-header">
          <div class="name">${this.item ? t('title_edit') : t('title_new')}</div>
          <ha-icon-button .path=${mdiClose} @click=${this.cancelClick}></ha-icon-button>
        </div>
        <div class="card-content">${t('description')}</div>
      </ha-card>

      ${this.renderStatus()}
      ${section('general', this.renderGeneral())}
      ${section('automatic', this.renderModes())}
      ${section(
      'behavior',
      html`
          ${this.numberField('delta')} ${this.numberField('random')} ${this.numberField('brightness')}
          ${this.numberField('interval')} ${this.switchField('restore_states')} ${this.switchField('unavailable_as_off')}
        `
    )}
      ${section('night', this.renderKeepOn())}

      <ha-card>
        <div class="card-actions">
          <ha-button appearance="filled" @click=${this.saveClick}>
            ${this.hass.localize('ui.common.save')}
          </ha-button>
          <ha-button appearance="plain" @click=${this.cancelClick}>
            ${this.hass.localize('ui.common.cancel')}
          </ha-button>
          ${this.item
        ? html`
                <ha-button appearance="plain" variant="danger" @click=${this.deleteClick}>
                  ${this.hass.localize('ui.common.delete')}
                </ha-button>
              `
        : ''}
        </div>
      </ha-card>
    `;
  }

  private renderGeneral() {
    const t = (k: string) => localize(`panels.presence.cards.editor.${k}`, this.hass.language);
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${t('fields.name.heading')}</span>
        <span slot="description">${t('fields.name.description')}</span>
        <ha-input
          label="${t('fields.name.heading')}"
          value=${this.data.name}
          @input=${(ev: Event) => (this.data = { ...this.data, name: (ev.target as HTMLInputElement).value })}
        ></ha-input>
      </alarmo-settings-row>

      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${t('fields.entities.heading')}</span>
        <span slot="description">${t('fields.entities.description')}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${this.entityOptions()}
          .value=${this.data.entities}
          label=${t('fields.entities.heading')}
          showSearch
          @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        this.data = { ...this.data, entities: ev.detail.value as string[] };
      }}
        ></alarmo-selector>
      </alarmo-settings-row>

      ${this.labels.length
        ? html`
            <alarmo-settings-row .narrow=${this.narrow}>
              <span slot="heading">${t('fields.labels.heading')}</span>
              <span slot="description">${t('fields.labels.description')}</span>
              <alarmo-selector
                .hass=${this.hass}
                .items=${this.labelOptions()}
                .value=${this.data.labels}
                label=${t('fields.labels.heading')}
                @value-changed=${(ev: CustomEvent) => {
            ev.stopPropagation();
            this.data = { ...this.data, labels: ev.detail.value as string[] };
          }}
              ></alarmo-selector>
            </alarmo-settings-row>
          `
        : ''}
    `;
  }

  private renderStatus() {
    const stateObj = this.stateObj;
    if (!this.item || !stateObj) return '';
    const lang = this.hass.language;
    const t = (k: string) => localize(`panels.presence.cards.editor.${k}`, lang);
    const attrs = stateObj.attributes as Record<string, any>;
    const events: PresenceEvent[] = attrs.next_events || [];
    const running = stateObj.state == 'on';
    const snapshot = attrs.snapshot_status == 'ready';

    return html`
      <ha-card header="${t('status.title')}">
        <div class="card-content status">
          <span class="chip ${running ? 'on' : 'off'}">${running ? t('status.running') : t('status.stopped')}</span>
          ${attrs.auto_started && running ? html`<span class="chip">${t('status.automatic')}</span>` : ''}
          <div class="muted">
            ${snapshot
        ? localize('panels.presence.cards.editor.status.snapshot_ready', lang, '{date}', new Date(attrs.snapshot_captured_at).toLocaleString(), '{number}', attrs.snapshot_event_count)
        : t('status.snapshot_missing')}
          </div>
          ${running
        ? html`
                <div>${t('status.active')}: <b>${attrs.active_entity_count || 0}</b></div>
                ${events.length
            ? html`
                      <div class="muted">${t('status.next')}</div>
                      <ul>
                        ${events.map(
              e => html`
                            <li>${new Date(e.datetime).toLocaleString()} – ${this.friendlyName(e.entity_id)} → ${e.state}</li>
                          `
            )}
                      </ul>
                    `
            : ''}
              `
        : ''}
        </div>
        <div class="card-actions">
          <ha-button appearance="${running ? 'plain' : 'filled'}" @click=${this.toggleClick}>
            ${running ? t('actions.stop') : t('actions.start')}
          </ha-button>
          <ha-button appearance="plain" @click=${this.snapshotClick}>${t('actions.snapshot')}</ha-button>
        </div>
        <div class="card-content help">${t('actions.help')}</div>
      </ha-card>
    `;
  }

  private friendlyName(entity_id: string) {
    return this.hass.states[entity_id]?.attributes.friendly_name || entity_id;
  }

  private toggleClick() {
    const running = this.stateObj?.state == 'on';
    this.hass.callService('switch', running ? 'turn_off' : 'turn_on', { entity_id: this.data.entity_id });
  }

  private snapshotClick() {
    this.hass.callService('alarmo_plus', 'presence_capture_snapshot', { entity_id: this.data.entity_id });
  }

  private deleteClick(ev: Event) {
    if (!this.item) return;
    deletePresence(this.hass, this.item)
      .catch(e => handleError(e, ev))
      .then(() => this.cancelClick());
  }

  private saveClick(ev: Event) {
    if (!this.data.name?.trim().length) {
      showErrorDialog(ev, localize('panels.presence.cards.editor.errors.no_name', this.hass.language));
      return;
    }
    if (!this.data.entities.length && !this.data.labels.length) {
      showErrorDialog(ev, localize('panels.presence.cards.editor.errors.no_entities', this.hass.language));
      return;
    }
    const { entity_id: _entity_id, preferred_entity_id: _preferred, ...payload } = this.data as AlarmoPresence & {
      preferred_entity_id?: string;
    };
    savePresence(this.hass, payload)
      .catch(e => handleError(e, ev))
      .then(() => this.cancelClick());
  }

  private cancelClick() {
    closePresenceEditor(this, exportPath('presence'));
  }

  static get styles(): CSSResultGroup {
    return css`
      ${commonStyle}
      div.checkbox-list {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 20px;
      }
      div.checkbox-list div {
        display: flex;
        align-items: center;
      }
      div.checkbox-list div span {
        cursor: pointer;
      }
      .section-description {
        color: var(--secondary-text-color);
        padding-top: 0;
      }
      .chip {
        display: inline-block;
        padding: 2px 12px;
        margin: 0 6px 8px 0;
        border-radius: 12px;
        font-size: 0.9em;
        background: var(--secondary-background-color);
      }
      .chip.on {
        background: var(--success-color, #43a047);
        color: #fff;
      }
      .muted {
        color: var(--secondary-text-color);
        margin-bottom: 4px;
      }
      .help {
        font-size: 0.85em;
        color: var(--secondary-text-color);
      }
      .status ul {
        margin: 4px 0 0;
        padding-left: 20px;
      }
    `;
  }
}
