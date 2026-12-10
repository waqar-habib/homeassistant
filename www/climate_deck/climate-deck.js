// climate-deck.js v2: full-page thermostat card in the HomeDeck look (D115, redesigned 2026-12-10 after the owner's screenshot).
// Config:
//   type: custom:climate-deck
//   title: Climate                      (optional, shown as the small uppercase section heading)
//   household: sensor.climate_household (optional, shows Home / Away / Coming home)
//   day_type: sensor.climate_day_type   (optional)
//   entities:
//     - entity: climate.downstairs
//       name: Downstairs                (optional)
//       hold: input_datetime.climate_hold_until_downstairs   (optional, "your change is held")
// Works in heat_cool (range slider with two handles), heat or cool (one handle) and off.
// Writes only climate.set_temperature and climate.set_hvac_mode, and only when a person
// drags a handle or taps a button. No timers, no background writes.
// Look (read from HomeDeck's own bundle and the owner's screenshot): ember ambient background, cream
// tile (#f4edd9) with an amber icon, Figtree type, uppercase section heading, pill controls.

const VERSION = "2.0.0";
const GAP = 2; // smallest allowed distance between the low and high setpoint, in degrees

// ---------------------------------------------------------------- pure helpers (tested in node)
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const roundStep = (v, step) => Math.round(v / step) * step;

// The slider shows a comfortable window (default 60 to 84) so five degrees is a visible distance.
// It widens only when a real setpoint or the room temperature lies outside it.
function sliderDomain(min, max, actual) {
  const vals = actual.filter((x) => typeof x === "number");
  const lo = Math.min(60, ...vals) - (vals.some((x) => x < 60) ? 2 : 0);
  const hi = Math.max(84, ...vals) + (vals.some((x) => x > 84) ? 2 : 0);
  return [clamp(Math.floor(lo), min, max), clamp(Math.ceil(hi), min, max)];
}
const valueToPct = (v, dmin, dmax) => clamp((v - dmin) / (dmax - dmin), 0, 1);
const pctToValue = (p, dmin, dmax) => dmin + clamp(p, 0, 1) * (dmax - dmin);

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

const MODE_NAME = { off: "Off", heat: "Heat", cool: "Cool", heat_cool: "Heat/Cool" };

// "69° · Heat/Cool", the same line HomeDeck prints under a tile name.
function subLine(cur, mode) {
  return `${cur != null ? Math.round(cur) + "°" : "--"} · ${MODE_NAME[mode] || mode}`;
}

function rangeState(cur, mode, low, high, temp) {
  if (mode === "off" || cur == null) return "off";
  if (mode === "heat_cool") return cur < low ? "below" : cur > high ? "above" : "ok";
  if (mode === "heat") return cur < temp ? "below" : "ok";
  return cur > temp ? "above" : "ok";
}
const STATE_TEXT = { ok: "In range", below: "Below range", above: "Above range", off: "Off" };

if (typeof module !== "undefined") {
  module.exports = { clamp, roundStep, sliderDomain, valueToPct, pctToValue, moveHandle, nearestHandle, emberPalette, ambientLevel, subLine, rangeState, STATE_TEXT, GAP };
}

