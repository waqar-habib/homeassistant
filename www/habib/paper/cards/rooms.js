// Lights: a card per part of the house with one line per room, one card per room with a tile per lamp, and the short list of all rooms.
import { html, nothing } from '../lit-3.3.3.js';
import * as K from '../core.js?v=1.8.0';
import { icon } from '../icons.js?v=1.8.0';
import { head, line, tile, quiet, countOn, button, slider, foldButton } from '../kit.js?v=1.8.0';

const find = (p, id) => p.c.rooms.find((r) => r.id === id);
const words = (p, r) => { const { n } = countOn(p, r.lights); return !n ? (r.lights.length > 1 ? 'All Off' : 'Off') : r.lights.length === 1 ? 'On' : `${n} of ${r.lights.length} On`; };
/** The whole room at once. It says what a tap will do. */
function power(p, r) {
  const s = p.st(r.group), on = s?.state === 'on', armed = p.isArmed(r.group);
  if (K.offline(s) || r.lights.length < 2) return nothing;
  return html`<button class="power ${on ? 'on' : ''} ${armed ? 'is-armed' : ''}" data-entity=${r.group} aria-label="Turn ${r.name} ${on ? 'off' : 'on'}" @click=${() => p.flip(r.group, r.name)}>${armed ? 'Tap Again' : html`${icon('power')}${on ? 'Off' : 'On'}`}</button>`;
}
const tiles = (p, r, more = []) => html`<div class="tiles">${r.lights.map((l) => tile(p, { ...l, icon: l.icon || 'bulb' }, { dim: true }))}${more.map((x) => tile(p, x))}</div>`;

// ---------- the Lights page: one line per room ----------
const dimmable = (p, l) => { const s = p.st(l.entity); return !K.offline(s) && (s.attributes.supported_color_modes || []).some((m) => m !== 'onoff'); };
/** The mark and name switch the room, the slider dims the lamps that are on, the arrow shows every lamp. */
function roomLine(p, r) {
  const dead = r.lights.filter((l) => K.offline(p.st(l.entity))).length, off = K.offline(p.st(r.group)) || dead === r.lights.length, lit = r.lights.filter((l) => p.st(l.entity)?.state === 'on'), dims = lit.filter((l) => dimmable(p, l)), armed = p.isArmed(r.group), set = armed && p.armed.data?.brightness_pct, more = r.lights.length > 1 || r.extras?.length;
  const now = dims.length ? Math.max(1, Math.round(K.average(dims.map((l) => (p.st(l.entity).attributes.brightness ?? 255) / 2.55)))) : 0, boxed = !!p.box, open = !boxed && p.openRooms.has(r.id), id = r.nursery ? 'nursery' : `room:${r.id}`;
  const show = () => { if (boxed) return p.open({ kind: 'widget', id }); if (!p.openRooms.delete(r.id)) p.openRooms.add(r.id); p.requestUpdate(); };
  return html`<div class="lr ${lit.length ? 'is-on' : ''} ${off ? 'is-off' : ''} ${armed ? 'is-armed' : ''} ${p.waiting(r.group) ? 'is-wait' : ''}" data-room=${r.id}>
      ${button(p, 'tap', r.group, off ? null : () => p.flip(r.group, r.name), html`<span class="mark">${icon(r.icon || 'bulb')}</span><span class="txt"><b>${r.name}</b><small>${armed ? (set ? `Tap Again for ${set}%` : 'Tap Again to Confirm') : off ? 'Offline' : `${words(p, r)}${dead ? `, ${dead} Offline` : r.nursery ? ', Asks Twice' : ''}`}</small></span>`, { on: lit.length > 0 })}
      <span class="pct">${dims.length ? `${p.drag.get(r.group) ?? now}%` : ''}</span>${more ? html`<button class="open" data-lamps=${r.id} aria-label="Lamps in ${r.name}" aria-expanded=${boxed ? nothing : open} aria-haspopup=${boxed ? 'dialog' : nothing} @click=${show}>${icon(boxed ? 'go' : 'chev')}</button>` : html`<span class="open"></span>`}
      ${dims.length ? slider(p, { entity: r.group, now, min: 1, label: `${r.name} brightness`, show: false, commit: (v) => p.do(r.group, 'light.turn_on', { data: { brightness_pct: v }, name: r.name, many: dims.map((l) => l.entity) }) }) : nothing}</div>
    ${open ? html`<div class="lamps">${tiles(p, r, (r.extras || []).map((x) => ({ ...x, note: '' })))}</div>` : nothing}`;
}
const onLevel = (p, id) => p.lightRooms().filter((r) => r.level && K.levelId(r) === `level:${id}`);

