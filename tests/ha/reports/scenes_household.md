# Test report: Household scenes (`scenes_household`)

Run 2026-12-22 10:52 CST. 9 of 9 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Turn on lights: exact light list (8) | pass | light.game_room_lamp,light.living_room_buffet,light.living_room_console_lamp,light.living_room_floor_lamp,light.living_room_side_table,light.master_bedroom_dres |
| 2 | Turn off lights: exact light list (13, no Nursery) | pass | light.game_room_lamp,light.guest_room_lamp,light.guest_room_nightstand,light.kitchen_ceiling,light.living_room_buffet,light.living_room_console_lamp,light.livin |
| 3 | I'm Leaving: exact light list (13, no Nursery) | pass | light.game_room_lamp,light.guest_room_lamp,light.guest_room_nightstand,light.kitchen_ceiling,light.living_room_buffet,light.living_room_console_lamp,light.livin |
| 4 | I'm Home: exact light list (7) | pass | light.living_room_buffet,light.living_room_console_lamp,light.living_room_floor_lamp,light.living_room_side_table,light.master_bedroom_dresser,light.master_bedr |
| 5 | Story time: exact light list (3) | pass | light.nursery_bookshelf,light.nursery_changing_table,light.nursery_floor_lamp |
| 6 | Turn on lights and I'm Home never include the Nursery or the kitchen ceiling | pass | 0 |
| 7 | No household scene touches the outdoor lights or the Hatch | pass | 0 |
| 8 | Turn off lights covers every individual indoor light except the Nursery and the tablet screen (none missed) | pass |  |
| 9 | Turn off lights and I'm Leaving never touch the Nursery (v2.0 Task 4) | pass | 0 |
