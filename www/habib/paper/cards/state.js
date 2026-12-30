// State of the House: one line that says whether anything needs you, and the rows each person chose. Nothing is switched here.
import { html, nothing } from '../lit-3.3.3.js';
import * as K from '../core.js?v=1.8.1';
import * as M from '../machines.js?v=1.8.1';
import { icon } from '../icons.js?v=1.8.1';
import { head, countOn, deg } from '../kit.js?v=1.8.1';

const NUMBER = ['Nothing', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'], FIRST = 6;
const MODE = { heat_cool: 'Auto' };
const doorId = (d) => `door:${d.entity.split('.')[1]}`;
/** Every row there is for this person, in the house's order: {id, name, icon, value, tone, covers, go, card}. `long` words are left out in a narrow widget. */
export function rowOptions(p) {
  const { c } = p, st = p.hass.states, may = (id) => p.allowed.includes(id), lamps = p.lightRooms().flatMap((r) => r.lights), dark = lamps.filter((l) => K.offline(p.st(l.entity))), up = c.cameras.filter((x) => !K.offline(p.st(x.entity)));
  const cells = c.attention.filter((a) => a.battery).map((a) => ({ a, v: Number.parseFloat(p.st(a.entity)?.state) })).filter((x) => Number.isFinite(x.v)), weak = cells.filter((x) => x.v < x.a.below), box = c.appliances.find((a) => a.kind === 'litter');
  const list = c.appliances.map((a) => M.machine(a, st, +p.now)), on = list.filter(M.running), next = p.prayers().next, buy = p.items.filter((i) => i.status === 'needs_action').length, home = c.people.filter((x) => p.st(x.entity)?.state === 'home').length;
  return [
    ...(may('doors') ? c.doors.map((d) => { const v = K.doorView(d, st), lock = d.entity.startsWith('lock.'); return { id: doorId(d), name: d.name, icon: lock ? (v.secure ? 'lock' : 'unlock') : v.secure ? 'garage' : 'garageopen', value: v.word, tone: v.secure ? 'good' : 'bad', covers: [d.entity], go: 'security', card: 'doors' }; }) : []),
    ...(may('lights') ? [{ id: 'lights', name: 'Lights', icon: 'bulb', value: `${countOn(p, lamps).n || 'All'} ${countOn(p, lamps).n ? 'On' : 'Off'}`, long: dark.length ? `, ${dark.length} Offline` : '', tone: dark.length ? 'bad' : '', covers: lamps.map((l) => l.entity), go: 'rooms', card: 'lights' }] : []),
    ...(may('climate') ? c.climate.map((t) => { const s = p.st(t.entity), off = K.offline(s); return { id: `climate:${t.entity.split('.')[1]}`, name: t.name, icon: 'thermo', value: off ? 'Offline' : deg(s.attributes.current_temperature), long: off ? '' : `, ${MODE[s.state] || K.human(s.state)}`, tone: off ? 'bad' : '', covers: [t.entity], go: 'climate', card: `floor:${t.entity.split('.')[1]}` }; }) : []),
    ...(may('cameras') ? [{ id: 'cameras', name: 'Cameras', icon: 'camera', value: `${up.length} of ${c.cameras.length}`, long: ' Online', tone: up.length < c.cameras.length ? 'bad' : '', covers: c.cameras.map((x) => x.entity), go: 'security' }] : []),
    ...(may('family') ? [{ id: 'family', name: 'Family', icon: 'person', value: home === c.people.length ? 'All Home' : home ? `${home} Home` : 'Away', covers: [], card: 'family' }] : []),
    ...(may('appliances') ? [{ id: 'appliances', name: 'Appliances', icon: 'washer', value: on.length ? `${on.length} Running` : 'All Idle', covers: [], go: 'appliances', card: 'appliances' }] : []),
    ...(may('litter') && box ? [{ id: 'litter', name: 'Litter Box', icon: 'paw', value: M.short(list.find((m) => m.kind === 'litter')), tone: p.st(box.status)?.state === 'error' ? 'bad' : '', covers: [box.status], go: 'appliances', card: 'litter' }] : []),
    ...(may('quiet') && cells.length ? [{ id: 'batteries', name: 'Batteries', icon: 'bolt', value: weak.length ? `${weak.length} Low` : 'All Good', tone: weak.length ? 'bad' : 'good', covers: cells.map((x) => x.a.entity) }] : []),
    ...(may('shopping') ? [{ id: 'shopping', name: 'Shopping', icon: 'basket', value: buy ? `${buy} to Buy` : 'Nothing', covers: [], go: 'house', card: 'shopping' }] : []),
    ...(may('prayers') && next ? [{ id: 'prayer', name: 'Next Prayer', icon: 'moon', value: next.name, long: `, ${K.clock(next.at)}`, covers: [], go: 'today', card: 'prayers' }] : []),
  ];
}
/** The ids a person sees, in their order. Without a choice: the first six. */
export const chosenRows = (p) => { const all = rowOptions(p).map((r) => r.id); return Array.isArray(p.rows) ? p.rows.filter((id) => all.includes(id)) : all.slice(0, FIRST); };
const issues = (p) => K.houseIssues({ ...p.c, rooms: p.lightRooms() }, p.hass.states);
const joined = (list) => (list.length > 3 ? `${list.slice(0, 2).join(', ')} and ${list.length - 2} More` : list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : list[0]);

/** A row opens the page behind it. On that page itself, or when the page is hidden, its card opens instead. */
function row(p, r) {
  const page = r.go && r.go !== p.page && p.pages.some((g) => g.id === r.go), tap = page ? () => p.go(r.go) : r.card ? () => p.open({ kind: 'widget', id: r.card }) : r.entity ? () => p.more(r.entity) : null;
  const inner = html`<b>${icon(r.icon)}${r.name}</b><span class=${r.tone || ''}>${r.value}${r.long ? html`<span class="long">${r.long}</span>` : nothing}</span>`, cls = `fact ${r.tone === 'bad' ? 'hot' : ''}`;
  return tap && !p.editing ? html`<button class=${cls} data-row=${r.id} @click=${tap}>${inner}</button>` : html`<div class=${cls} data-row=${r.id}>${inner}</div>`;
}
export default {
  quiet: {
    title: 'State of the House',
    brief(p) { const n = issues(p).length; return { text: n ? `${n} Issue${n > 1 ? 's' : ''}` : 'No Issues', bad: n > 0 }; },
    draw(p) {
      const found = issues(p), all = rowOptions(p), mine = chosenRows(p).map((id) => all.find((r) => r.id === id)), n = found.length, word = `Issue${n > 1 ? 's' : ''}`;
      // What needs a look and has no row of its own joins the rows, and everything that needs a look goes first.
      const extra = found.filter((x) => !mine.some((r) => r.covers.includes(x.entity))).map((x) => ({ id: x.entity, entity: x.entity, name: x.name, icon: x.icon, value: x.value, tone: 'bad', covers: [] })), bad = [...mine.filter((r) => r.tone === 'bad'), ...extra], few = p.fixed && !p.bare, rows = few ? bad.slice(0, 2) : [...bad, ...mine.filter((r) => r.tone !== 'bad')];   // in a column that fills the screen a long list may not shrink the whole page
      return html`${head(p, html`<span class="long">State of the </span>House`, few ? html`<button class="link" data-all="quiet" aria-label="All rows of State of the House" @click=${() => p.open({ kind: 'widget', id: 'quiet' })}>Show All</button>` : html`<button class="link" data-rows aria-label="Choose the rows of State of the House" @click=${() => p.open({ kind: 'rows' })}>Edit</button>`, { name: 'State of the House' })}
        <div class="top1 ${n ? 'bad' : ''}"><span class="mark">${icon(n ? 'alert' : 'shield')}</span><span class="txt"><b>${n ? `${n} ${word}` : 'No Issues'}<span class="long"> Detected</span></b><small>${n ? joined(found.map((x) => x.name)) : !mine.length ? 'No Rows Chosen' : `${NUMBER[mine.length] || mine.length} Item${mine.length === 1 ? '' : 's'} Validated`}</small></span></div>
        <div class="stats">${rows.map((r) => row(p, r))}</div>`;
    },
  },
};
