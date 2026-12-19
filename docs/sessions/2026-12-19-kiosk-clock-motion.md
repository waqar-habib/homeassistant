# 2026-12-19 Kiosk day clock, sustained-motion wake, night wake (Pi 5 Terminal)

Owner feedback after the first night: the dim digital clock on black is unappealing; Maham wants a large bright clock by day that stays until tapped; motion must not clear it when someone walks past; at night the owner's walk-by must show the dashboard at once (nursery lights for Fajr). Decision D129.

## Done
1. Morning checks (read only): Dhuhr adhan ran 12:28 at 0.55 (config merged 12:33), Asr 15:15 is the first run at 0.39 (live config read back 0.39); kiosk Black start 23:41, clock start 05:00, daily self-test passed; brief ESPHome drops 06:21 to 06:27 and 08:43 were the owner's manual updates.
2. Tablet settings (PATCH through the D127 gateway, read-back diffs matched): `screensaver.clock_style` digital to flip, `flip_digit_color` 250,250,250 to 250,246,238, `flip_bg_color` 20,20,20 to 38,40,52, `flip_backdrop_color` 0,0,0 to 244,238,228, `timeout_seconds` 300 to 120, `motion.sensor_off_delay` 5 to 2, schedule to `[{"at":"05:00","mode":"clock","brightness":0.8,"motion":false},{"at":"23:00","mode":"black","motion":true}]`.
3. Mistake and fix: `clock_scale` was set to 250 (owner photo: one digit filled the screen). Reset to 100, the app default. Not yet re-checked by photo.
4. Built `packages/kiosk_motion_wake.yaml` (branch `feat/kiosk-motion-wake`, merge `4e84c78`): `binary_sensor.kiosk_sustained_motion` (delay_on 10 s), automation `kiosk_daytime_wake_on_sustained_motion` (05:00 to 23:00, screensaver active, master switch `input_boolean.kiosk_sustained_wake`), posts `commands/stopScreensaver`, urgent notice through `script.kiosk_admin_alert` on failure. Backup `pre-kiosk-motion-wake`, `ha core check` clean, reload only (no restart), suite `kiosk_motion_wake` 9/9 with notice.
5. Screenshot command (`commands/screenshot`) works (200, base64 JPEG) but small images come back inline through ha-mcp and cannot be decoded. CLAUDE.md rule 12 added.

## Not verified
Real walk-by behaviour: a pass-by by day should leave the clock up; 10 s standing in front should show the dashboard; any night motion should show the dashboard at once. Flip clock look at scale 100 (owner photo needed).

## Open
1. Night LOOK: Black is unappealing. Options offered: weather mood very dim (recommended), celestial (no clock), keep Black. Owner to choose.
2. Screenshot viewing: a helper that saves the JPEG to a file needs the admin token from `secrets.yaml` (rule 4), so it needs the owner's OK. Alternative: owner photos.
3. Battery drain at 80% brightness not measured yet (before: about 7% per hour at brightness 0.5, voice on).
4. Asr 15:15 adhan: check the trace and restore notice (first run at 0.39).

## Resume point
Owner reports: flip clock look at scale 100, walk-by and standing tests, night look choice. Then tune scale, colors, the 10 s value, and measure drain.

## Rollback
Delete `packages/kiosk_motion_wake.yaml` and its suite, reload input_boolean, template, automation. PATCH the old values listed in D129.

## Update 2026-12-19 ~15:55 CST
1. Owner: night look = weather mood with recommended settings; Asr adhan at 0.39 sounded right (closed); walk-by tests wait until the tablet is back in the kitchen. Tablet PATCH (accepted, no rejections): `screensaver.weather_entity` to `weather.forecast_home`; night schedule entry to `{"at":"23:00","mode":"weather_mood","brightness":0.05,"motion":true}` (was black). Rollback: set the night entry mode back to `black`.
2. **Living Room lights came on at 15:21:03 (no automation).** Logbook: `homeassistant.toggle` on `light.living_room_lights` (cascading to the downstairs and indoor groups) by user `bd4e1118...`, which is `person.820_purmela`, the kiosk tablet's HA user. `sensor.820kiosk_last_interaction` read 15:21:02, one second earlier, so a touch on the tablet dashboard tile caused it. The tablet's entities had gone unavailable at 15:20:37 (owner was moving it). Owner turned them off at 15:43 from another device. Not caused by the clock or motion changes (motion wake only calls stopScreensaver). Likely a touch while handling the tablet; owner to confirm.
3. Night look not yet seen on the tablet (rule 12); owner to check after tonight's 23:00.

## Update 2026-12-19 ~16:00 CST: screenshot helper built
1. Owner confirmed the 15:21 lights event was an accidental touch (closed). Night look check (weather mood) stays open, revisit 2026-12-20 morning. Owner's "affirmative" was for the battery drain measurement; the screenshot helper was then confirmed separately.
2. `tools/kiosk_screenshot.sh` (branch `feat/kiosk-screenshot-helper`): reads `kiosk_admin_bearer` from `secrets.yaml` inside the script, hands it to curl on stdin, POSTs `commands/screenshot`, decodes the base64 JPEG to a file, prints only path and size. Exit codes 1 no token, 2 tablet error, 3 no image. Tested live: 200, 30 KB JPEG, viewed with Read. CLAUDE.md rule 12 now points at it.
3. Seen on the tablet: flip clock at scale 100 fills the width (two cards, one digit and two digits); at 250 it was one digit. Set `screensaver.clock_scale` to 80 (cards well proportioned, large). The flip style shows no AM/PM or date in the screenshot (those settings appear to apply to the digital style only): owner to say if a date matters.
4. Settings changes such as clock scale only show after the screensaver restarts (stop then start via the gateway).

## Resume point (tomorrow AM)
Owner reports the night look (weather mood at 5%) and the walk-by tests once the tablet is back in the kitchen. Claude then: screenshot the night view (`startScreensaver` after 23:00 or read the live screen), measure battery drain at 80% brightness against the 30 to 80% plug rule, tune.
