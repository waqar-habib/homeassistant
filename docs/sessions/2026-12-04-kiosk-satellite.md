# 2026-12-04 Kiosk Satellite review for the Redmi Pad 2 (Pi 5, read only)

## Done
1. Owner will install Kiosk Satellite (jxlarrea/kiosk-satellite, v2026.12.2+383, repo HEAD 91aa27f) on the Redmi Pad 2 today. It replaces Fully Kiosk from D93 (recorded as D97).
2. Read the README and the docs that matter (kiosk, ESPHome, voice satellite, camera, permissions, home launcher, optimizations, remote API, analytics, updates, custom pages), plus the changelog entries for Xiaomi and Android 16.
3. Brief and install checklist published (private artifact): https://claude.ai/artifact/2KZdgyMdLSZUgdUpoDFars. Copy in `docs/design/kiosk-satellite-v0.1.html`.

## Key findings
1. **Voice blocked (I99):** the only Assist pipeline ("Home Assistant", preferred) has no STT and no TTS. Kiosk Satellite voice needs both. Options: Speech-to-Phrase + Piper (local, recommended), Whisper + Piper, HA Cloud.
2. **Voice risk:** Kiosk Satellite voice goes through Assist, which exposes 72 entities (I95). Clean up Assist exposure before voice goes on.
3. **Entity map impact (I100):** the ESPHome device exposes the screen and LED as `light` entities. With the HomeKit Bridge on all lights (I94), they would reach Apple Home and room or "all lights" commands. Plan: device in the System area, only `binary_sensor.<node>_motion` in the room; exclude unused entities in the app.
4. Redmi Pad 2 on Android 16: brightness range bug fixed for this exact model. HyperOS asks for a tap on every self-update. A true screen-off revokes the camera (Android 16) and can doze Wi-Fi (Android 14+): use the Black screensaver 23:00-05:00 instead (D93 said screen off). The ADB Wi-Fi fix needs a GREEN LIGHT.
5. Admin token needed for the alarms, calendar, intercom and music voice scripts and for conversation tool results. A wall (non-admin) token covers the dashboard and voice control. The wall user is still not created (I42).
6. Remote admin on :2324 (password, HTTP by default). Long-lived API tokens survive a password change. LAN only.
7. Analytics are anonymous and opt-out. Updates are checked on GitHub every 12 h and an HA Update entity appears.
8. GlassHome can be shown as a Custom Page (`http://192.168.1.36:3123`), with its own Shared-device sign-in (untested).

## Resume point
1. Owner installs per the checklist (voice off) and says "kiosk added".
2. Claude then: device to the System area, motion sensor to the room, hide or exclude unused entities, keep it out of the bridge and Assist, verify screen light and motion, read overnight history.
3. Owner answers: room, token, speech engine, Assist clean-up now (Tier 2), Companion app, kiosk page.
