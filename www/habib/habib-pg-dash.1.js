// Habib wrapper for PG Dash (Next): gives a known household device its ready-made display profile, then shows the PG Dash card.
// Holds no names or entity IDs (/local is public): everything comes from the dashboard config. Any failure falls through to plain PG Dash.
// Written against PG Dash 3.6.0 (localStorage key 'pg-dash:display-id', frontend user data key 'pg_dash_displays').
const DISPLAY_KEY = 'pg-dash:display-id', DATA_KEY = 'pg_dash_displays';

export const deviceKind = (ua, touch) => (/iPhone/.test(ua) ? 'iphone' : /Android/.test(ua) ? 'android' : /Macintosh/.test(ua) && !(touch > 1) ? 'mac' : null);

export function matchDisplay(displays, user, kind) {
  return (displays || []).find(d => d.kind === kind && (d.users || []).includes(user)) || null;
}

export async function seed({hass, displays, base, local, ua, touch}) {
  const d = matchDisplay(displays, hass.user?.name, deviceKind(ua, touch));
  if (!d) return null;                                         // unknown device: PG Dash asks its own setup questions
  const bound = local.getItem(DISPLAY_KEY);
  if (bound && bound !== d.profile.id) return null;            // this browser was set up by hand: leave it alone
  const got = await hass.connection.sendMessagePromise({type: 'frontend/get_user_data', key: DATA_KEY});
  const value = got?.value || {v: 1, displays: {}, household: null}, have = value.displays?.[d.profile.id];
  const next = {...base, ...d.profile};
  if (!have || +have.updatedAt < +next.updatedAt) {            // newest edit wins: changes made on the display are kept
    await hass.connection.sendMessagePromise({type: 'frontend/set_user_data', key: DATA_KEY,
      value: {...value, displays: {...value.displays, [next.id]: {...next, ...(have?.devices ? {devices: have.devices} : {})}}}});
  }
  local.setItem(DISPLAY_KEY, d.profile.id);
  return d.profile.id;
}

if (globalThis.customElements && !customElements.get('habib-pg-dash')) customElements.define('habib-pg-dash', class extends HTMLElement {
  setConfig(config) { if (!config?.card) throw new Error('card is required'); this._config = config; }
  getCardSize() { return 12; }
  set hass(hass) { this._hass = hass; if (this._card) this._card.hass = hass; else if (!this._starting) this._start(); }
  async _start() {
    this._starting = true;
    this.style.display = 'block';
    try {
      const limit = new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 4000));
      await Promise.race([seed({hass: this._hass, displays: this._config.displays, base: this._config.base, local: localStorage, ua: navigator.userAgent, touch: navigator.maxTouchPoints}), limit]);
    } catch (err) { console.warn('habib-pg-dash: setup skipped', err); }
    await customElements.whenDefined('pg-dash-next');
    const card = document.createElement('pg-dash-next');
    card.setConfig(this._config.card);
    card.hass = this._hass;
    this._card = card;
    this.replaceChildren(card);
  }
});