// ---------------------------------------------------------------- the card
if (typeof customElements !== "undefined") {
  const BASE = new URL(".", import.meta.url).href;

  // @font-face does not work inside a shadow root, so the font goes in the document head once.
  if (!document.getElementById("climate-deck-fonts")) {
    const f = document.createElement("style");
    f.id = "climate-deck-fonts";
    f.textContent = `@font-face{font-family:"CD Figtree";src:url("${BASE}figtree.woff2") format("woff2");font-weight:300 900;font-display:swap}`;
    document.head.appendChild(f);
  }

  const MODES = [
    ["off", "Off", "M12 3v8 M6.3 6.3a8 8 0 1 0 11.4 0"],
    ["heat", "Heat", "M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"],
    ["cool", "Cool", "M12 3v18 M4.2 7.5l15.6 9 M19.8 7.5l-15.6 9"],
    ["heat_cool", "Auto", "M12 3v18 M3 12h18 M5.6 5.6l12.8 12.8 M18.4 5.6 5.6 18.4"],
  ];
  const HOUSEHOLD = { home: "Home", away: "Away", coming_home: "Coming home" };
  const DAY = { warm: "Warm day", cold: "Cold day", mixed: "Mixed day" };
  const KNOB = 28; // px, knob diameter

  const CSS = `
  :host{display:block;--cream:#f4edd9;--ink:#2a2118;--ink2:rgba(42,33,24,.58);--amber:#f4c95d;--line:rgba(255,255,255,.18);
    --f:"CD Figtree","Figtree","Segoe UI",system-ui,sans-serif;--warm:#f0a15a;--cool:#6bb6ea;--ok:#3fae72}
  *{box-sizing:border-box}
  .page{position:relative;isolation:isolate;overflow:hidden;min-height:calc(100vh - var(--header-height,56px));
    background:var(--a4);color:#fff;font-family:var(--f);transition:background 1200ms ease;padding:26px 18px 56px}
  .bg{position:absolute;inset:0;z-index:-1;background:radial-gradient(circle at 14% 12%,var(--a1) 0,transparent 58%),
    radial-gradient(circle at 88% 86%,var(--a2) 0,transparent 56%),radial-gradient(circle at 62% 48%,var(--a3) 0,transparent 45%),var(--a4);
    transition:background 1200ms ease}
  .wrap{max-width:1000px;margin:0 auto}
  .head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 2px 16px}
  .head h1{margin:0;font:720 12px/1 var(--f);letter-spacing:.06em;text-transform:uppercase;color:#cbd2ce}
  .head .rule{flex:1;min-width:20px;height:1px;background:rgba(255,255,255,.18)}
  .pill{display:inline-flex;align-items:center;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.10);
    border:1px solid var(--line);font:600 12px/1 var(--f);color:#e9ecea}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:16px}
  .tile{padding:20px 20px 18px;border-radius:30px;color:var(--ink);display:flex;flex-direction:column;gap:18px;
    background:linear-gradient(135deg,#f7f1e1,#efe6d2);box-shadow:0 14px 36px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.7),0 2px 0 rgba(0,0,0,.08);
    transition:opacity .2s,background .3s}
  .tile.off{background:linear-gradient(135deg,rgba(247,241,225,.82),rgba(239,230,210,.78))}
  .top{display:flex;align-items:center;gap:14px}
  .ico{flex:none;width:48px;height:48px;border-radius:50%;background:var(--amber);display:grid;place-items:center}
  .tile.off .ico{background:rgba(42,33,24,.12)}
  .ico svg{width:24px;height:24px;fill:none;stroke:var(--ink);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  .who{flex:1;min-width:0}
  .name{font:700 19px/1.15 var(--f);letter-spacing:-.005em}
  .sub{font:500 14px/1.3 var(--f);color:var(--ink2);margin-top:3px}
  .chip{flex:none;display:inline-flex;align-items:center;gap:7px;padding:6px 11px;border-radius:999px;background:rgba(42,33,24,.07);font:650 12px/1 var(--f)}
  .chip i{width:8px;height:8px;border-radius:50%;background:rgba(42,33,24,.3);display:block}
  .chip.ok i{background:var(--ok)} .chip.below i{background:var(--warm)} .chip.above i{background:var(--cool)}
  .body{display:flex;flex-direction:column;gap:16px}
  .tile.off .body .ctl{display:none}
  .blocks{display:flex;gap:12px;justify-content:space-between}
  .blk{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 8px 10px;border-radius:22px;background:rgba(42,33,24,.06)}
  .blk .k{font:720 11px/1 var(--f);letter-spacing:.07em;text-transform:uppercase;color:var(--ink2)}
  .blk .row{display:flex;align-items:center;justify-content:center;gap:6px;width:100%}
  .blk b{flex:1;text-align:center;font:700 26px/1 var(--f);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
  .round{flex:none;width:38px;height:38px;border-radius:50%;border:0;cursor:pointer;background:rgba(42,33,24,.10);color:var(--ink);font:500 22px/1 var(--f);display:grid;place-items:center;-webkit-tap-highlight-color:transparent}
  .round:active{background:var(--ink);color:var(--cream)}
  .slider{position:relative;height:${KNOB + 8}px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
  .rail{position:absolute;left:${KNOB / 2}px;right:${KNOB / 2}px;top:${(KNOB + 8) / 2 - 7}px;height:14px;border-radius:7px;background:rgba(42,33,24,.12)}
  .fill{position:absolute;top:0;bottom:0;border-radius:7px;background:linear-gradient(90deg,var(--warm),var(--cool))}
  .knob{position:absolute;top:50%;width:${KNOB}px;height:${KNOB}px;margin:-${KNOB / 2}px 0 0 -${KNOB / 2}px;border-radius:50%;background:#fff;
    border:2px solid var(--ink);box-shadow:0 3px 8px rgba(0,0,0,.28);cursor:grab;outline:none}
  .knob:focus-visible{box-shadow:0 0 0 4px rgba(42,33,24,.25),0 3px 8px rgba(0,0,0,.28)}
  .now{position:absolute;top:100%;margin-top:2px;width:0;height:0}
  .now i{position:absolute;left:-3px;top:2px;width:6px;height:6px;border-radius:50%;background:var(--ink)}
  .ends{display:flex;justify-content:space-between;padding:0 ${KNOB / 2}px;margin-top:-6px;font:600 11px/1 var(--f);color:var(--ink2);font-variant-numeric:tabular-nums}
  .modes{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:4px;border-radius:999px;background:rgba(42,33,24,.08)}
  .mode{display:flex;align-items:center;justify-content:center;gap:6px;padding:11px 4px;border:0;border-radius:999px;background:transparent;color:var(--ink2);
    font:650 13px/1 var(--f);cursor:pointer;transition:background .2s,color .2s;-webkit-tap-highlight-color:transparent}
  .mode svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
  .mode.on{background:var(--ink);color:var(--cream)}
  .note{font:500 12.5px/1.35 var(--f);color:var(--ink2);min-height:0;text-align:center}
  .note:empty{display:none}
  .note.err{color:#a3301f;font-weight:700}
  @media (max-width:380px){.mode span{display:none}.blk b{font-size:23px}}
  `;

  class ClimateDeck extends HTMLElement {
    setConfig(config) {
      if (!config || !Array.isArray(config.entities) || !config.entities.length) throw new Error("climate-deck: entities is required");
      this._config = { title: "Climate", ...config, entities: config.entities.map((e) => (typeof e === "string" ? { entity: e } : e)) };
      this._tiles = new Map();
      this._pending = new Map();
      this._debounce = {};
      this._built = false;
      if (this.shadowRoot) this.shadowRoot.innerHTML = "";
    }
    getCardSize() { return 10; }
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
        <div class="head"><h1></h1><div class="rule"></div><div class="chips" style="display:flex;gap:8px"></div></div><div class="grid"></div></div></div>`;
      this._page = root.querySelector(".page");
      root.querySelector("h1").textContent = this._config.title;
      this._chips = root.querySelector(".chips");
      const grid = root.querySelector(".grid");
      for (const cfg of this._config.entities) grid.appendChild(this._buildTile(cfg));
      this._built = true;
    }

    _buildTile(cfg) {
      const el = document.createElement("div");
      el.className = "tile";
      el.innerHTML = `
        <div class="top">
          <div class="ico"><svg viewBox="0 0 24 24"><path d="M10 4.5a2 2 0 0 1 4 0v8.6a4.2 4.2 0 1 1-4 0z"/><path d="M12 9v8.5"/></svg></div>
          <div class="who"><div class="name"></div><div class="sub"></div></div>
          <div class="chip"><i></i><span></span></div>
        </div>
        <div class="body">
          <div class="blocks ctl"></div>
          <div class="ctl"><div class="slider"><div class="rail"><div class="fill"></div></div>
            <div class="knob k-low" tabindex="0" role="slider" aria-label="Heat setpoint"></div>
            <div class="knob k-high" tabindex="0" role="slider" aria-label="Cool setpoint"></div>
            <div class="now"><i></i></div></div>
            <div class="ends"><span class="e-lo"></span><span class="e-hi"></span></div></div>
          <div class="modes">${MODES.map(([m, label, d]) => `<button class="mode" data-mode="${m}" aria-label="${label}">
            <svg viewBox="0 0 24 24"><path d="${d}"/></svg><span>${label}</span></button>`).join("")}</div>
          <div class="note"></div>
        </div>`;
      const t = { cfg, el, slider: el.querySelector(".slider"), rail: el.querySelector(".rail"), fill: el.querySelector(".fill"),
        low: el.querySelector(".k-low"), high: el.querySelector(".k-high"), now: el.querySelector(".now"), blocks: el.querySelector(".blocks"),
        sub: el.querySelector(".sub"), chip: el.querySelector(".chip"), note: el.querySelector(".note"), eLo: el.querySelector(".e-lo"), eHi: el.querySelector(".e-hi"), drag: null, dom: [60, 84] };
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
      let v = { mode, min, max, step, cur: a.current_temperature, low: a.target_temp_low, high: a.target_temp_high, temp: a.temperature, name: a.friendly_name };
      v.dom = sliderDomain(min, max, [a.target_temp_low, a.target_temp_high, a.temperature, a.current_temperature]);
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
        emberPalette(ambientLevel(hass.states)).forEach((c, i) => this._page.style.setProperty(`--a${i + 1}`, c));
      }
      const hh = this._config.household && hass.states[this._config.household];
      const dt = this._config.day_type && hass.states[this._config.day_type];
      const chips = [];
      if (hh) chips.push(HOUSEHOLD[hh.state] || hh.state);
      if (dt) chips.push(DAY[dt.state] || dt.state);
      const key = chips.join("|");
      if (key !== this._chipKey) {
        this._chipKey = key;
        this._chips.innerHTML = "";
        chips.forEach((c) => { const s = document.createElement("span"); s.className = "pill"; s.textContent = c; this._chips.appendChild(s); });
      }
      for (const [entity, t] of this._tiles) this._renderTile(entity, t);
    }

    _renderTile(entity, t) {
      const v = this._vals(entity);
      if (!v) {
        t.el.style.opacity = ".55";
        t.note.className = "note err";
        t.note.textContent = `${entity} is not available`;
        return;
      }
      t.el.style.opacity = "";
      const { mode } = v;
      t.el.querySelector(".name").textContent = t.cfg.name || v.name || entity;
      t.el.classList.toggle("off", mode === "off");
      t.el.querySelectorAll(".mode").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
      const rs = rangeState(v.cur, mode, v.low, v.high, v.temp);
      t.chip.className = "chip " + rs;
      t.chip.querySelector("span").textContent = STATE_TEXT[rs];
      t.sub.textContent = subLine(v.cur, mode);
      t.dom = v.dom;
      this._placeSlider(t, v);
      if (!t.drag) this._renderBlocks(entity, t, v);
      const hold = t.cfg.hold && this._hass.states[t.cfg.hold];
      if (!t.noteErr) {
        const until = hold && Date.parse(String(hold.state).replace(" ", "T"));
        t.note.className = "note";
        t.note.textContent = until && until > Date.now()
          ? `Your setting is held until ${new Date(until).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}. Away rules wait until then.` : "";
      }
    }

    _placeSlider(t, v) {
      const [dmin, dmax] = v.dom;
      const left = (val) => `calc(${KNOB / 2}px + (100% - ${KNOB}px) * ${valueToPct(val, dmin, dmax)})`;
      const railPct = (val) => `${valueToPct(val, dmin, dmax) * 100}%`;
      const two = v.mode === "heat_cool", one = v.mode === "heat" || v.mode === "cool";
      t.low.style.display = two || one ? "" : "none";
      t.high.style.display = two ? "" : "none";
      t.eLo.textContent = `${dmin}°`;
      t.eHi.textContent = `${dmax}°`;
      const setAria = (k, val, label) => { k.setAttribute("aria-valuenow", val); k.setAttribute("aria-valuemin", v.min); k.setAttribute("aria-valuemax", v.max); k.setAttribute("aria-label", label); };
      if (two) {
        t.low.style.left = left(v.low);
        t.high.style.left = left(v.high);
        t.fill.style.left = railPct(v.low); t.fill.style.right = `${100 - valueToPct(v.high, dmin, dmax) * 100}%`;
        setAria(t.low, v.low, "Heat setpoint"); setAria(t.high, v.high, "Cool setpoint");
      } else if (one) {
        t.low.style.left = left(v.temp);
        if (v.mode === "heat") { t.fill.style.left = "0%"; t.fill.style.right = `${100 - valueToPct(v.temp, dmin, dmax) * 100}%`; }
        else { t.fill.style.left = railPct(v.temp); t.fill.style.right = "0%"; }
        setAria(t.low, v.temp, v.mode === "heat" ? "Heat setpoint" : "Cool setpoint");
      } else { t.fill.style.left = "0%"; t.fill.style.right = "100%"; }
      t.now.style.left = `calc(${KNOB / 2}px + (100% - ${KNOB}px) * ${valueToPct(v.cur ?? dmin, dmin, dmax)})`;
      t.now.style.display = v.cur == null || v.mode === "off" ? "none" : "";
    }

    _renderBlocks(entity, t, v) {
      const spec = v.mode === "heat_cool" ? [["Heat", "low", v.low], ["Cool", "high", v.high]] : v.mode === "heat" ? [["Heat to", "temp", v.temp]] : v.mode === "cool" ? [["Cool to", "temp", v.temp]] : [];
      const sig = spec.map((s) => s[1] + s[2]).join("|") + v.mode;
      if (t.sig === sig) return;
      t.sig = sig;
      t.blocks.innerHTML = "";
      for (const [label, which, val] of spec) {
        const d = document.createElement("div");
        d.className = "blk";
        d.innerHTML = `<span class="k">${label}</span><div class="row"><button class="round" aria-label="${label} lower">−</button><b>${val}°</b><button class="round" aria-label="${label} higher">+</button></div>`;
        const [dn, up] = d.querySelectorAll("button");
        dn.addEventListener("click", () => this._nudge(entity, which, -v.step));
        up.addEventListener("click", () => this._nudge(entity, which, v.step));
        t.blocks.appendChild(d);
      }
    }

    _nudge(entity, which, delta) {
      const v = this._vals(entity);
      if (!v) return;
      let next;
      if (which === "temp") next = { temp: clamp(v.temp + delta, v.min, v.max) };
      else next = moveHandle(which, (which === "low" ? v.low : v.high) + delta, v.low, v.high, v.min, v.max, v.step);
      this._setPending(entity, next);
      const t = this._tiles.get(entity);
      t.sig = null;
      this._renderTile(entity, t);
      clearTimeout(this._debounce[entity]);
      this._debounce[entity] = setTimeout(() => this._commit(entity), 700);
    }

    _setPending(entity, vals) {
      const cur = this._pending.get(entity) || {};
      this._pending.set(entity, { ...cur, ...vals, until: Date.now() + 8000 });
    }

    _fail(entity, t, text) {
      this._pending.delete(entity);
      t.noteErr = true;
      t.note.className = "note err";
      t.note.textContent = text;
      setTimeout(() => { t.noteErr = false; this._renderTile(entity, t); }, 6000);
      t.sig = null;
      this._renderTile(entity, t);
      t.note.className = "note err";
      t.note.textContent = text;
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
        this._fail(entity, t, "That change was not accepted. The thermostat kept its old setting.");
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
        this._fail(entity, t, "That mode was not accepted. The thermostat kept its old mode.");
      }
    }

    _wireDrag(t) {
      const entity = t.cfg.entity;
      const toValue = (ev) => {
        const r = t.rail.getBoundingClientRect();
        return pctToValue((ev.clientX - r.left) / (r.width || 1), t.dom[0], t.dom[1]);
      };
      const apply = (ev) => {
        const v = this._vals(entity);
        if (!v || !t.drag) return;
        const raw = toValue(ev);
        if (v.mode === "heat_cool") this._setPending(entity, moveHandle(t.drag.which, raw, v.low, v.high, v.min, v.max, v.step));
        else this._setPending(entity, { temp: clamp(roundStep(raw, v.step), v.min, v.max) });
        this._renderTile(entity, t);
        // the numbers follow the finger while it is down
        const nv = this._vals(entity);
        t.sig = null;
        this._renderBlocks(entity, t, nv);
        t.sig = null;
      };
      t.slider.addEventListener("pointerdown", (ev) => {
        const v = this._vals(entity);
        if (!v || v.mode === "off") return;
        ev.preventDefault();
        const raw = toValue(ev);
        let which = "temp";
        if (v.mode === "heat_cool") which = ev.target.classList.contains("k-high") ? "high" : ev.target.classList.contains("k-low") ? "low" : nearestHandle(raw, v.low, v.high);
        t.drag = { which };
        t.slider.setPointerCapture(ev.pointerId);
        apply(ev);
      });
      t.slider.addEventListener("pointermove", (ev) => { if (t.drag) apply(ev); });
      const end = () => {
        if (!t.drag) return;
        t.drag = null;
        t.sig = null;
        this._renderTile(entity, t);
        this._commit(entity);
      };
      t.slider.addEventListener("pointerup", end);
      t.slider.addEventListener("pointercancel", end);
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
