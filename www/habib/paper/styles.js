// The Paper look: a soft linen page, cards in three shades with a white rim, bronze for what is on. Tokens first, then parts.
// --s is the text size, --u how much larger the screen is than the kitchen tablet (1 there and on phones).
import { css } from './lit-3.3.3.js';

export const styles = css`
:host {
  display: block; margin: 0; color: var(--ink); background: var(--canvas);
  --canvas: #eceae5; --bg: radial-gradient(90% 75% at 12% 0%, #fbfaf7 0%, transparent 70%), radial-gradient(85% 80% at 100% 100%, #d3c4a6 0%, transparent 62%), linear-gradient(160deg, #eceae5, #d9d6cf);
  --card: rgba(249, 247, 243, .82); --card-solid: #f7f5f0; --rim: rgba(255, 255, 255, .92); --tile: rgba(255, 255, 255, .62); --raised: #ffffff; --glass: rgba(247, 245, 240, .8); --track: rgba(70, 60, 45, .085); --line: rgba(70, 58, 40, .14);
  --ink: #211e1a; --ink-2: #5d574e; --ink-3: #a59d90;
  --accent: #8a6a3c; --accent-ink: #7a5b2e; --on-accent: #ffffff; --bronze: #b0915f; --on-bronze: #ffffff; --glow: rgba(214, 170, 92, .38);
  --cta: #2d2823; --on-cta: #fbf8f2; --heat: #9c4322; --cool: #2f6480; --good: #4c7a5e; --good-ink: #2f6245; --good-well: #dfe9df; --terra: #b8582f; --alert: #a3301c; --alert-well: #f3dcd2;
  --shade: 74, 58, 36; --lift: 0 1px 2px rgba(var(--shade), .06), 0 10px 26px rgba(var(--shade), .09); --float: 0 2px 6px rgba(var(--shade), .12), 0 24px 60px rgba(var(--shade), .3);
  --serif: 'Paper Serif', 'New York', ui-serif, Georgia, serif; --sans: 'Paper Sans', -apple-system, system-ui, sans-serif;
  --u: 1; --z: var(--u); --s: 1; --r: min(var(--s), calc(1.2 * var(--u))); --tap: max(44px, calc(44px * var(--s))); --gap: calc(11px * var(--u)); --pad: calc(16px * var(--u)); --radius: calc(22px * var(--u)); --radius-t: calc(15px * var(--u));
  font: 400 calc(15px * var(--s))/1.4 var(--sans); -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent;
}
:host([look='night']) {
  color-scheme: dark;
  --canvas: #171412; --bg: radial-gradient(90% 75% at 12% 0%, #221d19 0%, transparent 70%), radial-gradient(85% 80% at 100% 100%, #33291c 0%, transparent 62%), #171412;
  --card: rgba(38, 33, 30, .88); --card-solid: #231f1c; --rim: rgba(255, 238, 214, .09); --tile: rgba(255, 244, 228, .055); --raised: #4a4138; --glass: rgba(35, 31, 28, .8); --track: rgba(255, 240, 220, .08); --line: rgba(255, 238, 214, .13);
  --ink: #f2ebe0; --ink-2: #bdb1a0; --ink-3: #7a6f61;
  --accent: #c39a5c; --accent-ink: #dcb67c; --on-accent: #1d1610; --bronze: #b98f52; --on-bronze: #1d1610; --glow: rgba(214, 170, 92, .2);
  --cta: #efe6d8; --on-cta: #211c17; --heat: #e9956f; --cool: #86b8d1; --good: #7fae90; --good-ink: #9fcbad; --good-well: #26352b; --terra: #dd8157; --alert: #f29c86; --alert-well: #48261d; --shade: 0, 0, 0;
}
:host([solid]) { --card: var(--card-solid); }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) { :host { --card: var(--card-solid); } }
@media (prefers-contrast: more) { :host { --ink-2: var(--ink); --line: var(--ink-3); } }
* { box-sizing: border-box; }
button, input { font: inherit; color: inherit; }
button { border: 0; background: none; padding: 0; cursor: pointer; text-align: inherit; touch-action: manipulation; }
button:disabled { cursor: default; }
h1, h2, h3, p, ul { margin: 0; padding: 0; font-weight: inherit; }
ul { list-style: none; }
b { font-weight: 600; } small { font-size: .86em; color: var(--ink-2); }
:focus-visible { outline: 2px solid var(--accent-ink); outline-offset: 2px; }
.ico { width: 1.45em; height: 1.45em; flex: none; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; display: block; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.probe { position: absolute; top: 0; left: 0; visibility: hidden; pointer-events: none; white-space: nowrap; font: 600 20px var(--sans); } .probe i { font: 300 20px var(--serif); }
.caps { font-size: .76em; font-weight: 600; letter-spacing: .07em; text-transform: uppercase; color: var(--ink-2); }
.quiet { color: var(--ink-2); font-size: .92em; } .quiet.bad, b.bad { color: var(--alert); font-weight: 600; } .quiet.good, b.good { color: var(--good-ink); } .mid { text-align: center; }
.date, .under, .coming, .salah, .top, .big, .now, .deg, .facts2, .days, .wx, .fact, .week, .trend, .stepper, .word, .feed time { font-variant-numeric: lining-nums tabular-nums; }

/* ---- page ---- */
.bg { position: fixed; inset: 0; background: var(--bg); background-color: var(--canvas); }
.app { position: relative; min-height: calc(100vh - var(--top, 0px)); min-height: calc(100dvh - var(--top, 0px)); padding: 0 calc(14px * var(--u)) calc(12px * var(--u) + env(safe-area-inset-bottom, 0px)); }
.top { position: sticky; z-index: 5; top: var(--top, 0px); display: flex; align-items: center; gap: calc(10px * var(--u)); padding: calc(8px * var(--u)) 0; }
/* What scrolls under the header fades into the page instead of showing through the title. */
.top::before { content: ''; position: absolute; z-index: -1; inset: calc(var(--top, 0px) * -1) -14px -6px; background: linear-gradient(var(--canvas) 78%, transparent); opacity: 0; transition: opacity .2s; } :host([scrolled]) .top::before { opacity: .97; }
.title { flex: 1 0 auto; max-width: 100%; display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 calc(14px * var(--u)); } .title h1 { font: 650 1.45em/1.12 var(--sans); letter-spacing: -.02em; } .title p { color: var(--ink-2); font-size: .95em; margin-top: 2px; }
.pills, .nav { display: flex; gap: 8px; flex: none; } .pills { min-width: 0; flex: 0 1 auto; overflow-x: auto; scrollbar-width: none; padding: 6px 4px; margin: -6px -4px; }
.chip { flex: none; display: inline-flex; align-items: center; min-height: var(--tap); padding: 0 16px; border-radius: 999px; background: var(--card-solid); box-shadow: inset 0 0 0 1px var(--rim), var(--lift); font-size: .95em; white-space: nowrap; color: var(--ink-2); }
.chip b { color: var(--ink); margin-left: .28em; } .chip b.good { color: var(--good-ink); } .chip b.bad { color: var(--alert); }
.nav .chip { gap: 9px; color: var(--ink); font-weight: 600; } .chip .ico { width: 1.25em; height: 1.25em; }
.chip:active, .pill:active, .round:active, .power:active { transform: scale(.97); }
.board { position: relative; display: grid; gap: var(--gap); }
.col { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; }
/* A card is as tall as what it holds. Only a chart grows, so a chart page still fills the screen. */
.app[data-shell='wide'] { display: flex; flex-direction: column; } .app[data-shell='wide'] .board { flex: 1 0 auto; }
.app[data-shell='wide'] .col > :last-child:has(> paper-chart):not(.shut) { display: flex; flex-direction: column; flex: 1 0 auto; }
.app[data-shell='phone'] .top { gap: 8px; }
.app:not([data-shell='wide']) .top { flex-wrap: wrap; row-gap: 8px; } .app:not([data-shell='wide']) .title { flex: 1 1 0; } .app:not([data-shell='wide']) .nav { order: 1; } .app[data-shell='phone'] .arranging .nav { gap: 6px; } .arranging .chip:disabled b, .arranging .chip:disabled { opacity: .55; } .app[data-shell='phone'] .arranging .title p { flex-basis: 100%; font-size: .82em; }
.app:not([data-shell='wide']) .pills { order: 2; flex: 1 0 100%; margin: 0 -14px -4px; padding: 2px 14px 8px; } .pills:empty { display: none; } .pills::-webkit-scrollbar { display: none; }
/* A page that scrolls: single buttons stand two to a row. */
.app:not(.fixed) .col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; } .app:not(.fixed) .col > * { grid-column: 1 / -1; } .app:not(.fixed) .col > .item { grid-column: auto; }

/* ---- cards ---- */
.paper { container-type: inline-size; position: relative; background: var(--card); border-radius: var(--radius); padding: calc(12px * var(--u)) var(--pad); box-shadow: inset 0 0 0 1.5px var(--rim), var(--lift); min-width: 0; }
.group { display: grid; gap: var(--gap); grid-template-columns: repeat(auto-fit, minmax(min(100%, 15em), 1fr)); } .col > .bare { display: grid; } .group.cams { align-content: start; } .cams { grid-template-columns: repeat(auto-fit, minmax(min(100%, 16.5em), 1fr)); }
.paper > header, .shead { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; } .paper > header { margin-bottom: calc(7px * var(--z)); }
.ttl { flex: 1; min-width: 0; display: grid; gap: 1px; } .ttl small { font-size: .88em; }
h2 { font: 600 1.2em/1.25 var(--sans); letter-spacing: -.01em; } h3.caps { margin: calc(12px * var(--z)) 0 calc(6px * var(--z)); display: flex; justify-content: space-between; gap: calc(8px * var(--z)); } h3.caps span { text-transform: none; letter-spacing: 0; font-weight: 500; }
.more { display: inline-flex; align-items: center; gap: calc(4px * var(--z)); min-height: var(--tap); margin: calc((1.25em - var(--tap)) / 2) 0; } .more .ico { width: .95em; height: .95em; color: var(--ink-2); stroke-width: 2; }
.paper > header > .quiet, .paper > header > .link { flex: none; }
.fold { width: var(--tap); height: var(--tap); flex: none; display: grid; place-items: center; color: var(--ink-2); border-radius: 50%; margin: calc((1.5em - var(--tap)) / 2) calc(var(--tap) * -.28) calc((1.5em - var(--tap)) / 2) calc(var(--tap) * -.2); }
.fold .ico { width: 1.2em; height: 1.2em; stroke-width: 1.9; transition: transform .25s; } .fold[aria-expanded='false'] .ico { transform: rotate(180deg); }
.shut > header { margin: 0; } .paper.shut > header > .quiet { flex: 0 1 auto; min-width: 0; text-align: right; } .shut .ttl { flex: 1 0 auto; }
.shut .fold::after { content: ''; position: absolute; inset: 0; border-radius: var(--radius); }
.link { color: var(--accent-ink); font-weight: 600; font-size: .92em; min-height: var(--tap); margin: calc((1.4em - var(--tap)) / 2) 0; display: inline-flex; align-items: center; justify-content: flex-end; min-width: 48px; }
.mark { width: 2.4em; height: 2.4em; flex: none; border-radius: 50%; display: grid; place-items: center; color: var(--ink-2); background: var(--track); transition: background .2s, color .2s, box-shadow .2s; } .mark .ico { width: 1.3em; height: 1.3em; }
.row { display: flex; align-items: center; gap: calc(12px * var(--z)); min-height: calc(54px * var(--s)); } .row + .row { border-top: 1px solid var(--line); }
.hit { flex: 1; min-width: 0; min-height: calc(54px * var(--s)); display: flex; align-items: center; gap: calc(12px * var(--z)); border-radius: 12px; }
/* the button of a row looks smaller than it is to the finger, so two of them keep a clear gap */
.row > .pill { border: 4px solid transparent; background-clip: padding-box; box-shadow: inset 0 0 0 1px var(--line); padding: 0 calc(14px * var(--z)); margin-right: -4px; }
.row .mark.face { width: 2.9em; height: 2.9em; overflow: hidden; } .mark.face img { width: 100%; height: 100%; object-fit: cover; }
.is-on .mark { background: var(--bronze); color: var(--on-bronze); box-shadow: 0 0 0 5px var(--glow); } .is-good .mark { background: var(--good-well); color: var(--good-ink); } .is-bad .mark { background: var(--alert-well); color: var(--alert); } .is-off .mark { color: var(--ink-3); }
.is-wait .mark { animation: wait 1s ease-in-out infinite alternate; } @keyframes wait { to { opacity: .35; } }
.txt { min-width: 0; display: grid; gap: 1px; } .txt b { line-height: 1.25; overflow-wrap: anywhere; }
.is-bad .txt small, .row.is-armed .txt small { color: var(--alert); font-weight: 600; } .is-off .txt b { color: var(--ink-2); }
.pill { flex: none; min-height: var(--tap); padding: 0 calc(17px * var(--z)); border-radius: 999px; background: var(--raised); box-shadow: inset 0 0 0 1px var(--line), 0 1px 3px rgba(var(--shade), .1); font-weight: 600; font-size: .95em; display: inline-flex; align-items: center; justify-content: center; gap: calc(8px * var(--z)); }
.pill.strong { background: var(--cta); color: var(--on-cta); box-shadow: none; } .danger, .pill.danger { background: var(--alert); color: var(--card-solid); box-shadow: none; } .pill:disabled { opacity: .5; }
.round { width: var(--tap); height: var(--tap); border-radius: 50%; display: grid; place-items: center; flex: none; } .round.chip { padding: 0; background: var(--accent); color: var(--on-accent); box-shadow: none; } .x { margin: calc(-4px * var(--z)) calc(-6px * var(--z)) calc(-4px * var(--z)) 0; } .shead .x { background: var(--raised); box-shadow: var(--lift); }
.power { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: calc(7px * var(--z)); min-height: var(--tap); padding: 0 calc(15px * var(--z)) 0 calc(12px * var(--z)); border-radius: 999px; background: var(--raised); box-shadow: 0 1px 3px rgba(var(--shade), .14); font-weight: 600; font-size: .95em; } .power .ico { width: 1.2em; height: 1.2em; }
.power.on { background: var(--accent); color: var(--on-accent); } .power.is-armed { background: var(--alert); color: var(--card-solid); padding: 0 calc(12px * var(--z)); }
.power + .fold { margin-left: calc(var(--tap) * -.14); }
/* press and hold: the fill shows how long is left */
.keep { position: relative; overflow: hidden; isolation: isolate; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; touch-action: none; }
.keep::before { content: ''; position: absolute; z-index: -1; inset: 0; background: var(--alert); transform: scaleX(0); transform-origin: left; } .keep.is-held::before { transform: none; transition: transform var(--keep) linear; } .keep.is-held { color: var(--card-solid); }

/* segments: equal choices side by side */
.seg { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); background: var(--track); border-radius: 999px; padding: calc(3px * var(--z)); }
.seg button { min-height: var(--tap); padding: 0 calc(6px * var(--z)); border-radius: 999px; font-weight: 500; text-align: center; font-size: .95em; color: var(--ink-2); white-space: nowrap; }
.seg button[aria-pressed='true'] { background: var(--raised); color: var(--ink); font-weight: 600; box-shadow: 0 1px 4px rgba(var(--shade), .2); } .seg button.is-armed { background: var(--alert); color: var(--card-solid); font-size: .82em; font-weight: 600; }
header > .seg { flex: 0 1 15em; } .mode + .quiet { margin-top: calc(10px * var(--z)); }

/* tiles */
.tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: calc(10px * var(--z)); } .tiles + .tiles { margin-top: calc(10px * var(--z)); } .extra { border-top: 1px dashed var(--ink-3); padding-top: calc(10px * var(--z)); }
.tile { border-radius: var(--radius-t); background: var(--tile); box-shadow: inset 0 0 0 1px var(--rim), 0 1px 3px rgba(var(--shade), .05); display: flex; flex-direction: column; transition: background .2s, box-shadow .2s; }
.tile .hit { min-height: calc(88px * var(--s)); padding: calc(11px * var(--z)) calc(12px * var(--z)); display: grid; grid-template-columns: auto minmax(0, 1fr); align-content: space-between; align-items: center; gap: calc(6px * var(--z)) calc(8px * var(--z)); border-radius: var(--radius-t); } .tile .txt { grid-column: 1 / -1; }
.word { text-align: right; font-weight: 500; font-size: .92em; color: var(--ink-2); }
.tile.is-on { background: var(--raised); box-shadow: inset 0 0 0 1px var(--line), 0 3px 10px rgba(var(--shade), .1); } .tile.is-on .word { color: var(--ink); font-weight: 600; }
.tile.is-armed { box-shadow: inset 0 0 0 2px var(--alert); } .tile.is-armed .word { color: var(--alert); font-weight: 600; } .tile .hit:active { transform: scale(.985); }
.tile .slide { padding: 0 calc(12px * var(--z)); margin-top: calc(-8px * var(--z)); } .tile.dims .hit { min-height: calc(80px * var(--s)); padding-bottom: calc(6px * var(--z)); }
.slide { display: flex; align-items: center; gap: calc(12px * var(--z)); font-size: .87em; color: var(--ink-2); } .row + .slide { padding: 0 0 calc(8px * var(--z)) 3.6em; margin-top: calc(-8px * var(--z)); } .slide output { width: 3.2em; text-align: right; }
input[type='range'] { -webkit-appearance: none; appearance: none; flex: 1; min-width: 0; width: 100%; height: var(--tap); margin: 0; background: none; touch-action: pan-y; cursor: pointer; border-radius: 8px; }
input[type='range']::-webkit-slider-runnable-track { height: calc(6px * var(--z)); border-radius: 99px; background: linear-gradient(to right, var(--bronze) var(--v), var(--track) var(--v)); }
input[type='range']::-webkit-slider-thumb { -webkit-appearance: none; width: calc(22px * var(--s)); height: calc(22px * var(--s)); margin-top: calc(3px * var(--z) - 11px * var(--s)); border-radius: 50%; background: #fff; box-shadow: 0 0 0 1.5px var(--accent), 0 2px 5px rgba(var(--shade), .25); }
input[type='range']::-moz-range-track { height: calc(6px * var(--z)); border-radius: 3px; background: linear-gradient(to right, var(--bronze) var(--v), var(--track) var(--v)); } input[type='range']::-moz-range-thumb { width: 22px; height: 22px; border: 1.5px solid var(--accent); border-radius: 50%; background: #fff; }
.taps { display: grid; grid-template-columns: 1fr 1fr; gap: calc(10px * var(--z)); }
.taps button { min-height: calc(56px * var(--s)); border-radius: var(--radius-t); background: var(--tile); box-shadow: inset 0 0 0 1px var(--rim), 0 1px 3px rgba(var(--shade), .05); padding: calc(6px * var(--z)) calc(12px * var(--z)) calc(6px * var(--z)) calc(8px * var(--z)); display: flex; align-items: center; gap: calc(10px * var(--z)); font-weight: 600; line-height: 1.2; } .taps button:active { transform: scale(.98); } .taps button.is-wait { opacity: .6; } .taps .mark { width: 2.2em; height: 2.2em; }

/* calendar */
.month { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); grid-auto-rows: minmax(1.75em, auto); place-items: center; font-variant-numeric: lining-nums tabular-nums; } .month i { font-style: normal; font-size: .76em; font-weight: 600; color: var(--ink-2); } .month span { width: 1.9em; height: 1.9em; display: grid; place-items: center; border-radius: 50%; } .month .past { color: var(--ink-2); } .month .today { background: var(--accent); color: var(--on-accent); font-weight: 700; }
.fit > .month { flex: 1; grid-auto-rows: minmax(1.75em, 1fr); }

/* date and prayers */
.date { display: flex; align-items: center; gap: calc(15px * var(--z)); } .date .num { font: 300 5.2em/.8 var(--serif); padding: .07em 0 .03em; letter-spacing: -.045em; margin-left: -.03em; }
article > .date { padding-top: calc(5px * var(--z)); } article > .date + .under { margin-bottom: calc(-5px * var(--z)); }
.date .wk { flex: 1; min-width: 0; display: grid; gap: 1px; color: var(--ink-2); } .date .wk b { font: 600 1.4em/1.15 var(--sans); letter-spacing: -.01em; color: var(--ink); padding-right: calc(var(--tap) * .5); } .date .fold { position: absolute; top: 4px; right: calc(var(--pad) - var(--tap) * .28); margin: 0; }
.hijri { color: var(--accent-ink); font-weight: 600; }
.under { display: flex; justify-content: space-between; align-items: center; gap: calc(12px * var(--z)); border-top: 1px solid var(--line); margin-top: calc(11px * var(--z)); padding-top: calc(8px * var(--z)); } .under .sky { display: flex; align-items: center; gap: calc(10px * var(--z)); color: var(--ink-2); } .under .sky b { display: flex; gap: calc(7px * var(--z)); align-items: center; font: 600 1.4em/1.1 var(--sans); color: var(--ink); } .under .ico { width: 1em; height: 1em; color: var(--accent-ink); }
.coming { position: relative; overflow: hidden; background: var(--tile); box-shadow: inset 0 0 0 1px var(--rim); border-radius: var(--radius-t); padding: calc(12px * var(--z)) calc(15px * var(--z)) calc(14px * var(--z)); } .coming > :not(.khatam) { position: relative; } .coming > .fold.fold { position: absolute; top: 0; right: 0; margin: 0; }
.khatam { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: var(--line); stroke-width: 1; opacity: .75; }
.coming .line { display: flex; align-items: baseline; gap: calc(10px * var(--z)); margin: 2px 0 calc(10px * var(--z)); } .coming .line b { font: 600 1.7em/1.15 var(--sans); letter-spacing: -.02em; } .coming time { color: var(--ink-2); white-space: nowrap; } .coming .left { margin-left: auto; text-align: right; white-space: nowrap; } .coming .left b { font-size: 1.3em; }
.bar, .meter { height: calc(6px * var(--z)); border-radius: 3px; background: color-mix(in srgb, var(--ink-3) 40%, transparent); overflow: hidden; } .bar i, .meter i { display: block; height: 100%; border-radius: 3px; background: var(--bronze); } .meter i { background: var(--good); } .meter.bad i { background: var(--terra); } .meter { margin: calc(-4px * var(--z)) 0 calc(8px * var(--z)); }
.salah { margin-top: calc(4px * var(--z)); } .salah li { display: flex; align-items: center; gap: calc(12px * var(--z)); min-height: calc(41px * var(--s)); } .salah li + li { border-top: 1px solid var(--line); } .salah .ico { color: var(--ink-2); margin: 0 calc(4px * var(--z)); } .salah b { font-weight: 500; } .salah time { margin-left: auto; font-weight: 600; white-space: nowrap; }
.salah .past b, .salah .past time { color: var(--ink-2); font-weight: 400; } .salah .past .ico { color: var(--ink-3); } .salah .next :is(.ico, b, time, .caps) { color: var(--accent-ink); } .salah .next b { font-weight: 600; } .salah .next .caps { border: 1px solid currentColor; border-radius: 999px; padding: 1px calc(8px * var(--z)); }

/* climate */
.therm { background: var(--tile); box-shadow: inset 0 0 0 1px var(--rim); border-radius: var(--radius-t); padding: calc(6px * var(--z)) calc(10px * var(--z)) calc(10px * var(--z)); margin: 0 calc(-6px * var(--z)); } .therm + .therm { margin-top: calc(10px * var(--z)); }
.therm .top { all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: var(--tap); padding: 0 calc(6px * var(--z)); border-radius: 10px; } .therm .top::before { content: none; } .therm .top:focus-visible { outline: 2px solid var(--accent-ink); }
.therm .txt b { font-size: 1.1em; } .deg { font: 400 2.2em/1 var(--sans); letter-spacing: -.03em; }
.steps { display: flex; gap: calc(8px * var(--z)); margin-top: calc(4px * var(--z)); } .steps > * { flex: 1; min-width: 0; }
.stepper { display: flex; align-items: center; justify-content: space-between; background: var(--track); border-radius: 999px; padding: calc(3px * var(--z)); } .stepper button { width: var(--tap); height: var(--tap); border-radius: 50%; display: grid; place-items: center; flex: none; background: var(--raised); box-shadow: 0 1px 4px rgba(var(--shade), .16); } .stepper button:active { transform: scale(.94); } .stepper button:disabled { opacity: .4; }
.stepper span { white-space: nowrap; text-align: center; line-height: 1.1; font-size: .8em; color: var(--ink-2); } .stepper b { display: block; font: 600 1.6em/1.1 var(--sans); } .stepper.size { flex: none; } .stepper.size output { min-width: 3.4em; text-align: center; font-weight: 600; } .heat b { color: var(--heat); } .cool b { color: var(--cool); }
.big { text-align: center; display: grid; justify-items: center; gap: 2px; margin: calc(4px * var(--z)) 0 calc(10px * var(--z)); } .big b { font: 400 4.6em/1 var(--sans); letter-spacing: -.045em; } .big small { display: flex; align-items: center; gap: calc(6px * var(--z)); font-size: .95em; } .big .ico { width: 1.1em; height: 1.1em; } .big.left { justify-items: start; text-align: left; }
.zone { display: flex; flex-direction: column; } .now { font: 400 3.3em/1.05 var(--sans); letter-spacing: -.04em; margin-bottom: calc(6px * var(--z)); } .trend { margin-top: auto; padding-top: calc(14px * var(--z)); display: flex; align-items: center; gap: calc(12px * var(--z)); } .trend small { text-align: right; white-space: nowrap; } .trend small b { display: block; color: var(--ink); }
.spark { flex: 1; min-width: 0; height: calc(44px * var(--s)); } .spark path { fill: none; vector-effect: non-scaling-stroke; stroke-width: 2; stroke-linejoin: round; stroke: var(--bronze); } .spark .lo, .spark .hi { stroke-width: 1.2; stroke-dasharray: 3 3; stroke: var(--heat); opacity: .7; } .spark .hi { stroke: var(--cool); }
paper-chart { height: clamp(200px, 32dvh, 340px); } paper-chart.tall { height: clamp(260px, calc(100dvh - 520px), 560px); } .app[data-shell='wide'] .col > :last-child > paper-chart { flex: 1 1 auto; } paper-chart.full { height: min(60dvh, 520px); }
.legend { display: flex; flex-wrap: wrap; gap: calc(4px * var(--z)) calc(16px * var(--z)); font-size: .88em; color: var(--ink-2); margin-bottom: calc(8px * var(--z)); } .legend li { display: flex; align-items: center; gap: calc(7px * var(--z)); } .legend i { width: 1.25em; height: 4px; border-radius: 2px; background: var(--c); } .legend .dash { background: repeating-linear-gradient(to right, var(--c) 0 4px, transparent 4px 7px); }
.blank { padding: calc(24px * var(--z)) 0; text-align: center; }

/* energy */
.week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: calc(6px * var(--z)); } .week button { display: grid; justify-items: center; gap: calc(5px * var(--z)); padding: calc(8px * var(--z)) 2px; border-radius: 14px; min-width: 40px; } .week button[aria-pressed='true'] { background: var(--raised); box-shadow: 0 1px 4px rgba(var(--shade), .14); } .week button[aria-pressed='true'] small { color: var(--ink); font-weight: 600; } .week b { font-size: .88em; }
.stack { height: clamp(70px, 14dvh, 130px); width: min(60%, 38px); display: flex; flex-direction: column; justify-content: flex-end; gap: 1px; } .stack i { display: block; border-radius: 4px; flex: none; }

/* weather, facts, activity */
.wx { display: flex; align-items: center; gap: calc(14px * var(--z)); margin: 2px 0 calc(12px * var(--z)); } .wx > .ico { width: 2.7em; height: 2.7em; stroke-width: 1.3; color: var(--accent-ink); } .wx > b { font: 400 3em/1 var(--sans); letter-spacing: -.04em; }
.facts2 { display: grid; grid-template-columns: 1fr 1fr; gap: calc(10px * var(--z)); margin-bottom: calc(12px * var(--z)); } .facts2 div { background: var(--tile); box-shadow: inset 0 0 0 1px var(--rim); border-radius: 12px; padding: calc(7px * var(--z)) calc(12px * var(--z)); display: grid; }
.days { display: grid; grid-template-columns: repeat(5, 1fr); text-align: center; } .days li { display: grid; gap: calc(4px * var(--z)); justify-items: center; }
.fact { display: flex; justify-content: space-between; align-items: center; gap: calc(12px * var(--z)); min-height: calc(42px * var(--s)); } .fact + .fact { border-top: 1px solid var(--line); } .fact b { font-weight: 500; display: flex; align-items: center; gap: calc(9px * var(--z)); } .fact b .ico { color: var(--ink-2); } .fact span { font-weight: 600; text-align: right; }
.calm { display: flex; align-items: center; gap: calc(14px * var(--z)); margin-bottom: calc(8px * var(--z)); } .calm .mark { width: 3.4em; height: 3.4em; background: var(--good-well); color: var(--good-ink); } .calm.bad .mark { background: var(--alert-well); color: var(--alert); } .calm .mark .ico { width: 1.8em; height: 1.8em; } .calm .fold { align-self: flex-start; }
.feed li { display: flex; align-items: center; gap: calc(11px * var(--z)); min-height: calc(48px * var(--s)); } .feed li + li { border-top: 1px solid var(--line); } .feed .mark { width: 2.1em; height: 2.1em; } .feed b { flex: 1; min-width: 0; font-weight: 500; line-height: 1.25; } .feed time { color: var(--ink-2); font-size: .9em; text-align: right; }

/* cameras: one box for a still, a last frame and live video */
.photo { padding: 0; overflow: hidden; } .shot { position: relative; } .shot .view { position: relative; display: block; width: 100%; aspect-ratio: 16 / 10; border-radius: var(--radius-t); overflow: hidden; background: #2b2622; color: #fff; } .photo .view { border-radius: var(--radius); }
.shot img, .shot .blank, .shot .live { position: absolute; inset: 0; width: 100%; height: 100%; } .shot img { object-fit: cover; } .shot .blank { display: grid; place-items: center; padding: 0 calc(12px * var(--z)) 1em; }
.shot .live { opacity: 0; pointer-events: none; display: grid; align-items: center; background: #000; transition: opacity .3s; --ha-card-border-radius: 0; --ha-card-border-width: 0; --ha-card-box-shadow: none; } .shot .live.on { opacity: 1; }
.shot .cap { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: baseline; gap: calc(10px * var(--z)); padding: calc(26px * var(--z)) calc(62px * var(--z)) calc(13px * var(--z)) calc(15px * var(--z)); background: linear-gradient(transparent, rgba(18, 14, 10, .82) 62%); color: #fff; } .shot .cap small { color: #fff; }
.shot .tag { position: absolute; left: 12px; top: 12px; padding: calc(3px * var(--z)) calc(11px * var(--z)); border-radius: 999px; background: rgba(24, 19, 15, .86); color: #fff; font-size: .84em; font-weight: 600; } .shot .tag.on::before { content: ''; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: #ff7a66; margin-right: calc(6px * var(--z)); vertical-align: .08em; }
.shot .open { position: absolute; right: 7px; bottom: 5px; color: #fff; } .photo > .fold.fold { position: absolute; z-index: 1; top: 8px; right: 8px; margin: 0; background: rgba(24, 19, 15, .6); color: #fff; }

/* outside */
.bigdoor { width: 100%; min-height: calc(96px * var(--s)); border-radius: var(--radius-t); background: var(--raised); box-shadow: inset 0 0 0 1px var(--line), var(--lift); font-weight: 600; font-size: 1.2em; text-align: center; margin: calc(4px * var(--z)) 0 calc(10px * var(--z)); } .bigdoor.danger { background: var(--alert); color: var(--card-solid); }

/* shopping */
.tick { width: 100%; display: flex; align-items: center; gap: calc(13px * var(--z)); min-height: var(--tap); } .tick i { width: 22px; height: 22px; flex: none; border-radius: 50%; display: grid; place-items: center; box-shadow: inset 0 0 0 1.5px var(--ink-2); color: transparent; } .tick i .ico { width: 14px; height: 14px; stroke-width: 2.4; } .tick.done { color: var(--ink-2); text-decoration: line-through; } .tick.done i { background: var(--accent); color: var(--on-accent); box-shadow: none; } .tick span { overflow-wrap: anywhere; }
.five { min-height: calc(5 * var(--tap)); } .tick.all { justify-content: center; color: var(--accent-ink); font-weight: 600; font-size: .95em; }
.entry { display: flex; align-items: center; gap: calc(10px * var(--z)); border-top: 1px solid var(--line); margin-top: calc(6px * var(--z)); padding-top: calc(6px * var(--z)); } .entry input { flex: 1; min-width: 0; height: var(--tap); border: 0; background: none; font-size: max(16px, 1em); outline-offset: -2px; border-radius: 8px; } input::placeholder { color: var(--ink-2); opacity: 1; }

/* narrow cards, wherever they are. em follows the text size, so larger text counts as a narrower card. */
@container (max-width: 27em) { header:has(> .seg) { flex-wrap: wrap; } header > .seg { order: 3; flex: 1 0 100%; } }
@container (min-width: 27em) { .tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); } } @container (min-width: 33em) { .tiles.extra { grid-template-columns: repeat(auto-fit, minmax(11em, 1fr)); } }
@container (max-width: 21.5em) { .date { gap: calc(12px * var(--z)); } .date .num { font-size: 4.7em; } .date .wk b { font-size: 1.25em; } }
@container (max-width: 19.5em) {
  .coming { padding: calc(10px * var(--z)) calc(13px * var(--z)) calc(13px * var(--z)); } .coming .line { gap: calc(8px * var(--z)); flex-wrap: wrap; row-gap: 0; margin-bottom: calc(8px * var(--z)); } .coming .line b { font-size: 1.4em; } .coming time { margin-left: auto; font-weight: 500; } .coming .left { flex-basis: 100%; margin: 0; text-align: left; } .coming .line .left b { font-size: 1.1em; } .coming .left::after { content: ' left'; }
  .taps { gap: calc(8px * var(--z)); } .taps button { padding: calc(6px * var(--z)) calc(8px * var(--z)) calc(6px * var(--z)) calc(6px * var(--z)); gap: calc(7px * var(--z)); font-size: .95em; } .taps .mark { width: 1.95em; height: 1.95em; } .tiles { gap: calc(8px * var(--z)); } .tile .hit { padding: calc(9px * var(--z)) calc(10px * var(--z)); } .tile .txt b { font-size: .97em; } .tile .slide { padding: 0 calc(10px * var(--z)); } .stepper button { width: max(40px, calc(40px * var(--s))); }
}
@container (max-width: 16em) { .steps { flex-direction: column; gap: calc(6px * var(--z)); } .steps .stepper button { width: calc(52px * var(--s)); height: max(44px, calc(40px * var(--s))); border-radius: 999px; } .steps .stepper span { display: flex; align-items: baseline; gap: calc(8px * var(--z)); font-size: .92em; } .steps .stepper b { font-size: 1.4em; } }
@container (max-width: 15.6em) { .salah .caps { display: none; } .salah li { gap: calc(9px * var(--z)); } .tile .txt b, .taps button { font-size: .92em; } .hijri { font-size: .95em; } }
/* A page that fills the screen (1138 x 711 on the kitchen tablet, the same page larger elsewhere) sets its rows a little closer. */
.app.fixed .row, .app.fixed .hit { min-height: calc(48px * var(--s)); } .app.fixed[data-page-id='today'] .tile .hit { min-height: calc(69px * var(--s)); padding: calc(7px * var(--z)) calc(10px * var(--z)); gap: calc(3px * var(--z)) calc(8px * var(--z)); } .app.fixed .therm { padding-bottom: calc(8px * var(--z)); } .app.fixed .therm + .therm { margin-top: calc(7px * var(--z)); } .app.fixed .therm .deg { font-size: 1.9em; }

/* folded scenes and doors: the actions stay in reach */
.quick { flex: 1 1 0; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: calc(6px * var(--z)); min-width: calc(var(--tap) * 2 + 6px); margin: calc((1.5em - var(--tap)) / 2) 0; }
.quick button { position: relative; z-index: 1; width: var(--tap); height: var(--tap); flex: none; display: grid; place-items: center; border-radius: 50%; color: var(--ink-2); background: var(--raised); box-shadow: inset 0 0 0 1px var(--line), 0 1px 3px rgba(var(--shade), .12); }
.quick button .ico { width: 1.35em; height: 1.35em; } .quick button:active { transform: scale(.94); }
.quick button.is-good { background: var(--good-well); color: var(--good-ink); box-shadow: none; } .quick button.is-bad { background: var(--alert-well); color: var(--alert); box-shadow: none; }
.quick button.is-off, .quick button:disabled { color: var(--ink-3); } .quick button.is-wait { animation: wait 1s ease-in-out infinite alternate; }
.quick button.is-armed { background: var(--alert); color: var(--card-solid); box-shadow: 0 0 0 4px color-mix(in srgb, var(--alert) 25%, transparent); }
.shut > header.quick-row { gap: calc(8px * var(--z)); } .shut > header.quick-row .ttl { flex: none; }
.peek { cursor: pointer; }
/* folded favorites: six across on a phone, three in a narrow card or with large text */
.paper.shut > header:has(+ .favs) { margin-bottom: calc(10px * var(--z)); }
.favs { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: calc(10px * var(--z)) calc(4px * var(--z)); }
.favs button { position: relative; z-index: 1; min-width: 0; display: grid; justify-items: center; align-content: start; gap: calc(6px * var(--z)); text-align: center; font-size: .75em; font-weight: 600; line-height: 1.15; border-radius: 12px; }
.favs .mark { width: var(--tap); height: var(--tap); background: var(--raised); box-shadow: inset 0 0 0 1px var(--line), 0 1px 3px rgba(var(--shade), .12); } .favs .mark .ico { width: calc(21px * var(--s)); height: calc(21px * var(--s)); }
.favs .is-on .mark { background: var(--bronze); box-shadow: 0 0 0 4px var(--glow); } .favs .is-off { color: var(--ink-2); } .favs .is-off .mark { color: var(--ink-3); }
.favs .is-armed { color: var(--alert); } .favs .is-armed .mark { background: var(--alert); color: var(--card-solid); box-shadow: 0 0 0 4px color-mix(in srgb, var(--alert) 25%, transparent); }
.favs button:active .mark { transform: scale(.94); }
@container (max-width: 19.5em) { .favs { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
/* Tablets and computers: three to a row. Six crowd there, and a tablet that enlarges text does not tell the card. */
.app:not([data-shell='phone']) .favs { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: calc(14px * var(--z)) calc(8px * var(--z)); }
/* Tighter prayer times and scenes away from the phone. */
.app:not([data-shell='phone']) .coming { padding: calc(9px * var(--z)) calc(13px * var(--z)) calc(11px * var(--z)); } .app:not([data-shell='phone']) .coming .line { margin: 0 0 calc(8px * var(--z)); }
.app:not([data-shell='phone']) .salah li { min-height: calc(34px * var(--s)); } .app:not([data-shell='phone']) .taps button { min-height: calc(50px * var(--s)); }

/* the floating dock: you steer with glass, you read from paper */
.glass { background: var(--glass); -webkit-backdrop-filter: blur(22px) saturate(125%); backdrop-filter: blur(22px) saturate(125%); box-shadow: inset 0 0 0 1px var(--rim), var(--float); }
:host([solid]) .glass, :host([kiosk]) .glass { background: var(--card-solid); -webkit-backdrop-filter: none; backdrop-filter: none; }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) { .glass { background: var(--card-solid); -webkit-backdrop-filter: none; backdrop-filter: none; } }
.dock, .rail { position: fixed; z-index: 6; }
.tabs { display: grid; border-radius: 999px; padding: 4px; }
.tabs button { min-width: 0; border-radius: 999px; display: grid; place-items: center; align-content: center; gap: 1px; color: var(--ink-2); font-weight: 600; font-size: calc(11px * var(--r)); line-height: 1.2; white-space: nowrap; }
.tabs button[aria-current='page'] { color: var(--accent-ink); background: var(--raised); box-shadow: 0 1px 4px rgba(var(--shade), .18); }
.tabs .ico { width: calc(21px * var(--r)); height: calc(21px * var(--r)); }
.add { width: calc(56px * var(--r)); height: calc(56px * var(--r)); flex: none; display: grid; place-items: center; border-radius: 50%; background: var(--accent); color: var(--on-accent); box-shadow: var(--float); } .add .ico { width: 1.6em; height: 1.6em; }
.tabs button:active, .add:active, .tools button:active { transform: scale(.94); }
.dock { left: 10px; right: 10px; bottom: calc(8px + env(safe-area-inset-bottom, 0px)); display: flex; align-items: center; justify-content: center; gap: 8px; }
/* More pages than fit: the tabs slide sideways, they never get too small to hit. */
.dock .tabs { flex: 1; min-width: 0; max-width: 520px; grid-auto-flow: column; grid-auto-columns: minmax(40px, 1fr); overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; } .dock .tabs::-webkit-scrollbar { display: none; }
.dock .tabs button { min-height: calc(50px * var(--r)); }
/* an icon that is held follows the finger, the others make way */
.tabs button { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; } .sorting button { transition: transform .18s; } .sorting button.held { transition: none; position: relative; z-index: 1; background: var(--raised); color: var(--accent-ink); box-shadow: var(--float); } .dock .sorting { overflow: visible; }
@media (max-width: 359px) { .dock .tabs span { display: none; } .dock { left: 8px; right: 8px; gap: 6px; } .dock .add { width: 48px; height: 48px; } }
.rail { top: var(--top, 0px); bottom: env(safe-area-inset-bottom, 0px); right: calc(6px * var(--u) + env(safe-area-inset-right, 0px)); width: calc(70px * var(--r)); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(10px * var(--u)); }
.rail .clock { font: 500 calc(22px * var(--r))/1 var(--serif); text-align: center; font-variant-numeric: lining-nums tabular-nums; } .rail .clock small { display: block; margin-top: 3px; font: 600 calc(11px * var(--r))/1 var(--sans); }
/* Seven pages on a narrow phone: smaller words, a little less air. */
@media (max-width: 419px) { .dock .tabs button { font-size: calc(10px * var(--r)); letter-spacing: -.01em; } } @media (max-width: 385px) { .dock { left: 5px; right: 5px; gap: 5px; } .dock .add { width: 48px; height: 48px; } }
/* The tabs take what the clock, tools and add button leave free. */
.rail .tabs { --tab: max(44px, min(calc(64px * var(--r)), calc((100dvh - var(--top, 0px) - 90px * var(--u) - 210px * var(--r)) / var(--n)))); width: calc(68px * var(--r)); grid-auto-rows: var(--tab); border-radius: 44px; padding: 4px; }
.rail .tools { display: grid; justify-items: center; border-radius: 999px; padding: 3px; }
.tools button { width: var(--tap); height: var(--tap); display: grid; place-items: center; border-radius: 50%; color: var(--ink-2); } .tools button[aria-pressed='true'] { background: var(--cta); color: var(--on-cta); }
/* Room for the dock, so nothing hides behind it. */
.app.docked[data-shell='phone'] { padding-bottom: calc(92px * var(--r) + env(safe-area-inset-bottom, 0px)); }
.app.docked:not([data-shell='phone']) { padding-right: calc(82px * var(--r) + env(safe-area-inset-right, 0px)); }
.app.docked[data-shell='phone'] .note { bottom: calc(92px * var(--r) + env(safe-area-inset-bottom, 0px)); }

/* ---- pages that fill the screen (tablets, computers): no scrolling ---- */
.app.fixed { height: calc(100vh - var(--top, 0px)); height: calc(100dvh - var(--top, 0px)); min-height: 0; overflow: hidden; }
.app.fixed .title { flex: 0 0 auto; flex-wrap: nowrap; } .app.fixed .pills { margin-left: auto; }
.app.fixed .board { flex: 1 1 0; min-height: 0; margin: calc(var(--gap) / 2) calc(var(--gap) / 2) 2px; grid-template-rows: minmax(0, 1fr); font-size: calc(1em * var(--k, 1)); }
.fixed .col { position: relative; min-height: 0; } .fixed .col > article { flex: none; }
.app.fixed .board.canvas { grid-template: repeat(var(--rows), minmax(0, 1fr)) / repeat(var(--cols), minmax(0, 1fr)); font-size: inherit; }
/* more than the page can hold, even with the smallest text: every card gives up a little and offers the rest */
.board.tight .col > article { flex: 0 1 auto; min-height: 84px; overflow: hidden; }
.slot { position: relative; min-width: 0; min-height: 0; }
.fit.fit { --pad: calc(16px * var(--z)); height: 100%; padding-top: calc(12px * var(--z)); padding-bottom: calc(12px * var(--z)); display: flex; flex-direction: column; font-size: calc(1em * var(--k, 1)); } .fit > * { flex: none; }
.fit:has(> .rest) { overflow: hidden; }
.fit > :is(.tiles, .taps, .salah) { flex: 1 0 auto; } .fit > :is(.tiles, .taps) { grid-auto-rows: minmax(min-content, 1fr); } .fit > .salah { display: grid; } .fit > .tiles .hit { height: 100%; } .fit > .tiles .dims .hit { height: auto; flex: 1; }
.fit > .steps { margin-top: auto; margin-bottom: auto; } .fit > .trend { flex: 0 1 auto; margin-top: 0; padding-top: calc(6px * var(--z)); }
.fit > paper-chart { flex: 1 1 0; height: auto; min-height: 150px; }
.fit.shut { justify-content: safe center; } .app.fixed .fit.shut:has(> .peek) { padding: calc(5px * var(--z)); } .fit .peek .coming { padding: calc(9px * var(--z)) calc(13px * var(--z)) calc(11px * var(--z)); } .fit.shut > .favs { grid-template-columns: repeat(auto-fit, minmax(max(5.7em, 27%), 1fr)); }
.fit.photo.photo { padding: 0; } .fit.photo .shot, .fit.photo .view { height: 100%; min-height: 84px; aspect-ratio: auto; }
.paper.item { padding: 0; background: none; box-shadow: none; border-radius: var(--radius-t); } .item > .tile { height: 100%; background: var(--card); box-shadow: inset 0 0 0 1.5px var(--rim), var(--lift); } .item > .tile .hit { flex: 1; } .fit.item > .tile { flex: 1 0 auto; height: auto; } .fit.item > .tile .hit { min-height: calc(62px * var(--s)); padding: calc(9px * var(--z)) calc(12px * var(--z)); }
.item > .tile.is-on { background: var(--raised); } .item > .tile.is-armed { box-shadow: inset 0 0 0 2px var(--alert), var(--lift); }
.rest { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; height: 74px; display: grid; justify-items: center; align-content: end; padding-bottom: calc(9px * var(--z)); border-radius: 0 0 var(--radius) var(--radius); background: linear-gradient(transparent, var(--card-solid) 52%); color: var(--accent-ink); font-weight: 600; font-size: .95em; }
/* less air between rows, before anything is hidden */
.fit.snug > header { margin-bottom: calc(3px * var(--z)); } .fit.snug :is(.row, .row .hit) { min-height: calc(42px * var(--s)); } .fit.snug .row .mark.face { width: 2.6em; height: 2.6em; } .fit.snug .fact { min-height: calc(34px * var(--s)); } .fit.snug .feed li { min-height: calc(40px * var(--s)); } .fit.snug .salah li { min-height: calc(28px * var(--s)); } .fit.snug .under { margin-top: calc(6px * var(--z)); padding-top: calc(4px * var(--z)); }
/* a separator: a thin line across its place, easy to hold while arranging */
.paper.line.line { padding: 0; background: none; box-shadow: none; border-radius: 0; justify-content: center; } .line hr { width: 100%; height: 1.5px; margin: 0; border: 0; border-radius: 1px; background: var(--ink); opacity: .22; }
.slot.thin > .cover { inset: auto 0; top: 50%; height: 44px; transform: translateY(-50%); border-radius: 12px; } .slot.thin > .corner { top: 50%; bottom: auto; transform: translateY(-50%); } .edits .slot.thin { z-index: 2; } .edits .slot.thin > article { overflow: visible; }
/* a word stays whole while there is any other way */
.fit:not(.split) .txt b { overflow-wrap: normal; } .fit:not(.split) h2 { overflow-wrap: normal; }
/* a page of widgets that scrolls: rows 13 pixels apart */
.app:not(.fixed) .board.canvas { grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); grid-auto-rows: 2px; } .app:not(.fixed) .board.canvas:has(.start) { min-height: 60dvh; grid-template: none; }
.app[data-shell='phone'] .fit.shut > .favs { grid-template-columns: repeat(auto-fit, minmax(max(4.4em, 15%), 1fr)); }
@container (max-width: 14.5em) { .fit > .tiles { grid-template-columns: minmax(0, 1fr); } } @container (max-width: 11.5em) { .fit > .taps, .fit .facts2 { grid-template-columns: minmax(0, 1fr); } }
/* light, medium, dark (grid.js, shades). Each shade brings the inks that stay readable on it. */
.board article[data-shade] { background: var(--card); } .board article.item[data-shade] { background: none; } .board article[data-shade] .rest { background: linear-gradient(transparent, var(--card) 52%); }
.board:not(.edits) .item > .tile { transition: box-shadow .2s; } .edits article[data-shade], .edits article[data-shade] > .tile { transition: background-color .25s; } @media (prefers-reduced-motion: reduce) { .edits article[data-shade], .edits article[data-shade] > .tile { transition: none; } }
article[data-shade='0'] { --card: #fffefb; --tile: #f5f1e9; --rim: #ffffff; }
article[data-shade='1'] { --card: #e4d8c3; --tile: rgba(255, 253, 248, .5); --rim: rgba(255, 255, 255, .5); --ink-2: #51493d; --ink-3: #857b6b; --accent-ink: #64481f; --cool: #245068; --heat: #86371a; --good: #356046; --good-ink: #28543a; --alert: #8c2817; }
article[data-shade='2'] { --card: #c6b18d; --tile: rgba(255, 252, 244, .42); --rim: rgba(255, 255, 255, .34); --ink-2: #3d362b; --ink-3: #6f624d; --accent: #6a4c22; --accent-ink: #4a3212; --cool: #173f55; --heat: #6d2810; --good: #22482f; --good-ink: #1d432b; --alert: #741b0c; --line: rgba(60, 44, 20, .24); --track: rgba(60, 44, 20, .07); }
:host([look='night']) article[data-shade='0'] { --card: #473d34; --tile: rgba(255, 244, 228, .08); --rim: rgba(255, 238, 214, .16); --raised: #5f5144; --ink-2: #d6cab9; --ink-3: #95897a; --accent-ink: #e6c48e; --good-ink: #abd6b9; --heat: #f7b89b; --cool: #99c6dd; --alert: #f7ad9a; --line: rgba(255, 238, 214, .17); }
:host([look='night']) article[data-shade='1'] { --card: #2f2822; --tile: rgba(255, 244, 228, .06); --rim: rgba(255, 238, 214, .1); --raised: #54483d; --ink-2: #c4b8a7; --ink-3: #83786a; --accent-ink: #dcb67c; --good: #7fae90; --good-ink: #9fcbad; --heat: #e9956f; --cool: #86b8d1; --alert: #f29c86; }
:host([look='night']) article[data-shade='2'] { --card: #0d0b09; --tile: rgba(255, 244, 228, .07); --rim: rgba(255, 238, 214, .12); --ink-2: #bdb1a0; --ink-3: #7a6f61; --accent: #c39a5c; --accent-ink: #dcb67c; --good: #7fae90; --good-ink: #9fcbad; --heat: #e9956f; --cool: #86b8d1; --alert: #f29c86; --line: rgba(255, 238, 214, .13); --track: rgba(255, 240, 220, .1); }
@media (prefers-contrast: more) { .board article[data-shade] { --ink-2: var(--ink); --line: var(--ink-3); } }
.read { font: 400 2.05em/1 var(--sans); letter-spacing: -.03em; min-width: var(--tap); min-height: var(--tap); text-align: right; margin: calc(-6px * var(--z)) 0; font-variant-numeric: tabular-nums; }
/* the same card set closer together: a dimmer without its bulb, a tile with its words beside the icon */
.dense .tiles { gap: calc(8px * var(--z)); } .dense .tiles + .tiles { margin-top: calc(8px * var(--z)); padding-top: calc(8px * var(--z)); } .dense .dims .mark { display: none; } .dense .tile.dims .hit { min-height: 40px; padding: calc(8px * var(--z)) calc(12px * var(--z)) 0; grid-template-columns: minmax(0, 1fr) auto; } .dense .dims .txt { grid-column: 1; grid-row: 1; } .dense .dims .word { grid-column: 2; } .dense .dims .slide { margin-top: calc(-6px * var(--z)); }
.dense .tile:not(.dims) .hit { min-height: 48px; padding: calc(6px * var(--z)) calc(10px * var(--z)); grid-template-columns: auto minmax(0, 1fr); align-content: center; gap: 0 calc(9px * var(--z)); } .dense .tile:not(.dims) .mark { grid-row: 1 / 3; } .dense .tile:not(.dims) .txt { grid-column: 2; grid-row: 1; } .dense .tile:not(.dims) .word { grid-column: 2; grid-row: 2; text-align: left; } .dense .extra small { display: none; }
/* the smallest button keeps its name and state, the smallest thermostat its numbers */
.item.split .tile small { display: none; } @container (max-width: 12.5em) { .fit .steps .stepper button { width: 44px; } }
/* a wide, low button: words beside the icon, the state at the right */
@container (min-width: 11em) { .item.dense > .tile .hit { grid-template-columns: auto minmax(0, 1fr) auto; } .item.dense > .tile .txt { grid-row: 1 / 3; } .item.dense > .tile .word { grid-column: 3; grid-row: 1 / 3; } }
/* arranging a free page */
.edits .slot > article { opacity: .55; pointer-events: none; overflow: hidden; }
.edits .slot { z-index: 1; } .slot.lift { z-index: 3; } .slot.lift > article.paper { opacity: .92; box-shadow: var(--float); }
.cover { position: absolute; inset: 0; width: 100%; border-radius: var(--radius); outline: 1.5px dashed var(--ink-3); outline-offset: -1.5px; cursor: grab; touch-action: none; -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; } .app:not(.fixed) .cover { touch-action: pan-y; } .cover:focus-visible { outline: 2.5px solid var(--accent-ink); }
.corner { position: absolute; width: 44px; height: 44px; display: grid; place-items: center; touch-action: none; } .corner .ico { width: 30px; height: 30px; padding: 6px; border-radius: 50%; background: var(--cta); color: var(--on-cta); stroke-width: 2.2; box-shadow: 0 1px 5px rgba(var(--shade), .35); }
.corner.off { top: 0; left: 0; } .corner.size { bottom: 0; right: 0; cursor: nwse-resize; } .corner.size .ico { background: var(--accent); color: var(--on-accent); }
.ghost { z-index: 2; border-radius: var(--radius); background: color-mix(in srgb, var(--accent) 22%, transparent); box-shadow: inset 0 0 0 2px var(--accent); pointer-events: none; } .ghost.bad { background: color-mix(in srgb, var(--alert) 18%, transparent); box-shadow: inset 0 0 0 2px var(--alert); }
.start { position: relative; grid-area: 1 / 1 / -1 / -1; place-self: center; display: grid; justify-items: center; gap: 10px; text-align: center; max-width: 23em; padding: 26px 28px; background: var(--card-solid); border-radius: var(--radius); box-shadow: inset 0 0 0 1.5px var(--rim), var(--lift); } .start .mark { width: 3.4em; height: 3.4em; } .start .pill { margin-top: 6px; }
.shelves { position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 6px; padding: 6px 0; background: var(--card-solid); } .shelves .chip { padding: 0 14px; font-weight: 600; box-shadow: inset 0 0 0 1px var(--line); } .shelves .chip[aria-pressed='true'] { background: var(--cta); color: var(--on-cta); box-shadow: none; }
dialog.gallery { width: min(calc(680px * var(--s)), calc(100vw - 24px)); } .shelf { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 14.5em), 1fr)); gap: 0 22px; } .shelf .pick { border-radius: 0; border-top: 1px solid var(--line); } .pick[aria-checked='true'] .sw { background: var(--bronze); box-shadow: none; } .pick[aria-checked='true'] .sw::after { background: var(--on-bronze); transform: translateX(1.26em); }
dialog.widget .sheet { position: relative; } dialog.widget .x { position: absolute; top: 14px; right: 16px; margin: 0; background: var(--raised); box-shadow: var(--lift); } .solo { container-type: inline-size; } .solo > header { padding-right: calc(var(--tap) + 8px); display: flex; align-items: center; gap: 10px; margin-bottom: 10px; } .solo > .coming { margin-right: calc(var(--tap) + 8px); }


/* the Lights page: one line per room */
.lr { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; column-gap: calc(10px * var(--z)); min-height: calc(58px * var(--s)); } .lr + .lr, .lamps + .lr { border-top: 1px solid var(--line); }
.lr .tap { min-height: max(var(--tap), calc(56px * var(--s))); display: flex; align-items: center; gap: calc(12px * var(--z)); min-width: 0; border-radius: 12px; } .lr .pct { font-weight: 600; font-size: .92em; font-variant-numeric: tabular-nums; }
.lr .open { width: 40px; height: var(--tap); display: grid; place-items: center; color: var(--ink-2); margin-right: -10px; } .lr .open .ico { width: 1.15em; height: 1.15em; stroke-width: 1.9; transition: transform .2s; } .lr .open[aria-expanded='false'] .ico { transform: rotate(180deg); }
.lr .slide { grid-column: 1 / 3; margin: calc(-9px * var(--z)) 0 calc(-3px * var(--z)) 3.6em; } .lr.is-armed small { color: var(--alert); font-weight: 600; } .lamps { padding: 2px 0 calc(12px * var(--z)); }
.sum { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: calc(10px * var(--z)); } button.mach { width: 100%; border-radius: 14px; } .pill.idle { opacity: .55; } .pairs { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.2em), 1fr)); column-gap: calc(20px * var(--z)); } .pairs .fact { border-top: 1px solid var(--line); min-height: calc(38px * var(--s)); }
.sum .fold { order: 3; } .sum .txt { flex: 1 1 8em; } .sum .txt > b { font-size: 1.2em; } .sum .pill { flex: 0 1 auto; }
/* State of the House */
.top1 { display: flex; align-items: center; gap: calc(12px * var(--z)); margin-bottom: calc(5px * var(--z)); } .top1 .mark { width: 2.8em; height: 2.8em; background: var(--good-well); color: var(--good-ink); } .top1.bad .mark { background: var(--alert-well); color: var(--alert); } .top1 .mark .ico { width: 1.55em; height: 1.55em; } .top1 b { font-size: 1.1em; }
.stats .fact { width: 100%; min-height: max(44px, calc(42px * var(--s))); font: inherit; } .stats .fact b { min-width: 0; text-align: left; } .fact b .ico { width: 1.3em; height: 1.3em; } .fact .good { color: var(--good-ink); } .fact .bad, .fact.hot b, .fact.hot b .ico { color: var(--alert); } .fact.hot b { font-weight: 600; } .stats .fact:active { transform: scale(.99); }
@container (min-width: 34em) { .stats { display: grid; grid-template-columns: 1fr 1fr; column-gap: calc(28px * var(--z)); } .stats .fact:nth-child(2) { border-top: 0; } }
.fit.dense .stats { display: grid; grid-template-columns: 1fr 1fr; column-gap: calc(16px * var(--z)); } .fit.dense .stats .fact:nth-child(2) { border-top: 0; } .fit.dense .stats .ico, .fit.dense .stats .long { display: none; } .fit.dense .stats .fact { min-height: 40px; gap: calc(6px * var(--z)); }
@container (max-width: 15.6em) { .top1 .long, .stats .long, header .long, .stats .ico { display: none; } .top1 { gap: calc(9px * var(--z)); } .top1 .mark { width: 2.2em; height: 2.2em; } .fit.dense .stats, .stats { grid-template-columns: minmax(0, 1fr); } .fit.dense .stats .fact:nth-child(2) { border-top: 1px solid var(--line); } .stats .fact { gap: calc(6px * var(--z)); } .lr .pct { display: none; } .lr { column-gap: calc(6px * var(--z)); } .lr .slide { margin-left: 0; grid-column: 1 / -1; } }
/* appliances: a picture says what the machine does */
.art { display: block; flex: none; overflow: visible; fill: none; stroke-linecap: round; stroke-linejoin: round; } .art * { vector-effect: non-scaling-stroke; } .art .body { fill: var(--raised); stroke: var(--ink-2); stroke-width: 1.5; } .art .ln { stroke: var(--ink-2); stroke-width: 1.4; } .art .soft { opacity: .55; } .art .dot { fill: var(--ink-2); }
.art .pane { fill: var(--track); stroke: var(--ink-2); stroke-width: 1.3; } .art .warm { fill: color-mix(in srgb, var(--bronze) 34%, var(--raised)); } .art .lamp { fill: var(--bronze); } .art .none { fill: none; } .art .r0 { stroke: var(--track); stroke-width: 4.5; } .art .r1 { stroke: var(--bronze); stroke-width: 4.5; }
.art .water { fill: color-mix(in srgb, var(--cool) 45%, transparent); } .art .drops { stroke: var(--cool); stroke-width: 2; } .art .c1 { fill: var(--bronze); } .art .c2 { fill: var(--cool); } .art .c3 { fill: var(--good); } .art .heat { stroke: var(--terra); stroke-width: 1.7; } .art .tick { stroke: var(--good); stroke-width: 3; }
.art .dish { fill: var(--raised); stroke: var(--ink-2); stroke-width: 1.3; } .art .dish.clean { stroke: var(--good); } .art .arm { fill: var(--cool); } .art .shine { fill: var(--bronze); } .art .fire { fill: var(--terra); } .art .light { fill: var(--glow); } .art .cold { fill: color-mix(in srgb, var(--cool) 13%, transparent); } .art .glow { fill: color-mix(in srgb, var(--bronze) 42%, transparent); }
.art .deg { fill: var(--ink); stroke: none; font: 600 15px var(--sans); text-anchor: middle; font-variant-numeric: tabular-nums; } .art .sand { fill: color-mix(in srgb, var(--bronze) 60%, transparent); } .art .waste { fill: var(--good); } .art .full { fill: var(--terra); } .art .warn { fill: var(--alert-well); stroke: var(--alert); stroke-width: 2; } .art.is-offline { opacity: .45; }
.art :is(.spin, .turn, .sway) { transform-box: fill-box; transform-origin: center; } .art .spin { animation: spin 3.6s linear infinite; } .art .spin.slow { animation-duration: 9s; } @keyframes spin { to { transform: rotate(360deg); } } .art .sway { animation: sway 1.3s ease-in-out infinite alternate; } @keyframes sway { from { transform: scaleX(1); } to { transform: scaleX(.25); } }
.art .turn { animation: turn 3s ease-in-out infinite alternate; } @keyframes turn { from { transform: translateX(-5px); } to { transform: translateX(5px); } } .art .rise { animation: wait 1.1s ease-in-out infinite alternate; } .art .drops { animation: wait .7s ease-in-out infinite alternate; } .art .drops.late { animation-delay: -.7s; }
.ap { width: 100%; display: flex; align-items: center; gap: calc(13px * var(--z)); padding: calc(7px * var(--z)) 0; min-height: var(--tap); } .ap + .ap { border-top: 1px solid var(--line); } .ap .art { width: 3.9em; height: 3.9em; } .ap .txt { flex: 1; } .ap .bar { display: block; margin-top: calc(5px * var(--z)); } .ap .time { font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.park { display: grid; grid-template-columns: repeat(auto-fit, minmax(5.2em, 1fr)); gap: calc(8px * var(--z)) calc(6px * var(--z)); } .ap + .park { border-top: 1px solid var(--line); padding-top: calc(9px * var(--z)); margin-top: calc(2px * var(--z)); } .park button { display: grid; justify-items: center; align-content: start; gap: 1px; text-align: center; min-width: 0; min-height: var(--tap); border-radius: 12px; } .park .art { width: 3.4em; height: 3.4em; margin-bottom: 3px; } .park b { font-size: .88em; } .park small { font-size: .8em; }
.dense .ap { padding: calc(3px * var(--z)) 0; } .dense .ap .art { width: 3em; height: 3em; } .dense .park { grid-template-columns: repeat(auto-fit, minmax(4.4em, 1fr)); } .dense .park .art { width: 2.7em; height: 2.7em; }
small.good { color: var(--good-ink); font-weight: 600; } small.bad { color: var(--alert); font-weight: 600; } .ap:active, .park button:active { transform: scale(.98); }
.warnline { width: 100%; min-height: var(--tap); display: flex; align-items: center; gap: calc(9px * var(--z)); color: var(--alert); font-weight: 600; font-size: .92em; }
.mach { display: flex; align-items: center; gap: calc(18px * var(--z)); margin-bottom: calc(8px * var(--z)); } .mach .art { width: 6.6em; height: 6.6em; } .says { min-width: 0; display: grid; gap: 2px; } .says b { font: 600 1.35em/1.15 var(--sans); letter-spacing: -.015em; } .says b.num { font-size: 1.9em; font-weight: 500; font-variant-numeric: tabular-nums; } .says small { font-size: .92em; }
.stages { list-style: none; margin: 0 0 calc(8px * var(--z)); padding: 0; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: calc(6px * var(--z)); font-size: .86em; color: var(--ink-2); } .stages i { display: block; height: calc(6px * var(--z)); border-radius: 3px; margin-bottom: 4px; background: color-mix(in srgb, var(--ink-3) 40%, transparent); } .stages .past i { background: var(--bronze); } .stages .here { color: var(--ink); font-weight: 600; } .stages .here i { background: var(--bronze); animation: wait 1.2s ease-in-out infinite alternate; }
.acts { display: flex; flex-wrap: wrap; gap: calc(8px * var(--z)); margin: calc(8px * var(--z)) 0; } .acts .pill { flex: 1 1 auto; } .acts .pill[aria-pressed='true'] { background: var(--bronze); color: var(--on-bronze); box-shadow: 0 0 0 4px var(--glow); } .hint { margin-bottom: calc(6px * var(--z)); }
.sets { display: grid; grid-template-columns: 1fr 1fr; gap: calc(8px * var(--z)); margin-bottom: calc(8px * var(--z)); } .set { display: grid; gap: calc(6px * var(--z)); align-content: start; min-width: 0; } .set .pill { width: 100%; } .set.is-new .stepper b { color: var(--accent-ink); } @container (max-width: 17em) { .sets { grid-template-columns: minmax(0, 1fr); } }
.lvls { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.6em), 1fr)); column-gap: calc(20px * var(--z)); margin-bottom: calc(4px * var(--z)); }
.lvl { display: grid; grid-template-columns: 1fr auto; align-items: baseline; min-height: calc(36px * var(--s)); align-content: center; row-gap: calc(4px * var(--z)); } .lvl b { font-weight: 500; } .lvl span { font-weight: 600; font-variant-numeric: tabular-nums; } .lvl .meter { grid-column: 1 / -1; margin: 0; } .lvl.bad :is(b, span) { color: var(--alert); }
.use { width: 100%; min-height: var(--tap); display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: calc(3px * var(--z)) calc(10px * var(--z)); padding: calc(6px * var(--z)) 0; font-size: .9em; } .use span { color: var(--ink-2); } .use i { height: calc(9px * var(--z)); border-radius: 5px; background: linear-gradient(to right, var(--bronze) var(--w), var(--track) var(--w)); } .use i.was { background: linear-gradient(to right, var(--ink-3) var(--w), var(--track) var(--w)); } .use b { font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
@container (max-width: 14em) { .mach { gap: calc(10px * var(--z)); flex-direction: column; align-items: flex-start; } .mach .art { width: 5.2em; height: 5.2em; } .ap .time { display: none; } .ap .art { width: 3em; height: 3em; } }
/* half a phone wide, the date is its own drawing: number and weekday, the Hijri date on a line, the weather on two */
.year, .range { white-space: nowrap; }
@container (max-width: 15.6em) {
  article > .date { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 min(calc(12px * var(--z)), 6cqi); } .date .num { grid-row: 1 / 3; font-size: min(4em, 30cqi); } .date .wk { display: contents; } .date .wk > b { font-size: 1.2em; align-self: end; padding: 0; } .date .wk > span:not(.hijri) { color: var(--ink-2); align-self: start; } .date .year { display: none; } .date .hijri { grid-column: 1 / -1; margin-top: calc(8px * var(--z)); }
  .under { flex-wrap: wrap; row-gap: 2px; margin-top: calc(8px * var(--z)); } .under .sky { display: contents; } .under .sky > span { order: 3; flex: 1 0 100%; } .under .range { margin-left: auto; }
  .fit.split .under .sky > span { display: none; } .fit.split .date .hijri { margin-top: 3px; }   /* very low: the icon says the sky */
  .fit > .date { margin-top: auto; } .fit > .under { margin-bottom: auto !important; }
}

/* dialogs */
dialog { border: 0; padding: 0; color: var(--ink); background: var(--card-solid); box-shadow: inset 0 0 0 1.5px var(--rim), var(--float); width: min(calc(460px * var(--s)), calc(100vw - 24px)); max-height: min(90vh, 860px); border-radius: var(--radius); overflow: auto; overscroll-behavior: contain; } dialog.zone { width: min(980px, calc(100vw - 48px)); } dialog.menu { width: min(calc(560px * var(--s)), calc(100vw - 24px)); }
dialog::backdrop { background: rgba(58, 48, 36, .34); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); } :host([kiosk]) dialog::backdrop { background: rgba(58, 48, 36, .6); -webkit-backdrop-filter: none; backdrop-filter: none; }
/* the light menu comes up from below on every screen */
dialog.lamp { width: min(calc(560px * var(--s)), 100vw); max-width: 100vw; margin: auto auto 0; border-radius: var(--radius) var(--radius) 0 0; transition: transform .2s; } dialog.lamp[open] { animation: pullup .32s cubic-bezier(.2, .9, .3, 1); } @keyframes pullup { from { transform: translateY(100%); } }
dialog.lamp .sheet { padding: 0 22px calc(26px + env(safe-area-inset-bottom, 0px)); } .grab { height: 32px; display: grid; place-items: center; touch-action: none; cursor: grab; } .grab i { width: 44px; height: 5px; border-radius: 9px; background: var(--ink-3); }
.lamp .shead { flex-wrap: nowrap; margin-bottom: 18px; } .lamp .shead .ttl { flex: 1; min-width: 0; } .lamp .shead h2 { font-size: 1.4em; } .lamp .shead.is-on .mark { background: var(--bronze); color: var(--on-bronze); box-shadow: 0 0 0 5px var(--glow); }
.level { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 8px; } .level b { font-size: 1.5em; font-variant-numeric: tabular-nums; }
.bright { position: relative; height: calc(64px * var(--s)); border-radius: var(--radius-t); overflow: hidden; background: linear-gradient(to right, var(--bronze) var(--v), var(--track) var(--v)); box-shadow: inset 0 0 0 1px var(--line); } .bright::before { content: ''; position: absolute; top: 24%; bottom: 24%; left: clamp(6px, calc(var(--v) - 13px), calc(100% - 13px)); width: 5px; border-radius: 9px; background: #fff; box-shadow: 0 0 0 1px rgba(var(--shade), .25); }
.bright .slide { position: absolute; inset: 0; } .bright input { height: 100%; opacity: 0; } .bright:focus-within { outline: 2px solid var(--accent-ink); outline-offset: 2px; }
.tones { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 12px; margin-top: 14px; } .tones button { min-height: calc(104px * var(--s)); border-radius: var(--radius-t); background: var(--tile); box-shadow: inset 0 0 0 1px var(--line); display: grid; place-items: center; align-content: center; gap: 9px; font-weight: 600; } .tones button:active { transform: scale(.98); } .tones i { width: 2.9em; height: 2.9em; border-radius: 50%; box-shadow: inset 0 0 0 1.5px rgba(var(--shade), .16); }
.tones [data-tone='warm'] i { background: #ffc67f; } .tones [data-tone='neutral'] i { background: #ffe6cb; } .tones [data-tone='red'] i { background: #e0301e; } .tones [aria-pressed='true'] { background: var(--raised); box-shadow: inset 0 0 0 2px var(--bronze); }
dialog[open] { animation: rise .28s cubic-bezier(.25, 1.1, .4, 1); } @keyframes rise { from { transform: translateY(24px); opacity: 0; } }
@media (max-width: 767px) { dialog, dialog.zone, dialog.menu, dialog.gallery { width: 100vw; max-width: 100vw; margin: auto 0 0; border-radius: var(--radius) var(--radius) 0 0; } .sheet { padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px)) !important; } dialog.find { margin: 0 0 auto; border-radius: 0 0 var(--radius) var(--radius); } dialog.find .sheet { padding-top: calc(14px + env(safe-area-inset-top, 0px)); } .shead .legend { order: 3; flex-basis: 100%; } .shead { flex-wrap: wrap; } }
.sheet { padding: 20px 22px; } .sheet h2 { font-size: 1.4em; } .shead > h2 { flex: 1; } .shead .legend { margin: 0; } .sheet > .tiles { margin-top: 12px; }
.pages { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 8.2em), 1fr)); gap: 10px; } .pages button { min-height: calc(84px * var(--s)); padding: 11px 12px; border-radius: var(--radius-t); background: var(--tile); box-shadow: inset 0 0 0 1px var(--line); display: grid; align-content: space-between; gap: 8px; font-weight: 600; } .pages button[aria-current='page'] { background: var(--raised); box-shadow: inset 0 0 0 1.5px var(--accent); } .pages [aria-current='page'] .mark { background: var(--bronze); color: var(--on-bronze); }
.cmds { margin-top: 14px; display: grid; } .cmds button { display: flex; align-items: center; gap: 13px; min-height: calc(48px * var(--s)); font-weight: 500; } .cmds button + button { border-top: 1px solid var(--line); } .cmds .ico { color: var(--ink-2); }
.btns { display: grid; gap: 10px; margin-top: 18px; } .btns .pill { min-height: calc(50px * var(--s)); font-size: 1.05em; } .btns.stay { position: sticky; bottom: 0; margin: 14px -22px -20px; padding: 10px 22px 18px; background: var(--card-solid); }
.field { display: flex; align-items: center; gap: 10px; background: var(--track); border-radius: 999px; padding: 0 10px 0 16px; } .field input { flex: 1; min-width: 0; height: calc(52px * var(--s)); border: 0; background: none; font-size: max(16px, 1.05em); outline: none; } .field:focus-within { outline: 2px solid var(--accent-ink); outline-offset: 2px; } .found { margin-top: 10px; }
.opt { display: flex; align-items: center; justify-content: space-between; gap: 14px; min-height: 64px; } .opt + .opt { border-top: 1px solid var(--line); } .opt.wrap { flex-wrap: wrap; padding: 8px 0; } .opt .seg { flex: 1 1 17em; }
dialog.choose .quiet { margin-bottom: 8px; } .sw { flex: none; margin-left: auto; width: 3.2em; height: 1.9em; border-radius: 999px; background: var(--track); box-shadow: inset 0 0 0 1.5px var(--ink-3); position: relative; } .sw::after { content: ''; position: absolute; top: .3em; left: .32em; width: 1.3em; height: 1.3em; border-radius: 50%; background: var(--ink-3); transition: transform .18s; } .row > .toggle { flex: none; min-width: 60px; min-height: 44px; display: grid; align-items: center; } .row > .toggle:disabled { opacity: .45; } .row > .round:disabled { opacity: .25; } .toggle[aria-checked='true'] .sw { background: var(--bronze); box-shadow: none; } .toggle[aria-checked='true'] .sw::after { background: var(--on-bronze); transform: translateX(1.26em); } .toggle[aria-checked='false'] .txt b { color: var(--ink-2); }
.pick > .ico { margin-left: auto; width: 1.7em; height: 1.7em; color: var(--ink-3); } .pick[aria-checked='true'] > .ico { fill: var(--bronze); color: var(--bronze); } .pick[aria-checked='true'] .mark { background: var(--bronze); color: var(--on-bronze); } .sheet > .link { margin-top: 8px; }
.note { position: fixed; z-index: 20; left: 50%; bottom: calc(26px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); width: max-content; max-width: calc(100vw - 32px); padding: 13px 20px; border-radius: 22px; background: var(--cta); color: var(--on-cta); font-weight: 500; animation: rise2 .25s ease-out; } @keyframes rise2 { from { opacity: 0; transform: translate(-50%, 10px); } }
.board.turn .paper { animation: settle .3s cubic-bezier(.2, .8, .3, 1) backwards; } @keyframes settle { from { transform: translateY(8px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
`;
