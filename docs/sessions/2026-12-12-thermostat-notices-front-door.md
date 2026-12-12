# 2026-12-12 Thermostat notices 22:43 to 23:30 (12-11) and front door state (read only)

No config, entity or device changed. Issues I132 and I133 added.

## Thermostat notices (I132)
1. 22:41:00 `sensor.climate_household` away to home. Cause: Maham's phone entity last updated over 2 h earlier; template treats stale as unsure and unsure as home.
2. 22:41:00 restore-after-away ran for both thermostats; notices 22:43:00 "Welcome home. Downstairs 70 to 76", "Upstairs 70 to 78" (two of the three).
3. 23:20:06 both phones reported, household away. 23:30:06 away rule applied after its 10 min wait, notice three: "Waqar & Maham are away. 68 to 78".
4. Validation check 23:33 PASS. 23:35 coming_home, restore notices 23:37; 23:42:27 home, garage opened, matching the owner's account.
Not a fault in the rule logic; a stale-phone edge case. Fix options are in I132 (Tier 3).

## Front door (I133)
HA state was correct and shows a 1 h gap between unlock (10:30) and lock (11:34). Cause unproven.

## Resume point
Owner: say the time you locked the door and saw "unlocked", and pick the I132 fix (or none).
