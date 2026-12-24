import { css, html, nothing } from 'lit';
import { icon } from '../core/icons';
import { humanize } from '../core/hold';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

export interface KioskRoles { voice: string; charger: string; battery: string; rule: string; motion: string; connectivity: string; wake?: string }

const VOICE: Record<string, string> = { idle: 'Idle', listening: 'Listening', processing: 'Processing', responding: 'Speaking' };

export class HabibStatusPill extends HabibElement {
  static override properties = { ...HabibElement.properties, roles: { attribute: false } };
  static override styles = [
    shared,
    css`
      .pill { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; }
      .pill span.item { display: inline-flex; align-items: center; gap: 6px; font-size: 0.85rem; }
    `,
  ];
  declare roles: KioskRoles;

  protected override watched() {
    return Object.values(this.roles) as string[];
  }
  protected view() {
    const s = (id: string) => this.hass!.states[id]?.state ?? 'unavailable';
    const voice = s(this.roles.voice);
    const battery = s(this.roles.battery);
    const level = Number.isFinite(Number(battery)) ? ` ${Math.round(Number(battery))}%` : '';
    const charger = s(this.roles.charger);
    return html`<div class="pill" role="status">
      <span class="item">${icon('mic')}${VOICE[voice] ?? (voice === 'unavailable' ? 'Voice offline' : humanize(voice))}</span>
      <span class="item">${icon('battery')}${charger === 'on' ? 'Charging' : charger === 'off' ? 'On battery' : 'Charger offline'}${level}</span>
      ${s(this.roles.rule) === 'off' ? html`<span class="badge alert">Charge rule off</span>` : nothing}
      ${this.roles.wake && s(this.roles.wake) === 'off' ? html`<span class="badge">Day wake off</span>` : nothing}
      ${s(this.roles.motion) === 'on' ? html`<span class="badge">Motion</span>` : nothing}
      ${s(this.roles.connectivity) !== 'on' ? html`<span class="badge alert">Tablet offline</span>` : nothing}
    </div>`;
  }
}
customElements.define('habib-status-pill', HabibStatusPill);
