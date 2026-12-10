// climate-deck.js: full-page thermostat card in the HomeDeck look (D115, owner 2026-12-10).
// Config:
//   type: custom:climate-deck
//   title: Climate                      (optional)
//   household: sensor.climate_household (optional, shows Home / Away / Coming home)
//   day_type: sensor.climate_day_type   (optional)
//   entities:
//     - entity: climate.downstairs
//       name: Downstairs                (optional)
//       hold: input_datetime.climate_hold_until_downstairs   (optional, "your change is held")
// Works in heat_cool (two handles, low and high), heat or cool (one handle) and off.
// Writes only climate.set_temperature and climate.set_hvac_mode, and only when a person
// drags a handle or taps a button. No timers, no background writes.
// Look (read from HomeDeck's own bundle): "adaptive ember" ambient background, accent #f4edd9,
// Outfit + Figtree, frosted glass, pill controls.

const VERSION = "1.0.0";
const GAP = 2; // smallest allowed distance between the low and high setpoint, in degrees

// ---------------------------------------------------------------- pure helpers (tested in node)
const ARC_START = 135; // degrees, clockwise from 3 o'clock; 135 = bottom left
const ARC_SWEEP = 270;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const roundStep = (v, step) => Math.round(v / step) * step;
const valueToAngle = (v, min, max) => ARC_START + ((clamp(v, min, max) - min) / (max - min)) * ARC_SWEEP;
const polar = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];

function angleToValue(dx, dy, min, max) {
  let a = (Math.atan2(dy, dx) * 180) / Math.PI;
  a = (a + 360) % 360;
  let rel = (a - ARC_START + 360) % 360;
  if (rel > ARC_SWEEP) rel = rel < ARC_SWEEP + (360 - ARC_SWEEP) / 2 ? ARC_SWEEP : 0; // bottom gap: snap to the nearer end
  return min + (rel / ARC_SWEEP) * (max - min);
}

function arcPath(cx, cy, r, a1, a2) {
  const [x1, y1] = polar(cx, cy, r, a1);
  const [x2, y2] = polar(cx, cy, r, a2);
  const large = a2 - a1 > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

// Moves one handle and keeps GAP between the two. which = "low" | "high".
function moveHandle(which, value, low, high, min, max, step) {
  let v = clamp(roundStep(value, step), min, max);
  if (which === "low") v = Math.min(v, high - GAP);
  else v = Math.max(v, low + GAP);
  v = clamp(v, min, max);
  return which === "low" ? { low: v, high } : { low, high: v };
}

function nearestHandle(value, low, high) {
  return Math.abs(value - low) <= Math.abs(value - high) ? "low" : "high";
}

const EMBER = [
  [0, ["#263d68", "#111b38", "#536b9b", "#090f20"]],
  [0.2, ["#4b3b70", "#251b48", "#846393", "#130d27"]],
  [0.5, ["#a54942", "#5c282d", "#d28155", "#2a1519"]],
  [1, ["#df8b3d", "#963f22", "#f3c66f", "#3b1c0f"]],
];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const x = hex(a), y = hex(b);
  return "#" + x.map((c, i) => Math.round(c * (1 - t) + y[i] * t).toString(16).padStart(2, "0")).join("");
};
function emberPalette(level) {
  let s = 0;
  while (s < EMBER.length - 2 && level > EMBER[s + 1][0]) s += 1;
  const [o, c] = EMBER[s], [d, p] = EMBER[s + 1];
  const m = clamp((level - o) / Math.max(0.001, d - o), 0, 1);
  return c.map((col, i) => mix(col, p[i], m));
}

// Share of lights (brightness weighted) and climate devices that are active, as HomeDeck does.
function ambientLevel(states) {
  let total = 0, active = 0;
  for (const id in states) {
    const dom = id.slice(0, id.indexOf("."));
    if (dom !== "light" && dom !== "climate") continue;
    const st = states[id];
    if (!st || st.state === "unavailable" || st.state === "unknown") continue;
    total += 1;
    if (dom === "light") {
      if (st.state === "on") active += typeof st.attributes.brightness === "number" ? Math.max(0.12, st.attributes.brightness / 255) : 1;
    } else if (!["off", "idle"].includes(st.state)) active += 1;
  }
  return total ? clamp(active / total, 0, 1) : 0;
}

