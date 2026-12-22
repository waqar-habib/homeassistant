# Test report: Entity map P3, renamed lights and their groups (`entity_map_p3`)

Run 2026-12-22 10:52 CST. 3 of 6 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | no light is unavailable or unknown | **FAIL** | light.guest_room_lamp |
| 2 | every group member exists | **FAIL** | light.guest_room_lamp |
| 3 | old IDs are gone | pass | 0 |
| 4 | 18 individual lights and 11 groups | **FAIL** | 19\|11 |
| 5 | evening label still 13 lamps | pass | 13 |
| 6 | Master Bedroom and Guest Room area names | pass | Master Bedroom\|Guest Room |
