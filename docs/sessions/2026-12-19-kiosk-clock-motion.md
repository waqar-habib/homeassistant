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
