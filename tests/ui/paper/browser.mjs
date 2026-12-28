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

const PHONE = [393, 852], MAX = [440, 956], PAD = [1138, 711], PAD2 = [1280, 800], MAC = [1440, 900], BIG = [1920, 1080];
const W = 'Waqar Habib', M = 'Maham Habib', T = '820 Kiosk', only = process.env.ONLY;
const shots = [
  ['phone-today', PHONE, W, 'today', { full: true }], ['phone-top', PHONE, W, 'today'], ['phone-rooms', PHONE, W, 'rooms', { full: true }], ['phone-climate', PHONE, W, 'climate'], ['phone-doors', PHONE, W, 'doors', { full: true }], ['phone-house', PHONE, W, 'house', { full: true }],
  ['phone-small', [360, 740], W, 'today'], ['phone-night', PHONE, W, 'today', { look: 'night' }], ['maham-today', MAX, M, 'today', { full: true }], ['guest', PHONE, 'Visitor', 'today', { full: true }],
  ['pad-today', PAD, T, 'today'], ['pad-rooms', PAD, T, 'rooms'], ['pad-kitchen', PAD, T, 'kitchen'], ['pad-doors', PAD, T, 'doors'], ['pad-weather', PAD, T, 'weather'], ['pad-small', PAD2, T, 'today'], ['pad-sidebar', [1082, 711], T, 'today'], ['pad-night', [1082, 711], T, 'today', { look: 'night' }], ['pad-real', [1082, 711], T, 'today', { look: 'night', query: '&zoom=1.1' }], ['pad-realrooms', [1082, 711], T, 'rooms', { query: '&zoom=1.1' }], ['pad-maghrib', [1082, 711], T, 'today', { query: '&zoom=1.1', at: '2026-12-28T16:20:00' }], ['pad-large', [1082, 711], T, 'today', { prefs: { size: 1.6 }, full: true }], ['pad-standard', [1082, 711], T, 'today', { prefs: { size: 1 } }],
  ['pad-folded', [1082, 711], T, 'today', { prefs: { folded: ['today/date', 'today/prayers', 'today/favorites', 'today/scenes', 'today/climate', 'today/doors'] } }], ['phone-large', PHONE, W, 'today', { prefs: { size: 1.6 }, full: true }], ['phone-folded', PHONE, W, 'today', { prefs: { folded: ['today/prayers', 'today/doors', 'today/climate', 'today/media'] }, full: true }], ['ipad-tall', [820, 1180], M, 'today', { prefs: { size: 1.2 }, full: true }], ['phone-mini', [320, 640], W, 'climate'],
  ['mac-today', MAC, 'Macbook', 'today'], ['mac-rooms', MAC, 'Macbook', 'rooms', { full: true }], ['mac-house', MAC, 'Macbook', 'house'], ['mac-climate', MAC, 'Macbook', 'climate'], ['mac-night', MAC, 'Macbook', 'today', { look: 'night' }], ['big-today', BIG, 'Macbook', 'today'], ['narrow-today', [900, 800], 'Macbook', 'today'],
  ['phone-wed', [375, 812], W, 'today', { at: '2027-09-29T17:52:00' }], ['pad-wed', PAD, T, 'today', { at: '2027-09-29T21:10:00' }], ['phone-longhijri', [375, 812], W, 'today', { at: '2026-11-25T12:40:00' }],
].filter(([n]) => !only || new RegExp(only).test(n));
const findings = [];
const open = async (size, user, page, o = {}) => {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: size[0] < 700, deviceScaleFactor: o.dpr || 1, ...(o.look || o.prefs ? { storageState: { cookies: [], origins: [{ origin: new URL(base).origin, localStorage: [{ name: 'habib-paper', value: JSON.stringify({ look: o.look || 'light', ...o.prefs }) }] }] } } : {}) });
  const p = await ctx.newPage(), errors = [];
  p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errors.push(m.text()));
  if (o.at) await p.clock.setFixedTime(new Date(o.at));
  await p.goto(`${base}user=${encodeURIComponent(user)}${o.query || ''}#${page}`);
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
  return [...new Set(bad)];
};
for (const [name, size, user, page, o = {}] of shots) {
  const { p, errors, close } = await open(size, user, page, o);
  const bad = await p.evaluate(audit, name === 'pad-standard' ? 40 : name.startsWith('pad') ? 48 : 36);
  const over = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  if (/^pad-(today|wed|small|sidebar|night|folded|real$|maghrib)/.test(name) && over > 0) bad.push(`the tablet's first page scrolls by ${over}px`);
  if (name.startsWith('phone')) { const d = await p.evaluate(() => { const b = card.shadowRoot.querySelector('.dock')?.getBoundingClientRect(); if (!b) return [0, 0, innerHeight]; return [b.top, b.bottom, innerHeight]; }); if (d[0] < d[2] * .75 || d[1] > d[2]) bad.push(`dock is not at the bottom: ${d}`); }
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: !!o.full });
  if (!(await p.evaluate(() => card.shadowRoot.querySelector('.paper')))) bad.push('nothing was drawn');
  if (await p.evaluate(() => /heats and cools/i.test(card.shadowRoot.textContent))) bad.push('the removed thermostat sentence is back');
  findings.push(...[...bad, ...errors].map((b) => `${name}: ${b}`));
  if (errors.length) console.log(name, errors[0]);
  await close();
}
if (!only || /act/.test(only)) {
  const check = (ok, what) => { if (!ok) findings.push(`act: ${what}`); else console.log(`ok  ${what}`); };
  let { p, errors, close } = await open(PHONE, W, 'today');
  const calls = () => p.evaluate(() => window.calls.map((c) => `${c.domain}.${c.service} ${c.entity_id}`)), clear = () => p.evaluate(() => { window.calls.length = 0; });
  const tap = (s) => p.locator(s).first().click();
  await tap('.tile[data-entity="light.outdoor_lights"]');
  check(JSON.stringify(await calls()) === '["light.turn_off light.outdoor_lights"]', 'a favorite switches with one tap'); await clear();
  await tap('.tile[data-entity="light.nursery_floor_lamp"]'); check((await calls()).length === 0, 'a Nursery favorite waits for a second tap'); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/act-favorite.png` });
  await tap('.tile[data-entity="light.nursery_floor_lamp"]'); check(JSON.stringify(await calls()) === '["light.turn_on light.nursery_floor_lamp"]', 'the second tap turns on that one lamp only'); await clear();
  await tap('[data-favorites]'); await p.waitForTimeout(350); await p.screenshot({ path: `${out}/act-favorites.png` });
  await tap('[data-pick="light.living_room_buffet"]'); await tap('[data-pick="light.kitchen_ceiling"]'); await p.waitForTimeout(900);
  const favs = await p.evaluate(() => window.userData.habib_paper.favorites); check(favs.at(-1) === 'light.living_room_buffet' && !favs.includes('light.kitchen_ceiling') && (await calls()).length === 0, 'choosing favorites is saved and switches nothing');
  await p.keyboard.press('Escape'); await p.waitForTimeout(100); check(await p.locator('.tile').count() === 6, 'the card shows the new choice');
  await tap('[data-fold=prayers]'); check(await p.locator('[data-module=prayers] .salah').count() === 0 && /\d:\d\d [AP]M/.test(await p.locator('[data-module=prayers]').textContent()), 'a folded prayer card still names the next prayer');
  check(await p.evaluate(() => JSON.parse(localStorage.getItem('habib-paper')).folded.join()) === 'today/prayers', 'folding is remembered'); await p.locator('[data-module=prayers] h2').click({ force: true }); check(await p.locator('.salah').count() === 1, 'a tap anywhere on a folded card opens it');
  await tap('[data-door=unlock]'); check((await calls()).length === 0, 'unlock does nothing on the first tap');
  await p.waitForTimeout(350); await p.screenshot({ path: `${out}/act-unlock.png` });
  await p.keyboard.press('Escape'); await p.waitForTimeout(100); check((await calls()).length === 0 && !(await p.evaluate(() => !!card.sheet)), 'cancel leaves the door locked');
  await tap('[data-door=unlock]'); await tap('[data-confirm]'); check(JSON.stringify(await calls()) === '["lock.unlock lock.living_room_front_door"]', 'unlock runs after confirming'); await clear();
  await tap('[data-step="low+"]'); await tap('[data-step="low+"]'); check((await calls()).length === 0, 'thermostat taps are collected');
  await p.waitForTimeout(1400); const t = await p.evaluate(() => window.calls); check(t.length === 1 && t[0].target_temp_low === 69 && t[0].target_temp_high === 78, 'and sent as one change'); await clear();
  await tap('[data-page=house]'); await p.waitForTimeout(400); await tap('.tick'); check((await calls())[0]?.startsWith('todo.update_item'), 'a shopping item can be ticked');
  check(await p.locator('.tick.done').count() === 1, 'and stays visible, crossed out'); await clear();
  await tap('[data-tool=find]'); await p.keyboard.type('buffet'); await p.waitForTimeout(350); await p.screenshot({ path: `${out}/act-find.png` });
  await tap('dialog [data-entity="light.living_room_buffet"] .hit'); check((await calls())[0] === 'light.turn_on light.living_room_buffet', 'find switches a light'); await clear();
  await p.locator('dialog input').fill('oat milk'); await tap('[data-additem]'); check((await p.evaluate(() => window.calls[0]))?.item === 'oat milk', 'find adds to shopping'); await clear();
  await p.waitForTimeout(300); await tap('[data-tool=look]'); await p.waitForTimeout(350); await p.screenshot({ path: `${out}/act-look.png` }); const px = () => p.evaluate(() => parseFloat(getComputedStyle(card).fontSize)), before = await px(); await tap('[data-size="+"]'); await tap('[data-size="+"]'); check(before === 15 && await px() === 18, 'text size grows in steps'); await tap('[data-size="-"]'); await tap('[data-size="-"]'); await tap('[data-look=night]'); check(await p.evaluate(() => card.getAttribute('look')) === 'night', 'night paper'); await tap('[data-look=light]'); await p.keyboard.press('Escape');
  await tap('[data-page=rooms]'); await p.waitForTimeout(450);
  await tap('[data-entity="light.nursery_floor_lamp"] .hit'); check((await calls()).length === 0, 'the Nursery lamp waits for a second tap'); await p.screenshot({ path: `${out}/act-nursery.png` });
  await p.waitForTimeout(500); await tap('[data-entity="light.nursery_floor_lamp"] .hit'); check((await calls())[0] === 'light.turn_off light.nursery_floor_lamp', 'the second tap switches it'); await clear();
  await tap('[data-entity="scene.story_time"] .hit'); await p.waitForTimeout(4300); await tap('[data-entity="scene.story_time"] .hit'); check((await calls()).length === 0, 'an old first tap expires');
  const lamp = p.locator('[data-entity="light.living_room_buffet"] .hit'); await lamp.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(200); const hold = await lamp.boundingBox(); await p.mouse.move(hold.x + 90, hold.y + 20); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up();
  check((await calls()).length === 0 && (await p.evaluate(() => window.fired.at(-1))) === 'light.living_room_buffet', 'a long press opens details and switches nothing');
  await tap('.pagefoot [data-tool=arrange]'); await tap('[data-module="room:kitchen"] [aria-label$=" up"]'); await tap('[data-module="room:study"] [data-remove]'); await p.waitForTimeout(900);
  check(await p.evaluate(() => window.userData.habib_paper?.favorites?.length === 6), 'saving a page keeps the favorites');
  const saved = await p.evaluate(() => window.userData.habib_paper?.layouts['phone:rooms']?.[0]); check(saved?.[0] === 'room:kitchen' && !saved.includes('room:study'), 'moving and removing cards is saved'); await p.screenshot({ path: `${out}/act-arrange-phone.png` });
  await tap('[data-add="room:study"]'); await p.waitForTimeout(900); check((await p.evaluate(() => window.userData.habib_paper.layouts['phone:rooms'][0])).includes('room:study'), 'a removed card can be added again');
  await tap('[data-reset]'); await p.waitForTimeout(900); check(!(await p.evaluate(() => window.userData.habib_paper.layouts['phone:rooms'])), 'the original can be put back'); findings.push(...errors.map((e) => `act: ${e}`)); await close();
  ({ p, errors, close } = await open(MAC, 'Macbook', 'today'));
  await p.locator('[data-tool=arrange]').first().click(); await p.waitForTimeout(200);
  const g = await p.locator('[data-module=weather] .grip').boundingBox(), to = await p.locator('[data-module=prayers]').boundingBox();
  await p.mouse.move(g.x + 10, g.y + 10); await p.mouse.down(); await p.mouse.move(to.x + 60, to.y + 60, { steps: 12 }); await p.mouse.move(to.x + 60, to.y + 40, { steps: 3 }); await p.screenshot({ path: `${out}/act-arrange-mac.png` }); await p.mouse.up(); await p.waitForTimeout(900);
  check((await p.evaluate(() => window.userData.habib_paper?.layouts['wide:today']?.[0]))?.includes('weather'), 'dragging a card to another column is saved'); await close();
  ({ p, errors, close } = await open(PHONE, W, 'doors'));
  const bar = () => p.evaluate(() => ['--app-header-background-color', '--app-header-text-color', '--primary-background-color', '--bar-box-shadow'].map((k) => document.documentElement.style.getPropertyValue(k)).join('|'));
  check((await bar()).startsWith('#e6e0d6|#2a2622|#e6e0d6|') && await p.evaluate(() => messages.at(-1) === 'theme-update'), 'the top bar and the strips around the page are paper');
  check(await p.evaluate(() => played.join()) === 'camera.outdoor_front_door_live_view', 'the front door plays by itself, the garage does not');
  await p.waitForTimeout(1500); const live = await p.locator('.live.on').count(); if (live || process.env.ENGINE !== 'webkit') check(live === 1, 'and shows live video'); await p.screenshot({ path: `${out}/act-live.png` });
  await tap('[data-page=today]'); await p.waitForTimeout(500); await p.evaluate(() => { played.length = 0; });
  if (live) check(await p.evaluate(() => card._live.size === 0 && localStorage.getItem('habib-paper-frame:camera.outdoor_front_door_live_view')?.includes('data:image/jpeg')), 'leaving the page stops it and keeps the last frame on the device');
  await p.evaluate(() => { card._setPref({ look: 'night' }); }); await p.waitForTimeout(200); check((await bar()).startsWith('#191613|'), 'night paper recolours the bar');
  await p.evaluate(() => card.remove()); check((await bar()) === '|||', 'leaving Paper gives Home Assistant its own bar back'); findings.push(...errors.map((e) => `act: ${e}`)); await close();
  ({ p, errors, close } = await open(PHONE, W, 'today')); await tap('.pagefoot [data-tool=arrange]'); check(await p.locator('[data-module=date] [data-remove]').count() === 0 && await p.locator('[data-module=prayers] [aria-label$=" up"]').isDisabled(), 'the date card stays on top while arranging'); await p.screenshot({ path: `${out}/act-pinned.png` }); await close();
  const old = { habib_paper: { v: 1, layouts: { 'tablet:rooms': [['room:kitchen'], ['room:master_bedroom', 'room:outdoor'], ['room:study']] } } };
  ({ p, errors, close } = await open(PAD, T, 'rooms', { query: `&saved=${encodeURIComponent(JSON.stringify(old))}` }));
  check(await p.locator('[data-module=nursery]').count() === 1 && await p.locator('[data-module="room:living_room"]').count() === 0, 'a page saved before 1.2 gets the Nursery card and keeps its own order');
  await p.locator('[data-tool=arrange]').click(); await p.locator('[data-module=nursery] [data-remove]').click(); await p.waitForTimeout(900);
  check(await p.locator('[data-module=nursery]').count() === 0 && await p.evaluate(() => window.userData.habib_paper.seen['tablet:rooms'].join()) === 'nursery', 'and it stays away once removed'); await close();
  ({ p, errors, close } = await open(PAD, T, 'today', { query: '&deaf=1' }));
  await p.evaluate(() => setState('event.outdoor_front_door_ding', new Date().toISOString())); await p.waitForTimeout(1500); check(await p.locator('dialog.bell').count() === 1, 'the doorbell shows on the tablet'); await p.screenshot({ path: `${out}/act-bell.png` }); await p.keyboard.press('Escape');
  check(await p.evaluate(() => getComputedStyle(card).fontSize) === '18px', 'the tablet starts with larger text');
  await p.locator('[data-page=rooms]').click(); await p.waitForTimeout(400); check(await p.locator('[data-module=nursery] [data-entity="light.nursery_floor_lamp"]').count() === 1 && await p.locator('[data-entity="switch.nursery_hatch_brown_noise"]').count() === 0, 'the tablet has the Nursery lamps, not the Hatch'); await p.locator('[data-page=today]').click(); await p.waitForTimeout(400);
  await p.locator('.tile[data-entity="light.kitchen_ceiling"]').click(); await p.waitForTimeout(10400); check((await p.locator('.note').textContent()).includes('did not answer'), 'a silent device is reported'); await close();
}
await browser.close(); server.close();
await writeFile(`${out}/findings.txt`, findings.join('\n'));
console.log(findings.length ? `\n${findings.length} findings\n${findings.join('\n')}` : '\nno findings');
process.exit(findings.length ? 1 : 0);
