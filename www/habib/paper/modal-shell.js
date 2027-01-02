// Everything that opens over the page: a centred card with a blurred page behind it, or a bottom sheet on phones.
import { html, nothing, live } from './lit-3.3.3.js';
import * as K from './core.js?v=1.8.2';
import { icon } from './icons.js?v=1.8.2';
import { chart, line, tile, seg, slider, waiting } from './kit.js?v=1.8.2';
import { zoneSpec, zoneLegend, climateHistory } from './cards/climate.js?v=1.8.2';
import { shot } from './cards/security.js?v=1.8.2';
import { rowOptions, chosenRows } from './cards/state.js?v=1.8.2';

const closer = (p) => html`<button class="round x" aria-label="Close" @click=${() => p.close()}>${icon('close')}</button>`;
const BODY = { menu, find, look, favorites, choose, bell, zone, gallery, widget, rows, lamp };
export function modal(p) {
  const s = p.sheet;
  return html`<dialog class=${s.kind} @close=${() => (p.sheet = null)} @click=${(e) => { if (e.target === e.currentTarget) p.close(); }}><div class="sheet">${BODY[s.kind](p, s)}</div></dialog>`;
}

function menu(p) {
  const act = (f) => () => { p.close(); f(); };
  return html`<div class="shead"><h2>Menu</h2>${closer(p)}</div><nav class="pages" aria-label="Pages">${p.pages.map((g) => html`<button data-page=${g.id} aria-current=${g.id === p.page ? 'page' : 'false'} @click=${act(() => p.go(g.id))}><span class="mark">${icon(g.icon)}</span>${g.title}</button>`)}</nav>
    <div class="cmds"><button data-tool="find" @click=${() => p.open({ kind: 'find' })}>${icon('search')}${p.canShop ? 'Find a Light, or Add to Shopping' : 'Find a Light'}</button>
      <button data-tool="arrange" @click=${act(() => p.arrange(true))}>${icon('arrange')}Arrange This Page</button>
      ${p.allPages.length > 1 ? html`<button data-tool="pages" @click=${() => p.open({ kind: 'choose' })}>${icon('book')}Dock and Pages</button>` : nothing}
      <button data-tool="look" @click=${() => p.open({ kind: 'look' })}>${icon('look')}Paper and Display</button>
      <button data-tool="habar" aria-pressed=${!!p.prefs.bar} @click=${act(() => p.setPref({ bar: !p.prefs.bar }))}>${icon('bar')}${p.prefs.bar ? 'Hide' : 'Show'} the Home Assistant Bar</button></div>`;
}
function find(p) {
  const q = p.query.trim().toLowerCase(), c = p.c, label = p.canShop ? 'Find or Add' : 'Find';
  const lights = c.rooms.filter((r) => (r.nursery ? p.allowed.includes('nursery') : p.allowed.includes('lights') || p.allowed.includes(`room:${r.id}`))).flatMap((r) => r.lights.map((l) => ({ ...l, room: r.name })));
  const hit = (...t) => q.split(/\s+/).every((w) => t.join(' ').toLowerCase().includes(w));
  const found = q ? lights.filter((l) => hit(l.name, l.room, 'light')).slice(0, 6) : [];
  const scenes = p.allowed.includes('scenes') ? c.scenes.filter((s) => !q || hit(s.name)) : [], pages = q ? p.pages.filter((g) => hit(g.title)) : [];
  const add = async () => { const t = p.query.trim(); if (await p.addItem(t)) { p.close(); p.say(`${t} is on the shopping list.`); } }, canAdd = p.canShop && q;
  return html`<h2 class="sr">${label}</h2><form class="field" @submit=${(e) => { e.preventDefault(); if (canAdd && !found.length && !scenes.length && !pages.length) add(); }}>${icon('search')}
    <input autofocus autocomplete="off" aria-label=${label} placeholder=${p.canShop ? 'Find a Light, or Add to Shopping' : 'Find a Light'} .value=${live(p.query)} @input=${(e) => { p.query = e.target.value; p.requestUpdate(); }}>${closer(p)}</form>
    <div class="found">${found.map((l) => { const s = p.st(l.entity), off = K.offline(s), on = s?.state === 'on', name = `${l.room}, ${l.name}`; return line(p, { entity: l.entity, name, mark: 'bulb', on, tone: off ? 'off' : null, detail: off ? 'Offline' : on ? 'On' : 'Off', press: off ? null : () => p.flip(l.entity, name) }); })}
    ${pages.map((g) => html`<div class="row"><button class="hit" @click=${() => { p.close(); p.go(g.id); }}><span class="mark">${icon(g.icon)}</span><span class="txt"><b>${g.title}</b><small>Open the Page</small></span></button></div>`)}
    ${scenes.map((s) => line(p, { entity: s.entity, name: s.name, mark: s.icon, detail: 'Scene', press: () => { p.close(); p.do(s.entity, 'scene.turn_on', { name: s.name }); } }))}
    ${canAdd ? html`<div class="row"><button class="hit" data-additem @click=${add}><span class="mark">${icon('basket')}</span><span class="txt"><b>Add “${K.titleCase(p.query.trim())}”</b><small>To the Shopping List</small></span></button></div>` : nothing}
    ${q && !found.length && !scenes.length && !pages.length && !canAdd ? html`<p class="quiet">No light has that name.</p>` : nothing}</div>`;
}
function look(p) {
  const { size } = p;
  return html`<div class="shead"><h2>Paper and Display</h2>${closer(p)}</div><div class="opt wrap"><span>Page</span>${seg([['light', 'Paper'], ['night', 'Night'], ['auto', 'Match Device']], p.prefs.look, (v) => p.setPref({ look: v }), { label: 'Page colour', key: 'look' })}</div>
    <div class="opt"><span class="txt"><span>Text and Buttons</span><small>For This Device Only</small></span><div class="stepper size"><button aria-label="Smaller text" data-size="-" ?disabled=${size <= K.SIZES[0]} @click=${() => p.setPref({ size: K.stepSize(size, -1) })}>${icon('minus')}</button><output aria-live="polite">${Math.round(size * 100)}%</output><button aria-label="Larger text" data-size="+" ?disabled=${size >= K.SIZES.at(-1)} @click=${() => p.setPref({ size: K.stepSize(size, 1) })}>${icon('plus')}</button></div></div>
    <div class="opt"><span class="txt"><span>Solid Cards</span><small>No See-Through Surfaces</small></span><button class="pill" data-solid aria-pressed=${!!p.prefs.solid} @click=${() => p.setPref({ solid: !p.prefs.solid })}>${p.prefs.solid ? 'On' : 'Off'}</button></div>
    <div class="btns"><button class="pill strong" @click=${() => p.close()}>Done</button></div><p class="quiet mid">Paper ${K.VERSION}</p>`;
}
function favorites(p) {
  const ids = p.favorites().map((f) => f.entity);
  return html`<div class="shead"><h2>Favorites</h2>${closer(p)}</div><p class="quiet">Tap to add or remove. New ones go to the end.</p>
    ${p.choices.map((g) => html`<h3 class="caps">${g.title}</h3>${g.items.map((x) => { const on = ids.includes(x.entity); return html`<div class="row"><button class="hit pick" role="switch" aria-checked=${on} data-pick=${x.entity} @click=${() => p.pickFavorites(on ? ids.filter((i) => i !== x.entity) : [...ids, x.entity])}><span class="mark">${icon(x.icon)}</span><span class="txt"><b>${x.name}</b>${x.note === 'All Lamps' ? html`<small>All Lamps</small>` : nothing}</span>${icon('star')}</button></div>`; })}`)}
    <div class="btns stay"><button class="pill strong" @click=${() => p.close()}>Done</button></div>`;
}
/** Everything that can stand on a free page, one group at a time. */
const SHELVES = [['home', 'Home', /^(date|month|prayers|favorites|quiet)$/], ['rooms', 'Rooms and Lights', /^(level:.*|lightsum|lights|scenes|nursery|room:.*)$/], ['climate', 'Climate', /^(floor:.*|comfort|climate24)$/], ['security', 'Security', /^(doors|activity|cam:.*)$/], ['outside', 'Outside', /^(garage|weather)$/], ['machines', 'Appliances', /^(appliances|appliance:.*|litter)$/], ['house', 'Household', null], ['listening', 'Listening', /^media$/], ['layout', 'Layout', /^line$/]];
export const shelfOf = (id) => (SHELVES.find(([, , ids]) => ids?.test(id)) || SHELVES.find(([, , ids]) => !ids))[0];
const MARKS = { date: 'page', month: 'page', prayers: 'moon', favorites: 'star', lights: 'bulb', level: 'bulb', lightsum: 'bulb', appliance: 'washer', scenes: 'sunset', nursery: 'crib', comfort: 'home', climate24: 'bars', floor: 'thermo', doors: 'lock', quiet: 'shield', activity: 'walk', cam: 'camera', garage: 'garage', weather: 'partly', shopping: 'basket', appliances: 'washer', litter: 'paw', family: 'person', tonight: 'bell', system: 'grid', media: 'speaker', energy_day: 'bolt', energy_week: 'bolt', energy_now: 'bolt' };
function gallery(p) {
  const now = p.shelf || 'home', on = (id) => p.boxes?.some((b) => b.id === id), cards = p.allowed.filter((id) => p.mayPlace(id)), lines = (p.boxes || []).filter((b) => /^line:/.test(b.id)).length;
  const row = (id, name, mark, note) => html`<button class="hit pick" role="switch" aria-checked=${!!on(id)} data-widget=${id} @click=${() => (on(id) ? p.saveCanvas(p.boxes.filter((b) => b.id !== id)) : p.addWidget(id))}><span class="mark">${icon(mark)}</span><span class="txt"><b>${name}</b>${note ? html`<small>${note}</small>` : nothing}</span><i class="sw"></i></button>`;
  const card = (id) => row(id, p.nameOf(id), id.startsWith('room:') ? p.c.rooms.find((r) => `room:${r.id}` === id).icon : id.startsWith('appliance:') ? p.c.appliances.find((a) => `appliance:${a.id}` === id).icon : MARKS[id.split(':')[0]] || 'page', id.startsWith('room:') ? 'Whole Room, with Dimmers' : id.startsWith('level:') ? 'A Line for Each Room' : '');
  const here = cards.filter((id) => shelfOf(id) === now), singles = now === 'rooms' ? p.choices : [];
  const shelves = SHELVES.filter(([key]) => key === 'layout' || cards.some((id) => shelfOf(id) === key));
  return html`<div class="shead"><h2>Add a Widget</h2>${closer(p)}</div><p class="quiet">Tap to put it on the page or take it off. Then drag it where you want it.</p>
    <nav class="shelves" aria-label="Kinds of widgets">${shelves.map(([key, title]) => html`<button class="chip" data-shelf=${key} aria-pressed=${key === now} @click=${() => { p.shelf = key; p.requestUpdate(); }}>${title}</button>`)}</nav>
    <div class="shelf">${here.map(card)}${now === 'layout' ? html`<button class="hit pick" data-addline @click=${() => p.addWidget(p.nextLine)}><span class="mark">${icon('minus')}</span><span class="txt"><b>Separator Line</b><small>${lines ? `${lines} on This Page. Tap to Add Another` : 'A Thin Line Between Sections'}</small></span>${icon('plus')}</button>` : nothing}</div>
    ${singles.map((g) => html`<h3 class="caps">${g.title === 'Scenes' ? 'Single Scenes' : `${g.title}, One Button Each`}</h3><div class="shelf">${g.items.map((x) => row(`item:${x.entity}`, x.name, x.icon, x.note === 'All Lamps' ? 'All Lamps' : ''))}</div>`)}
    <div class="btns stay"><button class="pill strong" @click=${() => p.close()}>Done</button></div>`;
}
function widget(p, { id }) { return html`<h2 class="sr">${p.nameOf(id)}</h2><div class="solo">${p.whole(id)}</div>${closer(p)}`; }
function choose(p) {
  const home = p.allPages[0].id, off = p.allPages.filter((g) => !p.pages.some((x) => x.id === g.id)), n = p.pages.length;
  const row = (g, i) => { const on = i >= 0, text = !on ? 'Hidden' : i === 0 ? 'Opens First' : i < K.DOCK ? 'In the Dock' : 'In the Menu Only';
    return html`<div class="row" data-row=${g.id}><div class="hit"><span class="mark">${icon(g.icon)}</span><span class="txt"><b>${g.title}</b><small>${text}</small></span></div>
      ${on ? html`<button class="round" data-up=${g.id} aria-label="Move ${g.title} up" ?disabled=${i === 0} @click=${() => p.movePage(g.id, i - 1)}>${icon('up')}</button><button class="round" data-down=${g.id} aria-label="Move ${g.title} down" ?disabled=${i === n - 1} @click=${() => p.movePage(g.id, i + 1)}>${icon('down')}</button>` : nothing}
      <button class="toggle" role="switch" aria-checked=${on} aria-label="Show ${g.title}" data-show=${g.id} ?disabled=${g.id === home} @click=${() => p.showPage(g.id, !on)}><i class="sw"></i></button></div>`; };
  return html`<div class="shead"><h2>Dock and Pages</h2>${closer(p)}</div><p class="quiet">${p.who === 'kiosk' ? 'For this tablet.' : 'For you, on all your devices.'} The first page is the one that opens. The dock holds ${K.DOCK}; you can also hold an icon there and drag it.</p>
    ${p.pages.map(row)}${off.map((g) => row(g, -1))}
    ${p._places ? html`<button class="link" data-dockreset @click=${() => p.movePage(null)}>Put Back the Original Order</button>` : nothing}
    <div class="btns stay"><button class="pill strong" @click=${() => p.close()}>Done</button></div>`;
}
/** The rows of State of the House: which ones, and in what order. */
function rows(p) {
  const all = rowOptions(p), mine = chosenRows(p), off = all.filter((r) => !mine.includes(r.id)), move = (id, to) => { const rest = mine.filter((x) => x !== id); rest.splice(to, 0, id); p.setRows(rest); };
  const one = (r, i) => html`<div class="row" data-choice=${r.id}><div class="hit"><span class="mark">${icon(r.icon)}</span><span class="txt"><b>${r.name}</b><small>${r.value}${r.long || ''}</small></span></div>
      ${i >= 0 ? html`<button class="round" data-up=${r.id} aria-label="Move ${r.name} up" ?disabled=${i === 0} @click=${() => move(r.id, i - 1)}>${icon('up')}</button><button class="round" data-down=${r.id} aria-label="Move ${r.name} down" ?disabled=${i === mine.length - 1} @click=${() => move(r.id, i + 1)}>${icon('down')}</button>` : nothing}
      <button class="toggle" role="switch" aria-checked=${i >= 0} aria-label="Show ${r.name}" data-show=${r.id} @click=${() => p.setRows(i >= 0 ? mine.filter((x) => x !== r.id) : [...mine, r.id])}><i class="sw"></i></button></div>`;
  return html`<div class="shead"><h2>State of the House</h2>${closer(p)}</div><p class="quiet">${p.who === 'kiosk' ? 'For this tablet.' : 'For you, on all your devices.'} Anything that needs a look is shown first, also when its row is switched off.</p>
    ${mine.map((id, i) => one(all.find((r) => r.id === id), i))}${off.map((r) => one(r, -1))}
    ${Array.isArray(p.rows) ? html`<button class="link" data-rowsreset @click=${() => p.setRows(undefined)}>Put Back the Original Rows</button>` : nothing}
    <div class="btns stay"><button class="pill strong" @click=${() => p.close()}>Done</button></div>`;
}
function bell(p) {
  const x = p.bellCamera, porch = p.c.rooms.find((r) => r.id === p.config.doorbell.room);
  return html`<div class="shead"><h2>Someone Is at the Door</h2>${closer(p)}</div>${shot(p, x)}${porch && p.policy.writable.has(porch.group) ? html`<div class="tiles">${porch.lights.map((l) => tile(p, { ...l, icon: 'bulb' }))}</div>` : nothing}<div class="btns"><button class="pill strong" autofocus @click=${() => p.close()}>Close</button></div>`;
}
function zone(p, { entity }) {
  const t = p.c.climate.find((x) => x.entity === entity), got = climateHistory(p);
  return html`<div class="shead"><div class="ttl"><h2>${t.name}</h2><small>Last 24 hours. Drag across the chart to read it.</small></div>${got?.zones ? zoneLegend(got) : nothing}${closer(p)}</div>
    ${got?.zones ? chart(zoneSpec(p, t, got), 'full') : waiting(got)}<button class="link" @click=${() => { p.close(); p.more(entity); }}>All Settings</button>`;
}
/** The strip at the top of a sheet from below: pull it down to close. */
function grabber(p) {
  const sheet = (e) => e.currentTarget.closest('dialog'), end = (e) => { const d = sheet(e), by = p.pull?.by || 0; p.pull = null; d.style.transition = ''; if (by > 70) return p.close(); d.style.transform = ''; };
  return html`<div class="grab" aria-hidden="true" @pointerdown=${(e) => { e.currentTarget.setPointerCapture(e.pointerId); p.pull = { y: e.clientY, by: 0 }; sheet(e).style.transition = 'none'; }}
    @pointermove=${(e) => { if (!p.pull) return; p.pull.by = Math.max(0, e.clientY - p.pull.y); sheet(e).style.transform = `translateY(${p.pull.by}px)`; }} @pointerup=${end} @pointercancel=${end}><i></i></div>`;
}
/** One lamp or one room: on or off, how bright, and three colors. */
function lamp(p, { entity }) {
  const s = p.st(entity), { name, room, icon: mark } = K.lampName(p.c, entity), off = K.offline(s), on = s?.state === 'on', tone = K.toneOf(s), tones = off ? [] : K.tonesFor(s), pct = on ? Math.max(1, Math.round((s.attributes.brightness ?? 255) / 2.55)) : 0, shown = p.drag.get(entity) ?? pct;
  return html`${grabber(p)}<div class="shead ${on ? 'is-on' : ''}"><span class="mark">${icon(mark)}</span><div class="ttl"><h2>${name}</h2><small>${room}</small></div>
      ${off ? nothing : html`<button class="power ${on ? 'on' : ''}" data-power aria-label="Turn ${name} ${on ? 'off' : 'on'}" @click=${() => p.flip(entity, name)}>${icon('power')}${on ? 'Off' : 'On'}</button>`}${closer(p)}</div>
    ${off ? html`<p class="quiet">This lamp is offline. Check that it has power.</p>` : K.canDim(s) ? html`<div class="level"><span>Brightness</span><b role="status">${shown ? `${shown}%` : 'Off'}</b></div><div class="bright" style="--v:${shown}%">${slider(p, { entity, now: pct, label: `${name} brightness`, show: false, commit: (v) => (v ? p.do(entity, 'light.turn_on', { data: { brightness_pct: v }, name }) : p.do(entity, 'light.turn_off', { name })) })}</div>` : html`<p class="quiet">This one only switches on and off.</p>`}
    ${tones.length ? html`<div class="tones" role="group" aria-label="Color">${tones.map((t) => html`<button data-tone=${t.id} aria-pressed=${tone === t.id} @click=${() => tone !== t.id && p.do(entity, 'light.turn_on', { data: t.data, name })}><i></i>${t.name}</button>`)}</div>` : nothing}`;
}
