import { html, nothing } from 'lit';
import { isOffline } from '../core/availability';
import { humanize } from '../core/hold';
import { allEntities } from '../config/schema';
import { HabibView } from './view';

/** Admin: everything, five tabs. Phones stack; wide screens fill columns. */
export class HabibAdminView extends HabibView {
  private alerts(): string[] {
    const s = (id: string) => this.hass!.states[id]?.state;
    const out = this.config.security
      .filter((x) => (x.kind === 'lock' ? s(x.entity) === 'unlocked' || s(x.entity) === 'jammed' : s(x.entity) === 'open'))
      .map((x) => `${x.name ?? x.entity} is ${humanize(s(x.entity)!).toLowerCase()}`);
    for (const d of this.config.details) if (d.entity.endsWith('_door') && s(d.entity) === 'on') out.push(`${d.name ?? d.entity} is open`);
    return out;
  }
  private glance() {
    const weather = this.config.weather ? this.hass!.states[this.config.weather] : undefined;
    const prayer = this.config.prayer ? this.hass!.states[this.config.prayer] : undefined;
    const at = prayer?.attributes.starts_at ? new Date(prayer.attributes.starts_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
    return html`<div class="row wide">
      ${weather ? html`<span data-entity=${weather.entity_id}>${humanize(weather.state.replace(/-/g, ' '))} ${weather.attributes.temperature}°</span>` : nothing}
      ${prayer ? html`<span class="sub" data-entity=${prayer.entity_id}>${prayer.state} ${at}</span>` : nothing}
    </div>`;
  }
  private offline() {
    const ids = allEntities(this.config).filter((id) => !id.startsWith('person.') && isOffline(this.hass!.states[id]));
    return ids.length
      ? html`<ul>${ids.map((id) => html`<li class="sub">${this.hass!.states[id]?.attributes.friendly_name ?? id}</li>`)}</ul>`
      : html`<div class="sub">Nothing is offline.</div>`;
  }

  protected view() {
    switch (this.tab) {
      case 'rooms':
        return html`<div class="grid">
          ${this.card('Whole floors', this.aggregates())}
          ${this.rooms().map((r) => this.room(r, { details: true }))}
        </div>`;
      case 'climate':
        return html`<div class="grid">${this.card('Climate', this.climate(), true)}</div>`;
      case 'security':
        return html`<div class="grid">${this.card('Doors', this.security())}${this.card('Cameras', this.cameras())}</div>`;
      case 'system':
        return html`<div class="grid">
          ${this.card('Automation overrides', html`<div class="stack">${this.config.overrides.map((o) => html`<habib-toggle-row .hass=${this.hass} .runner=${this.runner} .entity=${o.entity} .name=${o.name} .confirm=${o.confirm}></habib-toggle-row>`)}</div>`)}
          ${this.card('Diagnostics', html`<habib-info-list .hass=${this.hass} .items=${this.config.diagnostics}></habib-info-list>`)}
          ${this.card('Kiosk tablet', html`<habib-status-pill .hass=${this.hass} .roles=${this.config.kiosk_status}></habib-status-pill>`)}
          ${this.card('Offline', this.offline())}
        </div>`;
      default: {
        const alerts = this.alerts();
        return html`<div class="home">
          ${this.glance()}
          ${alerts.length ? this.card('Needs attention', html`<ul>${alerts.map((a) => html`<li><span class="badge alert">${a}</span></li>`)}</ul>`, true) : nothing}
          <div class="stack">
            ${this.card('Scenes', this.scenes())}
            ${this.card('Lights', html`<div class="quick">${this.rooms().filter((r) => !r.nursery).map((r) => this.room(r, { compact: true }))}</div>`)}
          </div>
          <div class="stack">${this.card('Climate', this.climate())}${this.card('Doors', this.security())}</div>
          <div class="stack">${this.card('Appliances', html`<div class="stack">${this.appliances()}<habib-info-list .hass=${this.hass} .items=${this.config.details}></habib-info-list></div>`)}</div>
          <div class="stack">${this.card('Media', this.media())}</div>
        </div>`;
      }
    }
  }
}
customElements.define('habib-admin-view', HabibAdminView);
