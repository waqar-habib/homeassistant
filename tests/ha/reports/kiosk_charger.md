# Test report: Kiosk charger plug (`kiosk_charger`)

Run 2026-12-22 09:59 CST. 6 of 7 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Plug entity exists and is available (on or off) | pass | state=off |
| 2 | Plug is in the System area | pass | system |
| 3 | Meross LAN integration is loaded | pass | 1 |
| 4 | Tablet battery level is readable | pass | state=72 |
| 5 | Tablet battery state is readable | pass | state=discharging |
| 6 | Reserved IP 192.168.1.168 answers | pass | up |
| 7 | Plug is not in the HomeKit bridge YAML or packages | **FAIL** | 1 |
