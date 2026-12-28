# Entity inventory

Generated 2026-10-23 for setup step 1.6 from ha-mcp (entity registry, area registry, device registry, and live state). Re-generate after adding devices.

**Added 2026-12-28 (D172):** `sensor.outdoor_temperature` (template, `packages/paper_outdoor.yaml`): the forecast temperature of `weather.forecast_home`, recorded for Paper's climate charts.

## Summary

| Item | Count |
|---|---|
| Live entities (have a state in HA now) | 132 |
| Live entities assigned to an area | 94 |
| Live entities with no area | 38 |
| Registry entries matched to the 7 owner areas | 176 (94 live, 82 with no state) |
| Areas defined | 9 (2 floors) |
| Areas with no entities | Kitchen, Formal Living |
| Unavailable | 1 (`media_player.living_room_tv`) |

Notes:
- **Laundry** is an area in HA but was not in the owner's list. It is listed below.
- **No state** means the entity is in the registry but has no live state. These are disabled by their integration (`disabled_by: integration`), mostly Z-Wave and Matter diagnostic entities. They are not stale.
- Live entities are listed with their live state. Integration is the platform from the device registry.

## HomePod media players

| Entity | Area | Integration | State | Notes |
|---|---|---|---|---|
| `media_player.living_room_homepod` | Living Room | apple_tv | playing | Remote counterpart: `remote.living_room_homepod` |
| `media_player.master_bedroom_homepod` | Master | apple_tv | idle | Remote counterpart: `remote.master_bedroom_homepod` |

## Living Room (22 live)

| Entity | Friendly name | Domain | Integration | State |
|---|---|---|---|---|
| `binary_sensor.living_room_front_door_current_status_of_the_door` | Front Door Current status of the door | binary_sensor | zwave_js | on |
| `binary_sensor.living_room_front_door_lock_jammed` | Front Door Lock jammed | binary_sensor | zwave_js | off |
| `binary_sensor.living_room_front_door_keypad_temporary_disabled` | Front Door Keypad temporary disabled | binary_sensor | zwave_js | off |
| `binary_sensor.living_room_front_door_intrusion` | Front Door Intrusion | binary_sensor | zwave_js | off |
| `binary_sensor.living_room_front_door_replace_battery_soon` | Front Door Replace battery soon | binary_sensor | zwave_js | off |
| `binary_sensor.living_room_front_door_replace_battery_now` | Front Door Replace battery now | binary_sensor | zwave_js | off |
| `binary_sensor.living_room_front_door_system_hardware_failure` | Front Door System hardware failure | binary_sensor | zwave_js | off |
| `button.living_room_front_door_ping` | Front Door Ping | button | zwave_js | last pressed 2026-10-05 |
| `light.living_room_buffet` | Buffet | light | aidot | off |
| `light.living_room_console_lamp` | Console Lamp | light | aidot | off |
| `light.living_room_floor_lamp` | Floor Lamp | light | aidot | off |
| `light.living_room_side_table` | Side Table | light | aidot | off |
| `lock.living_room_front_door` | Front Door | lock | zwave_js | locked |
| `media_player.living_room_homepod` | Living Room HomePod | media_player | apple_tv | playing |
| `remote.living_room_homepod` | Living Room HomePod | remote | apple_tv | on |
| `select.living_room_front_door_current_lock_mode` | Current lock mode | select | zwave_js | Secured |
| `sensor.living_room_front_door_node_status` | Node status | sensor | zwave_js | alive |
| `sensor.living_room_front_door_battery_level` | Battery level | sensor | zwave_js | 98.0 |
| `sensor.system_zwave_controller_status` | Zooz Stick Status | sensor | zwave_js | ready |
| `update.living_room_front_door_firmware` | Front Door Firmware | update | zwave_js | off |
| `update.system_zwave_controller_firmware` | Zooz Stick Firmware | update | zwave_js | off |
| `update.hacs_update` | HACS Update | update | hacs | off |

## Master (26 live)

