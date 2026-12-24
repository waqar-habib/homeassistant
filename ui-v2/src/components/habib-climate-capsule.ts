import { css, html, nothing } from 'lit';
import { isOffline } from '../core/availability';
import { formatClock, formatDuration, holdInfo, humanize } from '../core/hold';
import { haptic, icon } from '../core/icons';
import { Pending } from '../core/pending';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

/** Minimum gap between heat and cool setpoints (°F). */
const GAP = 3;

export class HabibClimateCapsule extends HabibElement {
  static override properties = {
    ...HabibElement.properties,
    entity: {},
    name: {},
    holdEntity: {},
    limits: { attribute: false },
    readonly: { type: Boolean },
    drag: { state: true },
  };
  static override styles = [
    shared,
    css`
      .now { font-size: 2.2rem; font-weight: 300; }
      input[data-role='low'] { accent-color: var(--lg-accent-heat); }
      input[data-role='high'] { accent-color: var(--lg-accent-climate); }
    `,
  ];

  declare entity: string;
  declare name?: string;
  declare holdEntity?: string;
  declare limits?: { min: number; max: number };
  declare readonly?: boolean;
  declare drag: Record<string, number>;

  private pending = new Pending(this);
  private ticker?: ReturnType<typeof setInterval>;

  constructor() {
    super();
    this.drag = {};
  }
  protected override watched() {
    return [this.entity, this.holdEntity ?? ''];
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.tick(false);
  }
  /** The countdown redraws twice a minute, and only while a hold is showing and the page is visible. */
  private tick(on: boolean) {
    if (on && !this.ticker) this.ticker = setInterval(() => document.visibilityState !== 'hidden' && this.requestUpdate(), 30_000);
    if (!on && this.ticker) this.ticker = void clearInterval(this.ticker);
  }

  private async write(data: Record<string, number>) {
    haptic();
    this.pending.start(this.entity);
    const result = await this.runner!.run({ domain: 'climate', service: 'set_temperature', entity: this.entity, data });
    this.drag = {};
    if (!result.ok) this.pending.fail();
  }

  private slider(role: 'low' | 'high' | 'single', value: number, min: number, max: number) {
    const label = role === 'low' ? 'Heat to' : role === 'high' ? 'Cool to' : 'Set to';
    return html`<label class="sub">${label} ${this.drag[role] ?? value}°
      <input type="range" data-role=${role} min=${min} max=${max} step="1" .value=${String(this.drag[role] ?? value)}
        @input=${(e: Event) => (this.drag = { ...this.drag, [role]: Number((e.target as HTMLInputElement).value) })}
        @change=${(e: Event) => this.release(role, Number((e.target as HTMLInputElement).value), min, max)} />
    </label>`;
  }

  private release(role: 'low' | 'high' | 'single', value: number, min: number, max: number) {
    if (role === 'single') return void this.write({ temperature: value });
    const attrs = this.hass!.states[this.entity].attributes;
    let low: number = role === 'low' ? value : attrs.target_temp_low;
    let high: number = role === 'high' ? value : attrs.target_temp_high;
    if (role === 'low') high = Math.min(max, Math.max(high, low + GAP));
    else low = Math.max(min, Math.min(low, high - GAP));
    if (high - low < GAP) role === 'low' ? (low = high - GAP) : (high = low + GAP);
    void this.write({ target_temp_low: low, target_temp_high: high });
  }

  protected view() {
    const state = this.hass!.states[this.entity];
    const offline = isOffline(state);
    const attrs = state?.attributes ?? {};
    const mode = state?.state ?? 'unavailable';
    const min = Math.max(attrs.min_temp ?? 50, this.limits?.min ?? -Infinity);
    const max = Math.min(attrs.max_temp ?? 90, this.limits?.max ?? Infinity);
    const hold = this.holdEntity ? holdInfo(this.hass!.states[this.holdEntity]) : null;
    this.tick(Boolean(hold));
    const controls = !offline && !this.readonly && mode !== 'off';

    return html`
      <div class="tile ${offline ? 'offline' : ''}" data-entity=${this.entity}>
        <div class="row">
          ${icon('climate')}
          <span class="name grow">${this.name ?? attrs.friendly_name ?? this.entity}</span>
          <span class="badge">${offline ? 'Offline' : mode === 'heat_cool' ? 'Heat · Cool' : humanize(mode)}</span>
        </div>
        <div class="row">
          <span class="now">${offline ? '–' : attrs.current_temperature}°</span>
          <span class="grow sub">
            ${attrs.hvac_action ? html`<span data-role="action">${humanize(attrs.hvac_action)}</span>` : nothing}
            ${mode === 'heat_cool' ? html`<span style="display:block">${attrs.target_temp_low}° to ${attrs.target_temp_high}°</span>` : mode === 'off' || offline ? nothing : html`<span style="display:block">Set to ${attrs.temperature}°</span>`}
          </span>
        </div>
        ${controls && mode === 'heat_cool' ? html`${this.slider('low', attrs.target_temp_low, min, max)}${this.slider('high', attrs.target_temp_high, min, max)}` : nothing}
        ${controls && (mode === 'heat' || mode === 'cool') ? this.slider('single', attrs.temperature, min, max) : nothing}
        ${hold ? html`<div class="badge" data-role="hold">Setting holds until ${formatClock(hold.until)} · ${formatDuration(hold.minutesLeft)} left</div>` : nothing}
        ${this.pending.failed ? html`<div class="note" role="status">Didn't respond. Try again.</div>` : nothing}
      </div>
    `;
  }
}
customElements.define('habib-climate-capsule', HabibClimateCapsule);
