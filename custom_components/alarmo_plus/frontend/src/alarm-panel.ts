import { LitElement, html, CSSResultGroup, css } from 'lit';
import { property, customElement } from 'lit/decorators.js';
import { loadHaForm } from './load-ha-elements';

import './views/general/view-general.ts';
import './views/general/home-card.ts';
import './views/sensors/view-sensors.ts';
import './views/codes/view-codes.ts';
import './views/actions/view-actions.ts';
import './views/actions/view-notifications.ts';
import './views/presence/view-presence.ts';
import './views/health/view-health.ts';
import './views/indicators/view-indicators.ts';
import './views/sirens/view-sirens.ts';

import { commonStyle } from './styles';
import { VERSION } from './const';
import { fetchUsers } from './data/websockets';
import { AlarmoUser, Dictionary, HomeAssistant } from './types';
import { localize } from '../localize/localize';
import { exportPath, getPath, Path } from './common/navigation';
import { navigate } from './helpers';
import {
  mdiAlarmLight,
  mdiBellRing,
  mdiCog,
  mdiDialpad,
  mdiFlash,
  mdiHeartPulse,
  mdiHomeAccount,
  mdiLightbulbOn,
  mdiMotionSensor,
  mdiShieldHome,
} from '@mdi/js';

enum EMenuItems {
  // home; setting up; what happens (most essential first); extra; watching
  Home = 'home',
  General = 'general',
  Sensors = 'sensors',
  Codes = 'codes',
  Sirens = 'sirens',
  Indicators = 'indicators',
  Notifications = 'notifications',
  Actions = 'actions',
  Presence = 'presence',
  Health = 'health'
}

const MENU_ICONS: Record<EMenuItems, string> = {
  [EMenuItems.Home]: mdiShieldHome,
  [EMenuItems.General]: mdiCog,
  [EMenuItems.Sensors]: mdiMotionSensor,
  [EMenuItems.Codes]: mdiDialpad,
  [EMenuItems.Actions]: mdiFlash,
  [EMenuItems.Notifications]: mdiBellRing,
  [EMenuItems.Health]: mdiHeartPulse,
  [EMenuItems.Indicators]: mdiLightbulbOn,
  [EMenuItems.Sirens]: mdiAlarmLight,
  [EMenuItems.Presence]: mdiHomeAccount,
};

