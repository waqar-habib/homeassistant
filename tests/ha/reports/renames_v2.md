# Test report: Entity renames v2 (`renames_v2`)

Run 2026-12-22 11:25 CST. 10 of 10 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | R1: no old ID in the registry, files, HomeDeck or UI dashboards | pass | R1 verified: 91 renames, no old ID left |
| 2 | HomeDeck: the garage still asks before moving | pass | True |
| 3 | R1: kitchen ceiling switch has its new ID | pass | state=off |
| 4 | R1: Waqar's lamp signal sensor has its new ID | pass | state=3 |
| 5 | R1: kitchen ceiling light still follows its switch | pass | state=off |
| 6 | R2: no old ID in the registry, files, HomeDeck or UI dashboards | pass | R2 verified: 102 renames, no old ID left |
| 7 | R2: downstairs temperature sensor is on the downstairs thermostat | pass | True |
| 8 | R2: upstairs temperature sensor is on the upstairs thermostat | pass | True |
| 9 | R2: tablet person has its new ID | pass | state=unknown |
| 10 | R2: networkpi DNS watch sensors have their new IDs | pass | True |
