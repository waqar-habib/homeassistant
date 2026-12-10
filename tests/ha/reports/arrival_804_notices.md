# Test report: Arrival 804 notices are per person and never unlock in tests (`arrival_804_notices`)

Run 2026-12-09 23:20 CST. 17 of 17 passed. Build: 804 arrival rebuilt like the garage rule: 100 m zone, driving check, stale-phone guard, unlocked-door watchdog.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | live switch exists (on = live, owner GREEN LIGHT 2026-12-06) | pass | state=on |
| 2 | Waqar last-run helper exists | pass | state=2000-01-01 00:00:00 |
| 3 | Maham last-run helper exists | pass | state=2000-01-01 00:00:00 |
| 4 | unlock automation is on | pass | state=on |
| 5 | arm automation is on | pass | state=on |
| 6 | unlock automation queues (second arrival is not dropped) | pass | queued |
| 7 | the 804 door is locked (nothing was unlocked) | pass | state=locked |
| 8 | zone Arrival 804 is 100 m | pass | 100 |
| 9 | zone Arrival 804 is passive (person states do not change) | pass | True |
| 10 | zone Arrival 804 sits on the pin (within 5 m of the owner's coordinates) | pass | True |
| 11 | watchdog automation is on | pass | state=on |
| 12 | watchdog stamp helper exists | pass | state=2000-01-01 00:00:00 |
| 13 | Waqar's activity sensor exists | pass | state=Unknown |
| 14 | Maham's activity sensor exists | pass | state=Automotive |
| 15 | stale guard: 31 minute old fix blocked | pass | the phone had not sent a location for 31 minutes before this |
| 16 | stale guard: 1 minute old fix passes | pass | [] |
| 17 | both persons have a distance to the zone | pass | True |
