// The free canvas: placement rules only, without DOM or Lit (tests/ui/paper-grid.test.mjs).
// A widget is {id, x, y, w, h}. In dashboard.json it is written short: ["scenes", 0, 0, 8, 12].
// `r` on a saved widget is the size it had when its page was first arranged: there its content is drawn at 100%.

/** WIDE always fills the screen. The other two scroll: rows are 13 pixels apart, and widgets close up towards the top. */
export const WIDE = { cols: 24, rows: 48 }, TALL = { cols: 24, rows: Infinity }, PHONE = { cols: 12, rows: Infinity };
export const STEP = 13;

// ---------- sizes on a wide page: [width, height, smallest width, smallest height] ----------
const SIZE = {
  date: [8, 12, 6, 8], month: [8, 20, 5, 15], prayers: [8, 24, 6, 8], favorites: [8, 24, 6, 9], scenes: [8, 12, 6, 5], lights: [8, 28, 6, 14], lightsum: [8, 8, 6, 6], level: [8, 30, 6, 9], doors: [8, 14, 6, 5], media: [8, 22, 6, 11],
  shopping: [8, 20, 6, 11], appliances: [8, 26, 6, 13], appliance: [8, 18, 6, 11], weather: [8, 22, 6, 11], family: [8, 14, 6, 8], tonight: [8, 14, 6, 8], comfort: [8, 28, 7, 17], climate24: [16, 24, 7, 15], garage: [8, 18, 6, 11],
  quiet: [8, 29, 6, 8], activity: [8, 28, 6, 11], energy_day: [16, 26, 10, 18], energy_week: [16, 22, 10, 16], energy_now: [8, 28, 6, 14], litter: [8, 24, 6, 11], nursery: [8, 26, 6, 13], system: [8, 26, 6, 11],
  line: [8, 2, 2, 2], cam: [8, 18, 4, 9], room: [8, 20, 6, 11], floor: [8, 12, 6, 9], item: [4, 8, 3, 5],
};
/** A phone has 12 columns: a widget starts across the whole page and may shrink to half of it, a chart to two thirds, a single button to a quarter. */
export function sizeOf(id, grid = WIDE) {
  const kind = id.split(':')[0], [w, h, minW, minH] = SIZE[kind] || [8, 16, 6, 8];
  if (grid !== PHONE) return { w, h, minW, minH };
  if (kind === 'line') return { w: 12, h, minW: 3, minH };
  if (kind === 'date') return { w: 12, h, minW: 6, minH: 10 };        // at half the width its lines need this
  return kind === 'item' ? { w: 6, h: 8, minW: 3, minH } : { w: 12, h, minW: /^(comfort|climate24|energy_)/.test(kind) ? 8 : 6, minH };
}

/** A separator: only its width can change. A page may have several, `line:1`, `line:2` and so on. */
export const isLine = (id) => /^line:\d+$/.test(id);
export const nextLine = (list) => { let n = 1; while (list.some((b) => b.id === `line:${n}`)) n++; return `line:${n}`; };

/** These draw several cards at once. On a canvas each floor and each camera stands alone. */
export const GROUPS = ['climate', 'zones', 'cameras'];
export const floorId = (t) => `floor:${t.entity.slice(t.entity.indexOf('.') + 1)}`;
export const splitGroups = (cols, c) => cols.map((col) => col.flatMap((id) => (id === 'climate' || id === 'zones' ? c.climate.map(floorId) : id === 'cameras' ? c.cameras.map((x) => `cam:${x.id}`) : id)));

