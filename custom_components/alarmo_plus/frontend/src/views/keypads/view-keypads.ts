import { LitElement, html, css, nothing } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import { UnsubscribeFunc } from 'home-assistant-js-websocket';

import '../../components/alarmo-table';
import '../../components/alarmo-select';
import '../../components/alarmo-settings-row';

import { commonStyle } from '../../styles';
import { localize } from '../../../localize/localize';
import { SubscribeMixin } from '../../subscribe-mixin';
import { AlarmoArea, AlarmoConfig, Dictionary, HomeAssistant } from '../../types';
import { exportPath, Path, openSubpage, closeSubpage } from '../../common/navigation';
import { Option } from '../../components/alarmo-select';
import { TableColumn } from '../../components/alarmo-table';
import { DeviceActivity, fetchAreas, fetchConfig, fetchDeviceActivity } from '../../data/websockets';
import { ACTIVITY_REFRESH, deviceActivityStrip } from '../../common/device-activity';
import {
  DEFAULT_KEYPAD,
  fetchKeypads,
  KEYPAD_DISPLAYS,
  KeypadConfig,
  KeypadOption,
  KeypadsData,
  removeKeypad,
  saveKeypad,
  testKeypad,
} from '../../data/keypads';

const MASTER = 'master';

const t = (hass: HomeAssistant, key: string) => localize(`panels.keypads.${key}`, hass.language);

const areaOptions = (hass: HomeAssistant, areas: Dictionary<AlarmoArea>, config?: AlarmoConfig): Option[] => {
  const options: Option[] = Object.values(areas).map(a => ({ value: a.area_id, name: a.name }));
  if (options.length > 1 && config?.master?.enabled) {
    options.unshift({ value: MASTER, name: config.master.name || t(hass, 'area.master') });
  }
  return options;
};

/** The list of keypads; a row opens its form. */
@customElement('alarm-view-keypads')
export class AlarmViewKeypads extends SubscribeMixin(LitElement) {
  @property() hass?: HomeAssistant;

  @property() narrow!: boolean;

  @property() path!: Path;

  @property() data?: KeypadsData;

  @property() areas: Dictionary<AlarmoArea> = {};

  @property() config?: AlarmoConfig;

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  /** Why the keypads could not be read (the page says it instead of staying empty). */
  @property() loadError = '';

  private async _fetchData(): Promise<void> {
    if (!this.hass) return;
    this._fetchActivity();
    try {
      const [data, areas, config] = await Promise.all([
        fetchKeypads(this.hass),
        fetchAreas(this.hass),
        fetchConfig(this.hass),
      ]);
      this.data = data;
      this.areas = areas;
      this.config = config;
      this.loadError = '';
    } catch (e: any) {
      // unknown_command: the panel was updated but Home Assistant not restarted yet
      this.loadError =
        e?.code == 'unknown_command' ? t(this.hass, 'errors.restart') : `${t(this.hass, 'errors.load')} ${e?.message || e}`;
    }
  }

  @property() activity?: DeviceActivity;

  private _activityTimer?: number;

