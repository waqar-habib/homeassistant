# Test report: Noor's bedtime (`nursery_bedtime`)

Run 2026-12-10 11:12 CST. 5 of 5 passed. Build: Noor's bedtime now turns every Nursery light off.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | script exists and is idle | pass | state=off |
| 2 | Siri / HomeDeck switch exists | pass | state=off |
| 3 | Nursery has lights for the script to switch off (at least 3, none from the Hatch) | pass | True |
| 4 | Story time scene still sets the three lamps (unchanged) | pass | light.nursery_bookshelf,light.nursery_changing_table,light.nursery_floor_lamp |
| 5 | No Hatch media player in the Nursery light list | pass | 0 |
