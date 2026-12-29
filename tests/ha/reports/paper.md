# Test report: Paper dashboard (`paper`)

Run 2026-12-29 15:28 CST. 20 of 20 passed. Build: Paper 1.5.3: tablet pages that fill the screen, a blank Favorites page, free widgets, banded columns.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | safety settings hold and no device is missing | pass | {"problems": []} |
| 2 | the check catches unsafe settings | pass | .... ---------------------------------------------------------------------- Ran 4 tests in 0.026s  OK |
| 3 | card rules hold: Nursery, doors, 804, guests, layouts | pass | # pass 52 # fail 0 |
| 4 | Paper page exists | pass | True |
| 5 | live page matches the saved file | pass | True |
| 6 | Energy is the only page hidden for the house | pass | ['energy'] |
| 7 | card registered once, with the current version | pass | True |
| 8 | Home Assistant serves the card, its parts and fonts | pass | [200] |
| 9 | what is served is this version: the dock, folded phone cards, compact favorites, 100% text, cards as tall as their content | pass | True |
| 10 | the tablet's pages fill the screen, Favorites is there and both floors stand alone | pass | True |
| 11 | HomeDeck is still there | pass | True |
| 12 | daily check is on | pass | state=on |
| 13 | check command registered | pass | registered |
| 14 | doorbell wakes the tablet | pass | state=on |
| 15 | Paper is the default page | pass | paper-home |
| 16 | both people have a photo | pass | True |
| 17 | Hijri date matches the Prayer Times card's calendar | pass | 20 Rajab 1448 AH |
| 18 | outdoor temperature is recorded for the climate charts | pass | True |
| 19 | a day of thermostat history can be read | pass | True |
| 20 | appliance energy statistics can be read | pass | True |
