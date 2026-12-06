# Prompt: give Claude Remote HA MCP access and finish the open checks (I110, I111, I112, I113)

Target: pi5 (Claude Remote add-on, `local_claude_remote`)
Date: 2026-12-06
Tier: 0 for every step below. The credential step (the `ha-mcp` URL) is Tier 3 and is done by the owner by hand, not by Claude.
GREEN LIGHT: not given in this file. The I113 fix is Tier 2 and waits for the owner.

Superseded in part (2026-12-06): option A was chosen, so the ha-mcp steps below are now optional and Step 1 changed. Original why: Claude Remote got `401` from `http://supervisor/core/api/` because the add-on has `homeassistant_api: false`. That is by design (isolated add-on). The fix is the `ha-mcp` MCP server, not the REST proxy. The `homeassistant:8123` 401 is expected (Core does not accept Supervisor tokens).

## Owner steps first (by hand, in the Claude Remote terminal)
1. Copy the MCP URL from the ha-mcp add-on (Configuration, `secret_path`): `http://192.168.1.36:9583/<secret_path>`.
2. Run: `claude mcp add --transport http --scope user ha-mcp "<paste URL>"`
3. Run: `claude mcp list` (expect ha-mcp connected). Start a new Claude session.
4. If Claude says to log in, run `/login` first.
5. Rollback: `claude mcp remove ha-mcp --scope user`.

## Prompt for Claude (paste nothing else; the URL is never written to a file)
```
Read HANDOFF.md (top), docs/sessions/2026-12-05-live-api-access.md, docs/issues.md (I110, I111, I112, I113) and CLAUDE.md rules 1 to 11. Do not read or print secrets.yaml, .storage/, tokens, the MCP URL or any credential. Report whether something exists, never its value. Do not change any light, lock, climate or automation.

Step 0. git pull origin main. Confirm .claude/settings.json is the version from commit 267b95b or newer (Bash(*) allowed; Tier 3 on ask).
Step 1. Update 2026-12-06: the owner chose option A and Claude Terminal already set homeassistant_api: true and hassio_api: true on this add-on and rebuilt it (I114). Do not edit the add-on config. Test once: curl -s -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $SUPERVISOR_TOKEN" http://supervisor/core/api/ (expect 200) and http://supervisor/supervisor/info (expect 200). If 401 or 403 remains, report the codes and stop; do not retry in a loop. The homeassistant:8123 address always returns 401 for this token; ignore it.
Step 2. Confirm ha-mcp tools are loaded (claude mcp list, then one read-only call such as ha_get_overview). If they are not, stop and tell the owner what failed, with the exact error text but no URL.
Step 3. Read only: states of sun.sun, switch.outdoor_porch_tp, switch.outdoor_driveway_tp, lock.804_front_door, input_boolean.arrival_804_live; the logbook or history for the two outdoor switches from 2026-12-05 16:00 to 22:00 CST.
Step 4. After 04:30 CST on 2026-12-06 only: read the backup clean-up result (automation.backups_delete_manual_backups_older_than_3_days trace or its notice), check `ha_get_system_health` or repairs for the Supervisor token repair, and run python3 tests/ha/run.py backup_cleanup if the add-on can. If clean (6/6, no repair), close I112 in docs/issues.md.
Step 5. I113 (porch and driveway turned off at 20:40 CST by "Evening: lights off when everyone has left"): propose the exact edit to packages/evening_lights.yaml (reject light.outdoor_porch_2 and light.outdoor_driveway in lamp_lights) and the test case. Do NOT apply it. Stop and wait for the owner's explicit GREEN LIGHT (Tier 2 on a branch with ha core check).
Step 6. Session end per CLAUDE.md: docs/sessions/2026-12-06-claude-remote-mcp.md, rewrite HANDOFF.md, update docs/issues.md, commit docs(session): ..., git pull --rebase, push to main. Reply with a phone-sized summary: what works, what failed, what needs the owner.
```
