# Test report: Front door unlocked notice (`front_door_watch`)

Run 2026-12-22 13:43 CST. 9 of 9 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | unlocked 10 min at 23:00, 2 home: notice | pass | [yes] |
| 2 | unlocked 9 min: no notice | pass | [] |
| 3 | unlocked 10 min at 14:00, 1 home: no notice | pass | [] |
| 4 | unlocked 10 min at 14:00, nobody home: notice | pass | [yes] |
| 5 | locked: no notice | pass | [] |
| 6 | unavailable: no notice | pass | [] |
| 7 | 05:59 is night | pass | [yes] |
| 8 | 06:00 is day | pass | [] |
| 9 | front door lock is reachable | pass | state=locked |
