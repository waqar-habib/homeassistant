// Energy: what the metered appliances used, by hour and by day. Only real meters: sources come from dashboard.json.
import { html } from '../lit-3.3.3.js';
import * as K from '../core.js?v=1.5.1';
import { icon } from '../icons.js?v=1.5.1';
import { head, seg, chart, legend, waiting, quiet } from '../kit.js?v=1.5.1';
import { scale } from '../charts.js?v=1.5.1';
import { loadEnergy, parseEnergy, toKwh, sum, HOUR } from '../data.js?v=1.5.1';

const COLORS = { green: 'var(--good)', bronze: 'var(--bronze)', slate: 'var(--cool)', terra: 'var(--terra)' };
const kwh = (v) => `${v < 10 ? v.toFixed(2).replace(/0$/, '') : v.toFixed(1)} kWh`;
const src = (p) => K.energySources(p.c).map((s) => ({ ...s, color: COLORS[s.color] || COLORS.slate }));
function days(p) {
  const got = p.fetch('energy', 10 * 6e4, (conn, now) => loadEnergy(conn, src(p), now));
  if (!got || got.failed) return { wait: waiting(got) };
  return { days: parseEnergy(got, src(p), src(p).map((s) => toKwh(p.st(s.today))), +p.now) };
}
const today = (p) => sum(src(p).map((s) => toKwh(p.st(s.today)) ?? 0));
const picked = (p) => Math.min(6, Math.max(0, p.day ?? 6));
const nameOf = (i, at) => (i === 6 ? 'Today' : i === 5 ? 'Yesterday' : new Date(at).toLocaleDateString('en-US', { weekday: 'long' }));
const cumulative = (d) => { let t = 0; return d.hours.map((h) => (t += sum(h))); };
const brief = (p) => ({ text: `${kwh(today(p))} Today` });

export default {
  energy_day: {
    title: 'By the Hour', brief,
    draw(p) {
      const list = src(p), { days: ds, wait } = days(p), i = picked(p);
      const pick = seg([[5, 'Yesterday'], [6, 'Today']], i, (d) => p.pickDay(d), { label: 'Day', key: 'day' });
      if (wait) return html`${head(p, 'By the Hour', pick)}${wait}`;
      const d = ds[i], hour = i === 6 ? p.now.getHours() : 23, run = cumulative(d), rest = ds.slice(0, 6).filter((x) => x !== d && sum(x.total) > 0).map(cumulative), usual = d.hours.map((_, h) => (rest.length ? K.average(rest.map((r) => r[h])) : null));
      const at = (h) => { const x = new Date(d.at); x.setHours(h); return +x; }, from = at(0), to = at(24), one = scale(0, Math.max(.1, ...d.hours.map(sum)), 3), two = scale(0, Math.max(.5, ...run, ...usual.filter(Boolean)), 3);
      const bars = list.map((s, k) => ({ kind: 'bars', color: s.color, bars: d.hours.map((h, x) => ({ from: at(x), to: at(x + 1), lo: sum(h.slice(0, k)), hi: sum(h.slice(0, k + 1)) })).filter((b) => b.hi > b.lo) }));
      return html`${head(p, i > 4 ? 'By the Hour' : nameOf(i, d.at), pick)}
        ${legend([...list.map((s) => [s.color, s.name]), ['var(--ink)', 'So Far'], ...(rest.length ? [['var(--ink-2)', 'Usual', true]] : [])])}
        ${chart({ from, to, now: i === 6 ? +p.now : undefined, step: HOUR, label: `${nameOf(i, d.at)}: ${kwh(sum(d.total))}`, xticks: [0, 3, 6, 9, 12, 15, 18, 21].map((h) => [at(h), `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`]),
          panels: [{ ...one, size: 1.5, fmt: (v) => v, series: bars }, { ...two, fmt: (v) => v, title: 'Added Up, kWh', series: [{ color: 'var(--ink-2)', dash: true, pts: usual.map((v, h) => [at(h + 1), v]) }, { color: 'var(--ink)', fill: true, pts: [[from, 0], ...run.slice(0, hour + 1).map((v, h) => [Math.min(at(h + 1), i === 6 ? +p.now : to), v])] }] }],
          tip: (t) => { const h = Math.max(0, Math.min(hour, Math.floor((t - from) / HOUR))); return { at: Math.min(at(h) + HOUR / 2, i === 6 ? +p.now : to), title: `${nameOf(i, d.at)}, ${K.clock(new Date(at(h)))} to ${K.clock(new Date(at(h + 1)))}`, rows: [...list.map((s, k) => ({ label: s.name, color: s.color, value: `${Math.round(d.hours[h][k] * 1000)} Wh` })), { label: 'So Far', color: 'var(--ink)', value: kwh(run[h]) }, ...(usual[h] == null ? [] : [{ label: 'Usual', color: 'var(--ink-2)', value: kwh(usual[h]) }])], dots: [] }; } }, 'tall')}`;
    },
  },
  energy_week: {
    title: 'Last 7 Days', brief,
    draw(p) {
      const list = src(p), { days: ds, wait } = days(p), i = picked(p), title = head(p, 'Last 7 Days', quiet('Tap a Day'), { sub: 'kWh' });
      if (wait) return html`${title}${wait}`;
      const top = Math.max(.1, ...ds.map((d) => sum(d.total)));
      return html`${title}<div class="week">${ds.map((d, k) => html`<button data-day=${k} aria-pressed=${k === i} aria-label="${nameOf(k, d.at)}, ${kwh(sum(d.total))}" @click=${() => p.pickDay(k)}><b>${sum(d.total).toFixed(1)}</b><span class="stack">${list.map((s, n) => html`<i style="height:${(d.total[n] / top) * 100}%;background:${s.color}"></i>`).reverse()}</span><small>${k === 6 ? 'Today' : new Date(d.at).toLocaleDateString('en-US', { weekday: 'short' })}</small></button>`)}</div>`;
    },
  },
  energy_now: {
    title: 'Today', brief,
    draw(p) {
      const list = src(p), month = sum(list.map((s) => toKwh(p.st(s.month)) ?? 0)), last = sum(list.map((s) => toKwh(p.st(s.last_month)) ?? 0));
      const row = (name, value, mark) => html`<div class="fact"><b>${mark ? icon(mark) : ''}${name}</b><span>${value}</span></div>`;
      return html`${head(p, 'Today')}<div class="big left"><b>${kwh(today(p)).split(' ')[0]}</b><small>kWh, Metered Appliances</small></div>
        ${list.map((s) => { const s0 = p.st(s.today); return row(s.name, K.offline(s0) ? 'Offline' : kwh(toKwh(s0) ?? 0), s.icon); })}
        <h3 class="caps">This Month</h3>${list.map((s) => row(s.name, kwh(toKwh(p.st(s.month)) ?? 0)))}${row('Together', kwh(month))}${last ? row('Last Month', kwh(last)) : ''}
        <p class="quiet">Only these appliances report their use. The rest of the house has no meter in Home Assistant.</p>`;
    },
  },
};
