Target: pi5 (Claude Terminal, the session that edits /config)
Date: 2026-12-16
Tier: 3 (HACS install and one HA restart; the owner types Meross credentials into the HA UI himself)
GREEN LIGHT: NOT YET GIVEN. The owner chose option A (meross_lan, one-time key fetch with his PRIMARY Meross account; no second account) on 2026-12-16. That is a design choice, not a GREEN LIGHT. Stop before step 3 and ask for "GREEN LIGHT" for the restart.

```
cd /config && git pull. Read HANDOFF.md and docs/sessions/2026-12-16-meross-kiosk-plug.md (if present).

Goal: bring the kiosk charger plug (Meross MSS110, plain Wi-Fi, hw 8.0.0, fw 6.2.5, reserved IP 192.168.1.168) into HA over the LAN with meross_lan (HACS, github.com/krahabb/meross_lan). No charging rule yet.

Owner has done or will do before this runs (confirm with him, do not assume):
a) nothing to prepare in the Meross app: the key is fetched once with his primary account (worst case the phone app asks him to sign in again);
b) DHCP reservation 192.168.1.168 (done).
Never ask the owner to paste his Meross email, password or device key into chat, a file or git. He types them into the HA setup screen only. Never read secrets.yaml.

Steps
1. Read only: confirm HACS is installed and working, custom_components/meross_lan is absent, ha core check is clean, ping 192.168.1.168 answers. Report.
2. ha backups new --name "pre-meross-lan".
3. STOP. Explain impact and rollback below, wait for "GREEN LIGHT" (one HA restart).
4. After GREEN LIGHT: install meross_lan from HACS (UI or ha-mcp, whichever works; pin the latest stable release, record the version). ha core check, then restart. Confirm Core is back and no new repairs (ha resolution info).
5. Owner adds the integration in Settings, Devices and services, Add integration, Meross LAN: sign in with his PRIMARY account (region US) to fetch the key once, then configure the plug for LAN (HTTP) at 192.168.1.168. Prefer the setting that does NOT fall back to cloud MQTT; if the UI offers it, set the device to HTTP only. Claude verifies after: switch entity exists, state is readable, on/off works once (the plug is the kiosk charger; confirm with the owner first, a short off/on is fine).
6. Entity hygiene (Tier 2): propose a clear ID (suggest switch.kiosk_charger). Entity IDs come from ha-mcp, never guess. Keep it OUT of the HomeKit bridge (the bridge uses an explicit entity list since I137, confirm it is not listed) and OUT of Assist exposure, so Siri or room commands cannot cut the tablet's power. Area: Kitchen or System per docs/entities.md convention. Add it to docs/entities.md.
7. Read only: find the tablet's battery entity (search `battery` under the kiosk device and under person/device_tracker 820kiosk). Report what exists. If there is none, do NOT enable location tracking in the Companion app (I104: tablet tracker must never attach to Waqar's person). Report; the owner decides how to get battery reporting.
8. Tests (rule 10): add tests/ha/suites/kiosk_charger.yaml (read-only: entity exists and is available, not in bridge list, not exposed to Assist, integration loaded, reserved IP answers). python3 tests/ha/run.py kiosk_charger --notify --build "kiosk charger plug via meross_lan". Commit the report. Failures go to docs/issues.md.
9. Docs (Tier 1): docs/sessions/2026-12-16-meross-kiosk-plug.md, HANDOFF.md, a decisions entry (Meross LAN chosen over HomeKit, cloud-free local suite and cloud integration rejected, reasons), milestones/issues as changed, push main.

Rollback: remove the Meross LAN integration (Settings, Devices and services), uninstall meross_lan in HACS, restart; or restore backup pre-meross-lan. The plug keeps working in the Meross app either way.
Out of scope: the charging rule (needs the battery entity and its own design, 30% on, 80% off, failure notice through script.notify_household, daily self-test), kiosk sleep and wake, I100 cleanup.
```
