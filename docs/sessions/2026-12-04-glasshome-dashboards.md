# 2026-12-04 GlassHome dashboards for Waqar and Maham (Pi 5, read only)

## Done
1. Read the GlassHome add-on repo (`glasshome/homeassistant-addon`) and the docs at glasshome.app/docs. The dashboard source (`glasshome/dash`) is private.
2. Findings:
   - GlassHome add-on `9904ebc2_glasshome` v1.5.1 is already installed, started, boot auto, port 3123 (`http://192.168.1.36:3123`). A user is signed in (relay logs).
   - Config lives in GlassHome's own SQLite in the add-on `/data`. No YAML, no documented import/export or API. Claude cannot build widgets; the owner builds them in the UI.
   - Grid: phone <768 px 4 cols, tablet 8, desktop 12, wide 16; separate layout per size.
   - People: Owner/Admin/Member; per person Rooms, Control (locks, alarm, cameras, garage off by default), dashboards Off/View/Edit; Local account invite link (7 days).
3. Mapped every area, light, lock, cover, climate, media and appliance entity (ha-mcp, read only).
4. Build sheet published as a private artifact: https://claude.ai/artifact/Fs3J7PgEdiL5EbJTUTBZxR. Copy in `docs/design/glasshome-build.html`.
   - Home (Waqar): header, weather, adhan pause, locks, garage, camera, climate, scenes, key lights, nursery, media, appliances, batteries; room dashboards from dock "+".
   - Lights (Maham): version A = Area widget per room; version B = Light tiles per room. Owner compares on her phone and keeps one.
   - Maham access: Chosen rooms (no Automation Switches, Laundry, Formal Living), Control on, locks/garage/cameras off, Lights = View, Home = Off.

## Found, not changed (owner choice)
1. `scene.turn_on_lights` / `scene.turn_off_lights` reference `light.study_study_floor_lamp` and `light.upstairs_guest_guest_nightstand`, which no longer exist (now switches).
2. No area: `lock.804_front_door`, `switch.hatch`, `media_player.living_room_tv` (duplicate TV entry).
3. Names: `light.study_lamp` is "Nightstand" in the Study; "Console Lamp " has a trailing space; garage cover is "Garage Door Light Garage door".
4. Only `light.living_room_lights` exists as a room light group (HANDOFF of 2026-11-25 listed five groups).
5. No prayer widget in GlassHome. Option: a "next prayer" template sensor (Tier 2).

## Resume point
1. Owner builds both dashboards from the sheet and reports what looks wrong.
2. Claude next: the HA fixes the owner picks (Tier 2, backup first, `ha core check`).
