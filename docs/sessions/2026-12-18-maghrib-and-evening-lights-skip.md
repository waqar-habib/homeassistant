# 2026-12-18 Skip Maghrib adhan and evening lights tonight (Pi 5 Terminal)

1. Owner request: disable Maghrib adhan and evening lights for 12-18 only; all other adhans stay on; evening lights back on after midnight.
2. Checked 16:56 CST: Maghrib 17:33, sunset 17:32:48, Isha 18:44. Pause timer idle, skip switch off, `adhan_enabled` on.
3. Maghrib: `script.adhan_pause` with 1 h. `timer.adhan_pause` ends 17:56:40 CST, after Maghrib and well before Isha (18:44), so only Maghrib is skipped. It ends by itself; no re-enable step.
4. Evening lights: `input_boolean.skip_evening_lights` ON. The existing automation `skip_evening_lights_reset` turns it off at 03:00 CST on 12-19, so the lights run normally from 12-19 sunset. Porch and driveway are handled by the outdoor package and are not affected.
5. No config files changed; runtime state only. No backup needed.

Resume: verify after 17:33 that the trace of `automation.adhan_maghrib` shows `failed_conditions` at the timer condition, that `automation.evening_all_lights_on_at_sunset` sent the "skipped" notice, and that the skip switch is off after 03:00.
