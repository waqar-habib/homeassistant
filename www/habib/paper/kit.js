// Shared pieces every card is built from. `p` is the Paper element (habib-paper.js).
import { html, nothing, classMap, live } from './lit-3.3.3.js';
import * as K from './core.js?v=1.8.2';
import { icon } from './icons.js?v=1.8.2';

const HOLD_MS = 500, KEEP_MS = 900;
export const deg = (v) => (Number.isFinite(v) ? `${Math.round(v)}°` : '–');
export const quiet = (text) => html`<span class="quiet">${text}</span>`;

/** Title row: a title (a link when the card has its own page), something on the right, and the fold arrow. */
export function head(p, title, side, { go, sub, mark, name } = {}) {
  const link = go && go !== p.page && !p.editing && p.pages.some((x) => x.id === go);
  return html`<header>${mark ? html`<span class="mark">${icon(mark)}</span>` : nothing}<div class="ttl"><h2>${link ? html`<button class="more" data-go=${go} @click=${() => p.go(go)}>${title}${icon('go')}</button>` : title}</h2>${sub ? html`<small>${sub}</small>` : nothing}</div>${side ?? nothing}${foldButton(p, name || title)}</header>`;
}
export function foldButton(p, title, shut = false) {
  const id = p.at;
  return p.editing || p.bare ? nothing : html`<button class="fold" data-fold=${id} aria-expanded=${!shut} aria-label="${title}: ${shut ? 'open' : 'fold'} this card" @click=${() => p.fold(id)}>${icon('chev')}</button>`;
}
/** A folded card keeps its name and one line of news. */
export function folded(p, id, title, brief = {}) {
  p.at = id;
  return html`<header><div class="ttl"><h2>${brief.title || title}</h2></div><span class="quiet ${brief.bad ? 'bad' : ''}">${brief.text}</span>${foldButton(p, title, true)}</header>`;
}
/** A folded card whose actions stay in reach: one round button each, run by two taps. */
export function quick(p, title, items) {
  return html`<header class="quick-row"><div class="ttl"><h2>${title}</h2></div><div class="quick">${items.map((i) => html`<button class=${classMap({ 'is-armed': p.isArmed(i.entity), 'is-wait': p.waiting(i.entity), [`is-${i.tone}`]: !!i.tone })} data-quick=${i.entity} aria-label=${i.label} title=${i.label} ?disabled=${i.off} @click=${i.tap}>${icon(i.icon)}</button>`)}</div>${foldButton(p, title, true)}</header>`;
}
/** Folded favorites: a round button and a short name each, switched like their tiles (one tap). */
export function favRow(p, list) {
  return html`<header><div class="ttl"><h2>Favorites</h2></div>${quiet(countOn(p, list).text)}${foldButton(p, 'Favorites', true)}</header>
    <div class="favs">${list.map(({ entity, name, short, note, icon: mark }) => {
      const s = p.st(entity), off = K.offline(s), scene = entity.startsWith('scene.'), on = !scene && s?.state === 'on', armed = p.isArmed(entity);
      return button(p, classMap({ 'is-on': on, 'is-off': off, 'is-armed': armed, 'is-wait': p.waiting(entity) }), entity, off ? null : () => p.flip(entity, name),
        html`<span class="mark">${icon(mark)}</span><span>${armed ? 'Tap Again' : short || name}</span>`, { on: scene ? null : on, label: `${name}, ${note}${off ? ', offline' : armed ? ', tap again' : ''}` });
    })}</div>`;
}
/** A card inside a group of cards (one per floor, one per camera). It folds by itself. */
export function panel(p, id, title, brief, draw, cls = '') {
  const shut = p.isFolded(id);
  p.at = id;
  return html`<section class="paper ${shut ? 'shut' : cls}" data-panel=${id} aria-label=${title}>${shut ? folded(p, id, title, brief()) : draw()}</section>`;
}
/** A tap does it, a long press opens the light menu, or Home Assistant's own details of anything that is not a lamp. */
export function button(p, cls, entity, press, inner, { on, label } = {}) {
  const stop = () => clearTimeout(p.press?.timer);                // kept on the element: a redraw may come between press and release
  return html`<button class=${cls} data-entity=${cls === 'hit' ? nothing : entity} aria-pressed=${on == null ? nothing : !!on} aria-label=${label ?? nothing} ?disabled=${!press}
      @pointerdown=${() => { stop(); const h = (p.press = { held: false }); h.timer = setTimeout(() => { h.held = true; p.more(entity); }, HOLD_MS); }} @pointerup=${stop} @pointerleave=${stop} @pointercancel=${stop}
      @contextmenu=${(e) => e.preventDefault()} @click=${() => { stop(); const held = p.press?.held; p.press = null; if (!held) press(); }}>${inner}</button>`;
}
/** One line: a round mark that fills when the thing is on, a name, a detail. */
export function line(p, { entity, name, detail, mark, on, tone, press, label, side, face }) {
  const armed = p.isArmed(entity), cls = { row: true, 'is-on': !!on, 'is-wait': p.waiting(entity), 'is-armed': armed, [`is-${tone}`]: !!tone };
  const inner = html`<span class="mark ${face ? 'face' : ''}">${face ? html`<img src=${p.hass.hassUrl(face)} alt="" @error=${() => p.badPicture(face)}>` : icon(mark)}</span><span class="txt"><b>${name}</b><small>${armed ? 'Tap Again to Confirm' : detail}</small></span>`;
  return html`<div class=${classMap(cls)} data-entity=${entity}>${press ? button(p, 'hit', entity, press, inner, { on, label }) : html`<div class="hit">${inner}</div>`}${side ?? nothing}</div>`;
}
export function slider(p, { entity, now, min = 0, label, commit, show = true }) {
  const value = p.drag.get(entity) ?? now;
  return html`<div class="slide"><input type="range" min=${min} max="100" .value=${live(String(value))} aria-label=${label} style="--v:${((value - min) / (100 - min)) * 100}%"
    @input=${(e) => { p.drag.set(entity, Number(e.target.value)); p.requestUpdate(); }} @change=${(e) => { const v = Number(e.target.value); if (v === now) { p.drag.delete(entity); p.requestUpdate(); } else commit(v); }}>${show ? html`<output>${value}%</output>` : nothing}</div>`;
}
/** A lamp, plug, scene or room as a tile. Dimmable lamps carry their dimmer on the bottom edge. */
export function tile(p, { entity, name, note, icon: mark }, { dim = false } = {}) {
  const s = p.st(entity), off = K.offline(s), scene = entity.startsWith('scene.'), on = !scene && s?.state === 'on', armed = p.isArmed(entity), set = armed && p.armed.data?.brightness_pct;
  const dims = dim && !off && entity.startsWith('light.') && (s.attributes.supported_color_modes || []).some((m) => m !== 'onoff');
  const pct = on ? Math.max(1, Math.round((s.attributes.brightness ?? 255) / 2.55)) : 0, shown = p.drag.get(entity) ?? pct;
  const cls = classMap({ tile: true, 'is-on': on, 'is-off': off, 'is-armed': armed, 'is-wait': p.waiting(entity), dims });
  const word = armed ? (set ? `Tap: ${set}%` : 'Tap Again') : off ? 'Offline' : scene ? '' : dims && (on || p.drag.has(entity)) ? `${shown}%` : on ? 'On' : 'Off';
  return html`<div class=${cls} data-entity=${entity}>${button(p, 'hit', entity, off ? null : () => p.flip(entity, name), html`<span class="mark">${icon(mark)}</span><span class="word">${word}</span><span class="txt"><b>${name}</b>${note ? html`<small>${note}</small>` : nothing}</span>`, { on: scene ? null : on })}
    ${dims ? slider(p, { entity, now: pct, label: `${name} brightness`, show: false, commit: (v) => (v ? p.do(entity, 'light.turn_on', { data: { brightness_pct: v }, name }) : p.do(entity, 'light.turn_off', { name })) }) : nothing}</div>`;
}
/** Equal choices side by side. `armed` is the one waiting for a second tap. */
export function seg(options, value, pick, { label, armed, key = 'opt' } = {}) {
  return html`<div class="seg" role="group" aria-label=${label ?? nothing}>${options.map(([id, text]) => html`<button data-opt="${key}:${id}" class=${armed === id ? 'is-armed' : ''} aria-pressed=${value === id} @click=${() => pick(id)}>${armed === id ? 'Tap Again' : text}</button>`)}</div>`;
}
/** Press and hold: the button fills while held and acts at the end. Enter or Space can be held as well. */
export function holdButton(p, { cls = 'pill', text, label, act, id }) {
  const stop = () => { if (!p.keep) return; clearTimeout(p.keep.timer); p.keep = null; p.requestUpdate(); };
  const start = () => { if (p.keep) return; p.keep = { id, timer: setTimeout(() => { p.keep = null; p.held = Date.now(); act(); p.requestUpdate(); }, KEEP_MS) }; p.fire('haptic', 'warning'); p.requestUpdate(); };
  return html`<button class="${cls} keep ${p.keep?.id === id ? 'is-held' : ''}" data-hold=${id} aria-label="${label}, press and hold" style="--keep:${KEEP_MS}ms"
    @pointerdown=${start} @pointerup=${stop} @pointerleave=${stop} @pointercancel=${stop} @contextmenu=${(e) => e.preventDefault()} @blur=${stop}
    @keydown=${(e) => { if (['Enter', ' '].includes(e.key)) { e.preventDefault(); start(); } }} @keyup=${stop} @click=${() => { if (!(Date.now() - p.held < 800)) p.say(`Press and hold to ${label.toLowerCase()}.`); }}><span>${text}</span></button>`;
}
/** The button of a lock or a door, asking the way dashboard.json says. */
export function doorButton(p, d, v, { cls = 'pill', long = false } = {}) {
  if (!v.action) return nothing;
  const service = K.DOOR_SERVICE[v.action], word = K.human(v.action), label = `${word} the ${d.name.toLowerCase()}`, go = (confirmed) => p.do(d.entity, service, { name: d.name, confirmed });
  if (K.safetyFor(d.entity, p.policy) === 'hold') return holdButton(p, { cls, text: long ? `Hold to ${word}` : word, label, id: d.entity, act: () => go(true) });
  const armed = p.isArmed(d.entity);
  return html`<button class="${cls} ${armed ? 'danger' : ''}" data-door=${v.action} aria-label=${label} @click=${() => go(false)}>${armed ? 'Tap Again' : word}</button>`;
}
/** How many of these are on, in words. */
export function countOn(p, list) { const n = list.filter((l) => p.st(l.entity)?.state === 'on').length; return { n, text: !n ? 'Off' : list.length === 1 ? 'On' : `${n} On` }; }
export const chart = (spec, cls = '') => html`<paper-chart class=${cls} .spec=${spec}></paper-chart>`;
export const legend = (items) => html`<ul class="legend">${items.map(([color, text, dash]) => html`<li><i class=${dash ? 'dash' : ''} style="--c:${color}"></i>${text}</li>`)}</ul>`;
/** While history loads, or when it could not be loaded. */
export const waiting = (got) => html`<p class="quiet blank">${got?.failed ? 'The history could not be loaded.' : 'Loading the history.'}</p>`;
