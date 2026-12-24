import '../shell/habib-app';
import { validateConfig, type AppConfig } from '../config/schema';
import type { HomeAssistant } from '../types';

export const CARD_TYPE = 'habib-app-card';

/** Thin Lovelace wrapper: one card in a panel view. All behaviour lives in <habib-app>. */
export class HabibAppCard extends HTMLElement {
  private app = document.createElement('habib-app');

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).appendChild(this.app);
  }

  setConfig(config: AppConfig): void {
    if (!config || config.type !== `custom:${CARD_TYPE}`) throw new Error('habib-app-card: missing or wrong configuration');
    const problems = validateConfig(config);
    if (problems.length) throw new Error(`habib-app-card: ${problems.join('; ')}`);
    this.app.config = config;
  }

  set hass(hass: HomeAssistant) {
    this.app.hass = hass;
  }

  getCardSize(): number {
    return 20;
  }
  getGridOptions() {
    return { columns: 'full' };
  }
}

customElements.define(CARD_TYPE, HabibAppCard);
const win = window as unknown as { customCards?: Array<Record<string, string>> };
win.customCards = win.customCards ?? [];
win.customCards.push({ type: CARD_TYPE, name: 'Habib Home', description: 'Liquid Glass UI (v2)' });

declare global {
  interface HTMLElementTagNameMap {
    'habib-app': import('../shell/habib-app').HabibApp;
    'habib-app-card': HabibAppCard;
  }
}
