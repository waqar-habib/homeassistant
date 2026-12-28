// Paper and glass. Content is plain opaque paper; only things you steer with (dock, rail, tool buttons, sheets) are glass.
import { css } from './lit-3.3.3.js';

export const styles = css`
:host {
  display: block; margin: 0; color: var(--ink); background: var(--canvas);
  --canvas: #e6e0d6; --paper: #fdfaf3; --well: #f3ede1; --rule: #e4dccd; --ink: #2a2622; --ink-2: #665d52; --ink-3: #aca294;
  --clay: #a4704b; --clay-ink: #84532f; --on-clay: #fffaf2; --lamp: #e2a53a; --lamp-well: #fbecc8; --lamp-ink: #7a5200;
  --heat: #9c462c; --cool: #2f6480; --safe-ink: #3f6b50; --safe-well: #e2ecdf; --alert: #a82a1e; --alert-well: #f9e2da;
  --glass: rgba(251, 247, 239, .88); --glass-solid: #fbf7ee; --glass-edge: rgba(255, 255, 255, .85); --glass-line: rgba(70, 52, 34, .13);
  --lens: var(--paper); --shade: 84, 62, 38; --lift: 0 1px 2px rgba(var(--shade), .07), 0 8px 22px rgba(var(--shade), .06);
  --float: 0 2px 5px rgba(var(--shade), .10), 0 14px 34px rgba(var(--shade), .20);
  --serif: 'Paper Serif', 'New York', ui-serif, Georgia, serif; --sans: 'Paper Sans', -apple-system, system-ui, sans-serif;
  --tap: 44px; --gap: 14px; --pad: 20px; --radius: 22px; --step: 1;
  font: 400 calc(15px * var(--step))/1.4 var(--sans); -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent;
}
:host([look='night']) {
  color-scheme: dark;
  --canvas: #191613; --paper: #24201c; --well: #2f2a24; --rule: #3a332b; --ink: #f0e9dc; --ink-2: #b8ac9a; --ink-3: #6f6558;
  --clay: #b98058; --clay-ink: #dca57c; --on-clay: #1d1510; --lamp: #e2a53a; --lamp-well: #4b3a18; --lamp-ink: #f3cd84;
  --heat: #e08a6b; --cool: #82b6d0; --safe-ink: #9cc7a8; --safe-well: #2c3a2f; --alert: #f0958a; --alert-well: #48251f;
  --glass: rgba(52, 46, 39, .9); --glass-solid: #332d26; --glass-edge: rgba(255, 255, 255, .13); --glass-line: rgba(0, 0, 0, .5); --lens: #4a4136; --shade: 0, 0, 0;
}
* { box-sizing: border-box; }
button, input { font: inherit; color: inherit; }
button { border: 0; background: none; padding: 0; cursor: pointer; text-align: inherit; touch-action: manipulation; }
button:disabled { cursor: default; }
h1, h2, p, ul { margin: 0; padding: 0; font-weight: inherit; }
ul { list-style: none; }
:focus-visible { outline: 2px solid var(--clay-ink); outline-offset: 2px; }
.ico { width: 1.45em; height: 1.45em; flex: none; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; display: block; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.caps { font-size: .74em; font-weight: 600; letter-spacing: .09em; text-transform: uppercase; color: var(--ink-2); }

/* ---- shell ---- */
.app { min-height: calc(100vh - var(--top, 56px)); min-height: calc(100dvh - var(--top, 56px) - env(safe-area-inset-bottom, 0px)); display: flex; flex-direction: column; background: var(--canvas); }
.stage { flex: 1; min-width: 0; padding: 12px 14px 20px; }
.head { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; margin-bottom: 12px; }
.head h1 { font: 400 1.62em/1.1 var(--serif); letter-spacing: -.01em; }
.board { display: grid; gap: var(--gap); }
.col { display: grid; gap: var(--gap); min-width: 0; align-content: start; }

.glass {
  background: var(--glass); -webkit-backdrop-filter: blur(22px) saturate(125%); backdrop-filter: blur(22px) saturate(125%);
  box-shadow: inset 0 1px 0 var(--glass-edge), inset 0 0 0 1px var(--glass-line), var(--float);
}
:host([solid]) .glass { background: var(--glass-solid); -webkit-backdrop-filter: none; backdrop-filter: none; }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) { .glass { background: var(--glass-solid); -webkit-backdrop-filter: none; backdrop-filter: none; } }
@media (prefers-contrast: more) { :host { --ink-2: var(--ink); --rule: var(--ink-3); } }

.tools { display: flex; border-radius: 999px; padding: 2px; }
.tools button, .round { width: var(--tap); height: var(--tap); border-radius: 50%; display: grid; place-items: center; }
.tools button[aria-pressed='true'] { background: var(--clay); color: var(--on-clay); }
.add { background: var(--clay); color: var(--on-clay); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .28), var(--float); }
.tools button:active, .round:active, .tabs button:active { transform: scale(.94); }

.tabs { position: relative; display: grid; border-radius: 999px; padding: 4px; }
.tabs button { position: relative; z-index: 1; border-radius: 999px; display: grid; place-items: center; align-content: center; gap: 1px; color: var(--ink-2); font-weight: 500; }
.tabs button[aria-current='page'] { color: var(--clay-ink); }
.tabs .lens { position: absolute; z-index: 0; border-radius: 999px; background: var(--lens); box-shadow: 0 1px 3px rgba(var(--shade), .18); transition: transform .38s cubic-bezier(.3, 1.25, .5, 1); }

/* Phone: tabs and the add button float over the paper at thumb height. */
.dock { position: sticky; z-index: 5; bottom: calc(10px + env(safe-area-inset-bottom, 0px)); margin: auto 14px 0; display: flex; gap: 10px; align-items: center; }
.dock .tabs { flex: 1; grid-auto-flow: column; grid-auto-columns: 1fr; }
.dock .tabs button { height: 50px; font-size: 11px; }
.dock .lens { top: 4px; bottom: 4px; left: 4px; width: calc((100% - 8px) / var(--n)); transform: translateX(calc(100% * var(--i))); }
.dock .add { margin-left: auto; width: 56px; height: 56px; flex: none; }

/* Tablet: everything sits on the right edge, one thumb away. */
.app[data-shell='rail'] { flex-direction: row; }
.app[data-shell='rail'] .stage { padding: 16px 0 16px 18px; }
.rail { width: 104px; flex: none; position: sticky; top: var(--top, 56px); height: calc(100vh - var(--top, 56px)); height: calc(100dvh - var(--top, 56px)); padding: 16px 0; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 10px; }
.rail .now { font: 500 1.4em/1 var(--serif); text-align: center; font-variant-numeric: lining-nums tabular-nums; }
.rail .now small { display: block; margin-top: 3px; }
.rail .tools { flex-direction: column; }
.rail .tabs { width: 80px; grid-auto-rows: 60px; border-radius: 40px; padding: 5px; }
.rail .tabs button { font-size: 12px; border-radius: 34px; }
.rail .lens { left: 5px; right: 5px; top: 5px; height: 60px; border-radius: 34px; transform: translateY(calc(100% * var(--i))); }
.rail .add { width: 60px; height: 60px; }

/* Desk: a labelled sidebar. */
.app[data-shell='side'] { flex-direction: row; }
.app[data-shell='side'] .stage { padding: 20px 24px 28px 20px; }
.side { width: 216px; flex: none; position: sticky; top: calc(var(--top, 56px) + 20px); height: calc(100vh - var(--top, 56px) - 40px); margin: 20px 0 20px 20px; border-radius: 26px; padding: 20px 12px 12px; display: flex; flex-direction: column; gap: 18px; }
.side .tabs { padding: 0; border-radius: 0; grid-auto-rows: 44px; }
.side .tabs button, .side .line { display: flex; justify-content: flex-start; align-items: center; gap: 12px; padding: 0 12px; border-radius: 14px; font-size: 1em; }
.side .lens { inset: 0 0 auto 0; height: 44px; border-radius: 14px; transform: translateY(calc(100% * var(--i))); }
.side .foot { margin-top: auto; display: grid; gap: 2px; }
.side .line { min-height: 44px; color: var(--ink-2); width: 100%; }
.side .line:hover, .side .tabs button:hover { color: var(--ink); }
.side .line[aria-pressed='true'] { background: var(--clay); color: var(--on-clay); }
.side kbd { margin-left: auto; font: 500 .8em var(--sans); color: var(--ink-2); }

:host([kiosk]) { --tap: 48px; --gap: 12px; --pad: 18px; }
/* The kitchen tablet is 1138 x 711 page pixels: the whole Today page has to fit without scrolling. */
:host([kiosk]) .app[data-shell='rail'] .stage { padding: 12px 0 12px 14px; }
:host([kiosk]) .rail { width: 96px; padding: 12px 0; }
:host([kiosk]) .rail .tabs { grid-auto-rows: 56px; } :host([kiosk]) .rail .lens { height: 56px; }
:host([kiosk]) .paper { padding-top: 14px; padding-bottom: 12px; }
:host([kiosk]) .row, :host([kiosk]) .hit { min-height: 50px; } :host([kiosk]) .taps button { min-height: 50px; }
:host([kiosk]) .row:has(> .pill) { padding: 3px 0; } :host([kiosk]) .therm + .therm { margin-top: 10px; padding-top: 8px; }
:host([kiosk]) .glass { background: var(--glass-solid); -webkit-backdrop-filter: none; backdrop-filter: none; }

/* ---- paper ---- */
.paper { container-type: inline-size; position: relative; background: var(--paper); border-radius: var(--radius); padding: 18px var(--pad) 16px; box-shadow: var(--lift); min-width: 0; }
.paper > header { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 6px; }
.paper h2 { font: 500 1.3em/1.2 var(--serif); }
.paper > .sr + * { margin-top: 0; }
.quiet { color: var(--ink-2); font-size: .92em; }
.link { color: var(--clay-ink); font-weight: 600; font-size: .92em; min-height: var(--tap); margin: calc((1.4em - var(--tap)) / 2) 0; display: inline-flex; align-items: center; justify-content: flex-end; min-width: 48px; }
.row { display: flex; align-items: center; gap: 12px; min-height: 56px; }
.row + .row { border-top: 1px solid var(--rule); }
.row:has(> .pill) { padding: 5px 0; }
.hit { flex: 1; min-width: 0; min-height: 56px; display: flex; align-items: center; gap: 13px; border-radius: 12px; }
.mark { width: 36px; height: 36px; flex: none; border-radius: 50%; display: grid; place-items: center; color: var(--ink-2); box-shadow: inset 0 0 0 1.5px var(--ink-3); transition: background .2s, color .2s, box-shadow .2s; }
.row .mark.face { width: 44px; height: 44px; box-shadow: 0 0 0 1px var(--rule); overflow: hidden; background: var(--well); }
.mark.face img { width: 100%; height: 100%; object-fit: cover; }
.is-on .mark { background: var(--lamp); color: #3b2800; box-shadow: none; }
.is-good .mark { background: var(--safe-well); color: var(--safe-ink); box-shadow: none; }
.is-bad .mark { background: var(--alert-well); color: var(--alert); box-shadow: none; }
.is-off .mark { box-shadow: inset 0 0 0 1.5px var(--rule); color: var(--ink-3); }
.is-wait .mark { animation: wait 1s ease-in-out infinite alternate; }
@keyframes wait { to { opacity: .35; } }
.txt { min-width: 0; display: grid; gap: 1px; }
.txt b { font: 450 1.14em/1.25 var(--serif); overflow-wrap: anywhere; }
.txt small { font-size: .87em; color: var(--ink-2); }
.is-bad .txt small, .is-armed .txt small { color: var(--alert); font-weight: 600; }
.is-off .txt b { color: var(--ink-2); }
.pill { flex: none; min-height: var(--tap); padding: 0 16px; border-radius: 999px; background: var(--well); font-weight: 600; font-size: .95em; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
.pill:active { transform: scale(.97); }
.pill.strong { background: var(--clay-ink); color: var(--paper); }
.pill.danger { background: var(--alert); color: var(--paper); }
.pill:disabled { opacity: .5; }

/* date and weather */
.date { display: flex; align-items: center; gap: 16px; font-variant-numeric: lining-nums; }
.date .num { font: 300 5.4em/.8 var(--serif); padding: .07em 0 .03em; letter-spacing: -.045em; margin-left: -.03em; }
.date .wk { flex: 1; min-width: 0; display: grid; gap: 2px; color: var(--ink-2); }
.date .wk b { font: 400 1.65em/1.1 var(--serif); color: var(--ink); }
.under { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; border-top: 1px solid var(--rule); margin-top: 14px; padding-top: 9px; font-variant-numeric: lining-nums; }
.hijri { color: var(--clay-ink); font: italic 450 1.16em/1.3 var(--serif); }
.date .sky { display: grid; gap: 2px; justify-items: end; text-align: right; color: var(--ink-2); }
.date .sky b { display: flex; gap: 6px; align-items: center; font: 400 1.65em/1.1 var(--serif); color: var(--ink); }
.date .sky .ico { width: .95em; height: .95em; color: var(--clay-ink); }

/* prayer times */
.coming { position: relative; overflow: hidden; background: var(--well); border-radius: 16px; padding: 14px 16px 16px; font-variant-numeric: lining-nums tabular-nums; }
.coming > :not(.khatam) { position: relative; }
.khatam { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: var(--rule); stroke-width: 1; }
.coming .line { display: flex; align-items: baseline; gap: 10px; margin: 2px 0 12px; }
.coming .line b { font: 400 1.95em/1.15 var(--serif); }
.coming time { color: var(--ink-2); }
.coming .left { margin-left: auto; text-align: right; white-space: nowrap; }
.coming .left b { font-size: 1.45em; }
.coming .bar { height: 6px; border-radius: 3px; background: color-mix(in srgb, var(--ink-3) 45%, transparent); overflow: hidden; }
.coming .bar i { display: block; height: 100%; border-radius: 3px; background: var(--clay); }
.salah { margin-top: 6px; font-variant-numeric: lining-nums tabular-nums; }
.salah li { display: flex; align-items: center; gap: 13px; min-height: 44px; }
.salah li + li { border-top: 1px solid var(--rule); }
.salah .ico { color: var(--ink-2); margin: 0 6px; }
.salah b { font: 450 1.14em/1.25 var(--serif); }
.salah time { margin-left: auto; font-weight: 500; }
.salah .past b, .salah .past time { color: var(--ink-2); font-weight: 400; }
.salah .past .ico { color: var(--ink-3); }
.salah .next .ico, .salah .next b, .salah .next time { color: var(--clay-ink); }
.salah .next .caps { color: var(--clay-ink); border: 1px solid currentColor; border-radius: 999px; padding: 1px 8px; }

/* shopping */
.tick { width: 100%; display: flex; align-items: center; gap: 13px; min-height: var(--tap); font: 450 1.12em/1.3 var(--serif); }
.tick i { width: 22px; height: 22px; flex: none; border-radius: 50%; display: grid; place-items: center; box-shadow: inset 0 0 0 1.5px var(--ink-2); color: transparent; }
.tick i .ico { width: 14px; height: 14px; stroke-width: 2.4; }
.tick.done { color: var(--ink-2); text-decoration: line-through; }
.tick.done i { background: var(--clay); color: var(--on-clay); box-shadow: none; }
.tick span { overflow-wrap: anywhere; }
.entry { display: flex; align-items: center; gap: 10px; border-top: 1px solid var(--rule); margin-top: 6px; padding-top: 6px; }
.entry input { flex: 1; min-width: 0; height: var(--tap); border: 0; background: none; font-size: max(16px, 1em); outline-offset: -2px; border-radius: 8px; }
input::placeholder { color: var(--ink-2); opacity: 1; }

/* scenes */
.taps { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 8px; }
.taps button { min-height: 58px; border-radius: 16px; background: var(--well); padding: 8px 14px; display: flex; align-items: center; gap: 11px; font-weight: 500; }
.taps button .ico { color: var(--clay-ink); }
.taps button:active { transform: scale(.98); }
.taps button.is-wait { opacity: .6; }

/* sliders: an ink line that fills */
.slide { display: flex; align-items: center; gap: 12px; padding: 0 0 8px 49px; margin-top: -6px; font-size: .87em; color: var(--ink-2); }
.slide output { width: 3.2em; text-align: right; font-variant-numeric: lining-nums tabular-nums; }
input[type='range'] { -webkit-appearance: none; appearance: none; flex: 1; min-width: 0; height: var(--tap); margin: 0; background: none; touch-action: pan-y; cursor: pointer; }
input[type='range']::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; background: linear-gradient(to right, var(--fill, var(--lamp)) var(--v), var(--rule) var(--v)); }
input[type='range']::-webkit-slider-thumb { -webkit-appearance: none; width: 26px; height: 26px; margin-top: -10px; border-radius: 50%; background: var(--paper); box-shadow: 0 0 0 1.5px var(--ink-2), 0 2px 5px rgba(var(--shade), .2); }
input[type='range']::-moz-range-track { height: 6px; border-radius: 3px; background: linear-gradient(to right, var(--fill, var(--lamp)) var(--v), var(--rule) var(--v)); }
input[type='range']::-moz-range-thumb { width: 24px; height: 24px; border: 1.5px solid var(--ink-2); border-radius: 50%; background: var(--paper); }

/* climate: a tailor's ruler */
.therm + .therm { border-top: 1px solid var(--rule); margin-top: 14px; padding-top: 14px; }
.therm .top { display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: var(--tap); }
.therm .top { margin-bottom: 8px; }
.therm .deg { font: 300 2.7em/1 var(--serif); font-variant-numeric: lining-nums; letter-spacing: -.02em; }
.ruler { width: 100%; height: 40px; display: block; overflow: visible; }
.ruler .t { stroke: var(--ink-3); stroke-width: 1; } .ruler .t5 { stroke: var(--ink-2); }
.ruler text { font: 500 11px var(--sans); fill: var(--ink-2); text-anchor: middle; }
.steps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 6px; }
.stepper { display: flex; align-items: center; justify-content: space-between; background: var(--well); border-radius: 999px; }
.stepper button { width: var(--tap); height: var(--tap); border-radius: 50%; display: grid; place-items: center; flex: none; }
.stepper button:active { background: var(--rule); }
.stepper span { white-space: nowrap; text-align: center; line-height: 1.1; font-size: .76em; color: var(--ink-2); }
.stepper b { display: block; font: 500 1.65em/1.1 var(--serif); font-variant-numeric: lining-nums; color: var(--ink); }
.heat b { color: var(--heat); } .cool b { color: var(--cool); }

/* weather, cameras, facts */
.wx { display: flex; align-items: center; gap: 16px; margin: 4px 0 12px; }
.wx > .ico { width: 44px; height: 44px; stroke-width: 1.1; color: var(--clay-ink); }
.wx b { font: 300 3em/1 var(--serif); font-variant-numeric: lining-nums; }
.days { display: grid; grid-template-columns: repeat(5, 1fr); border-top: 1px solid var(--rule); padding-top: 12px; text-align: center; font-variant-numeric: lining-nums; }
.days li { display: grid; gap: 5px; justify-items: center; }
.days b { font: 500 1.14em/1 var(--serif); }
/* same-shape box for a still, a last frame and live video */
.shot + .shot { margin-top: 10px; }
.shot .view { position: relative; display: block; width: 100%; aspect-ratio: 16 / 9; max-height: max(170px, calc((100dvh - var(--top, 56px) - 280px) / 2)); border-radius: 14px; overflow: hidden; background: var(--well); margin-top: 8px; }
.shot img, .shot .blank, .shot .live { position: absolute; inset: 0; width: 100%; height: 100%; }
.shot img { object-fit: cover; }
.shot .blank { display: grid; place-items: center; color: var(--ink-2); }
.shot .live { opacity: 0; pointer-events: none; display: grid; align-items: center; background: #000; transition: opacity .3s; --ha-card-border-radius: 0; --ha-card-border-width: 0; --ha-card-box-shadow: none; }
.shot .live.on { opacity: 1; }
.shot .tag { position: absolute; left: 10px; bottom: 10px; padding: 3px 10px; border-radius: 999px; background: rgba(30, 25, 20, .78); color: #fffaf2; font-size: .84em; font-weight: 600; }
.shot .tag.on::before { content: ''; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: #ff7a66; margin-right: 6px; vertical-align: .08em; }
.shot .tag.play { padding: 9px; border-radius: 50%; } .shot .tag.play .ico { width: 16px; height: 16px; }
.shot .cap { display: flex; align-items: center; gap: 10px; min-height: 44px; }
.shot .cap b { flex: 1; } .shot .cap .round { margin-right: -10px; color: var(--ink-2); }
.fact { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 44px; }
.fact + .fact { border-top: 1px solid var(--rule); }
.fact b { font: 450 1.12em/1.25 var(--serif); }
.fact span { color: var(--ink-2); text-align: right; font-variant-numeric: lining-nums; }
.fact.err span { color: var(--alert); font-weight: 600; }
.fact.hot span { color: var(--clay-ink); font-weight: 600; }
.twice { border-top: 1px dashed var(--ink-3); margin-top: 8px; }

/* narrow cards, wherever they are */
@container (max-width: 320px) { .date { gap: 12px; } .date .num { font-size: 4.7em; } .date .wk b, .date .sky b { font-size: 1.42em; } }
@container (max-width: 300px) { .steps { gap: 8px; } .stepper button { width: 44px; } }
@container (max-width: 256px) { .steps { grid-template-columns: minmax(0, 1fr); gap: 6px; } }
@container (max-width: 292px) {
  .date { gap: 11px; } .date .num { font-size: 4.3em; } .date .wk b, .date .sky b { font-size: 1.32em; } .date .wk, .date .sky { font-size: .94em; }
  .coming .line b { font-size: 1.7em; } .coming .left b { font-size: 1.25em; }
  .taps { gap: 8px; } .taps button { padding: 8px 10px; gap: 8px; }
}

/* arranging */
.paper.edit { outline: 1.5px dashed var(--ink-3); outline-offset: -1.5px; }
.paper.edit > :not(.arr) { opacity: .45; pointer-events: none; }
.paper.drag { opacity: .7; box-shadow: var(--float); }
.arr { display: flex; align-items: center; gap: 2px; margin: -8px -10px 8px; border-bottom: 1px solid var(--rule); padding-bottom: 4px; }
.arr b { flex: 1; font-weight: 600; font-size: .92em; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.arr button { width: 40px; height: var(--tap); display: grid; place-items: center; border-radius: 10px; }
.arr button:disabled { opacity: .25; }
.arr .grip { cursor: grab; touch-action: none; color: var(--ink-2); }
.empty { border: 1.5px dashed var(--ink-3); border-radius: var(--radius); min-height: 96px; display: grid; place-items: center; color: var(--ink-2); }
.tray { margin-top: var(--gap); border: 1.5px dashed var(--ink-3); border-radius: var(--radius); padding: 14px var(--pad) 18px; }
.tray div { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.tray .pill { background: var(--paper); }

.pagefoot { display: flex; justify-content: center; gap: 10px; margin: 20px 0 12px; }
.pagefoot .pill { background: none; color: var(--ink-2); }

/* sheets and notes */
dialog { border: 0; padding: 0; color: var(--ink); background: var(--glass-solid); box-shadow: inset 0 1px 0 var(--glass-edge), 0 0 0 1px var(--glass-line), var(--float); width: min(460px, calc(100vw - 24px)); max-height: min(84vh, 720px); border-radius: 28px; overflow: auto; overscroll-behavior: contain; }
dialog::backdrop { background: rgba(58, 45, 30, .34); }
dialog[open] { animation: rise .3s cubic-bezier(.25, 1.1, .4, 1); }
@media (max-width: 699px) { dialog { margin: auto auto calc(12px + env(safe-area-inset-bottom, 0px)); } dialog.find { margin: calc(12px + env(safe-area-inset-top, 0px)) auto auto; } }
@keyframes rise { from { transform: translateY(24px); opacity: 0; } }
.sheet { padding: 22px 22px 20px; }
.sheet h2 { font: 400 1.6em/1.2 var(--serif); }
.sheet .quiet { margin-top: 6px; }
.btns { display: grid; gap: 10px; margin-top: 20px; }
.btns .pill { min-height: 52px; font-size: 1.05em; }
.field { display: flex; align-items: center; gap: 10px; background: var(--well); border-radius: 999px; padding: 0 6px 0 16px; }
.field input { flex: 1; min-width: 0; height: 52px; border: 0; background: none; font-size: max(16px, 1.05em); outline: none; }
.field:focus-within { outline: 2px solid var(--clay-ink); outline-offset: 2px; }
.found { margin-top: 10px; }
.opt { display: flex; align-items: center; justify-content: space-between; gap: 14px; min-height: 64px; }
.opt + .opt { border-top: 1px solid var(--rule); }
.seg { display: flex; background: var(--well); border-radius: 999px; padding: 3px; }
.seg button { min-height: 40px; padding: 0 14px; border-radius: 999px; font-weight: 500; }
.seg button[aria-pressed='true'] { background: var(--paper); box-shadow: 0 1px 3px rgba(var(--shade), .2); color: var(--clay-ink); }
.note { position: fixed; z-index: 20; left: 50%; bottom: calc(92px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); width: max-content; max-width: calc(100vw - 32px); padding: 13px 20px; border-radius: 22px; background: var(--ink); color: var(--paper); font-weight: 500; animation: rise2 .25s ease-out; }
@keyframes rise2 { from { opacity: 0; transform: translate(-50%, 10px); } }
.fail { padding: 28px; }
.board.turn .paper { animation: settle .34s cubic-bezier(.2, .8, .3, 1) backwards; }
@keyframes settle { from { transform: translateY(8px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
`;
