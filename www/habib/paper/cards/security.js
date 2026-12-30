// Security: doors, cameras (a still first, live on tap), the state of the house and what happened today.
import { html, nothing } from '../lit-3.3.3.js';
import * as K from '../core.js?v=1.6.0';
import { icon } from '../icons.js?v=1.6.0';
import { head, folded, foldButton, quick, line, doorButton, waiting, quiet } from '../kit.js?v=1.6.0';
import { loadActivity } from '../data.js?v=1.6.0';

const LIVE_MS = 30000, FRAME_KEY = 'habib-paper-frame:';
const sameDate = (at) => new Date(at).toDateString() === new Date().toDateString();
const openDoors = (p) => p.c.doors.map((d) => [d, K.doorView(d, p.hass.states)]).filter(([, v]) => !v.secure);
const doorsBrief = (p) => { const open = openDoors(p); return { text: open.length ? open.map(([d, v]) => `${d.name} ${v.word}`).join(', ') : 'All Secure', bad: open.length > 0 }; };
const ago = (at, now) => { const m = Math.round((now - at) / 6e4); return m < 1 ? 'Just Now' : m < 60 ? `${m} min ago` : `${sameDate(at) ? '' : 'Yesterday '}${K.clock(new Date(at))}`; };
const history = (p) => (p.c.activity?.length ? p.fetch('activity', 6e4, (conn, now) => loadActivity(conn, p.c.activity, now)) : []);

/** Live pictures. A camera shows, in this order: live video, the newest still, the last frame seen on this device, or a line of text. */
export class Cameras {
  constructor(p) { this.p = p; this.live = new Map(); this.bad = new Set(); }
  still(x) {
    if (x.live_only) { try { return JSON.parse(localStorage.getItem(FRAME_KEY + x.entity)); } catch { return null; } }
    const u = this.p.st(x.entity)?.attributes.entity_picture;
    return u && !this.bad.has(x.entity) ? { src: this.p.hass.hassUrl(`${u}${u.includes('?') ? '&' : '?'}t=${Math.floor(this.p.tick / 60000)}`) } : null;
  }
  async play(x) {
    const { p, live } = this, max = K.maxLive(p.c, p.who, p.shell);
    if (live.has(x.entity) || K.offline(p.st(x.entity)) || !max) return;
    while (live.size >= max) this.stop(live.keys().next().value);  // the oldest one makes room
    const l = { note: 'Connecting' };
    live.set(x.entity, l);
    p.requestUpdate();
    try {
      const make = (await window.loadCardHelpers()).createCardElement;
      l.card = make({ type: 'picture-entity', entity: x.entity, camera_view: 'live', show_name: false, show_state: false, tap_action: { action: 'none' }, hold_action: { action: 'none' } });
      l.card.hass = p.hass;
    } catch { live.delete(x.entity); p.say(`${x.name} could not be opened.`); return p.requestUpdate(); }
    if (live.get(x.entity) !== l) return;                          // stopped while loading
    p.requestUpdate();
    const began = Date.now();
    l.watch = setInterval(() => {
      const v = this.video(l.card), on = v?.videoWidth > 0 && v.currentTime > 0;
      if (on && !l.on) { l.on = true; l.note = 'Live'; l.end = setTimeout(() => this.stop(x.entity), LIVE_MS); p.requestUpdate(); }
      if (on && x.live_only) this.keep(x, v, 3000);
      if (!l.on && Date.now() - began > 15000) { this.stop(x.entity); p.say(`${x.name} did not answer. Tap the picture to try again.`); }
    }, 500);
  }
  video(node) {
    if (!node) return null;
    if (node.localName === 'video') return node;
    for (const n of [...(node.shadowRoot?.children || []), ...(node.children || [])]) { const v = this.video(n); if (v) return v; }
    return null;
  }
  /** The last frame stays on this device only, so the card is not empty next time. */
  keep(x, v, every) {
    const l = this.live.get(x.entity);
    if (Date.now() - (l.kept || 0) < every) return;
    l.kept = Date.now();
    try {
      const w = Math.min(800, v.videoWidth), pic = Object.assign(document.createElement('canvas'), { width: w, height: Math.round((w * v.videoHeight) / v.videoWidth) });
      pic.getContext('2d').drawImage(v, 0, 0, pic.width, pic.height);
      localStorage.setItem(FRAME_KEY + x.entity, JSON.stringify({ src: pic.toDataURL('image/jpeg', 0.72), at: Date.now() }));
    } catch { /* storage full or private window: the card falls back to text */ }
  }
  stop(id) {
    const l = this.live.get(id), x = this.p.c?.cameras.find((c) => c.entity === id);
    if (!l) return;
    clearInterval(l.watch); clearTimeout(l.end);
    const v = l.on && x?.live_only && this.video(l.card);
    if (v) this.keep(x, v, 0);
    this.live.delete(id);
    this.p.requestUpdate();
  }
  stopAll() { for (const id of [...this.live.keys()]) this.stop(id); }
}

