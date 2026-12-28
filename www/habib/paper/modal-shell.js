// Everything that opens over the page: a centred card with a blurred page behind it, or a bottom sheet on phones.
import { html, nothing, live } from './lit-3.3.3.js';
import * as K from './core.js?v=1.4.0';
import { icon } from './icons.js?v=1.4.0';
import { chart, line, tile, seg, waiting } from './kit.js?v=1.4.0';
import { zoneSpec, zoneLegend, climateHistory } from './cards/climate.js?v=1.4.0';
import { shot } from './cards/security.js?v=1.4.0';

const closer = (p) => html`<button class="round x" aria-label="Close" @click=${() => p.close()}>${icon('close')}</button>`;
const BODY = { menu, find, look, favorites, choose, bell, zone };
export function modal(p) {
  const s = p.sheet;
  return html`<dialog class=${s.kind} @close=${() => (p.sheet = null)} @click=${(e) => { if (e.target === e.currentTarget) p.close(); }}><div class="sheet">${BODY[s.kind](p, s)}</div></dialog>`;
}

function menu(p) {
  const act = (f) => () => { p.close(); f(); };
  return html`<div class="shead"><h2>Menu</h2>${closer(p)}</div><nav class="pages" aria-label="Pages">${p.pages.map((g) => html`<button data-page=${g.id} aria-current=${g.id === p.page ? 'page' : 'false'} @click=${act(() => p.go(g.id))}><span class="mark">${icon(g.icon)}</span>${g.title}</button>`)}</nav>
    <div class="cmds"><button data-tool="find" @click=${() => p.open({ kind: 'find' })}>${icon('search')}${p.canShop ? 'Find a light, or add to shopping' : 'Find a light'}</button>
      <button data-tool="arrange" @click=${act(() => { p.editing = true; scrollTo(0, 0); })}>${icon('arrange')}Arrange this page</button>
      ${p.allPages.length > 1 ? html`<button data-tool="pages" @click=${() => p.open({ kind: 'choose' })}>${icon('book')}Show or hide pages</button>` : nothing}
      <button data-tool="look" @click=${() => p.open({ kind: 'look' })}>${icon('look')}Paper and display</button>
      <button data-tool="habar" aria-pressed=${!!p.prefs.bar} @click=${act(() => p.setPref({ bar: !p.prefs.bar }))}>${icon('bar')}${p.prefs.bar ? 'Hide' : 'Show'} the Home Assistant bar</button></div>`;
}
function find(p) {
  const q = p.query.trim().toLowerCase(), c = p.c, label = p.canShop ? 'Find or add' : 'Find';
  const lights = c.rooms.filter((r) => (r.nursery ? p.allowed.includes('nursery') : p.allowed.includes('lights') || p.allowed.includes(`room:${r.id}`))).flatMap((r) => r.lights.map((l) => ({ ...l, room: r.name })));
  const hit = (...t) => q.split(/\s+/).every((w) => t.join(' ').toLowerCase().includes(w));
  const found = q ? lights.filter((l) => hit(l.name, l.room, 'light')).slice(0, 6) : [];
  const scenes = p.allowed.includes('scenes') ? c.scenes.filter((s) => !q || hit(s.name)) : [], pages = q ? p.pages.filter((g) => hit(g.title)) : [];
  const add = async () => { const t = p.query.trim(); if (await p.addItem(t)) { p.close(); p.say(`${t} is on the shopping list.`); } }, canAdd = p.canShop && q;
  return html`<h2 class="sr">${label}</h2><form class="field" @submit=${(e) => { e.preventDefault(); if (canAdd && !found.length && !scenes.length && !pages.length) add(); }}>${icon('search')}
    <input autofocus autocomplete="off" aria-label=${label} placeholder=${p.canShop ? 'Find a light, or add to shopping' : 'Find a light'} .value=${live(p.query)} @input=${(e) => { p.query = e.target.value; p.requestUpdate(); }}>${closer(p)}</form>
    <div class="found">${found.map((l) => { const s = p.st(l.entity), off = K.offline(s), on = s?.state === 'on', name = `${l.room}, ${l.name.toLowerCase()}`; return line(p, { entity: l.entity, name, mark: 'bulb', on, tone: off ? 'off' : null, detail: off ? 'Offline' : on ? 'On' : 'Off', press: off ? null : () => p.flip(l.entity, name) }); })}
    ${pages.map((g) => html`<div class="row"><button class="hit" @click=${() => { p.close(); p.go(g.id); }}><span class="mark">${icon(g.icon)}</span><span class="txt"><b>${g.title}</b><small>Open the page</small></span></button></div>`)}
    ${scenes.map((s) => line(p, { entity: s.entity, name: s.name, mark: s.icon, detail: 'One tap', press: () => { p.close(); p.do(s.entity, 'scene.turn_on', { name: s.name }); } }))}
    ${canAdd ? html`<div class="row"><button class="hit" data-additem @click=${add}><span class="mark">${icon('basket')}</span><span class="txt"><b>Add “${p.query.trim()}”</b><small>To the shopping list</small></span></button></div>` : nothing}
    ${q && !found.length && !scenes.length && !pages.length && !canAdd ? html`<p class="quiet">No light has that name.</p>` : nothing}</div>`;
}
function look(p) {
  const { size } = p;
  return html`<div class="shead"><h2>Paper and display</h2>${closer(p)}</div><div class="opt wrap"><span>Page</span>${seg([['light', 'Paper'], ['night', 'Night'], ['auto', 'Match device']], p.prefs.look, (v) => p.setPref({ look: v }), { label: 'Page colour', key: 'look' })}</div>
    <div class="opt"><span class="txt"><span>Text and buttons</span><small>For this device only</small></span><div class="stepper size"><button aria-label="Smaller text" data-size="-" ?disabled=${size <= K.SIZES[0]} @click=${() => p.setPref({ size: K.stepSize(size, -1) })}>${icon('minus')}</button><output aria-live="polite">${Math.round(size * 100)}%</output><button aria-label="Larger text" data-size="+" ?disabled=${size >= K.SIZES.at(-1)} @click=${() => p.setPref({ size: K.stepSize(size, 1) })}>${icon('plus')}</button></div></div>
    <div class="opt"><span class="txt"><span>Solid cards</span><small>No see-through surfaces</small></span><button class="pill" data-solid aria-pressed=${!!p.prefs.solid} @click=${() => p.setPref({ solid: !p.prefs.solid })}>${p.prefs.solid ? 'On' : 'Off'}</button></div>
    <div class="btns"><button class="pill strong" @click=${() => p.close()}>Done</button></div><p class="quiet mid">Paper ${K.VERSION}</p>`;
}
function favorites(p) {
  const ids = p.favorites().map((f) => f.entity);
  return html`<div class="shead"><h2>Favorites</h2>${closer(p)}</div><p class="quiet">Tap to add or remove. New ones go to the end.</p>
    ${p.choices.map((g) => html`<h3 class="caps">${g.title}</h3>${g.items.map((x) => { const on = ids.includes(x.entity); return html`<div class="row"><button class="hit pick" role="switch" aria-checked=${on} data-pick=${x.entity} @click=${() => p.pickFavorites(on ? ids.filter((i) => i !== x.entity) : [...ids, x.entity])}><span class="mark">${icon(x.icon)}</span><span class="txt"><b>${x.name}</b>${x.note === 'All lamps' ? html`<small>All lamps</small>` : nothing}</span>${icon('star')}</button></div>`; })}`)}
    <div class="btns stay"><button class="pill strong" @click=${() => p.close()}>Done</button></div>`;
}
function choose(p) {
  const [first, ...rest] = p.allPages, on = (g) => p.pages.some((x) => x.id === g.id);
  const row = (g, text, sw) => html`<span class="mark">${icon(g.icon)}</span><span class="txt"><b>${g.title}</b><small>${text}</small></span>${sw}`;
  return html`<div class="shead"><h2>Show or hide pages</h2>${closer(p)}</div><p class="quiet">${p.who === 'kiosk' ? 'For this tablet.' : 'For you, on all your devices.'} A hidden page keeps its cards.</p>
    <div class="row"><div class="hit">${row(first, 'Always shown', nothing)}</div></div>
    ${rest.map((g) => html`<div class="row"><button class="hit toggle" role="switch" aria-checked=${on(g)} data-show=${g.id} @click=${() => p.showPage(g.id, !on(g))}>${row(g, on(g) ? 'Shown' : 'Hidden', html`<i class="sw"></i>`)}</button></div>`)}
    <div class="btns stay"><button class="pill strong" @click=${() => p.close()}>Done</button></div>`;
}
function bell(p) {
  const x = p.bellCamera, porch = p.c.rooms.find((r) => r.id === p.config.doorbell.room);
  return html`<div class="shead"><h2>Someone is at the door</h2>${closer(p)}</div>${shot(p, x)}${porch && p.policy.writable.has(porch.group) ? html`<div class="tiles">${porch.lights.map((l) => tile(p, { ...l, icon: 'bulb' }))}</div>` : nothing}<div class="btns"><button class="pill strong" autofocus @click=${() => p.close()}>Close</button></div>`;
}
function zone(p, { entity }) {
  const t = p.c.climate.find((x) => x.entity === entity), got = climateHistory(p);
  return html`<div class="shead"><div class="ttl"><h2>${t.name}</h2><small>Last 24 hours. Drag across the chart to read it.</small></div>${got?.zones ? zoneLegend(got) : nothing}${closer(p)}</div>
    ${got?.zones ? chart(zoneSpec(p, t, got), 'full') : waiting(got)}<button class="link" @click=${() => { p.close(); p.more(entity); }}>All settings</button>`;
}
