# 2026-12-07: Homeframe go-live (D104, M24 partly)

## Done
1. Homeframe set up by the owner on the phone. Cloudflare Access application `Homeframe` (policy Household, 3 owner-chosen emails, 1-month session), login by One-time PIN and a passkey. Tunnel route `home` -> `http://192.168.1.36:8095`.
2. Owner deleted the `dashboard.thehabibfam.cc` route (Glass Home Dash had been open to the internet with only its own sign-in page).
3. Watch and tests: `packages/homeframe_watch.yaml`, `tools/homeframe_probe.py`, suite `homeframe` 13/13, merge `9e55da4`. No restart (poller + `input_boolean.homeframe_up`, because `command_line` was not loaded). Backup `pre-homeframe-watch` (33e136f5).
4. Forgotten admin password: owner GREEN LIGHT to uninstall without backup and start fresh. Reinstalled v0.2.0; watchdog and "Show in sidebar" had reset and were turned back on.
5. Network settings re-entered, add-on restarted (GREEN LIGHT). Owner verified sign-in on cellular and added the Home Screen icon.

## Notes
- Password reset in Homeframe = **People -> Invite to phone** (re-invite). The `docker exec ... adminctl` hint on the sign-in page is for Docker installs only.
- Opening Homeframe from the HA sidebar signs in as the HA user automatically.
- Homeframe Network values: names `192.168.1.36, home.thehabibfam.cc`; home network `192.168.1.0/24`; trusted proxy `172.30.33.2`. These are Homeframe's settings, not HA's Settings -> System -> Network.

## Resume point
1. Owner: room boards in Homeframe (new IDs: `docs/design/entity-renames-2026-12-06.md`); Maham's account and iPhone; living room TV (M24).
2. Claude: first real 804 arrival (notice, trace); evening lights trace.
3. Later, separate GREEN LIGHT: remove Glass Home once Homeframe is the keeper.
