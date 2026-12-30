// Climate: the short card for the overview, the mode rail, one card per floor, and the last 24 hours.
import { html, nothing } from '../lit-3.3.3.js';
import * as K from '../core.js?v=1.7.2';
import { icon } from '../icons.js?v=1.7.2';
import { head, panel, line, seg, chart, legend, waiting, deg } from '../kit.js?v=1.7.2';
import { spark, scale } from '../charts.js?v=1.7.2';
import { loadClimate, valueAt, extent, HOUR, DAY } from '../data.js?v=1.7.2';

const MODES = { heat_cool: 'Auto', heat: 'Heat', cool: 'Cool', off: 'Off' }, COLORS = ['var(--bronze)', 'var(--cool)', 'var(--good)'], OUT = 'var(--terra)';
const inside = (p) => K.average(p.c.climate.map((t) => p.st(t.entity)?.attributes?.current_temperature));
const history = (p) => p.fetch('climate', 5 * 6e4, (conn, now) => loadClimate(conn, p.c.climate.map((t) => t.entity), p.st(p.c.outdoor_temp) ? p.c.outdoor_temp : null, now));
const hours = (from, to) => { const out = [], d = new Date(from); d.setMinutes(0, 0, 0); while (+d <= to) { if (+d >= from && d.getHours() % 3 === 0) out.push([+d, d.toLocaleTimeString('en-US', { hour: 'numeric' }).replace(' ', '').toLowerCase()]); d.setTime(+d + HOUR); } return out; };
const when = (t) => `${new Date(t).toDateString() === new Date().toDateString() ? 'Today' : 'Yesterday'} ${K.clock(new Date(t))}`;
const f1 = (v) => (v == null ? '–' : `${Math.round(v * 10) / 10}°`);

/** Heat and cool steppers. Several taps become one change, sent when the taps stop. */
export function steppers(p, t) {
  const s = p.st(t.entity), now = K.climateTargets(s), band = now && (p.bands[t.entity] || now), [lo, hi] = p.c.climate_limits || [60, 84];
  if (!band) return html`<p class="quiet">${s?.state === 'off' ? 'Switched off.' : 'No target in this mode.'}</p>`;
  const step = (which, d) => {
    const next = K.stepBand(band, which, d, [lo, hi]);
    if (!next) return p.say(`Heat and cool stay at least ${K.BAND_GAP}° apart, between ${lo}° and ${hi}°.`);
    p.bands[t.entity] = next;
    p.fire('haptic', 'selection');
    clearTimeout(p.bands[`${t.entity}:t`]);
    p.bands[`${t.entity}:t`] = setTimeout(async () => {
      const clear = () => { if (p.bands[t.entity] === next) { delete p.bands[t.entity]; p.requestUpdate(); } }, was = K.climateTargets(p.st(t.entity));
      if (!was || (next.low === was.low && next.high === was.high)) return clear();
      await p.do(t.entity, 'climate.set_temperature', { data: K.targetData(next), name: t.name });
      setTimeout(clear, 4000);
    }, 1200);
    p.requestUpdate();
  };
  const one = (which, label, cls) => band[which] == null ? nothing : html`<div class="stepper ${cls}"><button aria-label="${t.name} ${label.toLowerCase()} down" data-step="${which}-" @click=${() => step(which, -1)}>${icon('minus')}</button><span>${label}<b>${Math.round(band[which])}°</b></span><button aria-label="${t.name} ${label.toLowerCase()} up" data-step="${which}+" @click=${() => step(which, 1)}>${icon('plus')}</button></div>`;
  return html`<div class="steps">${one('low', 'Heat', 'heat')}${one('high', 'Cool', 'cool')}</div>`;
}
const floorOf = (p, id) => p.c.climate.find((t) => t.entity.endsWith(`.${id}`));
const held = (p, t) => { const at = K.holdUntil(p.st(t.hold), p.now); return at ? `Held Until ${K.clock(at)}` : ''; };
const brief = (p) => ({ text: p.c.climate.map((t) => deg(p.st(t.entity)?.attributes?.current_temperature)).join(' / ') });

