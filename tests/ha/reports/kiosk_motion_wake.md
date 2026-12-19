# Test report: Kiosk sustained motion wake (`kiosk_motion_wake`)

Run 2026-12-19 15:45 CST. 9 of 9 passed. Build: Kiosk daytime wake on sustained motion (10 s), night wake immediate.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Master switch exists and is on | pass | state=on |
| 2 | Sustained motion sensor exists | pass | state=off |
| 3 | Raw tablet motion sensor exists | pass | state=off |
| 4 | Wake automation is on | pass | state=on |
| 5 | Gateway POST service exists | pass | registered |
| 6 | Failure notice script exists | pass | registered |
| 7 | Screensaver switch exists | pass | state=on |
| 8 | Status template: 200 is success | pass | 200 |
| 9 | Status template: no answer is 0 | pass | 0 |
