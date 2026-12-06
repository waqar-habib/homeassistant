# Test report: Evening lights leave the outdoor lights alone (`evening_outdoor`)

Run 2026-12-06 01:43 CST. 4 of 4 passed. Build: Porch and driveway no longer switch off when everyone leaves (I113).

| # | Case | Result | Got |
|---|---|---|---|
| 1 | porch light entity exists | pass | state=on |
| 2 | driveway light entity exists | pass | state=on |
| 3 | off-automation selection excludes porch and driveway | pass | 0 |
| 4 | everyone-left automation is on | pass | state=on |