// ---------- placing ----------
const within = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const beside = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w;
const reading = (a, b) => a.y - b.y || a.x - b.x;
export const overlaps = (a, b) => beside(a, b) && a.y < b.y + b.h && b.y < a.y + a.h;
/** The same widget, no smaller than it may be and inside the page. */
export function clampBox(b, grid = WIDE) {
  const s = sizeOf(b.id, grid), w = within(Math.round(b.w), s.minW, grid.cols), h = isLine(b.id) ? s.h : within(Math.round(b.h), s.minH, grid.rows);
  return { id: b.id, x: within(Math.round(b.x), 0, grid.cols - w), y: within(Math.round(b.y), 0, grid.rows - h), w, h, ...(Array.isArray(b.r) && b.r.length === 2 && b.r.every((n) => n > 0) ? { r: b.r } : {}) };
}
/** A scrolling page has no holes: in this order, every widget goes up until it meets one. */
export function settle(order) {
  const out = [];
  for (const b of order) out.push({ ...b, y: Math.max(0, ...out.filter((o) => beside(o, b)).map((o) => o.y + o.h)) });
  return out;
}
/** A saved page as it may be drawn: only known widgets, each once, inside the page and never on top of another. */
export function readCanvas(list, may, grid = WIDE) {
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    const b = Array.isArray(raw) ? { id: raw[0], x: raw[1], y: raw[2], w: raw[3], h: raw[4] } : raw;
    if (typeof b?.id !== 'string' || ![b.x, b.y, b.w, b.h].every(Number.isFinite) || !may(b.id) || out.some((o) => o.id === b.id)) continue;
    const box = clampBox(b, grid);
    if (grid.rows === Infinity || !out.some((o) => overlaps(o, box))) out.push(box);
  }
  return grid.rows === Infinity ? settle(out.sort(reading)) : out;
}
/** Up to 1.7 the warnings had a widget of their own. State of the House took it over, and its place on saved pages. */
export function renamed(list, grid = WIDE) {
  if (!Array.isArray(list)) return list;
  const id = (b) => (Array.isArray(b) ? b[0] : b?.id), has = list.some((b) => id(b) === 'quiet');
  return list.filter((b) => !has || id(b) !== 'attention').map((b) => {
    if (id(b) !== 'attention') return b;
    const [, x, y, w, h] = Array.isArray(b) ? b : [0, b.x, b.y, b.w, b.h];
    return { id: 'quiet', x, y, w, h: grid.rows === Infinity ? Math.max(h, sizeOf('quiet', grid).h) : h };
  });
}
/** Up to 1.6 a page had 12 columns and 24 rows. The same places on today's grid, which is twice as fine. */
export const doubled = (list) => (Array.isArray(list) ? list.map((b) => (Array.isArray(b) ? [b[0], ...b.slice(1).map((n) => n * 2)] : { ...b, x: b.x * 2, y: b.y * 2, w: b.w * 2, h: b.h * 2 })) : list);
/** The page after a widget was moved or resized, or null when there is no room. */
export function place(list, id, to, resize = false, grid = WIDE) {
  const from = list.find((b) => b.id === id), box = clampBox({ ...from, ...to, id }, grid), rest = list.filter((b) => b.id !== id), hit = rest.filter((b) => overlaps(b, box));
  if (grid.rows === Infinity) return flow(list, from, box, rest, hit, resize, grid);
  const put = (moved) => list.map((b) => (b.id === id ? box : b.id === moved?.id ? moved : b));
  if (!hit.length) return put();
  if (resize || hit.length > 1) return null;
  const other = clampBox({ ...hit[0], x: from.x, y: from.y }, grid);           // dropped on one other widget, the two change places
  return overlaps(other, box) || rest.some((b) => b.id !== other.id && overlaps(b, other)) ? null : put(other);
}
/** On a scrolling page there is always room: the others make way. A widget goes past another at its middle. */
function flow(list, from, box, rest, hit, resize, grid) {
  let order;
  if (resize) order = [...rest, box].sort(reading);
  else {
    const other = hit.length === 1 && Math.abs(box.y - from.y) < from.h / 2 ? clampBox({ ...hit[0], x: from.x }, grid) : null;
    if (other && !beside(other, box)) order = [...rest.filter((b) => b.id !== other.id), other, { ...box, y: from.y }].sort(reading);   // side by side: change places
    else { const edge = box.y > from.y ? box.y + box.h : box.y, ahead = (b) => b.y + b.h / 2 < edge; rest.sort(reading); order = [...rest.filter(ahead), box, ...rest.filter((b) => !ahead(b))]; }
  }
  const done = new Map(settle(order).map((b) => [b.id, b]));
  return list.map((b) => done.get(b.id));
}
/** Adds a widget where it fits first, reading the page column by column. It gets smaller before it is refused (null). */
export function add(list, id, grid = WIDE) {
  const s = sizeOf(id, grid);
  if (grid.rows === Infinity) {
    const end = Math.max(0, ...list.map((b) => b.y + b.h));
    for (let y = 0; y <= end; y++) for (let x = 0; x <= grid.cols - s.w; x += s.w) { const box = { id, x, y, w: s.w, h: s.h }; if (!list.some((b) => overlaps(b, box))) return settle([...list, box].sort(reading)); }
  }
  for (const [w, h] of [[s.w, s.h], [s.w, Math.ceil((s.h + s.minH) / 2)], [s.w, s.minH], [s.minW, s.minH]]) {
    const late = (x) => (x % w ? 2 : 0) + (x % 8 ? 1 : 0), xs = [...Array(grid.cols - w + 1).keys()].sort((a, b) => late(a) - late(b) || a - b);   // where columns line up first
    for (const x of xs) for (let y = 0; y <= grid.rows - h; y++) { const box = { id, x, y, w, h }; if (!list.some((b) => overlaps(b, box))) return [...list, box]; }
  }
  return null;
}
/** Columns as they stand on the screen, turned into widgets in the same places. `cols`: per column [{id, height}] in pixels. */
export function fromColumns(cols, height, gap) {
  const { cols: COLS, rows: ROWS } = WIDE, unit = (height + gap) / ROWS, n = Math.max(1, cols.length), out = [];
  cols.forEach((col, i) => {
    const x = Math.round((i * COLS) / n), w = Math.round(((i + 1) * COLS) / n) - x, want = col.map((c) => (c.height + gap) / unit), min = col.map((c) => sizeOf(c.id).minH), rows = want.map((v, k) => Math.max(min[k], Math.ceil(v - .02)));
    for (let over = rows.reduce((a, b) => a + b, 0) - ROWS; over > 0; over--) {
      const k = rows.reduce((best, r, j) => (r > min[j] && (best < 0 || r - want[j] > rows[best] - want[best]) ? j : best), -1);
      if (k < 0) break;
      rows[k]--;
    }
    let y = 0;
    col.forEach((c, k) => { if (y + rows[k] <= ROWS) out.push({ id: c.id, x, y, w, h: rows[k], r: [w, rows[k]] }); y += rows[k]; });
  });
  return out;
}
/** The same for a page that scrolls. `cards`: [{id, l, t, w, h}] in pixels from the page's corner. */
export function fromCards(cards, width, gap, grid) {
  const unit = (width + gap) / grid.cols;
  return settle(cards.map((c) => { const b = clampBox({ id: c.id, x: c.l / unit, y: c.t / STEP, w: (c.w + gap) / unit, h: Math.ceil((c.h + gap) / STEP - .02) }, grid); return { ...b, r: [b.w, b.h] }; }).sort(reading));
}

