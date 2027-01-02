import { LitElement, html, css, nothing } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import { UnsubscribeFunc } from 'home-assistant-js-websocket';

import '../../components/alarmo-selector';
import '../../components/alarmo-select';
import '../../components/alarmo-table';
import '../../components/alarmo-settings-row';

import { commonStyle } from '../../styles';
import { localize } from '../../../localize/localize';
import { SubscribeMixin } from '../../subscribe-mixin';
import { handleError, sortAlphabetically } from '../../helpers';
import { AlarmoArea, AlarmoConfig, Dictionary, HomeAssistant } from '../../types';
import { closeSubpage, exportPath, openSubpage, Path } from '../../common/navigation';
import { Option } from '../../components/alarmo-select';
import { TableColumn } from '../../components/alarmo-table';
import { DeviceActivity, fetchAreas, fetchConfig, fetchDeviceActivity } from '../../data/websockets';
import { ACTIVITY_REFRESH, deviceActivityStrip } from '../../common/device-activity';
import {
  FEATURE_TONES,
  fetchSirens,
  GREEN_STATES,
  GREEN_TRANSITIONS,
  removeSiren,
  saveSiren,
  saveSirens,
  SIREN_DOMAINS,
  SirenItem,
  SirensConfig,
  sirensAction,
  SirenTest,
  testSiren,
  ZigbeeCaps,
  ZIGBEE_LEVELS,
} from '../../data/sirens';

const MASTER = 'master';

/** A text of the sirens page; a missing one is undefined rather than an error. */
const tr = (hass: HomeAssistant, key: string): string => {
  try {
    return localize(`panels.sirens.${key}`, hass.language) || '';
  } catch (_e) {
    return '';
  }
};

/** The entities that can be a siren, except those another siren already uses. */
const sirenOptions = (hass: HomeAssistant, used: string[] = []): Option[] =>
  Object.keys(hass.states)
    .filter(id => SIREN_DOMAINS.includes(id.split('.')[0]) && !used.includes(id))
    .map(id => ({
      value: id,
      name: hass.states[id].attributes.friendly_name || id,
      description: id,
      icon: hass.states[id].attributes.icon,
    }))
    .sort(sortAlphabetically);

const sirenName = (hass: HomeAssistant, siren: SirenItem) =>
  siren.name || (siren.entity_id && hass.states[siren.entity_id]?.attributes.friendly_name) || siren.entity_id || siren.id || '';

@customElement('alarm-view-sirens')
export class AlarmViewSirens extends SubscribeMixin(LitElement) {
  @property() hass?: HomeAssistant;

  @property() narrow!: boolean;

  @property() path!: Path;

  @property() config?: SirensConfig;

  @property() areas: Dictionary<AlarmoArea> = {};

  @property() alarmoConfig?: AlarmoConfig;

  @property() message = '';

  public hassSubscribe(): Promise<UnsubscribeFunc>[] {
    this._fetchData();
    return [this.hass!.connection.subscribeMessage(() => this._fetchData(), { type: 'alarmo_plus_config_updated' })];
  }

  private async _fetchData(): Promise<void> {
    if (!this.hass) return;
    this._fetchActivity();
    const [config, areas, alarmoConfig] = await Promise.all([
      fetchSirens(this.hass),
      fetchAreas(this.hass),
      fetchConfig(this.hass),
    ]);
    this.config = config;
    this.areas = areas;
    this.alarmoConfig = alarmoConfig;
  }

