import { css, html, nothing } from 'lit';
import type { Named } from '../config/schema';
import { haptic, icon } from '../core/icons';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

export class HabibSceneChips extends HabibElement {
  static override properties = { ...HabibElement.properties, scenes: { attribute: false }, sent: { state: true }, problem: { state: true } };
  static override styles = [shared, css`.chips { display: flex; flex-wrap: wrap; gap: 8px; }`];
  declare scenes: Named[];
  declare sent: string;
  declare problem: string;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    this.sent = '';
    this.problem = '';
  }
  protected override watched() {
    return this.scenes.map((s) => s.entity);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.timer);
  }
  private async run(scene: Named) {
    haptic();
    const result = await this.runner!.run({ domain: 'scene', service: 'turn_on', entity: scene.entity });
    this.problem = result.ok ? '' : `Couldn't run ${scene.name ?? 'that scene'}.`;
    this.sent = result.ok ? scene.entity : '';
    clearTimeout(this.timer);
    this.timer = setTimeout(() => (this.sent = ''), 2000);
  }
  protected view() {
    return html`<div class="chips">
        ${this.scenes.map((s) => html`<button data-scene=${s.entity} data-entity=${s.entity} @click=${() => this.run(s)}>
          ${this.sent === s.entity ? icon('check') : nothing}${s.name ?? this.hass!.states[s.entity]?.attributes.friendly_name ?? s.entity}
        </button>`)}
      </div>
      ${this.problem ? html`<div class="note" role="status">${this.problem}</div>` : nothing}`;
  }
}
customElements.define('habib-scene-chips', HabibSceneChips);
