// The free canvas: a page of 12 columns and 24 rows that always fills the screen. Placement rules only, without DOM or Lit (tests/ui/paper-grid.test.mjs).
// A widget is {id, x, y, w, h}. In dashboard.json it is written short: ["scenes", 0, 0, 4, 6].

export const COLS = 12, ROWS = 24;

// ---------- sizes: [width, height, smallest width, smallest height] ----------
const SIZE = {
  date: [4, 6, 3, 4], prayers: [4, 12, 3, 4], favorites: [4, 12, 3, 5], attention: [4, 6, 3, 4], scenes: [4, 6, 3, 3], lights: [4, 14, 3, 7], doors: [4, 7, 3, 3], media: [4, 11, 3, 6],
  shopping: [4, 10, 3, 6], appliances: [4, 13, 3, 7], weather: [4, 11, 3, 6], family: [4, 7, 3, 4], tonight: [4, 7, 3, 4], comfort: [4, 14, 4, 9], climate24: [8, 12, 4, 8], garage: [4, 9, 3, 6],
  quiet: [4, 8, 3, 4], activity: [4, 14, 3, 6], energy_day: [8, 13, 5, 9], energy_week: [8, 11, 5, 8], energy_now: [4, 14, 3, 7], litter: [4, 9, 3, 6], nursery: [4, 13, 3, 7], system: [4, 13, 3, 6],
  cam: [4, 9, 2, 5], room: [4, 10, 3, 6], floor: [4, 6, 3, 5], item: [2, 4, 2, 3],
};
export const sizeOf = (id) => { const [w, h, minW, minH] = SIZE[id.split(':')[0]] || [4, 8, 3, 4]; return { w, h, minW, minH }; };

/** These draw several cards at once. On a canvas each floor and each camera stands alone. */
export const GROUPS = ['climate', 'zones', 'cameras'];
export const floorId = (t) => `floor:${t.entity.slice(t.entity.indexOf('.') + 1)}`;
export const splitGroups = (cols, c) => cols.map((col) => col.flatMap((id) => (id === 'climate' || id === 'zones' ? c.climate.map(floorId) : id === 'cameras' ? c.cameras.map((x) => `cam:${x.id}`) : id)));

// ---------- placing ----------
const within = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** The same widget, no smaller than it may be and inside the page. */
export function clampBox(b) {
  const s = sizeOf(b.id), w = within(Math.round(b.w), s.minW, COLS), h = within(Math.round(b.h), s.minH, ROWS);
  return { id: b.id, x: within(Math.round(b.x), 0, COLS - w), y: within(Math.round(b.y), 0, ROWS - h), w, h };
}
/** A saved page as it may be drawn: only known widgets, each once, inside the page and never on top of another. */
export function readCanvas(list, may) {
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    const b = Array.isArray(raw) ? { id: raw[0], x: raw[1], y: raw[2], w: raw[3], h: raw[4] } : raw;
    if (typeof b?.id !== 'string' || ![b.x, b.y, b.w, b.h].every(Number.isFinite) || !may(b.id) || out.some((o) => o.id === b.id)) continue;
    const box = clampBox(b);
    if (!out.some((o) => overlaps(o, box))) out.push(box);
  }
  return out;
}
/** The page after a widget was dropped at `to`, or null when there is no room. Dropped on one other widget, the two change places. */
export function place(list, id, to, swap = true) {
  const from = list.find((b) => b.id === id), box = clampBox({ ...from, ...to, id }), rest = list.filter((b) => b.id !== id), hit = rest.filter((b) => overlaps(b, box));
  const put = (moved) => list.map((b) => (b.id === id ? box : b.id === moved?.id ? moved : b));
  if (!hit.length) return put();
  if (!swap || hit.length > 1) return null;
  const other = clampBox({ ...hit[0], x: from.x, y: from.y });
  return overlaps(other, box) || rest.some((b) => b.id !== other.id && overlaps(b, other)) ? null : put(other);
}
/** Adds a widget where it fits first, reading the page column by column. It gets smaller before it is refused (null). */
export function add(list, id) {
  const s = sizeOf(id), sizes = [[s.w, s.h], [s.w, Math.ceil((s.h + s.minH) / 2)], [s.w, s.minH], [s.minW, s.minH]];
  for (const [w, h] of sizes) {
    const late = (x) => (x % w ? 2 : 0) + (x % 4 ? 1 : 0), xs = [...Array(COLS - w + 1).keys()].sort((a, b) => late(a) - late(b) || a - b);   // where columns line up first
    for (const x of xs) for (let y = 0; y <= ROWS - h; y++) { const box = { id, x, y, w, h }; if (!list.some((b) => overlaps(b, box))) return [...list, box]; }
  }
  return null;
}
/** Columns as they stand on the screen, turned into widgets in the same places. `cols`: per column [{id, height}] in pixels. */
export function fromColumns(cols, height, gap) {
  const unit = (height + gap) / ROWS, n = Math.max(1, cols.length), out = [];
  cols.forEach((col, i) => {
    const x = Math.round((i * COLS) / n), w = Math.round(((i + 1) * COLS) / n) - x, want = col.map((c) => (c.height + gap) / unit), min = col.map((c) => sizeOf(c.id).minH), rows = want.map((v, k) => Math.max(min[k], Math.ceil(v - .1)));
    for (let over = rows.reduce((a, b) => a + b, 0) - ROWS; over > 0; over--) {
      const k = rows.reduce((best, r, j) => (r > min[j] && (best < 0 || r - want[j] > rows[best] - want[best]) ? j : best), -1);
      if (k < 0) break;
      rows[k]--;
    }
    let y = 0;
    col.forEach((c, k) => { if (y + rows[k] <= ROWS) out.push({ id: c.id, x, y, w, h: rows[k] }); y += rows[k]; });
  });
  return out;
}

