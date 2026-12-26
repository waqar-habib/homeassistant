# 2026-12-26 PG Dash (Next) deployed (Pi 5 Terminal, 00:45 to 01:00 CST)

GREEN LIGHT from the owner (D168). Plan: `docs/superpowers/plans/2026-12-25-pg-dash-next.md`.

## Done

1. Backup `pre-pg-dash` (`4b71154d`, 787 MB, on networkpi).
2. PG Dash 3.6.0 installed from the Marketplace. File matches the reviewed SHA-256. 3.7.0 is marked skipped.
3. Wrapper `www/habib/habib-pg-dash.1.js`, 6 tests pass.
4. Dashboards `/pg-dash` and `/guest-home`. No restart; HomeDeck not touched.
5. Daily check at 09:42 (quiet) and doorbell automation. Suite `pg_dash` 9/9.
6. Doorbell steps run once by hand with the tablet offline: helper went to the camera, then to `home` after a minute.

## Changed from the plan

1. **Crash fixed (I159).** An iPhone opened PG Dash at 00:48 and Home crashed: PG Dash's phone Home cannot draw the to-do card. The card is now hidden on both iPhones; groceries are on the Family page.
2. **Check design.** A read of HA's internal storage was denied, so `tools/pg_dash_check.py` does not read it. HA passes its entity list; the script reads `dashboards/pg-dash/dashboard.json` and the installed card. A hand edit of the live page is caught by the test suite, not by the daily check.
3. Tasks 4 and 5 were built together, because the check needs the tablet helper.

## Not verified

1. PG Dash has not been seen on any screen since the crash fix.
2. The doorbell pop-up on the real tablet, and a real ring.
3. The final config was not run through PG Dash's own settings cleaner.
4. The review was done by the author, not by a second reviewer.

## Rollback

Plan section 3. Backup `4b71154d`.

## Resume point

Owner checks both iPhones and the MacBook (plan Task 6 Steps 2 and 3). Then Task 7 when the tablet is online.
