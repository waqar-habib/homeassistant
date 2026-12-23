# 2026-12-23 stale cleanup (Pi 5)

**Owner decisions (today):** only HomeDeck is in use. Remove everything else that is stale: Material You, Ultra Card, Glass Home, Lights YAML, Habib dashboards and themes, Climate dashboard, visionOS theme. Delete branches already merged into `main`. Owner GREEN LIGHT for the restart.

## Done
1. **Backup:** HA snapshot `4c0b0008` (created under the automatic-backup name) before any change.
2. **Home Assistant:**
   - Deleted the Climate dashboard (`dashboard_climate`).
   - Deleted frontend resources `habib/loader.js`, `habib/habib-cards.js`, `climate-deck.js`.
   - Uninstalled the visionOS theme via HACS (`793248285`).
3. **`configuration.yaml`:** removed the Glass Home and Lights YAML dashboards, the Material You panel and module, the Glass Home card module, and the `frontend: themes:` include (the `themes/` folder is now gone). `ha core check` passed before and after.
4. **Restart:** HA restarted with owner GREEN LIGHT. `ha core check` passes. The log shows no errors after the restart.
5. **Repo:** commits `16b2711` (79 stale files: dashboards, themes, www, glasshome, glass-gc, tests) and `f12de58` (config). Pushed `main` to `f12de58`.
6. **Branches:** 92 local and 45 remote branches deleted. All were merged into `main` or patch-equivalent to it. SHAs are in `docs/sessions/2026-12-23-stale-cleanup-branches.txt` for recovery.

## Problems
- **Commit split:** the first `git commit` in the owner's terminal committed the staged removals together with the config change (`aa5fecf`). Fixed by `git reset --soft HEAD~1` and re-committing in two parts. Nothing was pushed in between.
- **Blocked commit:** the auto-mode classifier denied Claude's `git commit` twice. The owner committed from the terminal instead.
- **Verification gap:** ha-mcp returned HTTP 502 after the restart, so the dashboard, resource and theme lists could not be re-read. Not verified through the API.

## Kept on purpose
- `dashboards/homedeck/` (HomeDeck backups), `docs/` (history, including Ultra and Material You notes), `www/test-tone.mp3`, `tools/stale_audit.py`.
- Unmerged branches: `feat/ultra-home-sections` (22 commits), `fix/ultra-uiux` (8), `feat/networkpi-bootstrap`, `feat/networkpi-monitor`, and the 8 local feature branches listed in `docs/sessions/2026-12-23-stale-cleanup-branches.txt`.
- `.shopping_list.json` (HA runtime data, unstaged), `entity_assistant/`, `image/` (untracked, not reviewed).

## Open
- Owner checks the HA sidebar and HomeDeck, since the API could not confirm the removals.
- Decide on the 2 kept Ultra branches and the networkpi branches.
- `tools/rename_map.py` still lists the deleted `glasshome/config.yaml` and `dashboards/lights-basic.yaml` in its rewrite list. It is a historical tool; it should be left as is or the entries removed.

## Resume point
Owner confirms the sidebar and HomeDeck. Then the branch decisions above.
