# 2026-12-19 Skip Maghrib adhan and evening lights today (Pi 5 Terminal)

1. Owner request: skip Maghrib adhan and evening lights for 12-19 only; back to normal at 23:59 CST; all other adhans stay on.
2. Checked 16:51 CST: Maghrib 17:33, Isha 18:45. Pause timer idle, skip switch off, `adhan_enabled` on.
3. Maghrib: `script.adhan_pause` with hours 1. `timer.adhan_pause` finishes 17:51:43 CST, after Maghrib and before Isha. It ends by itself.
4. Evening lights: `input_boolean.skip_evening_lights` ON. The existing `skip_evening_lights_reset` automation clears it at 03:00 CST on 12-20, not at 23:59. Nothing reads the switch between 23:59 and 03:00, and sunset on 12-20 is after 03:00, so the lights run normally. Owner may want a 23:59 clear: that needs a new automation (Tier 3).
5. No config files changed; runtime state only, same method as 2026-12-18. No backup needed.

Resume: after 17:33 check the `automation.adhan_maghrib` trace (failed at the timer condition) and that `automation.evening_all_lights_on_at_sunset` sent the skipped notice. Confirm Isha plays at about 18:45.
