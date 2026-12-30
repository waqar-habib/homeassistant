# Test report: Kitchen tablet dashboard brightness (`kiosk_dashboard_brightness`)

Run 2026-12-30 09:51 CST. 5 of 5 passed. Build: Tablet brightness at night.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | the automation is on | pass | state=on |
| 2 | the tablet screen can be set | pass | state=on |
| 3 | the screensaver state can be read | pass | state=off |
| 4 | notice helper exists | pass | state=2026-12-30 00:00:00 |
| 5 | 15% from 23:00 to 09:00, 50% by day (the expression in the package, at the edges) | pass | 15 15 50 50 15 |
