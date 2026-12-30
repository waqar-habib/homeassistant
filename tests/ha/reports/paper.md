# Test report: Paper dashboard (`paper`)

Run 2026-12-30 03:50 CST. 21 of 21 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | safety settings hold and no device is missing | pass | {"problems": []} |
| 2 | the check catches unsafe settings | pass | .... ---------------------------------------------------------------------- Ran 4 tests in 0.033s  OK |
| 3 | card rules hold: Nursery, doors, 804, guests, layouts | pass | # pass 65 # fail 0 |
| 4 | Paper page exists | pass | True |
| 5 | live page matches the saved file | pass | True |
| 6 | Energy is the only page hidden for the house | pass | ['energy'] |
| 7 | Favorites opens first and leads the dock | pass | ['favorites', 'today'] |
| 8 | card registered once, with the current version | pass | True |
| 9 | Home Assistant serves the card, its parts and fonts | pass | [200] |
| 10 | what is served is this version: the dock, folded phone cards, compact favorites, 100% text, cards as tall as their content | pass | True |
| 11 | everyone in the house has the standard pages, places and pills of the tablet | pass | True |
| 12 | cards have three shades on every screen, larger screens scale | pass | True |
| 13 | daily check is on | pass | state=on |
| 14 | check command registered | pass | registered |
| 15 | doorbell wakes the tablet | pass | state=on |
| 16 | Paper is the default page | pass | paper-home |
| 17 | both people have a photo | pass | True |
| 18 | Hijri date matches the Prayer Times card's calendar | pass | 21 Rajab 1448 AH |
| 19 | outdoor temperature is recorded for the climate charts | pass | True |
| 20 | a day of thermostat history can be read | pass | True |
| 21 | appliance energy statistics can be read | pass | True |
