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
    assert.equal(call(e, svc, { confirmed: true }, 'kiosk', wake(e)), 'not_allowed', e);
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
    const flat = cols.flat();
    assert.deepEqual(flat.filter((id) => !K.allowedModules(cfg, p).includes(id)), [], `${p} ${page.id} ${size}`);
    assert.equal(new Set(flat).size, flat.length);
  }
});
test('saved layouts: gone, forbidden and doubled modules are dropped', () => {
  assert.deepEqual(K.resolveLayout([['day']], [['day', 'ghost', 'day'], ['lights']], ['day', 'lights']), [['day'], ['lights']]);
  assert.deepEqual(K.resolveLayout([['day']], 'broken', ['day']), [['day']]);
});
test('moving cards', () => {
  const l = [['a', 'b'], ['c']];
  assert.deepEqual(K.stepModule(l, 'a', 'down'), [['b', 'a'], ['c']]);
  assert.deepEqual(K.stepModule(l, 'b', 'right'), [['a'], ['c', 'b']]);
  assert.deepEqual(K.placeModule(l, 'new', 1, 0), [['a', 'b'], ['new', 'c']]);
  assert.deepEqual(K.fitColumns([['a'], ['b'], ['c'], ['d']], 2), [['a', 'd'], ['b', 'c']]);
});
test('shells: phone, tablet, desk', () => {
  assert.equal(K.shellFor(390, 'admin', true), 'dock');
  assert.equal(K.shellFor(1280, 'kiosk', false), 'rail');
  assert.equal(K.shellFor(1180, 'admin', true), 'rail');
  assert.equal(K.shellFor(1440, 'admin', false), 'side');
});
test('week and day numbers', () => {
  assert.deepEqual(K.dayInfo(new Date(2026, 11, 28)), { week: 53, day: 362 });
  assert.deepEqual(K.dayInfo(new Date(2027, 0, 1)), { week: 53, day: 1 });
  assert.deepEqual(K.dayInfo(new Date(2026, 0, 1)), { week: 1, day: 1 });
});
test('prayer timeline: order, next, yesterday\'s sensors after midnight, and tomorrow after Isha', () => {
  const at = (d, h, m) => new Date(2026, 11, d, h, m).toISOString(), st = { n: { state: 'Fajr', attributes: { starts_at: at(28, 6, 16) } } };
  [['f', 6, 16], ['d', 12, 32], ['i', 18, 49]].forEach(([e, h, m]) => (st[e] = { state: at(27, h, m) }));
  const p = [{ entity: 'i', name: 'Isha' }, { entity: 'f', name: 'Fajr' }, { entity: 'd', name: 'Dhuhr' }];
  const night = K.timeline(p, st, 'n', new Date(2026, 11, 28, 0, 18));
  assert.deepEqual(night.map((x) => [x.name, x.past, !!x.next]), [['Fajr', false, true], ['Dhuhr', false, false], ['Isha', false, false]]);
  const late = K.timeline(p, st, 'n', new Date(2026, 11, 27, 22, 0));
  assert.ok(late.at(-1).tomorrow && late.at(-1).next && late.length === 4);
  assert.equal(K.timeline(p, {}, 'n', new Date()).length, 0);
});
test('house line tells the truth', () => {
  const v = K.viewConfig(cfg, 'admin');
  assert.equal(K.houseLine(v, states).startsWith('Everyone is home. Doors are secure and'), true);
  const open = { ...states, 'binary_sensor.garage_door_door_open': { state: 'on', attributes: {} } };
  assert.match(K.houseLine(v, open), /Garage is open\./);
  const blind = { ...states, 'lock.living_room_front_door': { entity_id: 'lock.living_room_front_door', state: 'unavailable', attributes: {} }, 'person.maham_habib': { state: 'unknown' } };
  assert.ok(!/secure|home/.test(K.houseLine(v, blind)));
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
test('public files hold no names or entity IDs, and versions agree', () => {
  const dir = 'www/habib/paper/', own = readdirSync(new URL(dir, root)).filter((f) => f.endsWith('.js') && !f.startsWith('lit-'));
  const ids = [...new Set(JSON.stringify(cfg).match(/\b(?:light|lock|cover|climate|person|media_player|camera|todo|weather|binary_sensor)\.[a-z0-9_]+/g))];
  for (const f of own) { const t = read(dir + f); assert.ok(!/waqar|maham|noor|purmela/i.test(t), f); assert.deepEqual(ids.filter((i) => t.includes(i)), [], f); }
  const v = [...read(`${dir}habib-paper.js`).matchAll(/\?v=([\d.]+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(v)], [K.VERSION]);
});
