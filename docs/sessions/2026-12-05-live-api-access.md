# 2026-12-06 Live API access check, then the porch and 804 reads (I110, I111, I113)

Prompt: `docs/prompts/pi5/2026-12-05-live-api-access.md` (addea1b). Steps 0 to 3 and 5 run (read only). Step 4 not needed.

## Steps 0 to 3
1. This session is in the Claude Terminal add-on (`789f524e_claude_terminal_pro` 2.5.12, started). `ha` is at `/usr/bin/ha`. `SUPERVISOR_TOKEN` and `HASSIO_TOKEN` are set; `SUPERVISOR_SOCKET` is unset here (the socket is only for Core, as in I112).
2. Add-on has `homeassistant_api: true`, `hassio_api: true`, `hassio_role: manager`.
3. `http://supervisor/core/api/` and `/states/sun.sun` return **200**. `http://homeassistant:8123/api/` returns **401** with this token (expected, wrong credential for that address).
4. ha-mcp add-on (`81f33d0f_ha_mcp`) is started and its tools work in this session. `ha_mcp_tools` component is absent (some search and reference lookups are limited).
5. The 401 in the earlier porch/804 session was most likely a stale token or the other address. Not reproduced, so no change was needed. No permission block occurred in this session.

## Step 5 results
1. Now: porch and driveway `on`, `lock.804_front_door` `locked`, `arrival_804_live` `off`.
2. Logbook 12-05 (CST): 17:29:28 sunset automation turned both on. 17:45:57 driveway off, no context. 17:48:37 porch off, 17:48:42 on, no context. 19:34 automation on again. **20:40:13 both turned off by `Evening: lights off when everyone has left`** (I113). 22:37 driveway on by a person. 22:29 porch on, no context.
3. 804: unlock rule last ran 20:32, arm rule 22:11. Dry-run design explains no unlock. Notice arrival unconfirmed.
4. Traces were empty (cleared by the two restarts).

## Changes
Docs only. I96 closed, I110 and I111 updated, I113 opened.

## Resume point
1. Owner decides on I113 (Tier 2): exclude `light.outdoor_porch_2` and `light.outdoor_driveway` from the evening "everyone left" automation, plus a test case.
2. Owner: did the 804 "would unlock" notice arrive about 20:32 CST?
3. Claude after 04:30 CST: check the backup clean-up run, `ha resolution info`, suite `backup_cleanup`, close I112.
4. Open question: what turned the driveway off at 17:45:57 with no HA context.
