// History and statistics for the charts. The parsing has no DOM, so node can test it (tests/ui/paper-data.test.mjs).
// Recorded data is read with the viewer's own Home Assistant rights. Nothing is stored here.
export const HOUR = 36e5, DAY = 864e5;
const num = (v) => { const n = Number.parseFloat(v); return Number.isFinite(n) ? n : null; };
const dead = (s) => s === 'unavailable' || s === 'unknown';

/** Rows of Home Assistant's compact history as [time, value] points, clamped to the window and carried on to its end. */
export function points(rows, read, from, to) {
  const out = [];
  for (const r of rows || []) {
    const t = Math.max(from, (r.lu ?? r.lc) * 1000), v = dead(r.s) ? null : read(r);
    if (t > to) break;
    if (out.length && out.at(-1)[0] === t) out.pop();
    out.push([t, v]);
  }
  if (out.length && out.at(-1)[1] != null && out.at(-1)[0] < to) out.push([to, out.at(-1)[1]]);
  return out;
}
/** The value that held at time t. */
export function valueAt(pts, t) {
  let v = null;
  for (const p of pts || []) { if (p[0] > t) break; v = p[1]; }
  return v;
}
export const extent = (...lists) => { const v = lists.flat().map((p) => p[1]).filter((x) => x != null); return v.length ? [Math.min(...v), Math.max(...v)] : null; };

export function parseClimate(got, zones, outdoor, from, to) {
  const at = (k) => (r) => num(r.a?.[k]);
  // In a heat-only or cool-only mode the thermostat has one target, in `temperature`.
  const target = (k, mode) => (r) => num(r.a?.[k]) ?? (r.s === mode ? num(r.a?.temperature) : null);
  return { from, to, zones: Object.fromEntries(zones.map((id) => [id, { temp: points(got[id], at('current_temperature'), from, to), low: points(got[id], target('target_temp_low', 'heat'), from, to), high: points(got[id], target('target_temp_high', 'cool'), from, to) }])),
    outdoor: outdoor ? points(got[outdoor], (r) => num(r.s), from, to) : [] };
}
export async function loadClimate(conn, zones, outdoor, now) {
  const to = +now, from = to - DAY;
  const got = await conn.sendMessagePromise({ type: 'history/history_during_period', start_time: new Date(from).toISOString(), end_time: new Date(to).toISOString(), entity_ids: [...zones, ...(outdoor ? [outdoor] : [])], minimal_response: false, no_attributes: false, significant_changes_only: false });
  return parseClimate(got || {}, zones, outdoor, from, to);
}

export const midnight = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; };
/** Seven days, oldest first: kWh per hour and per source. The running hour is what the meter says now minus the full hours. */
export function parseEnergy(got, sources, live, now) {
  const days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(midnight(now)); d.setDate(d.getDate() - i); days.push({ at: +d, hours: Array.from({ length: 24 }, () => sources.map(() => 0)), total: sources.map(() => 0) }); }
  sources.forEach((s, k) => {
    for (const row of got[s.today] || []) {
      const day = days.find((d) => d.at === midnight(row.start)), v = Math.max(0, row.change || 0);
      if (day) { day.hours[new Date(row.start).getHours()][k] += v; day.total[k] += v; }
    }
    const today = days.at(-1), rest = (live[k] ?? 0) - today.total[k];
    if (rest > 0.0005) { today.hours[new Date(now).getHours()][k] += rest; today.total[k] += rest; }
  });
  return days;
}
export async function loadEnergy(conn, sources, now) {
  const start = new Date(midnight(now)); start.setDate(start.getDate() - 6);
  return (await conn.sendMessagePromise({ type: 'recorder/statistics_during_period', start_time: start.toISOString(), statistic_ids: sources.map((s) => s.today), period: 'hour', types: ['change'], units: { energy: 'kWh' } })) || {};
}
export const toKwh = (s) => { const v = num(s?.state); return v == null ? null : s.attributes?.unit_of_measurement === 'Wh' ? v / 1000 : v; };
export const sum = (list) => list.reduce((a, b) => a + b, 0);

/** Doorbell, motion, lock and garage changes as one list, newest first. A restart repeats old states: those are not news. */
export function parseActivity(got, specs, from) {
  const out = [];
  for (const a of specs) {
    let was = null;
    for (const r of got[a.entity] || []) {
      if (dead(r.s)) continue;
      const known = was !== null, same = r.s === was;
      was = r.s;
      if (same) continue;
      if (a.entity.startsWith('event.')) { const at = Date.parse(r.s); if (at >= from) out.push({ at, text: a.text, icon: a.icon, entity: a.entity }); } else if (known && a.states?.[r.s]) out.push({ at: (r.lc ?? r.lu) * 1000, text: a.states[r.s], icon: a.icon, entity: a.entity });
    }
  }
  return out.sort((x, y) => y.at - x.at);
}
export async function loadActivity(conn, specs, now) {
  const from = +now - DAY;
  return parseActivity((await conn.sendMessagePromise({ type: 'history/history_during_period', start_time: new Date(from).toISOString(), entity_ids: specs.map((s) => s.entity), minimal_response: true, no_attributes: true, significant_changes_only: false })) || {}, specs, from);
}
