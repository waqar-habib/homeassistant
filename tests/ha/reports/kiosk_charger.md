# Test report: Kiosk charger plug (`kiosk_charger`)

Run 2026-12-23 18:18 CST. 7 of 7 passed. Build: suite fixes: kiosk_charger case 7, entity_map_p3 owner-disconnected lamp and kiosk screen, voice_v0 approved list.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Plug entity exists and is available (on or off) | pass | state=off |
| 2 | Plug is in the System area | pass | system |
| 3 | Meross LAN integration is loaded | pass | 1 |
| 4 | Tablet battery level is readable | pass | state=33 |
| 5 | Tablet battery state is readable | pass | state=discharging |
| 6 | Reserved IP 192.168.1.168 answers | pass | up |
| 7 | Plug is not named in any config file except its own charging rule | pass | 0 |
