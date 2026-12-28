# Test report: Paper dashboard (`paper`)

Run 2026-12-28 17:16 CST. 18 of 18 passed. Build: Paper 1.4.0: choose which pages show, Energy hidden.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | safety settings hold and no device is missing | pass | {"problems": []} |
| 2 | the check catches unsafe settings | pass | .... ---------------------------------------------------------------------- Ran 4 tests in 0.024s  OK |
| 3 | card rules hold: Nursery, doors, 804, guests, layouts | pass | # pass 36 # fail 0 |
| 4 | Paper page exists | pass | True |
| 5 | live page matches the saved file | pass | True |
| 6 | Energy is the only page hidden for the house | pass | ['energy'] |
| 7 | card registered once, with the current version | pass | True |
| 8 | Home Assistant serves the card, its parts and fonts | pass | [200] |
| 9 | HomeDeck is still there | pass | True |
| 10 | daily check is on | pass | state=on |
| 11 | check command registered | pass | registered |
| 12 | doorbell wakes the tablet | pass | state=on |
| 13 | Paper is the default page | pass | paper-home |
| 14 | both people have a photo | pass | True |
| 15 | Hijri date matches the Prayer Times card's calendar | pass | 19 Rajab 1448 AH |
| 16 | outdoor temperature is recorded for the climate charts | pass | True |
| 17 | a day of thermostat history can be read | pass | True |
| 18 | appliance energy statistics can be read | pass | True |
