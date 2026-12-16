# 2026-12-13 to 15 Adhan and evening lights skips (Pi 5 Claude Remote)

1. 12-13 (owner request): Maghrib and Isha adhan turned off for the night; evening lights skipped with `input_boolean.skip_evening_lights` (self-clears 03:00). Re-enabled by two one-shot reminders at 00:03 and 00:04 on 12-14; both fired, states verified on, notices sent.
2. Answered how arrival garage lights work: only `light.kitchen_ceiling`, only after dark with `light.indoor_lights` off (packages/arrival_garage.yaml, I129).
3. 12-15 (I137): Maghrib and sunset lights did nothing. Cause: at 17:09:44 CST HomeKit switched on Pause Prayer and Skip Evening Lights together. Fixed with owner approval: pause timer cancelled, skip off, both switches removed from the HASS Bridge entity list (via the options flow, 33 entities kept). Entities before and after differ only by those two.
4. Not done: no backup or test suite for the bridge change; the Apple Home scene or automation that set the switches was not identified or removed (owner to check the Home app and delete leftover tiles).

Resume: owner confirms Isha played 12-15 at about 18:43 and checks Apple Home for the old scene and tiles. Then the 2026-12-12 backlog.