// ---------- shades ----------
/** Light, medium or dark (0, 1, 2) for every widget, so that neighbours differ. The place decides, not the widget: read column by column, each takes the first shade its neighbours leave.
    `boxes`: [{id, l, t, r, b}] in pixels, `near`: the widest gap that still makes two widgets neighbours. Where three shades cannot do it, the shortest shared edge keeps one shade. */
export function shades(boxes, near) {
  const list = [...boxes].sort((a, b) => a.l - b.l || a.t - b.t), n = list.length, pick = [];
  const edge = (a, b) => { const x = Math.min(a.r, b.r) - Math.max(a.l, b.l), y = Math.min(a.b, b.b) - Math.max(a.t, b.t); return x > 4 && y >= -near ? x : y > 4 && x >= -near ? y : 0; };
  const shared = list.map((a, i) => list.slice(0, i).map((b) => edge(a, b)));
  let best = [], cost = Infinity, steps = 0;
  const go = (i, sum) => {
    if (sum >= cost || steps++ > 60000) return;                    // the limit keeps an odd page quick; a first answer is there after n steps
    if (i === n) { best = pick.slice(0, n); cost = sum; return; }
    for (let s = 0; s < 3 && cost > 0; s++) { pick[i] = s; go(i + 1, shared[i].reduce((c, e, j) => (pick[j] === s ? c + e : c), sum)); }
  };
  go(0, 0);
  return Object.fromEntries(list.map((b, i) => [b.id, best[i]]));
}

/** One column, as on a phone: light, medium, dark in turn, so all three show. It also holds where two buttons share a row. */
export const inTurn = (ids) => Object.fromEntries(ids.map((id, i) => [id, i % 3]));

// ---------- other screens ----------
/** The standard was drawn on 1138 x 711. Another screen shows the same page larger or a little smaller, in steps of 5%. The tenth of a step keeps a rounded pixel from changing the size. */
export const STANDARD = [1138, 711], LOWEST = 600;
export const screenScale = (width, height) => Math.max(SMALLEST, Math.min(1.6, Math.floor(Math.min(width / STANDARD[0], height / STANDARD[1]) * 20 + .1) / 20));

// ---------- text that fits ----------
/** Nothing is drawn smaller than this. Below it a widget turns compact, or offers the rest with Show All. */
export const SMALLEST = .85;
/** Text sizes to try in a box, largest first. A single button may grow more than a card full of text. */
export function scales(size, most) {
  const out = [];
  for (let k = size * most; k > SMALLEST + .001; k -= .05) out.push(Math.round(k * 100) / 100);
  return [...out, SMALLEST];
}
