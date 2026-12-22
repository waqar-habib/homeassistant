# Test report: Voice V0 (local voice basics) (`voice_v0`)

Run 2026-12-22 13:47 CST. 14 of 15 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Assist exposure matches the approved list | **FAIL** | 45 exposed; not on the list ['binary_sensor.kiosk_sustained_motion', 'switch.nursery_hatch_brown_noise'] |
| 2 | safety: no locks, garage, appliances, sprinklers or Hatch exposed | pass | 45 exposed |
| 3 | lock is out of reach of Assist | pass | Sorry, Front Door is not exposed |
| 4 | oven is out of reach of Assist | pass | Sorry, I am not aware of any area called is |
| 5 | a lamp state question still works | pass | No, off |
| 6 | Speech-to-Phrase engine present | pass | state=2026-12-22T19:45:27.449499+00:00 |
| 7 | Piper engine present | pass | state=2026-12-22T19:45:57.721230+00:00 |
| 8 | Piper speaks | pass | 46114 bytes |
| 9 | voice: next prayer heard correctly | pass | heard 'what's the next prayer' -> It's Dhuhr time now, until 3:17 PM. The next prayer is Asr, in 1 hour and 29 minutes, at 3:17 PM. |
| 10 | voice: time left for Dhuhr heard correctly | pass | heard 'how much time is left for thuhr' -> It's Dhuhr time now. It started 1 hour and 17 minutes ago at 12:30 PM, and Asr is at 3:17 PM. |
| 11 | voice: is it time for Maghrib, answered | pass | heard 'is it time for maghrib' -> Maghrib is in 3 hours and 47 minutes, at 5:35 PM. |
| 12 | voice: tomorrow's Zuhr heard and answered (I103) | pass | heard 'what time is zuhar prayer tomorrow' -> Tomorrow, Dhuhr is at about 12:30 PM. |
| 13 | voice: lamp command heard correctly (not executed) | pass | turn on the Dresser Lamp |
| 14 | watch: engine-down notice is on | pass | state=on |
| 15 | watch: engine-back notice is on | pass | state=on |
