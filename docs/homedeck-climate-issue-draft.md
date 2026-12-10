# HomeDeck climate issue: draft for owner review (2026-12-10)

Status: **POSTED 2026-12-10 by the owner: https://github.com/rodrigo-wa/homedeck/issues/16.** Target: https://github.com/rodrigo-wa/homedeck/issues/new (no issue template exists there). Contains no personal data. Post only after the owner's OK.

## Title
Climate tile cannot edit a heat/cool range (target_temp_low / target_temp_high)

## Body

**Summary**
When a thermostat is in `heat_cool` mode, HomeDeck's climate tile has no way to change the temperature range. It offers a single setpoint only, so the range can only be changed outside HomeDeck.

**Environment**
- HomeDeck 0.19.3 (Pro)
- Home Assistant Core 2026.12, Home Assistant OS
- Two Nest thermostats through the Matter integration, unit °F

**Entity state when it happens** (`Developer tools, States`)
```
state: heat_cool
hvac_modes: [off, heat, cool, heat_cool]
temperature: null
target_temp_low: 71
target_temp_high: 76
min_temp: 50
max_temp: 90
supported_features: 387   # includes TARGET_TEMPERATURE_RANGE
```

**Steps**
1. Set the thermostat to `heat_cool` (Auto).
2. Open the thermostat tile or room in HomeDeck.
3. Try to change the low or high target.

**Actual**
There is a single target control, which has nothing to act on because `temperature` is `null`. The low and high values cannot be changed.

**Expected**
In `heat_cool`, show two controls (two handles on one slider, or two − / + steppers) for low and high. Send them with one call:
```
climate.set_temperature
  entity_id: climate.example
  target_temp_low: 70
  target_temp_high: 76
```
Keep a minimum gap between low and high (many devices need 2 to 3 degrees). For modes `heat` and `cool`, keep today's single setpoint. This is how Apple Home and the stock Home Assistant thermostat card behave.

**Impact**
Thermostats that live in Auto cannot be adjusted from HomeDeck at all, even though everything else about the tile works.

**Workaround in use**
A separate dashboard with Home Assistant's own thermostat card.

Thank you, HomeDeck is otherwise a great fit for an Apple Home style dashboard.