  connectedCallback() {
    super.connectedCallback();
    // the devices keep changing: the charts are read again every few minutes
    this._activityTimer = window.setInterval(() => this._fetchActivity(), ACTIVITY_REFRESH);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this._activityTimer);
  }

  private async _fetchActivity(): Promise<void> {
    if (!this.hass) return;
    try {
      this.activity = await fetchDeviceActivity(this.hass);
    } catch (_e) {
      this.activity = undefined; // an older Home Assistant side: no chart
    }
  }

  private areaName(area: string | null) {
    if (!area || area == MASTER) return this.config?.master?.name || t(this.hass!, 'area.master');
    return this.areas[area]?.name || area;
  }

  private columns(): Dictionary<TableColumn> {
    const hass = this.hass!;
    return {
      icon: {
        width: '40px',
        renderer: () => html`<ha-icon icon="mdi:dialpad"></ha-icon>`,
      },
      name: {
        title: t(hass, 'name.heading'),
        width: '30%',
        grow: true,
        text: true,
        renderer: (row: any) => html`
          <span class="${row.enabled ? '' : 'disabled'}">${row.name || t(hass, 'keypad')}</span>
          <span class="secondary">${t(hass, `models.${row.model}.name`)}</span>
          ${this.narrow
            ? html`<div style="margin-top: 4px">${deviceActivityStrip(hass, this.activity, 'keypads', row.id, row.enabled)}</div>`
            : nothing}
        `,
      },
      area: {
        title: t(hass, 'area.heading'),
        width: '20%',
        hide: this.narrow || Object.keys(this.areas).length < 2,
        text: true,
        renderer: (row: any) => html`${this.areaName(row.area)}`,
      },
      last: {
        title: t(hass, 'last_event.title'),
        width: '35%',
        hide: this.narrow,
        text: true,
        renderer: (row: any) => {
          const last = this.data!.last_event[row.id];
          if (!last) return html`<span class="secondary">–</span>`;
          return html`
            ${t(hass, `keys.${last.key}`)} → ${t(hass, `last_event.results.${last.result}`)}
            <span class="secondary">${new Date(last.at).toLocaleString()}</span>
          `;
        },
      },
      activity: {
        title: localize('common.device_activity.title', hass.language),
        width: '110px',
        hide: this.narrow,
        renderer: (row: any) => deviceActivityStrip(hass, this.activity, 'keypads', row.id, row.enabled),
      },
      enabled: {
        title: localize('common.enabled', hass.language),
        width: '68px',
        align: 'center',
        renderer: (row: any) => html`
          <ha-switch
            ?checked=${row.enabled}
            @click=${(ev: Event) => ev.stopPropagation()}
            @change=${(ev: Event) => {
            const keypad = this.data!.keypads.find(k => k.id == row.id)!;
            saveKeypad(hass, { ...keypad, enabled: (ev.target as HTMLInputElement).checked });
          }}
          ></ha-switch>
        `,
      },
    };
  }

  render() {
    if (!this.hass) return html``;
    const hass = this.hass;
    if (this.loadError) {
      return html`
        <ha-card header="${t(hass, 'heading')}">
          <ha-alert alert-type="error">${this.loadError}</ha-alert>
        </ha-card>
      `;
    }
    if (!this.data) return html``;

    if (this.path.params.new || this.path.params.edit) {
      const keypad = this.path.params.edit ? this.data.keypads.find(k => k.id == this.path.params.edit) : undefined;
      return html`
        <keypad-editor-card
          .hass=${hass}
          .narrow=${this.narrow}
          .data=${this.data}
          .areas=${this.areas}
          .config=${this.config}
          .item=${keypad}
        ></keypad-editor-card>
      `;
    }

    return html`
      <ha-card header="${t(hass, 'heading')}">
        <div class="card-content">${t(hass, 'description')}</div>
        ${!this.data.available.length ? html`<ha-alert alert-type="info">${t(hass, 'none_found')}</ha-alert>` : nothing}
        <alarmo-table
          .hass=${hass}
          ?selectable=${true}
          .columns=${this.columns()}
          .data=${this.data.keypads.map(k => ({ ...k, id: k.id! }))}
          @row-click=${(ev: CustomEvent) => openSubpage(this, exportPath('codes', 'keypads', { params: { edit: ev.detail.id } }))}
        >
          ${t(hass, 'no_items')}
        </alarmo-table>
        <div class="card-actions">
          <ha-button appearance="plain" @click=${() => openSubpage(this, exportPath('codes', 'keypads', { params: { new: '1' } }))}>
            ${t(hass, 'add')}
          </ha-button>
        </div>
      </ha-card>
    `;
  }

  static styles = [
    commonStyle,
    css`
      ha-alert {
        display: block;
        margin: 0 16px 16px;
      }
    `,
  ];
}

/** The form of one keypad: only the settings its model has. */
@customElement('keypad-editor-card')
export class KeypadEditorCard extends LitElement {
  @property() hass!: HomeAssistant;

  @property() narrow!: boolean;

  @property() data!: KeypadsData;

  @property() areas: Dictionary<AlarmoArea> = {};

  @property() config?: AlarmoConfig;

  @property() item?: KeypadConfig;

  @property() keypad?: KeypadConfig;

  @property() error = '';

  @property() message = '';

  @property() testDisplay = '';

