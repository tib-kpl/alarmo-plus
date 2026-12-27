import { css, html, LitElement, PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('alarmo-collapsible-group')
class AlarmoCollabsibleGroup extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
      }
    `;
  }

  render() {
    return html`
      <slot></slot>
    `;
  }

  constructor() {
    super();
    this.addEventListener('clickHeader', this.manageSpoilers);
  }

  manageSpoilers(ev: Event) {
    const el = ev.target as HTMLElement;
    if (el.getAttribute('active')) el.removeAttribute('active');
    else el.setAttribute('active', 'true');

    let active = this.querySelectorAll('alarmo-collapsible-header[active]');

    active.forEach(function (i) {
      if (i !== el) i.removeAttribute('active');
    });
  }
}

@customElement('alarmo-collapsible-item')
class AcItem extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
      }
    `;
  }

  render() {
    return html`
      <slot></slot>
    `;
  }
}

@customElement('alarmo-collapsible-header')
class AlarmoCollabsibleHeader extends LitElement {
  @property({ type: CustomEvent })
  clickHeader = new CustomEvent('clickHeader', {
    detail: { message: 'clickHeader happened.' },
    bubbles: true,
    composed: true,
  });

  @property({
    type: Boolean,
    attribute: true,
    reflect: true,
  })
  active = false;

  constructor() {
    super();
    this.addEventListener('click', this.handleClick);
  }

  handleClick() {
    this.dispatchEvent(this.clickHeader);
  }

  render() {
    return html`
      <div class="row">
        <div class="icon"><slot name="icon"></slot></div>
        <div class="text">
          <div class="title"><slot name="title"></slot></div>
          <div class="description"><slot name="description"></slot></div>
        </div>
        <ha-icon icon="hass:chevron-down" class="chevron"></ha-icon>
      </div>
    `;
  }

  static get styles() {
    return css`
      :host {
        display: block;
        cursor: pointer;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 16px;
        min-height: 64px;
        box-sizing: border-box;
        padding: 8px 16px;
        transition: background-color 15ms linear;
      }
      .row:hover {
        background-color: rgba(127, 127, 127, 0.08);
      }
      :host([active]) .row {
        background-color: rgba(127, 127, 127, 0.16);
      }
      .icon {
        display: flex;
        flex: none;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background-color: rgba(127, 127, 127, 0.12);
      }
      ::slotted(ha-icon),
      ::slotted(ha-svg-icon) {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
      }
      .text {
        flex: 1;
        min-width: 0;
      }
      .title {
        font-size: 15px;
        color: var(--primary-text-color);
      }
      .description {
        font-size: 14px;
        color: var(--secondary-text-color);
      }
      .chevron {
        flex: none;
        display: block;
        transition: 0.4s;
        color: var(--secondary-text-color);
      }
      :host([active]) .chevron {
        transform: rotate(180deg);
      }
    `;
  }

  attributeChangedCallback(name, oldval, newval) {
    if (this.hasAttribute('active') && this.nextElementSibling) {
      (this.nextElementSibling as HTMLElement).style.maxHeight = this.nextElementSibling.scrollHeight + 'px';
    } else if (this.nextElementSibling) {
      (this.nextElementSibling as HTMLElement).style.maxHeight = '0px';
    }
    super.attributeChangedCallback(name, oldval, newval);
  }
}

@customElement('alarmo-collapsible-body')
class AlarmoCollabsibleBody extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
        background-color: var(--card-background-color);
        max-height: 0px;
        overflow: hidden;
        transition: max-height 0.2s ease-out;
      }
      .wrapper {
      }
    `;
  }

  render() {
    return html`
      <div class="wrapper">
        <slot>Default details</slot>
      </div>
    `;
  }
}
