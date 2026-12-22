# Backend contract v2 (for the UI/UX team)

Status: v2.0 run, 2026-12-22. IDs below are the ones to build on. **They freeze when v2.3.0 is tagged** (after the
morning deploy and R3). After that, renames need a new contract version.

## 1. Stable entity IDs

| Thing | Entity ID | Notes |
|---|---|---|
| House light group | `light.indoor_lights` | Downstairs + upstairs. No Nursery since 2026-12-22 |
| Floor groups | `light.downstairs_lights`, `light.upstairs_lights` | Downstairs = living room, kitchen, master (no Nursery) |
| Room groups | `light.living_room_lights`, `light.kitchen_lights`, `light.master_bedroom_lights`, `light.nursery_lights`, `light.game_room_lights`, `light.guest_room_lights`, `light.study_lights`, `light.outdoor_lights` | The Nursery group is the only way to switch all Nursery lamps |
| Thermostats | `climate.downstairs`, `climate.upstairs` | heat_cool with a low and high setpoint |
| Thermostat temperatures | `sensor.downstairs_thermostat_temperature`, `sensor.upstairs_thermostat_temperature` | Renamed in R2 (were `sensor.nest_thermostat_temperature_2` and `..._temperature`) |
| Front door | `lock.living_room_front_door` | Any UI must ask before locking or unlocking |
| Garage door | `cover.garage_door` after R3 (today `cover.general_garage_door_garage_door`) | Any UI must ask before moving it. It never closes by itself |
| Presence | `sensor.presence_waqar`, `sensor.presence_maham` | home, not_home, a zone name, or unknown. Filtered (bad GPS readings held 15 min) |
| Adults home | `sensor.household_adults_home` | 0, 1 or 2; unavailable while starting |
| Climate household | `sensor.climate_household` | home, away, coming_home |
| Scenes | `scene.turn_on_lights`, `scene.turn_off_lights`, `scene.i_m_leaving`, `scene.i_m_home`, `scene.story_time` | I'm Leaving and I'm Home hold no lights; a rule switches lamps by daylight when they are tapped |
| Evening Away | `timer.evening_away`, `input_boolean.evening_away_running` | Read only for a UI |
| Prayer times | `sensor.living_room_adhan_{fajr,dhuhr,asr,maghrib,isha}_prayer`, `sensor.next_prayer` | Timestamps |

## 2. What does not exist

The owner skipped these (2026-12-22). Do not design for them: `guest_mode`, `vacation_mode`, `quiet_hours_override`.

## 3. Rules a UI must keep

1. No control that switches every light at once may include the Nursery (HomeDeck "Turn all on" must stay off).
2. Locks and the garage always ask first (`confirm: true` in HomeDeck).
3. The 804 offsite door is never shown.
4. Notices come from `script.notify_household` only (levels quiet, normal, urgent, critical).

## 4. Renames already done

`docs/design/renames-v2-r1.csv` (91) and `renames-v2-r2.csv` (102). R3 (25: garage, HomePods, TV) is planned for the
morning deploy and is listed in the plan (Task 5 table).
