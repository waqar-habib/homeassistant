# Session 2026-12-30, 09:05 to 09:55 CST, Pi 5: tablet bright at night (I183)

## Found

1. Kiosk Satellite saves the dashboard brightness when the screensaver starts and restores it on wake. There is no night level for the dashboard.
2. So a high or 0% level stays until something changes it. Android auto-brightness was off (owner). What first set a high level is not known.
3. The Android brightness value (`sensor.kiosk_screen_brightness`) does not follow the app's level.
4. The app's day screensaver entry starts at 09:00, not 05:00 as set on 12-19. The owner has not said whether that was on purpose.

## Built (D189)

`automation.kiosk_dashboard_brightness_by_time_of_day`: 15% from 23:00 to 09:00, else 50%; runs when the screensaver ends and at both times if the dashboard shows. Urgent notice if the tablet does not take the level, at most one per 6 hours. No daily self-test: it would need the tablet to be woken or changed.

## Checks

1. `ha core check` passed; static tests 40/40; suite `kiosk_dashboard_brightness` 5/5.
2. On the tablet: dashboard at 80% and at 1% before the screensaver, 50% within about 4 s after wake both times (the old level shows for about 2 s first). Screensaver stayed at 50%.
3. **Not tested:** the 15% night level and the 23:00 and 09:00 triggers on the tablet.
4. No new backup: one new package, removed by deleting it.

## Resume point

Owner: look at the dashboard after 23:00 and say whether 15% is right. Also open: I179 (token rotation, `docs/tunnel-token.md`), I168, I28, tablet review.

**Rollback:** delete `packages/kiosk_dashboard_brightness.yaml` and its suite, reload automations.
