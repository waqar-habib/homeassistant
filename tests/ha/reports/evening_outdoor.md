# Test report: Evening lights leave the outdoor lights alone (`evening_outdoor`)

Run 2026-12-06 01:49 CST. 6 of 6 passed. Build: Entity map P1 and P4: new areas, labels and room light groups; evening lights now use labels.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | porch light entity exists | pass | state=on |
| 2 | driveway light entity exists | pass | state=on |
| 3 | off-automation selection excludes porch and driveway | pass | 0 |
| 4 | everyone-left automation is on | pass | state=on |
| 5 | evening label: 13 lamps, no groups, no nursery, no outdoor | pass | 13\|0 |
| 6 | away label: the four lamps | pass | light.console_lamp,light.dresser,light.game_room,light.side_table |