/** One picture with its name on it. */
export function shot(p, x) {
  const { cams } = p, l = cams.live.get(x.entity), off = K.offline(p.st(x.entity)), pic = cams.still(x), can = K.maxLive(p.c, p.who, p.shell) > 0;
  const seen = pic?.at ? `Seen ${sameDate(pic.at) ? '' : new Date(pic.at).toLocaleDateString('en-US', { weekday: 'short' }) + ' '}${K.clock(new Date(pic.at))}` : '';
  return html`<div class="shot" data-camera=${x.entity}><button class="view" ?disabled=${off || !can} aria-label=${l ? `Stop ${x.name} live view` : `Play ${x.name} live`} @click=${() => (l ? cams.stop(x.entity) : cams.play(x))}>
      ${pic ? html`<img src=${pic.src} alt="Latest picture from ${x.name}" @error=${() => { if (!x.live_only) { cams.bad.add(x.entity); p.requestUpdate(); } }}>` : html`<span class="blank">${off ? 'Camera Is Offline' : l ? '' : 'Tap to See It Live'}</span>`}
      ${l?.card ? html`<span class="live ${l.on ? 'on' : ''}">${l.card}</span>` : nothing}
      <span class="cap"><b>${x.name}</b><small>${off ? 'Offline' : l ? 'Tap to Stop' : seen || 'Tap for Live'}</small></span>${l ? html`<span class="tag ${l.on ? 'on' : ''}">${l.note}</span>` : nothing}</button>
    <button class="round open" aria-label="Open ${x.name} full size" @click=${() => { cams.stop(x.entity); p.more(x.entity); }}>${icon('expand')}</button></div>`;
}

export default {
  doors: {
    title: 'Doors', brief: doorsBrief,
    shut: (p) => quick(p, 'Doors', p.c.doors.map((d) => {
      const v = K.doorView(d, p.hass.states), lock = d.entity.startsWith('lock.'), word = v.action ? K.human(v.action) : '';
      return {
        entity: d.entity, icon: lock ? (v.secure ? 'lock' : 'unlock') : v.secure ? 'garage' : 'garageopen', tone: v.offline ? 'off' : v.secure ? 'good' : 'bad',
        label: `${d.name}: ${v.word}`, off: !v.action, tap: () => p.do(d.entity, K.DOOR_SERVICE[v.action], { name: d.name, quick: `${word.toLowerCase()} the ${d.name.toLowerCase()}` }),
      };
    })),
    draw: (p) => html`${head(p, 'Doors', nothing, { go: 'security' })}${p.c.doors.map((d) => {
      const v = K.doorView(d, p.hass.states), lock = d.entity.startsWith('lock.'), battery = p.st(d.battery)?.state;
      return line(p, { entity: d.entity, name: d.name, mark: lock ? (v.secure ? 'lock' : 'unlock') : v.secure ? 'garage' : 'garageopen', tone: v.offline ? 'off' : v.secure ? 'good' : 'bad', detail: `${v.word}${battery > 0 && battery < 20 ? `, Battery ${Math.round(battery)}%` : ''}`, side: doorButton(p, d, v) });
    })}`,
  },
  cameras: {
    title: 'Cameras', brief: (p) => ({ text: `${p.c.cameras.filter((x) => !K.offline(p.st(x.entity))).length} of ${p.c.cameras.length} Online` }), bare: true,
    draw: (p) => html`<div class="group cams">${p.c.cameras.map((x) => { const id = `cameras/${x.id}`; p.at = id; return p.isFolded(id) ? html`<section class="paper shut">${folded(p, id, x.name, { text: 'Folded' })}</section>` : html`<section class="paper photo">${shot(p, x)}${foldButton(p, x.name)}</section>`; })}</div>`,
  },
  cam: {
    title: (p, id) => p.c.cameras.find((x) => x.id === id)?.name, brief: (p, id) => ({ text: K.offline(p.st(p.c.cameras.find((x) => x.id === id).entity)) ? 'Offline' : 'Online' }),
    draw(p, id) { const x = p.c.cameras.find((c) => c.id === id); return p.box ? shot(p, x) : p.bare || p.editing ? html`${head(p, x.name)}${shot(p, x)}` : html`${shot(p, x)}${foldButton(p, x.name)}`; },
  },
  quiet: {
    title: 'State of the House', brief: doorsBrief,
    draw(p) {
      const open = openDoors(p), cams = p.c.cameras, up = cams.filter((x) => !K.offline(p.st(x.entity))).length, got = history(p), hour = Array.isArray(got) ? got.filter((e) => e.at > +p.now - 36e5).length : null;
      return html`<div class="calm ${open.length ? 'bad' : ''}"><span class="mark">${icon(open.length ? 'alert' : 'shield')}</span><div class="ttl"><h2>${open.length ? 'Not Closed Up' : 'All Secure'}</h2><small>${open.length ? open.map(([d, v]) => `${d.name}: ${v.word}`).join(', ') : `${p.c.doors.map((d) => d.name).join(' and ')} ${p.c.doors.length > 1 ? 'Are' : 'Is'} Closed Up`}</small></div>${foldButton(p, 'State of the House')}</div>
        <div class="fact"><b>Cameras</b><span>${up} of ${cams.length} Online</span></div>${hour == null ? nothing : html`<div class="fact"><b>Last Hour</b><span>${hour ? `${hour} Event${hour > 1 ? 's' : ''}` : 'Nothing Happened'}</span></div>`}`;
    },
  },
  activity: {
    title: 'Recent Activity', brief(p) { const got = history(p), e = Array.isArray(got) && got[0]; return { text: e ? `${e.text}, ${ago(e.at, +p.now)}` : 'Nothing Today' }; },
    draw(p) {
      const got = history(p), title = head(p, 'Recent Activity', quiet('24 Hours'));
      if (!Array.isArray(got)) return html`${title}${waiting(got)}`;
      return html`${title}${got.length ? html`<ul class="feed">${got.slice(0, 12).map((e) => html`<li><span class="mark">${icon(e.icon)}</span><b>${e.text}</b><time>${ago(e.at, +p.now)}</time></li>`)}</ul>` : html`<p class="quiet">Nothing happened in the last 24 hours.</p>`}`;
    },
  },
};
