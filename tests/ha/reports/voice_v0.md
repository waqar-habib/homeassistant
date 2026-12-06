# Test report: Voice V0 (local voice basics) (`voice_v0`)

Run 2026-12-06 01:47 CST. 15 of 15 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Assist exposure matches the approved list | pass | 36 exposed |
| 2 | safety: no locks, garage, appliances, sprinklers or Hatch exposed | pass | 36 exposed |
| 3 | lock is out of reach of Assist | pass | Sorry, Front Door is not exposed |
| 4 | oven is out of reach of Assist | pass | Sorry, Oven Clock Light is not exposed |
| 5 | a lamp state question still works | pass | No, off |
| 6 | Speech-to-Phrase engine present | pass | state=2026-12-05T07:53:42.196042+00:00 |
| 7 | Piper engine present | pass | state=2026-12-05T04:55:19.872559+00:00 |
| 8 | Piper speaks | pass | 46114 bytes |
| 9 | voice: next prayer heard correctly | pass | heard 'what's the next prayer' -> The next prayer is Fajr, in 4 hours and 16 minutes, at 6:04 AM. |
| 10 | voice: time left for Dhuhr heard correctly | pass | heard 'how much time is left for thuhr' -> Dhuhr is in 10 hours and 34 minutes, at 12:22 PM. |
| 11 | voice: is it time for Maghrib, answered | pass | heard 'is it time for maghrib' -> Maghrib is in 15 hours and 42 minutes, at 5:30 PM. |
| 12 | voice: tomorrow's Zuhr heard and answered (I103) | pass | heard 'what time is zuhar prayer tomorrow' -> Tomorrow, Dhuhr is at about 12:22 PM. |
| 13 | voice: lamp command heard correctly (not executed) | pass | turn on the Dresser |
| 14 | watch: engine-down notice is on | pass | state=on |
| 15 | watch: engine-back notice is on | pass | state=on |
