# Test report: Adaptive thermostats (`climate_adaptive`)

Run 2026-12-22 10:52 CST. 37 of 38 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | warm + away: cool to 78 | pass | {"mode":"cool","temp":78} |
| 2 | warm + coming home: downstairs cools to 74 | pass | {"mode":"cool","temp":74} |
| 3 | warm + coming home: upstairs stays 78 | pass | {"mode":"cool","temp":78} |
| 4 | mixed + away: heat/cool 68 to 78 | pass | {"mode":"heat_cool","low":68,"high":78} |
| 5 | mixed + coming home: still 68 to 78 | pass | {"mode":"heat_cool","low":68,"high":78} |
| 6 | cold + away: heat/cool 68 to 78 | pass | {"mode":"heat_cool","low":68,"high":78} |
| 7 | cold + coming home, 65 F inside: still 68 to 78 | pass | {"mode":"heat_cool","low":68,"high":78} |
| 8 | cold + coming home: upstairs 68 to 78 | pass | {"mode":"heat_cool","low":68,"high":78} |
| 9 | someone home: no change | pass | {} |
| 10 | summary text for the notice | pass | heat/cool 68 to 78 \| cool to 78 |
| 11 | empty target counts as matching (no write) | pass | true |
| 12 | day type is set | pass | state=mixed |
| 13 | silent phone does not read as home (I132) | pass | ok |
| 14 | household is known | pass | state=home |
| 15 | proximity: Waqar distance | pass | state=0.0 |
| 16 | proximity: Maham distance | pass | state=0.0 |
| 17 | Waqar tracked by his iPhone only (I104) | **FAIL** | state=home; device_trackers=['device_tracker.waqars_iphone', 'device_tracker.waqars_iphone_apple_watch'] did not match |
| 18 | thermostat Upstairs online | pass | state=heat_cool |
| 19 | thermostat Downstairs online | pass | state=heat_cool |
| 20 | adaptive rule is on | pass | state=on |
| 21 | your-change-wins rule is on | pass | state=on |
| 22 | away checks are on | pass | state=on |
| 23 | daily self-test is on | pass | state=on |
| 24 | apply script registered | pass | registered |
| 25 | notify script available | pass | registered |
| 26 | old either-person-away rule is gone | pass | unknown |
| 27 | both heat/cool: no problem | pass |  |
| 28 | home with cool: flagged | pass | Upstairs is on cool, not heat/cool. |
| 29 | away, warm day cool: not flagged | pass |  |
| 30 | off: flagged | pass | Upstairs is on off, not heat/cool. |
| 31 | saved setpoints helper: upstairs exists | pass | state={} |
| 32 | saved setpoints helper: downstairs exists | pass | state={} |
| 33 | restore script available | pass | registered |
| 34 | restore fallback band: downstairs 70 to 76 | pass | {"mode":"heat_cool","low":70,"high":76} |
| 35 | saved setpoints 23 h 59 min old are used | pass | [{"mode": "heat_cool", "low": 71, "high": 75}] |
| 36 | saved setpoints 24 h 01 min old give the fallback (downstairs 70 to 76) | pass | [{"mode":"heat_cool","low":70,"high":76}] |
| 37 | nothing saved gives the fallback (upstairs 69 to 76) | pass | [{"mode":"heat_cool","low":69,"high":76}] |
| 38 | 5.2 miles is 8.4 km, so not coming home (I138) | pass | [8.4] |
