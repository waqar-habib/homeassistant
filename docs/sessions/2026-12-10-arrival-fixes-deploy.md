# 2026-12-10 Arrival fixes deployed (Pi 5)

1. Backup `pre-arrival-fixes` (slug 52b59e3a). Reviewed diff of `feat/climate-restore-after-away`, merged with --no-ff. `ha core check`: clean.
2. Reloaded core config, input_text, script, automation (no restart). Confirmed: `input_text.climate_saved_upstairs/_downstairs` (state unknown = empty), `script.climate_adaptive_restore` exist.
3. Suites: arrival_garage 14/14, climate_adaptive 35/35; build notices sent; reports committed.
4. I129 now live, I130 closed. Nothing moved: no thermostat or garage door touched (thermostats on 3 h hold from 21:27).
5. Fallback band: downstairs 70 to 76, upstairs 69 to 76.

Resume: watch the next away trip (saved helpers fill, restore notice "Welcome home..."), validation report to 12-12, then delete the validation package. Rollback: `git revert -m 1` of the merges, `ha core check`, reload.
