# Session 2026-12-04/05 (night, Pi 5): tablet tracker fix, backup clean-up, adaptive thermostats

## Done
1. **I104 (GREEN LIGHT, D102):** `device_tracker.kiosk` removed from `person.waqar_habib` (person source = iPhone, verified). `input_boolean.arrival_804_live` OFF.
2. **Update check:** owner updated to Core 2026.12.0 (latest), OS 18.5 (latest). No repairs, `ha core check` clean. Log: `homeframe` integration not found (left over from the Homeframe app, harmless), one FCM push error, ge_home deprecation warnings (deadline 2027).
3. **Backups (I107):** 48 old manual backups deleted (17.68 GB). Daily job on branch `feat/backup-cleanup` (not merged). It needs `shell_command`, which loads only on a restart; the owner's restart happened while the package was off `main`. Needs one more restart (Tier 3).
4. **Adaptive climate v0.2 (GREEN LIGHT, D102):** backup `pre-climate-adaptive` (b82e29bc). Proximity integration "Home" added (Waqar, Maham; tolerance 50 m). New `packages/climate_adaptive.yaml`, `custom_templates/climate_adaptive.jinja`; `packages/away_climate.yaml` removed and its entity deleted. Tests `climate_adaptive` 26/26, build notice sent. Merged `6f37acd`.
5. Live dry checks: apply script with someone home: target `{}`, no write. Self-test: no problems. Away checks: nothing to report.

## Not yet tested live
The write path (a real away run) and the 3-hour hold after a phone change. Matter may echo the rule's own write after more than 90 s; if so, the rule would hold itself. Read the first away trace.

## Resume point
1. Owner: GREEN LIGHT one HA restart, then merge `feat/backup-cleanup`, rerun `python3 tests/ha/run.py backup_cleanup --notify`.
2. Claude: after the first real "both away", read traces of `climate_adaptive_run`, `climate_adaptive_apply` and `climate_adaptive_manual_hold`.
3. Maham's iPhone: location permission Always, Background App Refresh on.
4. Optional: review the 2026.12 voice/AI features for the voice plan.

## Addendum 00:08 CST: restart (owner GREEN LIGHT)
`feat/backup-cleanup` merged (`419b2ff`), `ha core check` clean, HA restarted. `shell_command.backup_cleanup` loaded; live run from Core OK (nothing to delete). Tests after restart: backup_cleanup 6/6 (notice sent), climate_adaptive 26/26, prayer_voice 32/32, voice_v0 15/15. 804 auto-unlock still OFF. Day type became "warm" after midnight (today's high 82), household "home".