  willUpdate() {
    if (this.keypad) return;
    if (this.item) {
      this.keypad = { ...this.item };
      return;
    }
    // a new keypad: the first device found that is not used yet
    const used = new Set(this.data.keypads.map(k => k.device_id));
    const found = this.data.available.find(d => !used.has(d.device_id));
    const areaIds = Object.keys(this.areas);
    this.keypad = {
      ...DEFAULT_KEYPAD,
      name: found?.name || '',
      device_id: found?.device_id || '',
      model: found?.model || DEFAULT_KEYPAD.model,
      area: areaIds.length == 1 ? areaIds[0] : null,
    };
  }

  private t(key: string) {
    return t(this.hass, key);
  }

  /** Whether a text exists (a missing one comes back as its key). */
  private hasText(key: string) {
    try {
      const text = this.t(key);
      return typeof text == 'string' && !text.startsWith('panels.');
    } catch (_e) {
      return false;
    }
  }

  private set(changes: Partial<KeypadConfig>) {
    this.keypad = { ...this.keypad!, ...changes };
  }

  private has(option: KeypadOption) {
    const model = this.data.models.find(m => m.model == this.keypad!.model);
    return !!model && model.options.includes(option);
  }

  private deviceOptions(): Option[] {
    const devices: Option[] = this.data.available.map(d => ({
      value: d.device_id,
      name: d.name,
      description: this.t(`models.${d.model}.name`),
    }));
    const current = this.keypad!;
    if (current.device_id && !devices.find(d => d.value == current.device_id)) {
      devices.push({ value: current.device_id, name: current.name || current.device_id });
    }
    return devices;
  }

  private back() {
    closeSubpage(this, exportPath('codes', 'keypads'));
  }

  private async save() {
    const keypad = this.keypad!;
    if (!keypad.device_id) {
      this.error = this.t('errors.no_device');
      return;
    }
    try {
      await saveKeypad(this.hass, keypad);
      this.back();
    } catch (e: any) {
      this.error = e?.message || String(e);
    }
  }

  private async remove_() {
    if (!this.item?.id) return;
    try {
      await removeKeypad(this.hass, this.item.id);
      this.back();
    } catch (e: any) {
      this.error = e?.message || String(e);
    }
  }

  private async test() {
    if (!this.item?.id) return;
    try {
      const { result } = await testKeypad(this.hass, this.item.id, this.testDisplay || undefined);
      this.message = this.t(`test.results.${result}`);
    } catch (e: any) {
      this.message = e?.message || String(e);
    }
  }

  private renderTest() {
    if (!this.item?.id) return nothing;
    const last = this.data.last_event[this.item.id];
    return html`
      <ha-card header=${this.t('test.heading')}>
        <div class="card-content">
          ${this.t('test.description')}
          <div class="last-event">
            ${this.t('last_event.title')} :
            ${last
          ? html`<b>${this.t(`keys.${last.key}`)}</b> → ${this.t(`last_event.results.${last.result}`)}${last.sensors?.length ? ` (${last.sensors.join(', ')})` : ''}
                  – ${new Date(last.at).toLocaleString()}`
          : this.t('last_event.none')}
          </div>
        </div>
        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('test.display')}</span>
          <alarmo-select
            .hass=${this.hass}
            .items=${[
          { value: '', name: this.t('test.current') },
          ...KEYPAD_DISPLAYS.map(d => ({ value: d, name: this.t(`displays.${d}`) })),
        ]}
            .value=${this.testDisplay}
            label=${this.t('test.display')}
            @value-changed=${(ev: CustomEvent) => {
          ev.stopPropagation();
          this.testDisplay = ev.detail.value || '';
        }}
          ></alarmo-select>
        </alarmo-settings-row>
        <div class="card-actions">
          <ha-button @click=${() => this.test()}>${this.t('test.send')}</ha-button>
          ${this.message ? html`<span class="message">${this.message}</span>` : nothing}
        </div>
      </ha-card>
    `;
  }

