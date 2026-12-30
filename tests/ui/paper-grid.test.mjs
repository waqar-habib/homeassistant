// The free canvas of the Paper dashboard: placing, moving and reading widgets. Run: node --test tests/ui/paper-grid.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../../www/habib/paper/grid.js';
import * as K from '../../www/habib/paper/core.js';

const cfg = JSON.parse(readFileSync(new URL('../../dashboards/paper/dashboard.json', import.meta.url), 'utf8')).views[0].cards[0];
const box = (id, x, y, w, h) => ({ id, x, y, w, h }), any = () => true;
const sound = (list) => list.every((a, i) => a.x >= 0 && a.y >= 0 && a.x + a.w <= G.COLS && a.y + a.h <= G.ROWS && list.every((b, j) => i === j || !G.overlaps(a, b)));

test('a saved page: unknown, forbidden, doubled, broken and covered widgets are dropped, the rest stays inside', () => {
  assert.deepEqual(G.readCanvas([['date', 0, 0, 4, 6], ['date', 4, 0, 4, 6], ['ghost', 8, 0, 4, 6], ['scenes', 1, 1, 4, 6], ['doors', 'x', 0, 4, 6], null, 'text'], (id) => id !== 'ghost'), [box('date', 0, 0, 4, 6)]);
  assert.deepEqual(G.readCanvas([box('scenes', 11, 30, 4, 6)], any), [box('scenes', 8, 18, 4, 6)]);
  for (const x of [undefined, null, 'broken', {}]) assert.deepEqual(G.readCanvas(x, any), []);
});
test('no widget gets smaller than it can be read, or larger than the page', () => {
  assert.deepEqual(G.clampBox(box('shopping', 0, 0, 1, 1)), box('shopping', 0, 0, 3, 6));
  assert.deepEqual(G.clampBox(box('shopping', 5, 5, 99, 99)), box('shopping', 0, 0, 12, 24));
});
test('moving: to a free place, changing places with one other, never on top', () => {
  const l = [box('scenes', 0, 0, 4, 6), box('doors', 4, 0, 4, 6), box('date', 8, 0, 4, 10)];
  assert.deepEqual(G.place(l, 'scenes', { x: 0, y: 12 })[0], box('scenes', 0, 12, 4, 6));
  const swapped = G.place(l, 'scenes', { x: 4, y: 0 });
  assert.deepEqual(swapped.slice(0, 2), [box('scenes', 4, 0, 4, 6), box('doors', 0, 0, 4, 6)]);
  assert.equal(G.place(l, 'scenes', { x: 6, y: 0 }), null, 'two others are in the way');
  assert.equal(G.place(l, 'scenes', { w: 6 }, false), null, 'resizing never pushes another away');
  assert.deepEqual(G.place(l, 'scenes', { h: 9 }, false)[0], box('scenes', 0, 0, 4, 9));
  assert.deepEqual(l[0], box('scenes', 0, 0, 4, 6), 'the page before is left as it was');
});
test('adding fills the page column by column, gets smaller when it must, and says when it is full', () => {
  let l = [];
  for (const id of ['date', 'prayers', 'scenes', 'doors']) l = G.add(l, id);
  assert.deepEqual(l.map((b) => [b.x, b.y]), [[0, 0], [0, 6], [0, 18], [4, 0]]);
  let n = 0;
  for (; n < 200; n++) { const next = G.add(l, `item:light.test_${n}`); if (!next) break; l = next; assert.ok(sound(l), `after ${n}`); }
  assert.equal(n, 20, 'every free spot was used: 4 and 4 under the scenes column, 6 and 6 in the last one');
  assert.equal(G.add([box('activity', 0, 0, 12, 24)], 'date'), null);
});
test('columns become widgets in the same places', () => {
  const got = G.fromColumns([[{ id: 'date', height: 142 }, { id: 'prayers', height: 305 }, { id: 'doors', height: 153 }], [{ id: 'favorites', height: 575 }], [{ id: 'scenes', height: 163 }, { id: 'floor:upstairs', height: 128 }]], 637, 11);
  assert.ok(sound(got));
  assert.deepEqual(got.map((b) => [b.id, b.x, b.w]), [['date', 0, 4], ['prayers', 0, 4], ['doors', 0, 4], ['favorites', 4, 4], ['scenes', 8, 4], ['floor:upstairs', 8, 4]]);
  const crowded = G.fromColumns([[...Array(9)].map((_, i) => ({ id: `room:r${i}`, height: 150 }))], 637, 11);
  assert.ok(sound(crowded) && crowded.length === 4, 'what cannot fit is left out, not stacked');
});
test('each floor and each camera is a widget of its own', () => {
  assert.deepEqual(G.splitGroups([['scenes', 'climate'], ['cameras']], cfg), [['scenes', 'floor:upstairs', 'floor:downstairs'], ['cam:front_door', 'cam:garage']]);
  const p = K.policyFor(cfg, 'kiosk');
  for (const t of cfg.climate) { const e = K.moduleEntities(G.floorId(t), cfg); assert.deepEqual(e.write, [t.entity]); assert.ok(p.writable.has(t.entity)); }
  assert.deepEqual(K.moduleEntities('floor:attic', cfg).write, []);
});
test('a single button gives nobody a new permission', () => {
  assert.deepEqual(K.moduleEntities('item:lock.living_room_front_door', cfg), { write: [], read: [] });
  assert.ok(!cfg.personas.guest.only.some((id) => id.startsWith('floor:') || id.startsWith('item:')));
});
const standard = JSON.parse(readFileSync(new URL('../../docs/design/paper/tablet-standard.json', import.meta.url), 'utf8'));
test('the standard: the settings file holds what the owner arranged on the tablet', () => {
  const page = (id) => cfg.personas.kiosk.pages.find((g) => g.id === id);
  assert.deepEqual(page('favorites').canvas, standard.canvas['wide:favorites']);
  assert.deepEqual(page('today').layout.wide, standard.layouts['wide:today']); assert.deepEqual(page('climate').layout.wide, standard.layouts['wide:climate']);
  assert.deepEqual(cfg.personas.kiosk.favorites, standard.favorites);
});
test('the standard is the same for everyone in the house: pages, places, pills', () => {
  const { kiosk, admin, family, guest } = cfg.personas;
  assert.deepEqual(kiosk.pages.slice(0, 2).map((g) => g.id), ['today', 'favorites']);
  assert.deepEqual(kiosk.pages.filter((g) => !g.canvas).map((g) => g.id), ['today', 'climate'], 'Home and Climate are columns');
  for (const g of kiosk.pages.filter((x) => x.canvas)) {
    const got = G.readCanvas(g.canvas, any);
    assert.equal(got.length, g.canvas.length, g.id); assert.ok(sound(got), g.id);
    assert.deepEqual(got.map((b) => b.id).sort(), G.splitGroups(g.layout.wide, cfg).flat().sort(), `${g.id} shows the same cards when a low window scrolls`);
  }
  for (const [who, p, more] of [['admin', admin, { house: 'system', today: 'attention' }], ['family', family, {}]]) {
    assert.ok(p.fixed && p.arranged, who); assert.deepEqual(p.pills, kiosk.pills, who); assert.deepEqual(p.pages.map((g) => [g.id, g.title, g.icon]), kiosk.pages.map((g) => [g.id, g.title, g.icon]), who);
    p.pages.forEach((g, i) => {
      const own = (list) => list?.filter((b) => b[0] !== more[g.id]);
      assert.deepEqual(own(g.canvas), kiosk.pages[i].canvas, `${who} ${g.id}`); assert.deepEqual(g.layout.wide.map((c) => c.filter((id) => id !== more[g.id])), kiosk.pages[i].layout.wide, `${who} ${g.id}`); assert.deepEqual(g.widths, kiosk.pages[i].widths);
      if (g.canvas) assert.equal(G.readCanvas(g.canvas, any).length, g.canvas.length, `${who} ${g.id}`);
    });
  }
  assert.ok(!kiosk.arranged, "the tablet's own arrangement is never set aside"); assert.ok(guest.fixed && guest.pages.length === 1);
});
test('a widget placed badly in the settings file is refused by name', () => {
  const bad = structuredClone(cfg), page = bad.personas.kiosk.pages.find((g) => g.id === 'house');
  page.canvas = [['shopping', 0, 0, 4, 10], ['family', 0, 5, 4, 7], ['ghost', 8, 0, 4, 6]];
  assert.deepEqual(K.problemsIn(bad), ['kiosk, house: "family" does not fit where it is placed', 'kiosk, house: there is no card "ghost"']);
});
// ---------- shades (1.5.4) ----------
const px = (list) => list.map((b) => ({ id: b.id, l: b.x * 88, t: b.y * 27, r: (b.x + b.w) * 88 - 11, b: (b.y + b.h) * 27 - 11 }));
const clash = (list) => { const s = G.shades(px(list), 40); return list.flatMap((a, i) => list.slice(i + 1).filter((b) => { const x = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), y = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); return ((x > 0 && y === 0) || (y > 0 && x === 0)) && s[a.id] === s[b.id]; }).map((b) => `${a.id}/${b.id}`)); };
test('Home has the shades the owner chose: light, medium, light; dark; light, medium, light', () => {
  const home = [box('date', 0, 0, 4, 6), box('prayers', 0, 6, 4, 12), box('doors', 0, 18, 4, 6), box('favorites', 4, 0, 4, 14), box('scenes', 8, 0, 4, 7), box('floor:upstairs', 8, 7, 4, 5), box('floor:downstairs', 8, 12, 4, 5)];
  assert.deepEqual(G.shades(px(home), 40), { date: 0, prayers: 1, doors: 0, favorites: 2, scenes: 0, 'floor:upstairs': 1, 'floor:downstairs': 0 });
  assert.deepEqual(G.shades(px([...home].reverse()), 40), G.shades(px(home), 40), 'the order in the list does not matter');
  assert.deepEqual(G.shades([], 40), {});
});
test('no two widgets that touch share a shade on any standard page of the tablet', () => {
  for (const g of cfg.personas.kiosk.pages.filter((x) => x.canvas?.length)) assert.deepEqual(clash(G.readCanvas(g.canvas, any).filter((b) => !b.id.startsWith('cam:'))), [], g.id);
});
test('where three shades cannot do it, only the shortest shared edge keeps one shade, and a full page stays quick', () => {
  const four = [box('a', 0, 0, 12, 6), box('b', 0, 6, 6, 12), box('c', 6, 6, 6, 12), box('d', 0, 18, 12, 6)], wheel = [box('n', 0, 0, 9, 4), box('e', 9, 0, 3, 20), box('s', 3, 20, 9, 4), box('w', 0, 4, 3, 20), box('m', 3, 4, 6, 16)];
  assert.deepEqual(clash(four), []); assert.deepEqual(clash(wheel), []);
  const tight = [box('top', 0, 0, 12, 4), box('left', 0, 4, 4, 20), box('mid', 4, 4, 4, 4), box('right', 8, 4, 4, 20), box('low', 4, 8, 4, 16)];
  assert.ok(clash(tight).length <= 1);
  const full = Array.from({ length: 48 }, (_, i) => box(`i${i}`, (i % 6) * 2, Math.floor(i / 6) * 3, 2, 3)), t = performance.now();
  assert.deepEqual(clash(full), []); assert.ok(performance.now() - t < 500);
});
test('one column takes the shades in turn, also with two buttons in a row', () => {
  assert.deepEqual(G.inTurn(['a', 'b', 'c', 'd']), { a: 0, b: 1, c: 2, d: 0 });
});
test('another screen shows the standard in proportion; the tablet itself stays at 1, also when a pixel is rounded away', () => {
  assert.deepEqual([[1138, 711], [1137, 710], [1139, 712], [1024, 768], [1138, 600], [1280, 720], [1440, 789], [1440, 900], [1920, 1080], [3840, 2160]].map(([w, h]) => G.screenScale(w, h)), [1, 1, 1, .9, .85, 1, 1.1, 1.25, 1.5, 1.6]);
});
test('text sizes run from large to the smallest that can be read', () => {
  assert.deepEqual(G.scales(1, 1.1), [1.1, 1.05, 1, .95, .9, .85]);
  assert.equal(G.scales(1.6, 1).at(-1), .85);
});
