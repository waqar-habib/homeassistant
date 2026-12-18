# Kiosk Satellite setup plan (draft v0.1, 2026-12-17)

Source: Mac session read the full Kiosk Satellite docs (kiosksatellite.com/docs, GitHub `jxlarrea/kiosk-satellite` HEAD) and the project docs. Nothing was changed on the tablet or in HA. The tablet could not be reached from the Mac (`:2324/api/health` no answer), and the Mac session had no ha-mcp, so no live state is verified. Hardware: Redmi Pad 2 (25040RP0AL), HyperOS 2 on Android 16, kitchen counter, landscape, front camera clear, DHCP 192.168.1.250. Decisions on file: D93 (idle behaviour), D97 (Kiosk Satellite replaces Fully Kiosk, Black screensaver not true screen-off), D98 (Siri stays, voice later), D125/D126 (charger plug, 30 to 80% rule).

## Findings that change the plan
1. No motion entity because `Camera > Enable camera` and `Motion sensor` are both off by default.
2. A true screen-off makes Android 16 revoke the camera. Use the Black screensaver 23:00 to 05:00 (schedule entry), which also avoids Wi-Fi doze (no ADB fix needed).
3. Battery Saver Mode must stay OFF: it can drop the ESPHome link and blind the charging rule.
4. `Ambient light` entity needs a physical sensor. `sensor.kiosk_light_sensor` unknown suggests none. Adaptive brightness would need an HA lux entity.
5. HyperOS: every self-update needs an on-screen tap. Set Autostart on, battery "No restrictions", lock app in Recents. Home Launcher mode avoids the "App is pinned" prompt each boot.
6. Voice Satellite stays off for now (D98, I126). Device owner via ADB is not planned (needs no accounts on the tablet, irreversible).
7. Remote admin `:2324` is LAN only, never through the Cloudflare tunnel. `GET /api/health` is the only unauthenticated endpoint.
8. Docs describe HEAD; the tablet runs whatever was installed 2026-12-04 (v2026.12.2+383) or later. Check the installed version first.

## Walkthrough order (Kiosk Mode and Home Launcher last, so we cannot lock ourselves out)
| # | Area | Set |
|---|---|---|
| 1 | Device: Permissions Manager, Kiosk Satellite Service | Unrestricted battery, display over other apps, modify system settings, camera, notifications; HyperOS autostart and Recents lock |
| 2 | Device: Remote Administration, Updates, Analytics | Password, LAN only; update schedule; analytics choice |
| 3 | Home Assistant Configuration | User and token, start dashboard, Optimizations (defaults good) |
| 4 | ESPHome | Node name, Expose kiosk entities, Excluded entities (I100 cleanup) |
| 5 | Screen & Audio | Keep screen on, brightness, orientation, tablet silent, adaptive brightness only with a lux source |
| 6 | Camera | Enable camera, Motion sensor, snapshot rules |
| 7 | Screensaver | 5 min dim clock by day, Black 23:00 to 05:00 schedule entry, motion override per entry |
| 8 | Voice Satellite | Confirm off |
| 9 | Kiosk Mode, then Home Launcher | Exit gesture, PIN, status bar, home button, start on boot |
| 10 | Gestures, Drawer menu items | Only what is needed |

## Open decisions for the owner (Claude recommendation)
1. Token: existing non-admin user `820kiosk` (admin on during setup, off after). Loses tool-result panels and alarm and calendar voice scripts, unused.
2. Night motion wake: show the dim clock ("Wake to screensaver" with a night entry), not the bright dashboard.
3. Analytics: all three switches off.
4. Automatic snapshots on motion: off ("Disable snapshots on detection").

## Doc map (raw files: raw.githubusercontent.com/jxlarrea/kiosk-satellite/HEAD/docs/<name>.md)
kiosk, screen, screensavers, camera, esphome, permissions, optimizations, battery-saver, home-launcher, updates, remote-api, navigation, microphone, voice-satellite, analytics, drawer-menu, gestures, tls.
