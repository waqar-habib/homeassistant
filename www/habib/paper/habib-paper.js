// Paper: a modular control centre for Home Assistant. One Lovelace card (custom:habib-paper) in a panel view.
// This file is the shell: Home Assistant's side, saved choices, pages, header. Cards are in cards/, dialogs in modal-shell.js.
// No build step. /local is cached for 31 days: `python3 tools/paper_version.py <new>` raises every ?v= together.
import { LitElement, html, nothing, classMap, repeat } from './lit-3.3.3.js';
import * as K from './core.js?v=1.8.2';
import { styles } from './styles.js?v=1.8.2';
import { icon } from './icons.js?v=1.8.2';
import { folded, deg, countOn } from './kit.js?v=1.8.2';
import { modal } from './modal-shell.js?v=1.8.2';
import { tabs as dockTabs } from './dock.js?v=1.8.2';
import { canvas, shown, snapshot, shade, reference, Fit } from './board.js?v=1.8.2';
import * as G from './grid.js?v=1.8.2';
import { toKwh, sum } from './data.js?v=1.8.2';
import overview from './cards/overview.js?v=1.8.2';
import rooms from './cards/rooms.js?v=1.8.2';
import climate from './cards/climate.js?v=1.8.2';
import energy from './cards/energy.js?v=1.8.2';
import security, { Cameras } from './cards/security.js?v=1.8.2';
import outside from './cards/outside.js?v=1.8.2';
import house from './cards/house.js?v=1.8.2';
import machines from './cards/machines.js?v=1.8.2';
import state from './cards/state.js?v=1.8.2';