| Entity | Friendly name | Domain | Integration | State |
|---|---|---|---|---|
| `media_player.master_bedroom_homepod` | Bedroom HomePod | media_player | apple_tv | idle |
| `remote.master_bedroom_homepod` | Bedroom HomePod | remote | apple_tv | on |
| `binary_sensor.master_bedroom_dresser_cloud_connection` | Dresser Cloud connection | binary_sensor | tplink | on |
| `binary_sensor.master_bedroom_dresser_overheated` | Dresser Overheated | binary_sensor | tplink | off |
| `binary_sensor.master_bedroom_mahams_lamp_cloud_connection` | Maham's Lamp Cloud connection | binary_sensor | tplink | on |
| `binary_sensor.master_bedroom_mahams_lamp_overheated` | Maham's Lamp Overheated | binary_sensor | tplink | off |
| `binary_sensor.master_bedroom_waqars_lamp_cloud_connection` | Waqar's Lamp Cloud connection | binary_sensor | tplink | on |
| `binary_sensor.master_bedroom_waqars_lamp_overheated` | Waqar's Lamp Overheated | binary_sensor | tplink | off |
| `light.master_bedroom_dresser` | Dresser | light | tplink | off |
| `light.master_bedroom_mahams_lamp` | Maham's Lamp | light | tplink | off |
| `light.master_bedroom_waqars_lamp` | Waqar's Lamp | light | tplink | off |
| `number.master_bedroom_dresser_smooth_on` | Dresser Smooth on | number | tplink | 1 |
| `number.master_bedroom_dresser_smooth_off` | Dresser Smooth off | number | tplink | 1 |
| `number.master_bedroom_mahams_lamp_smooth_on` | Maham's Lamp Smooth on | number | tplink | 2 |
| `number.master_bedroom_mahams_lamp_smooth_off` | Maham's Lamp Smooth off | number | tplink | 2 |
| `number.master_bedroom_waqars_lamp_smooth_on` | Waqar's Lamp Smooth on | number | tplink | 2 |
| `number.master_bedroom_waqars_lamp_smooth_off` | Waqar's Lamp Smooth off | number | tplink | 2 |
| `select.master_bedroom_dresser_light_preset` | Dresser Light preset | select | tplink | Not set |
| `select.master_bedroom_mahams_lamp_light_preset` | Maham's Lamp Light preset | select | tplink | Not set |
| `select.master_bedroom_waqars_lamp_light_preset` | Waqar's Lamp Light preset | select | tplink | Not set |
| `sensor.master_bedroom_dresser_signal_level` | Dresser Signal level | sensor | tplink | 3 |
| `sensor.master_bedroom_mahams_lamp_signal_level` | Maham's Lamp Signal level | sensor | tplink | 3 |
| `sensor.master_bedroom_waqars_lamp_signal_level` | Waqar's Lamp Signal level | sensor | tplink | 3 |
| `switch.master_bedroom_dresser_auto_update_enabled` | Dresser Auto-update enabled | switch | tplink | on |
| `switch.master_bedroom_mahams_lamp_auto_update_enabled` | Maham's Lamp Auto-update enabled | switch | tplink | on |
| `switch.master_bedroom_waqars_lamp_auto_update_enabled` | Waqar's Lamp Auto-update enabled | switch | tplink | on |

## Nursery (17 live)

| Entity | Friendly name | Domain | Integration | State |
|---|---|---|---|---|
| `binary_sensor.nursery_changing_table_cloud_connection` | Changing Table Cloud connection | binary_sensor | tplink | on |
| `binary_sensor.nursery_changing_table_overheated` | Changing Table Overheated | binary_sensor | tplink | off |
| `binary_sensor.nursery_floor_lamp_cloud_connection` | Nursery Floor Lamp Cloud connection | binary_sensor | tplink | on |
| `binary_sensor.nursery_floor_lamp_overheated` | Nursery Floor Lamp Overheated | binary_sensor | tplink | off |
| `light.nursery_bookshelf` | Bookshelf | light | aidot | off |
| `light.nursery_changing_table` | Changing Table | light | tplink | off |
| `light.nursery_floor_lamp` | Nursery Floor Lamp | light | tplink | off |
| `number.nursery_changing_table_smooth_on` | Changing Table Smooth on | number | tplink | 1 |
| `number.nursery_changing_table_smooth_off` | Changing Table Smooth off | number | tplink | 1 |
| `number.nursery_floor_lamp_smooth_on` | Nursery Floor Lamp Smooth on | number | tplink | 2 |
| `number.nursery_floor_lamp_smooth_off` | Nursery Floor Lamp Smooth off | number | tplink | 2 |
| `select.nursery_changing_table_light_preset` | Changing Table Light preset | select | tplink | Not set |
| `select.nursery_floor_lamp_light_preset` | Nursery Floor Lamp Light preset | select | tplink | Not set |
| `sensor.nursery_changing_table_signal_level` | Changing Table Signal level | sensor | tplink | 3 |
| `sensor.nursery_floor_lamp_signal_level` | Nursery Floor Lamp Signal level | sensor | tplink | 3 |
| `switch.nursery_changing_table_auto_update_enabled` | Changing Table Auto-update enabled | switch | tplink | on |
| `switch.nursery_floor_lamp_auto_update_enabled` | Nursery Floor Lamp Auto-update enabled | switch | tplink | on |

