# Test report: Entity map P3, renamed lights and their groups (`entity_map_p3`)

Run 2026-12-23 18:18 CST. 6 of 6 passed. Build: suite fixes: kiosk_charger case 7, entity_map_p3 owner-disconnected lamp and kiosk screen, voice_v0 approved list.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | no light is unavailable or unknown (Guest Room lamp excluded: disconnected by owner, I134) | pass | none |
| 2 | every group member exists | pass | none |
| 3 | old IDs are gone | pass | 0 |
| 4 | 18 individual lights and 11 groups | pass | 18\|11 |
| 5 | evening label still 13 lamps | pass | 13 |
| 6 | Master Bedroom and Guest Room area names | pass | Master Bedroom\|Guest Room |
