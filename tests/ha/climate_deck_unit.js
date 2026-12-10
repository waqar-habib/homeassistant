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

t("value to angle: min is 135, max is 405", () => { near(h.valueToAngle(50, 50, 90), 135); near(h.valueToAngle(90, 50, 90), 405); near(h.valueToAngle(70, 50, 90), 270); });
t("value is clamped", () => { near(h.valueToAngle(10, 50, 90), 135); near(h.valueToAngle(200, 50, 90), 405); });
t("angle to value round trip (50..90)", () => {
  for (let v = 50; v <= 90; v += 1) {
    const a = h.valueToAngle(v, 50, 90);
    const [x, y] = h.polar(0, 0, 100, a);
    near(h.angleToValue(x, y, 50, 90), v, 0.05);
  }
});
t("bottom gap snaps to the nearer end", () => {
  near(h.angleToValue(-20, 100, 50, 90), 50, 0.01); // just left of straight down -> low end
  near(h.angleToValue(20, 100, 50, 90), 90, 0.01);  // just right of straight down -> high end
});
t("moveHandle keeps a gap of 2", () => {
  eq(h.moveHandle("low", 80, 69, 75, 50, 90, 1), { low: 73, high: 75 });
  eq(h.moveHandle("high", 60, 69, 75, 50, 90, 1), { low: 69, high: 71 });
  eq(h.moveHandle("low", 40, 69, 75, 50, 90, 1), { low: 50, high: 75 });
  eq(h.moveHandle("high", 99, 69, 75, 50, 90, 1), { low: 69, high: 90 });
});
t("moveHandle rounds to the step", () => { eq(h.moveHandle("low", 70.4, 69, 80, 50, 90, 1), { low: 70, high: 80 }); assert.strictEqual(h.moveHandle("low", 70.4, 69, 80, 50, 90, 0.5).low, 70.5); });
t("nearestHandle", () => { assert.strictEqual(h.nearestHandle(70, 69, 75), "low"); assert.strictEqual(h.nearestHandle(74, 69, 75), "high"); });
t("arcPath uses the large-arc flag past 180 degrees", () => { assert.ok(h.arcPath(0, 0, 10, 135, 405).includes(" 1 1 ")); assert.ok(h.arcPath(0, 0, 10, 200, 300).includes(" 0 1 ")); });
t("ember palette: level 0 is night blue, level 1 is orange", () => { eq(h.emberPalette(0)[0], "#263d68"); eq(h.emberPalette(1)[0], "#df8b3d"); assert.strictEqual(h.emberPalette(0.5)[0], "#a54942"); });
t("ambientLevel counts lights and climate like HomeDeck", () => {
  const s = { "light.a": { state: "on", attributes: {} }, "light.b": { state: "off", attributes: {} }, "climate.x": { state: "heat_cool", attributes: {} }, "climate.y": { state: "off", attributes: {} }, "sensor.z": { state: "5", attributes: {} } };
  near(h.ambientLevel(s), 0.5);
  assert.strictEqual(h.ambientLevel({}), 0);
});
t("range text and state", () => {
  assert.strictEqual(h.rangeText("heat_cool", 69, 75), "Keep between 69° and 75°");
  assert.strictEqual(h.rangeText("heat", 0, 0, 70), "Heat to 70°");
  assert.strictEqual(h.rangeState(69, "heat_cool", 69, 75), "ok");
  assert.strictEqual(h.rangeState(68, "heat_cool", 69, 75), "below");
  assert.strictEqual(h.rangeState(76, "heat_cool", 69, 75), "above");
  assert.strictEqual(h.rangeState(70, "off"), "off");
});
console.log(`\n${n} passed`);
