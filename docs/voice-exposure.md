# Assist exposure list (source of truth, V0a, 2026-12-04)

Changes to this list go through the voice safety rules in `docs/voice-plan.md`. They are checked by `tests/ha/suites/voice_v0.yaml` (exact match). "Expose new entities" is **off** for Assist, so new devices (Zigbee included) are never exposed by themselves.

| Group | Entities |
|---|---|
| Lights (17) | `light.kitchen_kitchen`, `light.living_room_lights` (group), `light.buffet`, `light.floor_lamp`, `light.side_table`, `light.console_lamp`, `light.waqars_lamp`, `light.mahams_lamp`, `light.dresser`, `light.changing_table`, `light.nursery_floor_lamp`, `light.bookshelf`, `light.study_lamp`, `light.game_room`, `light.upstairs_guest`, `light.outdoor_porch_2`, `light.outdoor_driveway` |
| Plug lamps (2) | `switch.study_study_floor_lamp`, `switch.upstairs_guest_guest_nightstand` (their light wrappers are disabled, I98) |
| Climate (4) | `climate.upstairs`, `climate.downstairs`, `sensor.nest_thermostat_temperature`, `sensor.nest_thermostat_temperature_2` |
| Routines (3) | `switch.noor_s_bedtime`, `switch.skip_evening_lights_tonight`, `switch.adhan_pause` |
| Read-only status (3) | `binary_sensor.living_room_front_door_current_status_of_the_door`, `binary_sensor.general_garage_door_door_open`, `binary_sensor.kitchen_refrigerator_door` |
| Prayer (6) | `sensor.next_prayer`, `sensor.living_room_adhan_{fajr,dhuhr,asr,maghrib,isha}_prayer` |
| Lists (1) | `todo.shopping_list` |

**Never exposed:** locks (`lock.living_room_front_door`, `lock.804_front_door`), the garage door cover, appliances (oven, dishwasher, washer, dryer, litter box), sprinklers, Ring switches, the Hatch and its scenes, media players (the HomePods are the adhan speakers), Nest switches.
Removed on 2026-12-04: 44 entries (including stale and duplicate entities). Rollback: backup `pre-voice-v0` (8d1cacb9), or re-expose from Settings > Voice assistants > Expose.
