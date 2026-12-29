# Test report: Paper dashboard (`paper`)

Run 2026-12-28 21:07 CST. 19 of 19 passed. Build: Paper 1.5.2: tablet spacing (100% text, shorter prayer and scene cards, favorites three to a row, House card fitted).

| # | Case | Result | Got |
|---|---|---|---|
| 1 | safety settings hold and no device is missing | pass | {"problems": []} |
| 2 | the check catches unsafe settings | pass | .... ---------------------------------------------------------------------- Ran 4 tests in 0.024s  OK |
| 3 | card rules hold: Nursery, doors, 804, guests, layouts | pass | # pass 42 # fail 0 |
| 4 | Paper page exists | pass | True |
| 5 | live page matches the saved file | pass | True |
| 6 | Energy is the only page hidden for the house | pass | ['energy'] |
| 7 | card registered once, with the current version | pass | True |
| 8 | Home Assistant serves the card, its parts and fonts | pass | [200] |
| 9 | what is served is this version: the dock, folded phone cards, compact favorites, 100% text, cards as tall as their content | pass | True |
| 10 | HomeDeck is still there | pass | True |
| 11 | daily check is on | pass | state=on |
| 12 | check command registered | pass | registered |
| 13 | doorbell wakes the tablet | pass | state=on |
| 14 | Paper is the default page | pass | paper-home |
| 15 | both people have a photo | pass | True |
| 16 | Hijri date matches the Prayer Times card's calendar | pass | 19 Rajab 1448 AH |
| 17 | outdoor temperature is recorded for the climate charts | pass | True |
| 18 | a day of thermostat history can be read | pass | True |
| 19 | appliance energy statistics can be read | pass | True |
