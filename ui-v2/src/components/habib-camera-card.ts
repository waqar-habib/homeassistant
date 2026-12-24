import { css, html } from 'lit';
import type { Named } from '../config/schema';
import { icon } from '../core/icons';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

/** A still picture. A tap opens Home Assistant's own live view. No refresh timer. */
export class HabibCameraCard extends HabibElement {
  static override properties = { ...HabibElement.properties, camera: { attribute: false } };
  static override styles = [
    shared,
    css`
      img, .blank { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 12px; display: grid; place-items: center; background: var(--lg-surface-tile); }
      button.plain { width: 100%; display: grid; gap: 6px; grid-template-columns: minmax(0, 1fr); justify-content: stretch; }
    `,
  ];
  declare camera: Named;

  protected override watched() {
    return [this.camera.entity];
  }
  protected view() {
    const state = this.hass!.states[this.camera.entity];
    const offline = !state || state.state === 'unavailable';
    const name = this.camera.name ?? state?.attributes.friendly_name ?? this.camera.entity;
    const picture = state?.attributes.entity_picture as string | undefined;
    return html`<div class="tile ${offline ? 'offline' : ''}" data-entity=${this.camera.entity}>
      <button class="plain" aria-label="Open ${name} camera" ?disabled=${offline} @click=${() => this.moreInfo(this.camera.entity)}>
        ${picture && !offline ? html`<img src=${picture} alt="${name} camera" />` : html`<span class="blank">${icon('camera')}</span>`}
        <span class="name">${name}${offline ? ' · Offline' : ''}</span>
      </button>
    </div>`;
  }
}
customElements.define('habib-camera-card', HabibCameraCard);
