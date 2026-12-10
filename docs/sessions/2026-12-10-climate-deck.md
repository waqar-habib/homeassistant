# 2026-12-10 Climate deck dashboard

- Owner answers: open the Climate dashboard to everyone (done); the Liquid Glass version was bland, build a custom HomeDeck-style dashboard; install packages if needed (none needed).
- Built `custom:climate-deck` (see D115). Branch `feat/climate-deck-card`, backup `pre-climate-deck-card`.
- Tests: suite `climate_deck` 9/9 (notice sent), unit 11/11, jsdom smoke passes. No setpoint or mode was changed during testing.
- Not checked on a real screen. Resume: owner opens `/dashboard-climate` on the phone and tablet and lists what looks off (header colour above the card, dial size, drag feel). Then adjust the card, bump `?v=` in the resource URL (cache is 31 days) and republish.
- Still open: Noor's bedtime scene, kiosk charger plug ("kiosk added"), hide HomeDeck's own thermostat controls (owner has not answered), queue for a separate session.
