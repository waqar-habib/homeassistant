// Unit test for the pure helpers in www/climate_deck/climate-deck.js (no browser, no Home Assistant).
// Run: node tests/ha/climate_deck_unit.js
const fs = require("fs");
const vm = require("vm");
const assert = require("assert");
const src = fs.readFileSync(__dirname + "/../../www/climate_deck/climate-deck.js", "utf8");
const head = src.slice(0, src.indexOf("// ---------------------------------------------------------------- the card"));
const mod = { exports: {} };
vm.runInNewContext(head, { module: mod, Math, parseInt, Number, console });
const h = mod.exports;
let n = 0;
const t = (name, fn) => { fn(); n += 1; console.log("ok  " + name); };
const eq = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b));
const near = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`);

t("slider window is 60 to 84 for normal setpoints", () => { eq(h.sliderDomain(50, 90, [69, 75, null, 69]), [60, 84]); });
t("slider window widens for a setpoint outside it", () => { eq(h.sliderDomain(50, 90, [55, 88, null, 69]), [53, 90]); });
t("slider window never leaves the thermostat's own range", () => { eq(h.sliderDomain(62, 80, [69, 75]), [62, 80]); });
t("value and percent round trip", () => { for (let v = 60; v <= 84; v++) near(h.pctToValue(h.valueToPct(v, 60, 84), 60, 84), v); near(h.valueToPct(60, 60, 84), 0); near(h.valueToPct(84, 60, 84), 1); near(h.valueToPct(100, 60, 84), 1); });
t("five degrees is a visible distance (over 15% of the slider)", () => { assert.ok(h.valueToPct(76, 60, 84) - h.valueToPct(71, 60, 84) > 0.15); });
t("moveHandle keeps a gap of 2", () => {
  eq(h.moveHandle("low", 80, 69, 75, 50, 90, 1), { low: 73, high: 75 });
  eq(h.moveHandle("high", 60, 69, 75, 50, 90, 1), { low: 69, high: 71 });
  eq(h.moveHandle("low", 40, 69, 75, 50, 90, 1), { low: 50, high: 75 });
  eq(h.moveHandle("high", 99, 69, 75, 50, 90, 1), { low: 69, high: 90 });
});
t("moveHandle rounds to the step", () => { eq(h.moveHandle("low", 70.4, 69, 80, 50, 90, 1), { low: 70, high: 80 }); assert.strictEqual(h.moveHandle("low", 70.4, 69, 80, 50, 90, 0.5).low, 70.5); });
t("nearestHandle", () => { assert.strictEqual(h.nearestHandle(70, 69, 75), "low"); assert.strictEqual(h.nearestHandle(74, 69, 75), "high"); });
t("ember palette: level 0 is night blue, level 1 is orange", () => { eq(h.emberPalette(0)[0], "#263d68"); eq(h.emberPalette(1)[0], "#df8b3d"); assert.strictEqual(h.emberPalette(0.5)[0], "#a54942"); });
t("ambientLevel counts lights and climate like HomeDeck", () => {
  const s = { "light.a": { state: "on", attributes: {} }, "light.b": { state: "off", attributes: {} }, "climate.x": { state: "heat_cool", attributes: {} }, "climate.y": { state: "off", attributes: {} }, "sensor.z": { state: "5", attributes: {} } };
  near(h.ambientLevel(s), 0.5);
  assert.strictEqual(h.ambientLevel({}), 0);
});
t("sub line matches HomeDeck's '69° · Heat/Cool'", () => { assert.strictEqual(h.subLine(69, "heat_cool"), "69° · Heat/Cool"); assert.strictEqual(h.subLine(68.6, "off"), "69° · Off"); assert.strictEqual(h.subLine(null, "heat"), "-- · Heat"); });
t("range state", () => {
  assert.strictEqual(h.rangeState(69, "heat_cool", 69, 75), "ok");
  assert.strictEqual(h.rangeState(68, "heat_cool", 69, 75), "below");
  assert.strictEqual(h.rangeState(76, "heat_cool", 69, 75), "above");
  assert.strictEqual(h.rangeState(70, "off"), "off");
});
console.log(`\n${n} passed`);
