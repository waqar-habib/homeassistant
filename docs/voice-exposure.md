# Assist exposure list (source of truth, V0a, 2026-12-04)

Changes to this list go through the voice safety rules in `docs/voice-plan.md`. They are checked by `tests/ha/suites/voice_v0.yaml` (exact match). "Expose new entities" is **off** for Assist, so new devices (Zigbee included) are never exposed by themselves.

| Group | Entities |
|---|---|
| Lights (17 + 9 groups, P2 2026-12-06) | `light.kitchen_ceiling`, `light.living_room_lights` (group), `light.living_room_buffet`, `light.living_room_floor_lamp`, `light.living_room_side_table`, `light.living_room_console_lamp`, `light.master_bedroom_waqars_lamp`, `light.master_bedroom_mahams_lamp`, `light.master_bedroom_dresser`, `light.nursery_changing_table`, `light.nursery_floor_lamp`, `light.nursery_bookshelf`, `light.study_nightstand`, `light.game_room_lamp`, `light.guest_room_lamp`, `light.outdoor_porch`, `light.outdoor_driveway`; groups `light.master_bedroom_lights`, `light.nursery_lights`, `light.guest_room_lights`, `light.study_lights`, `light.outdoor_lights`, `light.downstairs_lights`, `light.upstairs_lights`, `light.indoor_lights` |
| Plug lamps (2) | `light.study_floor_lamp`, `light.guest_room_nightstand` (light wrappers enabled in P1; the plug switches are no longer exposed) |
| Climate (4) | `climate.upstairs`, `climate.downstairs`, `sensor.upstairs_thermostat_temperature`, `sensor.downstairs_thermostat_temperature` |
| Routines (3) | `switch.noor_s_bedtime`, `switch.skip_evening_lights_tonight`, `switch.adhan_pause` |
| Read-only status (3) | `binary_sensor.living_room_front_door_current_status_of_the_door`, `binary_sensor.general_garage_door_door_open`, `binary_sensor.kitchen_refrigerator_door` |
| Prayer (6) | `sensor.next_prayer`, `sensor.living_room_adhan_{fajr,dhuhr,asr,maghrib,isha}_prayer` |
| Lists (1) | `todo.shopping_list` |

**Never exposed:** locks (`lock.living_room_front_door`, `lock.804_front_door`), the garage door cover, appliances (oven, dishwasher, washer, dryer, litter box), sprinklers, Ring switches, the Hatch and its scenes, media players (the HomePods are the adhan speakers), Nest switches.
Removed on 2026-12-04: 44 entries (including stale and duplicate entities). Rollback: backup `pre-voice-v0` (8d1cacb9), or re-expose from Settings > Voice assistants > Expose.
