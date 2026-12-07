# Test report: Adaptive thermostats (`climate_adaptive`)

Run 2026-12-07 00:31 CST. 32 of 32 passed. Build: Thermostat validation notices.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | warm + away: cool to 78 | pass | {"mode":"cool","temp":78} |
| 2 | warm + coming home: downstairs cools to 74 | pass | {"mode":"cool","temp":74} |
| 3 | warm + coming home: upstairs stays 78 | pass | {"mode":"cool","temp":78} |
| 4 | mixed + away: heat/cool 68 to 78 | pass | {"mode":"heat_cool","low":68,"high":78} |
| 5 | mixed + coming home: still 68 to 78 | pass | {"mode":"heat_cool","low":68,"high":78} |
| 6 | cold + away: heat to 68 | pass | {"mode":"heat","temp":68} |
| 7 | cold + coming home, 65 F inside: downstairs heats to 70 | pass | {"mode":"heat","temp":70} |
| 8 | cold + coming home, 69 F inside: no extra heat (68) | pass | {"mode":"heat","temp":68} |
| 9 | cold + coming home: upstairs stays 68 | pass | {"mode":"heat","temp":68} |
| 10 | someone home: no change | pass | {} |
| 11 | summary text for the notice | pass | heat/cool 68 to 78 \| cool to 78 |
| 12 | empty target counts as matching (no write) | pass | true |
| 13 | day type is set | pass | state=cold |
| 14 | household is known | pass | state=home |
| 15 | proximity: Waqar distance | pass | state=0.0 |
| 16 | proximity: Maham distance | pass | state=0.0 |
| 17 | Waqar tracked by his iPhone only (I104) | pass | state=home |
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
| 29 | away, rule set heat: not flagged | pass |  |
| 30 | off: flagged | pass | Upstairs is on off, not heat/cool. |
| 31 | validation did the rule work is on | pass | state=on |
| 32 | validation daily report is on | pass | state=on |
