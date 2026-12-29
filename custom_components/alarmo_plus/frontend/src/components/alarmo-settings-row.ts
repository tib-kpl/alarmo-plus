import { LitElement, html, css, CSSResultGroup, TemplateResult } from 'lit';
import { property, customElement } from 'lit/decorators.js';

@customElement('alarmo-settings-row')
export class AlarmoSettingsRow extends LitElement {
  @property({ type: Boolean, reflect: true })
  public narrow!: boolean;

  @property({ type: Boolean, reflect: true })
  large?: boolean;

  @property({ type: Boolean, attribute: 'three-line' })
  public threeLine = false;

  @property({ type: Boolean })
  nested?: boolean;

  @property({ type: Boolean })
  dialog?: boolean;

  protected render(): TemplateResult {
    return html`
      <div class="info">
        <slot name="heading"></slot>
        <div class="secondary"><slot name="description"></slot></div>
      </div>
      <slot @slotchange=${this._slotChanged}></slot>
    `;
  }

  /** A row whose only control is a switch keeps it beside the text on phones too. */
  private _slotChanged(ev: Event) {
    const nodes = (ev.target as HTMLSlotElement).assignedElements();
    this.toggleAttribute('switch-only', nodes.length === 1 && nodes[0].tagName === 'HA-SWITCH');
  }

  static get styles(): CSSResultGroup {
    return css`
      /* A page can make the rows airier with these variables (defaults: unchanged). */
      :host {
        display: flex;
        flex-direction: row;
        padding: var(--alarmo-row-padding, 0px 16px);
        gap: var(--alarmo-row-gap, 0);
        border-top: var(--alarmo-row-divider, none);
        align-items: center;
        min-height: 72px;
      }
      :host([large]) {
        align-items: normal;
        flex-direction: column;
        border-top: 1px solid var(--divider-color);
        border-bottom: 1px solid var(--divider-color);
        padding: 16px 16px;
      }
      :host([narrow]) {
        align-items: normal;
        flex-direction: column;
        border-bottom: none;
        border-top: 1px solid var(--divider-color);
        padding: var(--alarmo-row-padding, 16px 16px);
        gap: var(--alarmo-row-gap-narrow, 0);
      }
      :host([narrow][switch-only]) {
        flex-direction: row;
        align-items: center;
        gap: 12px;
      }
      :host([nested]) {
        border: none;
        padding: 8px 16px 0px 16px;
        margin-top: -16px;
        min-height: 40px;
      }
      :host([nested]:not([narrow])) {
        padding: 16px 16px 0px 32px;
      }
      :host([first]) {
        border-top: none;
      }
      :host([last]) {
        border-bottom: none;
      }
      :host([dialog]) {
        border: none;
        padding: 12px 0px;
      }
      ::slotted(ha-switch) {
        padding: 16px 0;
        /* never squeezed: its track would overflow the card */
        flex: none;
      }
      .info {
        flex: var(--alarmo-row-info-flex, 1 0 60px);
        min-width: 0;
        margin-bottom: 4px;
      }
      :host([large]) .info,
      :host([narrow]) .info {
        flex: 1 0 40px;
      }
      :host([narrow][switch-only]) .info {
        flex: 1 1 auto;
      }
      :host([nested]) .info {
        flex: 1 0 26px;
      }
      :host([dialog]) .info {
        flex: 1 0 40px;
        padding-bottom: 8px;
      }
      .secondary {
        color: var(--secondary-text-color);
        margin-top: 4px;
        line-height: var(--alarmo-row-line-height, inherit);
      }
      ::slotted(:not([slot])) {
        max-width: var(--alarmo-row-control-max, none);
        min-width: 0;
      }
      /* stacked rows (phones, large rows): the control uses the whole width */
      :host([narrow]) ::slotted(:not([slot])),
      :host([large]) ::slotted(:not([slot])) {
        max-width: none;
      }
    `;
  }
}
