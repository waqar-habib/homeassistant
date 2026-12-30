// Free pages: widgets on a canvas, moving and resizing them, and content that follows the size of its box.
import { html, nothing, repeat } from './lit-3.3.3.js';
import * as G from './grid.js?v=1.7.2';
import { icon } from './icons.js?v=1.7.2';

const GROW = { item: 1.35 }, GROW_CARD = 1.1, NEAR = 40;        // widgets up to 40 pixels apart are neighbours
const HOLD_MS = 220, SLOP = 8, EDGE = 90;                       // a finger rests this long before it lifts a widget: a quick swipe scrolls
const kind = (id) => id.split(':')[0];
const area = (b) => `grid-area:${b.y + 1}/${b.x + 1}/span ${b.h}/span ${b.w}`;
const WAYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export function canvas(p, boxes, turn) {
  const { lift, grid } = p, edit = p.editing, moving = edit && lift?.mode === 'move';
  const rows = grid.rows === Infinity ? Math.max(1, ...boxes.map((b) => b.y + b.h)) : grid.rows;
  return html`<main class="board canvas ${turn ? 'turn' : ''} ${edit ? 'edits' : ''}" style="--cols:${grid.cols};--rows:${rows}">
    ${edit && lift ? html`<div class="ghost ${lift.ok ? '' : 'bad'}" style=${area(lift.cell)}></div>` : nothing}
    ${repeat(boxes, (b) => b.id, (b) => {
      const on = edit && lift?.id === b.id, title = p.nameOf(b.id);
      return html`<div class="slot ${on ? 'lift' : ''} ${G.isLine(b.id) ? 'thin' : ''}" data-slot=${b.id} style="${area(b)}${on && moving ? `;transform:translate(${lift.dx}px,${lift.dy}px)` : ''}">${p.widget(b.id, b)}
        ${edit ? html`<button class="cover" data-move=${b.id} aria-label="${title}. Drag to move. Arrow keys move it, with Shift they resize it" @pointerdown=${(e) => grab(p, e, b, 'move')} @keydown=${(e) => keys(p, e, b)} @contextmenu=${(e) => e.preventDefault()}></button>
          <button class="corner off" data-remove=${b.id} aria-label="Remove ${title}" @click=${() => p.saveCanvas(p.boxes.filter((x) => x.id !== b.id))}>${icon('close')}</button>
          <button class="corner size" data-resize=${b.id} aria-label="Resize ${title}" @pointerdown=${(e) => grab(p, e, b, 'size')} @keydown=${(e) => keys(p, e, b)}>${icon('corner')}</button>` : nothing}</div>`;
    })}
    ${boxes.length ? nothing : html`<div class="start"><span class="mark">${icon('star')}</span><h2>A Blank Page</h2><p class="quiet">Add the widgets, lamps and scenes you use most, and put them where you like.</p><button class="pill strong" data-start @click=${() => { p.arrange(true); p.open({ kind: 'gallery' }); }}>${icon('plus')}Add a Widget</button></div>`}
  </main>`;
}
/** What is drawn while a widget is held. Resizing shows the real size at once. On a page that scrolls the others make way at once too. */
export function shown(p) {
  const { lift, boxes } = p;
  if (!boxes || !lift?.next || (lift.mode === 'move' && p.fixed)) return boxes;
  return lift.mode === 'move' ? lift.next.map((b) => (b.id === lift.id ? boxes.find((x) => x.id === b.id) : b)) : lift.next;
}

