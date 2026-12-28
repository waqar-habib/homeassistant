# 2026-12-28 Paper dashboard (Pi 5 Terminal, 00:18 to 01:00 CST)

Owner request, overnight: design, build, test and deploy a modular dashboard like four reference pictures (Daypages, Humanos), plain paper look, liquid glass guidelines, for iPhone, kitchen tablet and larger screens. Push to `main`. Review in the morning.

## Done

1. New card `habib-paper` 1.0.1 and dashboard `/paper-home` ("Paper" in the sidebar). How it works: `docs/paper-dashboard.md`.
2. Daily safety check 09:43 (quiet, only on failure), suite `paper` 10/10, 18 rule tests, 21 interaction checks and 27 layouts in Chromium and WebKit, workflow `paper-ui`.
3. Seen on the real kitchen tablet with live data (screenshots at 00:42 and 00:44); HomeDeck and the screensaver were put back each time.
4. No restart. HomeDeck is still the default everywhere. No light, lock, door or thermostat was operated.

## Findings

1. **PG Dash is no longer in HA:** both dashboards and the card are gone (not by this session). Its daily check, doorbell rule and suite remain (I161).
2. The tablet is online again (I158).
3. A device that already has Home Assistant open shows "Configuration error" on Paper until it is reloaded once.
4. The front door camera gives no still picture (HTTP 500). Paper says so and opens live view on tap (I162).
5. The tablet page is 1138 x 711 pixels, not 1280 x 800.
6. Downstairs heat setpoint moved 68 to 71 to 70 at 00:33 and 00:40, from the thermostat side, not from this session.

## Not done or not verified

1. Manual backup `pre-paper-dashboard`: the command was blocked by the permission classifier and not retried. The automatic full backup of 2026-12-27 03:02 (781 MB) is the restore point; the change only adds files.
2. Real iPhones and the MacBook. WebKit in CI does not draw glass blur.
3. Real device control: nothing was switched at night (D161). Service calls were checked against a mock only.
4. No calendar (I155). The day page uses prayer times.
5. The build notice was sent as quiet, not normal, because it was night.

## Resume point

Owner reviews on both iPhones, the MacBook and the tablet. After 13:00 with approval: one lamp, one Nursery lamp, one thermostat step, lock and garage. Then decide if Paper replaces HomeDeck as the default (Tier 3).
