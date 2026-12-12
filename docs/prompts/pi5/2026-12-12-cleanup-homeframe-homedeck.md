# Clean-up round: retire Homeframe, delete validation tests, fix HomeDeck settings

- Target: pi5 (Terminal, in /config)
- Date: 2026-12-12
- Tier: 3 (deletions, add-on removal, HomeDeck settings)
- GREEN LIGHT: **GIVEN by the owner 2026-12-12** for all of parts A, B and C as one deploy, including Homeframe add-on removal. Owner reports the Cloudflare steps (route, DNS record, Access app) are done.

```
git pull. Read HANDOFF.md, docs/issues.md (I134 to I136), docs/sessions/2026-12-12-homedeck-scenes-notices.md.
Branch chore/cleanup-homeframe-homedeck. One commit per part.

0. Backup: ha backups new --name "pre-cleanup-homeframe-homedeck". Export HomeDeck settings:
   python3 tools/homedeck_setup.py export dashboards/homedeck/config-before-cleanup.json

A. Thermostat validation (I136). Delete packages/climate_validation.yaml and the two "validation ..." cases
   in tests/ha/suites/climate_adaptive.yaml. Keep restore-after-away and the household notices.

B. HomeDeck (I135). Close HomeDeck on phones first. Via tools/homedeck_setup.py ws calls: global_actions.lights_on=false;
   unhide entity:scene.turn_off_lights and hide entity:scene.away in layouts["home:scenes"].
   Read the 0.19.4 release notes (rodrigo-wa/homedeck), confirm nothing touches our settings, then set REVIEWED = "0.19.4"
   in tools/homedeck_check.py. Run: python3 tests/ha/run.py homedeck --notify --build "cleanup". Expect no problems.
   Add suite cases: lights_on false; scene.turn_off_lights visible, scene.away hidden.

C. Retire Homeframe completely.
   1. Delete packages/homeframe_watch.yaml (3 automations, input_boolean.homeframe_up, 2 shell_commands),
      tests/ha/suites/homeframe.yaml, tests/ha/reports/homeframe.md, tools/homeframe_probe.py,
      docs/homeframe-setup.md (git rm; history keeps them).
   2. ha core check. If clean: reload automations, input_boolean, shell_command (restart only if shell_command will not
      reload; that would be a separate GREEN LIGHT). Then remove the orphan input_boolean.homeframe_up from the entity registry via ha-mcp.
   3. Stop and uninstall the Homeframe add-on (ha addons list for the slug; ha addons stop, then ha addons uninstall).
      Its board data is lost; the owner confirmed it is not used (D107).
   4. Owner does in Cloudflare (Claude cannot): delete the `home` route on tunnel ha-pi5 and its DNS record home.thehabibfam.cc,
      then delete the Cloudflare Access application for home.thehabibfam.cc. Remove the Home Screen icon on the iPhones
      and the TV app. Claude then checks https://home.thehabibfam.cc no longer reaches Homeframe (expect a Cloudflare error/404).
      ha.thehabibfam.cc must keep working: verify it before and after.
   5. Docs: add a decision (D123 retire Homeframe, supersedes D104), close M24 as cancelled, close I116, I118, I119 refs to Homeframe
      as obsolete, update docs/devices.md, CLAUDE.md "Remote access" row if it mentions it.

Verify: ha core check clean; no homeframe entity or automation left; homedeck suite and climate_adaptive suite pass; run
sunset/evening and arrival suites (read only) to confirm nothing else broke. Merge to main, notify Waqar, write the session note,
update HANDOFF.md, push.

Rollback: git revert -m 1 <merge> + reload; HomeDeck: python3 tools/homedeck_setup.py restore dashboards/homedeck/config-before-cleanup.json;
Homeframe add-on and Cloudflare route/Access app must be recreated from the Homeframe go-live prompt (not reversible by revert),
or restore backup pre-cleanup-homeframe-homedeck.
```
