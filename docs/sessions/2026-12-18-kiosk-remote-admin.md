# 2026-12-18 Kiosk Satellite remote admin gateway (Pi 5 Terminal)

Owner GREEN LIGHT (token and package), then GREEN LIGHT restart. Decision D127.

## Done
1. Probe (Tier 0): `http://192.168.1.250:2324/api/health` answers 200 from the Pi. App 2026.12.2 build 383, Android 16. The Mac session's earlier no-answer was most likely remote admin being off then.
2. Built `packages/kiosk_admin.yaml` (3 rest_commands, urgent failure notice script, daily self-test 09:50), `tools/kiosk_admin_token.sh`, suite `tests/ha/suites/kiosk_admin.yaml`, secret name in `secrets.yaml.example`.
3. Token: `!` commands have no terminal, so the hidden prompt failed (`stty: Not a tty`). Script now takes `KS_PW`. Owner set a throwaway admin password on the tablet; token minted and stored as `kiosk_admin_bearer` (90 days, not printed).
4. A new YAML integration (`rest_command`) cannot load by reload: restart needed. Backup `pre-kiosk-admin-restart`, restart 22:55 CST, HA back in under 2 minutes, adhan automations all on.
5. Verified: `rest_command.kiosk_api_get path=info` returned 200 with the tablet state (battery 48% charging, screen on, brightness 0.016, current URL `http://127.0.0.1:2325/homedeck`). Suite 8/8 with notice. Self-test run, trace stopped at the status condition (no alert).

## Open
1. **Owner: set a new permanent admin password on the tablet.** The temporary one was typed in chat and is in the transcript. The saved token keeps working for 90 days.
2. Settings export (`/api/settings/export`) not pulled yet: it may contain secrets such as the HA token and the response would enter the transcript. Owner to decide how (see resume point).
3. Tablet IP is DHCP: a router reservation is a separate network change (Tier 3).
4. Token expires about 2027-03-18; self-test will say so with a 401.

## Resume point
Pick the export method, then: export as rollback (kept out of git), read `/api/settings`, diff against `docs/kiosk-satellite-setup-plan.md` walkthrough steps 1 to 10, bring the proposed PATCH list to the owner, apply in batches (Kiosk Mode and Home Launcher last). On-device items stay with the owner: Android permission grants, HyperOS autostart and Recents lock, HA token typed on the tablet, tap-through on app updates. Also still open from 12-17: Voice Satellite toggles (microphone foreground type), battery drain, move the tablet back onto the Meross plug when done.

## Update 2026-12-19 ~23:20 CST (settings read, Batch 2 applied)
1. Owner set a new permanent admin password (done). Read all 846 settings via the gateway (secrets masked as `__set__` or empty). Masked snapshot before any change: `/data/home/kiosk-settings-before-2026-12-18.json` (outside git, mode 600). Note: `btproxy.key` is not flagged secret by the app and printed once in the transcript (BT proxy is off, LAN only).
2. Findings: `voice.enabled` and `wake_word.background` ON (Hey Luna) against D98; screensaver off (screen at 0.8 all day); camera and motion off; analytics all three ON; kiosk mode off, start on boot on. Only 23 settings differ from defaults.
3. Owner confirmed the in-app Camera permission is granted. Applied Batch 2 by PATCH: `camera.enabled` true, `motion.sensor` true, `camera.disable_detection_snapshots` true (was false, false, false). Read-back diff: exactly those 3 keys changed.
4. **Finding (blocks the motion entity):** HA has NO ESPHome integration entry (0 entries, 0 esphome entities). All `*.kiosk_*` entities come from the Android Companion app (mobile_app). The Kiosk Satellite ESPHome node `ks-820kiosk` is up (`ks-820kiosk.local` resolves to 192.168.1.250, port 6053 open) but was never added to HA, so no Motion, Camera or screen entities exist yet. Adding it is a Tier 3 decision (I100: it brings screen and LED light entities; Assist may expose new entities by default).

## Resume point
Owner GREEN LIGHT to add the ESPHome integration for `ks-820kiosk` (Claude then: check Assist exposure of the new entities and hide screen and LED lights, I100; verify `binary_sensor` Motion flips). Pending approvals: Batch 1 (analytics off, voice off), Batch 3 (5 min dim clock, night Black schedule, brightness 0.5).

