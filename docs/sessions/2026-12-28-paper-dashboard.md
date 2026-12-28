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

## Second round (01:05 to 01:45 CST): Paper 1.1.1

1. Owner review: very positive, seven revisions, all built (D170). Paper is the default page for everyone and on the kitchen tablet.
2. PG Dash leftovers removed; the doorbell still wakes the tablet.
3. Cause of the dark bar and bottom strip: Home Assistant's own header and home-indicator padding use the phone's dark theme. Paper now sets those colours while it is open and restores them.
4. Cause of the blank front door: the Ring entity is live only and has no recordings.
5. Seen on the real tablet at 01:14: Today, Doors, front door live, both photos. 19 rule tests, 28 interaction checks, 28 layouts.
6. Not verified: the iPhone app's status bar and bottom strip, and live video on an iPhone. The doorbell sheet was tested with mock data only.
7. The first WebKit run of 1.1.0 found an empty page: the first draw waited for a screen frame. The same code passed on a rerun; 1.1.1 draws at once.
8. The tablet's remote API has `evalJs`; it was used only to change Paper's page.

## Third round (06:35 to 07:10 CST): Paper 1.2.1

1. Owner reviewed 1.1.1 on the tablet ("Each change was perfect") and asked for five changes, all built (D171): Nursery reachable, favorites card, foldable cards, simpler climate card, larger text with a setting.
2. Cause of the missing Nursery: it was hidden on the tablet by a D169 choice and left out of the Lights card for everyone.
3. Found on the real tablet only: (a) a saved Rooms page hid the new Nursery card, so pages now have an `added` list; (b) Android enlarges text there by another 10%, so Today was 32 px too tall. Both fixed in 1.2.1 and seen on the tablet at 07:00, no scrolling.
4. 23 rule tests, Chromium and WebKit runs clean, suite `paper` on the live system.
5. Not verified: a real lamp switched from Paper, and 1.2.1 on the iPhones and the Mac. No device was operated.
6. No manual backup (blocked by the permission classifier earlier); every changed file is in git.

## Resume point

Owner reloads the app on both iPhones and the Mac and tries the Nursery favorite (two taps). Device tests (one Nursery lamp, one thermostat step, lock, garage) after 13:00 with approval.
