// Draws the Paper dashboard in a real browser with mock data: layout checks, interaction checks and pictures.
// Usage: PW=<folder with playwright-core> CHROMIUM=<path> node tests/ui/paper/browser.mjs <output folder> [states.json]
// CI passes ENGINE=webkit. No Home Assistant is contacted and no service is ever called.
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, extname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../../..'), out = process.argv[2] || 'screens', custom = process.argv[3];
const pw = createRequire(join(resolve(process.env.PW || '.'), 'x.js'))(process.env.CHROMIUM ? 'playwright-core' : 'playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try { const body = await readFile(path === '/custom-states.json' ? custom : join(root, path)); res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404).end(); }
}).listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}/tests/ui/paper/harness.html?${custom ? 'states=/custom-states.json&' : ''}`;
await mkdir(out, { recursive: true });
const engine = pw[process.env.ENGINE || 'chromium'];
const browser = await engine.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ['--no-sandbox', '--disable-gpu'] } : {});

// The kitchen tablet is 1138 x 711 page pixels and enlarges text by another 10% (zoom=1.1).
const PHONE = [390, 844], MAX = [440, 956], PAD = [1138, 711], PAD2 = [1280, 800], IPAD = [820, 1180], MAC = [1440, 900], BIG = [1920, 1080];
const W = 'Waqar Habib', M = 'Maham Habib', T = '820 Kiosk', only = process.env.ONLY, PAGES = ['today', 'favorites', 'climate', 'rooms', 'energy', 'security', 'outside', 'house'];
// The tablet's Favorites page after someone filled it: every kind of widget, some of them small.
const FULL = [["date", 0, 0, 4, 6], ["prayers", 0, 6, 4, 4], ["floor:upstairs", 0, 10, 4, 7], ["floor:downstairs", 0, 17, 4, 7], ["item:light.nursery_floor_lamp", 4, 0, 2, 4], ["item:light.kitchen_ceiling", 6, 0, 2, 4], ["item:scene.story_time", 4, 4, 2, 3], ["item:switch.noor_s_bedtime", 6, 4, 2, 3], ["scenes", 4, 7, 4, 3], ["cam:front_door", 4, 10, 4, 8], ["doors", 4, 18, 4, 6], ["favorites", 8, 0, 4, 7], ["shopping", 8, 7, 4, 8], ["item:light.living_room_lights", 8, 15, 4, 5]];
const keep = (paper) => `&saved=${encodeURIComponent(JSON.stringify({ habib_paper: { v: 1, ...paper } }))}`, FILLED = keep({ canvas: { 'wide:favorites': FULL } }), BLANK = keep({ canvas: { 'wide:favorites': [] } });
const HOME10 = keep({ favorites: ['light.living_room_lights', 'light.living_room_console_lamp', 'light.master_bedroom_lights', 'light.master_bedroom_dresser', 'light.kitchen_ceiling', 'light.nursery_lights', 'light.nursery_bookshelf', 'light.game_room_lamp', 'scene.story_time', 'switch.noor_s_bedtime'], layouts: { 'wide:today': [['date', 'prayers', 'doors'], ['favorites'], ['scenes', 'climate']] } });
// Widgets pulled to very different sizes: everything on them has to follow (1.7.0).
const ITEM = (x) => `item:light.${x}`, SIZES = keep({ boards: { 'wide:favorites': [[ITEM('kitchen_ceiling'), 0, 0, 3, 5], [ITEM('master_bedroom_lights'), 3, 0, 3, 7], [ITEM('game_room_lamp'), 6, 0, 6, 6], [ITEM('living_room_lights'), 0, 7, 6, 16], ['floor:upstairs', 0, 23, 6, 10], ['weather', 0, 33, 6, 15], ['floor:downstairs', 6, 6, 10, 18], ['doors', 6, 24, 10, 24], ['scenes', 16, 0, 8, 7], ['room:living_room', 16, 7, 8, 28], ['family', 16, 35, 8, 13]] } });
const HALVES = keep({ boards: { 'phone:today@1.6': [['date', 0, 0, 12, 11], ['floor:upstairs', 0, 11, 6, 15], ['floor:downstairs', 6, 11, 6, 15], [ITEM('kitchen_ceiling'), 0, 26, 3, 8], [ITEM('master_bedroom_lights'), 3, 26, 3, 8], [ITEM('living_room_lights'), 6, 26, 6, 8], ['scenes', 0, 34, 6, 18], ['doors', 6, 34, 6, 18], ['prayers', 0, 52, 6, 24], ['favorites', 6, 52, 6, 24], ['nursery', 0, 76, 6, 40], ['family', 6, 76, 6, 14], ['weather', 6, 90, 6, 20], ['cam:front_door', 6, 110, 6, 12]] } });
const CROWDED = keep({ layouts: { 'wide:rooms': [['room:living_room', 'room:kitchen', 'room:game_room', 'room:outdoor'], ['room:master_bedroom', 'nursery', 'room:study', 'room:guest_room']] } });
const every = (name, size, user, o) => PAGES.flatMap((p) => ['light', 'night'].map((look) => [`${name}-${p}${look === 'night' ? '-night' : ''}`, size, user, p, { ...o, look }]));
const shots = [
  ...every('kiosk', PAD2, T, { full: true }), ['plus-halves', [430, 932], W, 'today', { full: true, query: HALVES }], ['plus-halves-night', [430, 932], W, 'today', { full: true, query: HALVES, look: 'night' }], ['mini-halves', [375, 812], W, 'today', { full: true, query: HALVES }], ['pad-sizes', PAD, T, 'favorites', { query: `&zoom=1.1${SIZES}` }], ['pad-sizes-night', PAD, T, 'favorites', { query: `&zoom=1.1${SIZES}`, look: 'night' }], ['mac-sizes', MAC, T, 'favorites', { query: SIZES }], ...every('ipad', IPAD, M, { full: true, prefs: { size: 1.2 } }), ...every('phone', PHONE, W, { full: true }), ...every('mac', MAC, 'Macbook', { full: true }), ...every('plus', [430, 932], M, { full: true }), ...every('land', [1180, 820], M, { full: true }),
  ...[[1440, 789], [1512, 861], [1280, 720], [1024, 768], [1728, 1005], [1920, 1080], [2560, 1440], [1366, 540]].flatMap((z) => PAGES.filter((x) => x !== 'energy').map((g) => [`at${z.join('x')}-${g}`, z, 'Macbook', g, { full: true }])),
  ...PAGES.map((p) => [`pad-${p}`, PAD, T, p, { query: '&zoom=1.1', full: p !== 'today' }]), ['pad-favs', PAD, T, 'today', { prefs: { folded: ['today/favorites'] } }], ['mac-favs', MAC, 'Macbook', 'today', { prefs: { folded: ['today/favorites'] } }], ['pad-today-night', PAD, T, 'today', { look: 'night', query: '&zoom=1.1' }], ['pad-today-plain', PAD, T, 'today'], ['pad-today-maghrib', PAD, T, 'today', { query: '&zoom=1.1', at: '2026-12-28T16:20:00' }], ['pad-today-wed', PAD, T, 'today', { query: '&zoom=1.1', at: '2027-09-29T21:10:00' }],
  ...['pad', 'pad-night'].flatMap((n) => [[`${n}-filled`, PAD, T, 'favorites', { query: `&zoom=1.1${FILLED}`, look: n === 'pad' ? undefined : 'night' }]]), ['pad-blank', PAD, T, 'favorites', { query: `&zoom=1.1${BLANK}` }], ['pad-today-ten', PAD, T, 'today', { query: `&zoom=1.1${HOME10}` }], ['pad-today-ten-plain', PAD, T, 'today', { query: HOME10 }], ['pad-crowded', PAD, T, 'rooms', { query: `&zoom=1.1${CROWDED}` }], ['kiosk-filled', PAD2, T, 'favorites', { query: FILLED }], ['pad-filled-large', PAD, T, 'favorites', { query: FILLED, prefs: { size: 1.6 } }],
  ['phone-opened', PHONE, W, 'today', { full: true, prefs: { opened: ['today/prayers', 'today/favorites', 'today/scenes', 'today/doors'] } }], ['phone-night-top', PHONE, W, 'today', { look: 'night' }], ['phone-quick-large', PHONE, W, 'today', { prefs: { size: 1.6 }, full: true }], ['mini-today', [320, 640], W, 'today', { full: true }], ['pad-large', PAD, T, 'today', { prefs: { size: 1.6 }, full: true }], ['pad-folded', PAD, T, 'today', { prefs: { folded: ['date', 'prayers', 'favorites', 'scenes', 'climate', 'doors'].map((x) => `today/${x}`) } }],
  ['phone-top', PHONE, W, 'today'], ['phone-small', [360, 740], W, 'today', { full: true }], ['phone-mini', [320, 640], W, 'climate', { full: true }], ['phone-large', PHONE, W, 'rooms', { prefs: { size: 1.6 }, full: true }], ['maham-today', MAX, M, 'today', { full: true }], ['guest', PHONE, 'Visitor', 'today', { full: true }], ['guest-wide', MAC, 'Visitor', 'today'],
  ['phone-longhijri', [375, 812], W, 'today', { at: '2026-11-25T12:40:00' }], ['phone-375', [375, 812], W, 'today', { full: true }], ['pro-max', [430, 932], W, 'today', { full: true }], ['big-today', BIG, 'Macbook', 'today'], ['big-energy', BIG, 'Macbook', 'energy'], ['solid', MAC, 'Macbook', 'today', { prefs: { solid: true } }], ['nohistory-climate', MAC, 'Macbook', 'climate', { query: '&nohistory=1' }], ['nohistory-energy', PHONE, W, 'energy', { query: '&nohistory=1' }], ['nohistory-security', PHONE, W, 'security', { query: '&nohistory=1', full: true }],
].filter(([n]) => !only || new RegExp(only).test(n));
const findings = [];
const open = async (size, user, page, o = {}) => {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: size[0] < 700, deviceScaleFactor: o.dpr || 1, ...(o.look || o.prefs ? { storageState: { cookies: [], origins: [{ origin: new URL(base).origin, localStorage: [{ name: 'habib-paper', value: JSON.stringify({ look: o.look || 'light', ...o.prefs }) }] }] } } : {}) });
  const p = await ctx.newPage(), errors = [];
  p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errors.push(m.text()));
  if (o.at) await p.clock.setFixedTime(new Date(o.at));
  const saved = page === 'energy' || o.energy ? `&saved=${encodeURIComponent(JSON.stringify({ habib_paper: { v: 1, pages: { energy: true } } }))}` : '';   // hidden for everyone unless switched on
  await p.goto(`${base}user=${encodeURIComponent(user)}${saved}${o.query || ''}#${page}`);
  await p.waitForFunction(() => window.ready); await p.waitForTimeout(450);
  return { p, errors, close: () => ctx.close() };
};
const audit = (tap) => {
  const bad = [], r = card.shadowRoot, seen = (e) => { const b = e.getBoundingClientRect(); return b.width && b.height ? b : null; };
  if (document.documentElement.scrollWidth > innerWidth) bad.push('the page scrolls sideways');
  for (const e of r.querySelectorAll('button, input')) { const b = seen(e); if (b && (Math.round(b.height) < tap || (Math.round(b.width) < 40))) bad.push(`small target ${Math.round(b.width)}x${Math.round(b.height)}: ${e.getAttribute('aria-label') || e.textContent.trim().slice(0, 30)}`); }
  for (const e of r.querySelectorAll('button')) if (!(e.textContent.trim() || e.getAttribute('aria-label'))) bad.push('button without a name');
  for (const e of r.querySelectorAll('b, small, span, p, h1, h2, time')) { const b = seen(e), pa = e.closest('.paper')?.getBoundingClientRect(); if (b && !e.classList.contains('sr') && e.scrollWidth - e.clientWidth > 1 && getComputedStyle(e).display !== 'inline') bad.push(`clipped: ${e.textContent.trim().slice(0, 30)}`); if (b && pa && (b.right > pa.right + 1 || b.left < pa.left - 1)) bad.push(`sticks out of its card: ${e.textContent.trim().slice(0, 30)}`); }
  const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  for (const e of r.querySelectorAll('*')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !seen(e) || e.closest('.sr, svg, .is-wait')) continue;
    let bg, n = e; while (n) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length === 3 || c[3] > .55) { bg = c; break; } n = n.parentElement || n.getRootNode().host; }
    const fg = rgb(getComputedStyle(e).color), a = lum(fg), b = lum(bg || [255, 255, 255]), ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (ratio < 4.5) bad.push(`contrast ${ratio.toFixed(2)}: ${e.textContent.trim().slice(0, 24)}`);
  }
  // Small words may stay low inside a label; units are units. CSS capitals need no check.
  const small = /^(a|an|and|as|at|but|by|for|in|of|on|or|the|to|with)$/, unit = /^(min|h|kWh|am|pm|mph|lb|ago|left)$/;
  for (const e of r.querySelectorAll('*')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !seen(e) || e.closest('svg, [data-module=attention] .hit, .extra small, .note, style') || getComputedStyle(e).textTransform === 'uppercase') continue;
    const t = e.textContent.replace(/\s+/g, ' ').trim();
    if (/[.?!]$|[.?!] /.test(t)) continue;
    const words = t.split(/[ -]/).map((w) => w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ''));
    if (words.some((w, i) => /^[a-z]/.test(w) && !/\d/.test(w) && w !== 'al' && !unit.test(w) && !(i > 0 && small.test(w)))) bad.push(`not title case: ${t.slice(0, 40)}`);
  }
  return [...new Set(bad)];
};
/** A card is as tall as what it holds. Only a chart may grow to fill the screen. */
const dead = () => [...card.shadowRoot.querySelectorAll('.board .paper:not(.fit)')].flatMap((c) => {
  if (c.querySelector('paper-chart, .shot') || c.matches('.photo')) return [];
  const kids = [...c.children].filter((e) => getComputedStyle(e).position !== 'absolute' && e.getBoundingClientRect().height);
  if (!kids.length) return [];
  const spare = c.getBoundingClientRect().bottom - parseFloat(getComputedStyle(c).paddingBottom) - Math.max(...kids.map((e) => e.getBoundingClientRect().bottom));
  const tall = [...c.querySelectorAll('.taps button, .salah li')].map((e) => e.getBoundingClientRect().height);
  return [...(spare > 24 ? [`${c.dataset.module}: ${Math.round(spare)}px of empty card`] : []), ...(tall.some((h) => h > 54 * card.scale) ? [`${c.dataset.module}: rows ${Math.round(Math.max(...tall))}px tall`] : [])];
});
/** The standard, on every screen: neighbouring cards differ in shade. Where pages fill the screen (tablet, computer) nothing scrolls, and a card ends inside its box or says that there is more. */
const filled = (whole = true) => {
  const r = card.shadowRoot, app = r.querySelector('.app'), bad = [];
  if (app.matches('.fixed') !== whole) return [whole ? 'the page does not fill the screen' : 'the page does not scroll'];
  if (whole && (document.documentElement.scrollHeight > innerHeight || app.scrollHeight > app.clientHeight + 1)) bad.push('a page that fills the screen scrolls');
  const board = r.querySelector('.board'), end = board.getBoundingClientRect().bottom, cards = [...r.querySelectorAll('.board .paper')];
  for (const c of cards) {
    const id = c.dataset.module, more = !!c.querySelector('.rest'), low = Math.max(0, ...[...c.children].filter((e) => !e.matches('.rest') && getComputedStyle(e).position !== 'absolute').map((e) => e.getBoundingClientRect().bottom)), b = c.getBoundingClientRect();
    if (whole && b.bottom > end + 1) bad.push(`${id} hangs out of the page by ${Math.round(b.bottom - end)}px`);
    if (!more && low > b.bottom + 1) bad.push(`${id}: ${Math.round(low - b.bottom)}px is cut off without a word`);
  }
  for (const [i, a] of cards.entries()) for (const z of cards.slice(i + 1)) { const p = a.getBoundingClientRect(), q = z.getBoundingClientRect(); if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) bad.push(`${a.dataset.module} covers ${z.dataset.module}`); }
  // Neighbours have different shades, the page behind them is one background, and the text stays readable on every shade.
  const own = cards.filter((c) => !c.matches('.photo')), fill = (c) => getComputedStyle(c.matches('.item') ? c.querySelector('.tile') : c).backgroundColor, tones = new Map();
  for (const c of own) { if (!/^[012]$/.test(c.dataset.shade || '')) bad.push(`${c.dataset.module} has no shade`); if (!c.querySelector(':scope > .tile.is-on')) tones.set(c.dataset.shade, (tones.get(c.dataset.shade) || new Set()).add(fill(c))); }
  if ([...tones.values()].some((t) => t.size > 1) || new Set([...tones.values()].flatMap((t) => [...t])).size !== tones.size) bad.push(`shades are mixed up: ${[...tones].map(([k, t]) => `${k}=${[...t]}`)}`);
  for (const [i, a] of own.entries()) for (const z of own.slice(i + 1)) { const p = a.getBoundingClientRect(), q = z.getBoundingClientRect(), x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (((x > 5 && y > -20) || (y > 5 && x > -20)) && a.dataset.shade === z.dataset.shade) bad.push(`${a.dataset.module} and ${z.dataset.module} touch in the same shade`); }
  if (r.querySelector('.bands') || [...r.querySelectorAll('.col')].some((e) => getComputedStyle(e, '::before').content !== 'none')) bad.push('the page still has banded columns');
  const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  for (const c of own) for (const e of c.querySelectorAll('*')) {      // see-through layers are added up here, the general check looks at solid ones only
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !e.getBoundingClientRect().width || e.closest('.sr, svg, .is-wait')) continue;
    const layers = []; for (let n = e; n; n = n === c ? null : n.parentElement) { const v = rgb(getComputedStyle(n).backgroundColor); if (v[3] !== 0) layers.unshift(v); if (v.length === 3) break; }
    if (!layers.length || layers[0].length !== 3) continue;
    const bg = layers.reduce((was, v) => was.map((x, i) => x * (1 - (v[3] ?? 1)) + v[i] * (v[3] ?? 1)), [0, 0, 0]), k = lum(rgb(getComputedStyle(e).color)), l = lum(bg), ratio = (Math.max(k, l) + .05) / (Math.min(k, l) + .05);
    if (ratio < 4.5) bad.push(`contrast ${ratio.toFixed(2)} on shade ${c.dataset.shade}: ${e.textContent.trim().slice(0, 24)}`);
  }
  return bad;
};
/** The dock floats over the page: it may cover nothing that cannot be scrolled clear of it. */
const clear = () => {
  const r = card.shadowRoot, box = (s) => r.querySelector(s)?.getBoundingClientRect(), board = box('.board'), rail = box('.rail'), dock = box('.dock');
  if (rail && (board.right > rail.left + 1 || rail.bottom > innerHeight + 1 || rail.top < -1)) return 'the rail covers the page or leaves the screen';
  if (!dock) return '';
  scrollTo(0, document.documentElement.scrollHeight);
  const last = Math.max(...[...r.querySelectorAll('.board .paper')].map((e) => e.getBoundingClientRect().bottom)), top = box('.dock').top;
  scrollTo(0, 0);
  return last > top + 1 ? `the dock covers the last card by ${Math.round(last - top)}px` : '';
};
for (const [name, size, user, page, o = {}] of shots) {
  const { p, errors, close } = await open(size, user, page, o);
  const bad = await p.evaluate(audit, 40);
  const over = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  bad.push(...await p.evaluate(filled, size[0] >= 1024 && size[1] >= 600));
  if (await p.evaluate(() => [...card.shadowRoot.querySelectorAll('input[type=range]')].some((e) => e.getBoundingClientRect().height < 44))) bad.push('a dimmer is less than 44px high');
  const covered = await p.evaluate(clear); if (covered) bad.push(covered);
  if (size[0] >= 768 && !o.prefs?.size && !o.look) bad.push(...await p.evaluate(dead));
  if (size[0] >= 768 && await p.evaluate(() => { const f = card.shadowRoot.querySelectorAll('.favs button'); return f.length > 3 && new Set([...f].slice(0, 4).map((e) => e.offsetTop)).size === 1; })) bad.push('folded favorites are crowded: more than three in a row');
  if (!o.prefs?.size && await p.evaluate(() => card.size) !== 1) bad.push('the text does not start at 100%');
  if (await p.evaluate(() => !!card.shadowRoot.querySelector('.dock, .rail')) !== (user !== 'Visitor')) bad.push('the dock is missing, or shown to a guest');
  await p.waitForTimeout(50);
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: !!o.full });
  if (!(await p.evaluate(() => card.shadowRoot.querySelector('.paper, .start')))) bad.push('nothing was drawn');
  if (await p.evaluate(() => /heats and cools/i.test(card.shadowRoot.textContent))) bad.push('the removed thermostat sentence is back');
  findings.push(...[...bad, ...errors].map((b) => `${name}: ${b}`));
  if (errors.length) console.log(name, errors[0]);
  await close();
}
if (!only || /act/.test(only)) {
  const check = (ok, what) => { if (!ok) findings.push(`act: ${what}`); else console.log(`ok  ${what}`); };
  let p, errors, close;
  const start = async (...a) => { ({ p, errors, close } = await open(...a)); }, end = async () => { findings.push(...errors.map((e) => `act: ${e}`)); await close(); };
  const calls = () => p.evaluate(() => window.calls.map((c) => `${c.domain}.${c.service} ${c.entity_id}`)), clear = () => p.evaluate(() => { window.calls.length = 0; });
  const tap = (s) => p.locator(s).first().click(), pause = (ms) => p.waitForTimeout(ms), pic = (n) => p.screenshot({ path: `${out}/act-${n}.png` }), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const press = async (s, ms) => { const l = p.locator(s).first(); await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await pause(ms); await p.mouse.up(); await pause(50); };
  const go = async (id) => { await tap('[data-tool=menu]'); await pause(320); await tap(`dialog [data-page=${id}]`); await pause(450); };
  const slide = (s, v) => p.locator(s).first().evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, v);

  await start(PHONE, W, 'today');
  const fav = (id) => `.favs [data-entity="${id}"]`, NURSERY_FAV = fav('light.nursery_floor_lamp');
  await tap(fav('light.outdoor_lights')); check(same(await calls(), ['light.turn_off light.outdoor_lights']) && await p.locator(fav('light.outdoor_lights')).getAttribute('aria-pressed') === 'false' && await p.locator('.favs').count() === 1, 'a folded favorite switches with one tap and the card stays folded'); await tap(fav('light.outdoor_lights')); await clear();
  await tap(NURSERY_FAV); check((await calls()).length === 0 && /Tap Again/.test(await p.locator(NURSERY_FAV).textContent()), 'a folded Nursery favorite waits for a second tap'); await pause(500); await pic('favorite-folded');
  await tap(NURSERY_FAV); check(same(await calls(), ['light.turn_on light.nursery_floor_lamp']), 'and the second tap switches that lamp only'); await tap(NURSERY_FAV); await pause(500); await tap(NURSERY_FAV); await clear(); await pause(200);
  await p.locator(fav('light.kitchen_ceiling')).click({ delay: 650 }); check((await calls()).length === 0 && (await p.evaluate(() => window.fired.at(-1))) === 'light.kitchen_ceiling', 'a long press on a folded favorite opens its details');
  await p.locator('[data-module=favorites] h2').click({ force: true });
  check(await p.locator('[data-module=favorites] .tile').count() === 6, 'the header opens the full card');
  await tap('.tile[data-entity="light.outdoor_lights"] .hit'); check(same(await calls(), ['light.turn_off light.outdoor_lights']), 'a favorite switches with one tap'); await clear();
  await tap('.tile[data-entity="light.nursery_floor_lamp"] .hit'); check((await calls()).length === 0, 'a Nursery favorite waits for a second tap'); await pause(500); await pic('favorite');
  await tap('.tile[data-entity="light.nursery_floor_lamp"] .hit'); check(same(await calls(), ['light.turn_on light.nursery_floor_lamp']), 'the second tap turns on that one lamp only'); await clear();
  await tap('[data-favorites]'); await pause(350); await pic('favorites'); await tap('[data-pick="light.living_room_buffet"]'); await tap('[data-pick="light.kitchen_ceiling"]'); await pause(900);
  const favs = await p.evaluate(() => window.userData.habib_paper.favorites); check(favs.at(-1) === 'light.living_room_buffet' && !favs.includes('light.kitchen_ceiling') && (await calls()).length === 0, 'choosing favorites is saved and switches nothing');
  await p.keyboard.press('Escape'); await pause(100); check(await p.locator('[data-module=favorites] .tile').count() === 6, 'the card shows the new choice');
  await tap('[data-fold=favorites]'); await pause(150);
  const count = (sel) => p.locator(sel).count(), q = (id) => `[data-quick="${id}"]`, DOOR = q('lock.living_room_front_door'), GARAGE = q('cover.garage_door'), SCENE = q('scene.turn_off_lights');
  check(await count('.favs button') === 6 && await count('[data-module=favorites] .tile') === 0 && await count('.coming') === 1 && await count('.salah') === 0 && await count('.taps') === 0 && await count('[data-module=doors] .row') === 0 && await count('[data-module=scenes] [data-quick]') === 4 && await count('[data-module=doors] [data-quick]') === 2, 'a phone starts with prayers, favorites, scenes and doors folded'); await pic('folded');
  await tap(SCENE); check((await calls()).length === 0 && /Tap again to run Lights Off/.test(await p.locator('.note').textContent()), 'one tap on a folded scene only asks'); await pic('armed'); await tap(SCENE); check(same(await calls(), ['scene.turn_on scene.turn_off_lights']), 'the second tap runs it'); await clear();
  await p.locator(q('scene.i_m_home')).dblclick(); check(same(await calls(), ['scene.turn_on scene.i_m_home']), 'a quick double tap runs a scene'); await clear();
  await tap(DOOR); check((await calls()).length === 0 && /Tap again to unlock the front door/.test(await p.locator('.note').textContent()), 'one tap on the folded lock only asks');
  await pause(4300); await tap(DOOR); check((await calls()).length === 0, 'and the question expires'); await pause(4300);
  await p.locator(DOOR).dblclick(); check(same(await calls(), ['lock.unlock lock.living_room_front_door']), 'a double tap unlocks from the folded card'); await clear(); await pause(200);
  await p.locator(DOOR).dblclick(); check(same(await calls(), ['lock.lock lock.living_room_front_door']), 'and locks again'); await clear();
  await tap(GARAGE); await tap(DOOR); check((await calls()).length === 0, 'a tap on one door does not confirm the other'); await pause(4300);
  await p.locator(GARAGE).dblclick(); check(/^cover\.(open|close)_cover cover\.garage_door$/.test((await calls()).join()), 'a double tap moves the garage'); await clear(); await p.evaluate(() => setState('cover.garage_door', 'closed'));
  check(await count('[data-module=scenes] .taps') === 0 && await count('[data-module=doors] .row') === 0, 'using a folded card does not open it');
  await p.locator('[data-module=prayers] time').first().click(); check(await count('.salah') === 1, 'a tap on the folded prayer card opens it');
  await tap('[data-fold=prayers]'); check(await count('.salah') === 0 && /\d:\d\d [AP]M/.test(await p.locator('[data-module=prayers]').textContent()), 'and it folds back to the next prayer');
  await tap('[data-fold=prayers]'); await tap('[data-fold=favorites]'); await tap('[data-fold=scenes]'); await tap('[data-fold=doors]');
  check(await count('.salah') === 1 && await count('.taps') === 1 && await count('[data-module=doors] .row') === 2 && await count('[data-quick]') === 0, 'the arrow opens the full cards');
  check(await p.evaluate(() => JSON.parse(localStorage.getItem('habib-paper')).opened.sort().join()) === 'today/doors,today/favorites,today/prayers,today/scenes', 'and the choice is remembered');
  const tabs = () => p.locator('.dock [data-tab]').evaluateAll((l) => l.map((e) => e.dataset.tab).join());
  check(await tabs() === 'favorites,today,climate,rooms,security,outside,house', 'the dock lists the pages that are switched on'); await tap('.dock [data-tab=climate]'); await pause(400);
  check(await p.evaluate(() => card.page) === 'climate' && await p.locator('.dock [data-tab=climate]').getAttribute('aria-current') === 'page', 'a tap on the dock changes page'); await tap('[data-dock=find]'); await pause(300); check(await count('dialog.find') === 1, 'the + button opens Find'); await p.keyboard.press('Escape'); await pause(100); await tap('.dock [data-tab=today]'); await pause(400);
  const LOCK = '[data-module=doors] [data-hold="lock.living_room_front_door"]';
  await press(LOCK, 120); check((await calls()).length === 0 && /press and hold/i.test(await p.locator('.note').textContent()), 'a short tap on the lock does nothing and says why');
  await press(LOCK, 500); check((await calls()).length === 0, 'letting go early leaves the door locked');
  await press(LOCK, 1150); check(same(await calls(), ['lock.unlock lock.living_room_front_door']), 'holding for a second unlocks'); await clear();
  await p.locator(LOCK).focus(); await p.keyboard.down('Enter'); await pause(1100); await p.keyboard.up('Enter'); check(same(await calls(), ['lock.lock lock.living_room_front_door']), 'holding Enter works too'); await clear();
  await tap('[data-door]'); check((await calls()).length === 0, 'the garage waits for a second tap'); await pause(500); await pic('garage'); await tap('[data-door]'); check(/^cover\.(open|close)_cover cover\.garage_door$/.test((await calls()).join()), 'the second tap moves it'); await clear();
  await tap('[data-step="low+"]'); await tap('[data-step="low+"]'); check((await calls()).length === 0, 'thermostat taps are collected');
  await pause(1400); const t = await p.evaluate(() => window.calls); check(t.length === 1 && t[0].target_temp_low === 69 && t[0].target_temp_high === 78, 'and sent as one change'); await clear();
  await tap('[data-tool=menu]'); await pause(350); await pic('menu'); await p.keyboard.press('Escape'); await go('house'); await tap('.tick'); check((await calls())[0]?.startsWith('todo.update_item'), 'a shopping item can be ticked'); check(await p.locator('.tick.done').count() === 1, 'and stays visible, crossed out'); await clear();
  await p.locator('.entry input').fill('basmati rice'); await tap('.entry button'); await pause(150); check((await p.evaluate(() => window.calls[0]))?.item === 'basmati rice' && await p.locator('.entry input').inputValue() === '', 'the Shopping card adds an item and empties its field'); await clear(); await p.locator('.entry input').fill('saffron'); await p.keyboard.press('Enter'); await pause(150); check((await p.evaluate(() => window.calls[0]))?.item === 'saffron', 'and so does the Enter key'); await clear();
 
  await tap('[data-tool=menu]'); await tap('[data-tool=find]'); await p.keyboard.type('buffet'); await pause(350); await pic('find'); await tap('dialog [data-entity="light.living_room_buffet"] .hit'); check((await calls())[0] === 'light.turn_on light.living_room_buffet', 'find switches a light'); await clear();
  await p.locator('dialog input').fill('oat milk'); await tap('[data-additem]'); check((await p.evaluate(() => window.calls[0]))?.item === 'oat milk', 'find adds to shopping'); await clear(); await pause(300);
  await tap('[data-tool=menu]'); await tap('[data-tool=look]'); await pause(350); await pic('look'); const px = () => p.evaluate(() => parseFloat(getComputedStyle(card).fontSize)), before = await px(); await tap('[data-size="+"]'); await tap('[data-size="+"]'); check(before === 15 && await px() === 18, 'text size grows in steps'); await tap('[data-size="-"]'); await tap('[data-size="-"]');
  await tap('[data-opt="look:night"]'); check(await p.evaluate(() => card.getAttribute('look')) === 'night', 'night paper'); await tap('[data-opt="look:light"]'); await p.keyboard.press('Escape');
  await tap('.dock [data-tab=today]'); await pause(400); await tap('.pills [data-pill=rooms]'); await pause(450); check(await p.evaluate(() => card.page) === 'rooms', 'a pill in the header opens its page');
  const LAMP = '[data-module=nursery] [data-entity="light.nursery_floor_lamp"]';
  await p.mouse.wheel(0, 300); await pause(500); await pic('scrolled'); check(await p.evaluate(() => getComputedStyle(card.shadowRoot.querySelector('.top'), '::before').opacity > .9 && card.shadowRoot.querySelector('.top').getBoundingClientRect().top === 0), 'the header stays on top and is solid once the page scrolls');
  await tap(`${LAMP} .hit`); check((await calls()).length === 0, 'the Nursery lamp waits for a second tap'); await pic('nursery'); await pause(500); await tap(`${LAMP} .hit`); check((await calls())[0] === 'light.turn_off light.nursery_floor_lamp', 'the second tap switches it'); await clear();
  await slide(`${LAMP} input`, 40); check((await calls()).length === 0 && /Tap: 40%/.test(await p.locator(LAMP).textContent()), 'dimming in the Nursery waits as well'); await pause(500); await tap(`${LAMP} .hit`); const dim = await p.evaluate(() => window.calls); check(dim.length === 1 && dim[0].brightness_pct === 40, 'and the tap sets that brightness'); await clear();
  await slide(`${LAMP} input`, 70); await pause(4300); check((await calls()).length === 0 && /40%/.test(await p.locator(LAMP).textContent()), 'an unconfirmed dimmer goes back');
  await slide('[data-module="room:living_room"] [data-entity="light.living_room_side_table"] input', 55); const d2 = await p.evaluate(() => window.calls); check(d2.length === 1 && d2[0].brightness_pct === 55, 'other dimmers act at once'); await clear();
  await tap('[data-entity="scene.story_time"] .hit'); await pause(4300); await tap('[data-entity="scene.story_time"] .hit'); check((await calls()).length === 0, 'an old first tap expires');
  await press('[data-module="room:living_room"] [data-entity="light.living_room_buffet"] .hit', 650); check((await calls()).length === 0 && (await p.evaluate(() => window.fired.at(-1))) === 'light.living_room_buffet', 'a long press opens details and switches nothing');
  await tap('[data-tool=menu]'); await tap('[data-tool=arrange]'); await pause(250); const order1 = () => p.evaluate(() => [...card.boxes].sort((a, b) => a.y - b.y || a.x - b.x).map((b) => b.id).join()); await p.locator('[data-move="room:kitchen"]').focus(); await p.keyboard.press('ArrowUp'); await tap('[data-remove="room:study"]'); await pause(900); check(await p.evaluate(() => window.userData.habib_paper?.favorites?.length === 6), 'saving a page keeps the favorites');
  const saved = await p.evaluate(() => window.userData.habib_paper?.boards['phone:rooms@1.6']?.map((b) => b.id)); check((await order1()).startsWith('room:kitchen,room:living_room') && saved.length === 7 && !saved.includes('room:study'), 'an arrow key moves a widget past the next one, and removing one is saved'); await pic('arrange-phone');
  await tap('[data-gallery]'); await pause(300); await tap('[data-widget="room:study"]'); await tap('dialog .btns .pill'); await pause(900); check((await p.evaluate(() => window.userData.habib_paper.boards['phone:rooms@1.6'].map((b) => b.id))).includes('room:study') && (await calls()).length === 0, 'a removed one can be added again'); await tap('[data-reset]'); await pause(900); check(!(await p.evaluate(() => window.userData.habib_paper.boards['phone:rooms@1.6'])) && await count('.col') === 1, 'the original can be put back'); await end();

  await start(PHONE, W, 'energy'); check(await p.evaluate(() => card.page) === 'energy', 'a page someone switched on opens by its address'); await end();
  await start(PHONE, W, 'house'); await tap('[data-tool=menu]'); await pause(350);
  const inMenu = () => p.locator('dialog [data-page]').evaluateAll((l) => l.map((e) => e.dataset.page).join()), box2 = (id) => p.locator(`dialog [data-show=${id}]`);
  check(await inMenu() === 'favorites,today,climate,rooms,security,outside,house', 'Energy is not in the menu'); await tap('[data-tool=pages]'); await pause(350);
  check(await box2('energy').getAttribute('aria-checked') === 'false' && await box2('climate').getAttribute('aria-checked') === 'true' && await box2('today').isDisabled(), 'the list shows which pages are hidden; Home cannot be'); await pic('pages');
  check((await p.evaluate(audit, 40)).length === 0, 'the list passes the layout checks');
  await box2('energy').click(); check(await box2('energy').getAttribute('aria-checked') === 'true', 'a tap shows Energy'); await box2('house').click(); check(await p.evaluate(() => card.page === 'favorites' && location.hash === '#favorites') && await p.locator('dialog.choose').count() === 1, 'hiding the open page goes to the first one and keeps the list open');
  await pause(900); check(same(await p.evaluate(() => window.userData.habib_paper.pages), { energy: true, house: false }) && (await calls()).length === 0, 'both choices are saved and switch nothing'); await tap('dialog .btns .pill'); await pause(100);
  await tap('[data-tool=menu]'); await pause(350); check(await inMenu() === 'favorites,today,climate,rooms,security,outside,energy', 'the menu follows'); await tap('[data-tool=find]'); await p.locator('dialog input').fill('house'); await pause(100); check(!/Open the Page/i.test(await p.locator('dialog .found').textContent()), 'Find does not offer a hidden page'); await end();
  await start(PHONE, W, 'today', { query: `&saved=${encodeURIComponent(JSON.stringify({ habib_paper: { v: 1, pages: { security: false } } }))}` }); check(await p.locator('[data-module=doors]').count() === 1 && await p.locator('[data-module=doors] [data-go]').count() === 0 && await p.locator('.pills [data-pill=security]').count() === 0, 'nothing links to a hidden page, its cards elsewhere stay'); await end();
  await start(PHONE, 'Visitor', 'today'); await tap('[data-tool=menu]'); await pause(300); check(await p.locator('[data-tool=pages]').count() === 0, 'guests have one page and no such choice'); await end();

  await start(IPAD, M, 'climate', { energy: true }); await pause(500);
  await tap('[data-entity="climate.upstairs"] [data-opt="mode:heat"]'); check((await calls()).length === 0, 'changing the mode waits for a second tap'); await pause(500); await pic('mode'); await tap('[data-entity="climate.upstairs"] [data-opt="mode:cool"]'); check((await calls()).length === 0, 'a different mode starts again'); await pause(500);
  await tap('[data-entity="climate.upstairs"] [data-opt="mode:cool"]'); check((await p.evaluate(() => window.calls)).map((c) => `${c.service} ${c.hvac_mode}`).join() === 'set_hvac_mode cool', 'the same tap twice changes it'); await clear();
  await pause(200); check(await p.locator('[data-module="floor:upstairs"] .stepper').count() === 1, 'one target is shown in a one-way mode'); await tap('[data-module="floor:upstairs"] [data-step="high-"]'); await pause(1400); check((await p.evaluate(() => window.calls)).map((c) => `${c.service} ${c.temperature} ${c.target_temp_low}`).join() === 'set_temperature 69 undefined', 'and sent as one target'); await clear();
  await tap('[data-fold="floor:upstairs"]'); check(await p.locator('[data-module="floor:upstairs"] .steps').count() === 0 && await p.locator('[data-module="floor:downstairs"] .steps').count() === 1, 'one floor folds without the other'); await tap('[data-fold="floor:upstairs"]');
  await tap('[data-zone="climate.downstairs"]'); await pause(600); const box = await p.locator('dialog paper-chart').boundingBox(); await p.mouse.move(box.x + 200, box.y + 80); await p.mouse.down(); await p.mouse.move(box.x + box.width * .4, box.y + 90, { steps: 6 }); await p.mouse.up(); await pause(150); await pic('zone');
  const tip = async (s) => p.locator(s).evaluate((e) => e.shadowRoot.querySelector('.tip')?.textContent || ''); const one = await tip('dialog paper-chart'); check(/Room/.test(one) && /Heat To/.test(one) && /Outside/.test(one), 'dragging across the 24 hour chart reads the values'); await p.mouse.move(box.x + box.width * .8, box.y + 90, { steps: 4 }); check(await tip('dialog paper-chart') !== one, 'and follows the pointer'); await p.mouse.move(box.x + 100, box.y - 60, { steps: 4 }); await pause(100); check(await tip('dialog paper-chart') === '', 'and goes away with it'); await p.keyboard.press('Escape');
  await go('energy'); const e = await p.locator('[data-module=energy_day] paper-chart').boundingBox(); await p.mouse.move(e.x + e.width * .3, e.y + 90, { steps: 4 }); await pause(150); await pic('energy'); check(/Fridge.*Wh/.test(await tip('[data-module=energy_day] paper-chart')), 'the energy chart reads out hours'); await tap('[data-day="2"]'); await pause(200); check(await p.locator('[data-day="2"]').getAttribute('aria-pressed') === 'true' && !/By the Hour/.test(await p.locator('[data-module=energy_day] h2').textContent()), 'a tap on a day opens that day');
  check(await p.evaluate(() => asked.filter((x) => x.startsWith('recorder')).length) === 1, 'history is asked for once, not on every redraw'); await end();

  await start(IPAD, M, 'today'); const flat = await p.evaluate(() => [...card.shadowRoot.querySelectorAll('[data-module]')].map((e) => { const b = e.getBoundingClientRect(); return [e.dataset.module, Math.round(b.left), Math.round(b.width)].join(); }).sort().join('|')); await tap('[data-dock=arrange]'); await pause(300);
  check(await p.evaluate(() => [...card.shadowRoot.querySelectorAll('[data-module]')].map((e) => { const b = e.getBoundingClientRect(); return [e.dataset.module, Math.round(b.left), Math.round(b.width)].join(); }).sort().join('|')) === flat, 'an upright iPad starts arranging with everything in its place');
  const g = await p.locator('[data-move=scenes]').boundingBox(), to = await p.locator('[data-move=prayers]').boundingBox(); await p.mouse.move(g.x + 60, g.y + 40); await p.mouse.down(); await p.mouse.move(to.x + 60, to.y + 60, { steps: 12 }); await pause(80); await pic('arrange-ipad'); await p.mouse.up(); await pause(900);
  check((await p.evaluate(() => window.userData.habib_paper?.boards['tablet:today@1.6'].find((b) => b.id === 'scenes').x)) === 0, 'and a widget can be dragged to the other side'); await end();

  await start(PAD, T, 'today', { query: '&zoom=1.1' }); check(await p.locator('.salah').count() === 1 && await p.locator('.rail [data-tab]').count() === 7 && await p.locator('.dock').count() === 0, 'the tablet starts with the full cards and has the rail'); await pic('rail');
  await tap('.rail [data-tab=rooms]'); await pause(450); check(await p.evaluate(() => card.page) === 'rooms', 'the rail changes page'); await tap('[data-dock=arrange]'); await pause(200); check(await p.locator('.cover').count() === 8, 'and arranges it'); await tap('[data-dock=arrange]'); await tap('[data-dock=look]'); await pause(300); check(await p.locator('dialog.look').count() === 1, 'and opens the display settings'); await p.keyboard.press('Escape'); await end();

  await start(PHONE, W, 'security');
  const bar = () => p.evaluate(() => ['--app-header-background-color', '--app-header-text-color', '--primary-background-color'].map((k) => document.documentElement.style.getPropertyValue(k)).join('|'));
  const frame = () => p.evaluate(() => { const f = document.querySelector('hui-root'); return `${getComputedStyle(f.shadowRoot.querySelector('.header')).display} ${f.style.getPropertyValue('--header-height')} ${window.kiosk}`; });
  check(await frame() === 'none 0px true', "Home Assistant's bar and sidebar step aside"); check((await bar()).startsWith('#eceae5|#211e1a|#eceae5') && await p.evaluate(() => messages.at(-1) === 'theme-update'), 'the strips around the page are paper');
  check(await p.evaluate(() => played.join()) === 'camera.outdoor_front_door_live_view', 'on Security the front door plays by itself, the garage does not'); await pause(1500); const live = await p.locator('.live.on').count(); if (live || process.env.ENGINE !== 'webkit') check(live === 1, 'and shows live video'); await pic('live');
  check(await p.locator('.feed li').count() === 7 && /Unlocked/.test(await p.locator('.feed').textContent()), 'recent activity lists real changes only');
  await tap('.dock [data-tab=today]'); await pause(500); check(await p.evaluate(() => card.cams.live.size === 0 && played.length === 1), 'leaving stops it, and the overview does not start a camera'); if (live) check(await p.evaluate(() => localStorage.getItem('habib-paper-frame:camera.outdoor_front_door_live_view')?.includes('data:image/jpeg')), 'the last frame stays on the device');
  await tap('[data-camera] .view'); await pause(300); check(await p.evaluate(() => played.length === 2), 'a tap plays it there');
  await tap('[data-tool=menu]'); await tap('[data-tool=habar]'); await pause(300); check((await frame()).startsWith('block  false'), 'Menu brings the Home Assistant bar back'); await tap('[data-tool=menu]'); await tap('[data-tool=habar]'); await pause(300); check(await frame() === 'none 0px true', 'and hides it again');
  await p.evaluate(() => setHass({ connected: false })); await pause(100); check(/Not Connected/.test(await p.locator('.pills').textContent()), 'a lost connection is shown'); await p.evaluate(() => { setHass({ connected: true }); setState('camera.garage_door_camera', 'unavailable'); setState('light.kitchen_ceiling', 'unavailable'); }); await go('security'); check(/1 of 2 Online/.test(await p.locator('[data-module=quiet]').textContent()), 'an offline camera is counted'); await go('rooms'); check(/Offline/.test(await p.locator('[data-module="room:kitchen"]').textContent()), 'an offline lamp says so');
  await p.evaluate(() => { card.setPref({ look: 'night' }); }); await pause(200); check((await bar()).startsWith('#171412|'), 'night paper recolours the strips'); await p.evaluate(() => card.remove()); check((await bar()) === '||' && (await frame()).startsWith('block  false'), 'leaving Paper gives Home Assistant everything back'); await end();

  const old = { habib_paper: { v: 1, layouts: { 'tablet:rooms': [['room:kitchen'], ['room:master_bedroom', 'room:outdoor'], ['room:study']] } } };
  await start(PAD, T, 'rooms', { query: `&saved=${encodeURIComponent(JSON.stringify(old))}` }); check(await p.locator('[data-module=nursery]').count() === 1 && await p.locator('[data-module="room:living_room"]').count() === 0, "the tablet's page arranged before 1.3 is kept, with the Nursery card");
  await tap('[data-tool=menu]'); await tap('[data-tool=arrange]'); await pause(200); await tap('[data-remove=nursery]'); await pause(900); check(await p.locator('[data-module=nursery]').count() === 0 && await p.evaluate(() => window.userData.habib_paper.boards['wide:rooms'].map((b) => b.id).join()) === 'room:kitchen,room:master_bedroom,room:outdoor,room:study', 'arranging it keeps the cards where they stood, and a removed one stays away'); await tap('[data-reset]'); await pause(900); check(await p.evaluate(() => { const v = window.userData.habib_paper; return Object.keys(v.layouts).length === 0 && Object.keys(v.boards).length === 0; }) && await p.locator('[data-module="room:living_room"]').count() === 1, 'the original replaces old and new'); await end();
  await start(PAD, T, 'today', { query: '&deaf=1' }); check(await p.evaluate(() => getComputedStyle(card).fontSize) === '15px', 'the tablet starts at 100% text');
  await p.evaluate(() => setState('event.outdoor_front_door_ding', new Date().toISOString())); await pause(1500); check(await p.locator('dialog.bell').count() === 1 && await p.evaluate(() => card.cams.live.size === 1), 'the doorbell shows on the tablet, live'); await pic('bell'); await p.keyboard.press('Escape'); await pause(100);
  await go('rooms'); check(await p.locator('[data-module=nursery] [data-entity="light.nursery_floor_lamp"]').count() === 1 && await p.locator('[data-entity="switch.nursery_hatch_brown_noise"]').count() === 0, 'the tablet has the Nursery lamps, not the Hatch'); await go('security'); await pause(400); await p.locator('[data-camera="camera.garage_door_camera"] .view').click(); await pause(300); check(await p.evaluate(() => card.cams.live.size === 1 && card.cams.live.has('camera.garage_door_camera')), 'the tablet plays one camera at a time');
  await tap('.rail [data-tab=today]'); await pause(400); await tap('.tile[data-entity="light.kitchen_ceiling"] .hit'); await pause(10400); check((await p.locator('.note').textContent()).includes('did not answer'), 'a silent device is reported'); await end();

  // ---------- the tablet's free pages (1.5.3) ----------
  const boxOf = (id) => p.evaluate((x) => { const b = card.boxes.find((k) => k.id === x); return b && [b.x, b.y, b.w, b.h].join(); }, id), stored = (page) => p.evaluate((x) => window.userData.habib_paper?.boards?.[`wide:${x}`]?.map((b) => b.id), page), cell = () => p.evaluate(() => { const b = card.shadowRoot.querySelector('.board').getBoundingClientRect(); return [(b.width + 11) / 12, (b.height + 11) / 24]; });
  const drag = async (sel, cols, rows, look) => { const b = await p.locator(sel).boundingBox(), [x, y] = await cell(), sx = b.x + b.width / 2, sy = b.y + b.height / 2; await p.mouse.move(sx, sy); await p.mouse.down(); await p.mouse.move(sx + cols * x / 2, sy + rows * y / 2, { steps: 4 }); await p.mouse.move(sx + cols * x, sy + rows * y, { steps: 4 }); if (look) { await pause(80); await pic(look); } await p.mouse.up(); await pause(80); };
  await start(PAD, T, 'today', { query: '&zoom=1.1' });
  check(await count('[data-module="floor:upstairs"]') === 1 && await count('[data-module="floor:downstairs"]') === 1 && await count('[data-module=climate]') === 0, 'Upstairs and Downstairs are widgets of their own on Home');
  await tap('[data-module="floor:upstairs"] [data-step="low+"]'); await pause(1400); check((await p.evaluate(() => window.calls)).map((c) => `${c.entity_id} ${c.target_temp_low}`).join() === 'climate.upstairs 68', 'and each steers its own floor only'); await clear();
  const left = 60 - new Date().getSeconds(); if (left < 15) await pause(left * 1000 + 500);   // the pills hold the clock: a new minute halfway would look like a difference
  const bars = {}; for (const id of ['today', 'favorites', 'climate', 'rooms', 'security', 'outside', 'house']) { await tap(`.rail [data-tab=${id}]`); await pause(350); bars[id] = await p.evaluate(() => { const at = (e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(Math.round).join(); }, r = card.shadowRoot; return [...r.querySelectorAll('.pills .chip, .nav .chip, .rail, .rail .tabs, .rail .add')].map((e) => `${e.textContent.replace(/\s+/g, ' ').trim()} ${at(e)}`).join('|'); }); }
  check(new Set(Object.values(bars)).size === 1, 'the status pills and the dock are the same, in the same place, on every page');
  await end(); await start(PAD, T, 'favorites', { query: `&zoom=1.1${BLANK}` }); check(await count('.slot') === 0 && await count('[data-start]') === 1, 'an emptied page says how to fill it');
  await tap('[data-start]'); await pause(350); await pic('gallery'); check((await p.evaluate(audit, 40)).length === 0, 'the widget list passes the layout checks'); check(await count('[data-widget^="item:light."]') > 15 && await count('[data-widget="climate"], [data-widget="zones"], [data-widget="cameras"]') === 0 && await count('[data-widget*="hatch"]') === 0, 'it offers cards, rooms and single buttons, and nothing the tablet may not use');
  for (const id of ['prayers', 'floor:upstairs', 'item:light.kitchen_ceiling', 'item:light.nursery_floor_lamp', 'shopping']) await p.locator(`[data-widget="${id}"]`).click();
  await pause(900); check(await count('.slot') === 5 && same(await stored('favorites'), ['prayers', 'floor:upstairs', 'item:light.kitchen_ceiling', 'item:light.nursery_floor_lamp', 'shopping']) && (await calls()).length === 0, 'a tap adds a widget, it is saved, and nothing is switched');
  await p.locator('[data-widget=shopping]').click(); check(await count('.slot') === 4, 'a second tap takes it off again'); await p.locator('[data-widget=shopping]').click(); await tap('dialog .btns .pill'); await pause(150);
  const LAMP1 = 'item:light.kitchen_ceiling', was = await boxOf(LAMP1); await drag(`[data-move="${LAMP1}"]`, 8, -14, 'drag'); const now = await boxOf(LAMP1); check(now !== was, `dragging moves a widget (${was} to ${now})`);
  await drag(`[data-resize="${LAMP1}"]`, 2, 4, 'resize'); check((await boxOf(LAMP1)).split(',').slice(2).join() === '8,16', 'pulling the corner resizes it');
  const before2 = await boxOf('prayers'); await drag('[data-resize=prayers]', 8, 0); check(await boxOf('prayers') === before2 && /no more room/.test(await p.locator('.note').textContent()), 'a widget cannot grow over another one');
  await p.locator(`[data-move="${LAMP1}"]`).focus(); const at0 = await boxOf(LAMP1); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Shift+ArrowUp'); const at1 = (await boxOf(LAMP1)).split(',').map(Number), from1 = at0.split(',').map(Number); check(at1[1] === from1[1] - 1 && at1[3] === from1[3] - 1, 'the arrow keys do the same');
  await pause(900); check((await calls()).length === 0, 'arranging never switches anything'); await tap('[data-done]'); await pause(200); check((await p.evaluate(filled)).length === 0 && await count('.cover') === 0, 'the arranged page fits the screen'); await pic('arranged');
  await tap(`[data-module="${LAMP1}"] .hit`); check(same(await calls(), ['light.turn_on light.kitchen_ceiling']), 'a single lamp switches with one tap'); await clear();
  await tap('[data-module="item:light.nursery_floor_lamp"] .hit'); check((await calls()).length === 0, 'a single Nursery lamp still asks twice'); await pause(500); await tap('[data-module="item:light.nursery_floor_lamp"] .hit'); check(same(await calls(), ['light.turn_on light.nursery_floor_lamp']), 'and then switches'); await clear();
  await tap('[data-dock=arrange]'); await tap('[data-reset]'); await pause(900); check(await count('.slot') === 8 && !(await stored('favorites')), 'Put Back the Original brings the standard page back'); await end();

  // ---------- the same standard on every screen (1.6.0) ----------
  const OLD = keep({ favorites: ['light.kitchen_ceiling'], layouts: { 'wide:today': [['date'], ['media']], 'phone:today': [['date', 'media']] } }), ids = () => p.evaluate(() => [...card.shadowRoot.querySelectorAll('.board [data-module]')].map((e) => e.dataset.module).join());
  const tablet = {}; await start(PAD, T, 'today'); for (const id of ['today', 'favorites', 'climate', 'rooms', 'security', 'outside']) { await tap(`.rail [data-tab=${id}]`); await pause(300); tablet[id] = await ids(); } await end();
  await start(MAC, 'Macbook', 'today', { query: OLD }); check(await ids() === `${tablet.today},attention` && await count('[data-module=favorites] .tile') === 1, 'a computer shows the standard Home, not the page arranged before; its own favorites stay');
  for (const id of ['favorites', 'climate', 'rooms', 'security', 'outside']) { await tap(`.rail [data-tab=${id}]`); await pause(300); check(await ids() === tablet[id], `${id} has the same cards on the computer and the tablet`); }
  await tap('[data-dock=arrange]'); await drag('[data-move=tonight]', 0, 4); await pause(900); const kept = await p.evaluate(() => window.userData.habib_paper); check(kept.boards['wide:outside@1.6']?.length === 5 && same(kept.layouts['wide:today'], [['date'], ['media']]), 'a computer can be arranged, and what was saved before stays stored'); await end();
  await start([1280, 540], 'Macbook', 'security'); check(await count('.fixed') === 0 && await count('.col') === 3, 'a very low window scrolls'); await p.setViewportSize({ width: 1280, height: 720 }); await pause(300); check(await count('.fixed') === 1 && await count('.slot') === 6, 'and fills the screen as soon as it is tall enough'); await p.setViewportSize({ width: 1280, height: 540 }); await pause(300); await tap('[data-dock=arrange]'); check(/taller/.test(await p.locator('.note').textContent()) && await count('.cover') === 0, 'a low window says that it cannot be arranged'); await end();
  await start(MAC, 'Macbook', 'climate'); await tap('[data-module="floor:upstairs"] [data-zone]'); await pause(400); check(await count('dialog.zone paper-chart') === 1 && /All Settings/.test(await p.locator('dialog').textContent()), 'the day chart and all settings are behind the temperature'); await end();
  for (const [who, what, size] of [[W, "one person's phone", [430, 932]], [M, "the other person's phone", MAX]]) {
    await start(size, who, 'favorites', { query: OLD }); const [a, b] = await p.locator('.col > .item').evaluateAll((l) => l.map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width]; }));
    check(await count('.col > .item') === 4 && a[1] === b[1] && b[0] > a[0] + a[2], `Favorites on ${what}: single buttons two to a row`);
    const seenPills = new Set(); for (const id of ['today', 'favorites', 'climate', 'rooms', 'security', 'outside', 'house']) { await tap(`.dock [data-tab=${id}]`); await pause(250); seenPills.add(await p.evaluate(() => [...card.shadowRoot.querySelectorAll('.pills .chip')].map((e) => e.textContent.replace(/\s+/g, ' ').split('·')[0].trim()).join())); } check(same([...seenPills], ['Fajr,Family,Lights,Outside']) || (seenPills.size === 1 && [...seenPills][0].endsWith(',Family,Lights,Outside')), `the same status pills on every page of ${what}`);
    const words = await p.locator('.dock [data-tab] span').evaluateAll((l) => l.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right])); check(words.every((w, i) => !i || w[0] >= words[i - 1][1] + 1), `the seven words in the dock do not touch on ${what}`); await end();
  }
  await start([320, 640], W, 'today'); await tap('.dock [data-tab=house]'); await pause(300); check(await p.evaluate(() => { const r = card.shadowRoot, a = r.querySelector('.dock .tabs').getBoundingClientRect(), b = r.querySelector('.dock [data-tab=house]').getBoundingClientRect(); return card.page === 'house' && b.left >= a.left - 1 && b.right <= a.right + 1; }), 'on a very narrow phone the tabs slide, and the open page is in view'); await end();
  await start(IPAD, M, 'house'); await p.evaluate(() => { card.shadowRoot.querySelector('[data-module=shopping]').style.paddingBottom = '160px'; }); await pause(250); check((await p.evaluate(filled, false)).length === 0, 'shades follow when a card grows'); await end();
  await start(PHONE, W, 'favorites'); await clear(); await tap('.item [data-entity="light.kitchen_ceiling"] .hit, .item .tile[data-entity="light.kitchen_ceiling"] .hit'); check(same(await calls(), ['light.turn_on light.kitchen_ceiling']), 'a single button on a phone switches its lamp'); await clear();
  await end();
  // ---------- drag and resize on every screen, content that follows (1.7.0) ----------
  const look = (id) => p.evaluate((x) => { const a = card.shadowRoot.querySelector(`[data-slot="${x}"] article`), r = a.getBoundingClientRect(), n = a.querySelector('.txt b, h2'), m = a.querySelector('.mark'); return { w: Math.round(r.width), h: Math.round(r.height), text: parseFloat(getComputedStyle(n).fontSize), icon: m?.offsetWidth ?? 0, space: parseFloat(getComputedStyle(a).getPropertyValue('--z')) }; }, id);
  const LAMP2 = 'item:light.living_room_lights', CORNER = `[data-resize="${LAMP2}"]`;
  await start(PAD, T, 'favorites', { query: '&zoom=1.1' }); await tap('[data-dock=arrange]'); await tap('[data-remove=scenes]'); await tap('[data-remove="floor:downstairs"]'); await pause(200); const s0 = await look(LAMP2), c0 = await p.locator(CORNER).boundingBox();
  await p.mouse.move(c0.x + 22, c0.y + 22); await p.mouse.down(); const seen = []; for (const [x, y] of [[90, 0], [180, 0], [180, 80], [260, 180], [260, 100], [90, 0], [0, 0], [0, -40], [-40, -80]]) { await p.mouse.move(c0.x + 22 + x, c0.y + 22 + y, { steps: 3 }); await pause(90); seen.push(await look(LAMP2)); if (x === 260 && y === 180) await pic('resize-live'); } await p.mouse.up(); await pause(900);
  check(seen[3].text > s0.text * 1.3 && seen[3].icon > s0.icon * 1.3 && seen[3].space > 1 && seen[3].w > s0.w + 200, `while the corner is pulled, text, icon and spacing grow with the button (${s0.text.toFixed(1)} to ${seen[3].text.toFixed(1)} px)`);
  check(seen[1].text >= s0.text && seen[2].text > seen[1].text && seen[4].text < seen[3].text, 'both sides count, up and down'); check(Math.abs(seen[6].text - s0.text) < .1 && seen[6].icon === s0.icon, 'back at its size it looks as before'); check(seen[7].text < s0.text && seen[8].text < s0.text && seen[8].icon < s0.icon, 'smaller makes it smaller'); check((await calls()).length === 0, 'and nothing is switched');
  const small = await look(LAMP2); check(small.text >= 11.4 && small.h < s0.h, 'the smallest text stays readable'); await end();

  await start([430, 932], W, 'today'); const places = () => p.evaluate(() => Object.fromEntries([...card.shadowRoot.querySelectorAll('.board [data-module]')].map((e) => { const b = e.getBoundingClientRect(); return [e.dataset.module, [b.left, b.top + scrollY, b.width, b.height].map(Math.round)]; }))), tone = () => p.evaluate(() => [...card.shadowRoot.querySelectorAll('.board [data-shade]')].map((e) => e.dataset.module + e.dataset.shade).sort().join());
  const p0 = await places(), t0 = await tone(); await tap('[data-tool=menu]'); await tap('[data-tool=arrange]'); await pause(350); const p2 = await places(), first2 = p0.date[1] - p2.date[1];
  check(Object.keys(p0).every((k) => p0[k][0] === p2[k][0] && Math.abs(p0[k][2] - p2[k][2]) <= 1 && p2[k][3] - p0[k][3] >= -1 && p2[k][3] - p0[k][3] <= 14) && t0 === await tone() && first2 < 80, 'a phone starts arranging with every widget in its place, size and shade'); check((await p.evaluate(audit, 40)).length === 0, 'arranging on a phone passes the layout checks'); await pic('arrange-phone-home');
  const pull = async (sel, dx, dy) => { const l = p.locator(sel); await l.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 160)); await pause(60); const b = await l.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width / 2 + dx / 2, b.y + b.height / 2 + dy / 2, { steps: 4 }); await p.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2 + dy, { steps: 4 }); await pause(90); await p.mouse.up(); await pause(120); };
  await pull('[data-resize="floor:upstairs"]', -206, 65); await pull('[data-resize="floor:downstairs"]', -206, 65); const mid = await p.evaluate(() => card.boxes.filter((b) => b.id.startsWith('floor:')).map((b) => [b.x, b.y, b.w]));
  check(mid.every((b) => b[2] === 6), 'pulling the corner makes a widget half as wide');
  const da = await p.locator('[data-move="floor:downstairs"]').boundingBox(), ua = await p.locator('[data-move="floor:upstairs"]').boundingBox(); await p.mouse.move(da.x + 60, da.y + 60); await p.mouse.down(); await p.mouse.move(da.x + 60 + 206, ua.y + 60, { steps: 8 }); await pause(90); await pic('phone-drag'); await p.mouse.up(); await pause(900);
  const pair = await p.evaluate(() => card.boxes.filter((b) => b.id.startsWith('floor:')).map((b) => [b.x, b.y])); check(pair[0][1] === pair[1][1] && pair[0][0] !== pair[1][0], 'and two halves stand side by side'); check((await p.evaluate(() => window.userData.habib_paper.boards['phone:today@1.6'].length)) === 9 && (await calls()).length === 0, 'it is saved for this person, and nothing is switched');
  await tap('[data-done]'); await pause(300); const why = [...await p.evaluate(filled, false), ...await p.evaluate(audit, 40)]; if (why.length) console.log(why.join('\n')); check((await p.evaluate(filled, false)).length === 0 && (await p.evaluate(audit, 40)).length === 0 && await count('.cover') === 0, 'the arranged phone page passes every check'); await p.screenshot({ path: `${out}/act-phone-arranged.png`, fullPage: true });
  await tap('[data-module="floor:upstairs"] [data-step="low+"]'); await pause(1400); check((await p.evaluate(() => window.calls)).map((c) => c.entity_id).join() === 'climate.upstairs', 'a half widget still works'); await end();

  if (!process.env.ENGINE || process.env.ENGINE === 'chromium') {   // real fingers: only Chromium can be sent touches one by one
    const ctx = await browser.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true }); p = await ctx.newPage(); await p.goto(`${base}user=${encodeURIComponent(W)}`); await p.waitForFunction(() => window.ready); await pause(400); await p.evaluate(() => card.arrange(true)); await pause(300);
    const cdp = await ctx.newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), list = () => p.evaluate(() => JSON.stringify(card.boxes.map((b) => [b.id, b.x, b.y, b.w, b.h]))), start0 = await list(), c = await p.locator('[data-move=date]').boundingBox();
    await touch('touchStart', 200, 520); for (let i = 1; i <= 10; i++) { await touch('touchMove', 200, 520 - i * 25); await pause(16); } await touch('touchEnd'); await pause(500); check(await p.evaluate(() => scrollY) > 100 && await list() === start0, 'a quick swipe over the widgets scrolls the page and moves nothing');
    await p.evaluate(() => scrollTo(0, 0)); await pause(200); await touch('touchStart', c.x + 100, c.y + 60); await pause(300); check(await p.evaluate(() => card.lift?.id) === 'date', 'a finger that rests lifts the widget'); for (let i = 1; i <= 12; i++) { await touch('touchMove', c.x + 100, c.y + 60 + i * 14); await pause(20); } const still = await p.evaluate(() => scrollY); await touch('touchEnd'); await pause(200);
    check(still === 0 && (await list()) !== start0, 'then it follows the finger while the page stands still'); const low = await p.locator('[data-move=prayers]').boundingBox(); await touch('touchStart', low.x + 100, low.y + 40); await pause(300); for (let i = 1; i <= 8; i++) { await touch('touchMove', low.x + 100, low.y + 40 + i * (840 - low.y) / 8); await pause(16); } await pause(500); check(await p.evaluate(() => scrollY) > 60, 'near the edge the page scrolls by itself'); await touch('touchEnd'); await pause(200);
    const size0 = JSON.parse(await list()).find((b) => b[0] === 'date'); await p.evaluate(() => scrollBy(0, card.shadowRoot.querySelector('[data-resize=date]').getBoundingClientRect().top - 420)); await pause(200); const k = await p.locator('[data-resize=date]').boundingBox(); await touch('touchStart', k.x + 22, k.y + 22); for (let i = 1; i <= 8; i++) { await touch('touchMove', k.x + 22 - i * 24, k.y + 22 + i * 5); await pause(20); } await touch('touchEnd'); await pause(200); const size1 = JSON.parse(await list()).find((b) => b[0] === 'date'); if (!(size1[3] < size0[3] && size1[4] > size0[4])) console.log(size0, size1, k); check(size1[3] < size0[3] && size1[4] > size0[4], 'the corner resizes with a finger, without waiting'); await ctx.close();
  }
  await start(MAC, 'Macbook', 'today'); await p.evaluate(() => { for (const id of ['light.kitchen_ceiling', 'light.study_floor_lamp', 'light.living_room_buffet', 'light.game_room_lamp']) setState(id, 'unavailable'); }); await pause(200); check(await count('[data-module=attention] .row') === 2 && /All 5/.test(await p.locator('[data-all=attention]').textContent()), 'many warnings do not crowd Home'); await tap('[data-all=attention]'); await pause(300); check(await count('dialog.widget .row') === 5, 'and all of them are one tap away'); await end();

  await start(PAD, T, 'favorites', { query: `&zoom=1.1${FILLED}` });
  check(await count('.slot') === FULL.length && await count('[data-module=prayers] .salah') === 0 && await count('[data-module=scenes] [data-quick]') === 4, 'small widgets take their compact form');
  await tap('[data-rest=shopping]'); await pause(300); check(await p.locator('dialog.widget .tick').count() === 3 && await p.locator('dialog.widget .entry input').count() === 1, 'Show All opens the whole card'); await pic('show-all'); check((await p.evaluate(audit, 40)).length === 0, 'and it passes the layout checks'); await p.keyboard.press('Escape'); await pause(100);
  await p.locator('[data-module=prayers] time').first().click(); await pause(300); check(await p.locator('dialog.widget .salah li').count() === 5, 'a tap on the small prayer widget opens all five'); await p.keyboard.press('Escape'); await pause(100);
  const LOCK2 = '[data-module=doors] [data-hold="lock.living_room_front_door"]'; await press(LOCK2, 120); check((await calls()).length === 0, 'the lock on a widget still has to be held'); await press(LOCK2, 1150); check(same(await calls(), ['lock.unlock lock.living_room_front_door']), 'and unlocks when it is'); await clear();
  await p.evaluate(() => card.arrange(true)); await pause(100); await tap('.rail [data-tab=climate]'); await pause(400); check(await count('.cover') === 0, 'changing page ends arranging'); check(await p.evaluate(() => [...card.shadowRoot.querySelectorAll('.board article:not([data-module^="cam:"])')].every((e) => e.dataset.shade)), 'and the next page has its shades'); await end();

  await start(PAD, T, 'today', { query: `&zoom=1.1${HOME10}` }); const order = () => p.evaluate(() => [...card.shadowRoot.querySelectorAll('[data-module]')].map((e) => e.dataset.module).sort().join()), home0 = await order();
  await tap('[data-dock=arrange]'); await pause(300); check(await order() === home0 && !(await stored('today')), 'arranging Home starts from what is there and saves nothing yet'); await pic('arrange-home'); await tap('[data-done]'); await pause(200); check(await count('.col') === 3, 'Done without a change leaves Home as it was');
  const tones = () => p.evaluate(() => Object.fromEntries([...card.shadowRoot.querySelectorAll('[data-shade]')].map((e) => [e.dataset.module, e.dataset.shade])));
  check(same(await tones(), { date: '0', prayers: '1', doors: '0', favorites: '2', scenes: '0', 'floor:upstairs': '1', 'floor:downstairs': '0' }), 'Home has the shades the owner chose');
  await tap('[data-dock=arrange]'); await pause(200); const held = await p.locator('[data-move="floor:upstairs"]').boundingBox(), [, step] = await cell(), first = await tones(); await p.mouse.move(held.x + 90, held.y + 40); await p.mouse.down(); await p.mouse.move(held.x + 90, held.y + 40 + 3 * step, { steps: 4 }); await pause(80); check(same(await tones(), first), 'shades stay while a widget is dragged'); await p.mouse.move(held.x + 90, held.y + 40, { steps: 3 }); await p.mouse.up(); await pause(80);
  await drag('[data-move="floor:downstairs"]', 0, 3); await pause(900); check((await stored('today'))?.length === 7, 'a move on Home is saved'); await tap('[data-reset]'); await pause(900); check(await count('.col') === 3 && !(await stored('today')), 'and Home can be put back'); await end();
}
if (!only || /dock/.test(only)) {   // ---------- the dock can be rearranged (1.7.1) ----------
  const check = (ok, what) => { if (!ok) findings.push(`dock: ${what}`); else console.log(`ok  ${what}`); }, STD = 'favorites,today,climate,rooms,security,outside,house';
  const EACH = [['a phone', [430, 932], W], ["the other person's phone", MAX, M], ['a small phone', [375, 812], W], ['the computer', MAC, 'Macbook'], ['the tablet', PAD, T], ['an upright iPad', IPAD, M]];
  for (const [what, size, who] of EACH) {
    const { p, errors, close } = await open(size, who, ''), order = () => p.locator('[data-tab]').evaluateAll((l) => l.map((e) => e.dataset.tab).join()), page = () => p.evaluate(() => card.page), saved = () => p.evaluate(() => window.userData.habib_paper?.dock?.join()), dock = () => p.evaluate(() => { const b = card.shadowRoot.querySelector('.tabs').getBoundingClientRect(); return [b.width, b.height].map(Math.round).join('x'); });
    check(await page() === 'favorites' && await order() === STD, `${what} opens Favorites, and it is the first icon`);
    const was = await dock(), a = await p.locator('[data-tab=house]').boundingBox(), b = await p.locator('[data-tab=today]').boundingBox(), mid = (r) => [r.x + r.width / 2, r.y + r.height / 2];
    await p.mouse.move(...mid(a)); await p.mouse.down(); await p.mouse.move(...mid(b), { steps: 10 }); await p.waitForTimeout(220); await p.screenshot({ path: `${out}/dock-${size[0]}.png` });
    check((await p.evaluate(() => { const r = card.shadowRoot, t = r.querySelector('.held'), n = r.querySelector('[data-tab=today]'), x = t.getBoundingClientRect(), y = n.getBoundingClientRect(); return Math.abs(x.left - y.left) + Math.abs(x.top - y.top); })) > 30, `${what}: the others make way`);
    await p.mouse.up(); await p.waitForTimeout(900); const moved = 'favorites,house,today,climate,rooms,security,outside';
    check(await order() === moved && (await saved()).startsWith(moved) && await page() === 'favorites' && await dock() === was, `${what}: an icon can be dragged, it is saved, the dock keeps its size and no page opens`);
    await p.waitForTimeout(100); await p.locator('[data-tab=climate]').click(); await p.waitForTimeout(200); check(await page() === 'climate', `${what}: a tap still opens a page`);
    check((await p.evaluate(audit, 40)).length === 0 && !errors.length, `${what} passes the layout checks`); await close();
  }
  { const { p, close } = await open([430, 932], W, '', { query: keep({ dock: ['climate', 'favorites', 'today'] }) }), order = () => p.locator('[data-tab]').evaluateAll((l) => l.map((e) => e.dataset.tab).join()), tap = async (s) => { await p.locator(s).first().click(); await p.waitForTimeout(250); }, texts = (id) => p.locator(`[data-row=${id}] small`).textContent();
    check(await p.evaluate(() => card.page) === 'climate' && (await order()).startsWith('climate,favorites,today'), "a person's own first page opens");
    await tap('[data-tool=menu]'); await tap('[data-tool=pages]'); await p.screenshot({ path: `${out}/dock-list.png` }); check((await p.evaluate(audit, 40)).length === 0, 'the list passes the layout checks'); check(await texts('climate') === 'Opens First' && await texts('energy') === 'Hidden' && await p.locator('[data-show=today]').isDisabled(), 'the list says what each page is');
    await tap('[data-down=climate]'); check((await order()).startsWith('favorites,climate,today'), 'the arrows move a page'); await tap('[data-show=energy]'); check((await order()).split(',').length === 7 && !(await order()).includes('energy') && await texts('energy') === 'In the Menu Only', 'an eighth page waits in the Menu: the dock keeps seven');
    for (let i = 0; i < 3; i++) await tap('[data-up=energy]'); check((await order()).split(',').length === 7 && (await order()).includes('energy'), 'moved up, it takes a place in the dock'); await tap('[data-show=house]'); check((await order()).split(',').length === 7 && !(await order()).includes('house'), 'a hidden page leaves the dock');
    await tap('[data-dockreset]'); await p.waitForTimeout(800); check((await order()).startsWith('favorites,today,climate') && !(await p.evaluate(() => window.userData.habib_paper.dock)), 'the original order can be put back'); check(await p.evaluate(() => window.calls.length) === 0, 'and nothing was switched'); await close(); }
  { const { p, close } = await open([430, 932], W, 'house'); check(await p.evaluate(() => card.page) === 'house', 'a page opened by its address still opens'); await close(); }
  if (!process.env.ENGINE || process.env.ENGINE === 'chromium') { const ctx = await browser.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(); await p.goto(`${base}user=${encodeURIComponent(W)}`); await p.waitForFunction(() => window.ready); await p.waitForTimeout(400);
    const cdp = await ctx.newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), order = () => p.locator('[data-tab]').evaluateAll((l) => l.map((e) => e.dataset.tab).join()), a = await p.locator('[data-tab=favorites]').boundingBox(), y = a.y + a.height / 2;
    await touch('touchStart', a.x + 20, y); await p.waitForTimeout(60); await touch('touchEnd'); await p.waitForTimeout(150); await touch('touchStart', a.x + 20, y); for (let i = 1; i <= 6; i++) { await touch('touchMove', a.x + 20 + i * 20, y); await p.waitForTimeout(16); } await touch('touchEnd'); await p.waitForTimeout(200); check(await order() === STD, 'a finger that slides at once moves nothing');
    await touch('touchStart', a.x + 20, y); await p.waitForTimeout(450); check(await p.evaluate(() => card.dockLift?.id) === 'favorites', 'a finger that rests lifts the icon'); for (let i = 1; i <= 10; i++) { await touch('touchMove', a.x + 20 + i * a.width / 5, y); await p.waitForTimeout(16); } await touch('touchEnd'); await p.waitForTimeout(300); check(await order() === 'today,climate,favorites,rooms,security,outside,house', 'and it goes where the finger lets go'); await ctx.close(); }
}
await browser.close(); server.close();
await writeFile(`${out}/findings.txt`, findings.join('\n'));
console.log(findings.length ? `\n${findings.length} findings\n${findings.join('\n')}` : '\nno findings');
process.exit(findings.length ? 1 : 0);
