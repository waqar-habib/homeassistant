// Paper: a modular control centre for Home Assistant. One Lovelace card (custom:habib-paper) in a panel view.
// No build step. Bump VERSION in core.js, the ?v= below and the resource URL together: /local is cached for 31 days.
import { LitElement, html, nothing, classMap, live, repeat } from './lit-3.3.3.js';
import * as K from './core.js?v=1.2.1';
import { styles } from './styles.js?v=1.2.1';
import { icon, skyIcon, skyWord } from './icons.js?v=1.2.1';

const DATA_KEY = 'habib_paper', PREF_KEY = 'habib-paper';
const ARM_MS = 4000, ARM_GAP_MS = 350, WAIT_MS = 10000, IDLE_MS = 120000, HOLD_MS = 500, LIVE_MS = 30000, FRAME_KEY = 'habib-paper-frame:';
const REASON = { offline: 'is offline', nursery_inside: 'includes the Nursery, so it is blocked', never_show: 'is not available here', not_allowed: 'is not available here' };

// Fonts have to be declared on the document: @font-face is ignored inside a shadow root.
if (!document.getElementById('habib-paper-fonts')) {
  const at = (f) => new URL(`./fonts/${f}`, import.meta.url).href;
  document.head.append(Object.assign(document.createElement('style'), { id: 'habib-paper-fonts', textContent: `
@font-face{font-family:'Paper Serif';src:url(${at('newsreader-opsz.woff2')}) format('woff2');font-weight:200 800;font-display:swap}
@font-face{font-family:'Paper Serif';src:url(${at('newsreader-italic.woff2')}) format('woff2');font-weight:200 800;font-style:italic;font-display:swap}
@font-face{font-family:'Paper Sans';src:url(${at('hanken-grotesk.woff2')}) format('woff2');font-weight:100 900;font-display:swap}` }));
}
const sameDate = (at) => new Date(at).toDateString() === new Date().toDateString();
const readPrefs = () => { try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch { return {}; } };

class HabibPaper extends LitElement {
  static styles = styles;
  static properties = { page: {}, editing: {}, sheet: {}, note: {}, _tick: {}, _w: {} };

  constructor() {
    super();
    this.page = location.hash.slice(1);
    this.editing = false;
    this.prefs = { look: 'light', solid: false, ...readPrefs() };
    this._w = 0;
    this._saved = {};
    this._seen = {};
    this._todo = [];
    this._items = [];
    this._ticked = new Set();
    this._armed = null;
    this._wait = new Map();
    this._drag = new Map();
    this._bands = {};
    this._subs = new Map();
    this._query = '';
    this._live = new Map();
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
    if (old && old.themes !== hass.themes) requestAnimationFrame(() => { if (this.isConnected) { this._chrome(false); this._chrome(true); } });
    if (this.isConnected && old?.connection !== hass.connection) this._subscribe(true);
    // Home Assistant sends every state change in the house; only redraw for the entities on these pages.
    if (old && old.themes === hass.themes && !this._watched.some((id) => old.states[id] !== hass.states[id])) return;
    for (const [id, w] of this._wait) if (hass.states[id] !== w.was) this._settle(id);
    for (const l of this._live.values()) if (l.card) l.card.hass = hass;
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
    this._measure();                                               // draw at once, without waiting for the first frame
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
    this._stopAll();
    this._chrome(false);
  }
  _measure() {
    const box = this.getBoundingClientRect();
    // How much of the screen Home Assistant's own bar takes. Read once per size change, at any scroll position.
    this.style.setProperty('--top', `${Math.max(0, Math.round(box.top + window.scrollY))}px`);
    if (Math.round(box.width) !== this._w) this._w = Math.round(box.width);
  }
  /** Home Assistant's top bar and the strips around the page take the paper colour while Paper is on screen, and get their own back after.
      Dialogs hang under <home-assistant>, so that element keeps the original page colour. */
  _chrome(on) {
    const root = document.documentElement, app = document.querySelector('home-assistant'), hass = this._hass, BG = '--primary-background-color';
    if (!on) {
      for (const [el, k, v] of this._bar || []) v ? el.style.setProperty(k, v) : el.style.removeProperty(k);
      if (this._bar) hass?.auth?.external?.fireMessage?.({ type: 'theme-update' });
      this._bar = null;
      this._barLook = null;
      return;
    }
    const look = this.getAttribute('look');
    if (!look || this._barLook === look) return;
    if (this._bar) this._chrome(false);
    this._barLook = look;
    let host = this;                                               // the dashboard frame around this card
    while (host && host.localName !== 'hui-root') host = host.parentNode?.host || host.parentNode || null;
    const own = getComputedStyle(this), paper = own.getPropertyValue('--canvas').trim(), ink = own.getPropertyValue('--ink').trim(), was = getComputedStyle(root).getPropertyValue(BG).trim();
    this._bar = [];
    const set = (el, k, v) => { if (!el || !v) return; this._bar.push([el, k, el.style.getPropertyValue(k)]); el.style.setProperty(k, v); };
    if (app) set(app, BG, was);
    if (host?.style) set(host, BG, paper);
    set(root, BG, paper);
    set(root, '--app-header-background-color', paper);
    set(root, '--app-header-text-color', ink);
    set(root, '--app-header-border-bottom', '1px solid transparent');
    set(root, '--bar-box-shadow', `0 6px 12px 2px ${paper}`);      // cards fade out under the bar instead of being cut
    hass?.auth?.external?.fireMessage?.({ type: 'theme-update' });  // the phone app recolours its status bar and bottom strip on this message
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
    if (this.allowed.includes('weather') || this.allowed.includes('date')) sub('sky', { type: 'weather/subscribe_forecast', entity_id: c.weather, forecast_type: 'daily' }, (d) => { this._forecast = d.forecast || []; });
  }
  get _canShop() { return this.allowed.includes('shopping'); }

