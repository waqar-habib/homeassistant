import { css, html, nothing } from 'lit';
import type { RoomConfig } from '../config/schema';
import { shared } from '../styles/shared';
import { HabibElement } from './base';
import './habib-glass-surface';
import './habib-light-tile';
import './habib-toggle-row';

/** One room: the group control, then its lamps. `compact` shows the group only. */
export class HabibRoomModule extends HabibElement {
  static override properties = { ...HabibElement.properties, room: { attribute: false }, compact: { type: Boolean }, details: { type: Boolean } };
  static override styles = [
    shared,
    css`
      .body { display: grid; gap: 8px; }
      .lamps { display: grid; gap: 8px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 190px), 1fr)); align-items: start; }
    `,
  ];
  declare room: RoomConfig;
  declare compact?: boolean;
  declare details?: boolean;

  protected override shouldUpdate(): boolean {
    return true; // a container: its children decide for themselves
  }
  protected view() {
    const { room } = this;
    // Summary: one tap target per room, no card, no drawer.
    if (this.compact) {
      return html`<div data-room=${room.id}>
        <habib-light-tile .hass=${this.hass} .runner=${this.runner} .entity=${room.group} .name=${room.name} .simple=${true}></habib-light-tile>
      </div>`;
    }
    const many = room.lights.length > 1;
    const tile = (entity: string, name?: string) =>
      html`<habib-light-tile .hass=${this.hass} .runner=${this.runner} .entity=${entity} .name=${name} .details=${this.details}></habib-light-tile>`;
    return html`<habib-glass-surface data-room=${room.id}>
      <div class="body">
        <h3>${room.name}${room.nursery ? html`<span class="badge">Two taps</span>` : nothing}</h3>
        ${many ? tile(room.group, `All ${room.name}`) : nothing}
        <div class="lamps">${room.lights.map((l) => tile(l.entity, l.name))}</div>
        ${room.extras?.map((x) => html`<habib-toggle-row .hass=${this.hass} .runner=${this.runner} .entity=${x.entity} .name=${x.name}></habib-toggle-row>`)}
      </div>
    </habib-glass-surface>`;
  }
}
customElements.define('habib-room-module', HabibRoomModule);
