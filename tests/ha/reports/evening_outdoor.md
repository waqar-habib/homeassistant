# Test report: Evening lights leave the outdoor lights alone (`evening_outdoor`)

Run 2027-01-02 02:24 CST. 10 of 10 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | porch light entity exists | pass | state=on |
| 2 | driveway light entity exists | pass | state=on |
| 3 | off-automation selection excludes porch and driveway | pass | 0 |
| 4 | everyone-left automation is on | pass | state=on |
| 5 | evening label: 13 lamps, no groups, no nursery, no outdoor | pass | 13\|0 |
| 6 | away label: the four lamps | pass | light.game_room_lamp,light.living_room_console_lamp,light.living_room_side_table,light.master_bedroom_dresser |
| 7 | sunset: 3500 K and 100% whatever was set before; 21:30: upstairs off without conditions | pass | OK |
| 8 | sunset automation is on | pass | state=on |
| 9 | upstairs 21:30 automation is on | pass | state=on |
| 10 | the upstairs group holds the three rooms and no Nursery | pass | Game Room,Guest Room,Study |
