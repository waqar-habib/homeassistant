import { css, html } from 'lit';
import type { Named } from '../config/schema';
import { humanize } from '../core/hold';
import { haptic, icon } from '../core/icons';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

export class HabibMediaStrip extends HabibElement {
  static override properties = { ...HabibElement.properties, players: { attribute: false } };
  static override styles = [shared, css`.list { display: grid; gap: 8px; }`];
  declare players: Named[];

  protected override watched() {
    return this.players.map((p) => p.entity);
  }
  private send(entity: string, service: 'media_play_pause' | 'volume_set', data?: Record<string, unknown>) {
    haptic();
    void this.runner!.run({ domain: 'media_player', service, entity, data });
  }
  protected view() {
    return html`<div class="list">
      ${this.players.map((p) => {
        const state = this.hass!.states[p.entity];
        const offline = !state || state.state === 'unavailable';
        const name = p.name ?? state?.attributes.friendly_name ?? p.entity;
        return html`<div class="tile ${offline ? 'offline' : ''}" data-entity=${p.entity}>
          <div class="row">
            ${icon('music')}
            <span class="grow"><span class="name" style="display:block">${name}</span><span class="sub">${offline ? 'Offline' : humanize(state.state)}</span></span>
            <button aria-label="Play or pause ${name}" ?disabled=${offline} @click=${() => this.send(p.entity, 'media_play_pause')}>Play / pause</button>
          </div>
          <input type="range" min="0" max="100" aria-label="Volume for ${name}" ?disabled=${offline}
            .value=${String(Math.round((state?.attributes.volume_level ?? 0) * 100))}
            @change=${(e: Event) => this.send(p.entity, 'volume_set', { volume_level: Number((e.target as HTMLInputElement).value) / 100 })} />
        </div>`;
      })}
    </div>`;
  }
}
customElements.define('habib-media-strip', HabibMediaStrip);
