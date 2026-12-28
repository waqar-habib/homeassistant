// Paper: a modular control centre for Home Assistant. One Lovelace card (custom:habib-paper) in a panel view.
// No build step. Bump VERSION in core.js, the ?v= below and the resource URL together: /local is cached for 31 days.
import { LitElement, html, nothing, svg, classMap, live, repeat } from './lit-3.3.3.js';
import * as K from './core.js?v=1.0.1';
import { styles } from './styles.js?v=1.0.1';
import { icon, skyIcon, skyWord } from './icons.js?v=1.0.1';

const DATA_KEY = 'habib_paper', PREF_KEY = 'habib-paper';
const ARM_MS = 4000, ARM_GAP_MS = 350, WAIT_MS = 10000, IDLE_MS = 120000, HOLD_MS = 500;
const REASON = { offline: 'is offline', nursery_inside: 'includes the Nursery, so it is blocked', never_show: 'is not available here', not_allowed: 'is not available here' };

// Fonts have to be declared on the document: @font-face is ignored inside a shadow root.
if (!document.getElementById('habib-paper-fonts')) {
  const at = (f) => new URL(`./fonts/${f}`, import.meta.url).href;
  document.head.append(Object.assign(document.createElement('style'), { id: 'habib-paper-fonts', textContent: `
@font-face{font-family:'Paper Serif';src:url(${at('newsreader-opsz.woff2')}) format('woff2');font-weight:200 800;font-display:swap}
@font-face{font-family:'Paper Serif';src:url(${at('newsreader-italic.woff2')}) format('woff2');font-weight:200 800;font-style:italic;font-display:swap}
@font-face{font-family:'Paper Sans';src:url(${at('hanken-grotesk.woff2')}) format('woff2');font-weight:100 900;font-display:swap}` }));
}
const readPrefs = () => { try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch { return {}; } };

class HabibPaper extends LitElement {
  static styles = styles;
  static properties = { page: {}, tab: {}, editing: {}, sheet: {}, note: {}, _tick: {}, _w: {} };

  constructor() {
    super();
    this.page = location.hash.slice(1);
    this.tab = 'hours';
    this.editing = false;
    this.prefs = { look: 'light', solid: false, ...readPrefs() };
    this._w = 0;
    this._saved = {};
    this._items = [];
    this._ticked = new Set();
    this._armed = null;
    this._wait = new Map();
    this._drag = new Map();
    this._bands = {};
    this._subs = new Map();
    this._query = '';
  }

