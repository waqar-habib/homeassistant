# 2026-12-17 Kiosk Satellite setup walkthrough, paused at step 1 (Pi 5 Terminal)

Prompt: `docs/prompts/pi5/2026-12-17-kiosk-satellite-setup.md`. Plan: `docs/kiosk-satellite-setup-plan.md`. No HA or tablet config changed by Claude. No tier 2 or 3 action taken.

## Live check (Tier 0, 2026-12-17 ~23:00 CST)
1. Entities present: `binary_sensor.kiosk_interactive`, `binary_sensor.kiosk_is_charging`, `select.kiosk_led_mode`, `button.kiosk_restart`, `button.kiosk_update`, `sensor.kiosk_screen_brightness` (5), `sensor.kiosk_light_sensor` (unknown), battery sensors, `sensor.kiosk_signal_strength`, `sensor.kiosk_detected_activity`, `notify.kiosk`, `device_tracker.kiosk`. None has an area. Missing: screen light, motion, proximity, update entity. ESPHome device name not confirmed (device lookup output too large).
2. Charging rule: 30% ON path fired 12-17 16:13:14 (plug off to on, battery 30). 80% OFF path not yet seen: battery went 78% (12-16 23:01) to 30% with the plug off. Battery 25% at 22:24. Owner had manually unplugged the tablet from the Meross plug during the day and later used another charger during setup. Rule is not at fault. Claude first misread this as a plug fault; corrected.
3. Exposure (I100): no kiosk entity exposed to Assist (45 exposed, all lights, climate, prayer, etc.). HomeKit bridge list not readable via ha-mcp: unverified.
4. No `update.kiosk*` entity. App version unknown (needs the tablet).

## Battery drain finding
Night idle about 0.7%/h; daytime 12-17 about 3.7%/h (07:42 to 12:18) and 6%/h (12:18 to 16:13), probably screen on at brightness 72 during setup. At daytime rates the 30 to 80% rule would cycle every 8 to 13 h. Health `good`, cycle count 4. Fix is in walkthrough steps 5 to 7 (brightness, dim clock, camera). Recheck drain after those.

## Owner decisions (all four, 2026-12-17)
1. Token: existing non-admin user `820kiosk` (admin on during setup, off after).
2. Night motion wake shows the dim clock, not the bright dashboard.
3. Analytics: all three switches off.
4. Automatic motion snapshots: off.

## Walkthrough step 1 so far
1. Owner's first screenshot was Android's system-wide Permission manager (not the app's); no use.
2. Kiosk Satellite Service page (owner screenshots): service running 2d 3h; Wi-Fi lock held; CPU wake lock released while screen on; notification shown; Unrestricted battery, Display over other apps, Notifications, Microphone all checked; "Keep the CPU awake while screen is off" ON (keep: tablet is on a charger).
3. **Finding:** foreground service types are `specialUse, microphone`. The microphone type means background listening (wake word) is likely running, against D98 (voice off) and a battery cost. Owner to check Settings > Voice Satellite.

## Resume point (exact)
Step 1 still needs from the owner:
1. Voice Satellite page: are Background listening, wake word, Voice satellite on? Recommend all off (confirms step 8 early).
2. In-app Settings > Device > Permissions Manager: status of Camera, Modify system settings (recommend both granted), Device admin, System UI guard (recommend skip both).
3. HyperOS: Autostart on, battery saver No restrictions, app locked in Recents.
4. App version (Settings > About).
Then step 2 (Remote Administration password and LAN only, Updates schedule, Analytics all off), step 3 (HA user `820kiosk`, token typed by owner on the tablet), step 4 (ESPHome node name, Expose entities, excluded entities for I100), steps 5 to 10 per the plan. Kiosk Mode and Home Launcher last. Keep Administrator ON and Local access only OFF until the end, then reverse.
Reminder: move the tablet back onto the Meross plug when setup is done, or the 30 to 80% rule cannot control charging. Optional later improvement: extend `kiosk_charging_watch` to alert when the plug is on but the tablet reports discharging (not requested, no change made).
