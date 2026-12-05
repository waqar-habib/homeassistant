# Test report: Glass Home dashboard (`glasshome`)

Run 2026-12-05 01:53 CST. 9 of 9 passed. Build: Glass Home phone dashboard and Lights safety net.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | every Glass Home entity exists | pass | [] |
| 2 | every Lights (basic) entity exists | pass | [] |
| 3 | no dashboard light or switch is unavailable | pass | [] |
| 4 | light service available | pass | registered |
| 5 | switch service available | pass | registered |
| 6 | scene service available | pass | registered |
| 7 | Glass Home files in place | pass | ok |
| 8 | card-mod installed (Glass Home styling needs it) | pass | lovelace-card-mod |
| 9 | Glass Home alerts template reads battery class safely (no direct attributes.device_class) | pass | 0 |
