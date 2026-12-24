import { html } from 'lit';
import { HabibView } from './view';

/** Living-area lights, one volume control, upstairs temperature. No security, appliances or system items. */
export class HabibGuestView extends HabibView {
  protected view() {
    const { guest } = this.config;
    const players = this.config.media.filter((m) => guest.media.includes(m.entity));
    return html`<div class="column">
      ${this.rooms().filter((r) => !r.nursery && guest.rooms.includes(r.id)).map((r) => this.room({ ...r, extras: [] }))}
      ${this.card('Volume', this.media(players))}
      ${this.card('Temperature', html`<div class="stack">${guest.climate.map((c) => html`<habib-climate-capsule .hass=${this.hass} .runner=${this.runner} .entity=${c.entity} .name=${c.name} .limits=${c}></habib-climate-capsule>`)}</div>`)}
    </div>`;
  }
}
customElements.define('habib-guest-view', HabibGuestView);
