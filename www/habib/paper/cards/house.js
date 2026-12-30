// Household: the shopping list and the technical facts. The machines are in machines.js.
import { html, nothing, repeat } from '../lit-3.3.3.js';
import * as K from '../core.js?v=1.8.0';
import { icon } from '../icons.js?v=1.8.0';
import { head, quiet } from '../kit.js?v=1.8.0';

const toBuy = (p) => p.items.filter((i) => i.status === 'needs_action').length;
const value = (p, x) => { const s = p.st(x.entity), n = Number.parseFloat(s?.state); return K.offline(s) || s.state === 'unknown' ? 'Not Known' : x[s.state] ?? (Number.isFinite(n) ? `${x.exact ? Math.round(n * 10) / 10 : Math.round(n)}${/^\W/.test(s.attributes.unit_of_measurement ?? '%') ? '' : ' '}${s.attributes.unit_of_measurement ?? ''}` : K.human(s.state)); };
/** How many items a widget of this height holds (rows of 44 px), with its title, the field and, when some are left, Show All. */
const fits = (box, n) => { const rows = Math.floor((box.h * 13.2 - 11 - 110) / 44); return n <= rows ? n : Math.max(1, rows - 1); };
const ROWS = 5;
export function shoppingList(p) {
  if (p.listFailed) return html`<p class="quiet">The shopping list could not be loaded.</p>`;
  // Bought items stay on the page, crossed out, until it is reloaded: a wrong tap can be undone.
  const shown = p.items.filter((i) => i.status === 'needs_action' || p.ticked.has(i.uid)), list = p.c.shopping, whole = p.bare && !p.box, most = whole ? shown.length : p.box ? fits(p.box, shown.length) : shown.length > ROWS ? ROWS - 1 : ROWS;
  const toggle = (i) => { p.ticked.add(i.uid); p.do(list, 'todo.update_item', { data: { item: i.uid, status: i.status === 'completed' ? 'needs_action' : 'completed' }, name: i.summary, wait: false }); };
  return html`${shown.length ? html`<ul class=${whole || p.box ? '' : 'five'}>${repeat(shown.slice(0, most), (i) => i.uid, (i) => { const done = i.status === 'completed'; return html`<li><button class="tick ${done ? 'done' : ''}" role="checkbox" aria-checked=${done} @click=${() => toggle(i)}><i>${icon('check')}</i><span>${K.titleCase(i.summary)}</span></button></li>`; })}${shown.length > most ? html`<li><button class="tick all" data-allitems @click=${() => p.open({ kind: 'widget', id: 'shopping' })}>Show All ${shown.length}</button></li>` : nothing}</ul>`
    : html`<p class="quiet ${whole || p.box ? '' : 'five'}">Nothing to buy. Add the first item below.</p>`}
    <form class="entry" @submit=${(e) => { e.preventDefault(); const f = e.target.querySelector('input'); if (f.value.trim()) p.addItem(f.value).then((ok) => { if (ok) f.value = ''; }); }}>
      <input name="shopping" placeholder="Add an Item" aria-label="Add an item to the shopping list" autocomplete="off" enterkeyhint="done"><button class="round" aria-label="Add item">${icon('plus')}</button></form>`;
}
export default {
  shopping: {
    title: 'Shopping', brief(p) { const n = toBuy(p); return { text: n ? `${n} to Buy` : 'Nothing to Buy' }; },
    draw(p) { const n = toBuy(p); return html`${head(p, 'Shopping', n ? quiet(`${n} to Buy`) : nothing)}${shoppingList(p)}`; },
  },
  system: {
    title: 'Behind the Scenes', brief: () => ({ text: '' }),
    draw: (p) => html`${head(p, 'Behind the Scenes')}${p.c.system.map((x) => html`<div class="fact"><b>${x.name}</b><span>${value(p, x)}</span></div>`)}`,
  },
};
