# Session 2026-12-04 (late): garage, away climate, adaptive climate idea, backups (Pi 5, read only)

Owner asked for checks on 5 items. No config changed. Issues I104 to I107 logged.

## Findings
1. **Garage notice from Sasural (I104).** `device_tracker.kiosk` (counter tablet, 100 m GPS) is attached to `person.waqar_habib` since about 2026-11-28. Each tablet report sets Waqar to Home while he is away (2026-11-29: 9 flips Sasural ↔ Home; 2026-12-02: 5 flips). Each flip ran the garage arrival rule and the 100 m accuracy made the "not precise enough" notice. This also explains most of I90 (804 unlocks on Sasural flips), I91 (100 m runs) and I92 (flapping). The tablet went quiet on 2026-12-04 00:44 to 20:45 and is reporting again (every 8 to 16 min).
2. **Silent miss (I105).** 2026-12-02 19:20 CST: real arrival (iPhone 2.4 m), but not armed: the 19:06 tablet flip used the armed flag and he was outside only 9.6 min after it. Failed conditions stop silently. All runs since live (2026-12-03 19:13 Maham; 2026-12-04 15:08 and 20:27 Waqar) opened the door. Trace history only goes back to 2026-12-02 15:36.
3. **Away climate (I106).** Built to act when either person is away (2026-11-25). Example: 2026-12-04 12:54 Maham left, Waqar home, thermostats set to 68 to 78. Separately, Maham's iPhone has not reported since 12:59 CST and still reads not_home.
4. **Adaptive climate.** Feasible with `weather.forecast_home` (Met.no daily high/low works). Idea sent to the owner; nothing built.
5. **Backups (I107).** 63 backups: 56 manual = 21.6 GB (46 older than 3 days = 16.7 GB), 7 automatic = 7.0 GB. 60 on `networkpiBackups`, 14 local. HA retention trims automatic only.

## Resume point
Owner answers: (a) OK to remove the tablet from Waqar's person, and switch 804 live OFF (Tier 3); (b) away climate rule (both away only?) and notice wording; (c) adaptive climate setpoints; (d) GREEN LIGHT for the backup clean-up policy. Then build on branches with tests (rule 10).
