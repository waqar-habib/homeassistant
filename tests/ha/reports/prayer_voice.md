# Test report: Prayer answers (`prayer_voice`)

Run 2026-12-04 10:00 CST. 27 of 27 passed. Build: Prayer answers (ask HA how long until Dhuhr, Maghrib and so on).

| # | Case | Result | Got |
|---|---|---|---|
| 1 | next prayer | pass | The next prayer is Dhuhr, in 2 hours and 20 minutes, at 12:21 PM. |
| 2 | time left for Dhuhr | pass | Dhuhr is in 2 hours and 20 minutes, at 12:21 PM. |
| 3 | Zuhr spelling | pass | Dhuhr is in 2 hours and 20 minutes, at 12:21 PM. |
| 4 | is it time for Maghrib | pass | Maghrib is in 7 hours and 29 minutes, at 5:30 PM. |
| 5 | Magrib spelling | pass | Maghrib is in 7 hours and 29 minutes, at 5:30 PM. |
| 6 | when is Asr | pass | Asr is in 5 hours and 10 minutes, at 3:11 PM. |
| 7 | Asar spelling | pass | Asr is in 5 hours and 10 minutes, at 3:11 PM. |
| 8 | when is Isha | pass | Isha is in 8 hours and 39 minutes, at 6:40 PM. |
| 9 | Esha spelling | pass | Isha is in 8 hours and 39 minutes, at 6:40 PM. |
| 10 | when is Fajr | pass | Fajr was at 6:02 AM today. The next one is tomorrow at about 6:02 AM. |
| 11 | has Dhuhr started | pass | Dhuhr is in 2 hours and 20 minutes, at 12:21 PM. |
| 12 | built-in time question still works | pass | 10:00 AM |
| 13 | 79 minutes before Dhuhr | pass | Dhuhr is in 1 hour and 19 minutes, at 12:21 PM. |
| 14 | exactly 1 hour before Asr | pass | Asr is in 1 hour, at 3:11 PM. |
| 15 | 30 seconds before Maghrib | pass | Maghrib is in less than a minute, at 5:30 PM. |
| 16 | 10 minutes into Dhuhr | pass | It's Dhuhr time now. It started 10 minutes ago at 12:21 PM, and Asr is at 3:11 PM. |
| 17 | Isha window ends at Islamic midnight | pass | It's Isha time now. It started 5 minutes ago at 6:40 PM, and Islamic midnight is at 12:21 AM. |
| 18 | Maghrib already passed today | pass | Maghrib was at 5:30 PM today. The next one is tomorrow at about 5:30 PM. |
| 19 | next prayer after sunrise is Dhuhr | pass | The next prayer is Dhuhr, in 4 hours and 38 minutes, at 12:21 PM. |
| 20 | next prayer during Asr names Maghrib | pass | It's Asr time now, until 5:30 PM. The next prayer is Maghrib, in 2 hours and 18 minutes, at 5:30 PM. |
| 21 | after Islamic midnight the next prayer is Fajr | pass | The next prayer is Fajr, in 5 hours and 31 minutes, at 6:02 AM. |
| 22 | missing prayer data gives a clear answer | pass | I can't read the prayer times right now. |
| 23 | Next prayer sensor | pass | state=Dhuhr |
| 24 | answer automation is on | pass | state=on |
| 25 | daily self-test is on | pass | state=on |
| 26 | notify script available | pass | registered |
| 27 | source: Dhuhr sensor | pass | state=2026-12-04T18:21:00+00:00 |
