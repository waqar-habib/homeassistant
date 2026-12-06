# Test report: Evening lights leave the outdoor lights alone (`evening_outdoor`)

Run 2026-12-06 07:28 CST. 6 of 6 passed. Build: entity map P2 voice lists.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | porch light entity exists | pass | state=off |
| 2 | driveway light entity exists | pass | state=off |
| 3 | off-automation selection excludes porch and driveway | pass | 0 |
| 4 | everyone-left automation is on | pass | state=on |
| 5 | evening label: 13 lamps, no groups, no nursery, no outdoor | pass | 13\|0 |
| 6 | away label: the four lamps | pass | light.game_room_lamp,light.living_room_console_lamp,light.living_room_side_table,light.master_bedroom_dresser |