## Hatch (Baby Noor's Rest, added 2026-10-30)

Integration `ha_hatch`, one device (`Hatch`, model RestIot, sw 7.1.645). Device area moved to **Master Bedroom** (owner, 2026-12-17; device area `master`); entities inherit it. Earlier it was Nursery. Not bridged to Apple Home at the time of this check.

| Entity | Friendly name | Domain | Integration | Area | State |
|---|---|---|---|---|---|
| `light.nursery_hatch_light` | Hatch Light | light | ha_hatch | Nursery (inherited) | off |
| `light.nursery_hatch_clock` | Hatch Clock | light | ha_hatch | Nursery (inherited) | on |
| `media_player.nursery_hatch_media_player` | Hatch Media Player | media_player | ha_hatch | Nursery (inherited) | idle |
| `binary_sensor.nursery_hatch_wifi` | Hatch Wifi | binary_sensor | ha_hatch | Nursery (inherited) | on |
| `sensor.nursery_hatch_battery` | Hatch Battery | sensor | ha_hatch | Nursery (inherited) | unknown |
| `sensor.nursery_hatch_charging_status` | Hatch Charging Status | sensor | ha_hatch | Nursery (inherited) | Not Charging |
| `switch.nursery_hatch_toddler_lock` | Hatch Toddler Lock | switch | ha_hatch | Nursery (inherited) | not checked |
| `scene.nursery_hatch_brahms_lullaby` | Hatch Brahms Lullaby | scene | ha_hatch | Nursery (inherited) | unknown (last activation timestamp) |
| `scene.nursery_hatch_brown_noise` | Hatch Brown Noise | scene | ha_hatch | Nursery (inherited) | last activation timestamp |
| `scene.nursery_hatch_white_noise` | White Noise | scene | ha_hatch | Nursery (inherited) | not checked |
| `scene.nursery_hatch_brahms_lullaby_2` | Brahms Lullaby | scene | ha_hatch | Nursery (inherited) | not checked; name duplicates the first Brahms scene |

