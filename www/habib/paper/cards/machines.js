// Appliances: the widget with what runs first, and one card per machine with its picture, levels and buttons.
import { html, nothing } from '../lit-3.3.3.js';
import * as K from '../core.js?v=1.8.2';
import * as M from '../machines.js?v=1.8.2';
import { icon } from '../icons.js?v=1.8.2';
import { art } from '../art.js?v=1.8.2';
import { head, quiet } from '../kit.js?v=1.8.2';
import { toKwh } from '../data.js?v=1.8.2';

const view = (p, a) => M.machine(a, p.hass.states, +p.now);
const all = (p) => p.c.appliances.map((a) => [a, view(p, a)]);
const kwh = (v) => `${v < 10 ? v.toFixed(1) : Math.round(v)} kWh`;
const open = (p, a) => () => p.open({ kind: 'widget', id: K.machineId(a) });
const tone = (m) => (['error', 'open'].includes(m.phase) ? 'bad' : m.phase === 'done' ? 'good' : '');
const finish = (m) => (m.end && m.phase === 'active' ? `Done at ${K.clock(m.end)}` : '');
/** One line per machine: what is low, full or asks for something. */
const warnings = (p) => p.c.appliances.map((a) => [a, [...M.gauges(a, p.hass.states).filter((g) => g.bad).map((g) => `${g.name} ${Math.round(g.value)}%`), ...(a.checks || []).filter((c) => p.st(c.entity)?.state === c.bad).map((c) => `${c.name}: ${c.words[c.bad]}`)].join(', ')]).filter(([, text]) => text);

