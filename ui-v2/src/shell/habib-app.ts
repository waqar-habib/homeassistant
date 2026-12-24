import { LitElement, css, html, unsafeCSS } from 'lit';
import tokens from '../styles/tokens.css?inline';
import type { AppConfig } from '../config/schema';
import type { HomeAssistant } from '../types';
import { getFlag, setFlag } from '../core/prefs';
import { prefersReducedTransparency, resolveMode, resolveTier, supportsBackdropBlur } from '../core/tier';

export class HabibApp extends LitElement {
  static override properties = {
    hass: { attribute: false },
    config: { attribute: false },
    reduce: { state: true },
  };
  declare hass?: HomeAssistant;
  declare config?: AppConfig;
  declare reduce: boolean;

  constructor() {
    super();
    this.reduce = getFlag('reduceTransparency');
  }

  static override styles = [
    unsafeCSS(tokens),
    css`
      :host { display: block; }
      .lg-root {
        min-height: calc(100vh - var(--header-height, 56px));
        background: linear-gradient(160deg, var(--lg-canvas-a), var(--lg-canvas-b));
        color: var(--lg-text-primary);
        font-family: var(--lg-font);
        padding: var(--lg-pad);
        box-sizing: border-box;
      }
      button {
        min-width: var(--lg-target);
        min-height: var(--lg-target);
        border-radius: var(--lg-radius-capsule);
        border: var(--lg-border-specular);
        background: var(--lg-surface-tile);
        color: inherit;
        font: inherit;
        cursor: pointer;
        padding: 0 16px;
      }
    `,
  ];

  private toggleReduce() {
    this.reduce = !this.reduce;
    setFlag('reduceTransparency', this.reduce);
  }

  override render() {
    if (!this.hass || !this.config) return html``;
    const tier = resolveTier({ reduceToggle: this.reduce, prefersReduced: prefersReducedTransparency(), supportsBlur: supportsBackdropBlur() });
    return html`
      <div class="lg-root ${this.reduce ? 'reduce-transparency' : ''}" data-tier=${tier} data-mode=${resolveMode(this.hass.themes?.darkMode, 'full')}>
        <button data-action="reduce-transparency" aria-pressed=${this.reduce ? 'true' : 'false'} @click=${this.toggleReduce}>
          Reduce transparency
        </button>
      </div>
    `;
  }
}
customElements.define('habib-app', HabibApp);
