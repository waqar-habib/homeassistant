import { css, html, nothing } from 'lit';
import { applianceView } from '../core/appliance';
import { HabibView } from './view';

/**
 * Redmi Pad 2, landscape, low-power tier (set by the shell). Three columns that scroll on their own.
 * Doors and climate are status only. No Nursery.
 */
export class HabibKioskView extends HabibView {
  static override styles = [
    ...HabibView.styles,
    css`
      :host { height: 100%; }
      .kiosk { display: grid; gap: var(--lg-gap); height: calc(100vh - var(--header-height, 56px) - 2 * var(--lg-pad)); grid-template-rows: auto minmax(0, 1fr); }
      .top { display: flex; gap: var(--lg-gap); align-items: center; justify-content: space-between; flex-wrap: wrap; }
      .columns { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--lg-gap); min-height: 0; }
      .col { display: grid; gap: var(--lg-gap); align-content: start; overflow-y: auto; overscroll-behavior: contain; min-height: 0; --habib-list-height: none; }
      .rotate { display: none; }
      @media (orientation: portrait) {
        .rotate { display: block; }
        .kiosk { height: auto; }
        .columns { grid-template-columns: 1fr; }
        .col { overflow: visible; }
      }
    `,
  ];

  private home() {
    const c = this.config;
    const prayer = c.prayer ? this.hass!.states[c.prayer] : undefined;
    const at = prayer?.attributes.starts_at ? new Date(prayer.attributes.starts_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
    const busy = c.appliances.filter((a) => ['active', 'done'].includes(applianceView(a, this.hass!.states).phase));
    return html`<div class="kiosk">
      <habib-glass-surface level="2">
        <div class="top">
          ${c.weather ? html`<habib-weather .hass=${this.hass} .entity=${c.weather}></habib-weather>` : nothing}
          ${prayer ? html`<span data-entity=${prayer.entity_id}><span class="sub">Next prayer</span> ${prayer.state} ${at}</span>` : nothing}
          <habib-status-pill .hass=${this.hass} .roles=${c.kiosk_status}></habib-status-pill>
        </div>
      </habib-glass-surface>
      <div class="columns">
        <div class="col">
          ${this.card('Scenes', this.scenes())}
          ${this.card('Lights', html`<div class="stack">${this.rooms().filter((r) => !r.nursery).map((r) => this.room(r, { compact: true }))}</div>`)}
        </div>
        <div class="col">
          <habib-glass-surface>${this.list('agenda')}</habib-glass-surface>
          ${this.card('Doors', this.security(true))}
          ${this.card('Climate', this.climate(true))}
          ${busy.length ? this.card('Appliances', this.appliances(busy)) : nothing}
        </div>
        <div class="col"><habib-glass-surface>${this.list('grocery')}</habib-glass-surface></div>
      </div>
    </div>`;
  }

  private browse() {
    history.pushState(null, '', '/media-browser/browser');
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
  }

  private body() {
    switch (this.tab) {
      case 'cameras':
        return this.card('Cameras', this.cameras());
      case 'media':
        return html`<div class="column">
          ${this.card('Media', this.media())}
          <button data-action="browse-media" @click=${this.browse}>Browse media</button>
        </div>`;
      default:
        return this.home();
    }
  }

  protected view() {
    const bell = this.config.doorbell;
    return html`
      <div class="rotate" data-role="rotate">Turn the tablet to landscape.</div>
      ${this.body()}
      ${bell ? html`<habib-doorbell-popup .hass=${this.hass} .event=${bell.event} .camera=${bell.camera}></habib-doorbell-popup>` : nothing}
    `;
  }
}
customElements.define('habib-kiosk-view', HabibKioskView);