/** Room, targets and outside for one floor, for the big chart. */
export function zoneSpec(p, t, got) {
  const z = got.zones[t.entity], e = extent(z.temp, z.low, z.high, got.outdoor) || [60, 80], s = scale(e[0] - 1, e[1] + 1);
  const rows = [['Room', 'var(--bronze)', z.temp], ['Heat To', 'var(--heat)', z.low], ['Cool To', 'var(--cool)', z.high], ...(got.outdoor.length ? [['Outside', OUT, got.outdoor]] : [])];
  return { from: got.from, to: got.to, xticks: hours(got.from, got.to), step: 9e5, label: `${t.name}, last 24 hours: room between ${f1(extent(z.temp)?.[0])} and ${f1(extent(z.temp)?.[1])}`,
    panels: [{ ...s, fmt: (v) => `${v}°`, series: rows.map(([, color, pts], i) => ({ color, pts, step: i > 0, dash: i === 1 || i === 2 })) }],
    tip: (at) => ({ title: when(at), rows: rows.map(([label, color, pts]) => ({ label, color, value: f1(valueAt(pts, at)) })), dots: rows.map(([, color, pts]) => ({ color, v: valueAt(pts, at) })) }) };
}
export const zoneLegend = (got) => legend([['var(--bronze)', 'Room'], ['var(--heat)', 'Heat To', true], ['var(--cool)', 'Cool To', true], ...(got?.outdoor?.length ? [[OUT, 'Outside']] : [])]);
export const climateHistory = history;

