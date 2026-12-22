# Test report: Nursery isolation (`nursery_isolation`)

Run 2026-12-22 10:22 CST. 6 of 6 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | light.downstairs_lights has no Nursery member (two levels deep) | pass | 0 |
| 2 | light.upstairs_lights has no Nursery member (two levels deep) | pass | 0 |
| 3 | light.indoor_lights has no Nursery member (two levels deep) | pass | 0 |
| 4 | light.outdoor_lights has no Nursery member (two levels deep) | pass | 0 |
| 5 | Nursery room group still exists for the Nursery's own controls | pass | state=off |
| 6 | Story time still holds the three Nursery lamps | pass | 3 |
