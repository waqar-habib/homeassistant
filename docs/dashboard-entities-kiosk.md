# Kiosk dashboard entity list

Source: ha-mcp read on 2026-11-29 (Core 2026.11.3). Read-only; nothing in HA changed.
Excluded by owner: Hatch (all entities), Rain Bird sprinklers and controller.
Entity IDs are as read from ha-mcp; re-verify before building (rule 9).

## 1. Lights

| Area | Entities | Notes |
|---|---|---|
| Groups | `light.living_room_lights`, `light.bedroom_lights`, `light.nursery_lights`, `light.upstairs_lights`, `light.downstairs_lights` | `light.nursery_lights` members: bookshelf, changing_table, nursery_floor_lamp (no Hatch) |
| Living Room | `light.buffet`, `light.floor_lamp`, `light.side_table`, `light.console_lamp` | |
| Master | `light.dresser`, `light.mahams_lamp`, `light.waqars_lamp` | both lamps are fine; offline 2026-11-29 only because furniture was moved |
| Nursery | `light.bookshelf`, `light.changing_table`, `light.nursery_floor_lamp` | bookshelf is in the Nursery group and area, not Living Room |
| Upstairs | `light.game_room`, `light.upstairs_guest`, `light.study_lamp` | `study_lamp` friendly name is "Nightstand" |
| Outdoor | `light.smart_wi_fi_light_switch` | friendly name "Porch" |

## 2. Switches

1. Outdoor: `switch.outdoor_lights` (group), `switch.outdoor_porch`, `switch.outdoor_driveway`
2. Plugs and lamps: `switch.study_study_floor_lamp`, `switch.upstairs_guest_guest_nightstand`, `switch.kitchen_kitchen` (Kitchen light)
3. Household toggles: `switch.skip_evening_lights_tonight`, `switch.adhan_pause`, `switch.noor_s_bedtime`

## 3. Climate

1. `climate.upstairs` (Game Room Nest), `climate.downstairs` (Living Room Nest)
2. Optional separate readouts: `sensor.nest_thermostat_temperature` (Game Room), `sensor.nest_thermostat_temperature_2` (Living Room)

## 4. Security and access

1. Locks: `lock.living_room_front_door`, `lock.804_front_door`
2. Garage: `cover.general_garage_door_garage_door`, `binary_sensor.general_garage_door_door_open`, `binary_sensor.general_garage_door_active_fault`
3. Front door contact: `binary_sensor.living_room_front_door_current_status_of_the_door` (`on` = open)
4. Cameras: `camera.outdoor_front_door_live_view`, `camera.general_garage_door_camera`
5. Alerts, show only when active: `binary_sensor.living_room_front_door_lock_jammed`, `binary_sensor.living_room_front_door_intrusion`, `binary_sensor.living_room_front_door_replace_battery_soon`, `binary_sensor.living_room_front_door_replace_battery_now`
6. Batteries: `sensor.living_room_front_door_battery_level`, `sensor.804_front_door_battery`, `sensor.outdoor_front_door_battery` (doorbell)

## 5. Appliances

