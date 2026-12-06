# Prompt: Homeframe go-live with remote access (D104, M24)

Target: pi5
Date: 2026-12-05
Tier: 3 (add-on update and start; new public hostname on the tunnel; new package with a failure notice)
GREEN LIGHT: yes, owner 2026-12-05 (Mac session): "GREEN LIGHT to set up Cloudflare + Homeframe." Covers: Homeframe add-on update/config/start, the Homeframe package and tests, the `home.thehabibfam.cc` route and its Cloudflare Access application. Not covered: HA Core or host restarts, the existing `ha.thehabibfam.cc` route, DNS, locks, garage, removing Glass Home 2.0 or any other deletion. If the Pi 5 permission check refuses a step because this GREEN LIGHT came through a prompt (see I109), stop and ask the owner to confirm in this session.

Why: Homeframe replaces Glass Home 2.0 (D104) on both iPhones, the kitchen tablet (shown inside Kiosk Satellite, which stays the main app; Homeframe gets no control of it) and the living room TV (Onn, Google TV). Owner checklist: docs/homeframe-setup.md (Parts A to F). This prompt is the Pi 5's part (A and D) plus support while the owner does B, C and E.

```
Read HANDOFF.md (top), docs/decisions.md D104, docs/homeframe-setup.md and CLAUDE.md rules 1 to 11. Do not switch any light or device while testing.

Step 0 (Tier 0) Look.
- git pull (main).
- ha apps list / ha addons list: find the Homeframe add-on slug (<hash>_homeframe), version, state. Record whether Music Assistant or anything else uses 8095 or 8520 on the host.
- Note the cloudflared add-on's internal address (ha addons info <cloudflared slug>: ip_address). The owner needs it as Homeframe's "Reverse proxy address". If Homeframe sees a different peer address in its log after Part C, use what Homeframe sees.
- Note the existing log error "homeframe integration not found" (a discovered or orphaned config entry). Do not delete anything; report what it is.

Step 1 (Tier 3, GREEN LIGHT above) Ready the add-on.
- ha backups new --name "pre-homeframe".
- Update Homeframe to 0.2.0 if older. Boot: auto. Watchdog on. Show in sidebar on. Start it.
- Check http://192.168.1.36:8095/ (or the port Homeframe picked; it says so in its log) answers. Tell the owner the port and the reverse proxy address, then wait for "Homeframe set up" (Part B).

Step 2 (Tier 0) After Part B.
- Read the add-on log: guided setup finished, HA connected, no errors. Confirm Settings → Network has home.thehabibfam.cc, home network 192.168.1.0/24, the proxy address. Then wait for "Cloudflare done" (Part C).

Step 3 (Tier 0) After Part C. Remote checks.
- curl -sI https://home.thehabibfam.cc : must redirect to a *.cloudflareaccess.com login (Access in front). If it returns Homeframe directly (200 from Homeframe), tell the owner at once to delete the route; this is the "no lock" case.
- curl -sI https://ha.thehabibfam.cc : unchanged (HA still answers).
- Ask the owner to open home.thehabibfam.cc on cellular: Cloudflare PIN, then the Homeframe sign-in form (not the guest board). If the guest board shows without sign-in, the proxy address is wrong: fix it in Homeframe Settings → Network before going on.

Step 4 (Tier 2) Package, failure notice, tests (rules 10 and 11). Branch feat/homeframe.
- packages/homeframe_watch.yaml: notify Waqar through script.notify_household (urgent, D85) when Homeframe is down for 5 min, and once when it recovers. Use the Supervisor add-on running sensor (enable it via ha-mcp if disabled) and/or a rest/command check of the LAN port. Plus a daily self-test that notifies only on failure, including the Cloudflare address returning the Access redirect.
- tests/ha/suites/homeframe.yaml (read only): add-on started; LAN port answers; https://home.thehabibfam.cc redirects to Cloudflare Access; https://ha.thehabibfam.cc still answers; watch automations loaded.
- ha core check; reload automations (no restart). Run python3 tests/ha/run.py homeframe --notify --build "Homeframe go-live (D104)". Any failure: log in docs/issues.md, fix on the branch, rerun. Commit the report, merge to main.

Step 5 (Tier 0) Devices (owner does Part E; you support).
- TV: confirm the TV shows under Screens after pairing; if the Onn box needs Android 11+, read its version from the screen record.
- Tablet: Kiosk Satellite is the main app (owner 2026-12-05). It shows the Homeframe kitchen board as its page, set by hand. Homeframe must NOT adopt it (no remote admin password, no Homeframe tablet app). Confirm the page loads and its voice entities (ESPHome) are unchanged.

Step 6 Session end (CLAUDE.md protocol). Session note, HANDOFF (both devices), milestones M24, issues. Glass Home 2.0 stays for a week; its removal is a separate Tier 3 GREEN LIGHT.

Rollback: delete the home route in Cloudflare (owner); stop the Homeframe add-on; restore pre-homeframe; revert the feat/homeframe merge and reload.
```
