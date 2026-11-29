# 2026-11-28 Kiosk wall user run (Pi 5, partial stop)

## Done
- Step 0 (Tier 0): HA Core 2026.11.3, `ha core check` clean. User list unreadable: `ha auth list` is forbidden from the add-on (I42). ha-mcp has no user-creation tool.
- Step 1 (Tier 2): backup `pre-kiosk` created (slug 288865e6, 458 MB, location networkpiBackups).
- Merged the cloud branch docs (prompt, kiosk setup note) into `main` by fast-forward.

## Not done
- Step 2 (wall user): waits for the owner. UI path: Settings, People, Users tab (advanced mode on), Add user. Display name "Kiosk", username `wall`, Administrator OFF, "Can only log in from the local network" ON, owner types the password. No default dashboard.
- Step 3 (Fully Kiosk): skipped. Tablet IP, DHCP reservation and Remote Admin are not confirmed (owner away).

## Resume point
Owner creates `wall`, then says "wall done". Claude verifies it (non-admin, not owner), then at home: tablet steps, step 3, plug entity ID, battery automation.

## Update 2026-11-29: tablet IP and wall user
- Owner created the `wall` user (kept admin during setup; demote before family use). Not verifiable from the Pi (I42).
- DHCP reservation for the Redmi Pad 2: 192.168.1.250 (owner, router). Ping from the Pi 5 OK (about 74 ms, Wi-Fi). Port 2323 (Fully Kiosk Remote Admin) closed, so Fully Kiosk Remote Admin is not on yet.
- The tablet already reports through the HA Companion app: `device_tracker.kiosk` (home), `sensor.kiosk_battery_level` (89), `sensor.kiosk_battery_state`, `notify.kiosk`. Enough for the battery automation; Fully Kiosk entities (screen, brightness, screensaver) still need step 3.
- Charger plug: owner has a spare Matter plug to reset and add to Apple Home as "Kiosk charger".