| Appliance | Entities |
|---|---|
| Oven | `water_heater.kitchen_oven_sngd094556q_oven`, `sensor.kitchen_oven_sngd094556q_current_state`, `sensor.kitchen_oven_sngd094556q_cook_time_remaining`, `sensor.kitchen_oven_sngd094556q_cook_mode` |
| Dishwasher | `sensor.kitchen_dishwasher_fd867033b_dishwasher_operating_mode`, `sensor.kitchen_dishwasher_fd867033b_dishwasher_time_remaining`, `binary_sensor.kitchen_dishwasher_fd867033b_dishwasher_door_status`, `binary_sensor.kitchen_dishwasher_fd867033b_dishwasher_is_clean`, reminders (rinse aid, clean filter) as alerts only |
| Microwave | `sensor.kitchen_microwave_030000124344_microwave_state_status`, `sensor.kitchen_microwave_030000124344_microwave_cook_timer`, `binary_sensor.kitchen_microwave_030000124344_microwave_state_door_status` |
| Refrigerator | `binary_sensor.kitchen_refrigerator_door` (door ajar alert), `number.kitchen_refrigerator_fridge_temperature`, `number.kitchen_refrigerator_freezer_temperature`, `switch.kitchen_refrigerator_express_mode`, `sensor.kitchen_refrigerator_water_filter`, `sensor.kitchen_refrigerator_fresh_air_filter` |
| Washer | `sensor.laundry_washer_current_status`, `sensor.laundry_washer_remaining_time`, `switch.laundry_washer_power` |
| Dryer | `sensor.laundry_dryer_current_status`, `sensor.laundry_dryer_remaining_time`, `switch.laundry_dryer_power` |
| Litter robot ("Milo's Poop Can") | `vacuum.milos_poop_can_litter_box`, `sensor.milos_poop_can_litter_level`, `sensor.milos_poop_can_waste_drawer`, `sensor.milos_poop_can_pet_weight` |

## 6. Media

1. Speakers: `media_player.master_bedroom_homepod`, `media_player.living_room_living_room_homepod`
2. TV: `media_player.living_room_living_room_tv` (unavailable on 2026-11-29, cause not checked)
3. Adhan controls: `input_boolean.adhan_enabled`, `switch.adhan_pause`

## 7. Prayer, sun, weather

1. Prayer: `sensor.living_room_adhan_fajr_prayer`, `_dhuhr_prayer`, `_asr_prayer`, `_maghrib_prayer`, `_isha_prayer`, `_sunrise_time` (all prefixed `sensor.living_room_adhan`)
2. Sun: `sensor.sun_next_rising`, `sensor.sun_next_setting`
3. Weather: `weather.forecast_home`

## 8. People

1. `person.waqar_habib`, `person.maham_habib`
2. Optional: `sensor.waqars_iphone_battery_level`, `sensor.mahams_iphone_battery_level`
3. Skip `person.820_purmela`

## 9. Scenes and scripts

1. Scenes: `scene.turn_on_lights`, `scene.turn_off_lights`, `scene.away`
2. Scripts: `script.nursery_bedtime` (never touches Hatch, see `packages/nursery_bedtime.yaml`), optional `script.notify_household`

## 10. Kiosk self-status (footer only)

`sensor.kiosk_battery_level`, `binary_sensor.kiosk_is_charging`

## 11. Owner-only (not on the wall)

`input_boolean.arrival_garage_live`, `arrival_garage_armed_waqar`, `arrival_garage_armed_maham`, `arrival_804_live`, `arrival_804_armed_waqar`, `arrival_804_armed_maham`, `skip_evening_lights`

## Skipped (integration noise)

1. All Hatch entities, all Rain Bird entities (sprinklers, rain sensor, run program buttons, rain delay).
2. Per-device `Auto-update enabled`, `Auto-off enabled`, `LED`, `Turn off in`, `Smooth on/off`, `Light preset`, `Power-on behavior`, `Identify`.
3. `cloud_connection`, `overheated`, `signal_level`, `node_status` diagnostics.
4. Appliance settings: `user_setting_*`, oven sound, end tone and clock format, Sabbath mode, control lock, cycle counts, energy sensors, temperature limits.
5. iPhone sensors other than battery (SSID, BSSID, steps, pressure, SIM, focus, kiosk, camera).
6. Backup and Raspberry Pi power sensors, `button.*`, `remote.*`, lock keypad and beep settings.
7. Duplicates: `switch.nest_thermostat`, `switch.nest_thermostat_2`, `media_player.living_room_tv`.

## Open checks

1. Maham's Lamp and Waqar's Lamp read unavailable on 2026-11-29 because of a furniture move. Keep their tiles.
2. Living Room TV unavailable on 2026-11-29. No tile until it returns.