  private t(key: string) {
    return localize(`panels.sirens.${key}`, this.hass!.language);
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

  private card() {
    return this.shadowRoot!.querySelector('ha-card') as HTMLElement;
  }

  private save(changes: Partial<SirensConfig>) {
    this.config = { ...this.config!, ...changes };
    saveSirens(this.hass!, changes).catch(e => handleError(e, this.card()));
  }

  private async action(action: 'test' | 'stop') {
    try {
      const { result } = await sirensAction(this.hass!, action);
      this.message = this.t(`actions.results.${result}`);
    } catch (e) {
      handleError(e, this.card());
    }
  }

  private columns(): Dictionary<TableColumn> {
    const hass = this.hass!;
    const active = this.config?.active || [];
    return {
      icon: {
        width: '40px',
        renderer: (row: any) =>
          html`<ha-icon icon=${active.includes(row.id) ? 'mdi:bullhorn' : 'mdi:bullhorn-outline'}></ha-icon>`,
      },
      name: {
        title: this.t('list.name'),
        width: '60%',
        grow: true,
        text: true,
        renderer: (row: any) => html`
          <span class="${row.enabled ? '' : 'disabled'}">${sirenName(hass, row)}</span>
          <span class="secondary">${this.t(`models.${row.model}.name`)}${row.entity_id ? ` – ${row.entity_id}` : ''}</span>
          ${this.narrow
            ? html`<div style="margin-top: 4px">${deviceActivityStrip(hass, this.activity, 'sirens', row.id, row.enabled)}</div>`
            : nothing}
        `,
      },
      activity: {
        title: localize('common.device_activity.title', hass.language),
        width: '110px',
        hide: this.narrow,
        renderer: (row: any) => deviceActivityStrip(hass, this.activity, 'sirens', row.id, row.enabled),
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
            const siren = this.config!.sirens.find(s => s.id == row.id)!;
            saveSiren(hass, { ...siren, enabled: (ev.target as HTMLInputElement).checked }).catch(e =>
              handleError(e, this.card())
            );
          }}
          ></ha-switch>
        `,
      },
    };
  }

  private areaName(areaId: string | null) {
    return (areaId && this.areas[areaId]?.name) || '';
  }

  private renderStatus() {
    const cfg = this.config!;
    const active = cfg.active || [];
    if (active.length) {
      const names = active
        .map(id => {
          const siren = cfg.sirens.find(s => s.id == id);
          return siren ? sirenName(this.hass!, siren) : id;
        })
        .join(', ');
      return html`
        <ha-alert alert-type="error" .title=${this.t(cfg.reason === 'test' ? 'status.testing' : 'status.sounding')}>
          ${names}
          <ha-button slot="action" @click=${() => this.action('stop')}>${this.t('actions.stop')}</ha-button>
        </ha-alert>
      `;
    }
    const last = cfg.last_event;
    if (!last) return html`<div class="card-content last-event">${this.t('last_event.none')}</div>`;
    const area = this.areaName(last.area);
    return html`
      <div class="card-content last-event">
        ${this.t('last_event.title')}: <b>${this.t(`last_event.actions.${last.action}`)}</b>
        (${new Date(last.at).toLocaleString()}${area ? ` – ${area}` : ''}) – ${this.t(`last_event.reasons.${last.reason}`)}
      </div>
    `;
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const cfg = this.config;
    const areaItems = Object.values(this.areas).map(a => ({ value: a.area_id, name: a.name }));

    if (this.path.params.new || this.path.params.edit) {
      const siren = this.path.params.edit ? cfg.sirens.find(s => s.id == this.path.params.edit) : undefined;
      return html`
        <siren-editor-card
          .hass=${this.hass}
          .narrow=${this.narrow}
          .config=${cfg}
          .areas=${this.areas}
          .alarmoConfig=${this.alarmoConfig}
          .item=${siren}
        ></siren-editor-card>
      `;
    }

    const warning = !cfg.enabled ? html`<ha-alert alert-type="warning">${this.t('disabled_warning')}</ha-alert>` : '';
    const testButtons = html`
      <ha-button ?disabled=${!cfg.sirens.length} @click=${() => this.action('test')}>${this.t('actions.test')}</ha-button>
      <ha-button appearance="plain" ?disabled=${!cfg.sirens.length} @click=${() => this.action('stop')}>
        ${this.t('actions.stop')}
      </ha-button>
      ${this.message ? html`<span class="message">${this.message}</span>` : ''}
    `;

    if (this.path.subpage != 'settings') {
      return html`
        ${this.renderTabs('sirens')}
        <ha-card header="${this.t('list.heading')}">
          <div class="card-content">${this.t('sirens.description')}</div>
          ${warning} ${this.renderStatus()}
          <alarmo-table
            .hass=${this.hass}
            ?selectable=${true}
            .columns=${this.columns()}
            .data=${cfg.sirens.map(s => ({ ...s, id: s.id! }))}
            @row-click=${(ev: CustomEvent) => openSubpage(this, exportPath('sirens', { params: { edit: ev.detail.id } }))}
          >
            ${this.t('list.none')}
          </alarmo-table>
          <div class="card-actions">
            <ha-button appearance="plain" @click=${() => openSubpage(this, exportPath('sirens', { params: { new: '1' } }))}>
              ${this.t('list.add')}
            </ha-button>
            <span class="spacer"></span>
            ${testButtons}
          </div>
        </ha-card>
      `;
    }

    return html`
      ${this.renderTabs('settings')}
      <ha-card header="${this.t('settings_heading')}">
        <div class="card-content">${this.t('description')}</div>
        ${warning}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('enabled.heading')}</span>
          <span slot="description">${this.t('enabled.description')}</span>
          <ha-switch
            ?checked=${cfg.enabled}
            @change=${(ev: Event) => this.save({ enabled: (ev.target as HTMLInputElement).checked })}
          ></ha-switch>
        </alarmo-settings-row>

        ${areaItems.length > 1
        ? html`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">${this.t('areas.heading')}</span>
                <span slot="description">${this.t('areas.description')}</span>
                <alarmo-selector
                  .hass=${this.hass}
                  .items=${areaItems}
                  .value=${cfg.areas}
                  label=${cfg.areas.length ? this.t('areas.heading') : this.t('areas.all')}
                  @value-changed=${(ev: CustomEvent) => {
            ev.stopPropagation();
            this.save({ areas: ev.detail.value as string[] });
          }}
                ></alarmo-selector>
              </alarmo-settings-row>
            `
        : ''}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('max_minutes.heading')}</span>
          <span slot="description">${this.t('max_minutes.description')}</span>
          <ha-input
            type="number"
            label="${this.t('max_minutes.heading')}"
            value=${String(cfg.max_minutes)}
            @change=${(ev: Event) =>
        this.save({
          max_minutes: Math.max(0, Math.min(60, Math.round(Number((ev.target as HTMLInputElement).value) || 0))),
        })}
          ></ha-input>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('volume.heading')}</span>
          <span slot="description">${this.t('volume.description')}</span>
          <ha-input
            type="number"
            label="${this.t('volume.heading')}"
            placeholder="${this.t('volume.default')}"
            value=${cfg.volume === null ? '' : String(cfg.volume)}
            @change=${(ev: Event) => {
        const raw = (ev.target as HTMLInputElement).value;
        const value = raw === '' ? null : Math.max(1, Math.min(100, Math.round(Number(raw) || 100)));
        this.save({ volume: value });
      }}
          ></ha-input>
        </alarmo-settings-row>

        <div class="card-actions">${testButtons}</div>
      </ha-card>
    `;
  }

  /** The sirens one by one, and the settings they share. */
  private renderTabs(active: 'sirens' | 'settings') {
    return html`
      <ha-tab-group
        @wa-tab-show=${(ev: CustomEvent) => {
        const tab = ev.detail.name;
        if (tab != active) openSubpage(this, tab == 'settings' ? exportPath('sirens', 'settings') : exportPath('sirens'));
      }}
      >
        ${(['sirens', 'settings'] as const).map(
        key => html`
            <ha-tab-group-tab slot="nav" panel="${key}" .active=${active === key}>${this.t(`tabs.${key}`)}</ha-tab-group-tab>
          `
      )}
      </ha-tab-group>
    `;
  }

  static styles = [
    commonStyle,
    css`
      .last-event {
        color: var(--secondary-text-color);
        padding-top: 0;
      }
      .card-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .spacer {
        flex: 1;
      }
      ha-tab-group {
        display: block;
        margin-bottom: 16px;
      }
      .message {
        color: var(--secondary-text-color);
      }
      ha-alert {
        display: block;
        margin: 0 16px 16px;
      }
      ha-card + ha-card {
        margin-top: 16px;
      }
    `,
  ];
}

/** The form of one siren: the settings and the tests of its model. */
@customElement('siren-editor-card')
export class SirenEditorCard extends LitElement {
  @property() hass!: HomeAssistant;

  @property() narrow!: boolean;

  @property() config!: SirensConfig;

  @property() areas: Dictionary<AlarmoArea> = {};

  @property() alarmoConfig?: AlarmoConfig;

  @property() item?: SirenItem;

  @property() siren?: SirenItem;

  @property() error = '';

  @property() message = '';

  willUpdate() {
    if (this.siren) return;
    if (this.item) {
      this.siren = { ...this.item };
      return;
    }
    // a new siren: a device found and not used yet, else a generic one
    const used = new Set(this.config.sirens.map(s => s.device_id).filter(Boolean));
    const found = (this.config.available || []).find(d => !used.has(d.device_id));
    const areaIds = Object.keys(this.areas);
    this.siren = this.withModel(found?.model || 'generic', {
      name: found?.name || '',
      device_id: found?.device_id || '',
      area: areaIds.length == 1 ? areaIds[0] : null,
    });
  }

  /** A siren of a model, with the defaults of that model. */
  private withModel(model: string, base: Partial<SirenItem>): SirenItem {
    const info = (this.config.models || []).find(m => m.model == model);
    return {
      name: '',
      enabled: true,
      entity_id: '',
      device_id: '',
      volume: null,
      ...(info?.defaults || {}),
      ...base,
      model,
    } as SirenItem;
  }

  private t(key: string) {
    return tr(this.hass, key);
  }

  private set(changes: Partial<SirenItem>) {
    this.siren = { ...this.siren!, ...changes };
  }

  private model() {
    return (this.config.models || []).find(m => m.model == this.siren!.model);
  }

  private back() {
    closeSubpage(this, exportPath('sirens'));
  }

  private async save() {
    const siren = this.siren!;
    const usesEntity = this.model()?.uses_entity ?? true;
    if (usesEntity ? !siren.entity_id : !siren.device_id) {
      this.error = this.t(usesEntity ? 'editor.errors.no_entity' : 'editor.errors.no_device');
      return;
    }
    try {
      await saveSiren(this.hass, siren);
      this.back();
    } catch (e: any) {
      this.error = e?.message || String(e);
    }
  }

  private async remove_() {
    if (!this.item?.id) return;
    try {
      await removeSiren(this.hass, this.item.id);
      this.back();
    } catch (e: any) {
      this.error = e?.message || String(e);
    }
  }

  private async test(what: SirenTest) {
    if (!this.item?.id) return;
    try {
      // the settings shown are tried, not only those saved
      await saveSiren(this.hass, { ...this.siren!, id: this.item.id });
      const { result } = await testSiren(this.hass, this.item.id, what);
      this.message = this.t(`editor.test.results.${result}`) || result;
    } catch (e: any) {
      this.message = e?.message || String(e);
    }
  }

  /** The entities or devices the other sirens already use. */
  private usedBy(key: 'entity_id' | 'device_id'): string[] {
    return this.config.sirens
      .filter(s => s.id != this.item?.id)
      .map(s => s[key])
      .filter(Boolean);
  }

  private deviceOptions(): Option[] {
    const model = this.siren!.model;
    const used = this.usedBy('device_id');
    const devices: Option[] = (this.config.available || [])
      .filter(d => d.model == model && !used.includes(d.device_id))
      .map(d => ({ value: d.device_id, name: d.name, description: this.t(`models.${d.model}.name`) }));
    const current = this.siren!;
    if (current.device_id && !devices.find(d => d.value == current.device_id)) {
      devices.push({ value: current.device_id, name: current.name || current.device_id });
    }
    return devices;
  }

  private areaOptions(): Option[] {
    const options: Option[] = Object.values(this.areas).map(a => ({ value: a.area_id, name: a.name }));
    if (options.length > 1 && this.alarmoConfig?.master?.enabled) {
      options.unshift({ value: MASTER, name: this.alarmoConfig.master.name || this.t('editor.area.master') });
    }
    return options;
  }

  private numberRow(
    key: 'volume' | 'max_minutes' | 'test_volume' | 'logo_brightness' | 'green_flashes',
    min: number,
    max: number,
    empty?: string
  ) {
    const value = this.siren![key];
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${this.t(`editor.${key}.heading`)}</span>
        <span slot="description">${this.t(`editor.${key}.description`)}</span>
        <ha-input
          type="number"
          label=${this.t(`editor.${key}.heading`)}
          placeholder=${empty || ''}
          .value=${value === null || value === undefined ? '' : String(value)}
          @change=${(ev: Event) => {
        const raw = (ev.target as HTMLInputElement).value;
        if (raw === '' && empty !== undefined) this.set({ [key]: null });
        else this.set({ [key]: Math.max(min, Math.min(max, Math.round(Number(raw) || min))) });
      }}
        ></ha-input>
      </alarmo-settings-row>
    `;
  }

  /** the placeholder of the duration: the one of the page */
  private durationDefault() {
    const minutes = this.config.max_minutes || 0;
    return minutes
      ? this.t('editor.max_minutes.default').replace('{minutes}', String(minutes))
      : this.t('editor.max_minutes.no_limit');
  }

  /** "disarmed>armed_away" → "Désarmée → Armée absent" */
  private transitionName(transition: string) {
    const [from, to] = transition.split('>');
    const name = (state: string) => this.t(`editor.green_states.states.${state}`) || state;
    return `${name(from)} → ${name(to)}`;
  }

  /** A choice among fixed values, saved under key. */
  private selectRow(key: keyof SirenItem, items: Option[], fallback: string) {
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${this.t(`editor.${key}.heading`)}</span>
        <span slot="description">${this.t(`editor.${key}.description`)}</span>
        <alarmo-select
          .hass=${this.hass}
          .items=${items}
          .value=${String(this.siren![key] ?? fallback)}
          label=${this.t(`editor.${key}.heading`)}
          @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        if (ev.detail.value) this.set({ [key]: ev.detail.value });
      }}
        ></alarmo-select>
      </alarmo-settings-row>
    `;
  }

  private switchRow(key: 'strobe' | 'squawk_strobe') {
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${this.t(`editor.${key}.heading`)}</span>
        <span slot="description">${this.t(`editor.${key}.description`)}</span>
        <ha-switch
          ?checked=${this.siren![key] !== false}
          @change=${(ev: Event) => this.set({ [key]: (ev.target as HTMLInputElement).checked })}
        ></ha-switch>
      </alarmo-settings-row>
    `;
  }

  private levelItems() {
    return ZIGBEE_LEVELS.map(l => ({ value: l, name: this.t(`editor.levels.${l}`) }));
  }

  /** The alarm whose changes the siren shows (when there are several). */
  private areaRow(description: string) {
    const areas = this.areaOptions();
    if (areas.length < 2) return nothing;
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${this.t('editor.area.heading')}</span>
        <span slot="description">${this.t(description)}</span>
        <alarmo-select
          .hass=${this.hass}
          .items=${areas}
          .value=${this.siren!.area || MASTER}
          label=${this.t('editor.area.heading')}
          @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        const value = ev.detail.value;
        this.set({ area: !value || value == MASTER ? null : value });
      }}
        ></alarmo-select>
      </alarmo-settings-row>
    `;
  }

  /** The tones a siren entity offers: available_tones, a list or a dict. */
  private renderTone() {
    const siren = this.siren!;
    const state = siren.entity_id ? this.hass.states[siren.entity_id] : undefined;
    const tones = state?.attributes.available_tones;
    if (!state || !tones || !((state.attributes.supported_features || 0) & FEATURE_TONES)) return nothing;
    const entries: [string | number, string][] = Array.isArray(tones)
      ? tones.map((t: string) => [t, t])
      : Object.entries(tones).map(([k, v]) => [/^\d+$/.test(k) ? Number(k) : k, String(v)]);
    const own = '__own__';
    const items: Option[] = [
      { value: own, name: this.t('editor.tone.own') },
      ...entries.map(([key, name]) => ({ value: String(key), name })),
    ];
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${this.t('editor.tone.heading')}</span>
        <span slot="description">${this.t('editor.tone.description')}</span>
        <alarmo-select
          .hass=${this.hass}
          .items=${items}
          .value=${siren.tone === null || siren.tone === undefined ? own : String(siren.tone)}
          label=${this.t('editor.tone.heading')}
          @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        const value = ev.detail.value;
        const found = entries.find(([key]) => String(key) == value);
        this.set({ tone: found ? found[0] : null });
      }}
        ></alarmo-select>
      </alarmo-settings-row>
    `;
  }

  /** What the chosen Zigbee siren can do (undefined: no device chosen yet). */
  private caps(): ZigbeeCaps | undefined {
    const id = this.siren?.device_id;
    return id ? (this.config.available || []).find(d => d.device_id == id)?.caps : undefined;
  }

  /** The sound of a Zigbee siren switched on by a value: its choices, or a number. */
  private renderZigbeeSound(caps: ZigbeeCaps) {
    const sound = caps.sound;
    if (!sound) return nothing;
    const siren = this.siren!;
    const own = '__own__';
    if (sound.values) {
      const values = sound.values;
      return html`
        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('editor.tone.heading')}</span>
          <span slot="description">${this.t('editor.tone.description')}</span>
          <alarmo-select
            .hass=${this.hass}
            .items=${[{ value: own, name: this.t('editor.tone.own') }, ...values.map(v => ({ value: String(v), name: String(v) }))]}
            .value=${siren.tone === null || siren.tone === undefined ? own : String(siren.tone)}
            label=${this.t('editor.tone.heading')}
            @value-changed=${(ev: CustomEvent) => {
          ev.stopPropagation();
          const found = values.find(v => String(v) == ev.detail.value);
          this.set({ tone: found === undefined ? null : found });
        }}
          ></alarmo-select>
        </alarmo-settings-row>
      `;
    }
    const min = sound.min ?? 1;
    const max = sound.max ?? 100;
    return html`
      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${this.t('editor.tone.heading')}</span>
        <span slot="description">${this.t('editor.tone.description_number').replace('{min}', String(min)).replace('{max}', String(max))}</span>
        <ha-input
          type="number"
          label=${this.t('editor.tone.heading')}
          placeholder=${this.t('editor.tone.own')}
          .value=${siren.tone === null || siren.tone === undefined ? '' : String(siren.tone)}
          @change=${(ev: Event) => {
        const raw = (ev.target as HTMLInputElement).value;
        this.set({ tone: raw === '' ? null : Math.max(min, Math.min(max, Math.round(Number(raw) || min))) });
      }}
        ></ha-input>
      </alarmo-settings-row>
    `;
  }

  private renderZigbee() {
    const siren = this.siren!;
    const caps = this.caps();
    if (!caps?.kind) {
      return siren.device_id
        ? html`<ha-alert alert-type="warning">${this.t('editor.zigbee_unknown')}</ha-alert>`
        : nothing;
    }
    const common = html`
      ${this.numberRow('volume', 1, 100, this.t('editor.volume.default'))}
      ${this.numberRow('max_minutes', 0, 60, this.durationDefault())}
      ${this.numberRow('test_volume', 1, 100)}
    `;
    if (caps.kind == 'switch') {
      return html`${common} ${this.renderZigbeeSound(caps)}`;
    }
    return html`
      ${common}
      ${(caps.modes || []).length > 1
        ? this.selectRow(
            'warning_mode',
            (caps.modes || []).map(m => ({ value: m, name: this.t(`editor.warning_mode.modes.${m}`) })),
            caps.modes![0]
          )
        : nothing}
      ${caps.strobe ? this.switchRow('strobe') : nothing}
      ${caps.strobe && caps.strobe_level && siren.strobe !== false ? this.selectRow('strobe_level', this.levelItems(), 'high') : nothing}
      ${caps.squawk ? this.renderSquawk() : nothing}
    `;
  }

  private renderSquawk() {
    const siren = this.siren!;
    return html`

      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${this.t('editor.squawk_transitions.heading')}</span>
        <span slot="description">${this.t('editor.squawk_transitions.description')}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${GREEN_TRANSITIONS.map(tr => ({ value: tr, name: this.transitionName(tr) }))}
          .value=${siren.squawk_transitions || []}
          label=${this.t('editor.squawk_transitions.heading')}
          showSearch
          @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        this.set({ squawk_transitions: ev.detail.value as string[] });
      }}
        ></alarmo-selector>
      </alarmo-settings-row>
      ${(siren.squawk_transitions || []).length
        ? html`${this.selectRow('squawk_level', this.levelItems(), 'medium')} ${this.switchRow('squawk_strobe')}
          ${this.areaRow('editor.area.description_squawk')}`
        : nothing}
    `;
  }

  private renderRing() {
    const siren = this.siren!;
    return html`
      ${this.numberRow('volume', 1, 100, this.t('editor.volume.default'))}
      ${this.numberRow('max_minutes', 0, 60, this.durationDefault())}
      ${this.numberRow('test_volume', 1, 100)}

      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${this.t('editor.logo.heading')}</span>
        <span slot="description">${this.t('editor.logo.description')}</span>
        <alarmo-select
          .hass=${this.hass}
          .items=${(['off', 'night', 'on'] as const).map(m => ({ value: m, name: this.t(`editor.logo.modes.${m}`) }))}
          .value=${siren.logo || 'off'}
          label=${this.t('editor.logo.heading')}
          @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        if (ev.detail.value) this.set({ logo: ev.detail.value });
      }}
        ></alarmo-select>
      </alarmo-settings-row>
      ${(siren.logo || 'off') != 'off' ? this.numberRow('logo_brightness', 1, 100) : nothing}

      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${this.t('editor.green_transitions.heading')}</span>
        <span slot="description">${this.t('editor.green_transitions.description')}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${GREEN_TRANSITIONS.map(tr => ({ value: tr, name: this.transitionName(tr) }))}
          .value=${siren.green_transitions || []}
          label=${this.t('editor.green_transitions.heading')}
          showSearch
          @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        this.set({ green_transitions: ev.detail.value as string[] });
      }}
        ></alarmo-selector>
      </alarmo-settings-row>

      <alarmo-settings-row .narrow=${this.narrow}>
        <span slot="heading">${this.t('editor.green_states.heading')}</span>
        <span slot="description">${this.t('editor.green_states.description')}</span>
        <alarmo-selector
          .hass=${this.hass}
          .items=${GREEN_STATES.map(s => ({ value: s, name: this.t(`editor.green_states.states.${s}`) }))}
          .value=${siren.green_states || []}
          label=${this.t('editor.green_states.heading')}
          @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        this.set({ green_states: ev.detail.value as string[] });
      }}
        ></alarmo-selector>
      </alarmo-settings-row>
      ${(siren.green_states || []).length || (siren.green_transitions || []).length
        ? this.numberRow('green_flashes', 1, 20)
        : nothing}
      ${this.areaRow('editor.area.description')}
    `;
  }

  private renderTests() {
    const caps = this.siren?.model == 'zigbee_warning' ? this.caps() : undefined;
    const tests = (this.model()?.tests || ['siren']).filter(what => what != 'squawk' || caps?.squawk);
    return html`
      <ha-card header=${this.t('editor.test.heading')}>
        <div class="card-content">${this.item?.id
          ? this.t('editor.test.description') + (tests.includes('logo') ? this.t('editor.test.description_logo') : '')
          : this.t('editor.test.save_first')}</div>
        <div class="card-actions">
          ${tests.map(
          what => html`<ha-button ?disabled=${!this.item?.id} @click=${() => this.test(what)}>${this.t(`editor.test.${what}`)}</ha-button>`
        )}
          ${this.message ? html`<span class="message">${this.message}</span>` : nothing}
        </div>
      </ha-card>
    `;
  }

  render() {
    if (!this.siren) return html``;
    const siren = this.siren;
    const model = this.model();
    const usesEntity = model?.uses_entity ?? true;
    const models = this.config.models || [];
    return html`
      <div class="header">
        <ha-icon-button .path=${'M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z'} @click=${() => this.back()}></ha-icon-button>
        <h1>${this.item ? this.t('editor.edit') : this.t('list.add')}</h1>
      </div>
      <ha-card>
        ${this.error ? html`<ha-alert alert-type="error">${this.error}</ha-alert>` : nothing}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('editor.model.heading')}</span>
          <span slot="description">${this.t('editor.model.description')}</span>
          <alarmo-select
            .hass=${this.hass}
            .items=${models.map(m => ({ value: m.model, name: this.t(`models.${m.model}.name`) }))}
            .value=${siren.model}
            label=${this.t('editor.model.heading')}
            @value-changed=${(ev: CustomEvent) => {
        ev.stopPropagation();
        const value = ev.detail.value;
        if (!value || value == siren.model) return;
        this.siren = this.withModel(value, { id: siren.id, name: siren.name, enabled: siren.enabled });
      }}
          ></alarmo-select>
        </alarmo-settings-row>

        ${usesEntity
        ? html`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">${this.t('editor.entity.heading')}</span>
                <span slot="description">${this.t('editor.entity.description')}</span>
                <alarmo-select
                  .hass=${this.hass}
                  .items=${sirenOptions(this.hass, this.usedBy('entity_id'))}
                  .value=${siren.entity_id}
                  showSearch
                  label=${this.t('editor.entity.heading')}
                  @value-changed=${(ev: CustomEvent) => {
            ev.stopPropagation();
            // the name follows the entity chosen, unless typed by hand
            const entityName = (id: string) => (id && this.hass.states[id]?.attributes.friendly_name) || '';
            const untouched = !siren.name || siren.name == entityName(siren.entity_id);
            const entity_id = ev.detail.value || '';
            this.set({ entity_id, ...(untouched ? { name: entityName(entity_id) } : {}) });
          }}
                ></alarmo-select>
              </alarmo-settings-row>
            `
        : html`
              <alarmo-settings-row .narrow=${this.narrow}>
                <span slot="heading">${this.t('editor.device.heading')}</span>
                <span slot="description">${this.t(`models.${siren.model}.setup`) || this.t('editor.device.description')}</span>
                <alarmo-select
                  .hass=${this.hass}
                  .items=${this.deviceOptions()}
                  .value=${siren.device_id}
                  showSearch
                  label=${this.t('editor.device.heading')}
                  @value-changed=${(ev: CustomEvent) => {
            ev.stopPropagation();
            const device = (this.config.available || []).find(d => d.device_id == ev.detail.value);
            const previous = (this.config.available || []).find(d => d.device_id == siren.device_id);
            const untouched = !siren.name || siren.name == previous?.name;
            this.set({ device_id: ev.detail.value || '', ...(device && untouched ? { name: device.name } : {}) });
          }}
                ></alarmo-select>
              </alarmo-settings-row>
            `}

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('editor.name.heading')}</span>
          <span slot="description">${this.t('editor.name.description')}</span>
          <ha-input
            label=${this.t('editor.name.heading')}
            .value=${siren.name}
            @change=${(ev: Event) => this.set({ name: (ev.target as HTMLInputElement).value })}
          ></ha-input>
        </alarmo-settings-row>

        <alarmo-settings-row .narrow=${this.narrow}>
          <span slot="heading">${this.t('editor.enabled.heading')}</span>
          <span slot="description">${this.t('editor.enabled.description')}</span>
          <ha-switch
            ?checked=${siren.enabled}
            @change=${(ev: Event) => this.set({ enabled: (ev.target as HTMLInputElement).checked })}
          ></ha-switch>
        </alarmo-settings-row>

        ${usesEntity
        ? html`${this.numberRow('volume', 1, 100, this.t('editor.volume.default'))}
            ${this.numberRow('max_minutes', 0, 60, this.durationDefault())} ${this.renderTone()}`
        : siren.model == 'zigbee_warning'
          ? this.renderZigbee()
          : this.renderRing()}

        <div class="card-actions">
          <ha-button @click=${() => this.save()}>${this.hass.localize('ui.common.save')}</ha-button>
          ${this.item?.id
        ? html`<ha-button appearance="plain" variant="danger" @click=${() => this.remove_()}>${this.t('editor.remove')}</ha-button>`
        : nothing}
        </div>
      </ha-card>

      ${this.renderTests()}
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
