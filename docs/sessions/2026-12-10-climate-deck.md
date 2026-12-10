# 2026-12-10 Climate deck dashboard

- Owner answers: open the Climate dashboard to everyone (done); the Liquid Glass version was bland, build a custom HomeDeck-style dashboard; install packages if needed (none needed).
- Built `custom:climate-deck` (see D115). Branch `feat/climate-deck-card`, backup `pre-climate-deck-card`.
- Tests: suite `climate_deck` 9/9 (notice sent), unit 11/11, jsdom smoke passes. No setpoint or mode was changed during testing.
- Not checked on a real screen. Resume: owner opens `/dashboard-climate` on the phone and tablet and lists what looks off (header colour above the card, dial size, drag feel). Then adjust the card, bump `?v=` in the resource URL (cache is 31 days) and republish.
- Still open: Noor's bedtime scene, kiosk charger plug ("kiosk added"), hide HomeDeck's own thermostat controls (owner has not answered), queue for a separate session.

## Final state (owner confirmed on the phone, ~23:07 CST)
- Owner: "this is great". Final card is `climate-deck` v2.1.0 (D115 to D117): cream HomeDeck-style tiles, Figtree, range slider, pastel page, HA top bar synced to the page colour. Merges `bb03891`, `7eaf183`, `54ccc2c`.
- The dashboard is open to all users. HomeDeck's own climate controls were left as they are (owner's choice).
- Known cosmetic: the iPhone status bar clock and icons stay light on the pastel top (the app controls that); readable but faint. Fix only if the owner asks.
- Resume: nothing pending for the climate page. Open items: Noor's bedtime scene, kiosk charger plug ("kiosk added"), then the separate-session queue (kiosk sleep and charging, thermostat restore after away, Hatch Siri switch, kiosk-as-home fix, voice, kiosk dashboard, I122 return lights).

## Later the same morning (11:15 CST)
- Owner decision: Noor's bedtime turns all Nursery lights off (D118, done, suite `nursery_bedtime` 5/5). Kiosk plug WIP. 804 test pending (maybe 12-11).
- New queue items logged: I125 (HomeDeck mic icon dead), I126 (Kiosk Satellite voice satellite / ask the tablet).
