# 2026-12-01 HomeKit bridge: Siri "turn on Nursery" fan-out

## Cause
At 17:04:02 CST (about 40 ms) HomeKit sent turn_on to every bridged switch and light group: oven and dishwasher Sabbath Mode, washer and dryer power, Rain Bird sprinklers 1-8 (ran a full cycle), outdoor switches, and the light groups. The bridge filter was `include_domains: climate, light, switch, lock`, so every HA switch was in Apple Home. No HA automation was involved. Maham turned the bedroom lamps off again at 17:04:09.

## Changes (GREEN LIGHT from the owner)
1. Backups: `pre-homekit-filter` (f7101a6e), `pre-homekit-include-list` (a4252378).
2. HASS Bridge:21064 moved to include mode with an explicit entity list (Option A): 2 climate, 1 lock, 14 physical lights, 6 switches (kitchen, noor_s_bedtime, outdoor_driveway, outdoor_porch, study floor lamp, guest nightstand).
3. Not exposed any more: 5 light groups, `switch.outdoor_lights` group, sprinklers, appliances, front-door chime/motion, adhan_pause, skip_evening_lights_tonight.
4. Disabled in the entity registry (user): dishwasher Sabbath, oven control lock, oven 12-hour shutoff, fridge express mode, washer power, dryer power. Oven Sabbath was already disabled by the owner at 17:32. All Sabbath modes are off.

## Rollback
Restore a backup above, or re-enable the entities and reopen the HomeKit options. Re-enable with `ha_set_entity(enabled=true)`.

## Open
- Apple Home rooms cannot be set from HA. Owner to remove stale tiles (Lights, Kitchen, Outdoor Lights, groups, appliance and sprinkler tiles) and check rooms.
- `switch.noor_s_bedtime` has no HA area.
- Driveway: no HA record of an on command at 22:02 (no context); porch had been on since 17:04.
