// Lights: one card per room with a tile per lamp, and the short list of all rooms.
import { html, nothing } from '../lit-3.3.3.js';
import * as K from '../core.js?v=1.7.2';
import { icon } from '../icons.js?v=1.7.2';
import { head, line, tile, quiet, countOn } from '../kit.js?v=1.7.2';

const find = (p, id) => p.c.rooms.find((r) => r.id === id);
const words = (p, r) => { const { n } = countOn(p, r.lights); return !n ? (r.lights.length > 1 ? 'All Off' : 'Off') : r.lights.length === 1 ? 'On' : `${n} of ${r.lights.length} On`; };
/** The whole room at once. It says what a tap will do. */
function power(p, r) {
  const s = p.st(r.group), on = s?.state === 'on', armed = p.isArmed(r.group);
  if (K.offline(s) || r.lights.length < 2) return nothing;
  return html`<button class="power ${on ? 'on' : ''} ${armed ? 'is-armed' : ''}" data-entity=${r.group} aria-label="Turn ${r.name} ${on ? 'off' : 'on'}" @click=${() => p.flip(r.group, r.name)}>${armed ? 'Tap Again' : html`${icon('power')}${on ? 'Off' : 'On'}`}</button>`;
}
const tiles = (p, r, more = []) => html`<div class="tiles">${r.lights.map((l) => tile(p, { ...l, icon: l.icon || 'bulb' }, { dim: true }))}${more.map((x) => tile(p, x))}</div>`;

export default {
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
