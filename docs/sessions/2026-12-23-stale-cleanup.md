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
- **Verification gap (closed):** ha-mcp returned HTTP 502 after the restart. After the owner rebooted it, the API confirmed: no YAML or storage dashboards left (auto-generated default only), 0 Lovelace resources, 0 themes, `config_check` valid.

## Kept on purpose
- `dashboards/homedeck/` (HomeDeck backups), `docs/` (history, including Ultra and Material You notes), `www/test-tone.mp3`, `tools/stale_audit.py`.
- Kept: `origin/feat/networkpi-bootstrap` and `origin/feat/networkpi-monitor` (owner decision). Everything else was deleted later the same day.
- `.shopping_list.json` (HA runtime data, unstaged), `entity_assistant/`, `image/` (untracked, not reviewed).

## Open
- Decide on the two networkpi branches (owner kept them for now).
- `tools/rename_map.py` still lists the deleted `glasshome/config.yaml` and `dashboards/lights-basic.yaml` in its rewrite list. It is a historical tool; it should be left as is or the entries removed.

## Later the same day
- Owner confirmed HomeDeck works. Ultra branches (`feat/ultra-home-sections`, `fix/ultra-uiux`) deleted on owner GREEN LIGHT.
- Remaining unmerged branches deleted on owner GREEN LIGHT, including `chore/stale-cleanup`. SHAs are in the branch list file.
- Kept by owner: `origin/feat/networkpi-bootstrap` and `origin/feat/networkpi-monitor`.
- Checked the ha-mcp add-on against the Marketplace HA-MCP integration. Keep the add-on; see HANDOFF.

## Resume point
Owner decides on the two networkpi branches. Otherwise the session is closed.