export default {
  level: {
    title: (p, id) => onLevel(p, id)[0]?.level || 'Lights',
    brief: (p, id) => countOn(p, onLevel(p, id).flatMap((r) => r.lights)),
    draw(p, id) { const rooms = onLevel(p, id), { n } = countOn(p, rooms.flatMap((r) => r.lights)); return html`${head(p, rooms[0]?.level || 'Lights', quiet(n ? `${n} On` : 'All Off'), { go: 'rooms' })}<div class="rooms">${rooms.map((r) => roomLine(p, r))}</div>`; },
  },
  lightsum: {
    title: 'Lights Now',
    brief: (p) => countOn(p, p.lightRooms().flatMap((r) => r.lights)),
    draw(p) {
      const rooms = p.lightRooms(), count = (f) => countOn(p, rooms.filter(f).flatMap((r) => r.lights)).n, inside = count((r) => !r.outdoor && !r.nursery), nursery = count((r) => r.nursery), out = count((r) => r.outdoor), n = inside + nursery + out;
      return html`<div class="sum"><span class="txt"><b>${n ? `${n} Light${n > 1 ? 's' : ''} On` : 'All Lights Off'}</b><small>${n ? [inside && `${inside} Indoors`, nursery && `${nursery} in the Nursery`, out && `${out} Outside`].filter(Boolean).join(', ') : 'Nothing to Switch Off'}</small></span>${foldButton(p, 'Lights Now')}
        ${inside ? html`<button class="pill strong" data-entity=${p.c.lights_off} @click=${() => p.do(p.c.lights_off, 'scene.turn_on', { name: 'Lights Off' })}>Turn Off Indoors</button>` : nothing}</div>`;
    },
  },
  room: {
    title: (p, id) => find(p, id)?.name,
    brief: (p, id) => countOn(p, find(p, id).lights),
    draw(p, id) { const r = find(p, id); return html`${head(p, r.name, power(p, r), { mark: r.icon, sub: words(p, r) })}${tiles(p, r, r.extras)}`; },
  },
  nursery: {
    title: 'Nursery',
    brief: (p) => countOn(p, p.c.rooms.find((r) => r.nursery).lights),
    draw(p) {
      const r = p.c.rooms.find((x) => x.nursery);
      return html`${head(p, r.name, power(p, r), { mark: r.icon, sub: `${words(p, r)}, Asks Twice` })}${tiles(p, r)}
        ${r.extras?.length ? html`<div class="tiles extra">${r.extras.map((x) => tile(p, { ...x, note: x.note || (x.entity.startsWith('scene.') ? 'Sets the Lamps' : '') }))}</div>` : nothing}`;
    },
  },
  lights: {
    title: 'Lights',
    brief: (p) => countOn(p, p.lightRooms().flatMap((r) => r.lights)),
    draw(p) {
      const rooms = p.lightRooms(), isOn = (l) => p.st(l.entity)?.state === 'on', indoors = rooms.filter((r) => !r.nursery).flatMap((r) => r.lights).some(isOn);
      return html`${head(p, 'Lights', indoors ? html`<button class="link" data-entity=${p.c.lights_off} @click=${() => p.do(p.c.lights_off, 'scene.turn_on', { name: 'Lights Off' })}>Turn Off Indoors</button>` : quiet(rooms.flatMap((r) => r.lights).some(isOn) ? 'Nursery On' : 'All Off'), { go: 'rooms' })}
        ${rooms.map((r) => { const off = K.offline(p.st(r.group)), { n } = countOn(p, r.lights); return line(p, { entity: r.group, name: r.name, mark: r.icon || 'bulb', on: n > 0, tone: off ? 'off' : null, detail: off ? 'Offline' : words(p, r), press: off ? null : () => p.flip(r.group, r.name) }); })}`;
    },
  },
};
