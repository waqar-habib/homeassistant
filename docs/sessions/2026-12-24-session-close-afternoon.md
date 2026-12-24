# 2026-12-24 afternoon session close (Pi 5 Terminal)

Owner said "I'm leaving" at about 13:10 CST. Read-only checks and docs only. No device, config, reload or restart.

## Checked (13:11 CST)

1. 12-23 Isha skip: **verified.** `automation.adhan_isha` ran 18:47 and stopped at the pause-timer condition (`failed_conditions`). `timer.adhan_pause` is idle now, `input_boolean.adhan_enabled` on.
2. Both front door locks locked. Both people home. Thermostats heat_cool, reading 72.
3. Garage door open since 13:08:25 (3 minutes at the check).
4. Lamps on: Living Room (console, side table), Master Bedroom (dresser, both bedside), Game Room lamp.
5. Tablet 72%, discharging, charger plug off (normal between 30% and 80%).

## Not done

The I153 charging trace, the v2.0 soak check and the UI v2 review were not looked at.

## Resume point

1. v2.0 soak check (logs, notices, suites), due 12-24 or 12-25, then tag `v2.4.0`.
2. Review UI v2 (`ui/liquid-glass-v2`, `docs/ux-handoff/`), then decide on the preview deploy (Tier 2).
3. Open: I153, I154, I155, I156, I157.
4. Date limit: download `v2-baseline` (`1c8635ea`) before 12-25 if it is wanted.

## After the close (13:12 CST)

Owner asked to run the "I'm Leaving" scene. `scene.i_m_leaving` turned on; `automation.scenes_i_m_leaving_and_i_m_home_follow_daylight` ran at 13:12:15 (daylight plan). All household lamps are off; only the kiosk screen is on. Garage door still open, both locks locked. No config change.
