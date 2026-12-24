import { css, html, nothing } from 'lit';
import { humanize } from '../core/hold';
import { icon } from '../core/icons';
import { Subscription } from '../core/subscription';
import { shared } from '../styles/shared';
import { HabibElement } from './base';

interface Day { datetime: string; condition: string; temperature: number; templow?: number }
const words = (condition: string) => humanize(condition.replace(/-/g, ' '));

/** Current conditions and three days, pushed by Home Assistant. */
export class HabibWeather extends HabibElement {
  static override properties = { ...HabibElement.properties, entity: {}, days: { state: true } };
  static override styles = [shared, css`.now { font-size: 1.6rem; font-weight: 300; } .days { display: flex; gap: 14px; }`];
  declare entity: string;
  declare days: Day[];

  constructor() {
    super();
    this.days = [];
    new Subscription<{ forecast: Day[] | null }>(
      this,
      () => (this.entity ? { type: 'weather/subscribe_forecast', forecast_type: 'daily', entity_id: this.entity } : null),
      (data) => (this.days = (data.forecast ?? []).slice(0, 3)),
    );
  }
  protected override watched() {
    return [this.entity];
  }
  protected view() {
    const state = this.hass!.states[this.entity];
    if (!state || state.state === 'unavailable') return html`<div class="sub" data-entity=${this.entity}>Weather offline</div>`;
    return html`<div class="row" data-entity=${this.entity}>
      ${icon('cloud')}
      <span class="now">${state.attributes.temperature}°</span>
      <span class="sub">${words(state.state)}</span>
      ${this.days.length
        ? html`<div class="days">${this.days.map((d) => html`<span class="sub" data-role="forecast-day" title=${words(d.condition)}>
            ${new Date(d.datetime).toLocaleDateString([], { weekday: 'short' })} ${d.temperature}°${d.templow !== undefined ? `/${d.templow}°` : ''}
          </span>`)}</div>`
        : nothing}
    </div>`;
  }
}
customElements.define('habib-weather', HabibWeather);
