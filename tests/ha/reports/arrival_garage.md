# Test report: Arrival garage (`arrival_garage`)

Run 2026-12-22 10:50 CST. 27 of 28 passed.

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
| 9 | Waqar tracked by his iPhone only (I104) | **FAIL** | state=home; device_trackers=['device_tracker.waqars_iphone', 'device_tracker.waqars_iphone_apple_watch'] did not match |
| 10 | garage notice script available | pass | registered |
| 11 | indoor light group exists (dark-house check reads it) | pass | state=off |
| 12 | kitchen ceiling light exists | pass | state=off |
| 13 | sun entity exists (night check) | pass | state=above_horizon |
| 14 | open rule has the dark-house step | pass | arrival_garage_open |
| 15 | all good opens | pass | [open] |
| 16 | 599 s after an open is blocked | pass | [blocked:it already opened in the last 10 minutes] |
| 17 | 600 s after an open opens | pass | [open] |
| 18 | entry 180 s old still opens | pass | [open] |
| 19 | entry 181 s old is late | pass | [silent:late] |
| 20 | door closed again before the second arrival ran (660 s) is late | pass | [silent:late] |
| 21 | door open is already_open | pass | [already_open] |
| 22 | door opening is already_open | pass | [already_open] |
| 23 | walking is silent | pass | [silent:not driving] |
| 24 | accuracy 50 is blocked | pass | [blocked:the phone location is not precise enough] |
| 25 | previous fix 31 min is blocked | pass | [blocked:the phone had not sent a location for 31 minutes before this] |
| 26 | fault on is blocked | pass | [blocked:the opener reports a fault] |
| 27 | vacation on is blocked | pass | [blocked:vacation mode is on in the opener] |
| 28 | door unavailable is blocked | pass | [blocked:the garage door is not reachable right now] |