const CARDS = { ...overview, ...rooms, ...climate, ...energy, ...security, ...outside, ...house, ...machines, ...state };
const DATA_KEY = 'habib_paper', PREF_KEY = 'habib-paper';
const ARM_MS = 4000, ARM_GAP_MS = 350, WAIT_MS = 10000, IDLE_MS = 120000;
const REASON = { offline: 'is offline', nursery_inside: 'includes the Nursery, so it is blocked', not_ready: 'is not ready. Switch on Remote Start at the machine first' };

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
  static properties = { page: {}, editing: {}, sheet: {}, note: {}, tick: {}, _w: {} };

  constructor() {
    super();
    this.page = location.hash.slice(1);
    this._auto = !this.page;                                       // no address: the first page of the dock opens
    this.editing = false;
    this.prefs = { look: 'light', solid: false, ...readPrefs() };
    this._w = 0;
    this._saved = {}; this._seen = {}; this._todo = [];
    this.items = []; this.ticked = new Set();                      // shopping
    this.armed = null; this._wait = new Map(); this.drag = new Map(); this.bands = {};
    this._still = (e) => { if (this.lift) e.preventDefault(); };     // the page may not scroll under a widget that is held
    this._subs = new Map(); this._got = new Map();
    this.noPicture = new Set();
    this.query = ''; this.held = 0;
    this.drafts = {}; this.openRooms = new Set();                  // temperatures not sent yet, rooms whose lamps are shown
    this.cams = new Cameras(this);
    this._boards = {}; this._canvases = {}; this.fit = new Fit(this);                 // the tablet's pages that fill the screen (board.js)
  }

  // ---------- Home Assistant's side ----------
  setConfig(config) {
    const problems = K.problemsIn(config);
    if (problems.length) throw new Error(`habib-paper: ${problems.join('; ')}`);
    this.config = config;
    this._setup();
  }
  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    if (!old || old.user?.name !== hass.user?.name) this._setup();
    if (!old) this._loadSaved();
    if (old && old.themes !== hass.themes) requestAnimationFrame(() => { if (this.isConnected) { this._chrome(false); this._chrome(true); } });
    if (this.isConnected && old?.connection !== hass.connection) { this._got.clear(); this._subscribe(true); }
    // Home Assistant sends every state change in the house; only redraw for the entities on these pages.
    if (old && old.themes === hass.themes && old.connected === hass.connected && !this._watched.some((id) => old.states[id] !== hass.states[id])) return;
    for (const [id, w] of this._wait) if (hass.states[id] !== w.was) this._settle(id);
    for (const id of Object.keys(this.drafts)) if (old && old.states[id]?.state !== hass.states[id]?.state) delete this.drafts[id];
    for (const l of this.cams.live.values()) if (l.card) l.card.hass = hass;
    this._ring(old, hass);
    this.requestUpdate();
  }
  get hass() { return this._hass; }
  getCardSize() { return 20; }
  getGridOptions() { return { columns: 'full' }; }

  _setup() {
    if (!this.config || !this._hass) return;
    const c = this.config;
    this.who = K.resolvePersona(c, this._hass.user?.name);
    this.c = K.viewConfig(c, this.who);
    this.allowed = K.allowedModules(c, this.who);
    this.policy = K.policyFor(c, this.who);
    this._pages();
    this._watched = [...new Set([...this.allowed.flatMap((id) => { const e = K.moduleEntities(id, this.c); return [...e.write, ...e.read]; }), c.doorbell?.event].filter(Boolean))];
  }
  /** The pages this person has switched on. A page opened by its address waits in `_want` until the saved choice is known. */
  _pages() {
    this.pages = K.orderPages(K.visiblePages(this.config, this.who, this._shown), this.config.dock, this._places);
    const has = (id) => this.pages.some((p) => p.id === id);
    if (this._auto && this._want && has(this._want)) { this.page = this._want; this._auto = false; }
    if (has(this.page) && !this._auto) return;
    if (!this._auto) this._want = this.page;
    this._auto = true;                                              // follows the dock until the saved order is known or someone goes to a page
    this.cams.stopAll();
    this.page = this.pages[0].id;
  }
  connectedCallback() {
    super.connectedCallback();
    this._ro = new ResizeObserver(() => requestAnimationFrame(() => this.isConnected && this._measure()));  // next frame: drawing inside the callback resizes the card again
    this._ro.observe(this);
    this._grown = new ResizeObserver(() => requestAnimationFrame(() => this.isConnected && shade(this)));   // a card that changes height later can get another neighbour
    this._known = new WeakSet();
    this._measure();                                               // draw at once, without waiting for the first frame
    this._minute();
    this._wake = () => { if (!document.hidden) this._minute(); };
    document.addEventListener('visibilitychange', this._wake);
    this._keys = (e) => { if (!this.sheet && e.key === 'k' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); this.open({ kind: 'find' }); } };
    window.addEventListener('keydown', this._keys);
    window.addEventListener('resize', this._resize = () => this._measure());   // a window that only gets lower
    window.addEventListener('scroll', this._scroll = () => this.toggleAttribute('scrolled', window.scrollY > 4), { passive: true });
    this.addEventListener('pointerdown', this._busy = () => this._idle());
    this._idle();
    // Until our fonts are in use the words are wider than they will be. Safari's font events come too early, so a hidden word is watched instead: when its width changes, everything is measured again.
    this._probe ??= Object.assign(document.createElement('span'), { className: 'probe', innerHTML: 'Wednesday<i>30</i>', ariaHidden: 'true' });
    this.renderRoot?.append(this._probe);
    this._swap = new ResizeObserver(() => { this.fit.reset(); this.requestUpdate(); });
    this._swap.observe(this._probe);
    if (this._hass) this._subscribe(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this._ro.disconnect(); this._grown.disconnect(); this._swap.disconnect();
    clearTimeout(this._timer); clearTimeout(this._idleTimer); clearTimeout(this._bell);
    document.removeEventListener('visibilitychange', this._wake);
    window.removeEventListener('keydown', this._keys);
    window.removeEventListener('scroll', this._scroll);
    window.removeEventListener('resize', this._resize);
    this.removeEventListener('pointerdown', this._busy);
    this._subscribe(false);
    this.cams.stopAll();
    this._frame(false);
    this._chrome(false);
  }
  _measure() {
    const box = this.getBoundingClientRect();
    this.style.setProperty('--top', `${Math.max(0, Math.round(box.top + window.scrollY))}px`);   // what Home Assistant's bar or the phone's status bar takes
    if (Math.round(box.width) !== this._w) this._w = Math.round(box.width);
    const low = Math.round(window.innerHeight - Math.max(0, box.top + window.scrollY));
    if (low !== this._h) { this._h = low; if (this.c) this.requestUpdate(); } else if (this.c && this.fixed) this.requestUpdate();   // a page that fills the screen follows its height too
  }
  /** The dashboard frame around this card (hui-root), or null in the card editor. */
  get _host() { let h = this; while (h && h.localName !== 'hui-root') h = h.parentNode?.host || h.parentNode || null; return h; }
  /** Home Assistant's sidebar and top bar step aside while Paper is on screen, with its own kiosk mode. Menu brings them back. */
  _frame(on) {
    const hide = on && !this.prefs.bar;
    if (hide === !!this._hidden) return;
    const host = hide ? this._host : this._hidden.host;
    if (!host) return;
    const bar = host.shadowRoot?.querySelector('.header'), kiosk = (enable) => window.dispatchEvent(new CustomEvent('hass-kiosk-mode', { detail: { enable } }));
    if (hide) {
      this._hidden = { host, kiosk: !this._hass?.kioskMode };
      bar?.style.setProperty('display', 'none');
      host.style.setProperty('--header-height', '0px');
      if (this._hidden.kiosk) kiosk(true);
    } else {
      bar?.style.removeProperty('display');
      host.style.removeProperty('--header-height');
      if (this._hidden.kiosk) kiosk(false);
      this._hidden = null;
    }
    requestAnimationFrame(() => this.isConnected && this._measure());
  }
  /** Bars and strips around the page take the paper colour while Paper is on screen, and get their own back after.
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
    const host = this._host, own = getComputedStyle(this), paper = own.getPropertyValue('--canvas').trim(), ink = own.getPropertyValue('--ink').trim(), was = getComputedStyle(root).getPropertyValue(BG).trim();
    this._bar = [];
    const set = (el, k, v) => { if (!el || !v) return; this._bar.push([el, k, el.style.getPropertyValue(k)]); el.style.setProperty(k, v); };
    if (app) set(app, BG, was);
    if (host?.style) set(host, BG, paper);
    set(root, BG, paper);
    set(root, '--app-header-background-color', paper);
    set(root, '--app-header-text-color', ink);
    set(root, '--app-header-border-bottom', '1px solid transparent');
    set(root, '--bar-box-shadow', 'none');
    hass?.auth?.external?.fireMessage?.({ type: 'theme-update' });  // the phone app recolours its status bar and bottom strip on this message
  }
  _minute() {
    clearTimeout(this._timer);
    this.tick = Date.now();
    this._timer = setTimeout(() => this._minute(), 60000 - (Date.now() % 60000) + 50);
  }
  _idle() {
    clearTimeout(this._idleTimer);
    if (this.who === 'kiosk') this._idleTimer = setTimeout(() => { this.arrange(false); this.close(); this.go(this.pages[0].id); }, IDLE_MS);
  }
  _subscribe(on) {
    for (const stop of this._subs.values()) stop.then((f) => f?.()).catch(() => {});
    this._subs.clear();
    if (!on || !this._hass?.connection || !this.config) return;
    const sub = (key, msg, take, fail) => this._subs.set(key, this._hass.connection.subscribeMessage((d) => { take(d); this.requestUpdate(); }, msg).catch(() => { this[fail] = true; this.requestUpdate(); }));
    const c = this.config;
    if (this.policy.writable.has(c.shopping) && this.canShop) sub('list', { type: 'todo/item/subscribe', entity_id: c.shopping }, (d) => { this.items = d.items || []; }, 'listFailed');
    if (this.allowed.includes('weather') || this.allowed.includes('date')) sub('sky', { type: 'weather/subscribe_forecast', entity_id: c.weather, forecast_type: 'daily' }, (d) => { this.forecast = d.forecast || []; }, 'skyFailed');
  }
  get canShop() { return this.allowed.includes('shopping'); }
  /** Recorded data: the last answer at once, and a new one when it is older than `ttl`. */
  fetch(key, ttl, load) {
    const hit = this._got.get(key), now = Date.now();
    if (!hit || (!hit.busy && now - hit.at > (hit.value?.failed ? 6e4 : ttl))) {
      const next = { value: hit?.value, at: now, busy: true };
      this._got.set(key, next);
      const done = (value) => { if (this._got.get(key) !== next) return; next.value = value ?? next.value ?? { failed: true }; next.busy = false; this.requestUpdate(); };
      Promise.resolve().then(() => load(this._hass.connection, new Date())).then(done, () => done(null));
    }
    return this._got.get(key).value;
  }

  // Layouts are kept per person and per kind of screen in Home Assistant, so a rearranged page follows the person.
  async _loadSaved() {
    try {
      const got = await this._hass.connection.sendMessagePromise({ type: 'frontend/get_user_data', key: DATA_KEY });
      this._saved = got?.value?.layouts || {};
      this._seen = got?.value?.seen || {};
      this._chosen = got?.value?.favorites;
      this._shown = got?.value?.pages;
      this._places = got?.value?.dock;
      this.rows = got?.value?.house;
      this._boards = got?.value?.boards || {};
      this._canvases = got?.value?.canvas || {};                     // up to 1.6, on the coarser grid
      if (this.config) this._pages();
      this._want = null; this._auto = false;
      this.requestUpdate();
    } catch { /* the standard layout is fine */ }
  }
  /** A free page is saved whole. Without a list the page goes back to its original, whatever kind it was. */
  saveCanvas(list) {
    const key = this._key, old = this._oldKey, gone = (all) => ({ ...all, [key]: undefined, [old]: undefined });
    this._boards = { ...this._boards, [key]: list };
    if (list) this._draft = null;
    else { this._saved = gone(this._saved); this._canvases = gone(this._canvases); this.arrange(false); }
    this._store((v) => { v.boards = { ...v.boards, [key]: list }; if (!list) { delete v.boards[key]; for (const k of [key, old]) for (const part of ['canvas', 'layouts', 'seen']) if (v[part]) delete v[part][k]; } });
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
      } catch { this.say('That change could not be saved.'); }
    }, 700);
  }
  /** Rows of State of the House, for this person on every device. Without a list: the house's own six. */
  setRows(list) { this.rows = list; this._store((v) => { if (list) v.house = list; else delete v.house; }); }
  /** A temperature that is shown but not sent. It is forgotten after a while. */
  setDraft(id, value) { this.drafts[id] = value; this.fire('haptic', 'selection'); clearTimeout(this._drafting); this._drafting = setTimeout(() => { this.drafts = {}; this.requestUpdate(); }, 45000); this.requestUpdate(); }
  setPref(patch) {
    this.prefs = { ...this.prefs, ...patch };
    try { localStorage.setItem(PREF_KEY, JSON.stringify(this.prefs)); } catch { /* private window */ }
    this.requestUpdate();
  }
  _ring(old, hass) {
    const b = this.config?.doorbell;
    if (!b || !old || this.who !== 'kiosk') return;
    const was = old.states[b.event]?.state, is = hass.states[b.event]?.state;
    if (!was || was === is || ['unknown', 'unavailable'].includes(was) || !(Date.now() - Date.parse(is) < 60000)) return;
    this.open({ kind: 'bell' });
    clearTimeout(this._bell);
    this._bell = setTimeout(() => this.sheet?.kind === 'bell' && this.close(), 60000);
  }
  get bellCamera() { const b = this.config.doorbell; return this.config.cameras.find((x) => x.entity === b.camera) || { entity: b.camera, name: 'Front Door', live_only: true }; }

  // ---------- doing things ----------
  st(id) { return this._hass.states[id]; }
  fire(type, detail) { this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail })); }
  /** A long press. Lamps have a menu of their own, everything else shows Home Assistant's details. */
  more(entityId) {
    if (entityId.startsWith('light.') && this.policy.writable.has(entityId) && K.lampName(this.c, entityId)) { this.fire('haptic', 'medium'); return this.open({ kind: 'lamp', entity: entityId }); }
    this.fire('hass-more-info', { entityId });
  }
  say(text) { this.note = text; clearTimeout(this._noteTimer); this._noteTimer = setTimeout(() => (this.note = null), 4500); }
  badPicture(src) { this.noPicture.add(src); this.requestUpdate(); }
  waiting(id) { return this._wait.has(id); }
  _settle(id) { clearTimeout(this._wait.get(id)?.timer); this._wait.delete(id); this.drag.delete(id); }

  /** Every control ends here. What needs confirming asks for a second tap, or is held (kit.js, holdButton). */
  async do(entity, service, { data, name, confirmed = false, wait = true, quick, many } = {}) {
    // `many`: a room's slider reaches only the lamps that are on. Each of them has to pass the gate too.
    const test = (e, sure) => K.refusal({ entity: e, service, data, confirmed: sure }, this._hass.states, this.policy), no = test(entity, confirmed) || (many || []).map((e) => test(e, true)).find(Boolean) || null;
    if (no === 'needs_confirm' || (quick && !confirmed && !no)) return this._ask(entity, service, data, name, quick, many);
    if (no) { this.drag.delete(entity); return this.say(`${name || 'That'} ${REASON[no] || 'cannot be changed here'}.`); }
    this.armed = null;
    this.fire('haptic', 'light');
    if (wait) {
      clearTimeout(this._wait.get(entity)?.timer);
      this._wait.set(entity, { was: this.st(entity), timer: setTimeout(() => { this._settle(entity); this.say(`${name || 'The device'} did not answer.`); this.requestUpdate(); }, WAIT_MS) });
    }
    this.requestUpdate();
    try {
      const [domain, action] = service.split('.');
      await this._hass.callService(domain, action, { ...data, entity_id: many || entity });
      return true;
    } catch {
      this._settle(entity);
      this.say(`${name || 'That'} did not work. Try again.`);
      this.requestUpdate();
      return false;
    }
  }
  /** `quick` is what a folded card's button is about to do: it always takes two taps, however fast, instead of a hold. */
  _ask(entity, service, data, name, quick, many) {
    const now = Date.now(), key = `${entity}|${service}|${JSON.stringify(data) || ''}|${quick ? 'quick' : ''}`, a = this.armed;
    if (!quick && K.safetyFor(entity, this.policy) === 'hold') return this.say(`Press and hold to change ${name || 'this'}.`);
    if (a?.key === key && now - a.at < ARM_MS) {
      if (!quick && now - a.at < ARM_GAP_MS) return;               // a double tap is one tap
      if (quick) this.note = null;
      return this.do(entity, service, { data, name, confirmed: true, many });
    }
    if (quick) this.say(`Tap again to ${quick}.`);
    if (a && a.entity !== entity) this.drag.delete(a.entity);
    this.armed = { key, entity, service, data, name, many, at: now };
    this.fire('haptic', 'warning');
    clearTimeout(this._disarm);
    this._disarm = setTimeout(() => { this.drag.delete(this.armed?.entity); this.armed = null; this.requestUpdate(); }, ARM_MS);
    this.requestUpdate();
  }
  isArmed(entity) { return this.armed?.entity === entity; }
  flip(entity, name) {
    const s = this.st(entity), dom = entity.split('.')[0], a = this.armed;
    if (a?.entity === entity && a.data) return this.do(entity, a.service, { data: a.data, name, many: a.many });   // the second tap after a dimmer that asks
    return this.do(entity, dom === 'scene' ? 'scene.turn_on' : `${dom}.turn_${s?.state === 'on' ? 'off' : 'on'}`, { name });
  }
  addItem(text) { return this.do(this.c.shopping, 'todo.add_item', { data: { item: text.trim() }, name: 'The shopping list', wait: false }); }
  pickDay(d) { this.day = d; this.requestUpdate(); }
  go(id) {
    this._want = null; this._auto = false;
    if (this.page === id) return window.scrollTo({ top: 0, behavior: 'smooth' });
    this.cams.stopAll();
    this.arrange(false);
    this.page = id;
    this.armed = null;
    this._turned = true;
    window.scrollTo(0, 0);
    if (this.who !== 'kiosk') history.replaceState(history.state, '', `#${id}`);
  }
  open(sheet) { this.sheet = sheet; this.query = ''; }
  close() { if (this.sheet?.kind === 'bell') this.cams.stopAll(); this.shadowRoot?.querySelector('dialog')?.close(); this.sheet = null; }
  updated(changed) {
    if (changed.has('sheet') && this.sheet) {
      const d = this.renderRoot.querySelector('dialog');
      if (d && !d.open) d.showModal();
      else if (d) { d.scrollTop = 0; (d.querySelector('[autofocus]') || d.querySelector('button'))?.focus(); }   // one dialog followed another
    }
    this._frame(this.isConnected);
    this._chrome(this.isConnected);
    if (this.isConnected) {
      this.fit.run(); shade(this);
      for (const card of this.renderRoot.querySelectorAll('.board article')) if (!this._known.has(card)) { this._known.add(card); this._grown.observe(card, { box: 'border-box' }); }
      const tabs = this.renderRoot.querySelector('.dock .tabs'), here = tabs?.querySelector('[aria-current=page]');
      if (here && this._at !== this.page) { this._at = this.page; tabs.scrollLeft = here.offsetLeft - (tabs.clientWidth - here.offsetWidth) / 2; }
    }
    // A camera without still pictures starts by itself when the Security page or the doorbell opens, once per visit.
    const bell = this.sheet?.kind === 'bell', cams = bell ? [this.bellCamera] : this.page === 'security' && !this.editing ? this.c?.cameras.filter((x) => x.live_only && this.renderRoot.querySelector(`[data-camera="${x.entity}"]`)) || [] : [], visit = cams.length ? `${this.page}|${bell}` : null;
    if (visit !== this._visit) { this._visit = visit; cams.forEach((x) => this.cams.play(x)); }
  }

  // ---------- what the cards ask for ----------
  prayers() { return K.prayerTimes(this.c.prayers, this._hass.states, this.c.next_prayer, this.now); }
  lightRooms() { return this.c.rooms.filter((r) => !r.nursery || this.allowed.includes('nursery')); }
  // Favorites follow the person to every device. The kitchen tablet is its own person.
  get choices() { return K.favoriteOptions(this.c, this.policy.writable); }
  favorites() { return K.pickFavorites(this._chosen, this.config.personas[this.who].favorites, this.choices); }
  pickFavorites(next) { this._chosen = next; this._store((v) => { v.favorites = next; }); }
  // So do the pages that are switched on or off in Menu. Hiding a page changes no permission: its cards can still be added elsewhere.
  get allPages() { return this.config.personas[this.who].pages; }
  showPage(id, on) {
    this._shown = { ...this._shown, [id]: on };
    this._want = null; this._auto = false;
    if (on) this._places = [...this._order.filter((x) => x !== id), id];   // it joins at the end, so the dock stays as it is
    const dock = this._places;
    this._store((v) => { v.pages = { ...v.pages, [id]: on }; if (on) v.dock = dock; });
    this._pages();
    if (this.who !== 'kiosk') history.replaceState(history.state, '', `#${this.page}`);
  }
  /** Pages that are shown, then the hidden ones, as the dock has them. */
  get _order() { const on = this.pages.map((g) => g.id); return [...on, ...K.orderPages(this.allPages, this.config.dock, this._places).map((g) => g.id).filter((id) => !on.includes(id))]; }
  /** Puts a page at another place of the dock. Without a place everything goes back to the house's order. */
  movePage(id, to) {
    this._want = null; this._auto = false;
    if (id == null) this._places = undefined;
    else { const rest = this._order.filter((x) => x !== id); rest.splice(to, 0, id); this._places = rest; }
    const dock = this._places;
    this._store((v) => { if (dock) v.dock = dock; else delete v.dock; });
    this._pages();
  }
  // Folding is remembered on this device, per page.
  isFolded(id) { return K.isShut(this.prefs, this.page, id, this.shell); }
  fold(id) {
    if (this.boxes) return this.open({ kind: 'widget', id });       // a widget has the size it was given: the rest opens over the page
    if (id.startsWith('cam')) this.cams.stopAll();
    this.fire('haptic', 'selection');
    this.armed = null;                                              // a half-made tap does not survive the card changing shape
    this.setPref(K.toggleFold(this.prefs, this.page, id, this.shell));
  }

  // ---------- layout ----------
  get size() { return this.prefs.size || K.DEFAULT_SIZE; }
  get shell() { return K.shellFor(this._w); }
  /** `arranged` starts a person's saved pages anew when the standard changes. What was saved before stays stored, for a rollback. */
  get _key() { const arranged = this._fresh || this.config.personas[this.who].arranged; return `${this.shell}:${this.page}${arranged ? `@${arranged}` : ''}`; }
  /** A page whose standard changed altogether starts anew by itself (`arranged` on the page). */
  get _fresh() { return this.config.personas[this.who].pages.find((g) => g.id === this.page)?.arranged; }
  /** Up to 1.2 the kitchen tablet counted as a tablet; pages arranged then are still used on its now wider screen. */
  get _oldKey() { return this.who === 'kiosk' && this.shell === 'wide' && !this._fresh ? `tablet:${this.page}` : null; }
  /** Pages fill the screen and never scroll: tablets lying down, computers and larger. A very low window scrolls instead. */
  get fixed() { return !!this.config.personas[this.who].fixed && this.shell === 'wide' && this._h >= G.LOWEST; }
  /** What everything is drawn at: the person's text size, times how much larger the screen is than the standard one. */
  get scale() { return this.size * (this.fixed ? G.screenScale(this._w, this._h) : 1); }
  mayPlace(id) { return G.isLine(id) || (id.startsWith('item:') ? this.choices.some((g) => g.items.some((x) => `item:${x.entity}` === id)) : this.allowed.includes(id) && !G.GROUPS.includes(id)); }
  /** The grid of this screen. A very low window has none: it shows its pages in columns and cannot be arranged. */
  get grid() { return this.fixed ? G.WIDE : this.shell === 'phone' ? G.PHONE : this.shell === 'tablet' ? G.TALL : null; }
  /** The widgets of a free page, or null for a page of columns. What the person arranged goes before the standard page. */
  _canvas(page) {
    const { grid } = this;
    if (!grid) return null;
    const own = this._boards[this._key] || (this.fixed && G.doubled(this._canvases[this._key])), columns = this._saved[this._key] || this._saved[this._oldKey], list = own || this._draft || (columns || !this.fixed ? null : page.canvas);
    return list ? G.readCanvas(G.renamed(list, grid), (id) => this.mayPlace(id), grid) : null;
  }
  /** The size at which this widget's content is right (board.js). */
  reference(box) { return reference(box, this.pages.find((x) => x.id === this.page), this.grid, this.fixed); }
  get arranged() { return !!(this._boards[this._key] || this._canvases[this._key] || this._saved[this._key] || this._saved[this._oldKey]); }
  arrange(on) {
    if (on && !this.grid) return this.say('Make the window taller to arrange this page.');
    if (!on && !this.editing) return;
    this._draft = on && !this.boxes ? snapshot(this) : null;
    this.lift = null;
    this.editing = on;
    this[on ? 'addEventListener' : 'removeEventListener']('touchmove', this._still, { passive: false });
    window.scrollTo(0, 0);
  }
  get nextLine() { return G.nextLine(this.boxes || []); }
  addWidget(id) {
    const next = G.add(this.boxes, id, this.grid);
    if (next) this.saveCanvas(next); else this.say('This page is full. Make a widget smaller, or remove one first.');
  }
  hasSmall(id) { return !!this._card(id)[0].shut; }
  nameOf(id) { const title = this._titleOf(id); return { comfort: 'Climate Modes', climate24: 'Climate, Last 24 Hours', lights: 'All Rooms' }[id] || (/^(room|level):/.test(id) ? `${title} Lights` : id.startsWith('cam:') ? `${title} Camera` : title); }
  _layout() {
    const page = this.pages.find((p) => p.id === this.page), split = (cols) => (Array.isArray(cols) && cols.every(Array.isArray) ? G.splitGroups(cols, this.c) : cols), key = this._saved[this._key] || !this._saved[this._oldKey] ? this._key : this._oldKey, seen = this._seen[key] || [];
    return K.resolveLayout(split(page.layout[this.shell]), split(this._saved[key]), [...this.allowed, ...K.itemIds(this.choices)], (page.added || []).filter((id) => !seen.includes(id)));
  }
  // ---------- drawing ----------
  render() {
    if (!this.c || !this._w) return nothing;
    this.now = new Date(this.tick || Date.now());
    this.setAttribute('look', K.isNight(this.config.personas[this.who], this.now) ? 'night' : this.prefs.look === 'auto' ? (this._hass.themes?.darkMode ? 'night' : 'light') : this.prefs.look);
    this.style.setProperty('--s', this.scale);
    this.style.setProperty('--u', this.scale / this.size);
    this.toggleAttribute('solid', !!this.prefs.solid);
    this.toggleAttribute('kiosk', this.who === 'kiosk');
    const { shell } = this, page = this.pages.find((p) => p.id === this.page), fixed = this.fixed, full = this._layout(), docked = this.pages.length > 1, rail = docked && shell !== 'phone' ? K.railWidth(this.scale) : 0, cols = K.fitColumns(full, fixed ? 9 : K.columnsFor(shell, this._w - rail, this.size));
    const turn = this._turned; this._turned = false;
    this.boxes = this._canvas(page);
    this.shown = shown(this);
    this.bare = false;
    return html`<div class="bg"></div><div class="app ${docked ? 'docked' : ''} ${fixed ? 'fixed' : ''}" data-shell=${shell} data-page-id=${page.id}>${this._header(page)}
      ${this.boxes ? canvas(this, this.shown, turn) : html`<main class="board ${turn ? 'turn' : ''}" style="grid-template-columns:${K.columnWidths(cols, shell === 'wide' ? page.widths : null)}">
        ${cols.map((ids, i) => html`<div class="col" data-col=${i}>${repeat(ids, (id) => id, (id) => this._module(id))}</div>`)}</main>`}
      ${docked ? this._dock(shell) : nothing}
      ${this.sheet ? modal(this) : nothing}
      <div role="status" aria-live="polite">${this.note ? html`<div class="note">${this.note}</div>` : nothing}</div>
    </div>`;
  }
  /** The floating page switcher: along the bottom of a phone, down the right edge of anything larger. */
  _dock(shell) {
    const tabs = dockTabs(this);
    const find = this.canShop ? 'Find or Add' : 'Find';
    const add = html`<button class="add" data-dock="find" aria-label=${find} aria-haspopup="dialog" @click=${() => this.open({ kind: 'find' })}>${icon(this.canShop ? 'plus' : 'search')}</button>`;
    if (shell === 'phone') return html`<div class="dock">${tabs}${add}</div>`;
    const [time, half] = K.clock(this.now).split(' ');
    return html`<div class="rail"><div class="clock">${time}<small>${half}</small></div>${tabs}<div class="tools glass">
      <button data-dock="arrange" aria-label="Arrange this page" aria-pressed=${this.editing} @click=${() => this.arrange(!this.editing)}>${icon('arrange')}</button>
      <button data-dock="look" aria-label="Paper and display" aria-haspopup="dialog" @click=${() => this.open({ kind: 'look' })}>${icon('look')}</button></div>${add}</div>`;
  }
  _header(page) {
    const first = page.id === this.pages[0].id, { now } = this, time = K.clock(now), greet = page.title === 'Home';
    const touch = this.shell === 'phone';
    if (this.editing) return html`<header class="top arranging"><div class="title"><h1>${touch ? '' : 'Arrange '}${page.title}</h1><p>${this.fixed ? 'Drag to move. Pull the corner to resize.' : 'Hold a widget, then move it. Pull the corner to resize.'}</p></div>
      <div class="pills">${this.arranged || !this.fixed ? html`<button class="chip" data-reset ?disabled=${!this.arranged} @click=${() => this.saveCanvas(undefined)}>Put Back the Original</button>` : nothing}</div>
      <nav class="nav"><button class="chip" data-gallery aria-haspopup="dialog" @click=${() => this.open({ kind: 'gallery' })}>${icon('plus')}<span>${touch ? 'Add' : 'Add a Widget'}</span></button><button class="pill strong" data-done @click=${() => this.arrange(false)}>Done</button></nav></header>`;
    const constant = !!this.config.personas[this.who].pills, pills = (this.config.personas[this.who].pills || page.pills || []).map((k) => this._pill(k)).filter(Boolean);
    if (this._hass.connected === false) pills.unshift({ label: 'Not Connected', value: 'Values May Be Old', tone: 'bad' });
    return html`<header class="top"><div class="title"><h1>${greet ? K.greeting(now) : page.title}</h1><p>${first || constant ? time : html`${now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · ${time}`}</p></div>
      <div class="pills">${pills.map((x) => { const inner = html`${x.label} · <b class=${x.tone || ''}>${x.value}</b>`; return x.go && x.go !== this.page && this.pages.some((g) => g.id === x.go) ? html`<button class="chip" data-pill=${x.go} @click=${() => this.go(x.go)}>${inner}</button>` : html`<span class="chip">${inner}</span>`; })}</div>
      <nav class="nav" aria-label="Main">${first || constant ? nothing : html`<button class="chip" data-home aria-label="Home" @click=${() => this.go(this.pages[0].id)}>${icon('home')}<span>Home</span></button>`}
        <button class="chip" data-tool="menu" aria-label="Menu" aria-haspopup="dialog" @click=${() => this.open({ kind: 'menu' })}>${icon('grid')}<span>Menu</span></button></nav></header>`;
  }
  /** One short fact for the header. Only about cards this person may see. */
  _pill(kind) {
    const { c } = this, may = (id) => this.allowed.includes(id), lit = (list) => countOn(this, list.flatMap((r) => r.lights)).n;
    switch (kind) {
      case 'prayer': { const { next } = this.prayers(); return next && { label: next.name, value: K.span(next.minutes), go: 'today' }; }
      case 'family': { const n = c.people.filter((x) => this.st(x.entity)?.state === 'home').length; return may('family') && { label: 'Family', value: n === c.people.length ? 'All Home' : n ? `${n} Home` : 'Away' }; }
      case 'inside': { const v = K.average(c.climate.map((t) => this.st(t.entity)?.attributes?.current_temperature)); return may('climate') && v != null && { label: 'Inside', value: deg(v), go: 'climate' }; }
      case 'outside': { const s = this.st(c.weather); return !K.offline(s) && { label: 'Outside', value: deg(s.attributes.temperature), go: 'outside' }; }
      case 'lights': { const n = lit(this.lightRooms()); return may('lights') && { label: 'Lights', value: n ? `${n} On` : 'All Off', go: 'rooms' }; }
      case 'lights_in': { const n = lit(this.lightRooms().filter((r) => !r.outdoor)); return may('lights') && { label: 'Inside', value: n ? `${n} On` : 'All Off' }; }
      case 'lights_out': { const n = lit(c.rooms.filter((r) => r.outdoor)); return may('lights') && { label: this.page === 'outside' ? 'Lights' : 'Outside', value: n ? `${n} On` : 'All Off', go: 'outside' }; }
      case 'doors': { const open = c.doors.filter((d) => !K.doorView(d, this._hass.states).secure); return may('doors') && { label: 'Doors', value: open.length ? `${open.length} Open` : 'Secure', tone: open.length ? 'bad' : 'good', go: 'security' }; }
      case 'garage': { const v = K.doorView(c.doors.find((d) => d.entity.startsWith('cover.')), this._hass.states); return may('garage') && { label: 'Garage', value: v.word, tone: v.secure ? 'good' : 'bad' }; }
      case 'cameras': { const n = c.cameras.filter((x) => !K.offline(this.st(x.entity))).length; return may('cameras') && { label: 'Cameras', value: `${n} of ${c.cameras.length} Online`, tone: n < c.cameras.length ? 'bad' : '' }; }
      case 'energy': return may('energy_now') && { label: 'Used Today', value: `${sum(K.energySources(c).map((s) => toKwh(this.st(s.today)) ?? 0)).toFixed(1)} kWh`, go: 'energy' };
      case 'shopping': { const n = this.items.filter((i) => i.status === 'needs_action').length; return may('shopping') && { label: 'To Buy', value: n || 'Nothing' }; }
      default: return null;
    }
  }
  /** A card and its argument: `room:kitchen` is the room card for the kitchen. */
  _card(id) { const i = id.indexOf(':'); return i < 0 ? [CARDS[id], ''] : [CARDS[id.slice(0, i)], id.slice(i + 1)]; }
  _titleOf(id) { const [card, arg] = this._card(id); return typeof card.title === 'function' ? card.title(this, arg) : card.title; }
  /** A widget in its box: the full card, or its compact form when the box is small. The page's own size is found in board.js. */
  widget(id, box) {
    const [card, arg] = this._card(id), small = this.fit.small.has(id);
    this.at = id; this.box = box; this.bare = true;                 // bare: no fold arrow, the box decides
    const body = (small && card.shut(this, id)) || card.draw(this, arg);
    this.box = null; this.bare = false;
    return html`<article class=${classMap({ paper: true, fit: true, shut: small, item: id.startsWith('item:'), photo: id.startsWith('cam:'), line: G.isLine(id) })} data-module=${id} aria-label=${this.nameOf(id)}>${body}${this._rest(id)}</article>`;
  }
  /** What does not fit is one tap away. */
  _rest(id) { return this.fit.over.has(id) && !this.editing ? html`<button class="rest" data-rest=${id} aria-label="Show all of ${this._titleOf(id)}" @click=${() => this.open({ kind: 'widget', id })}><span>Show All</span></button>` : nothing; }
  /** One card over the page, at its full length. */
  whole(id) {
    const [card, arg] = this._card(id);
    this.at = id; this.bare = true;
    const body = card.draw(this, arg);
    this.bare = false;
    return body;
  }
  _module(id) {
    const [card, arg] = this._card(id), shut = this.isFolded(id), title = this._titleOf(id);
    this.at = id;                                                  // head() and foldButton() draw for this card
    const photo = id.startsWith('cam:') && !shut, item = id.startsWith('item:');
    const body = shut ? card.shut?.(this, id) || folded(this, id, title, card.brief(this, arg)) : card.draw(this, arg);
    return html`<article class=${classMap({ paper: true, shut, photo, item })} data-module=${id} aria-label=${title}>
      ${body}${this.fixed ? this._rest(id) : nothing}</article>`;
  }
}

if (!customElements.get('habib-paper')) customElements.define('habib-paper', HabibPaper);
(window.customCards ??= []).push({ type: 'habib-paper', name: 'Paper', description: 'Modular paper control centre' });
