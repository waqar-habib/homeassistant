// Charts: <paper-chart> with a line you drag to read the values, and small sparklines. SVG only, no library.
import { LitElement, html, svg, css, nothing } from './lit-3.3.3.js';

/** SVG path for [time, value] points. A missing value breaks the line; `step` holds each value until the next one. */
export function path(pts, x, y, step) {
  let d = '', pen = false, last = 0;
  for (const [t, v] of pts) {
    const px = x(t).toFixed(1);
    if (v == null) { if (pen && step) d += `H${px}`; pen = false; continue; }
    const py = y(v).toFixed(1);
    d += pen ? (step ? `H${px}V${py}` : `L${px} ${py}`) : `M${px} ${py}`;
    pen = true; last = py;
  }
  return last === 0 ? '' : d;
}
export function spark(pts, from, to, band) {
  const v = [...pts, ...(band || []).flat()].map((p) => p[1]).filter((n) => n != null);
  if (pts.filter((p) => p[1] != null).length < 2) return html`<div class="spark none"></div>`;
  const lo = Math.min(...v) - .5, hi = Math.max(...v) + .5, x = (t) => ((t - from) / (to - from)) * 200, y = (n) => 44 - ((n - lo) / (hi - lo)) * 44;
  return html`<svg class="spark" viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true">${(band || []).map((b, i) => svg`<path class=${i ? 'hi' : 'lo'} d=${path(b, x, y, true)} />`)}<path class="val" d=${path(pts, x, y)} /></svg>`;
}

