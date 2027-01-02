// The free canvas of the Paper dashboard: placing, moving and reading widgets. Run: node --test tests/ui/paper-grid.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../../www/habib/paper/grid.js';
import * as K from '../../www/habib/paper/core.js';

const cfg = JSON.parse(readFileSync(new URL('../../dashboards/paper/dashboard.json', import.meta.url), 'utf8')).views[0].cards[0];
const box = (id, x, y, w, h) => ({ id, x, y, w, h }), any = () => true, bare = (l) => l.map(({ id, x, y, w, h }) => box(id, x, y, w, h)), at = (l, id) => { const b = l.find((x) => x.id === id); return [b.x, b.y, b.w, b.h]; };
const sound = (list, grid = G.WIDE) => list.every((a, i) => a.x >= 0 && a.y >= 0 && a.x + a.w <= grid.cols && a.y + a.h <= grid.rows && list.every((b, j) => i === j || !G.overlaps(a, b)));

test('a saved page: unknown, forbidden, doubled, broken and covered widgets are dropped, the rest stays inside', () => {
  assert.deepEqual(G.readCanvas([['date', 0, 0, 8, 12], ['date', 8, 0, 8, 12], ['ghost', 16, 0, 8, 12], ['scenes', 1, 1, 8, 12], ['doors', 'x', 0, 8, 12], null, 'text'], (id) => id !== 'ghost'), [box('date', 0, 0, 8, 12)]);
  assert.deepEqual(G.readCanvas([box('scenes', 23, 60, 8, 12)], any), [box('scenes', 16, 36, 8, 12)]);
  for (const x of [undefined, null, 'broken', {}]) assert.deepEqual(G.readCanvas(x, any), []);
  assert.deepEqual(G.readCanvas([{ ...box('scenes', 0, 0, 8, 12), r: [8, 12] }, { ...box('doors', 8, 0, 8, 14), r: 'x' }], any).map((b) => b.r), [[8, 12], undefined], 'the size its content was made for is kept');
});
test('a page saved up to 1.6 keeps its places on the finer grid', () => {
  assert.deepEqual(G.doubled([['date', 0, 1, 6, 6], box('scenes', 6, 13, 6, 8)]), [['date', 0, 2, 12, 12], box('scenes', 12, 26, 12, 16)]);
  assert.equal(G.doubled(undefined), undefined);
});
test('no widget gets smaller than it can be read, or larger than the page', () => {
  assert.deepEqual(G.clampBox(box('shopping', 0, 0, 1, 1)), box('shopping', 0, 0, 6, 11));
  assert.deepEqual(G.clampBox(box('shopping', 5, 5, 99, 99)), box('shopping', 0, 0, 24, 48));
  assert.deepEqual(G.clampBox(box('shopping', 9, 70, 1, 1), G.PHONE), box('shopping', 6, 70, 6, 11), 'half a phone, as far down as you like');
  assert.deepEqual([G.sizeOf('item:light.x', G.PHONE).minW, G.sizeOf('climate24', G.PHONE).minW], [3, 8], 'a button to a quarter, a chart to two thirds');
});
test('moving on a page that fills the screen: to a free place, changing places with one other, never on top', () => {
  const l = [box('scenes', 0, 0, 8, 12), box('doors', 8, 0, 8, 14), box('date', 16, 0, 8, 20)];
  assert.deepEqual(G.place(l, 'scenes', { x: 0, y: 24 })[0], box('scenes', 0, 24, 8, 12));
  assert.deepEqual(G.place(l, 'scenes', { x: 1, y: 23 })[0], box('scenes', 1, 23, 8, 12), 'half the steps of before');
  assert.deepEqual(G.place(l, 'scenes', { x: 8, y: 0 }).slice(0, 2), [box('scenes', 8, 0, 8, 12), box('doors', 0, 0, 8, 14)]);
  assert.equal(G.place(l, 'scenes', { x: 12, y: 0 }), null, 'two others are in the way');
  assert.equal(G.place(l, 'scenes', { w: 9 }, true), null, 'resizing never pushes another away');
  assert.deepEqual(G.place(l, 'scenes', { h: 18 }, true)[0], box('scenes', 0, 0, 8, 18));
  assert.deepEqual(l[0], box('scenes', 0, 0, 8, 12), 'the page before is left as it was');
});
test('a page that scrolls: the others make way, and no hole stays', () => {
  const l = [box('date', 0, 0, 12, 10), box('scenes', 0, 10, 12, 6), box('doors', 0, 16, 12, 6), box('family', 0, 22, 12, 14)], go = (id, to, resize = false) => { const n = G.place(l, id, to, resize, G.PHONE); assert.ok(sound(n, G.PHONE)); return n; };
  const taller = go('scenes', { h: 16 }, true); assert.deepEqual([at(taller, 'scenes'), at(taller, 'doors'), at(taller, 'family')], [[0, 10, 12, 16], [0, 26, 12, 6], [0, 32, 12, 14]], 'taller: what is below goes down');
  const half = go('scenes', { w: 6 }, true); assert.deepEqual(at(half, 'doors'), [0, 16, 12, 6], 'half as wide: a wide one stays below');
  const pair = G.place(half, 'doors', { w: 6 }, true, G.PHONE), side = G.place(pair, 'doors', { x: 6, y: 10 }, false, G.PHONE); assert.deepEqual([at(side, 'scenes'), at(side, 'doors'), at(side, 'family')], [[0, 10, 6, 6], [6, 10, 6, 6], [0, 16, 12, 14]], 'two halves stand side by side and the rest moves up');
  const swap = G.place(side, 'scenes', { x: 6, y: 10 }, false, G.PHONE); assert.deepEqual([at(swap, 'scenes'), at(swap, 'doors')], [[6, 10, 6, 6], [0, 10, 6, 6]], 'sideways they change places');
  assert.deepEqual(at(go('date', { y: 2 }), 'date'), [0, 0, 12, 10], 'a small move goes back'); assert.deepEqual(at(go('date', { y: 5 }), 'scenes'), [0, 0, 12, 6], 'past the middle of the next one it goes below');
  assert.deepEqual(at(go('family', { y: 0 }), 'date'), [0, 14, 12, 10], 'and up to the top'); assert.deepEqual(bare(G.place(l, 'doors', { y: 500 }, false, G.PHONE)).at(-1).y, 16, 'thrown far down it is the last one');
});
test('adding: column by column on a full screen, in the first gap or at the end of a page that scrolls', () => {
  let l = [];
  for (const id of ['date', 'prayers', 'scenes', 'doors']) l = G.add(l, id);
  assert.deepEqual(l.map((b) => [b.x, b.y]), [[0, 0], [0, 12], [0, 36], [8, 0]]);
  let n = 0;
  for (; n < 200; n++) { const next = G.add(l, `item:light.test_${n}`); if (!next) break; l = next; assert.ok(sound(l), `after ${n}`); }
  assert.ok(n >= 20, `${n} buttons`); assert.equal(G.add([box('activity', 0, 0, 24, 48)], 'date'), null);
  let p = [];
  for (const id of ['date', 'item:light.a', 'item:light.b', 'scenes']) p = G.add(p, id, G.PHONE);
  assert.deepEqual(p.map((b) => [b.x, b.y, b.w]), [[0, 0, 12], [0, 12, 6], [6, 12, 6], [0, 20, 12]]);
});
test('columns become widgets in the same places, and remember that size', () => {
  const got = G.fromColumns([[{ id: 'date', height: 142 }, { id: 'prayers', height: 305 }, { id: 'doors', height: 153 }], [{ id: 'favorites', height: 575 }], [{ id: 'scenes', height: 163 }, { id: 'floor:upstairs', height: 128 }]], 637, 11);
  assert.ok(sound(got)); assert.ok(got.every((b) => b.r[0] === b.w && b.r[1] === b.h));
  assert.deepEqual(got.map((b) => [b.id, b.x, b.w]), [['date', 0, 8], ['prayers', 0, 8], ['doors', 0, 8], ['favorites', 8, 8], ['scenes', 16, 8], ['floor:upstairs', 16, 8]]);
  const crowded = G.fromColumns([[...Array(9)].map((_, i) => ({ id: `room:r${i}`, height: 150 }))], 637, 11);
  assert.ok(sound(crowded) && crowded.length === 4, 'what cannot fit is left out, not stacked');
  const phone = G.fromCards([{ id: 'date', l: 0, t: 0, w: 402, h: 132 }, { id: 'item:light.a', l: 0, t: 143, w: 195.5, h: 88 }, { id: 'item:light.b', l: 206.5, t: 143, w: 195.5, h: 88 }, { id: 'scenes', l: 0, t: 242, w: 402, h: 52 }], 402, 11, G.PHONE);
  assert.deepEqual(bare(phone), [box('date', 0, 0, 12, 11), box('item:light.a', 0, 11, 6, 8), box('item:light.b', 6, 11, 6, 8), box('scenes', 0, 19, 12, 5)]);
});
test('a separator: only its width changes, a page can have several, and it goes anywhere', () => {
  assert.deepEqual(G.clampBox(box('line:1', 3, 5, 14, 30)), box('line:1', 3, 5, 14, 2)); assert.deepEqual(G.clampBox(box('line:1', 0, 0, 1, 9), G.PHONE), box('line:1', 0, 0, 3, 2));
  let l = G.add([box('date', 0, 0, 8, 12)], 'line:1'); assert.deepEqual(at(l, 'line:1'), [0, 12, 8, 2], 'one column wide'); assert.equal(G.nextLine(l), 'line:2');
  l = G.add(l, G.nextLine(l)); assert.ok(sound(l) && l.length === 3); assert.equal(G.nextLine([{ id: 'line:2' }]), 'line:1'); assert.ok(!G.isLine('line:x') && !G.isLine('lines'));
  assert.deepEqual(at(G.place([box('date', 0, 0, 12, 10), box('line:1', 0, 10, 12, 2), box('doors', 0, 12, 12, 6)], 'line:1', { y: 17 }, false, G.PHONE), 'line:1'), [0, 16, 12, 2], 'on a phone it is dragged past the next widget');
});
test('content grows and shrinks with both sides of its widget, and is right at its reference size', () => {
  assert.equal(G.growth(8, 20, [8, 20]), 1); assert.equal(G.growth(16, 40, [8, 20]), 2);
  const wider = G.growth(12, 20, [8, 20]), taller = G.growth(8, 30, [8, 20]), narrower = G.growth(6, 20, [8, 20]), lower = G.growth(8, 15, [8, 20]);
  assert.ok(wider > 1 && taller > 1 && wider < 1.5 && narrower < 1 && lower < 1, [wider, taller, narrower, lower].join());
  for (let h = 5, was = 0; h < 48; h++) { const g = G.growth(4, h, [4, 12]); assert.ok(g > was); was = g; }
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
  assert.deepEqual(page('favorites').canvas, standard.boards['wide:favorites@1.8.2']);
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
  for (const [who, p, more] of [['admin', admin, { house: 'system', today: 'quiet' }], ['family', family, {}]]) {
    assert.ok(p.fixed && p.arranged, who); assert.deepEqual(p.pills, kiosk.pills, who); assert.deepEqual(p.pages.map((g) => [g.id, g.title, g.icon]), kiosk.pages.map((g) => [g.id, g.title, g.icon]), who);
    p.pages.forEach((g, i) => {
      const own = (list) => list?.filter((b) => b[0] !== more[g.id]);
      if (g.id === 'favorites') { assert.ok(!JSON.stringify(g).includes('"month"') && !g.arranged, 'the page with the calendar is the tablet\'s alone (1.8.2)'); return; }
      assert.deepEqual(own(g.canvas), kiosk.pages[i].canvas, `${who} ${g.id}`); assert.deepEqual(g.layout.wide.map((c) => c.filter((id) => id !== more[g.id])), kiosk.pages[i].layout.wide, `${who} ${g.id}`); assert.deepEqual(g.widths, kiosk.pages[i].widths);
      if (g.canvas) assert.equal(G.readCanvas(g.canvas, any).length, g.canvas.length, `${who} ${g.id}`);
    });
  }
  assert.ok(!kiosk.arranged, "the tablet's own arrangement is never set aside"); assert.ok(guest.fixed && guest.pages.length === 1);
});
test('a widget placed badly in the settings file is refused by name', () => {
  const bad = structuredClone(cfg), page = bad.personas.kiosk.pages.find((g) => g.id === 'house');
  page.canvas = [['shopping', 0, 0, 8, 20], ['family', 0, 10, 8, 14], ['ghost', 16, 0, 8, 12]];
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
test('a page that scrolls takes the shades in turn until two neighbours would match', () => {
  const r = (id, l, t, w, h) => ({ id, l, t, r: l + w, b: t + h });
  assert.deepEqual(G.shadesDown([r('a', 0, 0, 400, 100), r('b', 0, 111, 400, 100), r('c', 0, 222, 400, 100), r('d', 0, 333, 400, 100)], 40), { a: 0, b: 1, c: 2, d: 0 });
  const uneven = [r('a', 0, 0, 195, 300), r('b', 206, 0, 195, 100), r('c', 206, 111, 195, 100), r('d', 0, 311, 195, 100), r('e', 206, 222, 195, 200)], s = G.shadesDown(uneven, 40); assert.ok(s.a !== s.b && s.a !== s.c && s.b !== s.c && s.c !== s.e && s.a !== s.d && s.d !== s.e, JSON.stringify(s));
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

test('the old warnings card on a saved page becomes State of the House: same place, tall enough on a phone', () => {
  const old = [['date', 0, 0, 12, 11], ['attention', 0, 11, 12, 8]];
  assert.deepEqual(G.renamed(old, G.WIDE)[1], { id: 'quiet', x: 0, y: 11, w: 12, h: 8 });
  assert.equal(G.renamed(old, G.PHONE)[1].h, G.sizeOf('quiet', G.PHONE).h);
  assert.deepEqual(G.renamed([...old, ['quiet', 0, 19, 12, 20]], G.PHONE).map((b) => b[0]), ['date', 'quiet']); assert.equal(G.renamed(undefined), undefined);
});
