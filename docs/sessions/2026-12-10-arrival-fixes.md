# 2026-12-10 Arrival fixes (Pi 5, Claude Remote)

## Findings (read only, from the recorder and logbook)
1. **804 radius (I131):** `zone.arrival_804` is already 100 m passive (D112). Entry 20:51:14 CST, unlock 20:51:45, relocked 20:52:45. The 50 in the rule is the GPS accuracy gate. No change made.
2. **Dark house (I129):** garage opened 21:07:04 by the rule (live). No light logic existed. Fixed, see below.
3. **Cold house (I130):** household went away 16:58 (rule set 68 to 78 on both, replacing the owner's 69 to 75 up and 71 to 76 down), coming_home 21:00 (cold day, same 68 to 78 band, no change), home 21:07 (rule does nothing at home). Indoor 69 to 71 F is above the low of 68, so no heat ran. Owner raised lows to 70 and 72 at 21:27. Zones are accurate: Leander 3000 m, Home 100 m, `arrival_home` 100 m; both phones listed in all four zones at home. The rule does not use the Leander zone; it uses the proximity sensor (within 5 km, towards) and fired 7 min before arrival.

## Done
1. (NOT LIVE, clone is not /config; see the deploy prompt) Garage rule: at night with all indoor lights off, turns on `light.kitchen_ceiling` right after its own open; failure notice after 20 s. Branch `feat/garage-arrival-kitchen-light`, merge `a137455`, `ha core check` valid (API), automations reloaded, 4 suite cases checked by hand.

## Proposal for GREEN LIGHT (I130, Tier 3, nothing changed)
1. Save each thermostat's setpoints (mode, low, high) into helpers just before the rule applies the away band, only if the thermostat is not already on a rule-set value.
2. On `coming_home` and again on `home`, restore the saved values (their own 69 to 75 and 71 to 76). If nothing is saved, use a fallback band: owner picks (suggested downstairs 70 to 76, upstairs 69 to 76; handoff earlier suggested 69 to 75 and 68 to 75).
3. Keep "your change wins for 3 hours", the notices and the self-test. Add a notice on restore.
4. Rollback: revert the merge, reload; thermostats keep whatever they hold.

## Owner next
1. GREEN LIGHT for I130 and the fallback band.
2. 804 radius: keep 100 m or go to 150 m (I131).
3. Rerun the arrival_garage suite where Python exists.

## Resume point
Build I130 on a branch after GREEN LIGHT, with suite cases in `tests/ha/suites/climate_adaptive.yaml`.