/** The widget follows the finger, a frame shows where it will land. Nothing is saved before it is let go. */
function grab(p, e, b, mode) {
  if (e.button || p.lift) return;
  const slow = e.pointerType === 'touch' && mode === 'move' && !p.fixed, { grid } = p, x0 = e.clientX, y0 = e.clientY, id = e.pointerId, list = p.boxes, target = e.currentTarget;
  const board = p.renderRoot.querySelector('.board'), r = board.getBoundingClientRect(), gap = parseFloat(getComputedStyle(board).columnGap) || 0, s0 = window.scrollY;
  const ux = (r.width + gap) / grid.cols, uy = p.fixed ? (r.height + gap) / grid.rows : G.STEP;
  let good = null, last = '', x = x0, y = y0, frame = 0, timer = 0;
  const step = () => {
    const dx = x - x0, dy = y - y0 + window.scrollY - s0, cx = Math.round(dx / ux), cy = Math.round(dy / uy);
    const cell = G.clampBox(mode === 'move' ? { ...b, x: b.x + cx, y: b.y + cy } : { ...b, w: Math.min(grid.cols - b.x, b.w + cx), h: Math.min(grid.rows - b.y, b.h + cy) }, grid), key = JSON.stringify(cell);
    if (key !== last) { last = key; const next = G.place(list, b.id, cell, mode === 'size', grid); p.lift = { ...p.lift, ok: !!next, cell: next?.find((o) => o.id === b.id) || cell }; if (next) good = next; }
    p.lift = { ...p.lift, dx, dy, next: good };
    p.requestUpdate();
  };
  /** Near the top or the bottom the page scrolls by itself. */
  const roll = () => {
    const top = p.renderRoot.querySelector('.top').getBoundingClientRect().bottom, by = y < top + EDGE / 2 ? -9 : y > window.innerHeight - EDGE - 40 ? 9 : 0, was = window.scrollY;
    if (by) { window.scrollBy(0, by); if (window.scrollY !== was) step(); }
    frame = requestAnimationFrame(roll);
  };
  const start = () => { p.lift = { id: b.id, mode, dx: 0, dy: 0, cell: b, ok: true, next: null }; p.fire('haptic', 'selection'); target.focus({ preventScroll: true }); if (!p.fixed) roll(); p.requestUpdate(); };
  const move = (ev) => {
    if (ev.pointerId !== id) return;
    x = ev.clientX; y = ev.clientY;
    if (p.lift) return step();
    if (Math.hypot(x - x0, y - y0) > SLOP) end({ pointerId: id, type: 'pointercancel' });   // it was a swipe
  };
  const end = (ev) => {
    if (ev.pointerId !== id) return;
    clearTimeout(timer); cancelAnimationFrame(frame);
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
    const held = p.lift;
    p.lift = null;
    if (held && last && ev.type === 'pointerup' && p.editing) {
      if (mode === 'move' && !held.ok) p.say('There is no room there.');
      else { if (!held.ok) p.say('There is no more room there.'); if (good && JSON.stringify(good) !== JSON.stringify(list)) p.saveCanvas(good); }
    }
    p.requestUpdate();
  };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  if (slow) timer = setTimeout(start, HOLD_MS); else { e.preventDefault(); start(); }
}
function keys(p, e, b) {
  const way = WAYS[e.key], { grid } = p;
  if (!way) return;
  e.preventDefault();
  const size = e.shiftKey, far = !size && way[1] && grid.rows === Infinity ? 400 : 1;      // up and down a scrolling page: past the next widget
  let next = null;
  for (let n = 1; n <= far; n++) {
    const to = size ? { ...b, w: b.w + way[0], h: b.h + way[1] } : { ...b, x: b.x + way[0] * n, y: b.y + way[1] * n };
    if (size && (b.x + to.w > grid.cols || b.y + to.h > grid.rows)) return;
    next = G.place(p.boxes, b.id, to, size || grid.rows !== Infinity, grid);
    if (next && JSON.stringify(next) !== JSON.stringify(p.boxes)) break;
  }
  if (next) p.saveCanvas(next); else p.say('There is no room there.');
}

/** What stands on the page now, as widgets in the same places: the start of arranging a page that still has columns. */
export function snapshot(p) {
  const board = p.renderRoot.querySelector('.board');
  if (!board) return [];
  const gap = parseFloat(getComputedStyle(board).columnGap) || 0;
  if (p.fixed) return G.fromColumns([...board.querySelectorAll('.col')].map((col) => [...col.querySelectorAll('[data-module]')].map((a) => ({ id: a.dataset.module, height: a.getBoundingClientRect().height }))), board.clientHeight, gap);
  const at = board.getBoundingClientRect();
  return G.fromCards([...board.querySelectorAll('[data-module]')].map((a) => { const r = a.getBoundingClientRect(); return { id: a.dataset.module, l: r.left - at.left, t: r.top - at.top, w: r.width, h: r.height }; }), at.width, gap, p.grid);
}

