# Test report: Paper dashboard (`paper`)

Run 2027-01-02 02:24 CST. 23 of 23 passed.

| # | Case | Result | Got |
|---|---|---|---|
| 1 | safety settings hold and no device is missing | pass | {"problems": []} |
| 2 | the check catches unsafe settings | pass | ..... ---------------------------------------------------------------------- Ran 5 tests in 0.057s  OK |
| 3 | card rules hold: Nursery, doors, 804, guests, layouts | pass | # pass 85 # fail 0 |
| 4 | Paper page exists | pass | True |
| 5 | live page matches the saved file | pass | True |
| 6 | Energy is the only page hidden for the house | pass | ['energy'] |
| 7 | Favorites opens first and leads the dock | pass | ['favorites', 'today'] |
| 8 | card registered once, with the current version | pass | True |
| 9 | Home Assistant serves the card, its parts and fonts | pass | [200] |
| 10 | what is served is this version: the dock, folded phone cards, compact favorites, 100% text, cards as tall as their content | pass | True |
| 11 | everyone in the house has the standard pages, places and pills of the tablet (Favorites is the tablet's own since 1.8.2), which is dark from 23 to 6 | pass | True |
| 12 | cards have three shades on every screen, larger screens scale | pass | True |
| 13 | every value and control of the appliances exists | pass | True [] |
| 14 | daily check is on | pass | state=on |
| 15 | check command registered | pass | registered |
| 16 | doorbell wakes the tablet | pass | state=on |
| 17 | Paper is the default page | pass | paper-home |
| 18 | both people have a photo | pass | True |
| 19 | Hijri date matches the Prayer Times card's calendar | pass | 24 Rajab 1448 AH |
| 20 | outdoor temperature is recorded for the climate charts | pass | True |
| 21 | a day of thermostat history can be read | pass | True |
| 22 | appliance energy statistics can be read | pass | True |
| 23 | 1.8.2 is served: the light menu with 2700K, 3500K and red, the calendar, no second tap for the Nursery | pass | True |
