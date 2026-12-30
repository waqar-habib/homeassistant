// What a machine is doing, read from Home Assistant's states: no DOM, so node can test it (tests/ui/paper-machines.test.mjs).
import * as K from './core.js?v=1.8.1';

const COLD = 105, HOT = 150;                                      // the oven never reports less than 100 degrees
const num = (s) => { const n = Number.parseFloat(s?.state); return Number.isFinite(n) ? n : null; };
/** One machine as {phase, title, step, minutes, pct, steps, temp, target, level, drawer, open, clean, hint, ...}. A value that is not known is null and is not drawn. */
export function machine(a, states, now) {
  const v = K.applianceView(a, states, now), st = (id) => (id ? states[id] : undefined), on = (id) => st(id)?.state === 'on';
  const paused = v.active && /pause/i.test(v.word), m = { ...v, id: a.id, kind: a.kind, name: a.name, phase: paused ? 'paused' : v.phase, open: on(a.door), minutes: v.minutes ?? null, pct: null, title: v.phase === 'offline' ? 'Offline' : v.phase === 'error' ? 'Needs a Look' : v.word };
  const total = num(st(a.total));
  if (m.minutes != null) { m.end = new Date(now + m.minutes * 6e4); if (total > 0) m.pct = Math.min(1, Math.max(0, 1 - m.minutes / total)); }
  if (v.phase === 'done') m.title = 'Done';
  if (a.kind === 'dishwasher' && m.phase !== 'offline') {
    m.clean = !v.active && (on(a.clean) || v.phase === 'done');
    if (m.clean) { m.phase = 'done'; m.title = 'Clean'; } else if (v.active) {
      const now2 = st(a.steps?.entity)?.state, at = (a.steps?.list || []).findIndex(([, names]) => names.includes(now2));
      m.steps = (a.steps?.list || []).map(([name], i) => ({ name, now: i === at, past: at >= 0 && i < at }));
      if (at >= 0) { m.title = paused ? 'Paused' : K.human(now2); m.pct ??= (at + .5) / m.steps.length; } else m.title = paused ? 'Paused' : v.word === 'Cycle Active' ? 'Running' : v.word;
    }
  }
  if (a.kind === 'oven') {
    const temp = num(st(a.temp)), target = Number(st(a.heater)?.attributes?.temperature), timer = num(st(a.timer));
    Object.assign(m, { temp: temp > COLD ? temp : null, target: v.active && target > 0 ? target : null, hot: temp >= HOT, lit: st(a.light?.entity)?.state === a.light?.on, timer: timer > 0 ? timer * 60 : null });
    if (m.phase === 'idle' && m.hot) m.title = 'Still Hot';
    m.heat = temp == null ? 0 : Math.max(0, Math.min(1, (temp - 100) / 450));
    if (m.target && m.temp) m.pct ??= Math.max(0, Math.min(1, (temp - 100) / (m.target - 100)));
  }
  if (a.kind === 'microwave') { const mode = st(a.mode)?.state; m.mode = v.active && mode && !['Timed', 'No Mode'].includes(mode) ? K.human(mode) : null; if (v.active && !paused) m.title = 'Cooking'; }
  if (a.kind === 'fridge' && m.phase !== 'offline') { m.temps = (a.settings || []).map((x) => num(st(x.entity))); m.title = m.open ? 'Door Open' : 'Door Closed'; if (m.open) m.phase = 'open'; }
  if (a.kind === 'litter' && m.phase !== 'offline') { const [drawer, level] = (a.gauges || []).map((g) => num(st(g.entity))); Object.assign(m, { drawer, level }); if (v.phase === 'idle') m.title = v.word === 'Docked' ? 'Ready' : v.word; }
  return m;
}
export const running = (m) => ['active', 'paused'].includes(m.phase);
/** The one thing worth knowing about a machine that is not running. */
export function short(m) {
  if (running(m)) return m.minutes != null ? K.span(m.minutes) : m.title;
  if (['offline', 'error', 'done', 'open'].includes(m.phase)) return m.title;
  if (m.kind === 'oven' && m.hot) return `${Math.round(m.temp)}°`;
  if (m.kind === 'fridge') return m.temps.every((t) => t != null) ? m.temps.map((t) => `${t}°`).join(' / ') : m.title;
  if (m.kind === 'litter') return m.drawer != null ? `${Math.round(m.drawer)}% Full` : m.title;
  return m.title;
}
/** The buttons that make sense now. One that waits for Remote Start is shown, switched off, so it can say why. */
export function controls(a, m, states) {
  const phase = m.kind === 'dishwasher' && m.phase === 'done' ? 'done' : m.phase;
  return (a.controls || []).filter((c) => c.when.includes(phase)).map((c) => ({ ...c, off: !!c.ready && states[c.ready]?.state !== 'on' }));
}
/** A level with its limit: {name, value, low}. */
export const gauges = (a, states) => (a.gauges || []).map((g) => ({ ...g, value: num(states[g.entity]) })).filter((g) => g.value != null).map((g) => ({ ...g, bad: g.below != null ? g.value < g.below : g.value > g.above }));
