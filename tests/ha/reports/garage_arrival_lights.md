# Test report: Garage arrival lights (`garage_arrival_lights`)

Run 2026-12-09 18:13 CST. 9 of 9 passed. Build: Garage arrival lights: downstairs lights on after dark when the garage opens (not the Nursery).

| # | Case | Result | Got |
|---|---|---|---|
| 1 | automation is on | pass | state=on |
| 2 | garage door reachable (I120: unavailable counts as a failure) | pass | state=closed |
| 3 | sun entity reports | pass | state=below_horizon |
| 4 | Kitchen group exists | pass | state=on |
| 5 | Living Room group exists | pass | state=on |
| 6 | Master Bedroom group exists | pass | state=on |
| 7 | automation loaded with its id | pass | garage_arrival_lights |
| 8 | notify script available | pass | registered |
| 9 | room groups hold no Nursery light | pass | 0 |