  // ---------- Home Assistant side ----------
  setConfig(config) {
    const problems = K.problemsIn(config);
    if (problems.length) throw new Error(`habib-paper: ${problems.join('; ')}`);
    this._config = config;
    this._setup();
  }
  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    if (!old || old.user?.name !== hass.user?.name) this._setup();
    if (!old) this._loadSaved();
    if (this.isConnected && old?.connection !== hass.connection) this._subscribe(true);
    // Home Assistant sends every state change in the house; only redraw for the entities on these pages.
    if (old && old.themes === hass.themes && !this._watched.some((id) => old.states[id] !== hass.states[id])) return;
    for (const [id, w] of this._wait) if (hass.states[id] !== w.was) this._settle(id);
    this._ring(old, hass);
    this.requestUpdate();
  }
  get hass() { return this._hass; }
  getCardSize() { return 20; }
  getGridOptions() { return { columns: 'full' }; }

  _setup() {
    if (!this._config || !this._hass) return;
    const c = this._config;
    this.who = K.resolvePersona(c, this._hass.user?.name);
    this.c = K.viewConfig(c, this.who);
    this.allowed = K.allowedModules(c, this.who);
    this.policy = K.policyFor(c, this.who);
    this.pages = c.personas[this.who].pages;
    if (!this.pages.some((p) => p.id === this.page)) this.page = this.pages[0].id;
    this._watched = [...new Set([...this.allowed.flatMap((id) => { const e = K.moduleEntities(id, this.c); return [...e.write, ...e.read]; }), c.doorbell?.event].filter(Boolean))];
  }
  connectedCallback() {
    super.connectedCallback();
    this._size = new ResizeObserver(() => requestAnimationFrame(() => this.isConnected && this._measure()));  // next frame: drawing inside the callback resizes the card again
    this._size.observe(this);
    this._minute();
    this._wake = () => { if (!document.hidden) this._minute(); };
    document.addEventListener('visibilitychange', this._wake);
    this._keys = (e) => {
      if (!this.sheet && ((e.key === 'k' && (e.metaKey || e.ctrlKey)))) { e.preventDefault(); this._open({ kind: 'find' }); }
    };
    window.addEventListener('keydown', this._keys);
    this.addEventListener('pointerdown', this._busy = () => this._idle());
    this._idle();
    if (this._hass) this._subscribe(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this._size.disconnect();
    clearTimeout(this._timer); clearTimeout(this._idleTimer); clearTimeout(this._bell);
    document.removeEventListener('visibilitychange', this._wake);
    window.removeEventListener('keydown', this._keys);
    this.removeEventListener('pointerdown', this._busy);
    this._subscribe(false);
  }
  _measure() {
    const box = this.getBoundingClientRect();
    // How much of the screen Home Assistant's own bar takes. Read once per size change, at any scroll position.
    this.style.setProperty('--top', `${Math.max(0, Math.round(box.top + window.scrollY))}px`);
    if (Math.round(box.width) !== this._w) this._w = Math.round(box.width);
  }
  _minute() {
    clearTimeout(this._timer);
    this._tick = Date.now();
    this._timer = setTimeout(() => this._minute(), 60000 - (Date.now() % 60000) + 50);
  }
  _idle() {
    clearTimeout(this._idleTimer);
    if (this.who === 'kiosk') this._idleTimer = setTimeout(() => { this.editing = false; this._close(); this._go(this.pages[0].id); }, IDLE_MS);
  }
  _subscribe(on) {
    for (const stop of this._subs.values()) stop.then((f) => f?.()).catch(() => {});
    this._subs.clear();
    if (!on || !this._hass?.connection || !this._config) return;
    const sub = (key, msg, take) => this._subs.set(key, this._hass.connection.subscribeMessage((d) => { take(d); this.requestUpdate(); }, msg).catch(() => { this[`_${key}Failed`] = true; this.requestUpdate(); }));
    const c = this._config;
    if (this.policy.writable.has(c.shopping) && this._canShop) sub('list', { type: 'todo/item/subscribe', entity_id: c.shopping }, (d) => { this._items = d.items || []; });
    if (this.allowed.includes('weather') || this.allowed.includes('day')) sub('sky', { type: 'weather/subscribe_forecast', entity_id: c.weather, forecast_type: 'daily' }, (d) => { this._forecast = d.forecast || []; });
  }
  get _canShop() { return this.allowed.includes('shopping'); }

  // Layouts are kept per person and per kind of screen in Home Assistant, so a rearranged page follows the person.
  async _loadSaved() {
    try {
      const got = await this._hass.connection.sendMessagePromise({ type: 'frontend/get_user_data', key: DATA_KEY });
      this._saved = got?.value?.layouts || {};
      this.requestUpdate();
    } catch { /* the standard layout is fine */ }
  }
  async _save(key, cols) {
    this._saved = { ...this._saved, [key]: cols };
    this.requestUpdate();
    clearTimeout(this._saving);
    this._saving = setTimeout(async () => {
      try {
        // Read first and change only this page, so another device's newer pages are not written back to old ones.
        const got = await this._hass.connection.sendMessagePromise({ type: 'frontend/get_user_data', key: DATA_KEY });
        const layouts = { ...got?.value?.layouts, [key]: this._saved[key] };
        if (!layouts[key]) delete layouts[key];
        await this._hass.connection.sendMessagePromise({ type: 'frontend/set_user_data', key: DATA_KEY, value: { v: 1, layouts } });
      } catch { this._say('The new layout could not be saved.'); }
    }, 700);
  }
  _setPref(patch) {
    this.prefs = { ...this.prefs, ...patch };
    try { localStorage.setItem(PREF_KEY, JSON.stringify(this.prefs)); } catch { /* private window */ }
    this.requestUpdate();
  }
  _ring(old, hass) {
    const b = this._config?.doorbell;
    if (!b || !old || this.who !== 'kiosk') return;
    const was = old.states[b.event]?.state, is = hass.states[b.event]?.state;
    if (!was || was === is || ['unknown', 'unavailable'].includes(was) || !(Date.now() - Date.parse(is) < 60000)) return;
    this._open({ kind: 'bell' });
    clearTimeout(this._bell);
    this._bell = setTimeout(() => this.sheet?.kind === 'bell' && this._close(), 60000);
  }

  // ---------- doing things ----------
  st(id) { return this._hass.states[id]; }
  _fire(type, detail) { this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail })); }
  _more(entityId) { this._fire('hass-more-info', { entityId }); }
  _say(text) { this.note = text; clearTimeout(this._noteTimer); this._noteTimer = setTimeout(() => (this.note = null), 4500); }
  _settle(id) { clearTimeout(this._wait.get(id)?.timer); this._wait.delete(id); this._drag.delete(id); }

  /** Every control ends here. Locks and the garage open a sheet; Nursery and override switches ask for a second tap. */
  async _do(entity, service, { data, name, confirmed = false, wait = true } = {}) {
    const no = K.refusal({ entity, service, data, confirmed }, this._hass.states, this.policy);
    if (no === 'needs_confirm') return this._ask(entity, service, name);
    if (no) return this._say(`${name || 'That'} ${REASON[no] || 'cannot be changed here'}.`);
    this._armed = null;
    this._fire('haptic', 'light');
    if (wait) {
      clearTimeout(this._wait.get(entity)?.timer);
      this._wait.set(entity, { was: this.st(entity), timer: setTimeout(() => { this._settle(entity); this._say(`${name || 'The device'} did not answer.`); this.requestUpdate(); }, WAIT_MS) });
    }
    this.requestUpdate();
    try {
      const [domain, action] = service.split('.');
      await this._hass.callService(domain, action, { ...data, entity_id: entity });
      return true;
    } catch {
      this._settle(entity);
      this._say(`${name || 'That'} did not work. Try again.`);
      this.requestUpdate();
      return false;
    }
  }
  _ask(entity, service, name) {
    const now = Date.now(), key = `${entity}|${service}`;
    if (/^(lock|cover)\./.test(entity)) return this._open({ kind: 'door', entity, service, name });
    if (this._armed?.key === key && now - this._armed.at < ARM_MS) {
      if (now - this._armed.at < ARM_GAP_MS) return;              // a double tap is one tap
      return this._do(entity, service, { name, confirmed: true });
    }
    this._armed = { key, at: now };
    this._fire('haptic', 'warning');
    clearTimeout(this._disarm);
    this._disarm = setTimeout(() => { this._armed = null; this.requestUpdate(); }, ARM_MS);
    this.requestUpdate();
  }
  _isArmed(entity) { return this._armed?.key.startsWith(`${entity}|`); }
  _flip(entity, name) {
    const s = this.st(entity), dom = entity.split('.')[0];
    this._do(entity, dom === 'scene' ? 'scene.turn_on' : `${dom}.turn_${s?.state === 'on' ? 'off' : 'on'}`, { name });
  }
  _go(id) {
    if (this.page === id) return window.scrollTo({ top: 0, behavior: 'smooth' });
    this.page = id;
    this._armed = null;
    this._turned = true;
    window.scrollTo(0, 0);
    if (this.who !== 'kiosk') history.replaceState(history.state, '', `#${id}`);
  }
  _open(sheet) { this.sheet = sheet; this._query = ''; }
  _close() { this.shadowRoot?.querySelector('dialog')?.close(); this.sheet = null; }
  updated(changed) {
    if (changed.has('sheet') && this.sheet) {
      const d = this.renderRoot.querySelector('dialog');
      if (d && !d.open) d.showModal();
    }
  }

  // ---------- layout ----------
  get shell() { return K.shellFor(this._w, this.who, matchMedia('(pointer: coarse)').matches); }
  get _key() { return `${K.layoutKey(this.shell)}:${this.page}`; }
  _layout() {
    const page = this.pages.find((p) => p.id === this.page), key = K.layoutKey(this.shell);
    return K.resolveLayout(page.layout[key], this._saved[`${key}:${this.page}`], this.allowed);
  }
  _step(id, dir) { this._save(this._key, K.stepModule(this._layout(), id, dir)); }
  _grip(e, id) {
    e.preventDefault();
    const grip = e.currentTarget;
    this._dragging = id;
    const move = (ev) => {
      const over = this.shadowRoot.elementFromPoint(ev.clientX, ev.clientY), col = over?.closest?.('.col');
      if (!col) return;
      const cols = this._layout(), c = Number(col.dataset.col), hit = over.closest('[data-module]');
      if (hit?.dataset.module === id) return;
      const rest = cols[c].filter((x) => x !== id);
      let at = rest.length;
      if (hit) { const b = hit.getBoundingClientRect(); at = rest.indexOf(hit.dataset.module) + (ev.clientY > b.top + b.height / 2 ? 1 : 0); }
      const next = K.placeModule(cols, id, c, at);
      if (JSON.stringify(next) !== JSON.stringify(cols)) this._save(this._key, next);
    };
    const up = () => { this._dragging = null; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); this.requestUpdate(); };
    try { grip.releasePointerCapture(e.pointerId); } catch { /* not captured */ }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    this.requestUpdate();
  }

  // ---------- drawing ----------
  render() {
    if (!this.c || !this._w) return nothing;
    const look = this.prefs.look === 'auto' ? (this._hass.themes?.darkMode ? 'night' : 'light') : this.prefs.look;
    this.setAttribute('look', look);
    this.toggleAttribute('solid', !!this.prefs.solid);
    this.toggleAttribute('kiosk', this.who === 'kiosk');
    this._now = new Date(this._tick || Date.now());
    const shell = this.shell, page = this.pages.find((p) => p.id === this.page);
    const cols = K.fitColumns(this._layout(), this.editing ? 9 : K.columnsFor(shell, this._w));
    const turn = this._turned; this._turned = false;
    // The day page carries its own title, so on wide shells the heading only appears where it says something new.
    const head = shell === 'dock' || page.id !== 'today' || this.editing;
    return html`<div class="app" data-shell=${shell}>
      ${shell === 'side' ? this._side() : nothing}
      <main class="stage">
        ${head ? html`<div class="head"><h1>${this.editing ? `Arrange ${page.title}` : page.id === 'today' ? this.c.title : page.title}</h1>
          ${this.editing ? html`<button class="pill strong" @click=${() => (this.editing = false)}>Done</button>` : shell === 'dock' ? this._tools() : nothing}</div>` : nothing}
        <div class="board ${turn ? 'turn' : ''}" style="grid-template-columns:repeat(${cols.length},minmax(0,1fr))">
          ${cols.map((ids, i) => html`<div class="col" data-col=${i}>${repeat(ids, (id) => id, (id) => this._module(id, cols, i))}
            ${this.editing && !ids.length ? html`<div class="empty">Drop a card here</div>` : nothing}</div>`)}
        </div>
        ${this.editing ? this._tray(cols) : nothing}
      </main>
      ${shell === 'dock' ? html`<div class="dock">${this.pages.length > 1 ? this._tabs() : nothing}${this._add()}</div>` : shell === 'rail' ? this._rail() : nothing}
      ${this.sheet ? this._sheet() : nothing}
      <div role="status" aria-live="polite">${this.note ? html`<div class="note">${this.note}</div>` : nothing}</div>
    </div>`;
  }
  _tabs(wide) {
    const i = this.pages.findIndex((p) => p.id === this.page);
    return html`<nav class="tabs ${wide ? '' : 'glass'}" style="--n:${this.pages.length};--i:${i}" aria-label="Pages"><span class="lens"></span>
      ${this.pages.map((p) => html`<button data-page=${p.id} aria-current=${p.id === this.page ? 'page' : 'false'} @click=${() => this._go(p.id)}>${icon(p.icon)}<span>${p.title}</span></button>`)}</nav>`;
  }
  _tools() {
    return html`<div class="tools glass">
      <button data-tool="arrange" aria-label="Arrange this page" aria-pressed=${this.editing} @click=${() => (this.editing = !this.editing)}>${icon('arrange')}</button>
      <button data-tool="look" aria-label="Paper and display" @click=${() => this._open({ kind: 'look' })}>${icon('look')}</button></div>`;
  }
  get _findLabel() { return this._canShop ? 'Find or add' : 'Find'; }
  _add() { return html`<button class="round add" data-tool="find" aria-label=${this._findLabel} @click=${() => this._open({ kind: 'find' })}>${icon(this._canShop ? 'plus' : 'search')}</button>`; }
  _rail() {
    const t = K.clock(this._now).split(' ');
    return html`<div class="rail"><div class="now">${t[0]}<small class="caps">${t[1]}</small></div>${this.pages.length > 1 ? this._tabs() : nothing}${this._tools()}${this._add()}</div>`;
  }
  _side() {
    return html`<div class="side glass"><p class="brand">${this.c.title}</p>${this._tabs(true)}
      <div class="foot">
        <button class="line" data-tool="find" @click=${() => this._open({ kind: 'find' })}>${icon('search')}${this._findLabel}<kbd>⌘K</kbd></button>
        <button class="line" data-tool="arrange" aria-pressed=${this.editing} @click=${() => (this.editing = !this.editing)}>${icon('arrange')}Arrange</button>
        <button class="line" data-tool="look" @click=${() => this._open({ kind: 'look' })}>${icon('look')}Paper and display</button>
      </div></div>`;
  }
  _titleOf(id) {
    if (id.startsWith('room:')) return this.c.rooms.find((r) => r.id === id.slice(5))?.name;
    return { day: 'The day', attention: 'Worth a look', scenes: 'One tap', lights: 'Lights', climate: 'Climate', doors: 'Doors', media: 'Listening', shopping: 'Shopping', appliances: 'Appliances', weather: 'Weather', family: 'Family', cameras: 'Cameras', tonight: 'Tonight', nursery: 'Nursery', system: 'Behind the scenes' }[id];
  }
  _module(id, cols, c) {
    const kind = id.startsWith('room:') ? 'room' : id, body = this[`_m_${kind}`](id.slice(5));
    const i = cols[c].indexOf(id), title = this._titleOf(id);
    return html`<article class=${classMap({ paper: true, day: id === 'day', edit: this.editing, drag: this._dragging === id })} data-module=${id} aria-label=${title}>
      ${this.editing ? html`<div class="arr"><button class="grip" aria-label="Drag ${title}" @pointerdown=${(e) => this._grip(e, id)}>${icon('grip')}</button><b>${title}</b>
        ${[['up', i === 0], ['down', i === cols[c].length - 1], ...(cols.length > 1 ? [['left', c === 0], ['right', c === cols.length - 1]] : [])].map(([d, off]) => html`<button aria-label="Move ${title} ${d}" ?disabled=${off} @click=${() => this._step(id, d)}>${icon(d)}</button>`)}
        <button aria-label="Remove ${title}" data-remove @click=${() => this._save(this._key, K.removeModule(this._layout(), id))}>${icon('close')}</button></div>` : nothing}
      ${body}</article>`;
  }
  _tray(cols) {
    const spare = this.allowed.filter((id) => !cols.flat().includes(id));
    return html`<div class="tray"><p>${spare.length ? 'Tap a card to add it to this page.' : 'Every card is on this page.'}</p>
      <div>${spare.map((id) => html`<button class="pill" data-add=${id} @click=${() => { const l = this._layout(), s = l.reduce((a, x, i) => (x.length < l[a].length ? i : a), 0); this._save(this._key, K.placeModule(l, id, s, l[s].length)); }}>${icon('plus')}${this._titleOf(id)}</button>`)}
      ${this._saved[this._key] ? html`<button class="pill" data-reset @click=${() => this._save(this._key, undefined)}>Put back the original</button>` : nothing}</div></div>`;
  }

  // ---------- shared pieces ----------
  _head(title, side) {
    // The page heading already says it: do not print the same word twice.
    const twice = title === this.pages.find((p) => p.id === this.page).title && !this.editing;
    return twice && !side ? html`<h2 class="sr">${title}</h2>` : html`<header><h2>${twice ? html`<span class="sr">${title}</span>` : title}</h2>${side ?? nothing}</header>`;
  }
  /** One line on the page: a round mark that fills when the thing is on, a name, a detail. */
  _line({ entity, name, detail, mark, on, tone, press, label, side }) {
    const armed = this._isArmed(entity), cls = { row: true, 'is-on': !!on, 'is-wait': this._wait.has(entity), 'is-armed': armed, [`is-${tone}`]: !!tone };
    const inner = html`<span class="mark">${icon(mark)}</span><span class="txt"><b>${name}</b><small>${armed ? 'Tap again to confirm' : detail}</small></span>`;
    const stop = () => clearTimeout(this._hold?.timer);           // kept on the card: a redraw may come between press and release
    return html`<div class=${classMap(cls)} data-entity=${entity}>${press ? html`<button class="hit" aria-pressed=${on == null ? nothing : !!on} aria-label=${label ?? nothing}
        @pointerdown=${() => { stop(); const h = (this._hold = { held: false }); h.timer = setTimeout(() => { h.held = true; this._more(entity); }, HOLD_MS); }} @pointerup=${stop} @pointerleave=${stop} @pointercancel=${stop}
        @contextmenu=${(e) => e.preventDefault()} @click=${() => { stop(); const held = this._hold?.held; this._hold = null; if (!held) press(); }}>${inner}</button>` : html`<div class="hit">${inner}</div>`}${side ?? nothing}</div>`;
  }
  _lightLine(l, { slider = true, two = false } = {}) {
    const s = this.st(l.entity), off = K.offline(s), on = s?.state === 'on';
    const dims = slider && on && !off && (s.attributes.supported_color_modes || []).some((m) => m !== 'onoff');
    const pct = Math.max(1, Math.round((s?.attributes.brightness ?? 255) / 2.55));
    const line = this._line({ entity: l.entity, name: l.name, mark: 'bulb', on, tone: off ? 'off' : null, detail: off ? 'Offline' : on ? 'On' : two ? 'Off, asks twice' : 'Off', press: off ? null : () => this._flip(l.entity, l.name) });
    return dims ? html`${line}${this._slider(l.entity, pct, 1, `${l.name} brightness`, (v) => this._do(l.entity, 'light.turn_on', { data: { brightness_pct: v }, name: l.name }))}` : line;
  }
  _slider(entity, now, min, label, commit, fill) {
    const value = this._drag.get(entity) ?? now;
    return html`<div class="slide"><input type="range" min=${min} max="100" .value=${live(String(value))} aria-label=${label} style="--v:${((value - min) / (100 - min)) * 100}%${fill ? `;--fill:${fill}` : ''}"
      @input=${(e) => { this._drag.set(entity, Number(e.target.value)); this.requestUpdate(); }} @change=${(e) => { const v = Number(e.target.value); if (v === now) { this._drag.delete(entity); this.requestUpdate(); } else commit(v); }}><output>${value}%</output></div>`;
  }

  // ---------- modules ----------
  _m_day() {
    const { c, _now: now } = this, info = K.dayInfo(now), sky = this.st(c.weather), shop = this._canShop;
    const open = this._items.filter((i) => i.status === 'needs_action').length;
    const line = c.personas[this.who].line || K.houseLine(c, this._hass.states);
    return html`<p class="caps">Today</p>
      <div class="date"><span class="num">${now.getDate()}</span>
        <span class="wk"><b>${now.toLocaleDateString('en-US', { weekday: 'long' })}</b><span class="caps">${now.toLocaleDateString('en-US', { month: 'long' })}</span></span>
        ${K.offline(sky) ? nothing : html`<span class="sky"><b>${icon(skyIcon(sky.state))}${Math.round(sky.attributes.temperature)}°</b><small class="quiet">${skyWord(sky.state)}</small></span>`}</div>
      <div class="dash"></div><p class="motto">${line}</p>
      ${shop ? html`<div class="split" role="tablist">${[['hours', 'Prayer times'], ['list', `Shopping${open ? ` ${open}` : ''}`]].map(([id, label]) => html`<button role="tab" class="caps" data-tab=${id} aria-selected=${this.tab === id} @click=${() => (this.tab = id)}><span>${label}</span></button>`)}</div>` : html`<div class="split"></div>`}
      ${shop && this.tab === 'list' ? this._list() : this._hours()}
      <p class="fold"><span class="caps">Week ${info.week}</span><span class="caps">Day ${info.day}</span><span class="caps">${now.getFullYear()}</span></p>`;
  }
  _hours() {
    const { c, _now: now } = this, items = K.timeline(c.prayers, this._hass.states, c.next_prayer, now);
    if (!items.length) return html`<p class="quiet">Prayer times are not available right now.</p>`;
    const cut = items.findIndex((i) => !i.past), at = cut < 0 ? items.length : cut;
    const row = (i) => html`<li class=${classMap({ past: i.past, next: !!i.next, minor: !!i.minor })}><time>${K.clock(i.at)}</time><i></i><b>${i.name}${i.tomorrow ? ' tomorrow' : ''}</b>${i.next ? html`<span class="quiet">in ${K.span((i.at - now) / 60000)}</span>` : nothing}</li>`;
    return html`<ul class="hours">${items.slice(0, at).map(row)}<li class="now" aria-label="Now"><time>${K.clock(now)}</time><i></i><hr></li>${items.slice(at).map(row)}</ul>`;
  }
  _list() {
    if (this._listFailed) return html`<p class="quiet">The shopping list could not be loaded.</p>`;
    // Bought items stay on the page, crossed out, until it is reloaded: a wrong tap can be undone.
    const shown = this._items.filter((i) => i.status === 'needs_action' || this._ticked.has(i.uid)), list = this.c.shopping;
    const toggle = (i) => { this._ticked.add(i.uid); this._do(list, 'todo.update_item', { data: { item: i.uid, status: i.status === 'completed' ? 'needs_action' : 'completed' }, name: i.summary, wait: false }); };
    return html`${shown.length ? html`<ul>${repeat(shown, (i) => i.uid, (i) => { const done = i.status === 'completed'; return html`<li><button class="tick ${done ? 'done' : ''}" role="checkbox" aria-checked=${done} @click=${() => toggle(i)}><i>${icon('check')}</i><span>${i.summary}</span></button></li>`; })}</ul>`
      : html`<p class="quiet">Nothing to buy. Add the first item below.</p>`}
      <form class="entry" @submit=${(e) => { e.preventDefault(); const f = e.target.elements.item; if (f.value.trim()) this._addItem(f.value).then((ok) => { if (ok) f.value = ''; }); }}>
        <input name="item" placeholder="Add an item" aria-label="Add an item to the shopping list" autocomplete="off" enterkeyhint="done"><button class="round" aria-label="Add item">${icon('plus')}</button></form>`;
  }
  _addItem(text) { return this._do(this.c.shopping, 'todo.add_item', { data: { item: text.trim() }, name: 'The shopping list', wait: false }); }
  _m_shopping() { const n = this._items.filter((i) => i.status === 'needs_action').length; return html`${this._head('Shopping', html`<span class="quiet">${n ? `${n} to buy` : ''}</span>`)}${this._list()}`; }
  _m_attention() {
    const items = K.attentionItems(this.c, this._hass.states);
    return html`${this._head('Worth a look')}${items.length ? items.map((i) => html`<div class="row is-bad"><button class="hit" @click=${() => this._more(i.entity)}><span class="mark">${icon('alert')}</span><span class="txt"><b>${i.text}</b></span></button></div>`) : html`<p class="quiet">Nothing needs you right now.</p>`}`;
  }
  _m_scenes() {
    return html`${this._head('One tap')}<div class="taps">${this.c.scenes.map((s) => html`<button data-entity=${s.entity} class=${this._wait.has(s.entity) ? 'is-wait' : ''} ?disabled=${K.offline(this.st(s.entity))} @click=${async () => { if (await this._do(s.entity, 'scene.turn_on', { name: s.name })) this._say(`${s.name}: done.`); }}>${icon(s.icon)}${s.name}</button>`)}</div>`;
  }
  _m_lights() {
    const rooms = this.c.rooms.filter((r) => !r.nursery), isOn = (l) => this.st(l.entity)?.state === 'on', total = rooms.flatMap((r) => r.lights).filter(isOn).length;
    return html`${this._head('Lights', total ? html`<button class="link" data-entity=${this.c.lights_off} @click=${() => this._do(this.c.lights_off, 'scene.turn_on', { name: 'Lights off' })}>Turn off indoors</button>` : html`<span class="quiet">All off</span>`)}
      ${rooms.map((r) => { const n = r.lights.filter(isOn).length, off = K.offline(this.st(r.group)); return this._line({ entity: r.group, name: r.name, mark: 'bulb', on: n > 0, tone: off ? 'off' : null, detail: off ? 'Offline' : !n ? 'Off' : r.lights.length === 1 ? 'On' : n === r.lights.length ? 'All on' : `${n} of ${r.lights.length} on`, press: off ? null : () => this._flip(r.group, r.name) }); })}`;
  }
  _m_room(id) {
    const r = this.c.rooms.find((x) => x.id === id), on = this.st(r.group)?.state === 'on';
    return html`${this._head(r.name, r.lights.length > 1 && !K.offline(this.st(r.group)) ? html`<button class="link" data-entity=${r.group} @click=${() => this._flip(r.group, r.name)}>${on ? 'All off' : 'All on'}</button>` : nothing)}${r.lights.map((l) => this._lightLine(l))}`;
  }
  _m_nursery() {
    const r = this.c.rooms.find((x) => x.nursery);
    return html`${this._head('Nursery', html`<span class="quiet">Every button asks twice</span>`)}${r.lights.map((l) => this._lightLine(l, { slider: false, two: true }))}
      <div class="twice">${(r.extras || []).map((x) => { const s = this.st(x.entity), off = K.offline(s), scene = x.entity.startsWith('scene.'), on = !scene && s?.state === 'on'; return this._line({ entity: x.entity, name: x.name, mark: x.icon, on: scene ? null : on, tone: off ? 'off' : null, detail: off ? 'Offline' : x.note || (scene ? 'Sets the lamps' : on ? 'On' : 'Off'), press: off ? null : () => this._flip(x.entity, x.name) }); })}</div>`;
  }
  _m_climate() {
    return html`${this._head('Climate')}${this.c.climate.map((t) => this._therm(t))}`;
  }
  _therm(t) {
    const s = this.st(t.entity), a = s?.attributes || {};
    if (K.offline(s)) return html`<div class="therm">${this._line({ entity: t.entity, name: t.name, mark: 'thermo', tone: 'off', detail: 'Offline' })}</div>`;
    const band = s.state === 'heat_cool' && a.target_temp_low != null ? this._bands[t.entity] || { low: a.target_temp_low, high: a.target_temp_high } : null;
    const hold = K.holdUntil(this.st(t.hold), this._now), [lo, hi] = this.c.climate_limits || [60, 84], at = (v) => 3 + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * 94, x = (v) => `${at(v)}%`;
    const step = (which, d) => {
      const next = K.stepBand(band, which, d, [lo, hi]);
      if (!next) return this._say(`Heat and cool stay at least ${K.BAND_GAP}° apart, between ${lo}° and ${hi}°.`);
      this._bands[t.entity] = next;
      this._fire('haptic', 'selection');
      clearTimeout(this._bands[`${t.entity}:t`]);
      // Several taps become one change: it is sent when the taps stop.
      this._bands[`${t.entity}:t`] = setTimeout(async () => {
        const clear = () => { if (this._bands[t.entity] === next) { delete this._bands[t.entity]; this.requestUpdate(); } }, was = this.st(t.entity).attributes;
        if (next.low === was.target_temp_low && next.high === was.target_temp_high) return clear();
        await this._do(t.entity, 'climate.set_temperature', { data: { target_temp_low: next.low, target_temp_high: next.high }, name: t.name });
        setTimeout(clear, 4000);
      }, 1200);
      this.requestUpdate();
    };
    const stepper = (which, label, cls) => html`<div class="stepper ${cls}"><button aria-label="${t.name} ${label.toLowerCase()} down" data-step="${which}-" @click=${() => step(which, -1)}>${icon('minus')}</button><span>${label}<b>${Math.round(band[which])}°</b></span><button aria-label="${t.name} ${label.toLowerCase()} up" data-step="${which}+" @click=${() => step(which, 1)}>${icon('plus')}</button></div>`;
    return html`<div class="therm" data-entity=${t.entity}><button class="top" @click=${() => this._more(t.entity)}><span class="txt"><b>${t.name}</b><small>${hold ? `Your change holds until ${K.clock(hold)}` : band ? 'Heats and cools by itself' : K.human(s.state)}</small></span><span class="deg">${Math.round(a.current_temperature)}°</span></button>
      ${band ? html`<svg class="ruler" role="img" aria-label="Now ${Math.round(a.current_temperature)}°, kept between ${band.low}° and ${band.high}°">
        <rect x=${x(band.low)} y="5" width="${at(band.high) - at(band.low)}%" height="14" rx="3" fill="var(--well)"/>
        ${Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((v) => svg`<line class=${v % 5 ? 't' : 't t5'} x1=${x(v)} x2=${x(v)} y1="19" y2=${v % 5 ? 14 : 9}/>${v % 5 ? nothing : svg`<text x=${x(v)} y="34">${v}</text>`}`)}
        <line x1=${x(band.low)} x2=${x(band.low)} y1="2" y2="21" stroke="var(--heat)" stroke-width="2.5" stroke-linecap="round"/><line x1=${x(band.high)} x2=${x(band.high)} y1="2" y2="21" stroke="var(--cool)" stroke-width="2.5" stroke-linecap="round"/>
        <svg x=${x(a.current_temperature)} overflow="visible"><path d="M-5 -3h10l-5 8z" fill="var(--ink)"/></svg></svg>
        <div class="steps">${stepper('low', 'Heat to', 'heat')}${stepper('high', 'Cool to', 'cool')}</div>` : html`<p class="quiet">Tap the name to change the mode.</p>`}</div>`;
  }
  _m_doors() {
    return html`${this._head('Doors')}${this.c.doors.map((d) => {
      const v = K.doorView(d, this._hass.states), lock = d.entity.startsWith('lock.'), battery = this.st(d.battery)?.state;
      return this._line({ entity: d.entity, name: d.name, mark: lock ? (v.secure ? 'lock' : 'unlock') : v.secure ? 'garage' : 'garageopen', tone: v.offline ? 'off' : v.secure ? 'good' : 'bad', detail: `${v.word}${battery > 0 && battery < 20 ? `, battery ${Math.round(battery)}%` : ''}`,
        side: v.action ? html`<button class="pill" data-door=${v.action} aria-label="${K.human(v.action)} ${d.name.toLowerCase()}" @click=${() => this._do(d.entity, K.DOOR_SERVICE[v.action], { name: d.name })}>${K.human(v.action)}</button>` : nothing });
    })}`;
  }
  _picture(id) { const p = this.st(id)?.attributes.entity_picture; return p ? this._hass.hassUrl(`${p}${p.includes('?') ? '&' : '?'}t=${Math.floor(this._tick / 60000)}`) : null; }
  _shot(x) {
    const src = this._picture(x.entity), bad = this._noPicture?.has(x.entity);
    return html`<button class="shot" data-entity=${x.entity} aria-label="Open ${x.name} live view" @click=${() => this._more(x.entity)}>${src && !bad ? html`<img src=${src} alt="Latest picture from ${x.name}" @error=${() => { (this._noPicture ??= new Set()).add(x.entity); this.requestUpdate(); }}>` : html`<span class="blank">No still picture. Tap for live.</span>`}<span class="cap"><b>${x.name}</b><span class="quiet">Tap for live</span></span></button>`;
  }
  _m_cameras() { return html`${this._head('Cameras')}${this.c.cameras.map((x) => this._shot(x))}`; }
  _m_media() {
    return html`${this._head('Listening')}${this.c.media.map((m) => {
      const s = this.st(m.entity), off = K.offline(s), a = s?.attributes || {}, playing = s?.state === 'playing', ready = ['playing', 'paused'].includes(s?.state);
      const vol = Math.round((a.volume_level ?? 0) * 100);
      return html`${this._line({ entity: m.entity, name: m.name, mark: m.icon || 'speaker', on: playing ? true : null, tone: off ? 'off' : null, detail: off ? 'Offline' : ready && a.media_title ? [a.media_title, a.media_artist].filter(Boolean).join(', ') : ['idle', 'standby', 'on'].includes(s.state) ? 'Nothing playing' : K.human(s.state),
        side: ready ? html`<button class="round" aria-label="${playing ? 'Pause' : 'Play'} ${m.name}" @click=${() => this._do(m.entity, 'media_player.media_play_pause', { name: m.name })}>${icon(playing ? 'pause' : 'play')}</button>` : nothing })}
        ${!off && a.volume_level != null && s.state !== 'off' ? this._slider(m.entity, vol, 0, `${m.name} volume`, (v) => this._do(m.entity, 'media_player.volume_set', { data: { volume_level: v / 100 }, name: m.name }), 'var(--clay)') : nothing}`;
    })}`;
  }
  _m_appliances() {
    return html`${this._head('Appliances')}${this.c.appliances.map((a) => { const v = K.applianceView(a, this._hass.states, +this._now); return html`<div class="fact ${v.phase === 'error' ? 'err' : v.phase === 'active' || v.phase === 'done' ? 'hot' : ''}"><b>${a.name}</b><span>${v.text}</span></div>`; })}`;
  }
  _m_weather() {
    const s = this.st(this.c.weather);
    if (K.offline(s)) return html`${this._head('Weather')}<p class="quiet">The forecast is offline.</p>`;
    const days = (this._forecast || []).slice(0, 5), a = s.attributes;
    return html`${this._head('Weather')}<div class="wx">${icon(skyIcon(s.state))}<b>${Math.round(a.temperature)}°</b><span class="txt"><span>${skyWord(s.state)}</span><small>Wind ${Math.round(a.wind_speed)} ${a.wind_speed_unit}, humidity ${Math.round(a.humidity)}%</small></span></div>
      ${days.length ? html`<ul class="days">${days.map((d, i) => html`<li><span class="quiet">${i ? new Date(d.datetime).toLocaleDateString('en-US', { weekday: 'short' }) : 'Today'}</span>${icon(skyIcon(d.condition))}<b>${Math.round(d.temperature)}°</b><span class="quiet">${d.templow == null ? '' : `${Math.round(d.templow)}°`}</span></li>`)}</ul>` : html`<p class="quiet">${this._skyFailed ? 'The forecast could not be loaded.' : 'Loading the forecast.'}</p>`}`;
  }
  _m_family() {
    return html`${this._head('Family')}${this.c.people.map((p) => { const s = this.st(p.entity), at = s?.state, home = at === 'home', b = Number.parseFloat(this.st(p.battery)?.state); return this._line({ entity: p.entity, name: p.name, mark: 'person', tone: home ? 'good' : null, detail: `${home ? 'Home' : at === 'not_home' ? 'Away' : !at || ['unknown', 'unavailable'].includes(at) ? 'Location unknown' : at}${Number.isFinite(b) ? `, phone at ${b}%` : ''}` }); })}`;
  }
  _m_tonight() {
    return html`${this._head('Tonight', html`<span class="quiet">Asks twice</span>`)}${this.c.overrides.map((o) => { const s = this.st(o.entity), off = K.offline(s), on = s?.state === 'on'; return this._line({ entity: o.entity, name: o.name, mark: o.icon, on, tone: off ? 'off' : null, detail: off ? 'Offline' : on ? 'On' : 'Off', press: off ? null : () => this._flip(o.entity, o.name) }); })}`;
  }
  _m_system() {
    return html`${this._head('Behind the scenes')}${this.c.system.map((x) => { const s = this.st(x.entity), n = Number.parseFloat(s?.state); return html`<div class="fact"><b>${x.name}</b><span>${K.offline(s) ? 'Offline' : x[s.state] ?? (Number.isFinite(n) ? `${Math.round(n)}${s.attributes.unit_of_measurement ?? ''}` : K.human(s.state))}</span></div>`; })}`;
  }

  // ---------- sheets ----------
  _sheet() {
    const s = this.sheet, body = { door: () => this._doorSheet(s), find: () => this._findSheet(), look: () => this._lookSheet(), bell: () => this._bellSheet() }[s.kind]();
    return html`<dialog class=${s.kind} @close=${() => (this.sheet = null)} @click=${(e) => { if (e.target === e.currentTarget) this._close(); }}><div class="sheet">${body}</div></dialog>`;
  }
  _doorSheet({ entity, service, name }) {
    const verb = K.human(Object.keys(K.DOOR_SERVICE).find((k) => K.DOOR_SERVICE[k] === service)), thing = name.toLowerCase(), v = K.doorView(this.c.doors.find((d) => d.entity === entity), this._hass.states);
    return html`<h2>${verb} the ${thing}?</h2><p class="quiet">Right now: ${v.word.toLowerCase()}.</p><div class="btns">
      <button class="pill ${['Unlock', 'Open'].includes(verb) ? 'danger' : 'strong'}" data-confirm @click=${() => { this._close(); this._do(entity, service, { name, confirmed: true }); }}>${verb} the ${thing}</button>
      <button class="pill" autofocus @click=${() => this._close()}>Cancel</button></div>`;
  }
  _findSheet() {
    const q = this._query.trim().toLowerCase(), c = this.c;
    const lights = c.rooms.filter((r) => !r.nursery && (this.allowed.includes('lights') || this.allowed.includes(`room:${r.id}`))).flatMap((r) => r.lights.map((l) => ({ ...l, room: r.name })));
    const hit = (...t) => q.split(/\s+/).every((w) => t.join(' ').toLowerCase().includes(w));
    const found = q ? lights.filter((l) => hit(l.name, l.room, 'light')).slice(0, 6) : [];
    const scenes = this.allowed.includes('scenes') ? c.scenes.filter((s) => !q || hit(s.name)) : [], pages = q ? this.pages.filter((p) => hit(p.title)) : [];
    const add = async () => { const t = this._query.trim(); if (await this._addItem(t)) { this._close(); this._say(`${t} is on the shopping list.`); } };
    const canAdd = this._canShop && q;
    return html`<h2 class="sr">${this._findLabel}</h2><form class="field" @submit=${(e) => { e.preventDefault(); if (canAdd && !found.length && !scenes.length && !pages.length) add(); }}>${icon('search')}
      <input autofocus autocomplete="off" aria-label=${this._findLabel} placeholder=${this._canShop ? 'Find a light, or add to shopping' : 'Find a light'} .value=${live(this._query)} @input=${(e) => { this._query = e.target.value; this.requestUpdate(); }}><button type="button" class="round" aria-label="Close" @click=${() => this._close()}>${icon('close')}</button></form>
      <div class="found">${found.map((l) => this._lightLine({ ...l, name: `${l.room}, ${l.name.toLowerCase()}` }, { slider: false }))}
      ${pages.map((p) => html`<div class="row"><button class="hit" @click=${() => { this._close(); this._go(p.id); }}><span class="mark">${icon(p.icon)}</span><span class="txt"><b>${p.title}</b><small>Open the page</small></span></button></div>`)}
      ${scenes.map((s) => this._line({ entity: s.entity, name: s.name, mark: s.icon, detail: 'One tap', press: () => { this._close(); this._do(s.entity, 'scene.turn_on', { name: s.name }); } }))}
      ${canAdd ? html`<div class="row"><button class="hit" data-additem @click=${add}><span class="mark">${icon('basket')}</span><span class="txt"><b>Add “${this._query.trim()}”</b><small>To the shopping list</small></span></button></div>` : nothing}
      ${q && !found.length && !scenes.length && !pages.length && !canAdd ? html`<p class="quiet">No light has that name.</p>` : nothing}</div>`;
  }
  _lookSheet() {
    const seg = [['light', 'Paper'], ['night', 'Night'], ['auto', 'Match device']];
    return html`<h2>Paper and display</h2><div class="opt" style="flex-wrap:wrap;padding:10px 0"><span>Page</span><div class="seg">${seg.map(([id, l]) => html`<button data-look=${id} aria-pressed=${this.prefs.look === id} @click=${() => this._setPref({ look: id })}>${l}</button>`)}</div></div>
      <div class="opt"><span class="txt"><span>Solid controls</span><small class="quiet">No see-through glass on the bar and buttons</small></span><button class="pill" data-solid aria-pressed=${!!this.prefs.solid} @click=${() => this._setPref({ solid: !this.prefs.solid })}>${this.prefs.solid ? 'On' : 'Off'}</button></div>
      <div class="btns"><button class="pill" @click=${() => { this._close(); this.editing = true; }}>${icon('arrange')}Arrange this page</button><button class="pill strong" @click=${() => this._close()}>Done</button></div><p class="quiet" style="text-align:center;margin-top:14px">Paper ${K.VERSION}</p>`;
  }
  _bellSheet() {
    const b = this._config.doorbell;
    return html`<h2>Someone is at the door</h2>${this._shot({ entity: b.camera, name: 'Front door' })}<div class="btns"><button class="pill strong" autofocus @click=${() => this._close()}>Close</button></div>`;
  }
}

if (!customElements.get('habib-paper')) customElements.define('habib-paper', HabibPaper);
(window.customCards ??= []).push({ type: 'habib-paper', name: 'Paper', description: 'Modular paper control centre' });
