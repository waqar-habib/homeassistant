import { LitElement, css, html, nothing, unsafeCSS, type PropertyValues } from 'lit';
import tokens from '../styles/tokens.css?inline';
import { sanitize, type AppConfig, type PersonaId } from '../config/schema';
import type { HomeAssistant } from '../types';
import { ActionRunner, type Policy } from '../core/actions';
import { haptic, icon, type IconName } from '../core/icons';
import { policyFor, resolvePersona } from '../core/persona';
import { getFlag, setFlag } from '../core/prefs';
import { prefersReducedTransparency, resolveMode, resolveTier, runningBuild, supportsBackdropBlur } from '../core/tier';
import '../views/waqar-view';
import '../views/maham-view';
import '../views/guest-view';
import '../views/kiosk-view';

const EXIT_HOLD_MS = 2000;

const TABS: Record<PersonaId, [string, string, IconName][]> = {
  admin: [['home', 'Home', 'home'], ['rooms', 'Rooms', 'grid'], ['climate', 'Climate', 'climate'], ['security', 'Security', 'shield'], ['system', 'System', 'settings']],
  family: [['calendar', 'Calendar', 'calendar'], ['groceries', 'Groceries', 'list'], ['lights', 'Lights', 'bulb']],
  kiosk: [['home', 'Home', 'home'], ['cameras', 'Cameras', 'camera'], ['media', 'Media', 'music']],
  guest: [],
};

export class HabibApp extends LitElement {
  static override properties = {
    hass: { attribute: false },
    config: { attribute: false },
    reduce: { state: true },
    guestMode: { state: true },
    tab: { state: true },
  };
  declare hass?: HomeAssistant;
  declare config?: AppConfig;
  declare reduce: boolean;
  declare guestMode: boolean;
  declare tab: string;

