// What the pictures and words of the machines say, against the real dashboard config. Run: node --test tests/ui/paper-machines.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as M from '../../www/habib/paper/machines.js';

const read = (p) => JSON.parse(readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8'));
const cfg = read('dashboards/paper/dashboard.json').views[0].cards[0], states = Object.fromEntries(read('tests/ui/paper/states.json').map((s) => [s.entity_id, s]));
const NOW = Date.parse('2026-12-30T20:00:00'), at = (min) => new Date(NOW + min * 6e4).toISOString();
const see = (id, more = {}) => { const a = cfg.appliances.find((x) => x.id === id), st = { ...states }; for (const [k, v] of Object.entries(more)) st[k] = { entity_id: k, attributes: states[k]?.attributes || {}, ...(typeof v === 'object' ? v : { state: v }) }; return { a, st, m: M.machine(a, st, NOW) }; };

test('a washer shows its step, the time left and how far it is', () => {
  const { a, st, m } = see('washer', { 'sensor.laundry_washer_current_status': 'rinsing', 'sensor.laundry_washer_remaining_time': at(15), 'sensor.laundry_washer_total_time': '60' });
  assert.deepEqual([m.phase, m.title, Math.round(m.minutes), m.pct, M.short(m)], ['active', 'Rinsing', 15, .75, '15 min']); assert.equal(+m.end, NOW + 9e5);
  assert.deepEqual(M.controls(a, m, st).map((c) => c.name), ['Stop']);
});
test('without a total the washer runs without a made-up progress', () => { const { m } = see('washer', { 'sensor.laundry_washer_current_status': 'running', 'sensor.laundry_washer_remaining_time': 'unknown', 'sensor.laundry_washer_total_time': 'unknown' }); assert.deepEqual([m.phase, m.pct, m.minutes], ['active', null, null]); });
test('Start is offered but off until Remote Start is on', () => {
  const off = see('washer', { 'sensor.laundry_washer_current_status': 'power_off' }), on = see('washer', { 'sensor.laundry_washer_current_status': 'power_off', 'binary_sensor.laundry_washer_remote_start': 'on' });
  assert.deepEqual(M.controls(off.a, off.m, off.st).map((c) => [c.name, c.off]), [['Start', true]]); assert.deepEqual(M.controls(on.a, on.m, on.st).map((c) => [c.name, c.off]), [['Start', false]]);
});
test('the dishwasher: stages while it runs, clean until it is unloaded, resume when paused', () => {
  const MODE = 'sensor.kitchen_dishwasher_operating_mode', STEP = 'sensor.kitchen_dishwasher_cycle_state', run = see('dishwasher', { [MODE]: 'Cycle Active', [STEP]: 'Rinsing', 'sensor.kitchen_dishwasher_time_remaining': '0.5' });
  assert.deepEqual(run.m.steps, [{ name: 'Wash', now: false, past: true }, { name: 'Rinse', now: true, past: false }, { name: 'Dry', now: false, past: false }]); assert.equal(run.m.title, 'Rinsing');
  const clean = see('dishwasher', { [MODE]: 'Off', 'binary_sensor.kitchen_dishwasher_is_clean': 'on' }); assert.deepEqual([clean.m.clean, clean.m.title], [true, 'Clean']);
  const held = see('dishwasher', { [MODE]: 'Paused', [STEP]: 'Pause' }); assert.equal(held.m.phase, 'paused'); assert.deepEqual(M.controls(held.a, held.m, held.st).map((c) => c.name), ['Resume', 'Cancel']);
});
test('the oven: cold, still hot, and heating', () => {
  const TEMP = 'sensor.kitchen_oven_raw_temperature', STATE = 'sensor.kitchen_oven_current_state';
  assert.deepEqual([see('oven', { [TEMP]: '100' }).m.temp, see('oven', { [TEMP]: '100' }).m.title], [null, 'Off'], '100 is the lowest it ever reports, so it is not shown');
  const hot = see('oven', { [TEMP]: '240' }).m; assert.deepEqual([hot.title, M.short(hot)], ['Still Hot', '240°']);
  const bake = see('oven', { [TEMP]: '250', [STATE]: 'Bake', 'water_heater.kitchen_oven_oven': { state: 'Bake', attributes: { temperature: 400 } } }); assert.deepEqual([bake.m.phase, bake.m.target, bake.m.pct], ['active', 400, .5]); assert.deepEqual(M.controls(bake.a, bake.m, bake.st).map((c) => c.name), ['Turn Off']);
});
test('fridge, microwave and litter box', () => {
  assert.equal(M.short(see('fridge').m), '35° / 0°'); assert.equal(see('fridge', { 'binary_sensor.kitchen_refrigerator_door': 'on' }).m.title, 'Door Open');
  const mw = see('microwave', { 'sensor.kitchen_microwave_state_status': 'On', 'sensor.kitchen_microwave_cook_timer': '2', 'sensor.kitchen_microwave_state_cook_mode': 'Popcorn' }).m; assert.deepEqual([mw.title, mw.minutes, mw.mode], ['Cooking', 2, 'Popcorn']);
  const box = see('litter', { 'vacuum.laundry_milos_poop_can_litter_box': 'docked' }); assert.deepEqual([box.m.title, M.short(box.m)], ['Ready', '19% Full']); assert.deepEqual(M.gauges(box.a, box.st).map((g) => [g.name, g.bad]), [['Drawer', false], ['Litter', false]]);
});
test("the litter box counts today's visits, not every cleaning since it was bought (1.8.1)", () => { const { a } = see('litter'); assert.deepEqual(a.facts.map((f) => [f.entity, f.name]), [['sensor.laundry_milos_poop_can_pet_weight', 'Weight'], ['sensor.milo_visits_today', 'Visits Today']]); });
test('a machine that does not answer says so and offers nothing', () => { for (const a of cfg.appliances) { const m = M.machine(a, {}, NOW); assert.equal(m.phase, 'offline', a.id); assert.deepEqual(M.controls(a, m, {}), []); assert.equal(M.short(m), 'Offline'); } });
