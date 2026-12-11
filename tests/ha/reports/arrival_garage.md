# Test report: Arrival garage (`arrival_garage`)

Run 2026-12-10 23:12 CST. 14 of 14 passed. Build: dark-house kitchen light.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | real drive (previous fix 1 min old) passes | pass | [] |
| 2 | previous fix 30 min old still passes | pass | [] |
| 3 | previous fix 31 min old is blocked | pass | the phone had not sent a location for 31 minutes before this |
| 4 | Maham's 00:36 case (about 12 hours silent) is blocked (I108) | pass | the phone had not sent a location for 12 hours before this |
| 5 | no previous state is blocked | pass | the phone had not sent a location for 1667 hours before this |
| 6 | open-on-arrival rule is on | pass | state=on |
| 7 | arming rule is on | pass | state=on |
| 8 | garage door reachable | pass | state=closed |
| 9 | Waqar tracked by his iPhone only (I104) | pass | state=home |
| 10 | garage notice script available | pass | registered |
| 11 | indoor light group exists (dark-house check reads it) | pass | state=on |
| 12 | kitchen ceiling light exists | pass | state=off |
| 13 | sun entity exists (night check) | pass | state=below_horizon |
| 14 | open rule has the dark-house step | pass | arrival_garage_open |
