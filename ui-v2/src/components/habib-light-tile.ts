import { css, html, nothing } from 'lit';
import { Arm } from '../core/arm';
import { isOffline } from '../core/availability';
import { haptic, icon } from '../core/icons';
import { Pending } from '../core/pending';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

const HOLD_MS = 500;

export class HabibLightTile extends HabibElement {
  static override properties = {
    ...HabibElement.properties,
    entity: {},
    name: {},
    details: { type: Boolean },
    simple: { type: Boolean },
    open: { state: true },
    draft: { state: true },
  };
  static override styles = [
    shared,
    css`
      .drawer { display: grid; gap: 4px; }
      /* Summary tiles are narrow: icon above the name, so the name gets the full width. */
      .simple button.plain { flex-direction: column; align-items: flex-start; justify-content: center; gap: 4px; }
      .simple button.plain .grow { width: 100%; }
      .simple .name { white-space: normal; }
      .tile.armed .sub { color: var(--lg-text-lighting); font-weight: 600; }
    `,
  ];

  declare entity: string;
  declare name?: string;
  /** Long press opens Home Assistant's details. Never offered for Nursery lamps (it would skip the two-tap step). */
  declare details?: boolean;
  /** Tap only: no brightness drawer (summary views). */
  declare simple?: boolean;
  declare open: boolean;
  /** Nursery brightness or colour waiting for Apply. */
  declare draft: Record<string, number> | null;

  private arm = new Arm();
  private pending = new Pending(this);
  private expiry?: ReturnType<typeof setTimeout>;
  private holdTimer?: ReturnType<typeof setTimeout>;
  private held = false;

  constructor() {
    super();
    this.open = false;
    this.draft = null;
  }
  protected override watched() {
    return [this.entity];
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.expiry);
    clearTimeout(this.holdTimer);
  }

  private async send(service: string, data?: Record<string, unknown>, confirmed = false) {
    this.pending.start(this.entity);
    const result = await this.runner!.run({ domain: 'light', service, entity: this.entity, data, confirmed });
    if (!result.ok) this.pending.fail();
  }

  private tap() {
    if (this.held) return void (this.held = false);
    if (!this.runner!.isIsolated(this.entity)) {
      haptic();
      return void this.send('toggle');
    }
    const step = this.arm.press('toggle');
    if (step === 'ignored') return;
    clearTimeout(this.expiry);
    this.draft = null;
    if (step === 'armed') {
      haptic('warning');
      this.expiry = setTimeout(() => this.requestUpdate(), this.arm.windowMs + 50);
    } else {
      haptic();
      void this.send('toggle', undefined, true);
    }
    this.requestUpdate();
  }

  private adjust(data: Record<string, number>) {
    if (this.runner!.isIsolated(this.entity)) this.draft = { ...this.draft, ...data };
    else void this.send('turn_on', data);
  }
  private apply() {
    const data = this.draft!;
    this.draft = null;
    haptic();
    void this.send('turn_on', data, true);
  }

  private down() {
    this.held = false;
    if (!this.details || this.runner!.isIsolated(this.entity)) return;
    this.holdTimer = setTimeout(() => {
      this.held = true;
      this.moreInfo(this.entity);
    }, HOLD_MS);
  }
  private up() {
    clearTimeout(this.holdTimer);
  }

  protected view() {
    const state = this.hass!.states[this.entity];
    const offline = isOffline(state);
    const attrs = state?.attributes ?? {};
    const name = this.name ?? attrs.friendly_name ?? this.entity;
    const on = state?.state === 'on';
    const isolated = this.runner!.isIsolated(this.entity);
    const armed = isolated && this.arm.isArmed('toggle');
    const modes: string[] = attrs.supported_color_modes ?? [];
    const dimmable = modes.some((m) => m !== 'onoff');
    const kelvin = modes.includes('color_temp');
    const percent = attrs.brightness ? Math.round((attrs.brightness / 255) * 100) : 50;
    const status = offline ? 'Offline' : this.pending.waiting ? 'Waiting…' : on ? 'On' : 'Off';

    return html`
      <div class="tile ${on ? 'on' : ''} ${armed ? 'armed' : ''} ${offline ? 'offline' : ''} ${this.simple ? 'simple' : ''}" data-entity=${this.entity} data-pending=${this.pending.waiting ? 'true' : 'false'}>
        <div class="row">
          <button class="plain grow row" data-action="toggle" aria-pressed=${on ? 'true' : 'false'} ?disabled=${offline}
            @click=${this.tap} @pointerdown=${this.down} @pointerup=${this.up} @pointerleave=${this.up} @pointercancel=${this.up}>
            ${icon('bulb')}
            <span class="grow">
              <span class="name" style="display:block">${name}</span>
              <span class="sub">${armed ? `Tap again to turn ${on ? 'off' : 'on'}` : status}</span>
            </span>
          </button>
          ${dimmable && !offline && !this.simple
            ? html`<button data-action="drawer" aria-label="Brightness for ${name}" aria-expanded=${this.open ? 'true' : 'false'} @click=${() => (this.open = !this.open)}>${icon('chevron')}</button>`
            : nothing}
        </div>
        ${this.pending.failed ? html`<div class="note" role="status">Didn't respond. Tap to try again.</div>` : nothing}
        ${this.open && dimmable && !offline
          ? html`<div class="drawer">
              <label class="sub">Brightness
                <input type="range" data-role="brightness" min="1" max="100" .value=${String(this.draft?.brightness_pct ?? percent)}
                  @change=${(e: Event) => this.adjust({ brightness_pct: Number((e.target as HTMLInputElement).value) })} />
              </label>
              ${kelvin
                ? html`<label class="sub">Colour temperature
                    <input type="range" data-role="kelvin" min=${attrs.min_color_temp_kelvin ?? 2200} max=${attrs.max_color_temp_kelvin ?? 6500} step="100"
                      .value=${String(this.draft?.color_temp_kelvin ?? attrs.color_temp_kelvin ?? 2700)}
                      @change=${(e: Event) => this.adjust({ color_temp_kelvin: Number((e.target as HTMLInputElement).value) })} />
                  </label>`
                : nothing}
              ${this.draft ? html`<button data-action="apply" @click=${this.apply}>Apply to ${name}</button>` : nothing}
            </div>`
          : nothing}
      </div>
    `;
  }
}
customElements.define('habib-light-tile', HabibLightTile);
