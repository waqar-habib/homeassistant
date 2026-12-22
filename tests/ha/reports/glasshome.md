# Test report: Glass Home dashboard (`glasshome`)

Run 2026-12-22 10:52 CST. 7 of 9 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | every Glass Home entity exists | pass | [] |
| 2 | every Lights (basic) entity exists | pass | [] |
| 3 | no dashboard light or switch is unavailable | **FAIL** | ['light.guest_room_lamp'] |
| 4 | light service available | pass | registered |
| 5 | switch service available | pass | registered |
| 6 | scene service available | pass | registered |
| 7 | Glass Home files in place | pass | ok |
| 8 | card-mod installed (Glass Home styling needs it) | **FAIL** | missing |
| 9 | Glass Home alerts template reads battery class safely (no direct attributes.device_class) | pass | 0 |