const PAD = { l: 44, r: 12, t: 8, b: 26 }, SPLIT = 22;
export class PaperChart extends LitElement {
  static properties = { spec: { attribute: false }, _w: { state: true }, _h: { state: true }, _at: { state: true } };
  static styles = css`
    :host { display: block; position: relative; min-height: 180px; touch-action: pan-y; cursor: crosshair; user-select: none; -webkit-user-select: none; font-size: .82em; border-radius: 12px; }
    :host(:focus-visible) { outline: 2px solid var(--accent-ink); outline-offset: 2px; }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    path { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
    .grid { stroke: var(--line); stroke-width: 1; } .zero { stroke: var(--ink-3); }
    text { fill: var(--ink-2); font: 400 1em var(--sans); font-variant-numeric: tabular-nums; } text.cap { font-weight: 600; }
    .tip { position: absolute; top: 4px; pointer-events: none; min-width: 9.5em; padding: 9px 12px; border-radius: 12px; background: var(--raised); color: var(--ink); box-shadow: 0 0 0 1px var(--line), 0 8px 24px rgba(var(--shade), .22); font-size: 1.05em; line-height: 1.55; font-variant-numeric: tabular-nums; }
    .tip b { font-weight: 650; } .tip div { display: flex; align-items: center; gap: 7px; white-space: nowrap; } .tip .t { color: var(--ink-2); }
    .tip i { width: .62em; height: .62em; border-radius: 50%; flex: none; }`;
  connectedCallback() {
    super.connectedCallback();
    this.tabIndex = 0; this.setAttribute('role', 'img');
    this._ro = new ResizeObserver(([e]) => requestAnimationFrame(() => { this._w = Math.round(e.contentRect.width); this._h = Math.round(e.contentRect.height); }));
    this._ro.observe(this);
    const at = (e) => this._move(e.clientX);
    this.onpointerdown = (e) => { at(e); try { this.setPointerCapture(e.pointerId); } catch { /* a synthetic pointer */ } };
    this.onpointermove = (e) => { if (e.pointerType === 'mouse' || e.buttons) at(e); };
    // Safari also sends "leave" when a drag ends inside the chart: only a pointer that is really outside clears the reading.
    this.onpointerleave = (e) => { const b = this.getBoundingClientRect(), inside = e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom; if (e.pointerType === 'mouse' && !inside) this._at = null; };
    this.onblur = () => (this._at = null);
    this.onkeydown = (e) => {
      const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key], { from, to, step = (to - from) / 48 } = this.spec;
      if (!dir) return;
      e.preventDefault(); e.stopPropagation();
      this._at = Math.max(from, Math.min(this.spec.now ?? to, (this._at ?? this.spec.now ?? to) + dir * step));
    };
  }
  disconnectedCallback() { super.disconnectedCallback(); this._ro.disconnect(); }
  _move(clientX) {
    const { from, to, now = to } = this.spec, b = this.getBoundingClientRect(), f = (clientX - b.left - PAD.l) / (b.width - PAD.l - PAD.r);
    this._at = Math.max(from, Math.min(now, from + f * (to - from)));
  }
  render() {
    const s = this.spec, W = this._w, H = this._h;
    if (!s || !W || !H) return nothing;
    this.setAttribute('aria-label', s.label);
    const { from, to, panels } = s, x = (t) => PAD.l + ((t - from) / (to - from)) * (W - PAD.l - PAD.r);
    const room = H - PAD.t - PAD.b - SPLIT * (panels.length - 1), all = panels.reduce((a, p) => a + (p.size || 1), 0);
    let top = PAD.t;
    const drawn = panels.map((p) => { const h = (room * (p.size || 1)) / all, t0 = top; top += h + SPLIT; return { ...p, t0, h, y: (v) => t0 + h - ((v - p.lo) / (p.hi - p.lo)) * h }; });
    // Too many time labels for a phone: keep every second one.
    const fits = Math.max(1, Math.ceil((s.xticks.length * 46) / (W - PAD.l - PAD.r)));
    const tip = this._at == null ? null : s.tip(this._at), tx = tip && x(tip.at ?? this._at);
    return html`<svg aria-hidden="true">
        ${drawn.map((p) => svg`${p.ticks.map((v) => svg`<line class="grid ${v === 0 ? 'zero' : ''}" x1=${PAD.l} x2=${W - PAD.r} y1=${p.y(v)} y2=${p.y(v)} /><text x=${PAD.l - 8} y=${p.y(v) + 4} text-anchor="end">${p.fmt(v)}</text>`)}
          ${p.series.map((q) => this._series(q, p, x, from))}${p.title ? svg`<text class="cap" x=${PAD.l + 4} y=${p.t0 - 6}>${p.title}</text>` : nothing}`)}
        ${s.now && s.now < to ? svg`<line x1=${x(s.now)} x2=${x(s.now)} y1=${PAD.t} y2=${H - PAD.b} style="stroke:var(--accent);stroke-width:1.5" />` : nothing}
        ${s.xticks.filter((_, i) => i % fits === 0).map(([t, label]) => svg`<text x=${Math.min(x(t), W - PAD.r)} y=${H - 6} text-anchor=${x(t) > W - 40 ? 'end' : x(t) < PAD.l + 8 ? 'start' : 'middle'}>${label}</text>`)}
        ${tip ? svg`<line x1=${tx} x2=${tx} y1=${PAD.t} y2=${H - PAD.b} style="stroke:var(--ink-2);stroke-dasharray:3 4" />${(tip.dots || []).map((d) => (d.v == null ? nothing : svg`<circle cx=${tx} cy=${drawn[d.panel || 0].y(d.v)} r="5" style="fill:${d.color};stroke:var(--raised);stroke-width:2" />`))}` : nothing}</svg>
      ${tip ? html`<div class="tip" role="status" style=${tx < W / 2 ? `left:${tx + 14}px` : `right:${W - tx + 14}px`}><div class="t">${tip.title}</div>${tip.rows.map((r) => html`<div><i style="background:${r.color}"></i>${r.label} <b>${r.value}</b></div>`)}</div>` : nothing}`;
  }
  _series(q, p, x, from) {
    if (q.kind === 'bars') return q.bars.map((b) => svg`<rect x=${x(b.from) + 1} width=${Math.max(1, x(b.to) - x(b.from) - 2)} y=${p.y(b.hi)} height=${Math.max(0, p.y(b.lo) - p.y(b.hi))} rx="2" style="fill:${q.color}" />`);
    const d = path(q.pts, x, p.y, q.step);
    if (!d) return nothing;
    const own = q.pts.filter((o) => o[1] != null);
    return svg`${q.fill ? svg`<path d="${d}L${x(own.at(-1)[0])} ${p.y(p.lo)}L${x(Math.max(from, own[0][0]))} ${p.y(p.lo)}Z" style="fill:${q.color};opacity:.16;stroke:none" />` : nothing}<path d=${d} style="stroke:${q.color};${q.dash ? 'stroke-dasharray:5 5;stroke-width:1.6' : ''}" />`;
  }
}
if (!customElements.get('paper-chart')) customElements.define('paper-chart', PaperChart);

/** Round steps for a scale. */
export function scale(lo, hi, want = 4) {
  const raw = (hi - lo || 1) / want, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw - 1e-9);
  const a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step, ticks = [];
  for (let v = a; v <= b + step / 1e3; v += step) ticks.push(Number(v.toFixed(6)));
  return { lo: a, hi: ticks.at(-1), ticks };
}
