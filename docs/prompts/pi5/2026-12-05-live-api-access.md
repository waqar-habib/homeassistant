# Prompt: restore live Home Assistant API access for Claude Terminal and cut the permission blocks (I110, I111, I112)

Target: pi5
Date: 2026-12-05
Tier: 0 for the investigation (steps 0 to 3). Tier 3 for any credential, add-on or permission change (step 4).
GREEN LIGHT: not given. Step 4 stops and waits for the owner's explicit "GREEN LIGHT".

Why: the porch/driveway and 804 check on 2026-12-05 (`docs/sessions/2026-12-05-porch-804-check.md`) could not read any live data. The Supervisor token in the Claude Terminal session gets `401 Unauthorized` from `http://supervisor/core/api/` and `http://homeassistant:8123/api/`. The `ha` CLI is not on the PATH, and no ha-mcp tools were loaded. A command that grepped docs and `.claude` for token and ha-mcp wording was denied by the auto mode classifier (reason "Unauthorized Access"). Goal: find out why, and give Claude a working, least-privilege way to read live state, traces and logs without repeated blocks.

```
Read HANDOFF.md (top), docs/sessions/2026-12-05-porch-804-check.md, docs/issues.md (I110, I111, I112) and CLAUDE.md rules 1 to 11. Do not change any light, lock, climate or automation. Do not read or print secrets.yaml, .storage/, tokens or any credential value. Report whether a variable or file exists, never its value.

Step 0 (Tier 0) Where am I?
1. Confirm this session runs inside the Claude Terminal add-on on the Pi 5: hostname, `echo $SUPERVISOR_SOCKET`, which of SUPERVISOR_TOKEN and HASSIO_TOKEN are set (yes/no only), `which ha`, `ls` of the add-on's tool folders.
2. git pull (main). Note the add-on slug, version and state from the Supervisor (use the socket, see step 1).

Step 1 (Tier 0) Try every no-token path first.
1. Supervisor over the socket (the I112 fix used this): `curl --unix-socket "$SUPERVISOR_SOCKET" http://localhost/addons/self/info` and `.../supervisor/info`. Record the HTTP codes and the add-on's `homeassistant_api`, `hassio_api` and `hassio_role` fields (names only, no tokens).
2. Core through the Supervisor proxy over the socket: `http://localhost/core/api/` and `http://localhost/core/api/states/sun.sun`. Record codes. A 401 on the TCP address but 200 over the socket is the answer to point at.
3. Core logs and add-on logs over the socket: `/core/logs`, `/addons/<slug>/logs`. These need no Core API token.
4. Why `ha` is missing: `ls /usr/bin /usr/local/bin | grep -i ha`, the add-on's `config.yaml` or Dockerfile in the add-on repo, and whether the docs say `ha` is installed (CLAUDE.md says it is). Record the finding.

Step 2 (Tier 0) Why 401?
Test these one at a time, reading only status codes:
1. Does the add-on's config declare `homeassistant_api: true`? Without it the Supervisor proxy returns 401 for Core.
2. Is the add-on's token current? A token goes stale after the add-on is restarted from outside, or after the Supervisor token repair (I112, 2026-12-05). Check whether the shell was started before that repair. If so, a new Claude Terminal session or an add-on restart is the likely fix (restart is Tier 3, see step 4).
3. Does `http://supervisor/core/api/` (TCP) behave differently from the socket? Note it.
4. Is the ha-mcp add-on running (`/addons` over the socket)? What URL and auth does Claude's MCP config expect (`.mcp.json`, `.claude/settings*.json`: look at server names and URL hosts only, not header or token values)? Does the ha-mcp add-on log show the Claude session connecting, and with what status?

Step 3 (Tier 0) Why the blocks?
1. List the `.claude/settings.json` permission rules (allow, ask, deny) and the auto mode classifier setting. Quote only the rule patterns.
2. Read git log for `.claude/settings.json` (cc7a8ae, 267b95b) and say which command kinds still prompt or get denied: grep over docs and `.claude`, reads under `.storage/` and `secrets.yaml`, curl to the Supervisor, `ha` calls.
3. For each block seen on 2026-12-05, say whether it is correct (a real Tier 3 or secret rule), or a rule that should be narrowed or added. Propose exact rule lines. Do not edit settings in this step.

Step 4 (Tier 3, STOP here and wait for GREEN LIGHT) Fix.
Write a short plan first, then wait. State for each item: change, impact, rollback.
1. Add-on config: set `homeassistant_api: true` (and `hassio_api` only if the read-only Supervisor endpoints are needed) in the Claude Terminal add-on options or its config, then restart that add-on. Impact: the session ends and restarts. Rollback: revert the option, restart.
2. If the Supervisor proxy cannot work, the fallback is a long-lived access token for a dedicated, non-admin "claude" user, stored in the add-on's environment (never in git, never in a prompt file; add only its NAME to secrets.yaml.example if needed). The owner creates the token in the HA profile page, not Claude.
3. ha-mcp: make sure the add-on is running, the MCP config points at its internal address, and Claude's session lists its tools.
4. Settings: add only the narrow allow rules from step 3 (for example read-only `GET` calls to the Supervisor socket and `/core/logs`). Keep Tier 3 actions (lock, climate, restarts, deletions, credentials) on ask. Do not add a blanket Bash allow.
Back up first: `ha backups new --name "pre-claude-api-access"` (or the same call over the socket) before any change.

Step 5 (Tier 0) Verify, then do the original job.
1. Read `sun.sun`, `switch.outdoor_porch_tp`, `switch.outdoor_driveway_tp`, `lock.804_front_door` and `input_boolean.arrival_804_live` by entity ID (read only).
2. Read the traces of `outdoor_lights_sunset_sunrise` (12-05 sunset, and any sunrise since), `arrival_804_arm` and `arrival_804_unlock` (today), plus the switch history from 16:00 to 19:00.
3. Write the result into I110 and I111 in docs/issues.md. Close I96 if tonight's sunset run is confirmed. Check the `backup_cleanup` run after 04:30 on 2026-12-06 and close I112 if clean.

Rules: one change, one commit (rule 5). Add tests under tests/ha/suites/ if a change adds an automation or script (rule 10). At the end: session note docs/sessions/2026-12-05-live-api-access.md, rewrite HANDOFF.md, update docs/issues.md, commit `docs(session): ...`, push to main. Reply with a short summary the owner can read on a phone: root cause, what was changed, what works now, what still needs the owner.
```
