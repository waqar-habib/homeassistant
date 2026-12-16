# Test report: Kiosk charging rule (`kiosk_charging`)

Run 2026-12-16 15:34 CST. 12 of 12 passed. Build: kiosk charging rule (30% on, 80% off).

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Rule switch exists | pass | state=on |
| 2 | Charging automation exists | pass | state=on |
| 3 | Watch automation is on | pass | state=on |
| 4 | Daily self-test is on | pass | state=on |
| 5 | Failure notice script exists | pass | registered |
| 6 | Battery reading is a number | pass | True |
| 7 | Plug is available | pass | state=off |
| 8 | Decision at 30% is ON | pass | on |
| 9 | Decision at 31% is none | pass | none |
| 10 | Decision at 79% is none | pass | none |
| 11 | Decision at 80% is OFF | pass | off |
| 12 | Battery state matches plug (plug off while charging is the only mismatch to look at) | pass | True |
