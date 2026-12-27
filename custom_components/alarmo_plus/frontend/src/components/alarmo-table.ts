import { mdiFilterVariant, mdiClose, mdiArrowUp, mdiArrowDown, mdiMagnify } from '@mdi/js';
import { LitElement, html, TemplateResult, css, PropertyValues } from 'lit';
import { property, customElement, state, query } from 'lit/decorators.js';

import { Dictionary, HomeAssistant } from '../types';
import { localize } from '../../localize/localize';

import './alarmo-chip-set';
import { omit, pick } from '../helpers';

export interface TableColumn {
  title?: string;
  width: string;
  hide?: boolean;
  text?: boolean;
  grow?: boolean;
  align?: 'center' | 'right';
  // the header can be clicked to sort the table on this column
  sortable?: boolean;
  // what is compared when sorting (default: the value of the column in the data)
  sortValue?: (data: any) => string | number | boolean | null | undefined;
  renderer?: (data: any) => string | TemplateResult;
}

export type TableData = Record<string, any> | { id: string | number; warning?: boolean };

interface TableFilterItem {
  name: string;
  items: { value: string; name: string; badge?: Function | number }[];
  value: string[];
  binary?: boolean;
}

export type TableFilterConfig = Record<string, TableFilterItem>;

type HaDropdown = { open: boolean };

@customElement('alarmo-table')
export class AlarmoTable extends LitElement {
  @property()
  hass!: HomeAssistant;

  @property()
  columns?: Dictionary<TableColumn>;

  @property()
  data?: TableData[];

  set filters(data: TableFilterConfig) {
    if (this.filterConfig) return;
    this.filterConfig = data;
  }

  @state()
  filterConfig?: TableFilterConfig;

  @state()
  filterSelection?: Record<string, { value: string[] }>;

  @property({ type: Boolean })
  selectable?: boolean;

  // identifies the table to remember how the user sorted it
  @property()
  sortId?: string;

  // data fields that the search box looks into (no search box without it)
  @property({ attribute: false })
  searchFields?: string[];

  @state()
  private _sort?: { column: string; dir: 'asc' | 'desc' };

  @state()
  private _search = '';

  @state()
  private _searchOpen = false;

  @query('ha-dropdown', true)
  private _menu?: HaDropdown;

  private _sortStorageKey() {
    return `alarmo_plus.sort.${this.sortId}`;
  }

  willUpdate(changedProps: PropertyValues) {
    if (changedProps.has('sortId') && this.sortId && !this._sort) {
      try {
        const saved = JSON.parse(window.localStorage.getItem(this._sortStorageKey()) || 'null');
        if (saved && saved.column && ['asc', 'desc'].includes(saved.dir)) this._sort = saved;
      } catch (_e) {
        // no storage available: the sorting is simply not remembered
      }
    }
  }

  private _toggleSort(column: string) {
    // first click ascending, second descending, third back to the original order
    if (this._sort?.column != column) this._sort = { column, dir: 'asc' };
    else if (this._sort.dir == 'asc') this._sort = { column, dir: 'desc' };
    else this._sort = undefined;
    if (this.sortId) {
      try {
        if (this._sort) window.localStorage.setItem(this._sortStorageKey(), JSON.stringify(this._sort));
        else window.localStorage.removeItem(this._sortStorageKey());
      } catch (_e) {
        // not remembered
      }
    }
  }

  private _compare(a: any, b: any): number {
    const normalise = (v: any) => (Array.isArray(v) ? v.join(', ') : typeof v == 'boolean' ? Number(v) : (v ?? ''));
    const x = normalise(a);
    const y = normalise(b);
    if (typeof x == 'number' && typeof y == 'number') return x - y;
    return String(x).toLowerCase().localeCompare(String(y).toLowerCase(), undefined, { numeric: true });
  }

