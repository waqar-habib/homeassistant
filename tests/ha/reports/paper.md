# Test report: Paper dashboard (`paper`)

Run 2026-12-28 00:40 CST. 10 of 10 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | safety settings hold and no device is missing | pass | {"problems": []} |
| 2 | the check catches unsafe settings | pass | .... ---------------------------------------------------------------------- Ran 4 tests in 0.009s  OK |
| 3 | card rules hold: Nursery, doors, 804, guests, layouts | pass | # pass 18 # fail 0 |
| 4 | Paper page exists | pass | True |
| 5 | live page matches the saved file | pass | True |
| 6 | card registered once, with the current version | pass | True |
| 7 | Home Assistant serves the card, its parts and fonts | pass | [200] |
| 8 | HomeDeck is still there | pass | True |
| 9 | daily check is on | pass | state=on |
| 10 | check command registered | pass | registered |
