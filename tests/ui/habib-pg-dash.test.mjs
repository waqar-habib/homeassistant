// Setup wrapper for PG Dash. Run: node --test tests/ui/habib-pg-dash.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {deviceKind, seed} from '../../www/habib/habib-pg-dash.1.js';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';
const base = {skin: 'flat', accent: 'blue'};
const displays = [{kind: 'iphone', users: ['A'], profile: {id: 'phone-a', name: 'A phone', updatedAt: 100}}];

const storage = (start = {}) => {
  const m = new Map(Object.entries(start));
  return {getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v))};
};
const account = () => {                                         // one HA user's frontend data
  const a = {value: null, writes: 0};
  a.connection = {sendMessagePromise: async q => {
    if (q.type === 'frontend/get_user_data') return {value: structuredClone(a.value)};
    assert.equal(q.type, 'frontend/set_user_data');
    a.value = structuredClone(q.value); a.writes += 1;
    return null;
  }};
  return a;
};
const run = (a, local, user = 'A') => seed({hass: {user: {name: user}, connection: a.connection}, displays, base, local, ua: IPHONE, touch: 5});

test('a new device gets its ready-made profile', async () => {
  const a = account(), local = storage();
  assert.equal(await run(a, local), 'phone-a');
  assert.equal(a.value.displays['phone-a'].skin, 'flat');
  assert.equal(a.value.displays['phone-a'].name, 'A phone');
  assert.equal(local.getItem('pg-dash:display-id'), 'phone-a');
});

test('a setting changed on the device survives a reload', async () => {
  const a = account(), local = storage();
  await run(a, local);
  Object.assign(a.value.displays['phone-a'], {accent: 'mint', updatedAt: 200});
  await run(a, local);
  assert.equal(a.value.displays['phone-a'].accent, 'mint');
});

test('the same phone at a new address reuses its profile', async () => {
  const a = account();
  await run(a, storage());
  const before = structuredClone(a.value), local = storage();
  assert.equal(await run(a, local), 'phone-a');
  assert.deepEqual(a.value, before);
  assert.equal(local.getItem('pg-dash:display-id'), 'phone-a');
});

test('an unknown user is left to the PG Dash setup', async () => {
  const a = account();
  assert.equal(await run(a, storage(), 'Z'), null);
  assert.equal(a.writes, 0);
});

test('a browser set up by hand is left alone', async () => {
  const a = account(), local = storage({'pg-dash:display-id': 'other'});
  assert.equal(await run(a, local), null);
  assert.equal(a.writes, 0);
  assert.equal(local.getItem('pg-dash:display-id'), 'other');
});

test('an iPad posing as a Mac is not treated as the Mac', () => {
  assert.equal(deviceKind(MAC, 5), null);
  assert.equal(deviceKind(MAC, 0), 'mac');
});