  render() {
    if (!this.keypad) return html``;
    const keypad = this.keypad;
    const areas = areaOptions(this.hass, this.areas, this.config);
    const model = this.data.models.find(m => m.model == keypad.model);

    return html`
      <div class="header">
        <ha-icon-button .path=${'M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z'} @click=${() => this.back()}></ha-icon-button>
        <h1>${this.item ? this.t('edit') : this.t('add')}</h1>
      </div>

      <ha-card>
        ${this.error ? html`<ha-alert alert-type="error">${this.error}</ha-alert>` : nothing}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('device.heading')}</span>
          <span slot="description">${this.t('device.description')}</span>
          <alarmo-select
            .hass=${this.hass}
            .items=${this.deviceOptions()}
            .value=${keypad.device_id}
            label=${this.t('device.heading')}
            @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        const device = this.data.available.find(d => d.device_id == ev.detail.value);
        // the name follows the device unless it was typed by hand
        const previous = this.data.available.find(d => d.device_id == keypad.device_id);
        const untouched = !keypad.name || keypad.name == previous?.name;
        this.set({
          device_id: ev.detail.value || '',
          ...(device ? { model: device.model } : {}),
          ...(device && untouched ? { name: device.name } : {}),
        });
      }}
          ></alarmo-select>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('model.heading')}</span>
          <span slot="description"
            >${this.t('model.description')}
            ${this.hasText(`models.${keypad.model}.setup`)
        ? html`<br /><b>${this.t(`models.${keypad.model}.setup`)}</b>`
        : nothing}</span
          >
          <alarmo-select
            .hass=${this.hass}
            .items=${this.data.models.map(m => ({
        value: m.model,
        name: this.t(`models.${m.model}.name`),
      }))}
            .value=${keypad.model}
            label=${this.t('model.heading')}
            @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        if (ev.detail.value) this.set({ model: ev.detail.value });
      }}
          ></alarmo-select>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('name.heading')}</span>
          <ha-input
            label=${this.t('name.heading')}
            .value=${keypad.name}
            @change=${(ev: Event) => this.set({ name: (ev.target as HTMLInputElement).value })}
          ></ha-input>
        </alarmo-settings-row>

        ${areas.length > 1
        ? html`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">${this.t('area.heading')}</span>
                <span slot="description">${this.t('area.description')}</span>
                <alarmo-select
                  .hass=${this.hass}
                  .items=${areas}
                  .value=${keypad.area || MASTER}
                  label=${this.t('area.heading')}
                  @value-changed=${(ev: CustomEvent) => {
            ev.stopPropagation();
            const value = ev.detail.value;
            this.set({ area: !value || value == MASTER ? null : value });
          }}
                ></alarmo-select>
              </alarmo-settings-row>
            `
        : nothing}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('enabled')}</span>
          <ha-switch
            ?checked=${keypad.enabled}
            @change=${(ev: Event) => this.set({ enabled: (ev.target as HTMLInputElement).checked })}
          ></ha-switch>
        </alarmo-settings-row>

        ${this.has('force_arm')
        ? html`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">${this.t('force_arm.heading')}</span>
                <span slot="description">${this.t('force_arm.description')}</span>
                <ha-switch
                  ?checked=${keypad.force_arm}
                  @change=${(ev: Event) => this.set({ force_arm: (ev.target as HTMLInputElement).checked })}
                ></ha-switch>
              </alarmo-settings-row>
            `
        : nothing}

        ${this.has('panic_trigger') && model?.trigger_key
        ? html`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">${this.t('panic_trigger.heading')}</span>
                <span slot="description">${this.t(`models.${keypad.model}.panic`)}</span>
                <ha-switch
                  ?checked=${keypad.panic_trigger}
                  @change=${(ev: Event) => this.set({ panic_trigger: (ev.target as HTMLInputElement).checked })}
                ></ha-switch>
              </alarmo-settings-row>
            `
        : nothing}


        <div class="card-actions">
          <ha-button @click=${() => this.save()}>${this.hass.localize('ui.common.save')}</ha-button>
          ${this.item?.id
        ? html`<ha-button appearance="plain" variant="danger" @click=${() => this.remove_()}>${this.t('remove')}</ha-button>`
        : nothing}
        </div>
      </ha-card>

      ${this.renderTest()}
    `;
  }

  static styles = [
    commonStyle,
    css`
      .header {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .header h1 {
        margin: 0;
        font-size: 24px;
        font-weight: 400;
      }
      ha-card + ha-card {
        margin-top: 16px;
      }
      .last-event {
        margin-top: 8px;
        color: var(--secondary-text-color);
      }
      .card-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .message {
        color: var(--secondary-text-color);
      }
      ha-alert {
        display: block;
        margin: 16px;
      }
    `,
  ];
}
