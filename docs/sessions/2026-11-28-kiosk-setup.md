# 2026-11-28 Kiosk tablet setup, gap analysis (cloud session)

## Done
- Read HANDOFF, issues, decisions, plans. No HA change, no entity change.
- Identified the tablet: Xiaomi Redmi Pad 2, model 25040RP0AL. Xiaomi lists 11", 2560x1600, 16:10, up to 90 Hz, HyperOS 2, Helio G100-Ultra, 9000 mAh, RAM 4/6/8 GB. A retailer lists 25040RP0AL as Global ROM, Wi-Fi only, 8 GB / 256 GB; another source disagrees on the Wi-Fi/LTE split, so the owner confirms in Settings, About. Repo spec (10.1", 1920x1200, Android 16) was wrong: I84.
- Owner answers (D93): counter, landscape, front camera clear; idle behaviour as recommended; safety and access come from the owner's own dashboard; wall user settings as recommended; GREEN LIGHT to create the wall user and add Fully Kiosk only.
- This cloud session has no `ha` CLI, no ha-mcp and no `adb`, so it cannot do either approved action. Prompt written for the Pi 5: `docs/prompts/pi5/2026-11-28-kiosk-wall-user-fully-kiosk.md`.

## Claude on the tablet (owner request)
Recommendation, not built: do not run Claude Code on the tablet. Claude already runs on networkpi (Remote Control, visible in the Claude iOS app) and the Pi 5 (Claude Terminal + ha-mcp). Control the tablet from there: the Fully Kiosk integration (URL, screen, brightness, screensaver, restart, possibly screenshots) and, only with a separate GREEN LIGHT, Wi-Fi ADB from networkpi. Termux on HyperOS is unsupported, memory-heavy and gets killed in the background.

## Resume point
Owner: confirm tablet IP and DHCP reservation, install Fully Kiosk Plus, enable Remote Admin (local network only), HyperOS: battery "No restrictions", autostart on, lock in Recents. Then run the Pi 5 prompt. Then: battery automation (needs the plug's entity ID), idle schedule automation.

## Update (later 2026-11-28)
Owner is away from home: no DHCP reservation, no tablet IP, no plug entity yet. Prompt changed (`8339708`, branch only) so the wall user runs first and the Fully Kiosk step skips until the IP and Remote Admin are confirmed. The Pi 5 cannot install or configure Fully Kiosk. Resume: owner runs the prompt for the wall user; at home, tablet steps, IP, reservation, then step 3 and the battery and idle automations.
