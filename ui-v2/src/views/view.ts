import { css, html } from 'lit';
import type { AppConfig, RoomConfig } from '../config/schema';
import { HabibElement } from '../components/base';
import { shared } from '../styles/shared';
import '../components';

/** Views are containers: they always re-render and let each slot decide whether anything changed. */
export abstract class HabibView extends HabibElement {
  static override properties = { ...HabibElement.properties, config: { attribute: false }, tab: {} };
  static override styles = [
    shared,
    css`
      .grid { display: grid; gap: var(--lg-gap); grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); align-items: start; }
      .stack { display: grid; gap: var(--lg-gap); align-content: start; }
      .column { display: grid; gap: var(--lg-gap); max-width: 640px; margin: 0 auto; }
      .wide { grid-column: 1 / -1; }
      /* A grid with explicit stacks. CSS multi-column layout does not paint reliably with blurred cards in WebKit. */
      .home { display: grid; gap: var(--lg-gap); grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); align-items: start; }
      .quick { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: stretch; }
      h2 { margin: 0 0 10px; font-size: 1rem; }
    `,
  ];
  declare config: AppConfig;
  declare tab: string;

  protected override shouldUpdate(): boolean {
    return true;
  }

  protected card(title: string, body: unknown, wide = false) {
    return html`<habib-glass-surface class=${wide ? 'wide' : ''}><h2>${title}</h2>${body}</habib-glass-surface>`;
  }
  /** Ordinary rooms first, the isolated room last. */
  protected rooms(): RoomConfig[] {
    return [...this.config.rooms].sort((a, b) => Number(Boolean(a.nursery)) - Number(Boolean(b.nursery)));
  }
  protected room(room: RoomConfig, o: { compact?: boolean; details?: boolean } = {}) {
    return html`<habib-room-module .hass=${this.hass} .runner=${this.runner} .room=${room} .compact=${o.compact} .details=${o.details}></habib-room-module>`;
  }
  protected scenes() {
    return html`<habib-scene-chips .hass=${this.hass} .runner=${this.runner} .scenes=${this.config.scenes}></habib-scene-chips>`;
  }
  protected aggregates() {
    return html`<div class="stack">
      ${this.config.aggregates.map((a) => html`<habib-light-tile .hass=${this.hass} .runner=${this.runner} .entity=${a.entity} .name=${a.name}></habib-light-tile>`)}
    </div>`;
  }
  protected climate(readonly = false) {
    return html`<div class="stack">
      ${this.config.climate.map((c) => html`<habib-climate-capsule .hass=${this.hass} .runner=${this.runner} .entity=${c.entity} .name=${c.name} .holdEntity=${c.hold} .readonly=${readonly}></habib-climate-capsule>`)}
    </div>`;
  }
  protected security(readonly = false) {
    return html`<div class="stack">
      ${this.config.security.map((s) => html`<habib-security-tile .hass=${this.hass} .runner=${this.runner} .item=${s} .readonly=${readonly}></habib-security-tile>`)}
    </div>`;
  }
  protected cameras() {
    return html`<div class="grid">${this.config.cameras.map((c) => html`<habib-camera-card .hass=${this.hass} .camera=${c}></habib-camera-card>`)}</div>`;
  }
  protected appliances(list = this.config.appliances) {
    return html`<div class="stack">${list.map((a) => html`<habib-appliance-card .hass=${this.hass} .config=${a}></habib-appliance-card>`)}</div>`;
  }
  protected list(kind: 'grocery' | 'agenda') {
    return html`<habib-list-card .hass=${this.hass} .runner=${this.runner} .kind=${kind} .todo=${this.config.grocery} .calendars=${this.config.calendars}></habib-list-card>`;
  }
  protected media(players = this.config.media) {
    return html`<habib-media-strip .hass=${this.hass} .runner=${this.runner} .players=${players}></habib-media-strip>`;
  }
}
