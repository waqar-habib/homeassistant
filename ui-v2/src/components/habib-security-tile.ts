import { css, html, nothing } from 'lit';
import type { SecurityEntry } from '../config/schema';
import { isOffline } from '../core/availability';
import { humanize } from '../core/hold';
import { haptic, icon } from '../core/icons';
import { Pending } from '../core/pending';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

type Step = { service: 'lock' | 'unlock' | 'open_cover' | 'close_cover'; label: string };

/** Lock or garage. A tap only opens a sheet; acting needs the second, labelled button. The garage has no stop. */
export class HabibSecurityTile extends HabibElement {
  static override properties = { ...HabibElement.properties, item: { attribute: false }, readonly: { type: Boolean }, asking: { state: true } };
  static override styles = [
    shared,
    css`
      dialog {
        border: var(--lg-border-specular); border-radius: var(--lg-radius-sheet); padding: 20px; color: var(--lg-text-primary);
        background: var(--lg-surface-raised); box-shadow: var(--lg-shadow); width: min(360px, 92vw); font: inherit;
        -webkit-backdrop-filter: var(--lg-blur-sheet); backdrop-filter: var(--lg-blur-sheet);
      }
      dialog::backdrop { background: rgba(2, 6, 23, 0.55); }
      .actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 16px; }
    `,
  ];
  declare item: SecurityEntry;
  declare readonly?: boolean;
  declare asking: Step['service'] | null;

  private pending = new Pending(this, 30_000);

  constructor() {
    super();
    this.asking = null;
  }
  get entity(): string {
    return this.item.entity;
  }
  protected override watched() {
    const i = this.item;
    return [i.entity, i.door ?? '', i.battery ?? ''];
  }

  private step(state: string): Step | null {
    if (this.item.kind === 'lock') return state === 'locked' ? { service: 'unlock', label: 'Unlock' } : state === 'unlocked' || state === 'jammed' ? { service: 'lock', label: 'Lock' } : null;
    return state === 'closed' ? { service: 'open_cover', label: 'Open' } : state === 'open' ? { service: 'close_cover', label: 'Close' } : null;
  }

  protected override updated(): void {
    const dialog = this.renderRoot.querySelector('dialog');
    if (!dialog) return;
    if (this.asking && !dialog.open) dialog.showModal ? dialog.showModal() : dialog.setAttribute('open', '');
    if (!this.asking && dialog.open) dialog.close ? dialog.close() : dialog.removeAttribute('open');
  }

  private async confirm(step: Step) {
    this.asking = null;
    haptic('medium');
    this.pending.start(this.item.entity);
    const domain = this.item.kind === 'lock' ? 'lock' : 'cover';
    const result = await this.runner!.run({ domain, service: step.service, entity: this.item.entity, confirmed: true });
    if (!result.ok) this.pending.fail();
  }

  protected view() {
    const i = this.item;
    const state = this.hass!.states[i.entity];
    const offline = isOffline(state);
    const value = state?.state ?? 'unavailable';
    const name = i.name ?? state?.attributes.friendly_name ?? i.entity;
    const step = offline ? null : this.step(value);
    // If the door changed while the sheet was open, drop the question.
    if (this.asking && step?.service !== this.asking) this.asking = null;
    const battery = Number(i.battery ? this.hass!.states[i.battery]?.state : NaN);
    const doorOpen = i.door ? this.hass!.states[i.door]?.state === 'on' : false;
    const symbol = i.kind === 'cover' ? 'garage' : value === 'locked' ? 'lock' : 'unlock';

    return html`<div class="tile ${offline ? 'offline' : ''}" data-entity=${i.entity}>
      <div class="row">
        ${icon(symbol)}
        <span class="grow">
          <span class="name" style="display:block">${name}</span>
          <span class="sub">${offline ? 'Offline' : humanize(value)}${doorOpen && value !== 'open' ? ' · Door open' : ''}${this.pending.waiting ? ' · Waiting…' : ''}</span>
        </span>
        ${value === 'jammed' ? html`<span class="badge alert">Jammed</span>` : nothing}
        ${battery < 25 ? html`<span class="badge alert">Low battery ${battery}%</span>` : nothing}
        ${!this.readonly && step
          ? html`<button data-action="open-sheet" aria-haspopup="dialog" @click=${() => (this.asking = step.service)}>${step.label}…</button>`
          : nothing}
      </div>
      ${this.pending.failed ? html`<div class="note" role="status">Didn't respond. Check ${name}.</div>` : nothing}
      <dialog aria-label="Confirm" @close=${() => (this.asking = null)}>
        ${this.asking && step
          ? html`<div class="name">${step.label} ${name}?</div>
              <div class="sub">It is ${humanize(value).toLowerCase()} now.</div>
              <div class="actions">
                <button data-action="cancel" autofocus @click=${() => (this.asking = null)}>Cancel</button>
                <button data-action="confirm" @click=${() => this.confirm(step)}>${step.label}</button>
              </div>`
          : nothing}
      </dialog>
    </div>`;
  }
}
customElements.define('habib-security-tile', HabibSecurityTile);
