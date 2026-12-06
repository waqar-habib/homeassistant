# Entity renames 2026-12-06 (P3)

For Homeframe (`glasshome/config.yaml`, the owner's boards) and anything else outside this repo. Old ID → new ID.

| Old | New |
|---|---|
| `light.upstairs_guest_guest_nightstand` | `light.guest_room_nightstand` |
| `light.study_study_floor_lamp` | `light.study_floor_lamp` |
| `light.kitchen_kitchen` | `light.kitchen_ceiling` |
| `light.outdoor_porch_2` | `light.outdoor_porch` |
| `light.buffet` | `light.living_room_buffet` |
| `light.floor_lamp` | `light.living_room_floor_lamp` |
| `light.side_table` | `light.living_room_side_table` |
| `light.console_lamp` | `light.living_room_console_lamp` |
| `light.waqars_lamp` | `light.master_bedroom_waqars_lamp` |
| `light.mahams_lamp` | `light.master_bedroom_mahams_lamp` |
| `light.dresser` | `light.master_bedroom_dresser` |
| `light.changing_table` | `light.nursery_changing_table` |
| `light.bookshelf` | `light.nursery_bookshelf` |
| `light.game_room` | `light.game_room_lamp` |
| `light.upstairs_guest` | `light.guest_room_lamp` |
| `light.study_lamp` | `light.study_nightstand` |
| `switch.kitchen_oven_sngd094556q_sabbath_mode` | `switch.oven_sabbath_mode` |
| `light.outdoor_porch` (Matter, disabled) | `light.outdoor_porch_matter` |

Not changed here: `glasshome/config.yaml`, `tools/glass-gc/`, archived `dashboards/*.json` backups. Done here: scenes.yaml, packages, test suites, live dashboard `habib-wh-next`, the 8 light group helpers. Areas: Master → Master Bedroom, Upstairs Guest → Guest Room (IDs unchanged). Rollback: backup `pre-entity-map-p3` (HA) and `git revert` of the merge.
