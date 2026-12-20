# 2026-12-19 Garage door end-to-end review (read only, Pi 5 Terminal)

1. Owner request: pull up the garage door automations and check end to end, all scenarios and users. Read only: no config, switch or door changed.
2. Automations reviewed (all YAML, `packages/arrival_garage.yaml` and `packages/garage_left_open.yaml`):
   - `arrival_garage_open` (open on arrival, Waqar and Maham, `mode: single`, `max_exceeded: silent`).
   - `arrival_garage_arm` (arms a person after 10 min outside `zone.arrival_home`).
   - `garage_left_open_check` (notice every 5 min), `garage_left_open_closed` (quiet "closed now"), `garage_left_open_self_test` (09:35, urgent only on failure).
3. State at 23:05 CST: `input_boolean.arrival_garage_live` ON (since at least 12-18 00:00). Garage closed (last 19:39 today). Notice rules on, self-test on.
4. Tests (read only): `arrival_garage` 13/14, FAIL case 9 "Waqar tracked by his iPhone only (I104)". `garage_left_open` 25/25.
5. Real use, 2026-12-18 22:08 (Waqar arriving): Waqar's armed flag cleared at 22:08:11, door opened 22:08:24 and closed 22:13:08. Works as designed.
6. **Bug (I145):** Maham entered `zone.arrival_home` at 22:08:12, one second after Waqar. The open automation was still running Waqar's sequence (open, then wait up to 15 min for close), and `mode: single` with `max_exceeded: silent` dropped Maham's trigger with no notice. `input_boolean.arrival_garage_armed_maham` has stayed ON since 12-18 13:53.
7. **Live exposure tonight:** Maham's armed flag is still ON. At 23:01 Maham's activity read Automotive; at 23:08 she was about 17 km east of home, `not_home`. When she enters the zone while driving, with the switch ON, the door opens. Owner decision needed (see HANDOFF).
8. **Regression (I146):** `device_tracker.waqars_iphone_apple_watch` is now a second tracker on `person.waqar_habib` (not in the repo, not in the test expectation). It reads `unknown` at 23:00, so it does not flip Waqar home now. Who added it and whether it can flip Waqar home is unknown. Test 9 fails on it.
9. Other checks passed: sun and kitchen light entities, stale-fix guard (30 min), Door A only, `script.notify_household` accepts the `critical` level used by the failure branch.
10. Minor (not logged): when the door is left open at night, both the arrival run (15 min "does not close by itself") and the left-open watch (first notice at 15 min) send a notice, so the owner can get two messages.
11. No config changed. Docs only: this note, `docs/issues.md` (I145, I146), `HANDOFF.md`.

Resume: owner decides tonight's Maham exposure (switch OFF or clear the flag, Tier 3). Then owner GREEN LIGHT for the fix to I145 (queue the second arrival or a per-person run, with backup `pre-garage-queue`, suite plus traces). I146: owner says who added the watch tracker; fix the person entity or update test 9.
