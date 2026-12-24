import { css, html, nothing } from 'lit';
import { applianceView, type ApplianceConfig } from '../core/appliance';
import { formatDuration } from '../core/hold';
import { icon } from '../core/icons';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

/** Display only: no start, pause or cancel. */
export class HabibApplianceCard extends HabibElement {
  static override properties = { ...HabibElement.properties, config: { attribute: false } };
  static override styles = [shared, css`progress { width: 100%; height: 8px; accent-color: var(--lg-accent-climate); }`];
  declare config: ApplianceConfig;

  private ticker?: ReturnType<typeof setInterval>;

  protected override watched() {
    const c = this.config;
    return [c.status, c.remaining ?? '', c.total ?? '', c.remote ?? ''];
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.tick(false);
  }
  private tick(on: boolean) {
    if (on && !this.ticker) this.ticker = setInterval(() => document.visibilityState !== 'hidden' && this.requestUpdate(), 30_000);
    if (!on && this.ticker) this.ticker = void clearInterval(this.ticker);
  }

  protected view() {
    const v = applianceView(this.config, this.hass!.states);
    this.tick(v.phase === 'active' && this.config.remaining_kind === 'timestamp');
    return html`
      <div class="tile ${v.phase === 'offline' ? 'offline' : ''}" data-entity=${this.config.status}>
        <div class="row">
          ${icon('washer')}
          <span class="name grow">${this.config.name}</span>
          <span class="badge">${v.phase === 'done' ? 'Done' : v.label}</span>
        </div>
        <div class="sub">
          ${v.minutesLeft !== undefined ? html`<span>${formatDuration(v.minutesLeft)} left</span>` : nothing}
          ${v.remoteEnabled !== undefined ? html`<span> · Remote start ${v.remoteEnabled ? 'on' : 'off'}</span>` : nothing}
        </div>
        ${v.progress !== undefined ? html`<progress max="1" .value=${v.progress} aria-label="${this.config.name} progress"></progress>` : nothing}
      </div>
    `;
  }
}
customElements.define('habib-appliance-card', HabibApplianceCard);
