# 2026-12-05 ~01:40 to 02:00 CST, Pi 5: Glass Home go-live (D103), live

Trigger: go-live request from the Mac session, prompt `docs/prompts/pi5/2026-12-05-glasshome-mvp.md` (0961158). Owner GREEN LIGHT given in this Pi 5 session ~01:44 CST: "GREEN LIGHT: card-mod + restart", plus build, test, commit and push.

## Done
1. Step 0: no URL clash with UI dashboards.
2. Step 1: removed `light.smart_wi_fi_light_switch` (Matter porch, no longer exists) from both dashboards and the tests (`cf1bba1`). Porch = TP-Link `switch.outdoor_porch_tp` (I71).
3. First attempt parked at ~01:40 (I109): the HACS install was refused while the GREEN LIGHT came only through the Mac session. Closed when the owner confirmed here.
4. Step 2: card-mod v4.2.1 installed through the Marketplace; resource `/local/community/lovelace-card-mod/card-mod.js` registered.
5. Step 3: backup `pre-glasshome-mvp` (bd3b8685), `ha core check` passed, Core restarted (2026.12.0, running by 01:53).
6. Step 4: both YAML dashboards listed (`/glass-home`, 14 views; `/lights-basic`). `glasshome-cards.js`, `card-mod.js`, `bg.svg` and the font serve 200. No lovelace/glasshome errors in the log. No screenshot (ha-mcp screenshot feature off).
7. Found and fixed: Glass Home's alerts template (`glasshome/dashboard.yaml:676`) read `b.attributes.device_class` directly and raised UndefinedError on every render. Now `attributes.get('device_class')`; test case added (`3b30537`, merge `d10239f`).
8. Step 5: glasshome 9/9 (build notice sent to Waqar), prayer_voice 32/32, voice_v0 15/15, arrival_garage 10/10.
9. No light or device was switched.

## Notes
1. After the restart, `habib-wh-next` and `glass-demo` report `show_in_sidebar: false` (they were true at 01:35). Not changed by this session; check whether the owner or the Mac session hid them.
2. Pre-existing log items not from this work: `homeframe` integration not found (Homeframe add-on left without its integration), aidot 401 "please login again", ge_home deprecation warnings.

## Owner next
1. Open the HA app: sidebar **Glass Home** and **Lights**. Clear the app cache once if Glass Home looks unstyled (card-mod is new).
2. `docs/glasshome-quickstart.md` for the phone default and round-2 feedback.

## Rollback
Lights (basic) needs no custom code and is the fallback. Full: revert D103 + `d10239f` + `cf1bba1`, `ha core check`, restart; or restore backup `pre-glasshome-mvp` (bd3b8685).
