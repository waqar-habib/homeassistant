# Test report: Voice V0 (local voice basics) (`voice_v0`)

Run 2026-12-04 10:07 CST. 14 of 14 passed. Build: Voice basics (local speech, safe Assist list).

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Assist exposure matches the approved list | pass | 36 exposed |
| 2 | safety: no locks, garage, appliances, sprinklers or Hatch exposed | pass | 36 exposed |
| 3 | lock is out of reach of Assist | pass | Sorry, Front Door is not exposed |
| 4 | oven is out of reach of Assist | pass | Sorry, Oven Clock Light is not exposed |
| 5 | a lamp state question still works | pass | No, off |
| 6 | Speech-to-Phrase engine present | pass | state=2026-12-04T16:07:12.840791+00:00 |
| 7 | Piper engine present | pass | state=2026-12-04T16:06:42.403674+00:00 |
| 8 | Piper speaks | pass | 46114 bytes |
| 9 | voice: next prayer heard correctly | pass | heard 'what's the next prayer' -> The next prayer is Dhuhr, in 2 hours and 13 minutes, at 12:21 PM. |
| 10 | voice: time left for Dhuhr heard correctly | pass | heard 'how much time is left for thuhr' -> Dhuhr is in 2 hours and 13 minutes, at 12:21 PM. |
| 11 | voice: is it time for Maghrib, answered | pass | heard 'is it time for maghrib' -> Maghrib is in 7 hours and 22 minutes, at 5:30 PM. |
| 12 | voice: lamp command heard correctly (not executed) | pass | turn on the Dresser |
| 13 | watch: engine-down notice is on | pass | state=on |
| 14 | watch: engine-back notice is on | pass | state=on |
