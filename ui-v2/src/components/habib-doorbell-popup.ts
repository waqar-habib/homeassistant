import { css, html, type PropertyValues } from 'lit';
import { haptic, icon } from '../core/icons';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

const SHOW_MS = 60_000;

/** Opens over the tablet view when the doorbell rings, shows a still picture, closes itself. */
export class HabibDoorbellPopup extends HabibElement {
  static override properties = { ...HabibElement.properties, event: {}, camera: {}, open: { state: true } };
  static override styles = [
    shared,
    css`
      dialog {
        border: var(--lg-border-specular); border-radius: var(--lg-radius-sheet); padding: 16px; color: var(--lg-text-primary);
        background: var(--lg-surface-raised); box-shadow: var(--lg-shadow); width: min(720px, 92vw); font: inherit;
      }
      dialog::backdrop { background: rgba(2, 6, 23, 0.6); }
      img { width: 100%; border-radius: 12px; aspect-ratio: 16 / 9; object-fit: cover; }
      .actions { display: flex; gap: 12px; justify-content: flex-end; }
      .body { display: grid; gap: 12px; }
    `,
  ];
  declare event: string;
  declare camera: string;
  declare open: boolean;

  /** The last ring already handled. `null` until the first state is seen. */
  private seen: string | null = null;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    this.open = false;
  }
  protected override watched() {
    return [this.event, this.camera];
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.timer);
  }

  protected override willUpdate(_changed: PropertyValues): void {
    const value = this.hass?.states[this.event]?.state;
    if (!value) return;
    const rung = Date.parse(value);
    if (Number.isNaN(rung)) return; // unavailable or never rung
    const first = this.seen === null;
    if (value === this.seen) return;
    this.seen = value;
    // On first sight only a ring from the last minute counts; after that any new ring does, so tablet clock drift does not matter.
    if (first && Date.now() - rung > SHOW_MS) return;
    this.open = true;
    haptic('warning');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => (this.open = false), SHOW_MS);
  }
  protected override updated(): void {
    const dialog = this.renderRoot.querySelector('dialog');
    if (!dialog) return;
    if (this.open && !dialog.open) dialog.showModal ? dialog.showModal() : dialog.setAttribute('open', '');
    if (!this.open && dialog.open) dialog.close ? dialog.close() : dialog.removeAttribute('open');
  }

  protected view() {
    const picture = this.hass!.states[this.camera]?.attributes.entity_picture as string | undefined;
    return html`<dialog aria-label="Doorbell" @close=${() => (this.open = false)}>
      ${this.open
        ? html`<div class="body">
            <h3>${icon('bell')}Someone is at the front door</h3>
            ${picture ? html`<img src=${picture} alt="Front door camera" />` : html`<div class="sub">No picture yet.</div>`}
            <div class="actions">
              <button @click=${() => { this.open = false; this.moreInfo(this.camera); }}>Live view</button>
              <button data-action="dismiss-doorbell" autofocus @click=${() => (this.open = false)}>Dismiss</button>
            </div>
          </div>`
        : ''}
    </dialog>`;
  }
}
customElements.define('habib-doorbell-popup', HabibDoorbellPopup);
