// Outside: the garage door with one large button, and tonight's exceptions. Outdoor lamps are a room card (rooms.js).
import { html } from '../lit-3.3.3.js';
import * as K from '../core.js?v=1.5.0';
import { head, line, doorButton, quiet, countOn } from '../kit.js?v=1.5.0';

const door = (p) => p.c.doors.find((d) => d.entity.startsWith('cover.'));
export default {
  garage: {
    title: 'Garage Door', brief(p) { const v = K.doorView(door(p), p.hass.states); return { text: v.word, bad: !v.secure }; },
    draw(p) {
      const d = door(p), v = K.doorView(d, p.hass.states), hold = K.safetyFor(d.entity, p.policy) === 'hold';
      return html`${head(p, 'Garage Door', html`<span class="quiet ${v.secure ? 'good' : 'bad'}">${v.word}</span>`, { mark: v.secure ? 'garage' : 'garageopen' })}${v.action ? doorButton(p, d, v, { cls: 'bigdoor', long: true }) : html`<p class="quiet">${v.offline ? 'The door does not answer.' : 'The door is moving.'}</p>`}
        ${v.action ? html`<p class="quiet mid">${hold ? 'Press and hold' : 'Tap twice'} to move the door, so a bump does not set it off.</p>` : ''}`;
    },
  },
  tonight: {
    title: 'Tonight', brief: (p) => countOn(p, p.c.overrides),
    draw: (p) => html`${head(p, 'Tonight', quiet('Asks Twice'))}${p.c.overrides.map((o) => { const s = p.st(o.entity), off = K.offline(s), on = s?.state === 'on'; return line(p, { entity: o.entity, name: o.name, mark: o.icon, on, tone: off ? 'off' : null, detail: off ? 'Offline' : on ? 'On' : 'Off', press: off ? null : () => p.flip(o.entity, o.name) }); })}`,
  },
};
