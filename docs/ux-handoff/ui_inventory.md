# UI inventory: Habib Home v2.0 (Liquid Glass)

Read-only census. Taken 2026-12-24, about 00:00 CST, through `ha-mcp` and repo files. No service was called, no entity was edited.
This file records live state at one moment. Entity IDs are frozen by `docs/design/backend-contract-v2.md` (v2.3.0).

**Before any push:** the repo is public until D25. This file names rooms, people and entity IDs.

## 0. Where `DESIGN_SPEC.md` v0.1 differs from the live system

| # | Spec / prompt says | Live system | Effect on the UI |
|---|---|---|---|
| 1 | Family Calendar view | **0 `calendar.` entities.** No calendar integration | **Blocker** for Maham's Calendar tab and the kiosk agenda |
| 2 | `person.820_purmela` | `person.kiosk_tablet` (name "820 Purmela"), state `unknown`, no trackers | Use the new ID. Never show presence for it |
| 3 | `device_tracker.kiosk` | Exists (`home`), linked to no person | Diagnostics only |
| 4 | `cover.general_garage_door_garage_door` | `cover.garage_door` (renamed in R3) | Use the new ID |
| 5 | 108 kiosk entities | 110 ESPHome entities | None |
| 6 | Guest room climate | No guest room thermostat. Only Upstairs and Downstairs | Guest climate would control the whole upstairs |
| 7 | Nest "operating status (idle, heating, cooling)" | No `hvac_action` attribute on either thermostat at read time | Status line cannot be promised. Re-check while a system runs |
| 8 | Climate "3-hour manual hold" and "quick resume" | Hold exists as `input_datetime.climate_hold_until_{upstairs,downstairs}`. No script ends a hold | Badge is possible. Resume needs a backend change |
| 9 | Task boards | One to-do list only: `todo.shopping_list` | Grocery works. No family task board |
| 10 | Meross "30 to 80%" | Matches: `switch.kiosk_charger` plus `automation.kiosk_charging_*` | None. Issue I153 (tablet at 3% on 12-23) is still open |

## 1. System baseline

| Item | Value | Source |
|---|---|---|
| HA Core | 2026.12.3 | live |
| HA OS / kernel | 18.5 / 6.18.59-haos-raspi | live |
| Supervisor | 2026.12.4 | live |
| Frontend | 20261125.7 | pinned by Core 2026.12.3 `manifest.json`; not read from the running instance |
| Lovelace | storage mode; default dashboard auto-generated; **0 user dashboards, 0 resources**; no `lovelace:` key in `configuration.yaml` | live |
| Host | Raspberry Pi 5, microSD, 56.6 GB total, 33.4 GB free | live |
| Recorder | keeps 3 days, commits every 300 s; excludes `media_player`, `weather`, `update`, `sensor.820kiosk*` and more | `packages/recorder.yaml` |
| `/local/` | `/config/www` exists. Core serves it with `max-age` 31 days | Core 2026.12.3 source |
| Remote access | Cloudflared app installed; D39 records a public tunnel hostname (tunnel state not tested) | live, `docs/decisions.md` |
| Config check | valid, 0 warnings. 0 repairs, 0 notifications | live |
| Totals | 666 states: 44 automations, 10 scripts, 58 switches, 30 lights | live |

`CLAUDE.md` is stale on two rows: Core version (says 2026.11.3) and Dashboard (says Habib Glass cards, removed 2026-12-23).

## 2. Dashboards, users, devices

| Dashboard | Detail |
|---|---|
| **HomeDeck** | **PROTECTED / DO NOT EDIT.** Custom integration `homedeck` 0.21.0, sidebar panel `/homedeck`, settings in HA storage. Daily driver. Repo exports in `dashboards/homedeck/` predate the entity renames. Live settings were not read |
| Built-in panels | `home`, `light`, `security`, `climate`, `maintenance` and app panels (as listed by `select.820kiosk_dashboard_view`) |

| Person | State at read | Trackers | HA user linked |
|---|---|---|---|
| `person.waqar_habib` | home | `device_tracker.waqars_iphone` | yes |
| `person.maham_habib` | home | `device_tracker.mahams_iphone` | yes |
| `person.kiosk_tablet` | unknown | none | yes |

