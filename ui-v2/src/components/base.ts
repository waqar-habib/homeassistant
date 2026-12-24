import { LitElement, html, nothing, type PropertyValues } from 'lit';
import type { ActionRunner } from '../core/actions';
import { haptic } from '../core/icons';
import type { HomeAssistant } from '../types';

/**
 * Base for every slot:
 *  - re-renders only when a watched entity changes (no polling, no needless redraws);
 *  - a render error stays inside its own box.
 */
export abstract class HabibElement extends LitElement {
  static override properties = { hass: { attribute: false }, runner: { attribute: false } };
  declare hass?: HomeAssistant;
  declare runner?: ActionRunner;

  /** Entity IDs this element reads. */
  protected watched(): string[] {
    return [];
  }
  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (changed.size !== 1 || !changed.has('hass')) return true;
    const old = changed.get('hass') as HomeAssistant | undefined;
    if (!old || !this.hass) return true;
    return this.watched().some((id) => old.states[id] !== this.hass!.states[id]);
  }
  protected override render(): unknown {
    if (!this.hass) return nothing;
    try {
      return this.view();
    } catch (error) {
      console.error('habib-app', this.localName, error);
      return html`<div class="tile failed" role="alert">Couldn't show this</div>`;
    }
  }
  protected abstract view(): unknown;

  protected moreInfo(entityId: string): void {
    haptic('medium');
    this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
  }
}
