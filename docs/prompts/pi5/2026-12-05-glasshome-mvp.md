# Prompt: take the Glass Home MVP and the Lights safety net live (D103)

Target: pi5
Date: 2026-12-05
Tier: 3 (one HA Core restart; new dashboards; HACS card-mod if missing)
GREEN LIGHT: yes, owner 2026-12-05 ~01:20 CST: "I am giving an explicit GREEN LIGHT to relax permissions so you can deliver the MVP ... commit and push it to main so it's live." Covers: pull to main, HACS card-mod install, one Core restart. Not covered: locks, garage, DNS, tunnel, deletions.

Why: the owner has no working phone control for single lights at night (Apple Home retired, "Habib WH next" broken). The Mac session chose Glass Home 2.0 over Homeframe (D103): it runs inside the HA frontend, so it works at https://ha.thehabibfam.cc and in the HA app with no tunnel change. Homeframe phones would need a second public hostname and a second sign-in. Files were pushed to main from the Mac. They have NOT been loaded into HA yet.

```
Read HANDOFF.md (top), docs/decisions.md D103 and CLAUDE.md rules 1 to 11. It is night: do NOT switch, toggle or dim any light or device while testing.

Step 0 (Tier 0) Pull and look.
- git pull (main). New: www/glasshome/ (cards, bg, font), themes/glasshome/glasshome.yaml, glasshome/dashboard.yaml (upstream v2.0.0-beta.1, unchanged), glasshome/config.yaml (our settings), dashboards/lights-basic.yaml (native fallback), configuration.yaml (extra_module_url + lovelace dashboards glass-home and lights-basic), tests/ha/suites/glasshome.yaml.
- Check that no UI dashboard already uses the URL glass-home or lights-basic. If one does (a Glass Home UI install the owner made earlier), STOP and report: two dashboards cannot share a URL. Do not delete it; tell the owner the choice.

Step 1 (Tier 0) Entity ids (rule 9).
- Via ha-mcp, check every id in glasshome/config.yaml and dashboards/lights-basic.yaml exists. Known risk: switch.kitchen_kitchen, switch.outdoor_porch_tp, switch.outdoor_driveway_tp, light.smart_wi_fi_light_switch, scene.turn_on_lights, scene.turn_off_lights, sensor.nest_thermostat_temperature_2.
- Fix any renamed id in all three places (config.yaml, lights-basic.yaml, the test lists). Commit as fix(dashboard): ...

Step 2 (Tier 3, GREEN LIGHT above) card-mod.
- If www/community has no card-mod: install "card-mod" (thomasloven/lovelace-card-mod) through HACS (ha-mcp, or report if it needs the UI). HACS registers its resource. Without card-mod Glass Home still works, just less styled: do not block the go-live on it.

Step 3 (Tier 3, GREEN LIGHT above) Back up, check, restart.
- ha backups new --name "pre-glasshome-mvp".
- ha core check; stop on any error.
- ha core restart (needed for the lovelace: dashboards block and frontend extra_module_url). Wait for HA to come back.

Step 4 (Tier 0) Verify.
- Both dashboards are listed (ha-mcp), Glass Home at /glass-home, Lights at /lights-basic.
- /local/glasshome/glasshome-cards.js serves 200 from HA.
- ha-mcp read of each dashboard config: no error. If ha-mcp can render a screenshot, check /glass-home/home and /lights-basic/lights at phone width (430 px).
- Check the HA log for glasshome or lovelace errors since the restart.

Step 5 (Tier 0) Tests (rule 10, 11).
- python3 tests/ha/run.py glasshome --notify --build "Glass Home phone dashboard and Lights safety net"
- Also run the suites that touch configuration.yaml-loaded features: prayer_voice, voice_v0, arrival_garage.
- Failures: log in docs/issues.md, fix, rerun. An unavailable lamp is an owner fact to report, not a code fix.

Step 6 (Tier 1) Record and push.
- Session note, HANDOFF.md top, docs/issues.md, docs/milestones.md. Push to main.
- Rollback: git revert the D103 commits, ha core check, restart; or restore backup pre-glasshome-mvp. Lights (basic) needs no custom code and is the fallback if only Glass Home fails.
```
