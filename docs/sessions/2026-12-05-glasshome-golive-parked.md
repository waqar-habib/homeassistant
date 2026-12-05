# 2026-12-05 ~01:40 CST, Pi 5: Glass Home go-live (D103), parked before Tier 3

Trigger: go-live request from the Mac session, prompt `docs/prompts/pi5/2026-12-05-glasshome-mvp.md` (0961158).

## Done
1. Step 0: fast-forwarded main to 0961158. No UI dashboard uses `glass-home` or `lights-basic` (existing: habib-wh-next, glass-demo, glass-demo-popups). No URL clash.
2. Step 1: 24 of 25 entity ids exist, none unavailable. `light.smart_wi_fi_light_switch` (Matter porch) no longer exists. Removed from glasshome/config.yaml, dashboards/lights-basic.yaml and the test lists (`cf1bba1`). Porch stays on the TP-Link `switch.outdoor_porch_tp` (owner decision, I71).
3. `ha core check`: passed. `tests/ha/run.py glasshome` (no notify, pre-restart): 7/8, only the card-mod case fails (expected).

## Not done (blocked, I109)
1. Step 2 card-mod install through HACS: refused by this session's permission check. The GREEN LIGHT reached the Pi 5 only through the Mac session's message and prompt file, not from the owner in this session. No workaround tried.
2. Steps 3 to 6 (backup, restart, verify, tests with notify): not started. The restart is the same kind of Tier 3 action. Nothing is live yet: the new dashboards and `extra_module_url` load only after a Core restart.
3. Use **Habib WH next** or the HA app's entity pages for lights tonight; nothing changed there.

## Resume point
Owner confirms the GREEN LIGHT in this Pi 5 session (or installs card-mod in Settings > Marketplace and restarts from the UI). Then: Step 2 (card-mod, optional), Step 3 (`ha backups new --name "pre-glasshome-mvp"`, `ha core check`, restart), Steps 4 to 6 of the prompt.

## Rollback
Nothing live to roll back. Config fix: `git revert cf1bba1`.