**Not verified:** which of these users are administrators. Reading the account file was blocked by the permission classifier. Check in Settings > People.

| Device (mobile_app) | Model identifier |
|---|---|
| Waqar's iPhone | `iPhone15,5` (iPhone 15 Plus) |
| Maham's iPhone | `iPhone19,3` (spec says iPhone 18 Pro Max; mapping not independently confirmed) |
| Kiosk tablet | Xiaomi `25040RP0AL` (Redmi Pad 2, 11", 2560x1600) |
| Apple Watch | `Watch7,2` |
| MacBook Air | not registered |

## 3. Lighting

18 physical lamps and switched lights, 11 groups, 1 tablet screen.

### 3.1 NURSERY, ISOLATED. Never in an aggregate control

| Entity | Type | Area in registry |
|---|---|---|
| `light.nursery_lights` | group of the 3 below; the only all-Nursery switch | Nursery |
| `light.nursery_changing_table` | lamp, color_temp + hs | Nursery |
| `light.nursery_floor_lamp` | lamp, color_temp + hs | Nursery |
| `light.nursery_bookshelf` | lamp, color_temp + rgbw | Nursery |
| `media_player.nursery_hatch_media_player` | white noise (playing at read time) | **Master Bedroom** |
| `switch.nursery_hatch_brown_noise` | template "Hatch" brown noise | **Master Bedroom** |
| `scene.nursery_hatch_brown_noise`, `scene.nursery_hatch_brahms_lullaby` | Hatch presets | **Master Bedroom** |
| `binary_sensor.nursery_hatch_wifi`, `sensor.nursery_hatch_battery` | Hatch status (battery `unknown`) | **Master Bedroom** |
| `switch.noor_s_bedtime`, `script.nursery_bedtime` | all Nursery lamps off; never touches the Hatch | Routines / none |
| `scene.story_time` | 3 Nursery lamps on at 50% | none |
| `switch.hatch` | second Hatch integration; old ID, open issue I154. **Do not expose** | none |

**Finding:** the Hatch sits in the **Master Bedroom** area. Area-based Nursery rules would miss it. Use an explicit list.

### 3.2 Household lights

| Room | Group | Members | Capability |
|---|---|---|---|
| Living Room | `light.living_room_lights` | `light.living_room_buffet`, `_console_lamp`, `_floor_lamp`, `_side_table` | color_temp + rgbw |
| Master Bedroom | `light.master_bedroom_lights` | `light.master_bedroom_waqars_lamp`, `_mahams_lamp`, `_dresser` | color_temp + hs |
| Kitchen | `light.kitchen_lights` | `light.kitchen_ceiling` | on/off |
| Outdoor | `light.outdoor_lights` | `light.outdoor_porch`, `light.outdoor_driveway` | on/off |
| Game Room | `light.game_room_lights` | `light.game_room_lamp` | color_temp + rgbw |
| Guest Room | `light.guest_room_lights` | `light.guest_room_lamp` (**unavailable**, disconnected on purpose, I134), `light.guest_room_nightstand` (on/off) | mixed |
| Study | `light.study_lights` | `light.study_nightstand`, `light.study_floor_lamp` (on/off) | mixed |

| Aggregate | Members | Nursery |
|---|---|---|
| `light.downstairs_lights` | Living Room, Kitchen, Master Bedroom groups | not included |
| `light.upstairs_lights` | Game Room, Guest Room, Study groups | not included |
| `light.indoor_lights` | Downstairs + Upstairs | not included |

`light.820kiosk_screen` is the tablet display. Never list it as a light (I100).

| Scene | Contents |
|---|---|
| `scene.turn_on_lights` | 8 lamps (Living Room, Master Bedroom, Game Room) |
| `scene.turn_off_lights` | 13 lamps indoors. No Nursery, no outdoor |
| `scene.i_m_leaving`, `scene.i_m_home` | hold no lights; an automation acts on the tap |
| `scene.away` | empty, does nothing. Do not show |

## 4. Family productivity

| Entity | State | Note |
|---|---|---|
| `todo.shopping_list` | 2 open items | supports add, delete, update, reorder |
| `calendar.*` | **none** | see section 0, row 1 |

Also useful for glance views: `weather.forecast_home`, `sensor.next_prayer` (attributes `starts_at`, `minutes_left`, `current_prayer`, `answer`), `sensor.living_room_adhan_{fajr,dhuhr,asr,maghrib,isha}_prayer`, `switch.adhan_pause`, `timer.adhan_pause`.

## 5. Kiosk satellite (`820kiosk`)

Android 16 tablet running the **Kiosk Satellite** app 2026.12.30, landscape. It is an app that exposes the ESPHome API, not ESPHome firmware. It loads HA through its own local proxy: `http://127.0.0.1:2325/homedeck`. RAM 3804 MB, 728 MB free at read.

| Function | Entities |
|---|---|
| Voice | `assist_satellite.820kiosk_assist_satellite`, `sensor.820kiosk_voice_satellite`, `select.820kiosk_assistant` (Home (local)), `select.820kiosk_wake_word` |
| Motion wake | `binary_sensor.820kiosk_motion`, `binary_sensor.kiosk_sustained_motion`, `input_boolean.kiosk_sustained_wake`, `automation.kiosk_daytime_wake_on_sustained_motion` |
| Day/night screensaver | `switch.820kiosk_screensaver`, `_screensaver_active`, `_screensaver_schedule`, `select.820kiosk_screensaver_mode` (Clock), `number.820kiosk_screensaver_timeout` |
| Display | `light.820kiosk_screen`, `sensor.820kiosk_panel_brightness`, `sensor.kitchen_820kiosk_screen_orientation` |
| Dashboard control | `select.820kiosk_dashboard_view`, `select.820kiosk_default_dashboard` (both `homedeck`), `button.820kiosk_reload_page`, `_clear_cache`, `_restart_app`, `switch.820kiosk_ha_kiosk_mode` (off), `_kiosk_mode` (off), `_lockdown_mode` (off) |
| Charging (Meross mss110) | `switch.kiosk_charger`, `input_boolean.kiosk_charging_rule`, `sensor.kiosk_battery_level`, `sensor.kiosk_battery_state`, `sensor.820kiosk_battery`, `automation.kiosk_charging_keep_battery_30_to_80`, `_watch_for_problems`, `_daily_self_test` |
| Health | `binary_sensor.820kiosk_connectivity`, `sensor.820kiosk_last_seen`, `sensor.820kiosk_battery_temperature`, `sensor.820kiosk_cpu_usage`, `sensor.820kiosk_ram_available` |

The full set of 110 entities shares the `*.820kiosk_*` / `*.kitchen_820kiosk_*` pattern.

## 6. Climate, access, appliances, media

### Climate (Nest over Matter, area "Climate")

| Entity | Mode at read | Current | Target | Modes | Range |
|---|---|---|---|---|---|
| `climate.downstairs` | heat_cool | 69 °F | 69 to 72 | off, heat, cool, heat_cool | 50 to 90 |
| `climate.upstairs` | off | 68 °F | 71 (single) | same | 50 to 90 |

No preset modes. Related: `sensor.{downstairs,upstairs}_thermostat_temperature`, `sensor.climate_household` (home/away/coming_home), `input_datetime.climate_hold_until_*`, `script.climate_adaptive_restore`. The adaptive rule acts only when the house is away or someone is coming home.

### Access and security

| Entity | State | Rule |
|---|---|---|
| `cover.garage_door` | closed | Always confirm. Open and close only, **no stop** |
| `lock.living_room_front_door` | locked | Always confirm |
| `sensor.living_room_front_door_battery_level` | 97% | |
| `binary_sensor.garage_door_door_open` | off | |
| `camera.outdoor_front_door_live_view`, `camera.garage_door_camera` | idle | |
| `event.outdoor_front_door_ding`, `_motion` | | doorbell |
| `lock.804_front_door`, `switch.804_front_door_*` | | **Never shown** (not this household) |

### Appliances (area "Appliances")

| Appliance | Status entity | Time remaining | Remote flag |
|---|---|---|---|
| Washer (LG) | `sensor.laundry_washer_current_status` (power_off) | `sensor.laundry_washer_remaining_time`, **timestamp** (unknown when idle) | `binary_sensor.laundry_washer_remote_start` |
| Dryer (LG) | `sensor.laundry_dryer_current_status` (running) | `sensor.laundry_dryer_remaining_time`, **timestamp** | `binary_sensor.laundry_dryer_remote_start` |
| Dishwasher (GE) | `sensor.kitchen_dishwasher_operating_mode` (Off) | `sensor.kitchen_dishwasher_time_remaining`, **hours**; read 4.3 while Off | `binary_sensor.kitchen_dishwasher_remote_start_enable` |
| Oven (GE) | `water_heater.kitchen_oven_oven` (off), `sensor.kitchen_oven_current_state` | `sensor.kitchen_oven_cook_time_remaining`, **hours** | `binary_sensor.kitchen_oven_remote_enabled` |
| Microwave (GE) | `sensor.kitchen_microwave_state_status` (Off) | `sensor.kitchen_microwave_cook_timer` | `binary_sensor.kitchen_microwave_remote_enable` |
| Refrigerator (LG) | `binary_sensor.kitchen_refrigerator_door` | n/a; `sensor.kitchen_refrigerator_water_filter`, `_fresh_air_filter` | n/a |
| Litter box | `vacuum.laundry_milos_poop_can_litter_box` (docked) | n/a | n/a |

Start, pause and cancel controls exist (dishwasher buttons, washer and dryer operation selects). The UI should not expose them.

### Media

`media_player.living_room_homepod`, `media_player.master_bedroom_homepod`, `media_player.living_room_tv` (cast), `media_player.living_room_tv_box` (Android TV remote), `media_player.nursery_hatch_media_player` (**Nursery**, see 3.1).

## 7. Unavailable and unknown entities (59)

**8 unavailable:**

| Entity | Cause | UI treatment |
|---|---|---|
| `light.guest_room_lamp` | disconnected on purpose (I134) | muted "Offline" |
| `sensor.kiosk_remaining_charge_time` | tablet is discharging | hide |
| `sensor.waqars_iphone_{current_cadence,current_pace,average_active_pace}` | phone sensors | never shown |
| `sensor.mahams_iphone_{current_cadence,current_pace,average_active_pace}` | phone sensors | never shown |

**51 unknown**, mostly normal:

| Group | Entities | UI treatment |
|---|---|---|
| Never-pressed buttons | 26: `button.820kiosk_*` (16), `button.kitchen_dishwasher_remote_start_command_*` (3), thermostat and nightstand identify (3), Meross, litter box, entity assistant | **not** offline |
| Idle readings | washer remaining, total, delayed start; washer and dryer operation selects; dryer error event; TP-Link `*_auto_off_at` (3); litter box sleep times, hopper, wait time | show idle or hide |
| Kiosk | `sensor.820kiosk_{ambient_light,vs_next_timer,last_screenshot,alarm_snoozed_until,next_screensaver}`, `sensor.kiosk_light_sensor`, `notify.kiosk` | hide |
| Other | `person.kiosk_tablet`, `device_tracker.waqars_iphone_apple_watch`, `tts.google_translate_en_com`, `scene.nursery_hatch_brahms_lullaby`, `sensor.nursery_hatch_battery` | scenes are usable while `unknown` |

**Rule for the UI:** `unknown` on a button, scene or event is not a fault.

## 8. Custom code already installed (reference only, no dependency)

| Integration | Version | Note |
|---|---|---|
| homedeck | 0.21.0 | dashboard, protected |
| ge_home | 2026.12.0 | update pending; appliance IDs could change |
| myq | 0.2.27 | update pending; garage door and camera; has dropped out before (I93, I120) |
| meross_lan | 6.0.4 | charging plug |
| ha_hatch | 2.0.7 | Hatch |
| update_manager | 0.19.2 | update pending |
| device_inventory, entity_assistant | 1.19.3, 2.1.0 | tooling |

Lovelace resources: 0. HACS cards: 0. HACS themes: 0 installed from the store.

## 9. Method

Templates over `states`, device and integration lists, system health, HACS list, repo YAML. Public source checked for Core 2026.12.3, frontend 20261125.7 and MDN browser data. Not read: `secrets.yaml`, account files, live HomeDeck settings, camera images.