@customElement('alarmo-plus-panel')
export class MyAlarmPanel extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @property({ type: Boolean, reflect: true }) public narrow!: boolean;

  @property({ attribute: false }) userConfig?: Dictionary<AlarmoUser>;

  async firstUpdated() {
    window.addEventListener('location-changed', () => {
      if (!window.location.pathname.includes('alarmo_plus')) return;
      this.requestUpdate();
    });
    // the back and forward buttons of the browser
    window.addEventListener('popstate', () => {
      if (!window.location.pathname.includes('alarmo_plus')) return;
      this.requestUpdate();
    });

    await loadHaForm();
    this.userConfig = await fetchUsers(this.hass);
    this.requestUpdate();
  }

  render() {
    if (!customElements.get('ha-panel-config') || !this.userConfig)
      return html`
        loading...
      `;

    const path = getPath();

    return html`
      <div class="header">
        <div class="toolbar">
          <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
          <div class="main-title">
            ${localize('title', this.hass.language)}
          </div>
          <div class="version">
            v${VERSION}
          </div>
        </div>

        ${this.narrow
        ? html`
              <ha-tab-group @wa-tab-show=${this.handlePageSelected}>
                ${Object.values(EMenuItems).map(e => html`
                  <ha-tab-group-tab slot="nav" panel="${e}" .active=${path.page === e}>
                    <ha-svg-icon class="tab-icon" .path=${MENU_ICONS[e]}></ha-svg-icon>
                    ${localize(`panels.${e}.title`, this.hass.language)}
                    ${this.badge(e)}
                  </ha-tab-group-tab>
                `)}
              </ha-tab-group>
            `
        : ''}
      </div>
      <div class="layout">
        ${this.narrow
        ? ''
        : html`
              <nav class="sidenav" aria-label="${localize('title', this.hass.language)}">
                ${Object.values(EMenuItems).map(e => html`
                  <a
                    href="${exportPath(e)}"
                    class="nav-item ${path.page === e ? 'active' : ''}"
                    aria-current=${path.page === e ? 'page' : 'false'}
                    @click=${(ev: MouseEvent) => this.handleNavClick(ev, e)}
                  >
                    <ha-svg-icon .path=${MENU_ICONS[e]}></ha-svg-icon>
                    <span>${localize(`panels.${e}.title`, this.hass.language)}</span>
                    ${this.badge(e)}
                  </a>
                `)}
              </nav>
            `}
        <div class="view">
          ${this.getView(path)}
        </div>
      </div>
    `;
  }

  // number of sensors that need attention, shown beside the health page
  badge(page: string) {
    if (page != EMenuItems.Health) return '';
    const count = Number(this.hass.states['binary_sensor.alarmo_plus_sensor_problems']?.attributes?.count || 0);
    return count ? html`<span class="badge" title="${count}">${count}</span>` : '';
  }

  getView(path: Path) {
    const page = path.page;

    switch (page) {
      case 'home':
        return html`
          <alarm-home-card .hass=${this.hass}></alarm-home-card>
        `;
      case 'general':
        return html`
          <alarm-view-general .hass=${this.hass} .narrow=${this.narrow} .path=${path}></alarm-view-general>
        `;
      case 'sensors':
        return html`
          <alarm-view-sensors .hass=${this.hass} .narrow=${this.narrow} .path=${path}></alarm-view-sensors>
        `;
      case 'codes':
        return html`
          <alarm-view-codes .hass=${this.hass} .narrow=${this.narrow} .path=${path}></alarm-view-codes>
        `;
      case 'actions':
        return html`
          <alarm-view-actions .hass=${this.hass} .narrow=${this.narrow} .path=${path}></alarm-view-actions>
        `;
      case 'indicators':
        return html`
          <alarm-view-indicators .hass=${this.hass} .narrow=${this.narrow} .path=${path}></alarm-view-indicators>
        `;
      case 'sirens':
        return html`
          <alarm-view-sirens .hass=${this.hass} .narrow=${this.narrow} .path=${path}></alarm-view-sirens>
        `;
      case 'notifications':
        return html`
          <alarm-view-notifications .hass=${this.hass} .narrow=${this.narrow} .path=${path}></alarm-view-notifications>
        `;
      case 'health':
        return html`
          <alarm-view-health .hass=${this.hass} .narrow=${this.narrow} .path=${path}></alarm-view-health>
        `;
      case 'presence':
        return html`
          <alarm-view-presence .hass=${this.hass} .narrow=${this.narrow} .path=${path}></alarm-view-presence>
        `;
      default:
        return html`
          <ha-card header="Page not found">
            <div class="card-content">
              The page you are trying to reach cannot be found. Please select a page from the menu above to continue.
            </div>
          </ha-card>
        `;
    }
  }

  handlePageSelected(ev: CustomEvent) {
    this.selectPage(ev.detail.name);
  }

  handleNavClick(ev: MouseEvent, page: string) {
    // let ctrl/cmd/middle click open the page in a new tab
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    this.selectPage(page);
  }

  selectPage(newPage: string) {
    if (newPage !== getPath().page) {
      navigate(this, exportPath(newPage));
      this.requestUpdate();
    }
    this.shadowRoot?.querySelector('.view')?.scrollTo(0, 0);
    scrollTo(0, 0);
  }

  static get styles(): CSSResultGroup {
    return css`
      ${commonStyle} :host {
        color: var(--primary-text-color);
        --paper-card-header-color: var(--primary-text-color);
      }
      .header {
        background-color: var(--app-header-background-color);
        color: var(--app-header-text-color, white);
        border-bottom: var(--app-header-border-bottom, none);
      }
      .toolbar {
        height: var(--header-height);
        display: flex;
        align-items: center;
        font-size: 20px;
        padding: 0 16px;
        font-weight: 400;
        box-sizing: border-box;
      }
      .main-title {
        margin: 0 0 0 24px;
        line-height: 20px;
        flex-grow: 1;
      }
      ha-tab-group {
        margin-left: max(env(safe-area-inset-left), 24px);
        margin-right: max(env(safe-area-inset-right), 24px);
        --ha-tab-active-text-color: var(--app-header-text-color, white);
        --ha-tab-indicator-color: var(--app-header-text-color, white);
        --ha-tab-track-color: transparent;
      }
      /* the same icons as the side menu, beside each tab's name */
      .tab-icon {
        --mdc-icon-size: 18px;
        width: 18px;
        height: 18px;
        margin-inline-end: 6px;
        vertical-align: -3px;
      }
      /* menu on the left (wide screens), the page scrolls on its own beside it */
      .layout {
        display: flex;
        height: calc(100vh - var(--header-height));
        height: calc(100dvh - var(--header-height));
      }
      :host([narrow]) .layout {
        height: calc(100vh - 112px);
        height: calc(100dvh - 112px);
      }
      .sidenav {
        flex: none;
        width: 176px;
        box-sizing: border-box;
        overflow-y: auto;
        padding: 8px 6px max(8px, env(safe-area-inset-bottom));
        padding-left: max(6px, env(safe-area-inset-left));
        display: flex;
        flex-direction: column;
        gap: 2px;
        /* on the page background, not white like the Home Assistant sidebar next
           to it: it reads as the menu of this page, not as a second sidebar */
        background: var(--primary-background-color);
        border-right: 1px solid var(--divider-color);
      }
      /* :visited as well, or the shared style of the links would colour the pages
         already opened in blue and leave the others white */
      .nav-item,
      .nav-item:visited {
        position: relative;
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 40px;
        padding: 2px 10px;
        border-radius: 8px;
        color: var(--sidebar-text-color, var(--primary-text-color));
        text-decoration: none;
        font-size: 14px;
        font-weight: 500;
        line-height: 1.2;
        transition: background-color 0.15s ease;
      }
      .badge {
        margin-inline-start: auto;
        min-width: 18px;
        padding: 0 5px;
        border-radius: 9px;
        box-sizing: border-box;
        background: var(--error-color, #d93025);
        color: #fff;
        font-size: 11px;
        font-weight: 600;
        line-height: 18px;
        text-align: center;
      }
      ha-tab-group-tab .badge {
        margin-inline-start: 6px;
      }
      .nav-item ha-svg-icon {
        flex: none;
        color: var(--sidebar-icon-color, var(--secondary-text-color));
      }
      .nav-item:hover {
        background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06);
      }
      .nav-item:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: -2px;
      }
      .nav-item.active,
      .nav-item.active:visited {
        color: var(--sidebar-selected-text-color, var(--primary-color));
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
      }
      .nav-item.active ha-svg-icon {
        color: var(--sidebar-selected-icon-color, var(--primary-color));
      }
      /* every page, lists as well as editors, uses the whole available width */
      .view {
        flex: 1 1 auto;
        min-width: 0;
        height: 100%;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 0 8px;
        box-sizing: border-box;
      }
      .view > * {
        width: 100%;
        max-width: none;
      }
      /* the same airy rows for the settings of every page */
      .view {
        --alarmo-row-padding: 16px 16px;
        --alarmo-row-gap: 32px;
        --alarmo-row-gap-narrow: 12px;
        --alarmo-row-divider: 1px solid var(--divider-color);
        --alarmo-row-info-flex: 1 1 50%;
        --alarmo-row-line-height: 1.45;
        --alarmo-row-control-max: 46%;
      }
      .view > *:last-child {
        margin-bottom: 20px;
      }
      .version {
        font-size: 14px;
        color: var(--primary-text-color);
      }
    `;
  }
}
