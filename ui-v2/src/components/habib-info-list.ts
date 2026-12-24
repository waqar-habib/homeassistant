import { css, html } from 'lit';
import type { Named } from '../config/schema';
import { humanize } from '../core/hold';
import type { HassEntity } from '../types';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

function reading(state: HassEntity | undefined): string {
  if (!state || state.state === 'unavailable') return 'Offline';
  if (state.state === 'unknown') return 'No reading';
  const [domain] = state.entity_id.split('.');
  if (domain === 'binary_sensor') {
    const [on, off] = state.entity_id.includes('door') ? ['Open', 'Closed'] : state.entity_id.includes('connectivity') || state.entity_id.includes('networkpi') ? ['Yes', 'No'] : ['On', 'Off'];
    return state.state === 'on' ? on : off;
  }
  const unit = state.attributes.unit_of_measurement;
  return unit ? `${state.state} ${unit}` : humanize(state.state);
}

/** Read-only name and value rows. */
export class HabibInfoList extends HabibElement {
  static override properties = { ...HabibElement.properties, items: { attribute: false } };
  static override styles = [shared, css`li { display: flex; justify-content: space-between; gap: 12px; }`];
  declare items: Named[];

  protected override watched() {
    return this.items.map((i) => i.entity);
  }
  protected view() {
    return html`<ul>
      ${this.items.map((i) => html`<li data-entity=${i.entity}>
        <span class="sub">${i.name ?? this.hass!.states[i.entity]?.attributes.friendly_name ?? i.entity}</span>
        <span>${reading(this.hass!.states[i.entity])}</span>
      </li>`)}
    </ul>`;
  }
}
customElements.define('habib-info-list', HabibInfoList);