  private _sortedData(rows: TableData[]): TableData[] {
    const sort = this._sort;
    const column = sort ? this.columns?.[sort.column] : undefined;
    if (!sort || !column || !column.sortable) return rows;
    const value = (row: TableData) => (column.sortValue ? column.sortValue(row) : row[sort.column]);
    const direction = sort.dir == 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => direction * this._compare(value(a), value(b)));
  }

  private _matchesSearch(row: TableData): boolean {
    const query = this._search.trim().toLowerCase();
    if (!query || !this.searchFields) return true;
    return this.searchFields.some(field => String(row[field] ?? '').toLowerCase().includes(query));
  }

  shouldUpdate(changedProps: PropertyValues) {
    if (changedProps.get('filters') && !this.filterConfig) {
      this.filterConfig = changedProps.get('filters') as TableFilterConfig;
    }
    return true;
  }

  render() {
    if (!this.columns || !this.data) return html``;

    const filteredData = this._sortedData(
      this.data.filter(e => this.filterTableData(e, this.filterConfig) && this._matchesSearch(e))
    );
    return html`
      ${this.renderFilterRow()}
      <div class="table">
        ${this.renderHeaderRow()}
        ${filteredData.length
        ? filteredData.map(e => this.renderDataRow(e))
        : html`
              <div class="table-row">
                <div class="table-cell text grow">
                  <slot></slot>
                </div>
              </div>
            `}
      </div>
    `;
  }

  renderHeaderRow() {
    if (!this.columns) return html``;
    return html`
      <div class="table-row header">
        ${Object.entries(this.columns).map(([key, e]) => {
    if (e.hide) return '';
    const active = this._sort?.column == key;
    return html`
            <div
              class="table-cell ${e.text ? 'text' : ''} ${e.grow ? 'grow' : ''} ${e.align ? e.align : ''} ${e.sortable
        ? 'sortable'
        : ''} ${active ? 'sorted' : ''}"
              style="${e.grow ? '' : `width: ${e.width}`}"
              @click=${e.sortable ? () => this._toggleSort(key) : undefined}
            >
              <span>${e.title || ''}</span>
              ${e.sortable
        ? html`
                    <ha-svg-icon
                      class="sort-icon ${active ? 'active' : ''}"
                      .path=${active && this._sort?.dir == 'desc' ? mdiArrowDown : mdiArrowUp}
                    ></ha-svg-icon>
                  `
        : ''}
            </div>
          `;
  })}
      </div>
    `;
  }

  renderDataRow(data: TableData) {
    if (!this.columns) return html``;
    return html`
      <div
        class="table-row ${this.selectable ? 'selectable' : ''} ${data.warning ? 'warning' : ''}"
        @click=${() => this.handleClick(String(data.id))}
      >
        ${Object.entries(this.columns).map(([col, e]) =>
      e.hide
        ? ''
        : html`
                <div
                  class="table-cell ${e.text ? 'text' : ''} ${e.grow ? 'grow' : ''} ${e.align ? e.align : ''}"
                  style="${e.grow ? '' : `width: ${e.width}`}"
                >
                  ${e.renderer ? e.renderer(data) : data[col]}
                </div>
              `
    )}
      </div>
    `;
  }

  filterTableData(data: TableData, filterConfig?: Record<string, { value: string[] }>) {
    if (!filterConfig) return true;
    return Object.keys(filterConfig).every(key => {
      if (!Object.keys(data).includes(key)) return true;
      const filterValue = filterConfig![key].value;
      if (!filterValue || !filterValue.length) return true;
      if (Array.isArray(data[key])) return data[key].some(e => filterValue.includes(e));
      return filterValue.includes(data[key]);
    });
  }

  private _getFilteredItems() {
    return this.data!.filter(e => !this.filterTableData(e, this.filterConfig)).length;
  }

  handleClick(id: string) {
    if (!this.selectable) return;
    const myEvent = new CustomEvent('row-click', { detail: { id: id } });
    this.dispatchEvent(myEvent);
  }

  private async _openSearch() {
    this._searchOpen = true;
    await this.updateComplete;
    (this.shadowRoot?.querySelector('ha-input.search') as HTMLElement | null)?.focus();
  }

  private _clearSearch() {
    this._search = '';
    this._searchOpen = false;
  }

  private renderSearch() {
    if (!this.searchFields) return '';
    if (!this._searchOpen && !this._search) {
      return html`
        <ha-icon-button
          class="search-button"
          .path=${mdiMagnify}
          label=${localize('components.table.search.label', this.hass.language)}
          @click=${this._openSearch}
        ></ha-icon-button>
      `;
    }
    return html`
      <ha-input
        class="search"
        .value=${this._search}
        placeholder=${localize('components.table.search.label', this.hass.language)}
        @input=${(ev: Event) => (this._search = (ev.target as HTMLInputElement).value)}
      ></ha-input>
      <ha-icon-button
        .path=${mdiClose}
        label=${localize('components.table.search.clear', this.hass.language)}
        @click=${this._clearSearch}
      ></ha-icon-button>
    `;
  }

  renderFilterRow() {
    if (!this.filterConfig && !this.searchFields) return html``;

    return html`
      <div class="table-filter">
        ${this.renderSearch()}
        ${this.filterConfig ? this.renderFilterControl() : ''}
      </div>
    `;
  }

  private renderFilterControl() {
    return html`
        <ha-dropdown
          @wa-show=${this._showFilterMenu}
          @wa-after-hide=${this._applyFilterSelection}
          placement="bottom-start"
        >
          <ha-icon-button
            slot="trigger"
            .path=${mdiFilterVariant}
            ?disabled=${!this.data?.length}
            label=${localize('components.table.filter.label', this.hass.language)}
          ></ha-icon-button>
          ${this.renderFilterMenu()}
        </ha-dropdown>

        ${this._getFilteredItems()
        ? html`
              <alarmo-chip
                .hass=${this.hass}
                removable
                active
                @icon-clicked=${this._clearFilters}
                style="--chip-color: var(--primary-color); --background-opacity: 0.12; --chip-border-radius: 8px; --chip-height: 40px; --chip-font-size: 1em; --icon-color: var(--dark-primary-color)"
              >
                ${localize(
          'components.table.filter.hidden_items',
          this.hass.language,
          'number',
          this._getFilteredItems()
        )}
              </alarmo-chip>
            `
        : ''}
    `;
  }

  private _showFilterMenu() {
    this.filterSelection = Object.entries(this.filterConfig!).reduce(
      (acc, [k, v]) => ({ ...acc, [k]: pick(v, ['value']) }),
      {}
    );
  }

  renderFilterMenu() {
    if (!this.filterConfig || !this.filterSelection) return html``;

    return html`
      <span class="header">
        ${localize('components.table.filter.label', this.hass.language)}
      </span>
      <ha-icon-button
        class="close"
        .path=${mdiClose}
        @click=${(ev: Event) => {
        let target = ((ev.target as HTMLElement).parentElement as HTMLElement).parentElement as HTMLElement;
        const triggerBtn = target.querySelector("ha-icon-button") as HTMLInputElement;
        triggerBtn.click();
      }}
      ></ha-icon-button>
      ${Object.keys(this.filterConfig).map(key => {
        if (this.filterConfig![key].binary) {
          return html`
            <div class="dropdown-item checkbox">
              <ha-checkbox
                @change=${(ev: Event) => this._updateFilterSelection(key, (ev.target as HTMLInputElement).checked)}
                ?checked=${this.filterSelection![key].value.length}
              ></ha-checkbox>
              <span class="name">
                ${this.filterConfig![key].name}
              </span>
            </div>
          `;
        }

        let items = this.filterConfig![key].items;
        items = items.map(e => {
          if (e.badge && typeof e.badge == 'function')
            return {
              ...e,
              badge: e.badge(this.data?.filter(a => this.filterTableData(a, omit(this.filterSelection!, key)))),
            };
          else return e;
        });
        const value = this.filterSelection![key].value;
        return html`
          <div class="dropdown-item">
            <span class="name">
              ${this.filterConfig![key].name}
            </span>
            <alarmo-chip-set
              toggleable
              .items=${items}
              @value-changed=${(ev: CustomEvent) => this._updateFilterSelection(key, ev.detail)}
              .value=${value}
            ></alarmo-chip-set>
          </div>
        `;
      })}
    `;
  }

  private _updateFilterSelection(key: string, value: string[] | boolean) {
    if (typeof value == 'boolean') {
      value = (value ? this.filterConfig![key].items[0].value : []) as string[];
      if (Object.keys(this.filterConfig!).length == 1) {
        this._menu!.open = false;
      }
    }
    this.filterSelection = { ...this.filterSelection!, [key]: { value: value } };
  }

  private _clearFilters() {
    Object.keys(this.filterConfig!).forEach(key => {
      this.filterConfig = {
        ...this.filterConfig!,
        [key]: { ...this.filterConfig![key], value: [] },
      };
    });
  }

  private _applyFilterSelection() {
    Object.keys(this.filterConfig!).forEach(key => {
      this.filterConfig = {
        ...this.filterConfig!,
        [key]: { ...this.filterConfig![key], ...this.filterSelection![key] },
      };
    });
  }

  static styles = css`
    :host {
      width: 100%;
    }
    div.table {
      display: inline-flex;
      flex-direction: column;
      box-sizing: border-box;
      width: 100%;
    }
    div.table .header {
      font-weight: bold;
    }
    div.table-row {
      display: flex;
      width: 100%;
      min-height: 52px;
      border-top: 1px solid var(--divider-color);
      flex-direction: row;
      position: relative;
    }
    div.table-cell {
      align-self: center;
      overflow: hidden;
      text-overflow: ellipsis;
      flex-shrink: 0;
      box-sizing: border-box;
    }
    div.table-cell.text {
      padding: 8px 16px;
    }
    div.table-cell.grow {
      flex-grow: 1;
      flex-shrink: 1;
    }

    div.table-cell > ha-switch {
      width: 68px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    div.table-cell.center {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    div.table-cell.right {
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }

    div.table-cell > ha-icon-button {
      color: var(--secondary-text-color);
    }
    div.table-cell > ha-checkbox {
      display: flex;
      align-items: center;
    }
    div.table-cell > * {
      transition: color 0.2s ease-in-out;
    }
    div.table .header div.table-cell span {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      min-width: 0;
    }
    div.table-row.selectable {
      cursor: pointer;
    }
    div.table .header div.table-cell.sortable {
      display: flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      user-select: none;
    }
    div.table .header div.table-cell.sortable.center {
      justify-content: center;
    }
    div.table .header div.table-cell.sortable:hover {
      color: var(--primary-text-color);
    }
    .sort-icon {
      flex: none;
      width: 24px;
      height: 24px;
      padding: 0;
      opacity: 0.25;
    }
    .sort-icon.active {
      opacity: 1;
      color: var(--primary-color);
    }
    div.table .header div.table-cell {
      color: var(--secondary-text-color);
    }
    div.table .header div.table-cell.sorted {
      color: var(--primary-text-color);
    }
    ha-input.search {
      flex: 1;
      max-width: 320px;
      margin: 0 4px;
    }
    .table-row::before {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      opacity: 0.12;
      pointer-events: none;
      content: '';
      border-radius: 4px;
    }
    div.table-row.selectable:hover::before {
      background-color: rgba(var(--rgb-primary-text-color), 0.5);
    }
    div.table-row.warning::before {
      background-color: var(--error-color);
      opacity: 0.06;
    }
    div.table-row.warning:hover::before {
      background-color: var(--error-color);
      opacity: 0.12;
    }
    div.table-row.warning span {
      color: var(--error-color);
    }

    ha-icon, ha-svg-icon {
      color: var(--state-icon-color);
      padding: 8px;
    }

    .secondary {
      color: var(--secondary-text-color);
      display: flex;
      padding-top: 4px;
    }

    a,
    a:visited {
      color: var(--primary-color);
    }

    span.disabled {
      color: var(--secondary-text-color);
    }
    span.secondary.disabled {
      color: var(--disabled-text-color);
    }
    ha-icon.disabled, ha-svg-icon.disabled {
      color: var(--state-unavailable-color);
    }

    div.table-filter {
      display: flex;
      width: 100%;
      min-height: 52px;
      border-top: 1px solid var(--divider-color);
      box-sizing: border-box;
      padding: 2px 8px;
      flex: 1;
      position: relative;
      flex-direction: row;
      align-items: center;
    }
    ha-dropdown .header {
      display: flex;
      padding: 8px 16px;
      font-weight: bold;
    }
    ha-dropdown ha-icon-button.close {
      position: absolute;
      top: 8px;
      right: 8px;
    }
    div.dropdown-item {
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      padding: 8px 16px;
      width: 100%;
      min-height: 52px;
      box-sizing: border-box;
    }
    div.dropdown-item .name {
      display: inline-flex;
    }
    div.dropdown-item alarmo-chips {
      display: flex;
      flex-direction: row;
    }
    div.dropdown-item.checkbox {
      flex-direction: row;
      align-items: center;
    }
  `;
}