function rangeText(mode, low, high, temp) {
  if (mode === "off") return "Off";
  if (mode === "heat_cool") return `Keep between ${low}° and ${high}°`;
  if (mode === "heat") return `Heat to ${temp}°`;
  return `Cool to ${temp}°`;
}

function rangeState(cur, mode, low, high, temp) {
  if (mode === "off" || cur == null) return "off";
  if (mode === "heat_cool") return cur < low ? "below" : cur > high ? "above" : "ok";
  if (mode === "heat") return cur < temp ? "below" : "ok";
  return cur > temp ? "above" : "ok";
}

if (typeof module !== "undefined") {
  module.exports = { clamp, roundStep, valueToAngle, angleToValue, polar, arcPath, moveHandle, nearestHandle, emberPalette, ambientLevel, rangeText, rangeState, GAP };
}

// ---------------------------------------------------------------- the card
if (typeof customElements !== "undefined") {
  const BASE = new URL(".", import.meta.url).href;

  // @font-face does not work inside a shadow root, so the fonts go in the document head once.
  if (!document.getElementById("climate-deck-fonts")) {
    const f = document.createElement("style");
    f.id = "climate-deck-fonts";
    f.textContent = `
      @font-face{font-family:"CD Outfit";src:url("${BASE}outfit.woff2") format("woff2");font-weight:100 900;font-display:swap}
      @font-face{font-family:"CD Figtree";src:url("${BASE}figtree.woff2") format("woff2");font-weight:300 900;font-display:swap}`;
    document.head.appendChild(f);
  }

  const MODES = [
    ["off", "Off", "M12 3v9 M6.3 6.3a8 8 0 1 0 11.4 0"],
    ["heat", "Heat", "M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"],
    ["cool", "Cool", "M12 3v18 M4.2 7.5l15.6 9 M19.8 7.5l-15.6 9 M9.5 4.5 12 7l2.5-2.5 M9.5 19.5 12 17l2.5 2.5"],
    ["heat_cool", "Auto", "M12 3v18 M3 12h18 M5.6 5.6l12.8 12.8 M18.4 5.6 5.6 18.4"],
  ];
  const MODE_NAME = { off: "Off", heat: "Heat", cool: "Cool", heat_cool: "Auto" };
  const HOUSEHOLD = { home: "Home", away: "Away", coming_home: "Coming home" };
  const DAY = { warm: "Warm day", cold: "Cold day", mixed: "Mixed day" };
  const SIZE = 280, CX = 140, CY = 140, R = 112;

  const CSS = `
  :host{display:block;--accent:#f4edd9;--ink:#201d22;--glass:rgba(255,255,255,.10);--line:rgba(255,255,255,.18);
    --f-display:"CD Outfit","Outfit","Segoe UI",system-ui,sans-serif;--f-body:"CD Figtree","Figtree","Segoe UI",system-ui,sans-serif;
    --warm:#ffb36b;--cool:#7cc4ff;--ok:#8fe0b2}
  *{box-sizing:border-box}
  .page{position:relative;isolation:isolate;overflow:hidden;min-height:calc(100vh - var(--header-height,56px));
    background:var(--a4);color:#fff;font-family:var(--f-body);transition:background 1200ms ease;padding:28px 20px 56px}
  .bg{position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 14% 12%,var(--a1) 0,transparent 58%),
    radial-gradient(circle at 88% 86%,var(--a2) 0,transparent 56%),radial-gradient(circle at 62% 48%,var(--a3) 0,transparent 45%),var(--a4);
    transition:background 1200ms ease}
  .wrap{max-width:1040px;margin:0 auto}
  header{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:0 4px 22px}
  h1{margin:0;font:200 44px/1 var(--f-display);letter-spacing:-.03em}
  .sub{display:flex;gap:8px;flex-wrap:wrap}
  .pill{display:inline-flex;align-items:center;gap:7px;padding:7px 14px;border-radius:999px;background:var(--glass);
    border:1px solid var(--line);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);font-size:14px;font-weight:600;letter-spacing:.01em}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:20px}
  .tile{position:relative;padding:22px 22px 20px;border-radius:34px;background:var(--glass);border:1px solid var(--line);
    backdrop-filter:blur(24px) saturate(1.3);-webkit-backdrop-filter:blur(24px) saturate(1.3);
    box-shadow:0 18px 50px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.22);display:flex;flex-direction:column;align-items:center;gap:14px}
  .tile.off .arcs{opacity:.25}
  .top{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px}
  .name{font:600 22px/1.1 var(--f-display);letter-spacing:-.01em}
  .chip{display:inline-flex;align-items:center;gap:8px;padding:6px 13px;border-radius:999px;background:rgba(255,255,255,.12);font-size:13px;font-weight:700}
  .chip i{width:8px;height:8px;border-radius:50%;background:#bbb;display:block}
  .chip.ok i{background:var(--ok)} .chip.below i{background:var(--warm)} .chip.above i{background:var(--cool)}
  svg{width:min(100%,300px);height:auto;touch-action:none;user-select:none;-webkit-user-select:none;overflow:visible}
  .track{fill:none;stroke:rgba(255,255,255,.16);stroke-width:16;stroke-linecap:round}
  .range{fill:none;stroke-width:16;stroke-linecap:round}
  .hit{fill:none;stroke:transparent;stroke-width:46;cursor:pointer}
  .knob{fill:var(--accent);stroke:rgba(0,0,0,.18);stroke-width:1;filter:drop-shadow(0 3px 6px rgba(0,0,0,.35));cursor:grab}
  .knob:focus{outline:none;stroke:#fff;stroke-width:3}
  .now{fill:#fff;opacity:.9}
  .big{font:200 76px var(--f-display);letter-spacing:-.05em;fill:#fff;text-anchor:middle}
  .lbl{font:600 13px var(--f-body);fill:rgba(255,255,255,.7);text-anchor:middle;letter-spacing:.08em;text-transform:uppercase}
  .sum{font:600 15px var(--f-body);fill:rgba(255,255,255,.92);text-anchor:middle}
  .steppers{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;width:100%}
  .step{display:flex;align-items:center;gap:6px;padding:6px;border-radius:999px;background:rgba(0,0,0,.18);border:1px solid var(--line)}
  .step span.k{padding:0 8px 0 12px;font-size:13px;font-weight:700;opacity:.8}
  .step b{min-width:44px;text-align:center;font:600 20px var(--f-display)}
  button{font:inherit;color:inherit;cursor:pointer;border:0}
  .round{width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.14);font:500 22px/1 var(--f-display);display:grid;place-items:center}
  .round:active{background:var(--accent);color:var(--ink)}
  .round[disabled]{opacity:.35;cursor:default}
  .modes{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;width:100%;padding:5px;border-radius:999px;background:rgba(0,0,0,.2);border:1px solid var(--line)}
  .mode{display:flex;align-items:center;justify-content:center;gap:7px;padding:11px 6px;border-radius:999px;background:transparent;font-size:14px;font-weight:700;opacity:.85;transition:background .2s,color .2s}
  .mode svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;touch-action:auto}
  .mode.on{background:var(--accent);color:var(--ink);opacity:1}
  .note{font-size:13px;opacity:.8;min-height:18px;text-align:center}
  .note.err{color:#ffd0c8;opacity:1;font-weight:700}
  .missing{padding:24px;border-radius:24px;background:rgba(0,0,0,.25)}
  @media (max-width:520px){h1{font-size:36px}.page{padding:20px 12px 48px}.mode span{display:none}}
  `;

  class ClimateDeck extends HTMLElement {
    setConfig(config) {
      if (!config || !Array.isArray(config.entities) || !config.entities.length) throw new Error("climate-deck: entities is required");
      this._config = { title: "Climate", ...config, entities: config.entities.map((e) => (typeof e === "string" ? { entity: e } : e)) };
      this._tiles = new Map();
      this._pending = new Map();
      this._built = false;
      if (this.shadowRoot) this.shadowRoot.innerHTML = "";
    }
    getCardSize() { return 12; }
    static getStubConfig() { return { entities: [{ entity: "climate.downstairs" }] }; }

    set hass(hass) {
      this._hass = hass;
      if (!this._config) return;
      if (!this._built) this._build();
      this._update();
    }

    _build() {
      const root = this.shadowRoot || this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${CSS}</style><div class="page"><div class="bg"></div><div class="wrap">
        <header><h1></h1><div class="sub"></div></header><div class="grid"></div></div></div>`;
      this._page = root.querySelector(".page");
      this._bg = root.querySelector(".bg");
      root.querySelector("h1").textContent = this._config.title;
      this._sub = root.querySelector(".sub");
      const grid = root.querySelector(".grid");
      for (const cfg of this._config.entities) grid.appendChild(this._buildTile(cfg));
      this._built = true;
    }

    _buildTile(cfg) {
      const el = document.createElement("div");
      el.className = "tile";
      const gid = "g" + Math.random().toString(36).slice(2, 7);
      el.innerHTML = `
        <div class="top"><div class="name"></div><div class="chip"><i></i><span></span></div></div>
        <svg viewBox="0 0 ${SIZE} ${SIZE}" role="group">
          <defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="30" y1="0" x2="250" y2="0">
            <stop offset="0" stop-color="#ffb36b"/><stop offset=".5" stop-color="#f4edd9"/><stop offset="1" stop-color="#7cc4ff"/></linearGradient></defs>
          <g class="arcs"><path class="track" d="${arcPath(CX, CY, R, ARC_START, ARC_START + ARC_SWEEP)}"/>
            <path class="range" stroke="url(#${gid})" d=""/>
            <circle class="now" r="4"/>
            <path class="hit" d="${arcPath(CX, CY, R, ARC_START, ARC_START + ARC_SWEEP)}"/>
            <circle class="knob k-low" r="15" tabindex="0" role="slider" aria-label="Low setpoint"/>
            <circle class="knob k-high" r="15" tabindex="0" role="slider" aria-label="High setpoint"/></g>
          <text class="lbl" x="${CX}" y="${CY - 38}">Inside now</text>
          <text class="big" x="${CX}" y="${CY + 30}"></text>
          <text class="sum" x="${CX}" y="${CY + 62}"></text>
        </svg>
        <div class="steppers"></div>
        <div class="modes">${MODES.map(([m, label, d]) => `<button class="mode" data-mode="${m}" aria-label="${label}">
          <svg viewBox="0 0 24 24"><path d="${d}"/></svg><span>${label}</span></button>`).join("")}</div>
        <div class="note"></div>`;
      const t = { cfg, el, svg: el.querySelector("svg"), range: el.querySelector(".range"), now: el.querySelector(".now"),
        low: el.querySelector(".k-low"), high: el.querySelector(".k-high"), big: el.querySelector(".big"), sum: el.querySelector(".sum"),
        chip: el.querySelector(".chip"), steppers: el.querySelector(".steppers"), note: el.querySelector(".note"), drag: null };
      el.querySelector(".name").textContent = cfg.name || "";
      this._tiles.set(cfg.entity, t);
      el.querySelectorAll(".mode").forEach((b) => b.addEventListener("click", () => this._setMode(cfg.entity, b.dataset.mode)));
      this._wireDrag(t);
      this._wireKeys(t);
      return el;
    }

    // Current numbers for a tile: pending (just set by a person) wins over the entity until it catches up.
    _vals(entity) {
      const st = this._hass.states[entity];
      if (!st) return null;
      const a = st.attributes, mode = st.state;
      const min = a.min_temp ?? 50, max = a.max_temp ?? 90;
      const step = a.target_temp_step || (a.temperature_unit === "°C" ? 0.5 : 1);
      let v = { mode, min, max, step, cur: a.current_temperature, low: a.target_temp_low, high: a.target_temp_high, temp: a.temperature, name: a.friendly_name, unit: a.temperature_unit || "°F" };
      const p = this._pending.get(entity);
      if (p) {
        const same = (x, y) => x == null || y == null || Math.abs(x - y) < 0.01;
        if (Date.now() > p.until || (same(p.low, v.low) && same(p.high, v.high) && same(p.temp, v.temp) && (!p.mode || p.mode === v.mode))) this._pending.delete(entity);
        else v = { ...v, ...(p.low != null ? { low: p.low } : {}), ...(p.high != null ? { high: p.high } : {}), ...(p.temp != null ? { temp: p.temp } : {}), ...(p.mode ? { mode: p.mode } : {}) };
      }
      if (v.mode === "heat_cool") { v.low = v.low ?? min; v.high = v.high ?? max; }
      else if (v.mode === "heat" || v.mode === "cool") v.temp = v.temp ?? v.cur ?? min;
      return v;
    }

    _update() {
      const hass = this._hass;
      // background follows how much of the house is active, like HomeDeck
      const now = Date.now();
      if (!this._lvlAt || now - this._lvlAt > 30000) {
        this._lvlAt = now;
        const p = emberPalette(ambientLevel(hass.states));
        p.forEach((c, i) => this._page.style.setProperty(`--a${i + 1}`, c));
      }
      const hh = this._config.household && hass.states[this._config.household];
      const dt = this._config.day_type && hass.states[this._config.day_type];
      const chips = [];
      if (hh) chips.push(`${HOUSEHOLD[hh.state] || hh.state}`);
      if (dt) chips.push(DAY[dt.state] || dt.state);
      const key = chips.join("|");
      if (key !== this._subKey) {
        this._subKey = key;
        this._sub.innerHTML = "";
        chips.forEach((c) => { const s = document.createElement("span"); s.className = "pill"; s.textContent = c; this._sub.appendChild(s); });
      }
      for (const [entity, t] of this._tiles) this._renderTile(entity, t);
    }

    _renderTile(entity, t) {
      const v = this._vals(entity);
      if (!v) {
        t.el.style.opacity = ".5";
        t.note.className = "note err";
        t.note.textContent = `${entity} is not available`;
        return;
      }
      t.el.style.opacity = "";
      if (t.drag) return; // do not fight the finger
      const { mode, min, max } = v;
      t.el.querySelector(".name").textContent = t.cfg.name || v.name || entity;
      t.el.classList.toggle("off", mode === "off");
      t.el.querySelectorAll(".mode").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
      const rs = rangeState(v.cur, mode, v.low, v.high, v.temp);
      t.chip.className = "chip " + rs;
      t.chip.querySelector("span").textContent = rs === "off" ? "Off" : `${MODE_NAME[mode] || mode} · ${rs === "ok" ? "In range" : rs === "below" ? "Below range" : "Above range"}`;
      t.big.textContent = v.cur != null ? `${Math.round(v.cur)}°` : "--";
      t.sum.textContent = rangeText(mode, v.low, v.high, v.temp);
      const nowA = valueToAngle(v.cur ?? min, min, max);
      const [nx, ny] = polar(CX, CY, R - 24, nowA);
      t.now.setAttribute("cx", nx); t.now.setAttribute("cy", ny);
      t.now.style.display = v.cur == null || mode === "off" ? "none" : "";
      this._placeArc(t, v);
      this._renderSteppers(entity, t, v);
      const hold = t.cfg.hold && this._hass.states[t.cfg.hold];
      if (!t.noteErr) {
        const until = hold && Date.parse(hold.state.replace(" ", "T"));
        t.note.className = "note";
        t.note.textContent = until && until > Date.now()
          ? `Your setting is held until ${new Date(until).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}. Away rules wait until then.` : "";
      }
    }

    _placeArc(t, v) {
      const { mode, min, max } = v;
      const show = (el, on) => (el.style.display = on ? "" : "none");
      const place = (k, val) => { const [x, y] = polar(CX, CY, R, valueToAngle(val, min, max)); k.setAttribute("cx", x); k.setAttribute("cy", y); k.setAttribute("aria-valuenow", val); k.setAttribute("aria-valuemin", min); k.setAttribute("aria-valuemax", max); };
      show(t.low, mode === "heat_cool" || mode === "heat" || mode === "cool");
      show(t.high, mode === "heat_cool");
      if (mode === "heat_cool") {
        place(t.low, v.low); place(t.high, v.high);
        t.range.setAttribute("d", arcPath(CX, CY, R, valueToAngle(v.low, min, max), valueToAngle(v.high, min, max)));
      } else if (mode === "heat" || mode === "cool") {
        place(t.low, v.temp);
        t.low.setAttribute("aria-label", mode === "heat" ? "Heat setpoint" : "Cool setpoint");
        const a = valueToAngle(v.temp, min, max);
        t.range.setAttribute("d", mode === "heat" ? arcPath(CX, CY, R, ARC_START, Math.max(a, ARC_START + 0.5)) : arcPath(CX, CY, R, Math.min(a, ARC_START + ARC_SWEEP - 0.5), ARC_START + ARC_SWEEP));
      } else t.range.setAttribute("d", "");
    }

    _renderSteppers(entity, t, v) {
      const spec = v.mode === "heat_cool" ? [["Heat to", "low", v.low], ["Cool to", "high", v.high]] : v.mode === "heat" ? [["Heat to", "temp", v.temp]] : v.mode === "cool" ? [["Cool to", "temp", v.temp]] : [];
      const sig = spec.map((s) => s[1] + s[2]).join("|") + v.mode;
      if (t.sig === sig) return;
      t.sig = sig;
      t.steppers.innerHTML = "";
      for (const [label, which, val] of spec) {
        const d = document.createElement("div");
        d.className = "step";
        d.innerHTML = `<span class="k">${label}</span><button class="round" aria-label="${label} lower">−</button><b>${val}°</b><button class="round" aria-label="${label} higher">+</button>`;
        const [dn, up] = d.querySelectorAll("button");
        dn.addEventListener("click", () => this._nudge(entity, which, -v.step));
        up.addEventListener("click", () => this._nudge(entity, which, v.step));
        t.steppers.appendChild(d);
      }
    }

    _nudge(entity, which, delta) {
      const v = this._vals(entity);
      if (!v) return;
      let next;
      if (which === "temp") next = { temp: clamp(v.temp + delta, v.min, v.max) };
      else next = moveHandle(which, (which === "low" ? v.low : v.high) + delta, v.low, v.high, v.min, v.max, v.step);
      this._setPending(entity, next);
      this._renderTile(entity, this._tiles.get(entity));
      clearTimeout(this._debounce?.[entity]);
      (this._debounce = this._debounce || {})[entity] = setTimeout(() => this._commit(entity), 700);
    }

    _setPending(entity, vals) {
      const cur = this._pending.get(entity) || {};
      this._pending.set(entity, { ...cur, ...vals, until: Date.now() + 8000 });
    }

    async _commit(entity) {
      const p = this._pending.get(entity);
      const v = this._vals(entity);
      const t = this._tiles.get(entity);
      if (!p || !v) return;
      const data = { entity_id: entity };
      if (v.mode === "heat_cool") { data.target_temp_low = v.low; data.target_temp_high = v.high; }
      else data.temperature = v.temp;
      try {
        t.noteErr = false;
        await this._hass.callService("climate", "set_temperature", data);
      } catch (e) {
        this._pending.delete(entity);
        t.noteErr = true;
        t.note.className = "note err";
        t.note.textContent = "That change was not accepted. The thermostat kept its old setting.";
        setTimeout(() => { t.noteErr = false; this._renderTile(entity, t); }, 6000);
        t.sig = null;
        this._renderTile(entity, t);
      }
    }

    async _setMode(entity, mode) {
      const t = this._tiles.get(entity);
      this._setPending(entity, { mode });
      t.sig = null;
      this._renderTile(entity, t);
      try {
        t.noteErr = false;
        await this._hass.callService("climate", "set_hvac_mode", { entity_id: entity, hvac_mode: mode });
      } catch (e) {
        this._pending.delete(entity);
        t.noteErr = true;
        t.note.className = "note err";
        t.note.textContent = "That mode was not accepted. The thermostat kept its old mode.";
        setTimeout(() => { t.noteErr = false; this._renderTile(entity, t); }, 6000);
        t.sig = null;
        this._renderTile(entity, t);
      }
    }

    _wireDrag(t) {
      const entity = t.cfg.entity;
      const toValue = (ev, v) => {
        const r = t.svg.getBoundingClientRect();
        const k = SIZE / r.width;
        return angleToValue((ev.clientX - r.left) * k - CX, (ev.clientY - r.top) * k - CY, v.min, v.max);
      };
      const apply = (ev) => {
        const v = this._vals(entity);
        if (!v || !t.drag) return;
        const raw = toValue(ev, v);
        if (v.mode === "heat_cool") this._setPending(entity, moveHandle(t.drag.which, raw, v.low, v.high, v.min, v.max, v.step));
        else this._setPending(entity, { temp: clamp(roundStep(raw, v.step), v.min, v.max) });
        const saved = t.drag; t.drag = null;
        this._renderTile(entity, t);
        t.drag = saved;
        t.sig = null;
        const nv = this._vals(entity);
        t.sum.textContent = rangeText(nv.mode, nv.low, nv.high, nv.temp);
      };
      t.svg.addEventListener("pointerdown", (ev) => {
        const v = this._vals(entity);
        if (!v || v.mode === "off") return;
        if (!ev.target.closest(".hit,.knob")) return;
        ev.preventDefault();
        const raw = toValue(ev, v);
        let which = "temp";
        if (v.mode === "heat_cool") which = ev.target.classList.contains("k-high") ? "high" : ev.target.classList.contains("k-low") ? "low" : nearestHandle(raw, v.low, v.high);
        t.drag = { which };
        t.svg.setPointerCapture(ev.pointerId);
        apply(ev);
      });
      t.svg.addEventListener("pointermove", (ev) => { if (t.drag) apply(ev); });
      const end = () => {
        if (!t.drag) return;
        t.drag = null;
        t.sig = null;
        this._renderTile(entity, t);
        this._commit(entity);
      };
      t.svg.addEventListener("pointerup", end);
      t.svg.addEventListener("pointercancel", end);
    }

    _wireKeys(t) {
      const entity = t.cfg.entity;
      t.el.querySelectorAll(".knob").forEach((k) => k.addEventListener("keydown", (ev) => {
        const dir = ev.key === "ArrowRight" || ev.key === "ArrowUp" ? 1 : ev.key === "ArrowLeft" || ev.key === "ArrowDown" ? -1 : 0;
        if (!dir) return;
        ev.preventDefault();
        const v = this._vals(entity);
        const which = v.mode === "heat_cool" ? (k.classList.contains("k-high") ? "high" : "low") : "temp";
        this._nudge(entity, which, dir * v.step);
      }));
    }
  }

  if (!customElements.get("climate-deck")) customElements.define("climate-deck", ClimateDeck);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "climate-deck", name: "Climate deck", description: "Full-page thermostat card in the HomeDeck look (heat, cool, auto range)." });
  console.info(`%c climate-deck ${VERSION} `, "background:#f4edd9;color:#201d22;border-radius:6px");
}