/** Gives every card its shade, on a free page and on a page of columns. While one is dragged they all keep theirs. A camera is a picture and has none. */
export function shade(p) {
  const board = p.renderRoot.querySelector('.board');
  if (!board || p.lift) return;
  const at = board.getBoundingClientRect(), all = [...board.querySelectorAll('article[data-module]:not(.photo, .line)')], one = p.shell === 'phone' && !p.boxes;
  const boxes = all.map((el) => { const r = el.getBoundingClientRect(); return { id: el.dataset.module, l: p1(r.left - at.left), t: p1(r.top - at.top), r: p1(r.right - at.left), b: p1(r.bottom - at.top) }; }), key = JSON.stringify(one ? all.map((el) => el.dataset.module) : boxes);
  if (p._shadeKey !== key) { p._shadeKey = key; p._shades = one ? G.inTurn(all.map((el) => el.dataset.module)) : p.shell === 'phone' ? G.shadesDown(boxes, NEAR) : G.shades(boxes, NEAR); }
  for (const el of all) { const s = String(p._shades[el.dataset.module]); if (el.dataset.shade !== s) el.dataset.shade = s; }
}

/** Finds the largest content that fits. On a canvas every widget has its own size; a page of columns shares one, so it reads as one page. */
export class Fit {
  constructor(p) { this.p = p; this.seen = new Map(); this.small = new Set(); this.over = new Set(); }
  /** `space`: gaps, padding and slider tracks, compared with the widget at its reference size. */
  apply(el, k, space) {
    const { scale: size } = this.p;
    el.style.setProperty('--k', k / size);
    el.style.setProperty('--s', k);
    el.style.setProperty('--tap', `${Math.round(44 * Math.max(1, k))}px`);   // smaller text keeps full-size buttons
    if (space) el.style.setProperty('--z', (space * size) / this.p.size);
  }
  run() {
    const { p } = this, board = p.renderRoot?.querySelector('.board');
    if (!board || (!p.boxes && !p.fixed)) return;
    if (p.boxes ? this.canvas(board) : this.columns(board)) p.requestUpdate();
  }
  /** Normal text first, then the same card set closer together, then smaller text, then rows with less air (`snug`), so nothing is hidden for want of a few pixels. */
  find(el, most, fits, set = (k) => this.apply(el, k)) {
    const { scale: size } = this.p, sizes = G.scales(size, most), full = Math.min(.95, most * .95);
    const pass = (dense, list, snug = false) => { el.classList.toggle('dense', dense); el.classList.toggle('snug', snug); const k = largest(list, (x) => { set(x); return fits(); }); if (k) { set(k); return k; } return 0; };
    const small = sizes.filter((k) => k <= size);
    return pass(false, sizes.filter((k) => k >= size * full)) || pass(true, small) || pass(true, small, true);
  }
  /** A widget: how large its content may get follows its box, compared with the size where it is right at `base`. */
  widget(el, box, fits) {
    const { p } = this, { ref, base } = p.reference(box), g = G.growth(box.w, box.h, ref), size = p.scale, most = base * g;
    const set = (k) => this.apply(el, k, k / size > base ? k / size / base : Math.max(.7, Math.min(1, g)));
    el.classList.remove('split');
    let k = this.find(el, most, fits, set);
    if (kind(box.id) === 'item') {                                  // a wide, low button may read larger with its words beside the icon
      const loose = el.classList.contains('dense') ? 0 : k, side = (el.classList.add('dense'), largest(G.scales(size, most), (x) => { set(x); return fits(); }));
      if (side && side > loose * 1.1) { k = side; set(k); } else if (loose) { el.classList.remove('dense'); set(loose); }
    }
    if (k) return true;
    el.classList.add('split');                                      // only now may a long word break
    return !!this.find(el, G.SMALLEST / size, fits, set);
  }
  mark(set, id, on) { if (set.has(id) === on) return false; if (on) set.add(id); else set.delete(id); return true; }
  canvas(board) {
    let changed = false;
    const { p } = this;
    for (const slot of board.querySelectorAll('.slot')) {
      const id = slot.dataset.slot, place = p.shown?.find((b) => b.id === id), el = slot.firstElementChild;
      if (!place || G.isLine(id)) continue;
      const box = `${p1(slot.clientWidth)}x${p1(slot.clientHeight)}|${p.scale}|${place.w}x${place.h}|${p1(p.renderRoot.host.clientWidth)}|${kind(id) === 'favorites' ? p.favorites().length : ''}`, was = this.seen.get(id), fits = () => holds(el);
      if (was?.box !== box) {                                      // a new size: start again from the full card
        this.seen.set(id, { box });
        if (this.mark(this.small, id, false) | this.mark(this.over, id, false)) { changed = true; continue; }
      }
      const now = this.seen.get(id), count = el.getElementsByTagName('*').length;
      if (now.el === el && now.count === count && (now.over || fits())) continue;
      const ok = this.widget(el, place, fits);
      if (!ok && !this.small.has(id) && p.hasSmall(id)) { this.small.add(id); changed = true; continue; }
      Object.assign(now, { el, count, over: !ok });
      changed = this.mark(this.over, id, !ok && kind(id) !== 'item') || changed;   // a single button has nothing more to show
    }
    return changed;
  }
  columns(board) {
    const cards = [...board.querySelectorAll('.col > article')], room = board.getBoundingClientRect(), key = [board, Math.round(room.width), Math.round(room.height), this.p.scale, cards.map((c) => c.dataset.module + c.getElementsByTagName('*').length)].join('|');
    const fits = () => cards.every((c) => c.getBoundingClientRect().bottom <= room.bottom + 1);
    if (this.board === board && this.key === key && (this.tight || fits())) return false;
    this.board = board; this.key = key; this.tight = false;
    board.classList.remove('tight');
    this.tight = !this.find(board, 1, fits);
    board.classList.toggle('tight', this.tight);
    return cards.map((c) => this.mark(this.over, c.dataset.module, this.tight && c.scrollHeight > c.clientHeight + 2)).some(Boolean);
  }
  reset() { this.seen.clear(); this.small.clear(); this.over.clear(); this.key = null; }
}
/** The reference of a widget: its size and text there. Kept with the widget, else its place on the standard page, else its usual size. */
export function reference(b, page, grid, fixed) {
  const usual = G.sizeOf(b.id, grid), item = kind(b.id) === 'item', std = fixed && !item && page?.canvas?.find((x) => x[0] === b.id);
  if (b.r) return { ref: b.r, base: 1 };
  return { ref: std ? std.slice(3) : fixed && item ? [4, 12] : [usual.w, usual.h], base: fixed ? GROW[kind(b.id)] || GROW_CARD : 1 };
}
const p1 = Math.round;
/** The first size of a falling list that fits. A long list is halved until it is found, so a drag stays smooth. */
function largest(list, fits) {
  if (list.length <= 8) return list.find(fits);
  let lo = 0, hi = list.length - 1;
  if (!fits(list[hi])) return undefined;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (fits(list[mid])) hi = mid; else lo = mid + 1; }
  return list[lo];
}
/** Everything in the card ends above its bottom padding and inside its sides, and no word is wider than its place. */
function holds(el) {
  const pad = parseFloat(getComputedStyle(el).paddingBottom) || 0, end = el.getBoundingClientRect().bottom - (el.classList.contains('snug') ? Math.min(pad, 4) : pad) + .5;
  return el.scrollWidth <= el.clientWidth + 1 && [...el.children].every((c) => c.classList.contains('rest') || c.getBoundingClientRect().bottom <= end)
    && (el.classList.contains('split') || [...el.querySelectorAll('.txt, .txt b, h2, .taps button')].every((e) => e.scrollWidth <= e.clientWidth + 1));
}
