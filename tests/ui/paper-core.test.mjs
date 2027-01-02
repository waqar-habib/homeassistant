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
test('every Nursery control takes one tap (owner, 1.8.2), also on the tablet; guests have none', () => {
  for (const e of [NURSERY.group, ...NURSERY.lights.map((l) => l.entity), ...NURSERY.extras.map((x) => x.entity)]) {
    const svc = `${e.split('.')[0]}.turn_on`;
    for (const p of ['admin', 'family', 'kiosk']) assert.equal(call(e, svc, {}, p, wake(e)), null, `${p} ${e}`);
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
    for (const cols of Object.values(pages.find((x) => x.id === 'rooms').layout)) assert.ok(cols.flat().includes(K.levelId(NURSERY)), p);
    for (const cols of Object.values(pages[0].layout)) assert.ok(cols.flat().includes('favorites') && !cols.flat().includes('lights'), p);
    assert.ok(favorites.some((e) => NURSERY.lights.some((l) => l.entity === e)), p);
  }
});
test('the dock: Favorites first for everyone, own order kept, new pages at the end', () => {
  for (const p of ['admin', 'family', 'kiosk']) assert.deepEqual(K.orderPages(K.visiblePages(cfg, p), cfg.dock).map((g) => g.id), ['favorites', 'today', 'climate', 'rooms', 'security', 'house', 'outside', 'appliances'], p);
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
test('safety: the lock is held, the garage wants two taps, anything unset is held', () => {
  const p = policy('admin');
  assert.equal(K.safetyFor('lock.living_room_front_door', p), 'hold');
  assert.equal(K.safetyFor('cover.garage_door', p), 'double_tap');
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
test('dimming and coloring a Nursery lamp take one tap too', () => {
  const st = wake('light.nursery_floor_lamp');
  for (const data of [{ brightness_pct: 40 }, ...K.TONES.map((t) => t.data)]) assert.equal(call('light.nursery_floor_lamp', 'light.turn_on', { data }, 'kiosk', st), null);
});
test('the light menu: 2700K, 3500K and red, nothing else', () => {
  assert.deepEqual(K.TONES.map((t) => t.name), ['2700K', '3500K', 'Red']);
  assert.deepEqual(K.TONES.map((t) => t.data), [{ color_temp_kelvin: 2700 }, { color_temp_kelvin: 3500 }, { hs_color: [0, 100] }]);
  const lamp = (attributes, state = 'on') => ({ entity_id: 'light.x', state, attributes: { supported_color_modes: ['color_temp', 'rgbw'], ...attributes } });
  assert.equal(K.toneOf(lamp({ color_mode: 'color_temp', color_temp_kelvin: 2703 })), 'warm');
  assert.equal(K.toneOf(lamp({ color_mode: 'color_temp', color_temp_kelvin: 3496 })), 'neutral');
  assert.equal(K.toneOf(lamp({ color_mode: 'color_temp', color_temp_kelvin: 5000 })), null);
  assert.equal(K.toneOf(lamp({ color_mode: 'rgbw', hs_color: [358, 100] })), 'red');
  assert.equal(K.toneOf(lamp({ color_mode: 'rgbw', hs_color: [30, 100] })), null);
  assert.equal(K.toneOf(lamp({}, 'off')), null);
  assert.equal(K.tonesFor(lamp({})).length, 3);
  assert.equal(K.tonesFor(lamp({ supported_color_modes: ['color_temp'] })).length, 2);
  assert.equal(K.tonesFor(lamp({ supported_color_modes: ['onoff'] })).length, 0);
  assert.equal(K.canDim(lamp({ supported_color_modes: ['onoff'] })), false);
  assert.equal(K.canDim(lamp({})), true);
});
test('the light menu knows every lamp and room by name', () => {
  assert.deepEqual(K.lampName(cfg, 'light.living_room_floor_lamp'), { name: 'Floor Lamp', room: 'Living Room', icon: 'bulb' });
  assert.deepEqual(K.lampName(cfg, 'light.living_room_lights'), { name: 'Living Room', room: 'All Lamps', icon: 'sofa' });
  assert.equal(K.lampName(cfg, 'light.unknown'), null);
});
test('the calendar: weeks start on Sunday, today is marked, every length of month', () => {
  const jan = K.monthGrid(new Date(2027, 0, 2, 1, 0));
  assert.deepEqual([jan.lead, jan.days, jan.today, jan.weeks], [5, 31, 2, 6]);
  const feb = K.monthGrid(new Date(2026, 1, 28)); assert.deepEqual([feb.lead, feb.days, feb.today, feb.weeks], [0, 28, 28, 4]);
  assert.equal(K.monthGrid(new Date(2028, 1, 1)).days, 29);
});
test('the kitchen tablet is dark from 23:00 to 06:00, nobody else is', () => {
  const at = (h) => new Date(2027, 0, 2, h, 30), k = cfg.personas.kiosk;
  assert.deepEqual([22, 23, 0, 5, 6, 12].map((h) => K.isNight(k, at(h))), [false, true, true, true, false, false]);
  assert.equal(K.isNight(cfg.personas.admin, at(1)), false);
  assert.equal(K.isNight({ night: [1, 4] }, at(3)), true); assert.equal(K.isNight({ night: [1, 4] }, at(4)), false);
  const bad = structuredClone(cfg); bad.personas.kiosk.night = [23]; assert.match(K.problemsIn(bad).join(), /night/);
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
  const ids = [...new Set(JSON.stringify(cfg).match(/\b(?:light|lock|cover|climate|person|media_player|camera|todo|weather|binary_sensor|sensor|vacuum|event|select|button|number|water_heater)\.[a-z0-9_]+/g))];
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
    const sentence = path.includes('.extras.');   // messages and descriptions stay sentences
    for (const [k, v] of Object.entries(x)) {
      if (typeof v === 'string' && (k === 'name' || k === 'title' || k === 'say' || (k === 'text' && !sentence) || /\.states$/.test(path)) && K.titleCase(v.replace('{state}%', '9')) !== v.replace('{state}%', '9')) bad.push(v);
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

// ---------- 1.8.0 ----------
const ready = (id, extra = {}) => ({ ...states, [id]: { ...states[id], entity_id: id, state: 'on' }, ...extra });
test('machines: only what the settings file lists, two taps, and a start waits for Remote Start', () => {
  const START = ['select.laundry_washer_operation', 'select.select_option', { data: { option: 'start' } }], sure = (x) => [x[0], x[1], { ...x[2], confirmed: true }], on = ready('binary_sensor.laundry_washer_remote_start');
  assert.equal(call(...sure(START)), 'not_ready');
  assert.equal(call(...START, 'admin', on), 'needs_confirm'); assert.equal(call(...sure(START), 'admin', on), null);
  assert.equal(call(...sure(START), 'guest', on), 'not_allowed');
  for (const option of ['power_on', 'power_off', 'reset']) assert.equal(call(START[0], START[1], { data: { option }, confirmed: true }, 'admin', on), 'not_allowed', option);
  assert.equal(call(START[0], START[1], { data: { option: 'start', extra: 1 }, confirmed: true }, 'admin', on), 'not_allowed');
  assert.equal(call('button.laundry_milos_poop_can_reset', 'button.press', { confirmed: true }), 'not_allowed');
  assert.equal(call('button.kitchen_dishwasher_remote_start_command_cancel', 'button.press'), 'needs_confirm');
  assert.equal(call('vacuum.laundry_milos_poop_can_litter_box', 'vacuum.start', {}, 'admin', ready('vacuum.laundry_milos_poop_can_litter_box')), 'needs_confirm');
});
test('the oven can be switched off and lit, never heated', () => {
  const oven = 'water_heater.kitchen_oven_oven', off = { data: { operation_mode: 'off' } };
  assert.equal(call(oven, 'water_heater.set_operation_mode', off), 'needs_confirm'); assert.equal(call(oven, 'water_heater.set_operation_mode', { ...off, confirmed: true }), null);
  for (const operation_mode of ['Bake', 'Warm', undefined]) assert.equal(call(oven, 'water_heater.set_operation_mode', { data: { operation_mode }, confirmed: true }), 'not_allowed');
  for (const s of ['water_heater.set_temperature', 'water_heater.turn_on']) assert.equal(call(oven, s, { data: { temperature: 400 }, confirmed: true }), 'unknown_service');
  assert.equal(call('select.kitchen_oven_light', 'select.select_option', { data: { option: 'High' } }), null);
});
test('fridge temperatures: whole degrees inside what the fridge allows, and never without the Set button', () => {
  const set = (value, extra) => call('number.kitchen_refrigerator_fridge_temperature', 'number.set_value', { data: { value }, ...extra });
  assert.equal(set(36), 'needs_confirm'); assert.equal(set(36, { confirmed: true }), null);
  for (const v of [32, 44, 36.5, '36', NaN]) assert.notEqual(set(v, { confirmed: true }), null, String(v));
  assert.equal(call('number.laundry_washer_delayed_start', 'number.set_value', { data: { value: 1 }, confirmed: true }), 'not_allowed');
});
test('the Lights page: every room stands once, and a level gives no permission for the Nursery', () => {
  assert.deepEqual(K.levels(cfg), ['level:downstairs', 'level:upstairs', 'level:outside']); assert.ok(cfg.rooms.every((r) => r.level));
  const may = K.levels(cfg).flatMap((id) => K.moduleEntities(id, cfg).write); assert.ok(!may.some((e) => NURSERY.lights.some((l) => l.entity === e)) && !may.includes(NURSERY.group));
  assert.ok(cfg.rooms.filter((r) => !r.nursery).every((r) => may.includes(r.group)));
  assert.ok(!K.moduleEntities('level:downstairs', K.viewConfig(cfg, 'kiosk')).write.some((e) => e.includes('hatch')), 'the tablet still has no Hatch');
});
test('house issues: doors, warnings, cameras and lamps, each device once', () => {
  const fine = { ...states, 'sensor.kitchen_refrigerator_water_filter': { state: '60' }, 'sensor.kitchen_refrigerator_fresh_air_filter': { state: '60' }, 'vacuum.laundry_milos_poop_can_litter_box': { state: 'docked' } }, found = (more) => K.houseIssues(cfg, { ...fine, ...more }).map((x) => `${x.name}: ${x.value}`), s = (id, state) => ({ [id]: { ...states[id], entity_id: id, state } });
  assert.deepEqual(found(), []);
  assert.deepEqual(found(s('cover.garage_door', 'open')), ['Garage: Open']);
  assert.deepEqual(found(s('lock.living_room_front_door', 'jammed')), ['Front Door: Jammed']);
  assert.deepEqual(found({ 'sensor.kitchen_refrigerator_water_filter': { state: '15' }, 'sensor.kitchen_refrigerator_fresh_air_filter': { state: '12' } }), ['Fridge Filters: 12% Left']);
  assert.deepEqual(found({ ...s('climate.upstairs', 'unavailable'), ...s('camera.garage_door_camera', 'unavailable'), ...s('light.study_floor_lamp', 'unavailable') }), ['Upstairs: Offline', 'Garage Camera: Offline', 'Study Floor Lamp: Offline']);
  assert.deepEqual(found(s('sensor.820kiosk_battery', '20')), ['Tablet Battery: 20%']);
});
test('pages arranged with the old warnings card get State of the House in its place, once', () => {
  assert.deepEqual(K.resolveLayout([['date']], [['date', 'attention']], ['date', 'quiet']), [['date', 'quiet']]);
  assert.deepEqual(K.resolveLayout([['date']], [['date', 'attention'], ['quiet']], ['date', 'quiet']), [['date'], ['quiet']]);
  assert.ok(!K.allModules(cfg).includes('attention'));
});
test('names in the dock are short enough for a small phone', () => { for (const p of who) for (const g of cfg.personas[p].pages) assert.ok((g.short || g.title).length <= 9, g.title); });
