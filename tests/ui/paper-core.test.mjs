// Logic and safety rules of the Paper dashboard, against the real dashboard config. Run: node --test tests/ui/paper-core.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as K from '../../www/habib/paper/core.js';

const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const cfg = JSON.parse(read('dashboards/paper/dashboard.json')).views[0].cards[0];
const states = Object.fromEntries(JSON.parse(read('tests/ui/paper/states.json')).map((s) => [s.entity_id, s]));
const who = Object.keys(cfg.personas), policy = (p) => K.policyFor(cfg, p);
const NURSERY = cfg.rooms.find((r) => r.nursery), nurseryAll = [...cfg.isolated, NURSERY.group, ...NURSERY.lights.map((l) => l.entity), ...NURSERY.extras.map((e) => e.entity)];
const call = (entity, service, extra, p = 'admin', st = states) => K.refusal({ entity, service, ...extra }, st, policy(p));
const wake = (id) => ({ ...states, [id]: { ...states[id], entity_id: id, state: 'off' } });

test('config is complete', () => assert.deepEqual(K.problemsIn(cfg), []));
test('personas: known names, and anyone else is a guest', () => {
  assert.equal(K.resolvePersona(cfg, 'Macbook'), 'admin');
  assert.equal(K.resolvePersona(cfg, '820 Kiosk'), 'kiosk');
  assert.equal(K.resolvePersona(cfg, 'Someone New'), 'guest');
  assert.equal(K.resolvePersona(cfg, undefined), 'guest');
});
test('the 804 door can never be called or shown', () => {
  for (const p of who) {
    assert.ok(call('lock.804_front_door', 'lock.unlock', { confirmed: true }, p));
    const view = { ...K.viewConfig(cfg, p), never_show: [] };
    assert.ok(!JSON.stringify(view).includes('804_front_door'), p);
  }
  assert.ok(cfg.never_show.includes('lock.804_front_door'));
});
test('every Nursery control needs a confirmation, for everyone', () => {
  for (const e of [NURSERY.group, ...NURSERY.lights.map((l) => l.entity), ...NURSERY.extras.map((x) => x.entity)]) {
    const d = e.split('.')[0], svc = `${d}.turn_on`;
    assert.equal(call(e, svc, {}, 'admin', wake(e)), 'needs_confirm', e);
    assert.equal(call(e, svc, { confirmed: true }, 'admin', wake(e)), null, e);
    const hatch = e.includes('hatch');                            // the tablet has the lamps, not the Hatch
    assert.equal(call(e, svc, {}, 'kiosk', wake(e)), hatch ? 'not_allowed' : 'needs_confirm', e);
    assert.equal(call(e, svc, { confirmed: true }, 'kiosk', wake(e)), hatch ? 'not_allowed' : null, e);
    assert.equal(call(e, svc, { confirmed: true }, 'guest', wake(e)), 'not_allowed', e);
  }
});
test('no scene, group or all-off button reaches into the Nursery', () => {
  for (const e of [...cfg.scenes.map((s) => s.entity), cfg.lights_off, ...cfg.rooms.filter((r) => !r.nursery).map((r) => r.group)]) assert.deepEqual(K.expand(e, states).filter((m) => nurseryAll.includes(m)), [], e);
  const sneaky = { ...states, 'scene.turn_off_lights': { ...states['scene.turn_off_lights'], attributes: { entity_id: ['light.nursery_floor_lamp'] } } };
  assert.equal(call('scene.turn_off_lights', 'scene.turn_on', {}, 'admin', sneaky), 'nursery_inside');
});
test('lock and garage always ask first; guests cannot touch them', () => {
  for (const [e, s] of [['lock.living_room_front_door', 'lock.unlock'], ['lock.living_room_front_door', 'lock.lock'], ['cover.garage_door', 'cover.open_cover'], ['cover.garage_door', 'cover.close_cover']]) {
    for (const p of ['admin', 'kiosk']) assert.equal(call(e, s, {}, p), 'needs_confirm');
    assert.equal(call(e, s, { confirmed: true }, 'guest'), 'not_allowed');
  }
});
test('default deny: unknown services, other targets, unlisted and offline devices', () => {
  assert.equal(call('light.kitchen_ceiling', 'light.toggle'), 'unknown_service');
  assert.equal(call('light.kitchen_ceiling', 'light.turn_on', { data: { area_id: 'nursery' } }), 'bad_target');
  assert.equal(call('light.kitchen_ceiling', 'switch.turn_on'), 'bad_target');
  assert.equal(call('switch.kiosk_charger', 'switch.turn_on'), 'not_allowed');
  assert.equal(call('light.kitchen_ceiling', 'light.turn_on', {}, 'admin', { ...states, 'light.kitchen_ceiling': { entity_id: 'light.kitchen_ceiling', state: 'unavailable', attributes: {} } }), 'offline');
  assert.equal(call('light.kitchen_ceiling', 'light.turn_on'), null);
});
test('guest view holds no doors, scenes, climate, Nursery, family or shopping', () => {
  assert.deepEqual([...policy('guest').writable].filter((e) => /^(lock|cover|climate|scene|switch|todo)\.|nursery|master/.test(e)), []);
});
test('layouts: every default uses only real, allowed modules, once', () => {
  for (const p of who) for (const page of cfg.personas[p].pages) for (const [size, cols] of Object.entries(page.layout)) {
    const flat = cols.flat(), may = [...K.allowedModules(cfg, p), ...K.itemIds(K.favoriteOptions(K.viewConfig(cfg, p), policy(p).writable))];
    assert.deepEqual(flat.filter((id) => !may.includes(id)), [], `${p} ${page.id} ${size}`);
    assert.equal(new Set(flat).size, flat.length);
  }
});
test('saved layouts: gone, forbidden and doubled modules are dropped', () => {
  assert.deepEqual(K.resolveLayout([['media']], [['media', 'ghost', 'media'], ['lights']], ['media', 'lights']), [['media'], ['lights']]);
  assert.deepEqual(K.resolveLayout([['media']], 'broken', ['media']), [['media']]);
});
test('a saved page gets a newly added card once, in its standard place', () => {
  const std = [['a', 'b'], ['c', 'new']], all = ['a', 'b', 'c', 'new'];
  assert.deepEqual(K.resolveLayout(std, [['b', 'a'], ['c']], all, ['new']), [['b', 'a'], ['c', 'new']]);
  assert.deepEqual(K.resolveLayout(std, [['b', 'new'], ['c']], all, ['new']), [['b', 'new'], ['c']]);
  assert.deepEqual(K.resolveLayout(std, [['b', 'a'], ['c']], all, []), [['b', 'a'], ['c']], 'removed after it was seen');
  assert.deepEqual(K.resolveLayout(std, [['b', 'a']], ['a', 'b'], ['new']), [['b', 'a']], 'not allowed');
  for (const p of who) for (const page of cfg.personas[p].pages) for (const id of page.added || []) assert.ok(Object.values(page.layout).every((c) => c.flat().includes(id)), `${p} ${page.id} ${id}`);
});
test('moving cards', () => {
  const l = [['a', 'b'], ['c']];
  assert.deepEqual(K.placeModule(l, 'new', 1, 0), [['a', 'b'], ['new', 'c']]);
  assert.deepEqual(K.fitColumns([['a'], ['b'], ['c'], ['d']], 2), [['a', 'd'], ['b', 'c']]);
});
test('screens: phone, tablet, wide, and column widths', () => {
  assert.deepEqual([390, 767, 768, 1023, 1024, 1920].map(K.shellFor), ['phone', 'phone', 'tablet', 'tablet', 'wide', 'wide']);
  assert.equal(K.columnWidths([[], []], [1, 2.1]), 'minmax(0, 1fr) minmax(0, 2.1fr)');
  assert.equal(K.columnWidths([[], [], []], [1, 2.1]), 'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)', 'a page rearranged to three columns');
});
test('the date card always leads Today; 1.0 layouts are carried over', () => {
  const all = ['date', 'prayers', 'lights'], std = [['date', 'prayers'], ['lights']];
  assert.deepEqual(K.resolveLayout(std, [['lights', 'day']], all), [['date', 'lights', 'prayers']]);
  assert.deepEqual(K.resolveLayout(std, [['prayers'], ['lights', 'date']], all), [['date', 'prayers'], ['lights']]);
  assert.deepEqual(K.resolveLayout([['lights']], [['lights', 'date']], all), [['lights', 'date']]);
});
test('Hijri date matches the Prayer Times page', () => {
  assert.equal(K.hijri(new Date(2026, 11, 28, 0, 54)), '19 Rajab 1448 AH');
  assert.equal(K.hijri(new Date(2027, 0, 8, 12)), '30 Rajab 1448 AH');
  assert.match(K.hijri(new Date(2027, 1, 20, 12)), /Ramadan 1448 AH$/);
});
test('prayer times: before Fajr, midday, after Isha, and no data', () => {
  const at = (d, h, m) => new Date(2026, 11, d, h, m).toISOString(), n = (name, d, h, m) => ({ n: { state: name, attributes: { starts_at: at(d, h, m) } } }), day = {};
  [['f', 6, 16], ['d', 12, 32], ['i', 18, 50]].forEach(([e, h, m]) => (day[e] = { state: at(27, h, m) }));
  const p = [{ entity: 'i', name: 'Isha' }, { entity: 'f', name: 'Fajr' }, { entity: 'd', name: 'Dhuhr' }];
  const night = K.prayerTimes(p, { ...day, ...n('Fajr', 28, 6, 16) }, 'n', new Date(2026, 11, 28, 0, 54));
  assert.deepEqual(night.rows.map((r) => [r.name, r.past, !!r.next]), [['Fajr', false, true], ['Dhuhr', false, false], ['Isha', false, false]]);
  assert.equal(K.span(night.next.minutes), '5 h 22 min');
  assert.ok(Math.abs(night.next.progress - 0.53) < 0.01, String(night.next.progress));
  const noon = K.prayerTimes(p, { ...day, ...n('Isha', 28, 18, 50) }, 'n', new Date(2026, 11, 28, 13, 0));
  assert.equal(noon.next.name, 'Isha');
  assert.deepEqual(noon.rows.map((r) => r.past), [true, true, false]);
  const late = K.prayerTimes(p, { ...day, ...n('Fajr', 29, 6, 17) }, 'n', new Date(2026, 11, 28, 22, 0));
  assert.ok(late.next.tomorrow && late.next.name === 'Fajr' && late.rows.length === 3 && late.next.at.getDate() === 29 && late.next.minutes === 497);
  assert.equal(K.prayerTimes(p, {}, 'n', new Date()).next, null);
});
test('requests of 2026-12-28: no battery in Family, a room icon per room', () => {
  assert.ok(cfg.people.every((x) => !x.battery));
  const icons = cfg.rooms.map((r) => r.icon);
  assert.ok(icons.every((i) => i && i !== 'bulb') && new Set(icons).size === icons.length);
  const drawn = read('www/habib/paper/icons.js');
  for (const i of [...icons, ...cfg.prayers.map((x) => x.icon)]) assert.match(drawn, new RegExp(`\\b${i}: '`));
});
test('the Nursery can be reached: a Rooms card for everyone in the house, and a favorite on every first page', () => {
  for (const p of ['admin', 'family', 'kiosk']) {
    const { pages, favorites } = cfg.personas[p];
    for (const cols of Object.values(pages.find((x) => x.id === 'rooms').layout)) assert.ok(cols.flat().includes('nursery'), p);
    for (const cols of Object.values(pages[0].layout)) assert.ok(cols.flat().includes('favorites') && !cols.flat().includes('lights'), p);
    assert.ok(favorites.some((e) => NURSERY.lights.some((l) => l.entity === e)), p);
  }
});
test('the dock: Favorites first for everyone, own order kept, new pages at the end', () => {
  for (const p of ['admin', 'family', 'kiosk']) assert.deepEqual(K.orderPages(K.visiblePages(cfg, p), cfg.dock).map((g) => g.id), ['favorites', 'today', 'climate', 'rooms', 'security', 'house', 'outside'], p);
  assert.equal(K.DOCK, 6);
  const g = ['a', 'b', 'c'].map((id) => ({ id })), ids = (...x) => K.orderPages(g, ...x).map((y) => y.id).join('');
  assert.equal(ids(['c', 'a']), 'cab'); assert.equal(ids(['c', 'a'], ['b', 'gone']), 'bac'); assert.equal(ids(undefined, 'broken'), 'abc');
  const bad = structuredClone(cfg); bad.dock.push('ghost'); assert.deepEqual(K.problemsIn(bad), ['"ghost" in dock is not a page']);
});
test('the Hatch is in the bedroom, switches with one tap, and stays off the kitchen tablet', () => {
  const HATCH = 'switch.nursery_hatch_brown_noise', on = { [HATCH]: { entity_id: HATCH, state: 'off', attributes: {} } };
  assert.ok(cfg.rooms.find((r) => r.id === 'master_bedroom').extras.some((x) => x.entity === HATCH) && !NURSERY.extras.some((x) => x.entity === HATCH));
  for (const p of ['admin', 'family']) assert.equal(K.refusal({ entity: HATCH, service: 'switch.turn_on' }, on, policy(p)), null, p);
  for (const p of ['kiosk', 'guest']) assert.equal(K.refusal({ entity: HATCH, service: 'switch.turn_on' }, on, policy(p)), 'not_allowed', p);
});
test('pages: Energy is hidden by default, each person can change it, Home always shows', () => {
  for (const p of ['admin', 'family', 'kiosk']) {
    const ids = (chosen) => K.visiblePages(cfg, p, chosen).map((g) => g.id), all = cfg.personas[p].pages.map((g) => g.id);
    assert.deepEqual(ids(), all.filter((x) => x !== 'energy'), p);
    assert.deepEqual(ids({ energy: true }), all, p);
    assert.deepEqual(ids({ house: false, today: false }), all.filter((x) => !['energy', 'house'].includes(x)), p);
    assert.deepEqual(ids({ gone: true }), ids(), p);
    assert.deepEqual(ids(Object.fromEntries(all.map((x) => [x, false]))), ['today'], p);
  }
  assert.deepEqual(K.visiblePages(cfg, 'guest', { today: false }).map((g) => g.id), ['today']);
  const open = { ...cfg, hidden_pages: undefined };
  assert.equal(K.visiblePages(open, 'admin').length, cfg.personas.admin.pages.length, 'an older settings file shows everything');
  for (const id of ['ghost', 'today']) assert.match(K.problemsIn({ ...cfg, hidden_pages: [id] }).join(), new RegExp(id));
});
test('favorites are shortcuts only: nothing a person may not switch, nothing twice, nothing unknown', () => {
  for (const p of who) {
    const { writable } = policy(p), groups = K.favoriteOptions(K.viewConfig(cfg, p), writable), std = cfg.personas[p].favorites || [];
    for (const x of groups.flatMap((g) => g.items)) { assert.ok(writable.has(x.entity) && x.name && x.icon, `${p} ${x.entity}`); assert.ok(!/^(lock|cover|climate)\./.test(x.entity)); }
    assert.deepEqual(K.pickFavorites(undefined, std, groups).map((x) => x.entity), std, p);
    assert.deepEqual(K.pickFavorites(['lock.804_front_door', 'light.ghost'], std, groups), []);
  }
  const g = K.favoriteOptions(cfg, policy('admin').writable);
  assert.equal(K.pickFavorites(['light.kitchen_ceiling', 'light.kitchen_ceiling'], [], g).length, 1);
  assert.deepEqual(K.pickFavorites([], ['light.kitchen_ceiling'], g), [], 'an emptied card stays empty');
});
test('text size: 100% on every screen until changed, steps stay in range, and larger text gives fewer columns', () => {
  assert.equal(K.DEFAULT_SIZE, 1);
  assert.equal(K.stepSize(1.2, 1), 1.3);
  assert.equal(K.stepSize(1.6, 1), 1.6);
  assert.equal(K.stepSize(0.9, -1), 0.9);
  assert.deepEqual([[1138, 1.2], [1138, 1.6], [1280, 1.2], [1440, 1], [390, 1]].map(([w, s]) => K.columnsFor(K.shellFor(w), w, s)), [3, 2, 3, 4, 1]);
  assert.equal(K.columnsFor('tablet', 820, 1.6), 1);
});
test('thermostat steps keep limits and a 3 degree gap', () => {
  assert.deepEqual(K.stepBand({ low: 68, high: 76 }, 'low', 1, [60, 84]), { low: 69, high: 76 });
  assert.equal(K.stepBand({ low: 73, high: 76 }, 'low', 1, [60, 84]), null);
  assert.equal(K.stepBand({ low: 60, high: 76 }, 'low', -1, [60, 84]), null);
});
test('appliances', () => {
  const a = { status: 's', active_states: ['running'], done_states: ['end'], remaining: 'r', remaining_kind: 'hours' };
  assert.equal(K.applianceView(a, { s: { entity_id: 'sensor.s', state: 'running' }, r: { state: '1.5' } }, 0).text, 'Running, 1 h 30 min left');
  assert.equal(K.applianceView(a, { s: { entity_id: 'sensor.s', state: 'power_off' } }, 0).text, 'Off');
  assert.equal(K.applianceView(a, {}, 0).phase, 'offline');
});
test('safety: the lock is held, the garage and the Nursery want two taps, anything unset is held', () => {
  const p = policy('admin');
  assert.equal(K.safetyFor('lock.living_room_front_door', p), 'hold');
  assert.equal(K.safetyFor('cover.garage_door', p), 'double_tap');
  assert.equal(K.safetyFor('light.nursery_floor_lamp', p), 'double_tap');
  assert.equal(K.safetyFor('cover.new_gate', p), 'hold');
  const bad = structuredClone(cfg); bad.doors[0].safety = 'none';
  assert.match(K.problemsIn(bad).join(), /not a safety setting/);
});
test('a thermostat mode needs a confirmation, and only modes it has', () => {
  const go = (mode, extra, p) => call('climate.upstairs', 'climate.set_hvac_mode', { data: { hvac_mode: mode }, ...extra }, p);
  assert.equal(go('heat'), 'needs_confirm');
  assert.equal(go('heat', { confirmed: true }), null);
  assert.equal(go('dry', { confirmed: true }), 'bad_target');
  assert.equal(go('off', { confirmed: true }, 'guest'), 'not_allowed');
});
test('dimming a Nursery lamp needs a confirmation too', () => {
  const dim = { data: { brightness_pct: 40 } }, st = wake('light.nursery_floor_lamp');
  assert.equal(call('light.nursery_floor_lamp', 'light.turn_on', dim, 'kiosk', st), 'needs_confirm');
  assert.equal(call('light.nursery_floor_lamp', 'light.turn_on', { ...dim, confirmed: true }, 'kiosk', st), null);
});
test('live video: per person, two at most on a phone, none for guests', () => {
  assert.deepEqual([['admin', 'wide'], ['admin', 'phone'], ['family', 'wide'], ['kiosk', 'wide'], ['guest', 'wide']].map(([p, s]) => K.maxLive(cfg, p, s)), [4, 2, 2, 1, 0]);
});
test('thermostat targets by mode', () => {
  const s = (state, a) => ({ state, attributes: a });
  assert.deepEqual(K.climateTargets(s('heat_cool', { target_temp_low: 67, target_temp_high: 78 })), { low: 67, high: 78 });
  assert.deepEqual(K.climateTargets(s('heat', { temperature: 68 })), { low: 68 });
  assert.equal(K.climateTargets(s('off', { temperature: null })), null);
  assert.deepEqual(K.targetData({ high: 74 }), { temperature: 74 });
  assert.deepEqual(K.stepBand({ low: 68 }, 'low', 1, [60, 84]), { low: 69 });
  assert.equal(K.stepBand({ low: 60 }, 'low', -1, [60, 84]), null);
});
test('a wrong layout is refused by name', () => {
  const bad = structuredClone(cfg); bad.personas.kiosk.pages[0].layout.wide[0].push('ghost');
  assert.deepEqual(K.problemsIn(bad), ['kiosk, today: there is no card "ghost"']);
  bad.personas.kiosk.pages[0].layout.wide[0].splice(-1, 1, 'item:lock.living_room_front_door');
  assert.deepEqual(K.problemsIn(bad), ['kiosk, today: there is no card "item:lock.living_room_front_door"'], 'a lock is never a single button');
});
test('every page has a phone, a tablet and a wide layout with the same cards for phone and tablet users to find', () => {
  for (const p of who) for (const g of cfg.personas[p].pages) { assert.deepEqual(Object.keys(g.layout), ['phone', 'tablet', 'wide'], `${p} ${g.id}`); assert.equal(g.layout.phone.length, 1); assert.ok(g.title && read('www/habib/paper/icons.js').includes(`${g.icon}: '`), g.icon); }
});
test('public files hold no names or entity IDs, and versions agree', () => {
  const dir = 'www/habib/paper/', js = (d) => readdirSync(new URL(d, root)).filter((f) => f.endsWith('.js') && !f.startsWith('lit-')), own = [...js(dir), ...js(`${dir}cards/`).map((f) => `cards/${f}`)];
  const ids = [...new Set(JSON.stringify(cfg).match(/\b(?:light|lock|cover|climate|person|media_player|camera|todo|weather|binary_sensor|sensor|vacuum|event)\.[a-z0-9_]+/g))];
  assert.ok(own.length > 12);
  for (const f of own) {
    const t = read(dir + f); assert.ok(!/waqar|maham|noor|purmela|milo/i.test(t), f); assert.deepEqual(ids.filter((i) => t.includes(i)), [], f);
    // Every file of ours is loaded with the version, or a device could mix old and new parts.
    for (const [, path] of t.matchAll(/from '([^']+)'/g)) assert.ok(path.includes('lit-3.3.3') || path.endsWith(`?v=${K.VERSION}`), `${f}: ${path}`);
  }
  assert.equal(cfg.version, K.VERSION);
});