## Update 2026-12-19 ~23:35 CST (ESPHome added by owner, validated)
1. Owner added the ESPHome integration for `ks-820kiosk` with the encryption key (entry `01MA6C0GEPMJEZAJE0P09BNPC0`, loaded, 108 entities, all `*.820kiosk_*`, device area Living Room). Includes `binary_sensor.820kiosk_motion` (off, no true event yet), `camera.820kiosk_camera`, `light.820kiosk_screen`, `assist_satellite.820kiosk_assist_satellite` (idle), `update.820kiosk_update`, screensaver switches and numbers.
2. HA wizard wrote voice settings on the tablet: pipeline "Home (local)", wake word "Hey Luna", second slot none (owner's best guess, to revisit with I126). `voice.enabled` and `wake_word.background` still true. No other setting changed (diff against the 12-18 snapshot).
3. **Tier 2 fix (I100):** Assist exposed 3 new kiosk entities (`expose_new_entities` is true). Unexposed `light.820kiosk_screen`, `binary_sensor.820kiosk_motion`, `switch.820kiosk_screensaver_active` (Assist list back to 45). Rollback: expose them again. Registry-wide `expose_new_entities` left true (owner's call).
4. Open: motion not yet seen `on` (owner to wave at the tablet); HomeKit bridge list not readable via ha-mcp (include mode, so new entities should not appear; owner to glance in Apple Home); device area Living Room vs kitchen; `sensor.820kiosk_panel_brightness` reads 0.0 with the screen on.

## Resume point
Owner waves at the tablet, Claude checks the motion history; then Batch 1 (analytics off, voice off or keep), Batch 3 (screensaver clock, night Black schedule, brightness) on approval.

## Update 2026-12-19 ~23:35 CST (applied: area, Batch 1, Batch 3a; motion verified)
1. Owner: Apple Home clean; keep voice on; daytime brightness = Claude's pick (0.5); move to Kitchen.
2. ESPHome device `c88b89da9e5041a0172065406cf2aade` moved Living Room to Kitchen (entities inherit; light, motion and satellite read Kitchen).
3. Tablet PATCH (old to new): `analytics.basic/usage/diagnostics` true to false; `screensaver.enabled` false to true; `screensaver.mode` black to clock; `screensaver.brightness_enabled` false to true; `screensaver.brightness_level` 0.2 to 0.1; `screen.default_brightness` 0.8 to 0.5; `screen.set_brightness_on_launch` false to true. `screensaver.timeout_seconds` stays 300. Voice left ON. Read-back diff matches.
4. **Motion verified:** `binary_sensor.820kiosk_motion` went on at 23:31:56 CST when the owner waved at the tablet. Side effect: the new default brightness applied at once (panel 50%, owner had dimmed it for the night); the dim clock takes over after 5 min idle.
5. Deliberately NOT done: `screensaver.dismiss_on_motion` stays false. Turning it on before the night schedule exists would pop the dashboard at day brightness when someone passes at night.

## Resume point
1. Night schedule (23:00 to 05:00, Black, motion wakes to the dim clock): the `screensaver.schedule` JSON format is not documented. Ask the owner to add one entry in the app (Settings > Screensaver > Schedule > Times; Black at 23:00) so Claude can read the stored format, then add the day entry, set `dismiss_on_motion` true, `screen_off_black` true and `screen_off_wake_to_screensaver` motion, and switch the schedule on.
2. Then: Kiosk Mode and Home Launcher last (exit gesture, PIN), I100 clean-up of remaining entities, brightness sensor/automation if wanted, move the tablet back onto the Meross plug if still off it, owner decides on `expose_new_entities`.

## Update 2026-12-19 ~23:40 CST (night schedule written)
1. Owner added one entry in the app (`[{"at":"23:00","mode":"black"}]`, schedule switch already on). Format learned from the app's own tests: entry keys are `at`, `mode`, `brightness`, `screen_off`, `motion`, `face`, `proximity`, `person`, `widgets`, `glance`; only non-default keys are stored.
2. Claude PATCHed `screensaver.schedule` (old value: the single 23:00 black entry) to `[{"at":"05:00","mode":"clock","motion":true},{"at":"23:00","mode":"black","motion":false}]`. Accepted, no rejections. Day: dim clock after 5 min, motion wakes the dashboard (D93). Night: Black, motion ignored so no bright dashboard; touch wakes.
3. **Gap against owner decision 2 (night motion shows the dim clock):** not delivered. Black mode plus a motion wake would show the dashboard at day brightness, so motion is off at night instead. Possible stage 2 (untested): night entry `clock` with low `brightness`, `screen_off` 1 minute, global `screensaver.screen_off_black` true and `screensaver.screen_off_wake_to_screensaver` ["motion"]; the black cover then lifts to the dim clock on motion. Needs someone walking by at night to test.
4. Expected: first scheduled Black start 23:40:17 CST (idle timeout). Not yet observed.
5. Rollback: PATCH `screensaver.schedule` back to `[{"at":"23:00","mode":"black"}]`, or set `screensaver.schedule_enabled` false.

## Resume point
Observe tonight's 23:40 Black start and tomorrow 05:00 clock start (`switch.820kiosk_screensaver`, `select.820kiosk_screensaver_mode`, `sensor.820kiosk_panel_brightness`). Then decide stage 2, then Kiosk Mode and Home Launcher (exit gesture, PIN), I100 clean-up, tablet back on the Meross plug (battery 68%, plug on, rule holds 30 to 80).

## Session close 2026-12-19 ~23:45 CST
Owner closed the kiosk session for the night. Audit (D1 to D13) moves to a fresh separate session. Docs updated: `docs/entities.md` (820kiosk section), `docs/issues.md` (I100, I126, new I143, I144), `docs/milestones.md` (M17), `HANDOFF.md`. All pushed to `main`.

Morning checklist (kiosk), in order:
1. Confirm the 23:00 Black start and the 05:00 clock start happened (`switch.820kiosk_screensaver_active`, `select.820kiosk_screensaver_mode`, `sensor.820kiosk_panel_brightness`, trace-free: read states and history).
2. Battery drain with voice on and screensaver on (`sensor.820kiosk_battery` history against the 30 to 80% rule, plug `switch.kiosk_charger`). Daily self-test `automation.kiosk_admin_daily_self_test` ran at 09:50: no notice means pass.
3. Owner decisions: `expose_new_entities` off or on; build a daily kiosk health watch (motion, satellite, schedule) with tests (not started).
4. Kiosk Mode and Home Launcher last (exit gesture, PIN); I143 night stage 2; voice test and tuning (I126).
Rollback for everything on the tablet: PATCH the old values listed in the updates above, or `screensaver.schedule_enabled` false.