- `switch.nursery_hatch_brown_noise` (name "Hatch", template, `packages/nursery_hatch.yaml`, 2026-12-17): area Master Bedroom. On plays BrownNoise (the Hatch's "2"), off stops it. Reads on only while the Hatch plays BrownNoise. Exposed to Apple Home through the HASS Bridge. The bridge uses an explicit entity list, so new entities must be ticked in its options (domain choice alone is not enough). Owner-verified 2026-12-17.

Not part of the Hatch device, listed so nobody confuses them:
- `switch.hatch` ("Hatch Rest Mini Sound Machine", platform `hacs`, state on, no area) and `update.hatch_rest_mini_sound_machine_update`. These come from a HACS custom integration, not `ha_hatch`. Their area is unassigned.

Scene and automation checks (2026-10-30, read only):
- No scene on `feat/scenes` (Good Night, Leaving, Lock Up, Welcome Home, Movie Night, Evening) references a Hatch entity. Evening and Good Night exclude `light.nursery_hatch_light` and `light.nursery_hatch_clock`, as D32 requires.
- No automation in the repo references the Hatch entities. Live automations that are YAML-only could not be scanned by the ha-mcp config endpoint. The only one in `automations.yaml` is the I18 geofence automation, which does not reference Hatch.
- HomeKit Bridge filter is `domain: light`. `light.nursery_hatch_light` and `light.nursery_hatch_clock` would be exposed to Apple Home after the next bridge reload. Report only. A bridge change is Tier 3 and not approved.

## Formal Living (0 entities)

No entities are assigned to this area.

## Kitchen (0 entities)

No entities are assigned to this area.

## Game Room (1 live)

| Entity | Friendly name | Domain | Integration | State |
|---|---|---|---|---|
| `light.game_room_lamp` | Game Room | light | aidot | off |

## Upstairs Guest (6 live)

| Entity | Friendly name | Domain | Integration | State |
|---|---|---|---|---|
| `light.guest_room_lamp` | Upstairs Guest | light | aidot | off |
| `light.guest_room_nightstand` | Guest Nightstand | light | switch_as_x | off |
| `switch.upstairs_guest_guest_nightstand` | Guest Nightstand | switch | matter | off |
| `button.guest_room_nightstand_identify` | Guest Nightstand Identify | button | matter | unknown |
| `select.guest_room_nightstand_power_on_behavior` | Guest Nightstand Power-on behavior | select | matter | previous |
| `update.guest_room_nightstand_firmware` | Guest Nightstand Firmware | update | matter | off |

## Study (6 live)

| Entity | Friendly name | Domain | Integration | State |
|---|---|---|---|---|
| `light.study_nightstand` | Nightstand | light | aidot | off |
| `light.study_floor_lamp` | Study Floor Lamp | light | switch_as_x | off |
| `switch.study_study_floor_lamp` | Study Floor Lamp | switch | matter | off |
| `button.study_floor_lamp_identify` | Study Floor Lamp Identify | button | matter | last pressed 2026-10-22 |
| `select.study_floor_lamp_power_on_behavior` | Study Floor Lamp Power-on behavior | select | matter | previous |
| `update.study_floor_lamp_firmware` | Study Floor Lamp Firmware | update | matter | off |

## Laundry (16 live, not in the owner's list)

| Entity | Friendly name | Domain | Integration | State |
|---|---|---|---|---|
| `vacuum.laundry_milos_poop_can_litter_box` | Milo's Poop Can Litter box | vacuum | litterrobot | docked |
| `switch.laundry_milos_poop_can_panel_lockout` | Milo's Poop Can Panel lockout | switch | litterrobot | off |
| `update.laundry_milos_poop_can_firmware` | Milo's Poop Can Firmware | update | litterrobot | off |
| `button.laundry_milos_poop_can_reset` | Milo's Poop Can Reset | button | litterrobot | unknown |
| `select.laundry_milos_poop_can_clean_cycle_wait_time_minutes` | Milo's Poop Can Clean cycle wait time minutes | select | litterrobot | unknown |
| `select.laundry_milos_poop_can_globe_brightness` | Milo's Poop Can Globe brightness | select | litterrobot | high |
| `select.laundry_milos_poop_can_globe_light` | Milo's Poop Can Globe light | select | litterrobot | auto |
| `select.laundry_milos_poop_can_panel_brightness` | Milo's Poop Can Panel brightness | select | litterrobot | low |
| `sensor.laundry_milos_poop_can_waste_drawer` | Milo's Poop Can Waste drawer | sensor | litterrobot | 22 |
| `sensor.laundry_milos_poop_can_sleep_mode_start_time` | Milo's Poop Can Sleep mode start time | sensor | litterrobot | unknown |
| `sensor.laundry_milos_poop_can_sleep_mode_end_time` | Milo's Poop Can Sleep mode end time | sensor | litterrobot | unknown |
| `sensor.laundry_milos_poop_can_last_seen` | Milo's Poop Can Last seen | sensor | litterrobot | 2026-10-21 13:19 |
| `sensor.laundry_milos_poop_can_status_code` | Milo's Poop Can Status code | sensor | litterrobot | rdy |
| `sensor.laundry_milos_poop_can_hopper_status` | Milo's Poop Can Hopper status | sensor | litterrobot | unknown |
| `sensor.laundry_milos_poop_can_litter_level` | Milo's Poop Can Litter level | sensor | litterrobot | 90.0 |
| `sensor.laundry_milos_poop_can_pet_weight` | Milo's Poop Can Pet weight | sensor | litterrobot | 13.43 |

## Areas assigned 2026-10-30 (parallel lane and resume run)

Owner answers (2026-10-30):
- `climate.downstairs` (Nest, Matter device `257afb86…`): **Living Room** (device area). Its switch and sensors inherit it.
- `climate.upstairs` (Nest, Matter device `612b653f…`): **Game Room** (device area). Its switch and sensors inherit it.
- **Laundry** stays. Milo's Poop Can (Litter Robot 4, device `be6c8236…`) set to Laundry at device level.
- **General** stays. These no-room entities were set to General at entity level: `sun.sun` (not in the registry, see below), `sensor.sun_next_*` (6), `weather.forecast_home`, `event.backup_automatic_backup`, `sensor.backup_*` (4 backup sensors), `todo.shopping_list`, `binary_sensor.raspberry_pi_power_status`, `update.raspberry_pi_5_firmware`, `update.home_assistant_{core,supervisor,operating_system}_update`, `update.matter_server_update`, `update.z_wave_js_update`, `update.get_hacs_update`, `update.claude_terminal_pro_update`, `update.home_assistant_mcp_server_update`.
- **Hatch** stays in Nursery (device area).

Not assigned, and why:
- `sun.sun`: no entity-registry entry; can't take an area. Sun sensors are in General.
- `conversation.home_assistant`: not in the entity registry.
- `tts.google_translate_en_com`: no name of its own; can only take an area through its device, which is the integration's (not changed).
- `media_player.living_room_tv`: unavailable (I10). Left alone.
- `device_tracker.waqars_iphone`, `notify.waqars_iphone`, `person.waqar_habib`, `zone.home`: owner's phone and zones, not rooms.

## No area (38 live) — flagged (as of 2026-10-23; see the section above for 2026-10-30 changes)

These entities had no area on 2026-10-23. Assign an area in the entity or device registry if they should appear under one of the rooms above.

| Entity | Friendly name | Domain | Integration | State | Flag |
|---|---|---|---|---|---|
| `media_player.living_room_tv` | Living Room TV | media_player | cast | unavailable | **Unavailable and no area** |
| `climate.upstairs` | Upstairs | climate | matter | cool | Nest thermostat, no area |
| `climate.downstairs` | Downstairs | climate | matter | cool | Nest thermostat, no area |
| `switch.upstairs_thermostat` | Nest Thermostat | switch | matter | on | |
| `switch.downstairs_thermostat` | Nest Thermostat | switch | matter | on | |
| `sensor.upstairs_thermostat_temperature` | Nest Thermostat Temperature | sensor | matter | 74.588 | |
| `sensor.downstairs_thermostat_temperature` | Nest Thermostat Temperature | sensor | matter | 74.57 | |
| `button.upstairs_thermostat_identify` | Nest Thermostat Identify | button | matter | unknown | |
| `button.downstairs_thermostat_identify` | Nest Thermostat Identify | button | matter | unknown | |
| `sun.sun` | Sun | sun | sun | below_horizon | |
| `sensor.sun_next_dawn` | Sun Next dawn | sensor | sun | 2026-10-24 05:46 | |
| `sensor.sun_next_dusk` | Sun Next dusk | sensor | sun | 2026-10-24 17:02 | |
| `sensor.sun_next_midnight` | Sun Next midnight | sensor | sun | 2026-10-23 23:24 | |
| `sensor.sun_next_noon` | Sun Next noon | sensor | sun | 2026-10-24 11:24 | |
| `sensor.sun_next_rising` | Sun Next rising | sensor | sun | 2026-10-24 06:21 | |
| `sensor.sun_next_setting` | Sun Next setting | sensor | sun | 2026-10-24 16:26 | |
| `event.backup_automatic_backup` | Backup Automatic backup | event | backup | 2026-10-23 09:54 | |
| `sensor.backup_backup_manager_state` | Backup Backup Manager state | sensor | backup | idle | |
| `sensor.backup_next_scheduled_automatic_backup` | Backup Next scheduled automatic backup | sensor | backup | 2026-10-24 09:50 | |
| `sensor.backup_last_successful_automatic_backup` | Backup Last successful automatic backup | sensor | backup | 2026-10-23 09:54 | |
| `sensor.backup_last_attempted_automatic_backup` | Backup Last attempted automatic backup | sensor | backup | 2026-10-23 09:54 | |
| `device_tracker.waqars_iphone` | Waqar's iPhone | device_tracker | mobile_app | not_home | |
| `notify.waqars_iphone` | Waqar's iPhone | notify | mobile_app | unknown | |
| `person.waqar_habib` | Waqar Habib | person | (no device) | not_home | |
| `zone.home` | Home | zone | (no device) | 0 | |
| `todo.shopping_list` | Shopping list | todo | (no device) | 0 | |
| `conversation.home_assistant` | Home Assistant | conversation | (no device) | unknown | |
| `tts.google_translate_en_com` | Google Translate en com | tts | google_translate | unknown | |
| `binary_sensor.raspberry_pi_power_status` | Raspberry Pi Power status | binary_sensor | rpi_power | off | |
| `update.raspberry_pi_5_firmware` | Raspberry Pi 5 Firmware | update | raspberry_pi | off | |
| `update.home_assistant_core_update` | Home Assistant Core Update | update | hassio | off | |
| `update.home_assistant_supervisor_update` | Home Assistant Supervisor Update | update | hassio | off | |
| `update.home_assistant_operating_system_update` | Home Assistant Operating System Update | update | hassio | off | |
| `update.matter_server_update` | Matter Server Update | update | hassio | off | |
| `update.z_wave_js_update` | Z-Wave JS Update | update | hassio | on | Update available |
| `update.get_hacs_update` | Get HACS Update | update | hassio | off | |
| `update.claude_terminal_pro_update` | Claude Terminal Pro Update | update | hassio | off | |
| `update.home_assistant_mcp_server_update` | Home Assistant MCP Server Update | update | hassio | off | |

Unassigned entries with no state (disabled by their integration) are not listed here. They appear per device in the entity registry. They include the Home Assistant host, Core, and Supervisor diagnostic sensors, the Waqar's iPhone sensors other than those above, the Z-Wave JS, Matter Server, Get HACS, Claude Terminal Pro, and MCP Server diagnostics, the Nest diagnostic sensors, and the `light.unk_1` and `light.unk_2` lights.

## Apple Home connection method (I7)

| Device | How HA connects | Evidence |
|---|---|---|
| Living Room HomePod, Bedroom HomePod (HomePod Mini) | **Apple TV integration** (`apple_tv`) | Two `media_player` and `remote` entities per HomePod |
| Nest Thermostat (2 units) | **Matter** (`matter`), through the Matter Server add-on. Shared with Apple Home (multi-admin) | Matter fabrics on one unit: Apple Home, Apple Keychain, Home Assistant, Google |
| Leedarson smart plugs (Study Floor Lamp, Guest Nightstand) | **Matter** (`matter`). Shared with Apple Home (multi-admin) | Matter fabrics on the Study plug: Apple Home, Apple Keychain, Home Assistant. `switch_as_x` light helpers sit on top |
| Front Door lock (Allegion BE469ZP) | Z-Wave JS (`zwave_js`) through the Zooz Stick. Exported to Apple Home once, as the standalone "Front Door" accessory (verified in Apple Home 2026-10-23) | `lock.living_room_front_door`; `homekit` entries "HASS Bridge:21064" (mode `bridge`) and "Front Door" (mode `accessory`) |

Findings:
- **No HomeKit Device pairings.** There are no `homekit_controller` config entries. HA does not pull any device in through HomeKit Device pairing.
- **HomeKit Bridge (HA to Apple Home).** The bridge's filter is domains `light` and `lock`, with no entity or exclude lists. It exposes 16 entities: all 15 lights and the lock. The HomePods, Nest thermostats, and smart-plug switches are not in those domains, so they are not bridged.
- **Duplicates in Apple Home.** The two Matter-backed `switch_as_x` lights (`light.study_floor_lamp`, `light.guest_room_nightstand`) are also in Apple Home through Matter. The bridge exposes them as lights too. The lock is not duplicated: Apple Home shows it only as the standalone "Front Door" accessory, and the bridge's 15 accessories are all lights (owner-verified 2026-10-23). The bridge is named "HASS Bridge:21064" in both HA and Apple Home (renamed in Apple Home by the owner). Its firmware shows 2026.10.2, the HA version.
- **Not checked.** The TP-Link and aidot lights are not Matter or HomeKit devices in HA. Whether either is HomeKit-native is not verified here.
- **Proposed fix (not applied).** Remove `light.study_floor_lamp` from the bridge (the Guest Nightstand shows once in Apple Home and stays). Dropping the `lock` domain from the bridge filter is optional hygiene only, since the bridge does not expose the lock. If done, bundle it with the same reload. This is a Tier 3 change (HomeKit Bridge reload) and waits for owner GREEN LIGHT. Full detail is in `docs/issues.md` (I7).

## Open items

1. `media_player.living_room_tv` is unavailable and has no area. The TV is unplugged for now (I10, backlog).
2. Assign areas to the no-area entities above, starting with the Nest thermostats and the Waqar's iPhone sensors.
3. Kitchen and Formal Living have no entities. Add devices there or remove the areas.
4. I7 (backlog): `light.study_floor_lamp` shows twice in Apple Home. Remove it from the bridge filter after GREEN LIGHT. The Guest Nightstand shows once and needs no change.

## Recorded 2026-11-14 (fresh lights and switches check)
- **New with Porch (smart switch install):** `light.smart_wi_fi_light_switch` ("Porch", area Outdoor), on.
- **Removed in the owner's cleanup (2026-11-14):** `light.study_floor_lamp`, `light.guest_room_nightstand`, `light.unk_1`, `light.unk_2`, `switch.nursery_hatch_toddler_lock`. Owner confirmed the cleanup.
- **Nest thermostat switches:** `switch.upstairs_thermostat` (Game Room) and `switch.downstairs_thermostat` (Living Room) now have areas.
- **Not part of this household, kept separate:** `switch.804_front_door_1_touch_locking` and `switch.804_front_door_keypress_beep`. Owner: "804 lock is NOT a part of this household, keep separate." Do not include in household scenes, automations or the household inventory.

## Added since 2026-11-14 (checked 2026-11-25, addendum; full regeneration still due)
- **TP-Link KS205 wall switches (area Outdoor unless noted):** `switch.outdoor_porch` (main porch control, D82), `switch.outdoor_driveway`, `switch.kitchen_ceiling` (Kitchen). Each also has `*_led`, `*_auto_off_enabled` (all off) and `*_auto_update_enabled` switches and a `number.*_turn_off_in` (120, unused).
- **Rain Bird (integration 820-sprinkler):** `switch.rain_bird_sprinkler_1` to `_8`, all off, no area; `calendar.rain_sensor`; buttons `button.rain_sensor_run_pgm_a` to `_c`.
- **GE Home (SmartHQ) and LG ThinQ appliances:** `switch.kitchen_oven_control_lock`, `_hour_12_shutoff_enabled`, `_sabbath_mode`; `switch.kitchen_dishwasher_sabbath_mode`; `switch.kitchen_refrigerator_express_mode`; `switch.laundry_washer_power`; `switch.laundry_dryer_power`; microwave, dishwasher, washer and dryer sensors.
- **Automation-owned helpers (2026-11-25):** `input_boolean.arrival_804_live` (owner only, OFF), `arrival_804_armed_waqar`, `arrival_804_armed_maham`, `input_datetime.arrival_804_last_action_waqar` and `_maham` (per person, I90), `script.arrival_804_notify`.
- **Removed 2026-11-25:** `automation.one_time_re_enable_*` (three entries).
- Living Room TV entities stay `unavailable` (TV unplugged, I10).

## Phone sensors enabled 2026-11-25 (Waqar's iPhone, `mobile_app`)
`sensor.waqars_iphone_activity` (working since 15:16 CST), `sensor.waqars_iphone_audio_output`, `binary_sensor.waqars_iphone_focus`, `sensor.waqars_iphone_focus_name` (unavailable while no Focus is on), `sensor.waqars_iphone_connection_type`, `sensor.waqars_iphone_ssid`, `sensor.waqars_iphone_last_update_trigger`, `sensor.waqars_iphone_location_permission`, `sensor.waqars_iphone_steps`, `sensor.waqars_iphone_current_pace` (unavailable until moving). The other 24 sensors on each phone stay disabled. Maham's phone: none enabled yet (I74).

## Group helpers created 2026-11-25 (D89, D90; UI group helpers, backup `pre-light-groups`)
| Entity | Members | Colour modes |
|---|---|---|
| `light.living_room_lights` | buffet, console_lamp, floor_lamp, side_table | color_temp/rgbw |
| `light.bedroom_lights` | dresser, mahams_lamp, waqars_lamp | color_temp/hs |
| `light.nursery_lights` | bookshelf, changing_table, nursery_floor_lamp (Hatch excluded) | color_temp/hs/rgbw |
| `light.upstairs_lights` | game_room, upstairs_guest, study_lamp (plugs excluded: their light wrappers are disabled) | color_temp/rgbw |
| `light.downstairs_lights` | light.living_room_lights, light.bedroom_lights (Nursery excluded) | color_temp/hs/rgbw |
| `switch.outdoor_lights` | switch.outdoor_porch, switch.outdoor_driveway | on/off |

Note: `light.study_floor_lamp` and `light.guest_room_nightstand` (switch_as_x) are disabled by the owner; use the `switch.*` entities.

## Kiosk charger plug (2026-12-16, D125)
| Entity | Name | Domain | Integration | Area | Notes |
|---|---|---|---|---|---|
| `switch.kiosk_charger` | Kiosk Charger | switch | meross_lan (HTTP only, 192.168.1.168) | System | Powers the kiosk tablet. Not exposed to Assist, not in the HomeKit bridge. Was `switch.kiosk`. |
| `sensor.kiosk_battery_level` | 820kiosk Kiosk Battery level | sensor | mobile_app | | Tablet battery %, for the charging rule |
| `sensor.kiosk_battery_state` | 820kiosk Kiosk Battery state | sensor | mobile_app | | charging, discharging, full, not_charging |

## Kiosk Satellite ESPHome device `820kiosk` (2026-12-19, D127)
Integration `esphome` (entry `01MA6C0GEPMJEZAJE0P09BNPC0`, node `ks-820kiosk`, 192.168.1.250), 108 entities, device in the Kitchen. These are separate from the Companion app (`mobile_app`) `kiosk_*` entities above. Settings are changed through the gateway (`rest_command.kiosk_api_get/post/patch`, `packages/kiosk_admin.yaml`), not through these entities.

| Entity | Domain | Notes |
|---|---|---|
| `binary_sensor.820kiosk_motion` | binary_sensor | Front camera motion, verified 2026-12-19. Not exposed to Assist |
| `camera.820kiosk_camera`, `camera.820kiosk_screenshot` | camera | Snapshot and screenshot |
| `light.820kiosk_screen` | light | Tablet screen. **Never expose** (I100). Not exposed to Assist |
| `switch.820kiosk_screensaver`, `switch.820kiosk_screensaver_active`, `switch.820kiosk_screensaver_schedule` | switch | Screensaver on, showing now, schedule on. `_active` not exposed to Assist |
| `select.820kiosk_screensaver_mode`, `number.820kiosk_screensaver_timeout`, `number.820kiosk_screensaver_brightness_level` | select, number | Mode follows the schedule |
| `sensor.820kiosk_panel_brightness`, `sensor.820kiosk_next_screensaver`, `sensor.820kiosk_battery`, `sensor.820kiosk_last_seen`, `sensor.820kiosk_remote_admin` | sensor | Status. The charging rule still uses `sensor.kiosk_battery_level` (mobile_app) |
| `assist_satellite.820kiosk_assist_satellite`, `select.820kiosk_assistant`, `select.820kiosk_wake_word` | assist_satellite, select | Voice satellite, pipeline "Home (local)", wake word "Hey Luna" (owner's first guess, I126) |
| `update.820kiosk_update` | update | App updates |
| `button.820kiosk_restart_app`, `button.820kiosk_reload_page`, `button.820kiosk_bring_to_front` | button | Handy recovery actions |

