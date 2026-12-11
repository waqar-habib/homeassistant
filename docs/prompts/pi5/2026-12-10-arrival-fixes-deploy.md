Target: pi5 (Claude Terminal, the session that edits /config)
Date: 2026-12-10
Tier: 3 (thermostat setpoints; garage lights are Tier 2)
GREEN LIGHT: yes (2026-12-10, owner: "GREEN LIGHT for thermostat fix using your suggestion"). Covers only the two changes below.

```
cd /config && git pull. Read HANDOFF.md and docs/sessions/2026-12-10-arrival-fixes.md.
The Claude Remote session edited a clone that is NOT /config, so nothing below is live yet and neither change was validated by ha core check.

1. Garage dark-house light (I129, already on main, merge a137455): packages/arrival_garage.yaml, suite arrival_garage.
2. Thermostat restore (I130, D122), branch feat/climate-restore-after-away (19ffa95): packages/climate_adaptive.yaml, packages/climate_validation.yaml, suite climate_adaptive. Review the diff first (git diff main...origin/feat/climate-restore-after-away). Fallback band downstairs 70 to 76, upstairs 69 to 76.

Steps: ha backups new --name "pre-arrival-fixes"; git merge --no-ff origin/feat/climate-restore-after-away; ha core check (stop on any error, fix on the branch); homeassistant.reload_core_config, then reload input_text, script, automation (no restart); confirm input_text.climate_saved_upstairs and _downstairs, script.climate_adaptive_restore exist; python3 tests/ha/run.py arrival_garage --notify --build "dark-house kitchen light" and climate_adaptive --notify --build "restore after away"; commit the reports; push main.
Do not move either thermostat or the garage door to test. Both thermostats are on a 3 hour hold from the owner's 21:27 change, so a live restore is not expected until the next away trip.
Then fix docs/issues.md I129 (not live until this deploy) and close I130, write docs/sessions/2026-12-10-arrival-fixes-deploy.md, rewrite HANDOFF.md, push.
Rollback: git revert -m 1 of the merges, ha core check, reload; thermostats keep what they hold.
```
