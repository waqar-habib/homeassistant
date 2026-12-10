// Render smoke test for www/climate_deck/climate-deck.js in jsdom (needs: npm i jsdom). No Home Assistant is touched:
// hass is a stub, callService only records. Run: NODE_PATH=<dir with node_modules> node tests/ha/climate_deck_smoke.js
const fs = require("fs");
const assert = require("assert");
const { JSDOM } = require("jsdom");
let src = fs.readFileSync(__dirname + "/../../www/climate_deck/climate-deck.js", "utf8");
src = src.replace("new URL(\".\", import.meta.url).href", '"http://x/"');
const dom = new JSDOM("<!doctype html><body></body>", { runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.eval(src);
const calls = [];
const mk = (state, attrs) => ({ state, attributes: { min_temp: 50, max_temp: 90, temperature_unit: "°F", current_temperature: 69, temperature: null, target_temp_low: 69, target_temp_high: 75, friendly_name: "X", ...attrs } });
const hass = { states: {
  "climate.downstairs": mk("heat_cool", {}), "climate.upstairs": mk("heat", { temperature: 70, target_temp_low: null, target_temp_high: null }),
  "climate.off": mk("off", {}), "light.a": { state: "on", attributes: { brightness: 255 } },
  "sensor.climate_household": { state: "home", attributes: {} }, "sensor.climate_day_type": { state: "mixed", attributes: {} },
  "input_datetime.hold": { state: "2999-01-01 10:00:00", attributes: {} } },
  callService: async (d, s, data) => { calls.push([d, s, data]); } };
const el = w.document.createElement("climate-deck");
el.setConfig({ household: "sensor.climate_household", day_type: "sensor.climate_day_type",
  entities: [{ entity: "climate.downstairs", name: "Downstairs", hold: "input_datetime.hold" }, { entity: "climate.upstairs" }, { entity: "climate.off" }, { entity: "climate.nope" }] });
w.document.body.appendChild(el);
el.hass = hass;
const eq = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b));
const q = (s) => [...el.shadowRoot.querySelectorAll(s)];
const tiles = q(".tile");
(async () => {
  assert.strictEqual(tiles.length, 4);
  assert.strictEqual(q("h1")[0].textContent, "Climate");
  eq(q(".chips .pill").map((p) => p.textContent), ["Home", "Mixed day"]);
  assert.ok(tiles[0].querySelector(".fill").style.left.endsWith("%"), "range fill placed");
  assert.strictEqual(tiles[0].querySelector(".k-high").style.display, "");
  assert.strictEqual(tiles[1].querySelector(".k-high").style.display, "none", "heat mode has one handle");
  assert.ok(tiles[2].classList.contains("off"), "off tile is styled off");
  assert.ok(tiles[0].querySelector(".note").textContent.includes("held until"), "hold note shown");
  assert.strictEqual(tiles[0].querySelectorAll(".blk").length, 2, "auto has heat and cool steppers");
  assert.strictEqual(tiles[1].querySelectorAll(".blk").length, 1);
  assert.strictEqual(tiles[2].querySelectorAll(".blk").length, 0);
  assert.ok(tiles[3].querySelector(".note").textContent.includes("not available"));
  assert.strictEqual(tiles[0].querySelector(".sub").textContent, "69° · Heat/Cool");
  assert.strictEqual(tiles[0].querySelector(".name").textContent, "Downstairs");
  assert.strictEqual(tiles[0].querySelectorAll(".blk b")[0].textContent, "69°");
  assert.strictEqual(tiles[0].querySelectorAll(".blk b")[1].textContent, "75°");
  // top bar sync: set while the card is on screen, removed when it leaves
  assert.strictEqual(w.document.documentElement.style.getPropertyValue("--app-header-background-color"), "#d9dff3");
  // nothing is written just by rendering
  assert.strictEqual(calls.length, 0);
  // + on the cool stepper -> debounced set_temperature with both values
  tiles[0].querySelectorAll(".blk")[1].querySelectorAll("button")[1].click();
  assert.strictEqual(tiles[0].querySelectorAll(".blk b")[1].textContent, "76°");
  assert.strictEqual(calls.length, 0, "debounced, not sent yet");
  await new Promise((r) => setTimeout(r, 900));
  eq(calls, [["climate", "set_temperature", { entity_id: "climate.downstairs", target_temp_low: 69, target_temp_high: 76 }]]);
  // minus on heat stepper cannot cross the cool setpoint (gap 2) and heat in 'heat' mode sends temperature
  calls.length = 0;
  tiles[1].querySelectorAll(".blk")[0].querySelectorAll("button")[0].click();
  await new Promise((r) => setTimeout(r, 900));
  eq(calls, [["climate", "set_temperature", { entity_id: "climate.upstairs", temperature: 69 }]]);
  // mode button
  calls.length = 0;
  tiles[2].querySelector('[data-mode="cool"]').click();
  eq(calls, [["climate", "set_hvac_mode", { entity_id: "climate.off", hvac_mode: "cool" }]]);
  // failed write shows an error and reverts
  hass.callService = async () => { throw new Error("no"); };
  tiles[0].querySelectorAll(".blk")[0].querySelectorAll("button")[1].click();
  await new Promise((r) => setTimeout(r, 900));
  assert.ok(tiles[0].querySelector(".note").textContent.includes("not accepted"));
  el.remove();
  assert.strictEqual(w.document.documentElement.style.getPropertyValue("--app-header-background-color"), "", "top bar colour restored");
  console.log("smoke ok");
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