  // Layouts are kept per person and per kind of screen in Home Assistant, so a rearranged page follows the person.
  async _loadSaved() {
    try {
      const got = await this._hass.connection.sendMessagePromise({ type: 'frontend/get_user_data', key: DATA_KEY });
      this._saved = got?.value?.layouts || {};
      this._seen = got?.value?.seen || {};
      this._chosen = got?.value?.favorites;
      this.requestUpdate();
    } catch { /* the standard layout is fine */ }
  }
  _save(key, cols) {
    this._saved = { ...this._saved, [key]: cols };
    const seen = this.pages.find((p) => p.id === this.page).added || [];
    this._seen = { ...this._seen, [key]: seen };                    // a card removed after this stays removed
    this._store((v) => { v.layouts = { ...v.layouts, [key]: cols }; v.seen = { ...v.seen, [key]: seen }; if (!cols) { delete v.layouts[key]; delete v.seen[key]; } });
  }
  _store(change) {
    this._todo.push(change);
    this.requestUpdate();
    clearTimeout(this._saving);
    this._saving = setTimeout(async () => {
      const todo = this._todo.splice(0);
      try {
        // Read first and change only what was touched, so another device's newer pages are not written back to old ones.
        const got = await this._hass.connection.sendMessagePromise({ type: 'frontend/get_user_data', key: DATA_KEY }), value = { ...got?.value, v: 1 };
        todo.forEach((f) => f(value));
        await this._hass.connection.sendMessagePromise({ type: 'frontend/set_user_data', key: DATA_KEY, value });
      } catch { this._say('That change could not be saved.'); }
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
    this._stopAll();
    this.page = id;
    this._armed = null;
    this._turned = true;
    window.scrollTo(0, 0);
    if (this.who !== 'kiosk') history.replaceState(history.state, '', `#${id}`);
  }
  _open(sheet) { this.sheet = sheet; this._query = ''; }
  _close() { if (this.sheet?.kind === 'bell') this._stopAll(); this.shadowRoot?.querySelector('dialog')?.close(); this.sheet = null; }
  updated(changed) {
    if (changed.has('sheet') && this.sheet) {
      const d = this.renderRoot.querySelector('dialog');
      if (d && !d.open) d.showModal();
    }
    this._chrome(this.isConnected);
    // A camera without still pictures starts by itself, once per visit to the page it is on.
    const cams = this.editing ? [] : this.c?.cameras.filter((x) => x.live_only && this.renderRoot.querySelector(`[data-camera="${x.entity}"]`)) || [], visit = cams.length ? `${this.page}|${this.sheet?.kind === 'bell'}` : null;
    if (visit !== this._visit) { this._visit = visit; cams.forEach((x) => this._play(x)); }
  }

  // ---------- layout ----------
  get size() { return this.prefs.size || K.sizeFor(this.who, matchMedia('(pointer: coarse)').matches, Math.min(innerWidth, innerHeight)); }
  get shell() { return K.shellFor(this._w, this.who, matchMedia('(pointer: coarse)').matches); }
  get _key() { return `${K.layoutKey(this.shell)}:${this.page}`; }
  _layout() {
    const page = this.pages.find((p) => p.id === this.page), key = K.layoutKey(this.shell);
    const name = `${key}:${this.page}`, seen = this._seen[name] || [];
    return K.resolveLayout(page.layout[key], this._saved[name], this.allowed, (page.added || []).filter((id) => !seen.includes(id)));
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
    this.style.setProperty('--s', this.size);
    this.toggleAttribute('solid', !!this.prefs.solid);
    this.toggleAttribute('kiosk', this.who === 'kiosk');
    this._now = new Date(this._tick || Date.now());
    const shell = this.shell, page = this.pages.find((p) => p.id === this.page);
    const cols = K.fitColumns(this._layout(), this.editing ? 9 : K.columnsFor(shell, this._w, this.size));
    const turn = this._turned; this._turned = false;
    const head = page.id !== 'today' || this.editing;                // the date card is Today's heading
    return html`<div class="app" data-shell=${shell}>
      ${shell === 'side' ? this._side() : nothing}
      <main class="stage">
        ${head ? html`<div class="head"><h1>${this.editing ? `Arrange ${page.title}` : page.title}</h1>
          ${this.editing ? html`<button class="pill strong" data-done @click=${() => (this.editing = false)}>Done</button>` : nothing}</div>` : nothing}
        <div class="board ${turn ? 'turn' : ''}" style="grid-template-columns:repeat(${cols.length},minmax(0,1fr))">
          ${cols.map((ids, i) => html`<div class="col" data-col=${i}>${repeat(ids, (id) => id, (id) => this._module(id, cols, i))}
            ${this.editing && !ids.length ? html`<div class="empty">Drop a card here</div>` : nothing}</div>`)}
        </div>
        ${this.editing ? this._tray(cols) : shell === 'dock' ? this._foot() : nothing}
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
  /** Phones: the page tools sit under the last card, out of the way of the daily ones. */
  _foot() {
    return html`<div class="pagefoot"><button class="pill" data-tool="arrange" @click=${() => { this.editing = true; window.scrollTo(0, 0); }}>${icon('arrange')}Arrange</button><button class="pill" data-tool="look" @click=${() => this._open({ kind: 'look' })}>${icon('look')}Display</button></div>`;
  }
  get _findLabel() { return this._canShop ? 'Find or add' : 'Find'; }
  _add() { return html`<button class="round add" data-tool="find" aria-label=${this._findLabel} @click=${() => this._open({ kind: 'find' })}>${icon(this._canShop ? 'plus' : 'search')}</button>`; }
  _rail() {
    const t = K.clock(this._now).split(' ');
    return html`<div class="rail"><div class="now">${t[0]}<small class="caps">${t[1]}</small></div>${this.pages.length > 1 ? this._tabs() : nothing}${this._tools()}${this._add()}</div>`;
  }
  _side() {
    return html`<div class="side glass">${this._tabs(true)}
      <div class="foot">
        <button class="line" data-tool="find" @click=${() => this._open({ kind: 'find' })}>${icon('search')}${this._findLabel}<kbd>⌘K</kbd></button>
        <button class="line" data-tool="arrange" aria-pressed=${this.editing} @click=${() => (this.editing = !this.editing)}>${icon('arrange')}Arrange</button>
        <button class="line" data-tool="look" @click=${() => this._open({ kind: 'look' })}>${icon('look')}Paper and display</button>
      </div></div>`;
  }
  _titleOf(id) {
    if (id.startsWith('room:')) return this.c.rooms.find((r) => r.id === id.slice(5))?.name;
    return { date: 'Date and weather', prayers: 'Prayer times', favorites: 'Favorites', attention: 'Worth a look', scenes: 'One tap', lights: 'Lights', climate: 'Climate', doors: 'Doors', media: 'Listening', shopping: 'Shopping', appliances: 'Appliances', weather: 'Weather', family: 'Family', cameras: 'Cameras', tonight: 'Tonight', nursery: 'Nursery', system: 'Behind the scenes' }[id];
  }
  _module(id, cols, c) {
    const kind = id.startsWith('room:') ? 'room' : id, shut = this._isFolded(id);
    this._at = id;                                                 // _head and _foldButton draw for this card
    const body = shut ? this._folded(id) : this[`_m_${kind}`](id.slice(5));
    const i = cols[c].indexOf(id), title = this._titleOf(id);
    const pinned = id === K.PINNED && this.page === 'today' && c === 0, lead = cols[c][0] === K.PINNED && this.page === 'today' && c === 0;
    return html`<article class=${classMap({ paper: true, shut, edit: this.editing, drag: this._dragging === id })} data-module=${id} aria-label=${title}>
      ${this.editing && pinned ? html`<div class="arr"><b>${title}</b><span class="quiet">Stays on top</span></div>` : this.editing ? html`<div class="arr"><button class="grip" aria-label="Drag ${title}" @pointerdown=${(e) => this._grip(e, id)}>${icon('grip')}</button><b>${title}</b>
        ${[['up', i === (lead ? 1 : 0)], ['down', i === cols[c].length - 1], ...(cols.length > 1 ? [['left', c === 0], ['right', c === cols.length - 1]] : [])].map(([d, off]) => html`<button aria-label="Move ${title} ${d}" ?disabled=${off} @click=${() => this._step(id, d)}>${icon(d)}</button>`)}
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
    return html`<header><h2>${twice ? html`<span class="sr">${title}</span>${side ? nothing : html`<span class="quiet">${{ climate: 'Now', weather: 'Now' }[this._at] || this._brief(this._at).text}</span>`}` : title}</h2>${side ?? nothing}${this._foldButton(title)}</header>`;
  }
  // A folded card keeps its name and one line of news. Remembered on this device, per page.
  _isFolded(id) { return (this.prefs.folded || []).includes(`${this.page}/${id}`); }
  _fold(id) {
    const key = `${this.page}/${id}`, was = this.prefs.folded || [], shut = was.includes(key);
    if (id === 'cameras') this._stopAll();
    this._fire('haptic', 'selection');
    this._setPref({ folded: shut ? was.filter((k) => k !== key) : [...was, key] });
  }
  _foldButton(title, shut = false) {
    const id = this._at;
    return this.editing ? nothing : html`<button class="fold" data-fold=${id} aria-expanded=${!shut} aria-label="${title}: ${shut ? 'open' : 'fold'} this card" @click=${() => this._fold(id)}>${icon('chev')}</button>`;
  }
  _folded(id) {
    const b = this._brief(id), title = b.title || this._titleOf(id);
    return html`<header><h2>${title}</h2><span class="quiet ${b.bad ? 'bad' : ''}">${b.text}</span>${this._foldButton(this._titleOf(id), true)}</header>`;
  }
  /** One card in a few words. */
  _brief(id) {
    const c = this.c, lit = (list) => list.filter((l) => this.st(l.entity)?.state === 'on').length, count = (list) => { const n = lit(list); return { text: !n ? 'Off' : list.length === 1 ? 'On' : `${n} on` }; };
    const deg = (v) => (Number.isFinite(v) ? `${Math.round(v)}°` : '–');
    if (id.startsWith('room:')) return count(c.rooms.find((r) => r.id === id.slice(5)).lights);
    switch (id) {
      case 'date': { const s = this.st(c.weather); return { title: this._now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), text: K.offline(s) ? '' : `${deg(s.attributes.temperature)} ${skyWord(s.state)}` }; }
      case 'prayers': { const { next } = K.prayerTimes(c.prayers, this._hass.states, c.next_prayer, this._now); return next ? { title: next.name, text: K.clock(next.at) } : { text: 'Not available' }; }
      case 'favorites': return count(this._favorites());
      case 'attention': { const n = K.attentionItems(c, this._hass.states).length; return { text: n ? `${n} to check` : 'All fine', bad: n > 0 }; }
      case 'lights': return count(this._lightRooms().flatMap((r) => r.lights));
      case 'nursery': return count(c.rooms.find((r) => r.nursery).lights);
      case 'climate': return { text: c.climate.map((t) => deg(this.st(t.entity)?.attributes.current_temperature)).join(' / ') };
      case 'doors': { const open = c.doors.map((d) => [d.name, K.doorView(d, this._hass.states)]).filter(([, v]) => !v.secure); return { text: open.length ? open.map(([n, v]) => `${n} ${v.word.toLowerCase()}`).join(', ') : 'All secure', bad: open.length > 0 }; }
      case 'media': { const on = c.media.filter((m) => this.st(m.entity)?.state === 'playing').map((m) => m.name); return { text: on.length ? `Playing: ${on.join(', ')}` : 'Quiet' }; }
      case 'shopping': { const n = this._items.filter((i) => i.status === 'needs_action').length; return { text: n ? `${n} to buy` : 'Nothing to buy' }; }
      case 'appliances': { const v = c.appliances.map((a) => [a.name, K.applianceView(a, this._hass.states, +this._now)]).filter(([, x]) => ['active', 'done', 'error'].includes(x.phase)); return { text: v.length ? v.map(([n, x]) => `${n} ${{ active: 'on', done: 'done', error: 'needs a look' }[x.phase]}`).join(', ') : 'All idle', bad: v.some(([, x]) => x.phase === 'error') }; }
      case 'weather': { const s = this.st(c.weather); return { text: K.offline(s) ? 'Offline' : `${deg(s.attributes.temperature)} ${skyWord(s.state)}` }; }
      case 'family': { const n = c.people.filter((p) => this.st(p.entity)?.state === 'home').length; return { text: n ? `${n} home` : 'Nobody home' }; }
      case 'tonight': return count(c.overrides);
      default: return { text: '' };
    }
  }
  /** One line on the page: a round mark that fills when the thing is on, a name, a detail. */
  _line({ entity, name, detail, mark, on, tone, press, label, side, face }) {
    const armed = this._isArmed(entity), cls = { row: true, 'is-on': !!on, 'is-wait': this._wait.has(entity), 'is-armed': armed, [`is-${tone}`]: !!tone };
    const inner = html`<span class="mark ${face ? 'face' : ''}">${face ? html`<img src=${this._hass.hassUrl(face)} alt="" @error=${() => { (this._noFace ??= new Set()).add(face); this.requestUpdate(); }}>` : icon(mark)}</span><span class="txt"><b>${name}</b><small>${armed ? 'Tap again to confirm' : detail}</small></span>`;
    return html`<div class=${classMap(cls)} data-entity=${entity}>${press ? this._button('hit', entity, press, inner, { on, label }) : html`<div class="hit">${inner}</div>`}${side ?? nothing}</div>`;
  }
  /** A tap does it, a long press opens Home Assistant's own details (brightness, colour). */
  _button(cls, entity, press, inner, { on, label } = {}) {
    const stop = () => clearTimeout(this._hold?.timer);           // kept on the card: a redraw may come between press and release
    return html`<button class=${cls} data-entity=${cls === 'hit' ? nothing : entity} aria-pressed=${on == null ? nothing : !!on} aria-label=${label ?? nothing} ?disabled=${!press}
        @pointerdown=${() => { stop(); const h = (this._hold = { held: false }); h.timer = setTimeout(() => { h.held = true; this._more(entity); }, HOLD_MS); }} @pointerup=${stop} @pointerleave=${stop} @pointercancel=${stop}
        @contextmenu=${(e) => e.preventDefault()} @click=${() => { stop(); const held = this._hold?.held; this._hold = null; if (!held) press(); }}>${inner}</button>`;
  }
  _lightLine(l, { slider = true } = {}) {
    const s = this.st(l.entity), off = K.offline(s), on = s?.state === 'on';
    const dims = slider && on && !off && (s.attributes.supported_color_modes || []).some((m) => m !== 'onoff');
    const pct = Math.max(1, Math.round((s?.attributes.brightness ?? 255) / 2.55));
    const line = this._line({ entity: l.entity, name: l.name, mark: 'bulb', on, tone: off ? 'off' : null, detail: off ? 'Offline' : on ? 'On' : 'Off', press: off ? null : () => this._flip(l.entity, l.name) });
    return dims ? html`${line}${this._slider(l.entity, pct, 1, `${l.name} brightness`, (v) => this._do(l.entity, 'light.turn_on', { data: { brightness_pct: v }, name: l.name }))}` : line;
  }
  _slider(entity, now, min, label, commit, fill) {
    const value = this._drag.get(entity) ?? now;
    return html`<div class="slide"><input type="range" min=${min} max="100" .value=${live(String(value))} aria-label=${label} style="--v:${((value - min) / (100 - min)) * 100}%${fill ? `;--fill:${fill}` : ''}"
      @input=${(e) => { this._drag.set(entity, Number(e.target.value)); this.requestUpdate(); }} @change=${(e) => { const v = Number(e.target.value); if (v === now) { this._drag.delete(entity); this.requestUpdate(); } else commit(v); }}><output>${value}%</output></div>`;
  }

  // ---------- modules ----------
  _m_date() {
    const { c, _now: now } = this, sky = this.st(c.weather), day = this._forecast?.[0], h = K.hijri(now);
    return html`<div class="date"><span class="num">${now.getDate()}</span>
      <span class="wk"><b>${now.toLocaleDateString('en-US', { weekday: 'long' })}</b><span>${now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>${h ? html`<span class="hijri">${h}</span>` : nothing}</span>${this._foldButton('Date and weather')}</div>
      ${K.offline(sky) ? nothing : html`<p class="under"><span class="sky"><b>${icon(skyIcon(sky.state))}${Math.round(sky.attributes.temperature)}°</b>${skyWord(sky.state)}</span>${day ? html`<span class="quiet" aria-label="High ${Math.round(day.temperature)}°${day.templow == null ? '' : `, low ${Math.round(day.templow)}°`}">${Math.round(day.temperature)}°${day.templow == null ? '' : ` / ${Math.round(day.templow)}°`}</span>` : nothing}</p>`}`;
  }
  _m_prayers() {
    const { rows, next } = K.prayerTimes(this.c.prayers, this._hass.states, this.c.next_prayer, this._now);
    if (!next) return html`${this._head('Prayer times')}<p class="quiet">Prayer times are not available right now.</p>`;
    // The lattice is the eight-pointed khatam: two squares, one turned, pressed faintly into the paper.
    return html`<h2 class="sr">Prayer times</h2><div class="coming"><svg class="khatam" aria-hidden="true"><defs><pattern id="khatam" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M11 11h24v24H11zM23 6l17 17-17 17L6 23z"/><circle cx="23" cy="23" r="4.5"/></pattern></defs><rect width="100%" height="100%" fill="url(#khatam)"/></svg>
        <span class="caps">Next prayer${next.tomorrow ? ', tomorrow' : ''}</span>${this._foldButton('Prayer times')}<div class="line"><b>${next.name}</b><time>${K.clock(next.at)}</time><span class="left"><b>${K.span(next.minutes)}</b></span></div>
        <div class="bar" role="progressbar" aria-label="Time until ${next.name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(next.progress * 100)}><i style="width:${(next.progress * 100).toFixed(1)}%"></i></div></div>
      <ul class="salah">${rows.map((p) => html`<li class=${classMap({ past: p.past, next: !!p.next })} aria-current=${p.next ? 'time' : nothing}>${icon(p.icon)}<b>${p.name}</b>${p.next ? html`<span class="caps">Next</span>` : nothing}<time>${K.clock(p.at)}</time></li>`)}</ul>`;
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
  _lightRooms() { return this.c.rooms.filter((r) => !r.nursery || this.allowed.includes('nursery')); }
  _m_lights() {
    const rooms = this._lightRooms(), isOn = (l) => this.st(l.entity)?.state === 'on', indoors = rooms.filter((r) => !r.nursery).flatMap((r) => r.lights).some(isOn);
    return html`${this._head('Lights', indoors ? html`<button class="link" data-entity=${this.c.lights_off} @click=${() => this._do(this.c.lights_off, 'scene.turn_on', { name: 'Lights off' })}>Turn off indoors</button>` : html`<span class="quiet">${rooms.flatMap((r) => r.lights).some(isOn) ? 'Nursery on' : 'All off'}</span>`)}
      ${rooms.map((r) => { const n = r.lights.filter(isOn).length, off = K.offline(this.st(r.group)); return this._line({ entity: r.group, name: r.name, mark: r.icon || 'bulb', on: n > 0, tone: off ? 'off' : null, detail: off ? 'Offline' : !n ? 'Off' : r.lights.length === 1 ? 'On' : n === r.lights.length ? 'All on' : `${n} of ${r.lights.length} on`, press: off ? null : () => this._flip(r.group, r.name) }); })}`;
  }
  // Favorites follow the person to every device. The kitchen tablet is its own person.
  get _choices() { return K.favoriteOptions(this.c, this.policy.writable); }
  _favorites() { return K.pickFavorites(this._chosen, this._config.personas[this.who].favorites, this._choices); }
  _m_favorites() {
    const list = this._favorites();
    return html`${this._head('Favorites', html`<button class="link" data-favorites aria-label="Choose favorites" @click=${() => this._open({ kind: 'favorites' })}>Edit</button>`)}
      ${list.length ? html`<div class="tiles">${repeat(list, (f) => f.entity, (f) => this._tile(f))}</div>` : html`<p class="quiet">Nothing here yet. Tap Edit to choose.</p>`}`;
  }
  _tile(f) {
    const s = this.st(f.entity), off = K.offline(s), scene = f.entity.startsWith('scene.'), on = !scene && s?.state === 'on', armed = this._isArmed(f.entity);
    const cls = ['tile', on && 'is-on', off && 'is-off', armed && 'is-armed', this._wait.has(f.entity) && 'is-wait'].filter(Boolean).join(' ');
    return this._button(cls, f.entity, off ? null : () => this._flip(f.entity, f.name), html`<span class="mark">${icon(f.icon)}</span><span class="word">${armed ? 'Tap again' : off ? 'Offline' : scene ? '' : on ? 'On' : 'Off'}</span><span class="txt"><b>${f.name}</b><small>${f.note}</small></span>`, { on: scene ? null : on });
  }
  _m_room(id) {
    const r = this.c.rooms.find((x) => x.id === id), on = this.st(r.group)?.state === 'on';
    return html`${this._head(r.name, r.lights.length > 1 && !K.offline(this.st(r.group)) ? html`<button class="link" data-entity=${r.group} @click=${() => this._flip(r.group, r.name)}>${on ? 'All off' : 'All on'}</button>` : nothing)}${r.lights.map((l) => this._lightLine(l))}`;
  }
  _m_nursery() {
    const r = this.c.rooms.find((x) => x.nursery);
    return html`${this._head('Nursery', html`<span class="quiet">Asks twice</span>`)}${r.lights.map((l) => this._lightLine(l, { slider: false }))}
      <div class="twice">${(r.extras || []).map((x) => { const s = this.st(x.entity), off = K.offline(s), scene = x.entity.startsWith('scene.'), on = !scene && s?.state === 'on'; return this._line({ entity: x.entity, name: x.name, mark: x.icon, on: scene ? null : on, tone: off ? 'off' : null, detail: off ? 'Offline' : x.note || (scene ? 'Sets the lamps' : on ? 'On' : 'Off'), press: off ? null : () => this._flip(x.entity, x.name) }); })}</div>`;
  }
  _m_climate() {
    return html`${this._head('Climate')}${this.c.climate.map((t) => this._therm(t))}`;
  }
  _therm(t) {
    const s = this.st(t.entity), a = s?.attributes || {};
    if (K.offline(s)) return html`<div class="therm">${this._line({ entity: t.entity, name: t.name, mark: 'thermo', tone: 'off', detail: 'Offline' })}</div>`;
    const band = s.state === 'heat_cool' && a.target_temp_low != null ? this._bands[t.entity] || { low: a.target_temp_low, high: a.target_temp_high } : null;
    const hold = K.holdUntil(this.st(t.hold), this._now), [lo, hi] = this.c.climate_limits || [60, 84];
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
    return html`<div class="therm" data-entity=${t.entity}><button class="top" @click=${() => this._more(t.entity)}><span class="txt"><b>${t.name}</b>${hold || !band ? html`<small>${hold ? `Held until ${K.clock(hold)}` : K.human(s.state)}</small>` : nothing}</span><span class="deg">${Math.round(a.current_temperature)}°</span></button>
      ${band ? html`<div class="steps">${stepper('low', 'Heat', 'heat')}${stepper('high', 'Cool', 'cool')}</div>` : html`<p class="quiet">Tap the name to change the mode.</p>`}</div>`;
  }
  _m_doors() {
    return html`${this._head('Doors')}${this.c.doors.map((d) => {
      const v = K.doorView(d, this._hass.states), lock = d.entity.startsWith('lock.'), battery = this.st(d.battery)?.state;
      return this._line({ entity: d.entity, name: d.name, mark: lock ? (v.secure ? 'lock' : 'unlock') : v.secure ? 'garage' : 'garageopen', tone: v.offline ? 'off' : v.secure ? 'good' : 'bad', detail: `${v.word}${battery > 0 && battery < 20 ? `, battery ${Math.round(battery)}%` : ''}`,
        side: v.action ? html`<button class="pill" data-door=${v.action} aria-label="${K.human(v.action)} ${d.name.toLowerCase()}" @click=${() => this._do(d.entity, K.DOOR_SERVICE[v.action], { name: d.name })}>${K.human(v.action)}</button>` : nothing });
    })}`;
  }
  // A camera shows, in this order: live video, the newest still, the last frame seen on this device, or a line of text.
  _still(x) {
    if (x.live_only) { try { return JSON.parse(localStorage.getItem(FRAME_KEY + x.entity)); } catch { return null; } }
    const p = this.st(x.entity)?.attributes.entity_picture;
    return p && !this._noPicture?.has(x.entity) ? { src: this._hass.hassUrl(`${p}${p.includes('?') ? '&' : '?'}t=${Math.floor(this._tick / 60000)}`) } : null;
  }
  async _play(x) {
    if (this._live.has(x.entity) || K.offline(this.st(x.entity))) return;
    const l = { note: 'Connecting' };
    this._live.set(x.entity, l);
    this.requestUpdate();
    try {
      const make = (await window.loadCardHelpers()).createCardElement;
      l.card = make({ type: 'picture-entity', entity: x.entity, camera_view: 'live', show_name: false, show_state: false, tap_action: { action: 'none' }, hold_action: { action: 'none' } });
      l.card.hass = this._hass;
    } catch { this._live.delete(x.entity); this._say(`${x.name} could not be opened.`); return this.requestUpdate(); }
    this.requestUpdate();
    const began = Date.now();
    l.watch = setInterval(() => {
      const v = this._video(l.card), on = v?.videoWidth > 0 && v.currentTime > 0;
      if (on && !l.on) { l.on = true; l.note = 'Live'; l.end = setTimeout(() => this._stop(x), LIVE_MS); this.requestUpdate(); }
      if (on && x.live_only) this._keep(x, v, 3000);
      if (!l.on && Date.now() - began > 15000) { this._stop(x); this._say(`${x.name} did not answer. Tap the picture to try again.`); }
    }, 500);
  }
  _video(node) {
    if (!node) return null;
    if (node.localName === 'video') return node;
    for (const n of [...(node.shadowRoot?.children || []), ...(node.children || [])]) { const v = this._video(n); if (v) return v; }
    return null;
  }
  /** The last frame stays on this device only, so the card is not empty next time. */
  _keep(x, v, every) {
    const l = this._live.get(x.entity);
    if (Date.now() - (l.kept || 0) < every) return;
    l.kept = Date.now();
    try {
      const w = Math.min(800, v.videoWidth), pic = Object.assign(document.createElement('canvas'), { width: w, height: Math.round((w * v.videoHeight) / v.videoWidth) });
      pic.getContext('2d').drawImage(v, 0, 0, pic.width, pic.height);
      localStorage.setItem(FRAME_KEY + x.entity, JSON.stringify({ src: pic.toDataURL('image/jpeg', 0.72), at: Date.now() }));
    } catch { /* storage full or private window: the card falls back to text */ }
  }
  _stop(x) {
    const l = this._live.get(x.entity);
    if (!l) return;
    clearInterval(l.watch); clearTimeout(l.end);
    const v = l.on && x.live_only && this._video(l.card);
    if (v) this._keep(x, v, 0);
    this._live.delete(x.entity);
    this.requestUpdate();
  }
  _stopAll() { for (const id of [...this._live.keys()]) this._stop(this.c.cameras.find((x) => x.entity === id) || { entity: id }); }
  _shot(x) {
    const l = this._live.get(x.entity), off = K.offline(this.st(x.entity)), pic = this._still(x);
    const seen = pic?.at && `Seen ${sameDate(pic.at) ? '' : new Date(pic.at).toLocaleDateString('en-US', { weekday: 'short' }) + ' '}${K.clock(new Date(pic.at))}`;
    return html`<div class="shot" data-camera=${x.entity}><button class="view" ?disabled=${off} aria-label=${l ? `Stop ${x.name} live view` : `Play ${x.name} live`} @click=${() => (l ? this._stop(x) : this._play(x))}>
        ${pic ? html`<img src=${pic.src} alt="Latest picture from ${x.name}" @error=${() => { if (x.live_only) return; (this._noPicture ??= new Set()).add(x.entity); this.requestUpdate(); }}>` : html`<span class="blank">${off ? 'Camera is offline' : l ? '' : 'Tap to see it live'}</span>`}
        ${l?.card ? html`<span class="live ${l.on ? 'on' : ''}">${l.card}</span>` : nothing}${l ? html`<span class="tag ${l.on ? 'on' : ''}">${l.note}</span>` : off ? nothing : html`<span class="tag play">${icon('play')}</span>`}</button>
      <div class="cap"><b>${x.name}</b><span class="quiet">${l ? 'Tap to stop' : seen || 'Tap for live'}</span><button class="round" aria-label="Open ${x.name} full size" @click=${() => { this._stop(x); this._more(x.entity); }}>${icon('expand')}</button></div></div>`;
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
    return html`${this._head('Family')}${this.c.people.map((p) => {
      const s = this.st(p.entity), at = s?.state, home = at === 'home', face = s?.attributes.entity_picture;
      return this._line({ entity: p.entity, name: p.name, mark: 'person', tone: home ? 'good' : null, detail: home ? 'Home' : at === 'not_home' ? 'Away' : !at || ['unknown', 'unavailable'].includes(at) ? 'Location unknown' : at, face: face && !this._noFace?.has(face) ? face : null });
    })}`;
  }
  _m_tonight() {
    return html`${this._head('Tonight', html`<span class="quiet">Asks twice</span>`)}${this.c.overrides.map((o) => { const s = this.st(o.entity), off = K.offline(s), on = s?.state === 'on'; return this._line({ entity: o.entity, name: o.name, mark: o.icon, on, tone: off ? 'off' : null, detail: off ? 'Offline' : on ? 'On' : 'Off', press: off ? null : () => this._flip(o.entity, o.name) }); })}`;
  }
  _m_system() {
    return html`${this._head('Behind the scenes')}${this.c.system.map((x) => { const s = this.st(x.entity), n = Number.parseFloat(s?.state); return html`<div class="fact"><b>${x.name}</b><span>${K.offline(s) ? 'Offline' : x[s.state] ?? (Number.isFinite(n) ? `${Math.round(n)}${s.attributes.unit_of_measurement ?? ''}` : K.human(s.state))}</span></div>`; })}`;
  }

  // ---------- sheets ----------
  _sheet() {
    const s = this.sheet, body = { door: () => this._doorSheet(s), find: () => this._findSheet(), look: () => this._lookSheet(), favorites: () => this._favoritesSheet(), bell: () => this._bellSheet() }[s.kind]();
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
    const lights = c.rooms.filter((r) => (r.nursery ? this.allowed.includes('nursery') : this.allowed.includes('lights') || this.allowed.includes(`room:${r.id}`))).flatMap((r) => r.lights.map((l) => ({ ...l, room: r.name })));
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
      <div class="opt"><span class="txt"><span>Text and buttons</span><small class="quiet">For this device only</small></span><div class="stepper size"><button aria-label="Smaller text" data-size="-" ?disabled=${this.size <= K.SIZES[0]} @click=${() => this._setPref({ size: K.stepSize(this.size, -1) })}>${icon('minus')}</button><output aria-live="polite">${Math.round(this.size * 100)}%</output><button aria-label="Larger text" data-size="+" ?disabled=${this.size >= K.SIZES.at(-1)} @click=${() => this._setPref({ size: K.stepSize(this.size, 1) })}>${icon('plus')}</button></div></div>
      <div class="opt"><span class="txt"><span>Solid controls</span><small class="quiet">No see-through glass on the bar and buttons</small></span><button class="pill" data-solid aria-pressed=${!!this.prefs.solid} @click=${() => this._setPref({ solid: !this.prefs.solid })}>${this.prefs.solid ? 'On' : 'Off'}</button></div>
      <div class="btns"><button class="pill" @click=${() => { this._close(); this.editing = true; }}>${icon('arrange')}Arrange this page</button><button class="pill strong" @click=${() => this._close()}>Done</button></div><p class="quiet" style="text-align:center;margin-top:14px">Paper ${K.VERSION}</p>`;
  }
  _favoritesSheet() {
    const ids = this._favorites().map((f) => f.entity);
    const toggle = (id) => { const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]; this._chosen = next; this._store((v) => { v.favorites = next; }); };
    return html`<h2>Favorites</h2><p class="quiet">Tap to add or remove. New ones go to the end.</p>
      ${this._choices.map((g) => html`<h3 class="caps">${g.title}</h3>${g.items.map((x) => { const on = ids.includes(x.entity); return html`<div class="row"><button class="hit pick" role="switch" aria-checked=${on} data-pick=${x.entity} @click=${() => toggle(x.entity)}><span class="mark">${icon(x.icon)}</span><span class="txt"><b>${x.name}</b>${x.note === 'All lamps' ? html`<small>All lamps</small>` : nothing}</span>${icon('star')}</button></div>`; })}`)}
      <div class="btns stay"><button class="pill strong" autofocus @click=${() => this._close()}>Done</button></div>`;
  }
  _bellSheet() {
    const b = this._config.doorbell;
    return html`<h2>Someone is at the door</h2>${this._shot(this._config.cameras.find((x) => x.entity === b.camera) || { entity: b.camera, name: 'Front door', live_only: true })}<div class="btns"><button class="pill strong" autofocus @click=${() => this._close()}>Close</button></div>`;
  }
}

if (!customElements.get('habib-paper')) customElements.define('habib-paper', HabibPaper);
(window.customCards ??= []).push({ type: 'habib-paper', name: 'Paper', description: 'Modular paper control centre' });
