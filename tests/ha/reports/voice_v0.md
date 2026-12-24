# Test report: Voice V0 (local voice basics) (`voice_v0`)

Run 2026-12-23 18:18 CST. 15 of 15 passed. Build: suite fixes: voice_v0 approved list (kiosk motion, Hatch switch).

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Assist exposure matches the approved list | pass | 45 exposed |
| 2 | safety: no locks, garage, appliances, sprinklers or Hatch exposed | pass | 45 exposed |
| 3 | lock is out of reach of Assist | pass | Sorry, Front Door is not exposed |
| 4 | oven is out of reach of Assist | pass | Sorry, I am not aware of any area called is |
| 5 | a lamp state question still works | pass | No, off |
| 6 | Speech-to-Phrase engine present | pass | state=2026-12-24T00:18:08.745673+00:00 |
| 7 | Piper engine present | pass | state=2026-12-22T19:55:58.973800+00:00 |
| 8 | Piper speaks | pass | 46114 bytes |
| 9 | voice: next prayer heard correctly | pass | heard 'what's the next prayer' -> It's Maghrib time now, until 6:47 PM. The next prayer is Isha, in 28 minutes, at 6:47 PM. |
| 10 | voice: time left for Dhuhr heard correctly | pass | heard 'how much time is left for thuhr' -> Dhuhr was at 12:30 PM today. The next Dhuhr is in 18 hours and 11 minutes, tomorrow at about 12:30 PM. |
| 11 | voice: is it time for Maghrib, answered | pass | heard 'is it time for maghrib' -> It's Maghrib time now. It started 43 minutes ago at 5:35 PM, and Isha is at 6:47 PM. |
| 12 | voice: tomorrow's Zuhr heard and answered (I103) | pass | heard 'what time is zuhar prayer tomorrow' -> Tomorrow, Dhuhr is at about 12:30 PM. |
| 13 | voice: lamp command heard correctly (not executed) | pass | turn on the Dresser Lamp |
| 14 | watch: engine-down notice is on | pass | state=on |
| 15 | watch: engine-back notice is on | pass | state=on |
