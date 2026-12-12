# 2026-12-12 Clean-up: Homeframe retired, validation deleted, HomeDeck settings fixed (Pi 5 Terminal)

Prompt `docs/prompts/pi5/2026-12-12-cleanup-homeframe-homedeck.md`, owner GREEN LIGHT for A, B, C. Backup `pre-cleanup-homeframe-homedeck` (slug 2ecec585). HomeDeck before-export `dashboards/homedeck/config-before-cleanup.json`. Branch `chore/cleanup-homeframe-homedeck`.

1. **A (I136):** `packages/climate_validation.yaml` deleted, 2 validation cases removed from `climate_adaptive`. Suite 34/34.
2. **B (I135):** `lights_on` false, Turn off lights shown, `scene.away` hidden. 0.19.4 notes read (new family and people cards shown only where added, mobile and camera fixes; nothing touches our settings), REVIEWED = "0.19.4". Suite `homedeck` 11/11 (2 new cases; 2 old cases updated to the owner's 12-12 layout: Cameras and Scenes pages, scene strip on).
3. **C:** Homeframe files deleted by `git rm`; check clean; automation, input_boolean and shell_command reloaded (no restart); 4 orphan automations removed from the registry (`input_boolean.homeframe_up` was already gone). The Homeframe app was **already not installed** (not in `ha apps`, port 8095 silent), so no stop/uninstall ran. `home.thehabibfam.cc` no longer resolves; `ha.thehabibfam.cc` returns 200 before and after.
4. **Docs:** D124 (retire Homeframe, supersedes D104), M24 cancelled, I116 and I118 closed, I119 Homeframe reference marked obsolete (sensor question stays open), devices.md. CLAUDE.md has no Homeframe mention.
5. **Also fixed:** stale case in `arrival_804_notices` (zone 150 m since I131). Suites evening_outdoor 6/6, arrival_garage 14/14, arrival_804_notices 17/17.

Not done: owner removing Home Screen icons on iPhones and the TV app.
Rollback: `git revert -m 1 <merge>` + reload; `python3 tools/homedeck_setup.py restore dashboards/homedeck/config-before-cleanup.json`; or restore the backup. Homeframe itself cannot be reverted.
Resume: backlog in `docs/sessions/2026-12-10-session-end.md`.
