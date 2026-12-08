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

## Living Room board built (2026-12-07 ~21:00 CST, Mac, Claude in Chrome)
Prompt `docs/prompts/mac/2026-12-07-homeframe-living-room.md`.

1. **Published** (v2): tiles lights (4 lights together), `climate.downstairs` labelled "Downstairs", Living Room HomePod. TV tile left off (owner; TV unplugged, I10).
2. **Home board** for Waqar's account: Living Room. Nothing else on the account changed.
3. **Thermostat not on the board face** (I118). It is in the tile list but is not rendered. Both thermostats are under ⋮ > Heating & cooling. Cause unknown.
4. **Sizing:** no "Arrange tiles" control seen in the board editor. The board is sized iPad 1024x1366. Phone width not checked (window resize had no effect). Theme not changed.
5. **Lights tile opens four lamps: not verified.** A tap may switch the lights, so the owner checks on the iPhone. No light switched.
6. **Doors and locks (report only):**
   - This board and its ⋮ menu show no lock, door or garage control.
   - Board settings > Alerts can narrow alerts per board (Door unlocked, Garage left open, Lock jammed and others). This hides notices, not devices.
   - No per-lock hide switch seen on the Features page. It lists "PIN for locks, garage and alarm" (always on): unlocking from a screen asks for a PIN. So the earlier "view-only" note above is not confirmed. Whether a PIN is set was not checked.
   - The top banner reads "Dishwasher ... door status open" with a lock icon. It is noise; unticking an alert type to hide it might also hide real door alerts.

## iPhone check (2026-12-07 ~21:05 CST, Mac)
1. Owner opened the board on the iPhone. Both tile names were cut to "Living Ro..."; renamed to "Lights" and "HomePod" and published. Names fit at 500 px width on the Mac.
2. At phone width the long dishwasher banner pushes the people circles and the ⋮ button off screen, so Heating & cooling cannot be reached there (adds to I118). The thermostat tile is not on the phone face either.
3. Next: owner closes the dishwasher door, refreshes, checks ⋮ and the lights tile.

## Dishwasher removed from the board (2026-12-07 ~21:10 CST, Mac, owner request)
1. HA change: `binary_sensor.kitchen_dishwasher_fd867033b_dishwasher_door_status` **Type** (Show as) Door -> **Window**, in the HA UI. Rollback: set Type back to "Default (Door)" and republish the board. No backup made (one reversible UI setting).
2. Republished the Living Room board; the dishwasher is gone from the banner and the Doors list.
3. Why this works (Homeframe v0.2.0 source, `core/window_plan.py`): the door list is every `binary_sensor` with device class door, garage_door or opening, built at publish. Hiding the entity in HA does not remove it.
4. Tapping the banner opens **Doors**: 804 Front Door, Front Door, garage, microwave, refrigerator, front door contact. Status only, no lock or unlock buttons on this board. This replaces the two earlier statements (no door or lock on this board; view-only not confirmed): doors are listed, view-only.
5. Banner now shows `binary_sensor.living_room_front_door_current_status_of_the_door` = open while the lock says Locked (I119). Microwave and refrigerator doors will also show when open.
6. Owner confirmed the lights tile works as expected.
