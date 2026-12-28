// What Paper makes of recorded data. Run: node --test tests/ui/paper-data.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../../www/habib/paper/data.js';

const at = (d, h, m = 0) => +new Date(2026, 11, d, h, m), row = (s, t, a) => ({ s, lu: t / 1000, ...(a ? { a } : {}) });
test('points: clamped to the window, gaps for an offline sensor, carried to the end', () => {
  const p = D.points([row('70', 5e3), row('unavailable', 20e3), row('72', 30e3)], (r) => Number(r.s), 10e3, 40e3);
  assert.deepEqual(p, [[10e3, 70], [20e3, null], [30e3, 72], [40e3, 72]]);
  assert.equal(D.valueAt(p, 15e3), 70); assert.equal(D.valueAt(p, 25e3), null); assert.equal(D.valueAt(p, 5e3), null);
  assert.deepEqual(D.extent(p), [70, 72]); assert.equal(D.extent([]), null);
});
test('climate: a band, one target in heat mode, no outside sensor yet', () => {
  const g = D.parseClimate({ z: [row('heat_cool', 1e3, { current_temperature: 70, target_temp_low: 67, target_temp_high: 78 }), row('heat', 2e3, { current_temperature: 71, temperature: 69, target_temp_low: null })] }, ['z', 'gone'], null, 0, 3e3);
  assert.deepEqual(g.zones.z.low, [[1e3, 67], [2e3, 69], [3e3, 69]]);
  assert.deepEqual(g.zones.z.high, [[1e3, 78], [2e3, null]]);
  assert.deepEqual(g.zones.gone.temp, []); assert.deepEqual(g.outdoor, []);
});
test('energy: hours and days add up, the running hour comes from the meter, a midnight reset is not negative use', () => {
  const src = [{ today: 'a' }, { today: 'b' }], now = at(28, 14, 30);
  const days = D.parseEnergy({ a: [{ start: at(27, 5), change: .5 }, { start: at(28, 0), change: -1 }, { start: at(28, 9), change: .4 }, { start: at(20, 9), change: 9 }] }, src, [.65, null], now);
  assert.equal(days.length, 7); assert.equal(days[5].total[0], .5); assert.ok(Math.abs(days[6].total[0] - .65) < 1e-9);
  assert.ok(Math.abs(days[6].hours[14][0] - .25) < 1e-9); assert.equal(days[6].hours[0][0], 0); assert.equal(days[6].total[1], 0);
});
test('energy units', () => {
  assert.equal(D.toKwh({ state: '739.0', attributes: { unit_of_measurement: 'Wh' } }), .739);
  assert.equal(D.toKwh({ state: '1.2', attributes: { unit_of_measurement: 'kWh' } }), 1.2);
  assert.equal(D.toKwh({ state: 'unavailable', attributes: {} }), null); assert.equal(D.toKwh(undefined), null);
});
test('activity: a restart is not news, newest first', () => {
  const iso = (t) => new Date(t).toISOString(), specs = [{ entity: 'event.bell', text: 'Rang', icon: 'bell' }, { entity: 'lock.d', icon: 'lock', states: { locked: 'Locked', unlocked: 'Unlocked' } }];
  const got = { 'event.bell': [row(iso(at(26, 8)), at(28, 1)), row(iso(at(28, 9)), at(28, 9)), row('unavailable', at(28, 10)), row(iso(at(28, 9)), at(28, 10, 1))], 'lock.d': [row('locked', at(28, 1)), row('unlocked', at(28, 8)), row('unavailable', at(28, 9)), row('unlocked', at(28, 9, 1)), row('locking', at(28, 11)), row('locked', at(28, 11, 1))] };
  assert.deepEqual(D.parseActivity(got, specs, at(27, 14)).map((e) => [e.text, new Date(e.at).getHours()]), [['Locked', 11], ['Rang', 9], ['Unlocked', 8]]);
});
