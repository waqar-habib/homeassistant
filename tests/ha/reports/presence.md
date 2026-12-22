# Test report: Presence and daylight scenes (`presence`)

Run 2026-12-22 10:48 CST. 11 of 17 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | to_km converts one degree of latitude | pass | [110.6] |
| 2 | presence_next('home','not_home',12,0) is not_home | pass | [not_home] |
| 3 | presence_next('home','not_home',100,0) is home | pass | [home] |
| 4 | presence_next('home','not_home',100,16) is not_home | pass | [not_home] |
| 5 | presence_next('home','unavailable','',5) is home | pass | [home] |
| 6 | presence_next('home','unavailable','',15) is unknown | pass | [unknown] |
| 7 | I'm Leaving at night: 4 away lamps on, other 9 off | pass | on=[light.game_room_lamp,light.living_room_console_lamp,light.living_room_side_table,light.master_bedroom_dresser] off=[light.guest_room_lamp,light.guest_room_n |
| 8 | I'm Leaving by day: nothing on, all 13 off | pass | on=[] off=[light.game_room_lamp,light.guest_room_lamp,light.guest_room_nightstand,light.kitchen_ceiling,light.living_room_buffet,light.living_room_console_lamp, |
| 9 | I'm Home at night: today's 7 lamps on | pass | on=[light.living_room_buffet,light.living_room_console_lamp,light.living_room_floor_lamp,light.living_room_side_table,light.master_bedroom_dresser,light.master_ |
| 10 | I'm Home by day: nothing | pass | on=[] off=[] |
| 11 | no plan touches Nursery, Hatch or outdoor | pass | [0] |
| 12 | household count matches the two persons | **FAIL** | False |
| 13 | presence sensors carry bad_since | **FAIL** | False |
| 14 | Evening Away finish rule is on | **FAIL** | missing (HTTP 404) |
| 15 | Evening Away timer restores across restarts | **FAIL** | missing (HTTP 404) |
| 16 | scene rule is on | **FAIL** | missing (HTTP 404) |
| 17 | kiosk tablet person no longer tracks the tablet (I139) | **FAIL** | state=home; device_trackers=['device_tracker.kiosk'] did not match |
