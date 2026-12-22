# Test report: Prayer answers (`prayer_voice`)

Run 2026-12-22 13:47 CST. 32 of 32 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | next prayer | pass | It's Dhuhr time now, until 3:17 PM. The next prayer is Asr, in 1 hour and 29 minutes, at 3:17 PM. |
| 2 | time left for Dhuhr | pass | It's Dhuhr time now. It started 1 hour and 17 minutes ago at 12:30 PM, and Asr is at 3:17 PM. |
| 3 | Zuhr spelling | pass | It's Dhuhr time now. It started 1 hour and 17 minutes ago at 12:30 PM, and Asr is at 3:17 PM. |
| 4 | is it time for Maghrib | pass | Maghrib is in 3 hours and 47 minutes, at 5:35 PM. |
| 5 | Magrib spelling | pass | Maghrib is in 3 hours and 47 minutes, at 5:35 PM. |
| 6 | when is Asr | pass | Asr is in 1 hour and 29 minutes, at 3:17 PM. |
| 7 | Asar spelling | pass | Asr is in 1 hour and 29 minutes, at 3:17 PM. |
| 8 | when is Isha | pass | Isha is in 4 hours and 58 minutes, at 6:46 PM. |
| 9 | Esha spelling | pass | Isha is in 4 hours and 58 minutes, at 6:46 PM. |
| 10 | when is Fajr | pass | Fajr was at 6:13 AM today. The next Fajr is in 16 hours and 25 minutes, tomorrow at about 6:13 AM. |
| 11 | has Dhuhr started | pass | It's Dhuhr time now. It started 1 hour and 17 minutes ago at 12:30 PM, and Asr is at 3:17 PM. |
| 12 | tomorrow's Dhuhr (I103) | pass | Tomorrow, Dhuhr is at about 12:30 PM. |
| 13 | tomorrow's Zuhr prayer (I103, owner's phrasing) | pass | Tomorrow, Dhuhr is at about 12:30 PM. |
| 14 | how long till Fajr always counts down (I102) | pass | Fajr was at 6:13 AM today. The next Fajr is in 16 hours and 25 minutes, tomorrow at about 6:13 AM. |
| 15 | built-in time question still works | pass | 1:47 PM |
| 16 | 79 minutes before Dhuhr | pass | Dhuhr is in 1 hour and 19 minutes, at 12:30 PM. |
| 17 | exactly 1 hour before Asr | pass | Asr is in 1 hour, at 3:17 PM. |
| 18 | 30 seconds before Maghrib | pass | Maghrib is in less than a minute, at 5:35 PM. |
| 19 | 10 minutes into Dhuhr | pass | It's Dhuhr time now. It started 10 minutes ago at 12:30 PM, and Asr is at 3:17 PM. |
| 20 | Isha window ends at Islamic midnight | pass | It's Isha time now. It started 5 minutes ago at 6:46 PM, and Islamic midnight is at 12:30 AM. |
| 21 | Maghrib already passed today | pass | Maghrib was at 5:35 PM today. The next Maghrib is in 22 hours and 44 minutes, tomorrow at about 5:35 PM. |
| 22 | next prayer after sunrise is Dhuhr | pass | The next prayer is Dhuhr, in 4 hours and 35 minutes, at 12:30 PM. |
| 23 | next prayer during Asr names Maghrib | pass | It's Asr time now, until 5:35 PM. The next prayer is Maghrib, in 2 hours and 17 minutes, at 5:35 PM. |
| 24 | after Islamic midnight the next prayer is Fajr | pass | The next prayer is Fajr, in 5 hours and 33 minutes, at 6:13 AM. |
| 25 | missing prayer data gives a clear answer | pass | I can't read the prayer times right now. |
| 26 | Next prayer sensor | pass | state=Asr |
| 27 | answer automation is on | pass | state=on |
| 28 | daily self-test is on | pass | state=on |
| 29 | notify script available | pass | registered |
| 30 | source: Dhuhr sensor | pass | state=2026-12-22T18:30:00+00:00 |
| 31 | passed Fajr counts down to tomorrow (I102, owner's 10:48 PM case) | pass | Fajr was at 6:13 AM today. The next Fajr is in 9 hours and 57 minutes, tomorrow at about 6:13 AM. |
| 32 | tomorrow answer ignores the time of day (I103) | pass | Tomorrow, Asr is at about 3:17 PM. |
