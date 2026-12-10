# Test report: Climate deck card (`climate_deck`)

Run 2026-12-10 06:55 CST. 9 of 9 passed. Build: Climate deck: custom HomeDeck-style thermostat page (Downstairs and Upstairs, heat/cool range).

| # | Case | Result | Got |
|---|---|---|---|
| 1 | Downstairs thermostat exists and is in a known mode | pass | state=heat_cool |
| 2 | Upstairs thermostat exists and is in a known mode | pass | state=heat_cool |
| 3 | Both thermostats offer heat_cool with min and max temperatures (the card needs them) | pass | 2 |
| 4 | Thermostats report a current temperature | pass | 2 |
| 5 | climate.set_temperature and set_hvac_mode services exist | pass | registered |
| 6 | household sensor for the header exists | pass | state=home |
| 7 | day type sensor for the header exists | pass | state=mixed |
| 8 | hold helper (Downstairs) exists | pass | True |
| 9 | hold helper (Upstairs) exists | pass | True |
