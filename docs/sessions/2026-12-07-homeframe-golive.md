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

## Resume point: build the room boards
**Start the new session with:** "Resume Homeframe room boards."

1. First board: **Living Room**. Group tile first, then the lamps. Check it on the iPhone, then repeat per room.
2. Set the owner's home board under People -> Waqar Habib -> Edit.
3. Nursery on/off only. Outdoor gets its own board. No 804 lock, oven, appliances or plug switches.
4. Then: Maham's account (People -> Add a person -> Invite to phone) and iPhone; living room TV (Screens -> Add a screen -> TV; Onn box needs developer options and wireless debugging). Together these close M24.

| Board | Group tile (first) | Lamps (live members, 2026-12-07) |
|---|---|---|
| Living Room Lights | `light.living_room_lights` | `light.living_room_buffet`, `light.living_room_console_lamp`, `light.living_room_floor_lamp`, `light.living_room_side_table` |
| Kitchen Lights | `light.kitchen_lights` | `light.kitchen_ceiling` |
| Master Bedroom Lights | `light.master_bedroom_lights` | `light.master_bedroom_waqars_lamp`, `light.master_bedroom_mahams_lamp`, `light.master_bedroom_dresser` |
| Nursery Lights | `light.nursery_lights` | `light.nursery_changing_table`, `light.nursery_floor_lamp`, `light.nursery_bookshelf` |
| Game Room Lights | `light.game_room_lights` | `light.game_room_lamp` |
| Guest Room Lights | `light.guest_room_lights` | `light.guest_room_lamp`, `light.guest_room_nightstand` |
| Study Lights | `light.study_lights` | `light.study_nightstand`, `light.study_floor_lamp` |
| Outdoor Lights | `light.outdoor_lights` | `light.outdoor_porch`, `light.outdoor_driveway` |

Climate tiles: `climate.upstairs`, `climate.downstairs`.

Note: Homeframe's AI/MCP access is read-only in v0.2.0, so the owner places the tiles and Claude guides.

## Also open (Claude)
1. First real 804 arrival: notice and trace.
2. Evening lights trace (13 `evening` lamps on, Nursery off, porch and driveway stay on).
3. Later, separate GREEN LIGHT: remove Glass Home.

Update 2026-12-07 evening (I117): Network names are now `192.168.1.36, home.thehabibfam.cc, ha.thehabibfam.cc, homeassistant.local, localhost, 127.0.0.1`. A change needs an add-on restart. Next: owner builds the Living Room board.

Update (board build): the lamp-per-tile table above is wrong for Homeframe. Each room gets ONE lights tile covering every light in the HA area; single lamps are reached by tapping it (from source on `main`, not the v0.2.0 tag; owner to confirm on the phone). Living Room tiles: lights, Downstairs thermostat, HomePod, TV. No per-lock hide setting was found; locks and doors show view-only.
