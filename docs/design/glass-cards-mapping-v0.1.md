# Glass Cards dashboard: entity mapping v0.1 (DRAFT, not built)

Source: `examples/demo.yaml` and `demo-popups.yaml` from martinargalas/glass-cards v1.11.11 (103 + 213 entity references, 259 unique). Demo dashboards `glass-demo` and `glass-demo-popups` stay untouched. New dashboard: `habib-glass-gc` (copy of the demo, layout, dock and settings unchanged, only entity IDs, names and photos replaced). Entity IDs from live ha-mcp states 2026-11-28.

## Home tab: room tiles (9 tiles, layout fixed)
| Demo tile | Ours (proposal) | Entities |
|---|---|---|
| Living room | Living Room | `light.living_room_lights`, `media_player.living_room_living_room_homepod`, `media_player.living_room_living_room_tv` |
| Office | Study | `light.study_lamp`, `switch.study_study_floor_lamp` |
| Kitchen | Kitchen | `switch.kitchen_kitchen` (area has no lights), dishwasher and oven entities if wanted |
| Kids' room | Nursery | `light.nursery_lights`, `light.nursery_hatch_light`, `media_player.nursery_hatch_media_player` |
| Bedroom | Master | `light.bedroom_lights`, `media_player.master_bedroom_homepod` |
| Laundry | Laundry | `switch.laundry_washer_power`, `switch.laundry_dryer_power` |
| Bathroom | Game Room | `light.game_room` |
| Hallway | Upstairs Guest | `light.upstairs_guest`, `switch.upstairs_guest_guest_nightstand` |
| Toilet | Outdoor | `switch.outdoor_lights` (`switch.outdoor_porch`, `switch.outdoor_driveway`) |

## Left column and status bar
| Demo | Ours | Note |
|---|---|---|
| people Alex, Sam | `person.waqar_habib`, `person.maham_habib` (+ `person.820_purmela` if wanted) | battery sensors: Waqar's iPhone enabled 2026-11-25; Maham's: none |
| weather `weather.home` | `weather.forecast_home` | |
| outside temperature (heat pump) | none: use weather temperature | |
| alarm status chips | none (no alarm panel): replace with front door lock and garage state | `lock.living_room_front_door`, `lock.804_front_door`, `cover.general_garage_door_garage_door` |
| hot water, power, battery, router, downloads, washer, heat pump, mower, Plex | no equivalent: remove the chip or use `water_heater.*`, washer power | OWNER DECISION |
| calendar family, utilities | `calendar.rain_bird_controller` only | OWNER DECISION: add a family calendar? |
| date header nameday, holidays | none | removes those two fields |

## Pop-ups (dock, 9 items)
| Dock item | Ours |
|---|---|
| Lights | five group lights `light.{living_room,bedroom,nursery,upstairs,downstairs}_lights`, `switch.outdoor_lights`, scenes `scene.turn_on_lights`, `scene.turn_off_lights`, `scene.away` |
| Blinds | none (no blinds): item stays, shows the garage cover `cover.general_garage_door_garage_door` | OWNER DECISION |
| Weather | `weather.forecast_home` |
| Media | HomePods (2), Hatch player, TVs |
| Energy | none (no solar, no energy sensors): OWNER DECISION |
| Heating | `climate.upstairs`, `climate.downstairs` (Tier 3 if controlled: setpoints are view-only until GREEN LIGHT) |
| Security | `lock.living_room_front_door`, `lock.804_front_door`, `camera.outdoor_front_door_live_view`, `camera.general_garage_door_camera` (lock and garage view-only first) |
| Cleaning | `vacuum.milos_poop_can_litter_box` (litter robot) |
| More | alarms, scripts: none yet |

## Rules for the build
1. Backup `pre-glass-gc`; `ha core check`; new dashboard only, admin-only until GREEN LIGHT.
2. Replace IDs by script from this table; unmapped cards are removed only if you say so, otherwise left as demo cards.
3. Photos: demo uses Unsplash URLs; replace with your own or built-in `glass:` wallpapers (your choice).
4. Test one live toggle twice (I79) before the rest.