  private clean?: AppConfig;
  private persona: PersonaId = 'guest';
  private real: PersonaId = 'guest';
  private policy?: Policy;
  private runner = new ActionRunner(() => this.hass!, () => this.policy!);
  private exitTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    this.reduce = getFlag('reduceTransparency');
    this.guestMode = getFlag('guestMode');
    this.tab = '';
  }

  static override styles = [
    unsafeCSS(tokens),
    css`
      :host { display: block; }
      .lg-root {
        display: flex; flex-direction: column; gap: var(--lg-gap);
        min-height: calc(100vh - var(--header-height, 56px));
        padding: var(--lg-pad); box-sizing: border-box;
        background: linear-gradient(160deg, var(--lg-canvas-a), var(--lg-canvas-b));
        color: var(--lg-text-primary); font-family: var(--lg-font);
      }
      main { flex: 1; min-width: 0; }
      nav {
        display: flex; justify-content: center; align-items: center; gap: 4px; flex-wrap: wrap;
        padding: 6px; align-self: center; max-width: 100%; z-index: 2;
        /* Phones: a floating dock at the bottom. */
        order: 1; position: sticky; bottom: calc(10px + env(safe-area-inset-bottom, 0px));
        border: var(--lg-border-specular); border-radius: var(--lg-radius-capsule); box-shadow: var(--lg-shadow);
        background: var(--lg-surface-nav);
        -webkit-backdrop-filter: var(--lg-blur-nav); backdrop-filter: var(--lg-blur-nav);
      }
      nav button {
        min-width: var(--lg-target); min-height: var(--lg-target); border: 0; background: none; color: inherit; font: inherit; font-size: 0.7rem;
        border-radius: var(--lg-radius-capsule); cursor: pointer; display: grid; justify-items: center; align-content: center; gap: 2px; padding: 2px 8px;
      }
      nav button[aria-current='page'], nav button[aria-pressed='true'] { background: var(--lg-surface-tile-on); }
      @media (max-width: 599px) {
        nav[data-nav='auto'].has-tabs { flex-wrap: nowrap; gap: 2px; }
        nav[data-nav='auto'].has-tabs button { padding: 2px 4px; }
        /* Tool buttons become icons; their names stay readable to screen readers. */
        nav[data-nav='auto'].has-tabs .tool .label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
      }
      .icon { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
      :focus-visible { outline: 2px solid var(--lg-text-climate); outline-offset: 2px; }
      @media (min-width: 900px) {
        nav[data-nav='auto'] { order: -1; position: sticky; top: calc(var(--header-height, 56px) + 8px); bottom: auto; align-self: stretch; }
      }
      .lg-root[data-device='kiosk'] { flex-direction: row; align-items: stretch; }
      nav[data-nav='rail'] { order: -1; flex-direction: column; flex-wrap: nowrap; align-self: flex-start; position: sticky; top: var(--lg-pad); bottom: auto; border-radius: var(--lg-radius-sheet); }
      .update { display: flex; gap: 12px; align-items: center; justify-content: center; }
    `,
  ];

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('config') && this.config) this.clean = sanitize(this.config);
    if (!this.hass || !this.clean) return;
    const override = new URLSearchParams(location.search).get('persona');
    const { persona, real } = resolvePersona(this.hass, this.clean, { override, guestMode: this.guestMode });
    if (persona !== this.persona || !this.policy || changed.has('config')) this.policy = policyFor(this.clean, persona);
    this.persona = persona;
    this.real = real;
    if (!TABS[persona].some(([id]) => id === this.tab)) this.tab = TABS[persona][0]?.[0] ?? '';
  }

  private toggleReduce() {
    this.reduce = !this.reduce;
    setFlag('reduceTransparency', this.reduce);
  }
  private setGuest(on: boolean) {
    haptic('medium');
    this.guestMode = on;
    setFlag('guestMode', on);
  }
  private startExit() {
    this.cancelExit();
    this.exitTimer = setTimeout(() => this.setGuest(false), EXIT_HOLD_MS);
  }
  private cancelExit() {
    clearTimeout(this.exitTimer);
  }

  private content(config: AppConfig) {
    const { hass, runner, tab } = this;
    switch (this.persona) {
      case 'admin':
        return html`<habib-admin-view .hass=${hass} .runner=${runner} .config=${config} .tab=${tab}></habib-admin-view>`;
      case 'family':
        return html`<habib-family-view .hass=${hass} .runner=${runner} .config=${config} .tab=${tab}></habib-family-view>`;
      case 'kiosk':
        return html`<habib-kiosk-view .hass=${hass} .runner=${runner} .config=${config} .tab=${tab}></habib-kiosk-view>`;
      default:
        return html`<habib-guest-view .hass=${hass} .runner=${runner} .config=${config}></habib-guest-view>`;
    }
  }

  private nav(kiosk: boolean) {
    const exitable = this.guestMode && this.real !== 'guest';
    return html`<nav class=${TABS[this.persona].length ? 'has-tabs' : ''} data-nav=${kiosk ? 'rail' : 'auto'} aria-label="Sections">
      ${TABS[this.persona].map(([id, label, symbol]) => html`<button data-tab=${id} aria-current=${this.tab === id ? 'page' : 'false'} @click=${() => { haptic(); this.tab = id; }}>${icon(symbol)}<span class="label">${label}</span></button>`)}
      <button class="tool" data-action="reduce-transparency" title="Reduce transparency" aria-pressed=${this.reduce ? 'true' : 'false'} @click=${this.toggleReduce}>${icon('cloud')}<span class="label">Reduce transparency</span></button>
      ${!this.guestMode && this.real !== 'guest' ? html`<button class="tool" data-action="guest-enter" title="Guest mode" @click=${() => this.setGuest(true)}>${icon('guest')}<span class="label">Guest mode</span></button>` : nothing}
      ${exitable
        ? html`<button class="tool" data-action="guest-exit" title="Hold to exit guest mode" @pointerdown=${this.startExit} @pointerup=${this.cancelExit} @pointerleave=${this.cancelExit} @pointercancel=${this.cancelExit}
            @contextmenu=${(e: Event) => e.preventDefault()}>${icon('unlock')}<span class="label">Hold to exit guest</span></button>`
        : nothing}
    </nav>`;
  }

  override render() {
    if (!this.hass || !this.clean) return html``;
    const kiosk = this.persona === 'kiosk' || this.real === 'kiosk';
    const tier = resolveTier({
      reduceToggle: this.reduce,
      prefersReduced: prefersReducedTransparency(),
      supportsBlur: supportsBackdropBlur(),
      personaTier: kiosk ? 'lite' : undefined,
    });
    const mode = resolveMode(this.hass.themes?.darkMode, kiosk ? 'lite' : 'full');
    const build = runningBuild(import.meta.url);
    const stale = Boolean(this.clean.build && build && this.clean.build !== build);
    return html`<div class="lg-root ${this.reduce ? 'reduce-transparency' : ''}" data-tier=${tier} data-mode=${mode} data-device=${kiosk ? 'kiosk' : 'handheld'}>
      ${this.nav(kiosk)}
      <main>
        ${stale ? html`<div class="update" role="status">New version. <button @click=${() => location.reload()}>Reload</button></div>` : nothing}
        ${this.content(this.clean)}
      </main>
    </div>`;
  }
}
customElements.define('habib-app', HabibApp);
