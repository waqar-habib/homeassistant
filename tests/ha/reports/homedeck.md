# Test report: HomeDeck setup (`homedeck`)

Run 2026-12-08 17:58 CST. 9 of 9 passed. Build: HomeDeck full design: new Home, room sections, Security, Cameras and Appliances pages (D109). Close and reopen the HA app to see it.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | safety settings, no missing devices, reviewed version | pass | {"problems": []} |
| 2 | sidebar page registered | pass | True |
| 3 | Pro licence active | pass | pro active |
| 4 | eight rooms plus security, 804 not among them | pass | 9 False |
| 5 | pages and menu order | pass | ['Security', 'Appliances'] ['security-home', 'cameras', 'appliances', 'media'] |
| 6 | cameras show stills until tapped, no scene strip | pass | False False |
| 7 | room temperatures come from the right thermostat | pass | True |
| 8 | daily check is on | pass | state=on |
| 9 | check command registered | pass | registered |
