# Test report: Arrival 804 notices are per person and never unlock in tests (`arrival_804_notices`)

Run 2026-12-06 07:18 CST. 7 of 7 passed. Build: I90 804 notices per-person guard.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | dry run is still ON (live switch off) | pass | state=off |
| 2 | Waqar last-run helper exists | pass | state=2000-01-01 00:00:00 |
| 3 | Maham last-run helper exists | pass | state=2000-01-01 00:00:00 |
| 4 | unlock automation is on | pass | state=on |
| 5 | arm automation is on | pass | state=on |
| 6 | unlock automation queues (second arrival is not dropped) | pass | queued |
| 7 | the 804 door is locked (nothing was unlocked) | pass | state=locked |
