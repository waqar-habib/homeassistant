# Test report: HomeDeck setup (`homedeck`)

Run 2026-12-22 11:53 CST. 9 of 11 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | safety settings, no missing devices, reviewed version | **FAIL** | {"problems": ["\"Turn all on\" is back, and it would switch on the Nursery lights"]} |
| 2 | sidebar page registered | pass | True |
| 3 | Pro licence active | pass | pro active |
| 4 | eight rooms plus security, 804 not among them | pass | 9 False |
| 5 | pages and menu order | pass | ['Favorites'] ['rooms', 'security-home', 'cameras', 'media', 'security', 'page-cameras-mxfvnrxs', 'page-scenes-mxfvnt3v'] |
| 6 | cameras show stills until tapped, scene strip on (owner, 2026-12-12) | pass | False True |
| 7 | room temperatures come from the right thermostat | pass | True |
| 8 | daily check is on | pass | state=on |
| 9 | check command registered | pass | registered |
| 10 | Turn all on is off (Nursery) | **FAIL** | True |
| 11 | scene strip: Turn off lights shown, Away hidden | pass | False True |
