// The tablet's page: it always fills the screen and never scrolls. Widgets on a free canvas, moving and resizing them, and text that fits its box.
import { html, nothing, repeat } from './lit-3.3.3.js';
import * as G from './grid.js?v=1.6.0';
import { icon } from './icons.js?v=1.6.0';

const GROW = { item: 1.35 }, GROW_CARD = 1.1, NEAR = 40;        // widgets up to 40 pixels apart are neighbours
const kind = (id) => id.split(':')[0];
const area = (b) => `grid-area:${b.y + 1}/${b.x + 1}/span ${b.h}/span ${b.w}`;
const WAYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export function canvas(p, boxes, turn) {
  const { lift } = p, edit = p.editing;
  return html`<main class="board canvas ${turn ? 'turn' : ''} ${edit ? 'edits' : ''}" style="--cols:${G.COLS};--rows:${G.ROWS}">
    ${edit && lift ? html`<div class="ghost ${lift.ok ? '' : 'bad'}" style=${area(lift.cell)}></div>` : nothing}
    ${repeat(boxes, (b) => b.id, (b) => {
      const on = edit && lift?.id === b.id, title = p.nameOf(b.id);
      return html`<div class="slot ${on ? 'lift' : ''}" data-slot=${b.id} style="${area(b)}${on && lift.mode === 'move' ? `;transform:translate(${lift.dx}px,${lift.dy}px)` : ''}">${p.widget(b.id, b)}
        ${edit ? html`<button class="cover" data-move=${b.id} aria-label="${title}. Drag to move. Arrow keys move it, with Shift they resize it" @pointerdown=${(e) => grab(p, e, b, 'move')} @keydown=${(e) => keys(p, e, b)}></button>
          <button class="corner off" data-remove=${b.id} aria-label="Remove ${title}" @click=${() => p.saveCanvas(p.boxes.filter((x) => x.id !== b.id))}>${icon('close')}</button>
          <button class="corner size" data-resize=${b.id} aria-label="Resize ${title}" @pointerdown=${(e) => grab(p, e, b, 'size')} @keydown=${(e) => keys(p, e, b)}>${icon('corner')}</button>` : nothing}</div>`;
    })}
    ${boxes.length ? nothing : html`<div class="start"><span class="mark">${icon('star')}</span><h2>A Blank Page</h2><p class="quiet">Add the widgets, lamps and scenes you use most, and put them where you like.</p><button class="pill strong" data-start @click=${() => { p.arrange(true); p.open({ kind: 'gallery' }); }}>${icon('plus')}Add a Widget</button></div>`}
  </main>`;
}

/** The widget follows the finger, a frame shows where it will land. Nothing is saved before it is let go. */
function grab(p, e, b, mode) {
  if (e.button) return;
  e.preventDefault();
  e.currentTarget.focus({ preventScroll: true });
  const board = p.renderRoot.querySelector('.board'), r = board.getBoundingClientRect(), gap = parseFloat(getComputedStyle(board).columnGap) || 0;
  const ux = (r.width + gap) / G.COLS, uy = (r.height + gap) / G.ROWS, x0 = e.clientX, y0 = e.clientY, list = p.boxes, id = e.pointerId;
  let next = null;
  const move = (ev) => {
    if (ev.pointerId !== id) return;
    const dx = ev.clientX - x0, dy = ev.clientY - y0, cx = Math.round(dx / ux), cy = Math.round(dy / uy);
    const cell = G.clampBox(mode === 'move' ? { ...b, x: b.x + cx, y: b.y + cy } : { ...b, w: Math.min(G.COLS - b.x, b.w + cx), h: Math.min(G.ROWS - b.y, b.h + cy) });
    next = G.place(list, b.id, cell, mode === 'move');
    p.lift = { id: b.id, mode, dx, dy, cell, ok: !!next };
    p.requestUpdate();
  };
  const end = (ev) => {
    if (ev.pointerId !== id) return;
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
    const moved = p.lift;
    p.lift = null;
    if (moved && ev.type === 'pointerup' && p.editing) { if (!next) p.say('There is no room there.'); else if (JSON.stringify(next) !== JSON.stringify(list)) p.saveCanvas(next); }
    p.requestUpdate();
  };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
}
function keys(p, e, b) {
  const way = WAYS[e.key];
  if (!way) return;
  e.preventDefault();
  const to = e.shiftKey ? { ...b, w: b.w + way[0], h: b.h + way[1] } : { ...b, x: b.x + way[0], y: b.y + way[1] };
  if (e.shiftKey && (b.x + to.w > G.COLS || b.y + to.h > G.ROWS)) return;
  const next = G.place(p.boxes, b.id, to, false);
  if (next) p.saveCanvas(next); else p.say('There is no room there.');
}