// ---------- content that grows with its widget ----------
/** How much larger than at its reference size a widget is: 1 there. Both sides count, the one that changed less counts more, so nothing outgrows its box. */
export function growth(w, h, [w0, h0]) { const a = w / w0, b = h / h0; return Math.min(a, b) ** .7 * Math.max(a, b) ** .3; }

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

/** On a scrolling page the shades go in turn from the top, as long as no two neighbours match. */
export function shadesDown(boxes, near) {
  const list = [...boxes].sort((a, b) => a.t - b.t || a.l - b.l), pick = inTurn(list.map((b) => b.id));
  const touch = (a, b) => { const x = Math.min(a.r, b.r) - Math.max(a.l, b.l), y = Math.min(a.b, b.b) - Math.max(a.t, b.t); return (x > 4 && y >= -near) || (y > 4 && x >= -near); };
  return list.some((a, i) => list.slice(i + 1).some((b) => pick[a.id] === pick[b.id] && touch(a, b))) ? shades(boxes, near) : pick;
}
/** One column, as on a phone: light, medium, dark in turn, so all three show. It also holds where two buttons share a row. */
export const inTurn = (ids) => Object.fromEntries(ids.map((id, i) => [id, i % 3]));

// ---------- other screens ----------
/** The standard was drawn on 1138 x 711. Another screen shows the same page larger or a little smaller, in steps of 5%. The tenth of a step keeps a rounded pixel from changing the size. */
export const STANDARD = [1138, 711], LOWEST = 600;
export const screenScale = (width, height) => Math.max(SMALLEST, Math.min(1.6, Math.floor(Math.min(width / STANDARD[0], height / STANDARD[1]) * 20 + .1) / 20));

// ---------- text that fits ----------
/** Nothing is drawn smaller than this. Below it a widget turns compact, or offers the rest with Show All. */
export const SMALLEST = .85, LARGEST = 3;
/** Text sizes to try in a box, largest first. `most` grows and shrinks with the widget. */
export function scales(size, most) {
  const out = [];
  for (let k = size * Math.min(LARGEST, most); k > SMALLEST + .001; k -= .05) out.push(Math.round(k * 100) / 100);
  return [...out, SMALLEST];
}
