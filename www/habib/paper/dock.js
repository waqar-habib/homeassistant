// The dock: six pages, one tap away. Hold an icon and drag it to another place; the first one is the page that opens.
import { html, nothing } from './lit-3.3.3.js';
import * as K from './core.js?v=1.8.2';
import { icon } from './icons.js?v=1.8.2';

const HOLD_MS = 350, SLOP = 6;

export function tabs(p) {
  const list = p.pages.slice(0, K.DOCK), { dockLift: l } = p, along = p.shell === 'phone' ? 'X' : 'Y';
  const shift = (i) => (!l ? 0 : i === l.from ? l.by : i > l.from && i <= l.to ? -l.size : i < l.from && i >= l.to ? l.size : 0);
  // While one is held the page may not scroll or swipe under it.
  p._dockStill ??= { handleEvent: (e) => { if (p.dockLift) e.preventDefault(); }, passive: false };
  return html`<nav class="tabs glass ${l ? 'sorting' : ''}" style="--n:${list.length}" aria-label="Pages" @touchmove=${p._dockStill}>${list.map((g, i) => html`<button data-tab=${g.id} aria-label=${g.short ? g.title : nothing} class=${l?.from === i ? 'held' : ''} style=${l ? `transform:translate${along}(${shift(i)}px)` : ''}
    aria-current=${g.id === p.page ? 'page' : 'false'} @pointerdown=${(e) => grab(p, e, g.id, i, list.length)} @contextmenu=${(e) => e.preventDefault()} @click=${() => { if (Date.now() - (p._dropped || 0) > 400) p.go(g.id); }}>${icon(g.icon)}<span>${g.short || g.title}</span></button>`)}</nav>`;
}
/** A finger rests on the icon first, so a tap stays a tap. A mouse only has to move. */
function grab(p, e, id, from, count) {
  if (e.button || p.dockLift || count < 2) return;
  const down = p.shell !== 'phone', at = (ev) => (down ? ev.clientY : ev.clientX), touch = e.pointerType === 'touch', x0 = e.clientX, y0 = e.clientY, a0 = at(e), pointer = e.pointerId, r = e.currentTarget.getBoundingClientRect(), size = down ? r.height : r.width;
  let timer = 0;
  const lift = () => { p.dockLift = { id, from, to: from, by: 0, size }; p.fire('haptic', 'selection'); p.requestUpdate(); };
  const move = (ev) => {
    if (ev.pointerId !== pointer) return;
    if (!p.dockLift) {
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) <= SLOP) return;
      if (touch) return end({ pointerId: pointer, type: 'pointercancel' });
      lift();
    }
    const by = Math.max(-from * size, Math.min((count - 1 - from) * size, at(ev) - a0)), to = from + Math.round(by / size);
    if (to !== p.dockLift.to) p.fire('haptic', 'selection');
    p.dockLift = { ...p.dockLift, by, to };
    p.requestUpdate();
  };
  const end = (ev) => {
    if (ev.pointerId !== pointer) return;
    clearTimeout(timer);
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
    const l = p.dockLift;
    p.dockLift = null;
    if (l) { p._dropped = Date.now(); if (ev.type === 'pointerup' && l.to !== from) p.movePage(id, l.to); p.requestUpdate(); }   // the click after a drag opens nothing
  };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  if (touch) timer = setTimeout(lift, HOLD_MS);
}