export default {
  climate: {
    title: 'Climate', brief,
    draw: (p) => html`${head(p, 'Climate', nothing, { go: 'climate' })}${p.c.climate.map((t) => {
      const s = p.st(t.entity);
      if (K.offline(s)) return html`<div class="therm">${line(p, { entity: t.entity, name: t.name, mark: 'thermo', tone: 'off', detail: 'Offline' })}</div>`;
      const note = held(p, t) || (s.state === 'heat_cool' ? '' : K.human(s.state));
      return html`<div class="therm" data-entity=${t.entity}><button class="top" aria-label="${t.name}, last 24 hours" @click=${() => p.open({ kind: 'zone', entity: t.entity })}><span class="txt"><b>${t.name}</b>${note ? html`<small>${note}</small>` : nothing}</span><span class="deg">${deg(s.attributes.current_temperature)}</span></button>${steppers(p, t)}</div>`;
    })}`,
  },
  comfort: {
    title: 'House', brief: (p) => ({ text: `${deg(inside(p))} Inside` }),
    draw(p) {
      const out = p.st(p.c.weather)?.attributes?.temperature;
      return html`${head(p, 'House', nothing, { sub: `${p.c.climate.length} Thermostats` })}<div class="big"><b>${deg(inside(p))}</b><small>Average Inside</small>${Number.isFinite(out) ? html`<small>${icon('tree')}Outside ${deg(out)}</small>` : nothing}</div>
        ${p.c.climate.map((t) => {
          const s = p.st(t.entity), modes = Object.entries(MODES).filter(([m]) => s?.attributes?.hvac_modes?.includes(m)), armed = p.isArmed(t.entity) && p.armed.data?.hvac_mode;
          return html`<div class="mode" data-entity=${t.entity}><h3 class="caps">${t.name}${held(p, t) ? html`<span>${held(p, t)}</span>` : nothing}</h3>${K.offline(s) ? html`<p class="quiet">Offline</p>` : seg(modes, s.state, (m) => m !== s.state && p.do(t.entity, 'climate.set_hvac_mode', { data: { hvac_mode: m }, name: t.name }), { label: `${t.name} mode`, armed, key: 'mode' })}</div>`;
        })}<p class="quiet">Changing the mode asks for a second tap.</p>`;
    },
  },
  /** One floor as a widget of its own. With room to spare it adds the last 24 hours. */
  floor: {
    title: (p, id) => { const t = floorOf(p, id); return t ? `${t.name} Climate` : 'Climate'; },
    brief: (p, id) => ({ text: deg(p.st(floorOf(p, id)?.entity)?.attributes?.current_temperature) }),
    draw(p, id) {
      const t = floorOf(p, id), s = p.st(t.entity), roomy = p.box?.h >= 18, got = roomy ? history(p) : null, z = got?.zones?.[t.entity], e = z && extent(z.temp);
      if (K.offline(s)) return html`${head(p, t.name)}<p class="quiet">Offline</p>`;
      return html`${head(p, t.name, html`<button class="read" data-zone=${t.entity} aria-label="${t.name}, last 24 hours" @click=${() => p.open({ kind: 'zone', entity: t.entity })}>${deg(s.attributes.current_temperature)}</button>`, { go: 'climate', sub: held(p, t) || MODES[s.state] || K.human(s.state) })}${steppers(p, t)}
        ${z ? html`<div class="trend">${spark(z.temp, got.from, got.to, [z.low, z.high])}<small>${e ? html`24 h<b>${deg(e[0])}${Math.round(e[0]) === Math.round(e[1]) ? '' : ` to ${deg(e[1])}`}</b>` : ''}</small></div>` : nothing}`;
    },
  },
  zones: {
    title: 'Floors', brief, bare: true,
    draw(p) {
      const got = history(p);
      return html`<div class="group">${p.c.climate.map((t) => panel(p, `zones/${t.entity.split('.')[1]}`, t.name, () => ({ text: deg(p.st(t.entity)?.attributes?.current_temperature) }), () => {
        const s = p.st(t.entity), z = got?.zones?.[t.entity], e = z && extent(z.temp);
        if (K.offline(s)) return html`${head(p, t.name)}<p class="quiet">Offline</p>`;
        return html`${head(p, t.name, html`<button class="round chip" data-zone=${t.entity} aria-label="${t.name}, last 24 hours" @click=${() => p.open({ kind: 'zone', entity: t.entity })}>${icon('bars')}</button>`, { sub: held(p, t) || MODES[s.state] || K.human(s.state) })}
          <div class="now">${deg(s.attributes.current_temperature)}</div>${steppers(p, t)}
          ${z ? html`<div class="trend">${spark(z.temp, got.from, got.to, [z.low, z.high])}<small>${e ? html`24 h<b>${deg(e[0])}${Math.round(e[0]) === Math.round(e[1]) ? '' : ` to ${deg(e[1])}`}</b>` : ''}</small></div>` : nothing}`;
      }, 'zone'))}</div>`;
    },
  },
  climate24: {
    title: 'Last 24 Hours', brief,
    draw(p) {
      const got = history(p), title = head(p, 'Last 24 Hours', nothing);
      if (!got || got.failed) return html`${title}${waiting(got)}`;
      const rows = [...p.c.climate.map((t, i) => [t.name, COLORS[i % 3], got.zones[t.entity].temp, false]), ...(got.outdoor.length ? [['Outside', OUT, got.outdoor, true]] : [])];
      const e = extent(...rows.map((r) => r[2])) || [60, 80], s = scale(e[0] - 1, e[1] + 1);
      return html`${title}${legend(rows.map(([n, c]) => [c, n]))}${chart({ from: got.from, to: got.to, xticks: hours(got.from, got.to), step: 9e5, label: `Temperatures, last 24 hours, between ${f1(e[0])} and ${f1(e[1])}`,
        panels: [{ ...s, fmt: (v) => `${v}°`, series: rows.map(([, color, pts, step]) => ({ color, pts, step })) }],
        tip: (at) => ({ title: when(at), rows: rows.map(([label, color, pts]) => ({ label, color, value: f1(valueAt(pts, at)) })), dots: rows.map(([, color, pts]) => ({ color, v: valueAt(pts, at) })) }) })}
        ${p.st(p.c.outdoor_temp) && got.outdoor.length && got.outdoor[0][0] - got.from > DAY / 4 ? html`<p class="quiet">Outside is recorded since ${K.clock(new Date(got.outdoor[0][0]))}.</p>` : nothing}`;
    },
  },
};