/** What stands on the page now, as widgets in the same places: the start of arranging a page that still has columns. */
export function snapshot(p) {
  const board = p.renderRoot.querySelector('.board');
  if (!board) return [];
  const gap = parseFloat(getComputedStyle(board).columnGap) || 0;
  return G.fromColumns([...board.querySelectorAll('.col')].map((col) => [...col.querySelectorAll('[data-module]')].map((a) => ({ id: a.dataset.module, height: a.getBoundingClientRect().height }))), board.clientHeight, gap);
}

/** Gives every card its shade, on a free page and on a page of columns. While one is dragged they all keep theirs. A camera is a picture and has none. */
export function shade(p) {
  const board = p.renderRoot.querySelector('.board');
  if (!board || p.lift) return;
  const at = board.getBoundingClientRect(), all = [...board.querySelectorAll('article[data-module]:not(.photo)')], one = p.shell === 'phone';
  const boxes = all.map((el) => { const r = el.getBoundingClientRect(); return { id: el.dataset.module, l: p1(r.left - at.left), t: p1(r.top - at.top), r: p1(r.right - at.left), b: p1(r.bottom - at.top) }; }), key = JSON.stringify(one ? all.map((el) => el.dataset.module) : boxes);
  if (p._shadeKey !== key) { p._shadeKey = key; p._shades = one ? G.inTurn(all.map((el) => el.dataset.module)) : G.shades(boxes, NEAR); }
  for (const el of all) { const s = String(p._shades[el.dataset.module]); if (el.dataset.shade !== s) el.dataset.shade = s; }
}

/** Finds the largest text that fits. On a canvas every widget has its own size; a page of columns shares one, so it reads as one page. */
export class Fit {
  constructor(p) { this.p = p; this.seen = new Map(); this.small = new Set(); this.over = new Set(); }
  apply(el, k) {
    const { scale: size } = this.p;
    el.style.setProperty('--k', k / size);
    el.style.setProperty('--s', k);
    el.style.setProperty('--tap', `${Math.round(44 * Math.max(1, k))}px`);   // smaller text keeps full-size buttons
  }
  run() {
    const { p } = this, board = p.renderRoot?.querySelector('.fixed .board');
    if (!board) return;
    if (p.boxes ? this.canvas(board) : this.columns(board)) p.requestUpdate();
  }
  /** Normal text first, then the same card set closer together, then smaller text. */
  find(el, most, fits) {
    const { scale: size } = this.p, sizes = G.scales(size, most), pass = (dense, list) => { el.classList.toggle('dense', dense); return list.some((k) => { this.apply(el, k); return fits(); }); };
    return pass(false, sizes.filter((k) => k >= size * .95)) || pass(true, sizes.filter((k) => k <= size));
  }
  mark(set, id, on) { if (set.has(id) === on) return false; if (on) set.add(id); else set.delete(id); return true; }
  canvas(board) {
    let changed = false;
    for (const slot of board.querySelectorAll('.slot')) {
      const id = slot.dataset.slot, el = slot.firstElementChild, box = `${p1(slot.clientWidth)}x${p1(slot.clientHeight)}|${this.p.scale}|${p1(this.p.renderRoot.host.clientWidth)}|${kind(id) === 'favorites' ? this.p.favorites().length : ''}`, was = this.seen.get(id), fits = () => holds(el);
      if (was?.box !== box) {                                      // a new size: start again from the full card
        this.seen.set(id, { box });
        if (this.mark(this.small, id, false) | this.mark(this.over, id, false)) { changed = true; continue; }
      }
      const now = this.seen.get(id), count = el.getElementsByTagName('*').length;
      if (now.el === el && now.count === count && (now.over || fits())) continue;
      const ok = this.find(el, GROW[kind(id)] || GROW_CARD, fits);
      if (!ok && !this.small.has(id) && this.p.hasSmall(id)) { this.small.add(id); changed = true; continue; }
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
const p1 = Math.round;
/** Everything in the card ends above its bottom padding and inside its sides. */
function holds(el) {
  const end = el.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(el).paddingBottom) || 0) + .5;
  return el.scrollWidth <= el.clientWidth + 1 && [...el.children].every((c) => c.classList.contains('rest') || c.getBoundingClientRect().bottom <= end);
}