/** A level as a bar that names its limit by turning red. */
const gauge = (g) => html`<div class="lvl ${g.bad ? 'bad' : ''}"><b>${g.name}</b><span>${Math.round(g.value)}%</span><div class="meter ${g.bad ? 'bad' : ''}" role="meter" aria-label=${g.name} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(g.value)}><i style="width:${Math.max(3, Math.min(100, g.value))}%"></i></div></div>`;
const steps = (list) => html`<ol class="stages">${list.map((s) => html`<li class=${s.now ? 'here' : s.past ? 'past' : ''} aria-current=${s.now ? 'step' : nothing}><i></i>${s.name}</li>`)}</ol>`;
/** Energy as two bars to compare. A tap changes between days and months. */
function energy(p, a) {
  if (!a.energy) return nothing;
  const month = p.span?.[a.id] === 'month', rows = month ? [['This Month', a.energy.month], ['Last Month', a.energy.last_month]] : [['Today', a.energy.today], ['Yesterday', a.energy.yesterday]], v = rows.map(([n, id]) => [n, toKwh(p.st(id)) ?? 0]), top = Math.max(.05, ...v.map((x) => x[1]));
  return html`<button class="use" data-energy=${a.id} aria-label="Energy, ${v.map(([n, x]) => `${n} ${kwh(x)}`).join(', ')}. Show ${month ? 'days' : 'months'}" @click=${() => { p.span = { ...p.span, [a.id]: month ? 'day' : 'month' }; p.requestUpdate(); }}>${v.map(([n, x], i) => html`<span>${n}</span><i class=${i ? 'was' : ''} style="--w:${((x / top) * 100).toFixed(1)}%"></i><b>${kwh(x)}</b>`)}</button>`;
}
function buttons(p, a, m, roomy) {
  const list = M.controls(a, m, p.hass.states), rule = (c) => K.machineRules([{ controls: [c] }])[0], wait = roomy && list.some((c) => c.off);
  const run = (c) => async () => { const r = rule(c); if (await p.do(c.entity, r.service, { data: K.machineData(r), name: a.name, wait: false })) p.say(`${a.name}: ${c.name} Sent.`); };
  const armed = (c) => p.isArmed(c.entity) && JSON.stringify(p.armed.data) === JSON.stringify(K.machineData(rule(c)));
  const light = a.light && !K.offline(p.st(a.light.entity)) ? html`<button class="pill" data-light=${a.id} aria-pressed=${!!m.lit} @click=${() => p.do(a.light.entity, 'select.select_option', { data: { option: m.lit ? a.light.off : a.light.on }, name: `${a.name} Light` })}>${icon('bulb')}Light ${m.lit ? 'On' : 'Off'}</button>` : nothing;
  if (!list.length && light === nothing) return nothing;
  return html`<div class="acts">${light}${list.map((c) => html`<button class="pill ${armed(c) ? 'danger' : c.off ? 'idle' : ''}" data-act="${a.id}:${c.name}" aria-label=${c.off ? `${c.name}, needs Remote Start` : nothing} @click=${run(c)}>${armed(c) ? 'Tap Again' : c.name}</button>`)}</div>${wait ? html`<p class="quiet hint">Switch on Remote Start at the ${a.name.toLowerCase()} to start it from here.</p>` : nothing}`;
}
/** A temperature setting: plus and minus only change the number here, Set sends it. */
function setting(p, a, x) {
  const s = p.st(x.entity), was = Number.parseFloat(s?.state), draft = p.drafts[x.entity], v = draft ?? was, { min, max } = s?.attributes || {}, changed = draft != null && draft !== was;
  if (K.offline(s) || !Number.isFinite(was)) return html`<div class="fact"><b>${x.name}</b><span>Offline</span></div>`;
  const step = (d) => () => { const next = v + d; if (next < min || next > max) return p.say(`${x.name} goes from ${min}° to ${max}°.`); p.setDraft(x.entity, next); };
  return html`<div class="set ${changed ? 'is-new' : ''}" data-setting=${x.entity}><div class="stepper"><button aria-label="${x.name} colder" data-step="-" @click=${step(-1)}>${icon('minus')}</button><span>${x.name}<b>${v}°</b></span><button aria-label="${x.name} warmer" data-step="+" @click=${step(1)}>${icon('plus')}</button></div>
    ${changed ? html`<button class="pill strong" data-set=${x.entity} @click=${async () => { if (await p.do(x.entity, 'number.set_value', { data: { value: v }, name: x.name, confirmed: true, wait: false })) p.say(`${x.name}: ${v}° Sent.`); }}>Set to ${v}°</button>` : nothing}</div>`;
}
function facts(p, a, m) {
  const row = (name, value, bad) => html`<div class="fact ${bad ? 'hot' : ''}"><b>${name}</b><span class=${bad ? 'bad' : ''}>${value}</span></div>`, out = [];
  if (a.kind === 'oven' && m.timer) out.push(row('Kitchen Timer', K.span(m.timer)));
  if (a.kind !== 'fridge' && a.door) out.push(row('Door', m.open ? 'Open' : 'Closed'));
  for (const c of a.checks || []) { const v = p.st(c.entity)?.state; out.push(row(c.name, c.words[v] || 'Not Known', v === c.bad)); }
  for (const f of a.facts || []) { const s = p.st(f.entity), n = Number.parseFloat(s?.state); if (Number.isFinite(n)) out.push(row(f.name, `${f.exact ? Math.round(n * 10) / 10 : Math.round(n).toLocaleString('en-US')}${f.exact && s.attributes.unit_of_measurement ? ` ${s.attributes.unit_of_measurement}` : ''}`)); }
  return out.length ? html`<div class="pairs">${out}</div>` : nothing;
}
/** The words beside the picture: the largest is what one wants to know first. */
function reading(m) {
  const big = m.kind === 'oven' && m.temp ? `${Math.round(m.temp)}°` : m.minutes != null && M.running(m) ? K.span(m.minutes) : m.title;
  const sub = m.kind === 'oven' && m.temp ? [m.title, m.target ? `Set to ${Math.round(m.target)}°` : '', m.minutes != null ? `${K.span(m.minutes)} Left` : ''] : m.minutes != null && M.running(m) ? [m.title, finish(m)] : m.clean ? ['Ready to Unload'] : m.phase === 'done' ? ['Ready to Empty'] : [];
  return html`<div class="says"><b class="${tone(m)} ${/\d/.test(big) ? 'num' : ''}">${big}</b>${[...sub, m.mode].filter(Boolean).map((x) => html`<small>${x}</small>`)}</div>`;
}
function card(p, a, title = a.name) {
  const m = view(p, a), levels = M.gauges(a, p.hass.states), roomy = !p.box || p.box.h >= 20, round = ['washer', 'dryer'].includes(a.kind);   // a drum has its progress around it
  if (m.phase === 'offline') return html`${head(p, title, html`<span class="quiet bad">Offline</span>`)}<div class="mach">${art(m)}<div class="says"><b>No Answer</b></div></div>`;
  return html`${head(p, title)}${p.box && !p.editing ? html`<button class="mach" data-more=${a.id} aria-label="${a.name}, all details" @click=${open(p, a)}>${art(m)}${reading(m)}</button>` : html`<div class="mach">${art(m)}${reading(m)}</div>`}${m.steps ? steps(m.steps) : nothing}${m.pct != null && !m.steps && !round ? html`<div class="bar" role="progressbar" aria-label="${a.name} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(m.pct * 100)}><i style="width:${(m.pct * 100).toFixed(1)}%"></i></div>` : nothing}
    ${(a.settings || []).length ? html`<div class="sets">${a.settings.map((x) => setting(p, a, x))}</div>` : nothing}${buttons(p, a, m, roomy)}${levels.length ? html`<div class="lvls">${levels.map(gauge)}</div>` : nothing}${roomy ? energy(p, a) : nothing}${roomy || a.checks ? facts(p, a, m) : nothing}`;
}
const byId = (p, id) => p.c.appliances.find((a) => a.id === id), litter = (p) => p.c.appliances.find((a) => a.kind === 'litter');
const brief = (p, a) => { const m = view(p, a); return { text: M.short(m), bad: tone(m) === 'bad' }; };

export default {
  appliance: { title: (p, id) => byId(p, id)?.name, brief: (p, id) => brief(p, byId(p, id)), draw: (p, id) => card(p, byId(p, id)) },
  litter: { title: 'Litter Box', brief: (p) => brief(p, litter(p)), draw: (p) => card(p, litter(p), litter(p).title) },
  appliances: {
    title: 'Appliances',
    brief(p) { const list = all(p), on = list.filter(([, m]) => M.running(m)), bad = list.filter(([, m]) => m.phase === 'error'), done = list.filter(([, m]) => m.phase === 'done'); return { text: bad.length ? `${bad[0][0].name} Needs a Look` : on.length ? on.map(([a, m]) => `${a.name} ${m.minutes != null ? K.span(m.minutes) : 'On'}`).join(', ') : done.length ? done.map(([a]) => `${a.name} Done`).join(', ') : 'All Idle', bad: bad.length > 0 }; },
    draw(p) {
      const list = all(p), front = list.filter(([, m]) => M.running(m) || ['done', 'error'].includes(m.phase)), rest = list.filter((x) => !front.includes(x)), n = list.filter(([, m]) => M.running(m)).length, warn = warnings(p);
      return html`${head(p, 'Appliances', quiet(n ? `${n} Running` : 'All Idle'), { go: 'appliances' })}
        ${front.map(([a, m]) => html`<button class="ap" data-machine=${a.id} @click=${open(p, a)}>${art(m)}<span class="txt"><b>${a.name}</b><small class=${tone(m)}>${m.clean ? 'Clean, Ready to Unload' : [m.title, finish(m)].filter(Boolean).join(', ')}</small>${m.pct != null ? html`<span class="bar"><i style="width:${(m.pct * 100).toFixed(1)}%"></i></span>` : nothing}</span>${m.minutes != null && M.running(m) ? html`<span class="time">${K.span(m.minutes)}</span>` : nothing}</button>`)}
        ${rest.length ? html`<div class="park">${rest.map(([a, m]) => html`<button data-machine=${a.id} aria-label="${a.name}: ${M.short(m)}" @click=${open(p, a)}>${art(m)}<b>${a.name}</b><small class=${tone(m)}>${M.short(m)}</small></button>`)}</div>` : nothing}
        ${warn.map(([a, text]) => html`<button class="warnline" data-machine=${a.id} @click=${open(p, a)}>${icon('alert')}<span>${text}</span></button>`)}`;
    },
  },
};