// ---------- 1.5.0 ----------
test('title case: words get capitals, small words and units stay low, brand spellings are kept', () => {
  assert.equal(K.titleCase('floor lamp'), 'Floor Lamp');
  assert.equal(K.titleCase('state of the house'), 'State of the House');
  assert.equal(K.titleCase('heat to'), 'Heat To');
  assert.equal(K.titleCase('HomePod and TV in the iPhone'), 'HomePod and TV in the iPhone');
  assert.equal(K.titleCase('16 min'), '16 min');
  assert.equal(K.titleCase('see-through'), 'See-Through');
  assert.equal(K.titleCase("noor's bedtime"), "Noor's Bedtime");
  assert.equal(K.greeting(new Date('2026-12-28T18:00:00')), 'Good Evening');
  assert.equal(K.human('heat_cool'), 'Heat Cool');
});
test('every name in the settings file is in title case', () => {
  const bad = [];
  const walk = (x, path) => {
    if (Array.isArray(x)) return x.forEach((v, i) => walk(v, `${path}.${i}`));
    if (!x || typeof x !== 'object') return;
    const sentence = path.startsWith('.attention.') || path.includes('.extras.');   // messages and descriptions stay sentences
    for (const [k, v] of Object.entries(x)) {
      if (typeof v === 'string' && (k === 'name' || k === 'title' || (k === 'text' && !sentence) || /\.states$/.test(path)) && K.titleCase(v) !== v) bad.push(v);
      walk(v, `${path}.${k}`);
    }
  };
  walk(cfg, '');
  assert.deepEqual(bad, []);
});
test('a phone starts with prayer times, favorites, scenes and doors folded; larger screens do not', () => {
  for (const id of ['prayers', 'favorites', 'scenes', 'doors']) {
    assert.equal(K.isShut({}, 'today', id, 'phone'), true, id);
    assert.equal(K.isShut({}, 'today', id, 'tablet'), false, id);
    assert.equal(K.isShut({}, 'today', id, 'wide'), false, id);
  }
  assert.equal(K.isShut({}, 'today', 'climate', 'phone'), false);
});
test('a fold or an unfold is remembered over the default', () => {
  let prefs = {};
  const toggle = (id, shell) => { prefs = { ...prefs, ...K.toggleFold(prefs, 'today', id, shell) }; };
  toggle('doors', 'phone');
  assert.equal(K.isShut(prefs, 'today', 'doors', 'phone'), false, 'opened stays open');
  toggle('doors', 'phone');
  assert.equal(K.isShut(prefs, 'today', 'doors', 'phone'), true);
  toggle('climate', 'wide');
  assert.equal(K.isShut(prefs, 'today', 'climate', 'wide'), true);
  assert.equal(K.isShut({ folded: ['today/climate'] }, 'today', 'climate', 'phone'), true, 'choices saved before 1.5 still count');
});
test('scenes are called Scenes', () => {
  assert.deepEqual(K.favoriteOptions(cfg, policy('admin').writable).at(-1).title, 'Scenes');
});
test('every possible favorite has a short name that fits under a round button', () => {
  const items = K.favoriteOptions(cfg, policy('admin').writable).flatMap((g) => g.items);
  assert.ok(items.length > 20);
  for (const x of items) {
    const words = (x.short || x.name).split(' ');
    assert.ok(words.length <= 2 && words.every((w) => w.length <= 8), `${x.entity}: ${x.short || x.name}`);
  }
  const shorts = items.map((x) => x.short || x.name);
  assert.equal(new Set(shorts).size, shorts.length, 'no two favorites read the same');
});
