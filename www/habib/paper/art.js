// The machines, drawn: each picture shows what the machine is doing. Movement stops for people who ask for less of it (styles.js).
import { html, svg, nothing } from './lit-3.3.3.js';

const R = 27, ROUND = 2 * Math.PI * R;
const ring = (pct) => svg`<circle class="r0" cx="50" cy="57" r=${R}/>${pct == null ? nothing : svg`<circle class="r1" cx="50" cy="57" r=${R} transform="rotate(-90 50 57)" stroke-dasharray="${(pct * ROUND).toFixed(1)} ${ROUND.toFixed(1)}"/>`}`;
const tick = (x, y, k = 1) => svg`<path class="tick" transform="translate(${x} ${y}) scale(${k})" d="M-9 0l6 6L9-7"/>`;
const box = svg`<rect class="body" x="14" y="7" width="72" height="87" rx="9"/>`;
const busy = (m) => m.phase === 'active';

function drum(m, water) {
  const on = busy(m), held = m.phase === 'paused';
  return svg`${box}<path class="ln" d="M14 23h72"/><circle class="ln" cx="24" cy="15" r="2.6"/><path class="ln" d="M36 15h${on || held ? 0 : 16}"/>${on || held ? svg`<rect class="lamp" x="34" y="11.500" width="20" height="7" rx="3.500"/>` : nothing}
    ${ring(m.pct)}<circle class="pane ${on && !water ? 'warm' : ''}" cx="50" cy="57" r="21"/>
    ${on || held ? svg`${water ? svg`<path class="water" d="M30 61c5-3 8 3 13 0s8-3 13 0 8 3 13.500 0A21 21 0 0 1 30 61z"/>` : svg`<path class="heat" d="M40 50c-3 4 3 7 0 12M50 48c-3 4 3 8 0 13M60 50c-3 4 3 7 0 12"/>`}
      <g class=${on ? 'spin' : ''}><circle class="none" cx="50" cy="57" r="21"/><path class="c1" d="M38 52c4-5 10-4 11 1s-6 8-10 5-3-4-1-6z"/><path class="c2" d="M55 62c5-3 10 0 8 5s-8 5-11 2 0-5 3-7z"/><path class="c3" d="M53 44c4-1 8 2 7 5s-6 3-8 1-2-5 1-6z"/></g>` : m.phase === 'done' ? tick(50, 57, 1.2) : svg`<path class="ln soft" d="M38 50a14 14 0 0 1 9-7"/>`}`;
}
const ART = {
  washer: (m) => drum(m, true),
  dryer: (m) => drum(m, false),
  dishwasher(m) {
    const on = busy(m), run = on || m.phase === 'paused', plate = (x) => svg`<path class=${m.clean ? 'dish clean' : 'dish'} d="M${x} 62V46a7 9 0 0 1 0-1a7 9 0 0 1 0 17"/>`;
    return svg`${box}<path class="ln" d="M14 21h72"/><path class="ln" d="M42 14h16"/>${run ? svg`<circle class="lamp" cx="24" cy="14" r="2.800"/>` : nothing}
      <rect class="pane" x="22" y="29" width="56" height="57" rx="6"/>${[33, 44, 55, 66].map(plate)}<path class="ln" d="M27 66h46"/>
      ${run ? svg`<g class=${on ? 'sway' : ''}><rect class="arm" x="32" y="76" width="36" height="3.500" rx="1.700"/></g>${on ? svg`<path class="drops" d="M36 72v-4M44 73v-6M52 72v-4M60 73v-6M66 72v-4"/><path class="drops late" d="M32 42v-4M48 40v-5M62 41v-4M72 44v-4"/>` : nothing}` : svg`<path class="ln soft" d="M32 78h36"/>`}
      ${m.clean ? svg`<path class="shine" d="M72 30l1.800 4.700 4.700 1.800-4.700 1.800L72 43l-1.800-4.700-4.700-1.800 4.700-1.800zM30 32l1.200 3.100 3.100 1.200-3.100 1.200L30 40.600l-1.200-3.100-3.100-1.200 3.100-1.200z"/>` : nothing}`;
  },
  oven(m) {
    const on = busy(m) || m.phase === 'paused';
    return svg`${box}<path class="ln" d="M14 25h72"/>${[24, 34, 66, 76].map((x) => svg`<circle class="ln" cx=${x} cy="16" r="3.200"/>`)}<rect class=${on ? 'lamp' : 'pane'} x="42" y="12" width="16" height="8" rx="2.500"/><path class="ln" d="M26 33h48"/>
      <rect class="pane" x="23" y="40" width="54" height="42" rx="5"/><rect class="fire" x="23" y="40" width="54" height="42" rx="5" style="opacity:${on || m.hot ? (.18 + m.heat * .75).toFixed(2) : 0}"/>${m.lit ? svg`<rect class="light" x="23" y="40" width="54" height="42" rx="5"/>` : nothing}
      <path class="ln" d="M23 66h54"/>${on || m.hot ? svg`<path class="heat ${on ? 'rise' : ''}" d="M38 60c-3-4 3-6 0-11M50 60c-3-4 3-6 0-11M62 60c-3-4 3-6 0-11"/>` : nothing}`;
  },
  microwave(m) {
    const on = busy(m) || m.phase === 'paused';
    return svg`<rect class="body" x="6" y="22" width="88" height="58" rx="9"/><rect class="pane ${on ? 'warm' : ''}" x="14" y="31" width="54" height="40" rx="5"/><path class="ln" d="M76 22v58"/><rect class=${on ? 'lamp' : 'pane'} x="80" y="30" width="9" height="6" rx="1.500"/>${[45, 54, 63].map((y) => svg`<circle class="dot" cx="84.500" cy=${y} r="1.700"/>`)}
      <ellipse class="ln" cx="41" cy="62" rx="19" ry="3.500"/>${on ? svg`<g class=${busy(m) ? 'turn' : ''}><path class="c1" d="M31 59c0-9 20-9 20 0z"/></g><path class="heat rise" d="M35 46c-2-3 2-4 0-8M41 45c-2-3 2-4 0-8M47 46c-2-3 2-4 0-8"/>` : m.phase === 'done' ? tick(41, 50) : nothing}`;
  },
  fridge(m) {
    const [cool, frozen] = m.temps || [], t = (v) => (v == null ? '' : `${v}°`);
    return svg`<rect class="body" x="19" y="5" width="62" height="90" rx="8"/><rect class="cold" x="19" y="5" width="62" height="56" rx="8"/><path class="ln" d="M19 61h62M44 69h12"/>${m.open ? svg`<path class="glow" d="M50 8h27v50H50z"/><path class="body" d="M81 5l14 7v42l-14 7z"/>` : svg`<path class="ln" d="M50 5v13M50 46v15M46 47v8M54 47v8"/>`}
      <text class="deg" x="50" y="37">${t(cool)}</text><text class="deg" x="50" y="86">${t(frozen)}</text>`;
  },
  litter(m) {
    const fill = Math.max(0, Math.min(100, m.level ?? 0)) / 100, waste = Math.max(0, Math.min(100, m.drawer ?? 0)) / 100, on = busy(m), top = 54 - fill * 16;
    return svg`<rect class="body" x="17" y="68" width="66" height="26" rx="7"/><rect class="pane" x="24" y="78" width="52" height="8" rx="4"/>${waste ? svg`<rect class=${waste > .8 ? 'full' : 'waste'} x="24" y="78" width=${(52 * Math.max(.12, waste)).toFixed(1)} height="8" rx="4"/>` : nothing}
      <circle class="body" cx="50" cy="40" r="34"/><g class=${on ? 'spin slow' : ''}><circle class="none" cx="50" cy="40" r="34"/><path class="ln soft" d="M22 27a31 31 0 0 1 14-14M78 53a31 31 0 0 1-14 14"/><circle class="pane" cx="50" cy="40" r="21"/>
      ${fill ? svg`<path class="sand" d="M${(50 - Math.sqrt(441 - (top - 40) ** 2)).toFixed(1)} ${top.toFixed(1)}Q50 ${(top - 4).toFixed(1)} ${(50 + Math.sqrt(441 - (top - 40) ** 2)).toFixed(1)} ${top.toFixed(1)}A21 21 0 0 1 ${(50 - Math.sqrt(441 - (top - 40) ** 2)).toFixed(1)} ${top.toFixed(1)}z"/>` : nothing}</g>`;
  },
};
/** The words beside the picture say the same, so a screen reader skips it. */
export const art = (m) => html`<svg class="art is-${m.phase}" data-art=${m.kind} viewBox="0 0 100 100" aria-hidden="true">${(ART[m.kind] || ART.washer)(m)}${m.phase === 'error' ? svg`<path class="warn" d="M82 2l14 24H68zM82 10v8M82 21.500v.01"/>` : nothing}</svg>`;
