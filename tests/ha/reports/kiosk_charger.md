# Test report: Kiosk charger plug (`kiosk_charger`)

Run 2026-12-16 10:13 CST. 7 of 7 passed. Build: kiosk charger plug via meross_lan.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Plug entity exists and is available (on or off) | pass | state=on |
| 2 | Plug is in the System area | pass | system |
| 3 | Meross LAN integration is loaded | pass | 1 |
| 4 | Tablet battery level is readable | pass | state=100 |
| 5 | Tablet battery state is readable | pass | state=charging |
| 6 | Reserved IP 192.168.1.168 answers | pass | up |
| 7 | Plug is not in the HomeKit bridge YAML or packages | pass | 0 |
