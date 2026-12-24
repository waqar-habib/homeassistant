import { html } from 'lit';
import { Arm } from '../core/arm';
import { domainOf, isOffline } from '../core/availability';
import { haptic } from '../core/icons';
import { Pending } from '../core/pending';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

/** A named switch. Confirmed or Nursery switches need two taps. */
export class HabibToggleRow extends HabibElement {
  static override properties = { ...HabibElement.properties, entity: {}, name: {}, confirm: { type: Boolean } };
  static override styles = [shared];
  declare entity: string;
  declare name?: string;
  declare confirm?: boolean;

  private arm = new Arm();
  private pending = new Pending(this);
  private expiry?: ReturnType<typeof setTimeout>;

  protected override watched() {
    return [this.entity];
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.expiry);
  }

  private async tap() {
    const needs = this.confirm || this.runner!.isIsolated(this.entity);
    if (needs) {
      const step = this.arm.press('toggle');
      if (step === 'ignored') return;
      clearTimeout(this.expiry);
      if (step === 'armed') {
        haptic('warning');
        this.expiry = setTimeout(() => this.requestUpdate(), this.arm.windowMs + 50);
        return this.requestUpdate();
      }
    }
    haptic();
    this.pending.start(this.entity);
    const result = await this.runner!.run({ domain: domainOf(this.entity), service: 'toggle', entity: this.entity, confirmed: needs });
    if (!result.ok) this.pending.fail();
  }

  protected view() {
    const state = this.hass!.states[this.entity];
    const offline = isOffline(state);
    const on = state?.state === 'on';
    const armed = this.arm.isArmed('toggle');
    return html`<div class="tile ${on ? 'on' : ''} ${armed ? 'armed' : ''} ${offline ? 'offline' : ''}" data-entity=${this.entity}>
      <button class="plain row" aria-pressed=${on ? 'true' : 'false'} ?disabled=${offline} @click=${this.tap}>
        <span class="grow">
          <span class="name" style="display:block">${this.name ?? state?.attributes.friendly_name ?? this.entity}</span>
          <span class="sub">${armed ? `Tap again to turn ${on ? 'off' : 'on'}` : offline ? 'Offline' : this.pending.failed ? "Didn't respond" : this.pending.waiting ? 'Waiting…' : on ? 'On' : 'Off'}</span>
        </span>
      </button>
    </div>`;
  }
}
customElements.define('habib-toggle-row', HabibToggleRow);
