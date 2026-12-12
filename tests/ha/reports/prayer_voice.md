# Test report: Prayer answers (`prayer_voice`)

Run 2026-12-12 05:44 CST. 32 of 32 passed. Build: Fajr volume 0.39.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | next prayer | pass | The next prayer is Fajr, in 23 minutes, at 6:08 AM. |
| 2 | time left for Dhuhr | pass | Dhuhr is in 6 hours and 40 minutes, at 12:25 PM. |
| 3 | Zuhr spelling | pass | Dhuhr is in 6 hours and 40 minutes, at 12:25 PM. |
| 4 | is it time for Maghrib | pass | Maghrib is in 11 hours and 46 minutes, at 5:31 PM. |
| 5 | Magrib spelling | pass | Maghrib is in 11 hours and 46 minutes, at 5:31 PM. |
| 6 | when is Asr | pass | Asr is in 9 hours and 27 minutes, at 3:12 PM. |
| 7 | Asar spelling | pass | Asr is in 9 hours and 27 minutes, at 3:12 PM. |
| 8 | when is Isha | pass | Isha is in 12 hours and 57 minutes, at 6:42 PM. |
| 9 | Esha spelling | pass | Isha is in 12 hours and 57 minutes, at 6:42 PM. |
| 10 | when is Fajr | pass | Fajr is in 23 minutes, at 6:08 AM. |
| 11 | has Dhuhr started | pass | Dhuhr is in 6 hours and 40 minutes, at 12:25 PM. |
| 12 | tomorrow's Dhuhr (I103) | pass | Tomorrow, Dhuhr is at about 12:25 PM. |
| 13 | tomorrow's Zuhr prayer (I103, owner's phrasing) | pass | Tomorrow, Dhuhr is at about 12:25 PM. |
| 14 | how long till Fajr always counts down (I102) | pass | Fajr is in 23 minutes, at 6:08 AM. |
| 15 | built-in time question still works | pass | 5:44 AM |
| 16 | 79 minutes before Dhuhr | pass | Dhuhr is in 1 hour and 19 minutes, at 12:25 PM. |
| 17 | exactly 1 hour before Asr | pass | Asr is in 1 hour, at 3:12 PM. |
| 18 | 30 seconds before Maghrib | pass | Maghrib is in less than a minute, at 5:31 PM. |
| 19 | 10 minutes into Dhuhr | pass | It's Dhuhr time now. It started 10 minutes ago at 12:25 PM, and Asr is at 3:12 PM. |
| 20 | Isha window ends at Islamic midnight | pass | It's Isha time now. It started 5 minutes ago at 6:42 PM, and Islamic midnight is at 12:25 AM. |
| 21 | Maghrib already passed today | pass | Maghrib was at 5:31 PM today. The next Maghrib is in 22 hours and 44 minutes, tomorrow at about 5:31 PM. |
| 22 | next prayer after sunrise is Dhuhr | pass | The next prayer is Dhuhr, in 4 hours and 36 minutes, at 12:25 PM. |
| 23 | next prayer during Asr names Maghrib | pass | It's Asr time now, until 5:31 PM. The next prayer is Maghrib, in 2 hours and 18 minutes, at 5:31 PM. |
| 24 | after Islamic midnight the next prayer is Fajr | pass | The next prayer is Fajr, in 5 hours and 33 minutes, at 6:08 AM. |
| 25 | missing prayer data gives a clear answer | pass | I can't read the prayer times right now. |
| 26 | Next prayer sensor | pass | state=Fajr |
| 27 | answer automation is on | pass | state=on |
| 28 | daily self-test is on | pass | state=on |
| 29 | notify script available | pass | registered |
| 30 | source: Dhuhr sensor | pass | state=2026-12-12T18:25:00+00:00 |
| 31 | passed Fajr counts down to tomorrow (I102, owner's 10:48 PM case) | pass | Fajr was at 6:08 AM today. The next Fajr is in 9 hours and 56 minutes, tomorrow at about 6:08 AM. |
| 32 | tomorrow answer ignores the time of day (I103) | pass | Tomorrow, Asr is at about 3:12 PM. |
