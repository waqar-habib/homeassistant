# UPDATE (2027-01-02 02:35 CST, Pi 5): tablet charging and night brightness fixed, evening lights, Paper 1.8.2 live

**Done (D190 to D193):** charging rule reads the tablet's own battery (I184); night level set before the wake, 8% and a dark page 23:00 to 06:00 (I183); sunset at 3500 K and 100%, upstairs off at 21:30; Paper 1.8.2 (one tap in the Nursery, light menu, tablet Favorites with calendar). Note `docs/sessions/2027-01-02-paper-1.8.2-kiosk-fixes.md`.
**Pi 5:** no restart. Resource at `?v=1.8.2`, `paper-home` saved, live suite 23/23. Backup `8ece5efe`. **networkpi:** not touched.
**Next step (resume point):**
1. Owner: pick the thermostat card for 1.8.3 (A recommended): https://claude.ai/artifact/QWjomoJ4jFrbvGuaVx9943. **No build before that.**
2. Claude: check the traces of the sunset run (17:41) and the 21:30 run, and the charger's switch-off at 80%; then close I184, and I183 once the owner has seen the night level.
3. Owner: I185 (Guest Room lamp, urgent notice every sunset). Still open: I179 token, I168, I28.
**Rollback:** tag `paper-v1.8.1`; automations `git revert -m 1 d070392`.
**Blockers:** none.

# UPDATE (2026-12-30 09:55 CST, Pi 5): tablet dashboard brightness by time of day

**Done (D189, I183):** Kiosk Satellite was restoring whatever brightness the dashboard had before the screensaver. New automation sets 15% from 23:00 to 09:00 and 50% by day when the screensaver ends. Note `docs/sessions/2026-12-30-tablet-night-brightness.md`.
**Pi 5:** no restart; automations and input_datetime reloaded. **networkpi:** not touched.
**Next step (resume point):** owner checks the night level after 23:00 (not yet tested on the tablet). Open: I179 (owner rotates the token), I168, I28, tablet review.
**Rollback:** delete `packages/kiosk_dashboard_brightness.yaml`, reload automations.

# UPDATE (2026-12-30 08:05 CST, Pi 5): Paper 1.8.1 live, tunnel token waits for the owner

**Done (D188):** Milo's litter box shows "Visits Today" instead of "Cleanings"; live suite 22/22, seen on the kitchen tablet. I179 prepared: helper script, steps and tests. Note `docs/sessions/2026-12-30-paper-1.8.1.md`.
**Pi 5:** no restart. Resource at `?v=1.8.1`, `paper-home` saved. Tunnel and its token unchanged. Backup `3430e614` (full, 07:37). **networkpi:** not touched.
**Next step (resume point):**
1. **Owner, I179 (GREEN LIGHT given):** rotate the token in Cloudflare, then run `python3 /config/tools/cloudflare_tunnel_token.py` in a terminal, not in the chat (`docs/tunnel-token.md`). Then Claude runs suite `tunnel` and closes I179.
2. Owner: reload the iPhones and Mac once; tablet review; I168 (My Spectrum app); I28 (remove HomeDeck or keep it disabled).
**Rollback:** tag `paper-v1.8.0`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** I179 and I168 need the owner's accounts.

# UPDATE (2026-12-30 07:34 CST, Pi 5): owner review notes, no build

**Notes only (owner's request).** Note `docs/sessions/2026-12-30-owner-review-notes.md`. No config, device or integration change.
**Owner's answers:** 1.8.0 on Waqar's iPhone looks as expected, tablet pending. I168 pending (owner). HomeDeck integration disabled (owner: paid for); removal still to decide (I28). Milo device enabled, so `sensor.milo_visits_today` can be enabled; owner approved "cleanings" to "visits" in Milo's widget (not started). I179 **GREEN LIGHT** given (not started). Design-page comment threads: "Close pending" (not HA work). 1.x wrap-up: closed complete.
**Backup update (07:37):** option A used by the owner: `ha backups new` run in the add-on prompt, backup `3430e614` complete (full, not protected). Name was the literal placeholder `pre-<change>`; use a real name per change. Standing route (A or B) still the owner's choice.
**Backup issue (I165):** refused by the permission classifier, not by settings. Options A (owner runs `! ha backups new --name "pre-<change>"`, recommended now), B (owner approves ha-mcp `ha_manage_backup` as the standing route), C (nightly backup and git tags only, small reversible changes). Owner decides.
**Ignore:** `.shopping_list.json` modified and untracked `entity_assistant/` and two `image/` folders (owner's standing rule).
**Resume point:** owner tablet test and I168 step; owner decides I28 and the backup option. On the owner's go: Milo swap and enable, then I179, then I168 checks.
**Blockers:** I168 (owner). I165 backup route (owner decision).

# UPDATE (2026-12-30 07:22 CST, Pi 5): session closed, resume at the owner's review of 1.8.0

**Session closed.** Paper 1.8.0 is live (`paper-v1.8.0`); HomeDeck checks, notices and tests are gone. Full close note: `docs/sessions/2026-12-30-paper-1.8.0.md`, section "Session close".
**Resume point:** (1) owner reviews 1.8.0 on real devices and tries the appliance controls; (2) owner decides on HomeDeck integration removal (I28) and on Milo's device (`sensor.milo_visits_today`); (3) I168 Spectrum step, then Claude checks; (4) I179 token needs GREEN LIGHT, I181 fridge filters; (5) two design-page comment threads still open (owner only); (6) 1.x wrap-up, then M31/M32 with no research before.
**Rollback:** tag `paper-v1.7.2`.

# UPDATE (2026-12-30 05:30 CST, Pi 5): Paper 1.8.0 live, HomeDeck checks removed

**Done (D185 to D187):** State of the House, new Lights page, appliances with pictures and controls, dock words, half-width date; Safari measuring fault fixed (I182). HomeDeck's check, notices and tests removed. Note `docs/sessions/2026-12-30-paper-1.8.0.md`.
**Pi 5:** no restart. Resource at `?v=1.8.0`, `paper-home` saved, live suite 22/22. **networkpi:** not touched.
**Next step (resume point):**
1. Owner reviews 1.8.0 on real devices and tries the appliance controls (tested with made-up data only).
2. I168: owner allows `ha.thehabibfam.cc` in the My Spectrum app; then Claude checks from the Pi.
3. I179: new Cloudflare tunnel token, needs GREEN LIGHT. I181: fridge filters at 15%.
4. Wrap up 1.x. Paper 2.0.0 (M31) and Habib Home features (M32) are recorded; **no research before that.**
**Rollback:** tag `paper-v1.7.2`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none. Manual backup: permission classifier (I165).

# UPDATE (2026-12-30 00:58 CST, Pi 5): Paper 1.7.2 live, 1.8.0 designs ready, Cloudflare cause found

**Done (D184):** all defects of the 1.7.1 test, widget groups and separators. Rule tests 65/65, browser suite clean, live suite 22/22; not looked at on a real screen (night). Note `docs/sessions/2026-12-30-paper-1.7.2.md`.
**Pi 5:** no restart. Resource at `?v=1.7.2`, `paper-home` saved. **networkpi:** not touched.
**Next step (resume point):**
1. **Owner, I168:** the Spectrum router's Security Shield blocks `thehabibfam.cc` at home. Allow it (or switch the filter off) in the My Spectrum app; then Claude checks from the Pi.
2. Owner approves or changes the 1.8.0 designs: `docs/superpowers/specs/2026-12-30-paper-1.8-designs.md`, `2026-12-30-state-of-the-house-design.md`. **No build before that.**
3. Recommended: new Cloudflare tunnel token (the old one appeared in a session transcript), kept in `secrets.yaml`.
4. Open: I166 (shopping sync).
**Rollback:** tag `paper-v1.7.1`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none. Manual backup: permission classifier (I165).

# UPDATE (2026-12-30, Pi 5): build list set, paused until the owner approves

**Done:** owner's answers recorded (D183), new defect I178 (Hatch in the wrong room), State of the House design proposed. Note `docs/sessions/2026-12-30-paper-build-list.md`. Docs only; live stays at Paper 1.7.1.
**Next step (resume point):** **wait for the owner's approval.** Then 1.7.x: I169, I170, I171 (dock to 6), I172, I173, I175, I177, I178. Later 1.8.0: I174 (dock words), I176 (design in `docs/superpowers/specs/2026-12-30-state-of-the-house-design.md`, to approve).
**Also open:** tasks 2 to 5 of the 1.5.3 request were never written down (owner to send them); I168 Cloudflare tunnel, read only first; Lights design (D176); I166; Kiosk Satellite base URL.
**Blockers:** none. Manual backup: permission classifier (I165).

# UPDATE (2026-12-29 23:59 CST, Pi 5): owner test of Paper 1.7.1, nine defects logged

**Done:** the owner tested 1.7.1 on an iPhone and found nine defects, logged as I169 to I177 (open). Note `docs/sessions/2026-12-29-paper-1.7.1-review.md`. Nothing built or deployed; live stays at 1.7.1.
**Pi 5:** no change. **networkpi:** not touched.
**Next step (resume point):**
1. The owner decides: categories for Add a Widget (I172), what the separator does (I173), the dock labels (I174), what State of the House should show (I176). These need answers before a build.
2. Then minor release 1.7.2 for I169, I170, I171 (dock to 6), I175 and I177. Test on phone, tablet and computer.
3. Tasks 2 to 5 of the 1.5.3 request: **paused by the owner**.
4. I168 Cloudflare tunnel check, read only first; any change needs GREEN LIGHT.
5. Open: Lights design A, B or C (D176, still wanted?); I166; Kiosk Satellite base URL back to the home address.
**Rollback:** tag `paper-v1.7.0` for 1.7.1, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none. Manual backup: permission classifier (I165).

# UPDATE (2026-12-29 23:06 CST, Pi 5): Paper 1.7.1 live, the dock can be rearranged

**Done (D182):** hold and drag in the dock, or Menu, Dock and Pages; Favorites is first and opens on every device. Dock checks 43/43 (owner: dock only, full suite skipped). Note `docs/sessions/2026-12-29-paper-1.7.1.md`.
**Pi 5:** no restart. Resource at `?v=1.7.1`, `paper-home` saved. **networkpi:** not touched.
**Next step (resume point):**
1. Owner's manual test of 1.7.0 (resizing, arranging on iPhones) and 1.7.1 (dock).
2. Tasks 2 to 5 of the 1.5.3 request: **paused by the owner**.
3. I168 Cloudflare tunnel check, read only first; any change needs GREEN LIGHT.
4. Open: Lights design A, B or C (D176, ask if still wanted); I166; Kiosk Satellite base URL back to the home address.
**Rollback:** tag `paper-v1.7.0`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none. Manual backup: permission classifier (I165).

# UPDATE (2026-12-29 22:59 CST, Pi 5): Paper 1.7.0 live, widgets resize with their content on every screen

**Done (D181):** content follows the size of its widget, finer grids, drag and resize on phones. Approved tablet pages unchanged. Rule tests 62/62, browser suite clean in Chromium and WebKit, live suite 21/21. Note `docs/sessions/2026-12-29-paper-1.7.0.md`, how it works `docs/paper-dashboard.md` sections 15.6, 15.9 and 15.12.
**Pi 5:** no restart. Resource at `?v=1.7.0`, `paper-home` saved. **networkpi:** not touched.
**Next step (resume point):**
1. Owner reloads the app on both iPhones and the Mac and tries arranging on an iPhone and resizing on the tablet (not tried by finger yet).
2. Tasks 2 to 5 of the 1.5.3 request: **paused by the owner**.
3. I168 Cloudflare tunnel check, read only first; any change needs GREEN LIGHT.
4. Open: Lights design A, B or C (D176, ask if still wanted); I166; Kiosk Satellite base URL back to the home address.
**Rollback:** tag `paper-v1.6.0`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none. Manual backup: permission classifier (I165).

# UPDATE (2026-12-29 21:39 CST, Pi 5): Paper 1.6.0 live, the standard on every screen

**Done (D180):** the tablet's design standard on phones, computers, iPad and other resolutions. Tablet unchanged (pixel check). Rule tests 58/58, browser suite clean in Chromium and WebKit, live suite 21/21. Note `docs/sessions/2026-12-29-paper-1.6.0.md`, how it works `docs/paper-dashboard.md` section 15.12.
**Pi 5:** no restart. Resource at `?v=1.6.0`, `paper-home` saved. **networkpi:** not touched.
**Next step (resume point):**
1. Owner reloads the app on both iPhones and the Mac and reviews 1.6.0 (not seen on the real devices yet).
2. Tasks 2 to 5 of the 1.5.3 request: **paused by the owner**.
3. I168 Cloudflare tunnel check, read only first; any change needs GREEN LIGHT.
4. Open: Lights design A, B or C (D176, ask if still wanted); I166; Kiosk Satellite base URL back to the home address.
**Rollback:** tag `paper-v1.5.4`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none. Manual backup: permission classifier (I165).

# UPDATE (2026-12-29 20:46 CST, Pi 5): Paper 1.5.4 is the design standard

**Done (D179):** owner accepted 1.5.4 on the tablet. Design standard written: `docs/paper-dashboard.md` section 15 and appendices, `docs/design/paper/` (the tablet's arrangement and reference pictures). I167 closed, D177 task 1 accepted. Note `docs/sessions/2026-12-29-paper-design-standard.md`.
**Pi 5:** no restart, no change to the running dashboard. **networkpi:** not touched.
**Next step (resume point):**
1. Tasks 2 to 5 of the 1.5.3 request (owner describes them).
2. I168 Cloudflare tunnel check, read only first; any change needs GREEN LIGHT.
3. Open: Lights design A, B or C (D176, ask if still wanted); I166 (shopping sync); Kiosk Satellite base URL back to the home address; optional: copy the tablet's Favorites and Climate places into `dashboard.json`.
**Blockers:** none. Manual backup: permission classifier (I165).

# UPDATE (2026-12-29 17:40 CST, Pi 5): Paper 1.5.4 live, waiting for the owner's review

**Done:** each widget on the kitchen tablet has one of three alternating shades, the page behind is one background (D178, owner GREEN LIGHT on a mockup). Rule tests 55/55, browser checks 142 with no findings in Chromium and WebKit (CI), live suite 21/21, all seven pages seen on the tablet. Note `docs/sessions/2026-12-29-paper-1.5.4.md`.
**Pi 5:** no restart. Resource at `?v=1.5.4`, `paper-home` saved. **networkpi:** not touched.
**Next step (resume point):**
1. Owner reviews 1.5.4 on the tablet and decides on the small fix 1.5.5 (I167) or puts back the original Security page.
2. **Tasks 2 to 5** of the 1.5.3 request are not described yet. Owner sends them; Claude designs, builds, tests the UI only, and deploys to `main` for review (owner's words, 2026-12-29: "All other items 2-5, pending completion of Task 1 (tablet)"). Task 1 is accepted by the owner's review step above.
3. **Cloudflare tunnel check (I168, new):** Home Assistant crashes or will not load on launch on some browsers and devices, and the external access set up may be messed up. Read-only checks first; any change to the tunnel, DNS or Access waits for GREEN LIGHT (Tier 3).
4. Also open: Lights design A, B or C (D176, planned as 1.6.0); I166 (shopping sync); Kiosk Satellite base URL back to the home address.
**Rollback:** tag `paper-v1.5.3`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none. Manual backup: permission classifier (I165).

# UPDATE (2026-12-29 15:35 CST, Pi 5): Paper 1.5.3 live, waiting for the owner's review

**Done:** task 1 of 5 (kitchen tablet, D177): pages that fill the screen without scrolling, a blank Favorites page, free widgets, banded columns, Upstairs and Downstairs apart. Rule tests 52/52, browser checks 139 with no findings in Chromium and WebKit (CI), live suite 20/20, seen on the tablet. Note `docs/sessions/2026-12-29-paper-1.5.3.md`, how it works `docs/paper-dashboard.md`.
**Pi 5:** no restart. Resource at `?v=1.5.3`, `paper-home` saved. **networkpi:** not touched.
**Next step (resume point):** owner reviews 1.5.3 on the tablet, then gives tasks 2 to 5. Also open: Lights design A, B or C (D176); I166 (shopping sync); Kiosk Satellite base URL back to the home address.
**Rollback:** tag `paper-v1.5.2`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none. Manual backup: permission classifier (I165).

# UPDATE (2026-12-29 14:43 CST, Pi 5 Claude Code): tablet answers at home; still on the screensaver

**Done:** session start checks. Tablet answers the screenshot script on the house network, so I164's "away" state is over. It showed the screensaver clock, not Paper; a wake was denied by the permission system (it read `secrets.yaml` directly, against rule 4). Note `docs/sessions/2026-12-29-resume-check.md`.
**Pi 5:** no restart, no config change, no device operated. `main` at `89249e3` plus this docs commit. **networkpi:** not touched.
**Next step (resume point):** owner taps the tablet to wake it, then Claude runs `sh tools/kiosk_screenshot.sh` and confirms Paper 1.5.2 (Home, Climate, Lights). Then owner switches the base URL back to home, picks the Lights design A, B or C (build as 1.6.0), and answers I166 (shopping sync).
**Blockers:** Paper 1.5.2 not seen on the tablet (screensaver). Manual backup: permission classifier (I165). Shopping sync unexplained (I166).

# UPDATE (2026-12-28 22:10 CST, Pi 5 Terminal): tablet away; resume at home

**Done since 21:15:** owner moved Kiosk Satellite to the external URL. Screenshots and the launch command cannot be confirmed from the Pi while the tablet is away (I164). Launch command accepted by HA at 22:06, effect not confirmed.
**Pi 5:** no restart, no config change in this stretch. `main` at `4211fda`; tag `paper-v1.5.2`. Note `docs/sessions/2026-12-28-paper-1.5.2.md`.
**Next step (resume point, at home):** (1) run the tablet screenshot and review Home, Climate and Lights; (2) owner switches the base URL back to home; (3) owner picks Lights design A, B or C, then build as 1.6.0; (4) owner answers I166 (shopping sync).
**Blockers:** tablet away with the owner (I164). Manual backup: permission classifier (I165). Shopping sync unexplained (I166).


**Done:** tablet spacing (D176): 100% text, cards as tall as their content, folded Favorites three to a row. Rule tests 42/42, browser checks 110 with no findings in Chromium and WebKit (CI), live suite 19/19. Note `docs/sessions/2026-12-28-paper-1.5.2.md`.
**Pi 5:** no restart. Resource at `?v=1.5.2`, `paper-home` saved. **networkpi:** not touched.
**Next step (resume point):** owner picks Lights design A (room list, recommended), B (lamp buttons) or C (room tiles), then build as 1.6.0. Owner answers I166 (shopping sync) and the tablet's Wi-Fi (I164).
**Rollback:** tag `paper-v1.5.1`, steps in `docs/paper-dashboard.md`.
**Blockers:** tablet is away with the owner; screenshots work only on the house Wi-Fi (I164). Kiosk Satellite now uses the external URL. Manual backup: permission classifier (I165).

# UPDATE (2026-12-28 18:35 CST, Pi 5 Terminal): Paper 1.5.1 live

**Done:** compact Favorites (design A, D175), folded by default on phones. Rule tests 42/42, browser checks 110 with no findings in Chromium and WebKit (CI), live suite 19/19. Note `docs/sessions/2026-12-28-paper-1.5.0.md`.
**Pi 5:** no restart. Resource at `?v=1.5.1`, `paper-home` saved. **networkpi:** not touched.
**Next step (resume point):** owner reloads the app on the phones and Mac and reviews 1.5.1.
**Rollback:** tag `paper-v1.5.0` or `paper-v1.4.0`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none. Kitchen tablet still not on the house Wi-Fi (I164); screenshot check of 1.5.1 when it is home. Manual backup: permission classifier (I165).
**Still open:** v2.0 soak check and tag `v2.4.0`; I153 to I157; I160.

# UPDATE (2026-12-28 18:20 CST, Pi 5 Terminal): Paper 1.5.0 live; compact Favorites waiting on the owner

**Done:** dock back on every screen size, folded prayer panel, "Scenes", two-tap icons on folded Scenes and Doors, title case, phone cards folded by default (D174). Rule tests 41/41, browser checks 105 with no findings in Chromium and WebKit (CI), live suite 19/19. How it works `docs/paper-dashboard.md`, note `docs/sessions/2026-12-28-paper-1.5.0.md`.
**Pi 5:** no restart. Resource at `?v=1.5.0`, `paper-home` saved. **networkpi:** not touched.
**Next step (resume point):** owner picks the compact Favorites design (A round buttons, recommended; B named chips), then build it as 1.5.1 and fold Favorites by default on phones. Owner reloads the app on the phones and Mac and reviews 1.5.0.
**Rollback:** tag `paper-v1.4.0`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none. Kitchen tablet still not on the house Wi-Fi (I164); check 1.5.0 there when it is home. Manual backup refused by the permission classifier (I165).
**Still open:** v2.0 soak check and tag `v2.4.0`; I153 to I157; I160.

# UPDATE (2026-12-28 17:45 CST, Pi 5 Terminal): Paper 1.4.0 live, session closed

**Done:** Menu, Show or hide pages; Energy hidden for everyone (D173). Real device tests 31 of 31 (lamps, thermostat, lock, garage), everything put back. Suite `paper` 18/18, CI green on `main`. How it works `docs/paper-dashboard.md`, note `docs/sessions/2026-12-28-paper-dashboard.md`.
**Pi 5:** no restart. **networkpi:** not touched.
**Next step (resume point):** Paper v1.5.0. Get the owner's instructions first. Owner reviews 1.4.0 on both iPhones and the Mac.
**Rollback:** tag `paper-v1.3.1`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none. The kitchen tablet is with the owner at 804 and not on the house Wi-Fi (I164, explained). Check 1.4.0 there when it is home.
**Still open:** v2.0 soak check and tag `v2.4.0`; I153 to I157; I160.

# UPDATE (2026-12-28 16:15 CST, Pi 5 Terminal): Paper 1.3.1 live

**Done:** new layout after the owner's mockups (D172), seven pages, charts, hold and two-tap safety, Shopping card fixed (I163), full documentation. Suite `paper` 17/17, CI green, seen on the kitchen tablet. How it works `docs/paper-dashboard.md`, note `docs/sessions/2026-12-28-paper-dashboard.md`.
**Pi 5:** no restart; template entities reloaded, one new sensor (`sensor.outdoor_temperature`). **networkpi:** not touched.
**Next step (resume point):** owner reloads the app on the iPhones and the Mac and reviews 1.3. Device tests after 13:00 with approval.
**Rollback:** tag `paper-v1.2.1`, steps in `docs/paper-dashboard.md` section 12.
**Blockers:** none.
**Still open:** v2.0 soak check and tag `v2.4.0`; I153 to I157; I160.

# UPDATE (2026-12-28 07:10 CST, Pi 5 Terminal): Paper 1.2.1 live

**Done:** favorites card, foldable cards, Nursery on the tablet, climate card in two floor sections, larger text with a setting (D171). Seen on the kitchen tablet. How it works `docs/paper-dashboard.md`, note `docs/sessions/2026-12-28-paper-dashboard.md`.
**Pi 5:** no restart. **networkpi:** not touched.
**Next step (resume point):** owner reloads the app on the iPhones and the Mac and tries the Nursery favorite. Device tests after 13:00 with approval.
**Blockers:** none.
**Still open:** v2.0 soak check and tag `v2.4.0`; I153 to I157; I160.

# UPDATE (2026-12-28 01:30 CST, Pi 5 Terminal): Paper 1.1.1 is the default dashboard

**Done:** owner's seven revisions (D170), PG Dash leftovers removed, suite `paper` 14/14. Paper is the default for everyone and on the kitchen tablet; HomeDeck stays in the sidebar. How it works `docs/paper-dashboard.md`, note `docs/sessions/2026-12-28-paper-dashboard.md`.
**Pi 5:** no restart. **networkpi:** not touched.
**Next step (resume point):** owner reloads the iPhone app and checks the top and bottom edges and the front door video. Device tests after 13:00 with approval.
**Blockers:** none.
**Still open:** v2.0 soak check and tag `v2.4.0`; I153 to I157; I160.

# UPDATE (2026-12-28 01:00 CST, Pi 5 Terminal): Paper dashboard live next to HomeDeck

**Done:** `/paper-home` (D169, M30), card `habib-paper` 1.0.1, suite `paper` 10/10, CI green, seen on the kitchen tablet. How it works `docs/paper-dashboard.md`, note `docs/sessions/2026-12-28-paper-dashboard.md`.
**Pi 5:** no restart, HomeDeck unchanged and still the default. **networkpi:** not touched.
**Next step (resume point):** owner reviews on both iPhones, the MacBook and the tablet (reload the app once first). Device tests after 13:00 with approval.
**Blockers:** none.
**Still open:** PG Dash leftovers (I161); front door still picture (I162); v2.0 soak check and tag `v2.4.0`; I153 to I157; I160.

# UPDATE (2026-12-26 01:00 CST, Pi 5 Terminal): PG Dash (Next) deployed next to HomeDeck

**Done:** plan Tasks 1 to 5 (D168, M29). `/pg-dash` and `/guest-home` live, PG Dash pinned at 3.6.0, daily check 09:42, doorbell automation, suite `pg_dash` 9/9. Note `docs/sessions/2026-12-26-pg-dash-deploy.md`.
**Pi 5:** no restart. HomeDeck unchanged. Backup `4b71154d`. **networkpi:** not touched.
**Next step (resume point):** owner checks both iPhones and the MacBook (plan Task 6); check the HA log for new `pg-dash-next.js` errors (I159).
**Blockers:** kitchen tablet offline (I158); blocks Task 7 only.
**Still open:** v2.0 soak check and tag `v2.4.0`; I153 to I157; HomeDeck 0.27.0 review (I160).

# UPDATE (2026-12-25 evening CST, Pi 5 Terminal): PG Dash (Next) planned, not deployed

**Done:** plan draft v0.1 `docs/superpowers/plans/2026-12-25-pg-dash-next.md` with config and wrapper (D167, M29). Liquid Glass UI v2.0 is on hold. Note `docs/sessions/2026-12-25-pg-dash-plan.md`.
**Pi 5:** no config change. **networkpi:** not touched.
**Next step (resume point):** owner GREEN LIGHT, then plan Task 1.
**Blockers:** kitchen tablet offline since 10:27 (I158); blocks Task 7 only.
**Still open:** v2.0 soak check and tag `v2.4.0`; I153 to I157.

# UPDATE (2026-12-24 13:11 CST, Pi 5 Terminal): session closed, owner leaving

**Pi 5:** no config change. "I'm Leaving" scene run at 13:12 on request (lamps off; garage still open). 12-23 Isha skip verified by trace. At 13:11: locks locked, garage open since 13:08, tablet 72%.
**networkpi:** not touched.
**Next step (resume point):** v2.0 soak check and tag `v2.4.0` (due 12-24 or 12-25); then UI v2 review and preview deploy decision. Open: I153 to I157. Download `v2-baseline` before 12-25 if wanted. Note `docs/sessions/2026-12-24-session-close-afternoon.md`.
**Blockers:** none.

# UPDATE (2026-12-24 01:07 CST, Pi 5 Terminal): Liquid Glass UI v2.0 built on a branch, not deployed

**Done:** discovery, plan v1.0 and Phases 1 to 4 on `ui/liquid-glass-v2` (pushed, `4f1f788`; CI green at `95ca805`; 145 tests; suite `ui_v2` 6/6). Note `docs/sessions/2026-12-24-liquid-glass-ui-v2.md`; full handoff, gaps and QA checklist in `docs/ux-handoff/` **on that branch**.
**Pi 5:** unchanged. No deploy, reload, restart or service call. HomeDeck byte-identical.
**networkpi:** not touched.
**Open (owner):** which calendar to connect (I155); climate "resume" script (I156); should the tablet operate lock and garage; preview deploy (Tier 2, QA checklist section 1). Older items (I153, I154, 12-23 Isha trace check) not looked at.
**Resume point:** review the CI screenshots (artifact `ui-screens`), then the gap list, then decide on the preview deploy.
**Blockers:** none.

# UPDATE (2026-12-23 18:27 CST, Pi 5 Terminal): Isha skipped for today

Owner request for 12-23 only. `script.adhan_pause` (hours 5.5) started `timer.adhan_pause`, ends 23:56 CST, and turned on `switch.adhan_pause` ("Pause Prayer"). Isha 18:47 is skipped; Maghrib (17:35) was not affected; Fajr 12-24 plays. No config changed. Note `docs/sessions/2026-12-23-isha-skip-today.md`. **Resume:** after 18:47 check `automation.adhan_isha` trace and the owner heard no adhan. **Open:** where `switch.adhan_pause` is defined (not in `packages/`).
**Blockers:** none.

# UPDATE (2026-12-23, Pi 5 Terminal): session closed, suite failures fixed

**Done:** `gh auth` scope `workflow` (owner). `validate.yml` on `main` (`402a5be`). Suite fixes merged to `main` (`bf5d932`): `kiosk_charger` 7/7, `entity_map_p3` 6/6, `voice_v0` 15/15; `glasshome` retired. I134 closed by owner (guest lamp disconnected on purpose). Note `docs/sessions/2026-12-23-suite-fixes-close.md`.
**Tablet (I153):** 3% at 11:19 today. Plug on at 11:14, 80% by 14:51. Trigger for the 11:14 switch-on is not yet checked.
**Open (owner):** I153 trigger and plug connection; I154 Hatch safety rule (`switch.hatch` is an old ID); guest lamp in two scenes; v2-baseline (`1c8635ea`) is pruned after 12-25 if it is the old backup.
**Resume point:** I153 trace check; I154 answer; then the 12-22 status list (E17 I148, HomeDeck "Turn all on" I149).
**Blockers:** none.

# UPDATE (2026-12-23, Pi 5 Terminal): stale cleanup closed

**Pi 5:** HA restarted (owner GREEN LIGHT); `config_check` valid, no errors in the log. Verified via ha-mcp after the owner rebooted it: no custom dashboards (auto-generated default only), 0 Lovelace resources, 0 themes. HomeDeck confirmed working by the owner.
**Removed:** Climate, Glass Home and Lights dashboards; Material You panel and module; Glass Home card module; Habib and Climate frontend resources; visionOS theme (HACS). Ultra and Habib repo files. Pre-change backup `4c0b0008`.
**Repo:** `main` = `b363c08` (pushed). Stale files removed in `16b2711`, config in `f12de58`.
**Branches:** only `main` and `origin/feat/networkpi-bootstrap` and `origin/feat/networkpi-monitor` remain (owner kept them). All other branches, local and remote, were deleted; SHAs in `docs/sessions/2026-12-23-stale-cleanup-branches.txt`.
**ha-mcp:** the installed add-on (`81f33d0f_ha_mcp`, v9.5.0) is the one to keep. The Marketplace "HA-MCP" integration is the same project run inside Core; it has no Supervisor access, so don't install it.
**Next step:** owner decides on the two networkpi branches. Session note `docs/sessions/2026-12-23-stale-cleanup.md`.
**Blockers:** none. Owner to-dos from 12-22 still apply: `gh auth refresh -s workflow`; download `v2-baseline` before 12-25 if wanted; guest lamp (I134).

# UPDATE (2026-12-22 23:15 CST, Pi 5 Terminal): v2.0 session closed, soak running

**Pi 5:** `v2.3.0` live on `main`; all v2.0 packages deployed; garage arrivals ON; HomeDeck "Turn all on" off. Owner confirmed HomePod, Asr, a real drive home and HomeDeck "asks first".
**networkpi:** not touched this session.
**Last completed:** owner confirmations and session summary (`docs/sessions/2026-12-22-v2-summary.md`: highlights and remaining work).
**Next step (resume point):** on 12-24 or 12-25, check logs, notices and suites after the soak, then tag `v2.4.0`.
**Blockers:** none. Owner to-dos: `gh auth refresh -s workflow`; download `v2-baseline` before 12-25 if wanted; guest lamp (I134).

# UPDATE (2026-12-22 13:48 CST, Pi 5 Terminal): v2.3.0 deployed

**Live:** all of v2.0 including queued garage arrivals, climate presence and 24 h saved setpoints, front door unlocked notice, and renames R1-R3. `input_boolean.arrival_garage_live` is **ON** (14:00, D164). Live light, scene, Nursery isolation and garage door tests passed. Entity IDs in `docs/design/backend-contract-v2.md` are now frozen. No lock or thermostat was touched. Note `docs/sessions/2026-12-22-am1-deploy.md`.
**networkpi:** not touched.
**Resume:** owner confirms the HomePod test tone was heard and that Asr 15:17 plays (else `tools/rename_map.py rollback R3`); checks the HomeDeck garage tile asks first. Then soak 2-3 days, tag `v2.4.0`.
**Blockers:** none. Pending: `gh auth refresh -s workflow`; I149 "Turn all on" still on.

# UPDATE (2026-12-22 11:40 CST, Pi 5 Terminal): v2.0 run done (daytime), v2.3.0-rc.1

**Live:** tooling, clean-up, recorder (one restart 10:14), Nursery isolation, renames R1 (91) and R2 (102), plain-English notices, presence + Evening Away timer + daylight scenes, garage left-open notice fix (I151). **Built, not deployed:** `am/garage`, `am/climate`, `am/front-door`. No device was switched or moved by Home Assistant (every diff clean). Note `docs/sessions/2026-12-22-v2-overnight.md`, status and morning list `docs/superpowers/plans/2026-12-22-status.md`. Backup `v2-baseline` `1c8635ea`.
**networkpi:** not touched.
**Resume:** owner pastes AM1 (plan section 7), puts the permissions back (revert of `06e8c65`), switches HomeDeck "Turn all on" off (I149). Then soak 2-3 days, tag `v2.4.0`.
**Blockers:** none.

# UPDATE (2026-12-22 09:52 CST, Pi 5 Terminal): Asr adhan back ON

`automation.adhan_asr` re-enabled and confirmed on. The owner applied the `.claude/settings.json` prompt edit themselves (06e8c65). Note `docs/sessions/2026-12-22-asr-on-perm-block.md`. **Resume:** owner describes the v2.0 overnight run.

# UPDATE (2026-12-21 15:12 CST, Pi 5 Terminal): Asr adhan skipped for today

Owner asked to skip Asr for 12-21. `automation.adhan_asr` turned OFF via ha-mcp (no YAML change). Other prayers unchanged. Note `docs/sessions/2026-12-21-skip-asr-today.md`. **Resume:** turn `automation.adhan_asr` back ON on 12-22, or Asr stays silent. Rollback: turn it on.

# UPDATE (2026-12-20 ~15:40 CST, Pi 5 Terminal): kiosk Stage view made usable

Owner away from tablet, GREEN LIGHT. Stage now uses the list look (5 rooms plus Climate on the first screen), Lights sections folded except Living, header clock on, duplicate scene chips removed, panel Lights row is an all-off button, "Doors and locks" row shows lock and garage state (confirm prompts on both). D131, note `docs/sessions/2026-12-20-kiosk-stage-usability.md`, backup `pre-kiosk-stage`. Suite `homedeck` 9/11, the 2 failures pre-date this (I147). **Resume:** owner reports what still annoys them; fallback is another HomeDeck view or a Habib Glass kiosk dashboard. Rollback in D131.

# UPDATE (2026-12-19 ~23:45 CST, Pi 5 Terminal): auditor spec v1.2 built

System-mapping refresh of the external auditor's spec: v1.2 PDF and DOCX in `/data/home/audit/` (private, not in git). No HA change. Note `docs/sessions/2026-12-19-spec-v12-system-mapping.md`. **Resume:** owner reviews and sends it; auditor to define E17. The garage items above (I145, I146, Maham's armed flag) are still open.

# UPDATE (2026-12-19 23:10 CST, Pi 5 Terminal): garage review, read only

1. Garage automations checked end to end (session note `docs/sessions/2026-12-19-garage-review.md`). No config, switch or door changed.
2. **Needs owner decision tonight:** `input_boolean.arrival_garage_live` is ON and `input_boolean.arrival_garage_armed_maham` is ON (stale since 12-18 13:53). Maham was Automotive, about 17 km away, at 23:08. Maham's next drive into `zone.arrival_home` opens Door A. Switch OFF or clear the flag if that is not wanted (Tier 3, GREEN LIGHT).
3. **I145:** the open rule (`mode: single`, `silent`) dropped Maham's 22:08 arrival during Waqar's run on 12-18. Fix needs GREEN LIGHT.
4. **I146:** an Apple Watch tracker was added to Waqar's person. Test `arrival_garage` 13/14 (case 9). Owner to say who added it.
5. Tests: `garage_left_open` 25/25.
6. **Resume:** owner answers 2 and 4, then GREEN LIGHT for I145.

# UPDATE (2026-12-19 16:52 CST, Pi 5 Terminal)

Owner request for today only: skip Maghrib adhan and evening lights; back to normal at 23:59 CST. Runtime only, no config edited. `script.adhan_pause` (hours 1) gives `timer.adhan_pause` finishing 17:51 CST, after Maghrib 17:33 and before Isha 18:45. `input_boolean.skip_evening_lights` ON. Other adhans stay on (`input_boolean.adhan_enabled` on). **Caveat:** the skip switch only clears itself at 03:00 CST on 12-20 (`skip_evening_lights_reset`), not at 23:59. No sunset lights run before then, so nothing else is affected. **Resume:** after 17:33 check the `automation.adhan_maghrib` trace (failed at the timer condition) and that `automation.evening_all_lights_on_at_sunset` sent its skipped notice. Note `docs/sessions/2026-12-19-maghrib-evening-skip.md`.

# UPDATE (2026-12-19 ~16:00 CST, Pi 5 Terminal)

Kiosk day screen is now a big flip clock at 80% brightness (D129, merge `4e84c78`). Day (05:00 to 23:00): motion does not clear the clock; 10 s of continuous motion wakes the dashboard (`binary_sensor.kiosk_sustained_motion`, master switch `input_boolean.kiosk_sustained_wake`); a tap always does. Night: app wake on any motion, no delay. Clock scale is now 80 (250 was a mistake, 100 fills the width; verified by screenshot with `tools/kiosk_screenshot.sh`, CLAUDE.md rule 12). Night look is weather mood at 5% (D130): owner checks it tomorrow AM; Claude then screenshots it and measures battery drain. **Resume:** owner reports look, walk-by and standing tests; chooses the night look (weather mood dim recommended, I143); Asr 15:15 adhan is the first at 0.39: check trace. Notes `docs/sessions/2026-12-19-kiosk-clock-motion.md`. Rollback in D129.

# UPDATE (2026-12-19, Pi 5 Terminal)

Adhan volume is 0.39 for all five prayers (D128, merge `c4e27a8`; Fajr already 0.39, Dhuhr, Asr, Maghrib, Isha lowered from 0.55). Suite `adhan` 10/10. No live playback test yet: the next prayer is the first run at 0.39, check the restore notice. Rollback: revert the merge and reload automations. Kiosk resume point below is unchanged. Note `docs/sessions/2026-12-19-adhan-volume-039.md`.

# RESUME POINT (2026-12-19 ~23:45 CST, Pi 5 Terminal)

**State:** Kiosk Satellite is remotely administered from here (D127, merge `3b9253a`): gateway `rest_command.kiosk_api_get/post/patch` (token in `secrets.yaml`, 90 days, daily self-test 09:50). ESPHome added by the owner (108 `*.820kiosk_*` entities, Kitchen). Applied on the tablet: camera and motion on (motion verified), analytics off, screensaver clock after 5 min at 10%, default brightness 0.5, day/night schedule (05:00 clock with motion wake, 23:00 Black, motion ignored). Voice left ON by the owner (Hey Luna, Home (local)). Assist exposure of 3 kiosk entities removed (I100). Masked settings snapshot before changes: `/data/home/kiosk-settings-before-2026-12-18.json` (not in git). **Kiosk resume (session closed for the night 2026-12-19 ~23:45 CST):** 1) check the first Black start (was due ~23:41) and the 05:00 clock start; 2) Kiosk Mode and Home Launcher last (exit gesture, PIN); 3) I143 night stage 2; 4) test voice and watch drain (I126); the 12-18 audit (D1 to D13) is a separate session, not part of the kiosk track. Notes `docs/sessions/2026-12-18-kiosk-remote-admin.md`. Rollback: PATCH old values (listed in the note), or delete the package and suite and reload.

# RESUME POINT (2026-12-18 evening, Pi 5 Terminal)

**State:** nothing changed in HA config today except the 12-18 skip (Maghrib adhan and evening lights; skip clears at 03:00). Audit and plan v0.2 are written, NOT built: `docs/audit-2026-12-18-system-audit.md`, `docs/sessions/2026-12-18-audit-and-plan.md` (decisions D1 to D13 with recommended defaults), `docs/sessions/2026-12-18-leaving-home-fix-plan.md` (F1 to F4). New issues I138 to I142, milestone M26. An anonymized case study for an external auditor is a private artifact (https://claude.ai/artifact/Xq1qSpuMSsoGsGFGwU2iiW), not in the repo. **Resume:** wait for the owner's D1 to D13 answers and an explicit GREEN LIGHT; review the external auditor's report first if it arrives. Then build on one branch per `docs/sessions/2026-12-18-session-end.md` (backup `pre-leaving-home-fixes`, check, reload, suites, notice, merge, trace check). Rollback: revert the merge and reload. Also pending: kiosk setup walkthrough paused at step 1 (`2026-12-17-kiosk-satellite-setup.md`); owner to-dos in the session-end note.

# RESUME POINT (2026-12-17 ~23:15 CST, Pi 5 Terminal)

**State:** Kiosk Satellite setup walkthrough paused at step 1 (owner pausing for the night). Nothing changed in HA or on the tablet. Owner decisions recorded: token `820kiosk`, night motion wake shows the dim clock, analytics off, motion snapshots off. Charging rule fine (30% ON path seen 16:13; 80% OFF not yet). Tablet currently on another charger; return it to the Meross plug when setup is done. **Finding:** Service shows a `microphone` foreground type (voice should be off) and daytime drain is 4 to 8 times idle (screen brightness). **Resume:** read `docs/sessions/2026-12-17-kiosk-satellite-setup.md` "Resume point": owner reports Voice Satellite toggles, in-app Permissions Manager rows (Camera, Modify system settings, Device admin, System UI guard), HyperOS autostart/Recents lock and app version; then step 2.

# RESUME POINT (2026-12-17 ~22:00 CST, Pi 5 Terminal)

**State:** Hatch in Master Bedroom. Switch `switch.nursery_hatch_brown_noise` (named "Hatch") is in Apple Home and Siri on/off works (owner-verified 2026-12-17). The HASS Bridge is include mode with an explicit entity list, so new entities need ticking there. **Resume:** nothing open for Hatch. The Nursery placement request was closed by the owner (no change, stays in Master Bedroom).

# RESUME POINT (2026-12-17 ~19:20 CST, Pi 5 Terminal)

**State:** Hatch brown noise switch live: `switch.nursery_hatch_brown_noise` (owner GREEN LIGHT). Merged to main as `7179f84`, suite `nursery_hatch` 5/5, backup `pre-hatch-brown-noise`. Tested on and off with the baby out of the room. **Resume:** none. Note `docs/sessions/2026-12-17-hatch-brown-noise.md`. Pending from earlier: the kiosk wake and sleep work from 12-16.

# RESUME POINT (2026-12-17 18:26 CST, Pi 5 Terminal)

**State:** Tonight's Isha adhan (12-17, due 18:44) is skipped by running `script.adhan_pause` for 5.5 h. `timer.adhan_pause` is active and ends 23:55 CST on 12-17, so Friday's prayers play as normal. No config changed. Note `docs/sessions/2026-12-17-isha-skip-tonight.md`. **Resume:** skip verified (owner heard no adhan at 18:44; trace `failed_conditions` at condition 1). Kiosk charging and wake work from 12-16 still pending as listed below.

# RESUME POINT (2026-12-16 late, Pi 5 Terminal)

**State:** charging rule live (D126). Tablet plugged into the Meross plug, plug switched on by the owner at 72% so the OFF path is under test: expect `switch.kiosk_charger` off at 80% (trace `automation.kiosk_charging_keep_battery_30_to_80`). ON path at 30% not yet seen. Wake sensors seen: `binary_sensor.kiosk_interactive`, `sensor.kiosk_screen_brightness` (72). `sensor.kiosk_light_sensor` still unknown, no proximity, no motion entity. **Resume:** owner checks Kiosk Satellite options in the morning (front-camera motion detection, screen control) and says when done; Claude verifies the motion entity flips, then builds sleep and wake (5 min dim clock, screen off 23:00 to 05:00, wake on motion). Check the 80% off trace first.

# RESUME POINT (2026-12-16 ~15:40 CST, Pi 5 Terminal)

**State:** kiosk charging rule LIVE (D126): plug on at 30% or less, off at 80% or more, urgent notice on failure, daily self-test 09:45. Suite `kiosk_charging` 12/12, backup `pre-kiosk-charging`. At deploy the battery was 75% and the plug off (since 12:19, not by Claude), so no action yet. **Resume:** watch the first real on at 30% (trace `automation.kiosk_charging_keep_battery_30_to_80`) and off at 80%; owner enables wake sensors after that, then kiosk sleep and wake and I100. Rollback: `input_boolean.kiosk_charging_rule` off, or revert the merge and reload.

# RESUME POINT (2026-12-16 ~10:30 CST, Pi 5 Terminal)

**State:** kiosk charger plug live: `switch.kiosk_charger` (meross_lan v6.0.4, HTTP only, System, hidden from Assist and Siri), tested on/off, suite `kiosk_charger` 7/7, D125, backup `pre-meross-lan`. Note `docs/sessions/2026-12-16-meross-kiosk-plug.md`. **Resume:** owner enables the wake sensors on the tablet; then charging rule design, sleep and wake, I100. Rollback: remove the Meross LAN integration, uninstall in HACS, restart, or restore the backup.

# RESUME POINT (2026-12-15 ~18:00 CST, Pi 5 Claude Remote)

**State:** adhan pause and skip switch cleared, both removed from the HomeKit bridge (I137 closed). All adhan and evening automations on. Note `docs/sessions/2026-12-15-adhan-skip-switches.md`. **Resume:** owner checks Isha played, deletes the leftover tiles and any Apple Home scene that set them, then the 12-12 backlog below.

# RESUME POINT (2026-12-12 ~08:15 CST, Pi 5 Terminal)

**State:** clean-up merged and live: Homeframe retired (D124, M24 cancelled), thermostat validation package deleted (I136), HomeDeck settings fixed and 0.19.4 reviewed (I135). Note `docs/sessions/2026-12-12-cleanup-homeframe-homedeck.md`. **Open for owner:** remove Home Screen icons and the TV app; guest room lamp offline (I134). **Resume:** backlog in `docs/sessions/2026-12-10-session-end.md`. Rollback: revert the merge, restore HomeDeck export or backup `pre-cleanup-homeframe-homedeck`.

# RESUME POINT (2026-12-12 ~07:45 CST, Pi 5 Claude Remote, read only)

**State:** nothing changed. Scenes and morning notices checked: `docs/sessions/2026-12-12-homedeck-scenes-notices.md`, issues I134 to I136. **Resume:** owner GREEN LIGHT for the HomeDeck settings fix (I135, needs a Pi 5 Terminal prompt) and the deletions (I136).

# RESUME POINT (end of session, 2026-12-12 ~01:15 CST, Pi 5)

**State:** all merged to `main`, live, nothing half-built. Done today: I132 thermostat stale-phone fix (D-less, GREEN LIGHT, suite 36/36, merge `623764a`); I133 HomeDeck front door tile diagnosed (accurate, confusing design) and lock icon set to HA's own (merge `643e8d3`). **Resume:** read `docs/sessions/2026-12-12-thermostat-notices-front-door.md`. Owner tests the unlocked tile tomorrow and decides the garage `cover_no_highlight`; fallback is an upstream HomeDeck request. Then the 2026-12-10 backlog.

# RESUME POINT (end of session, 2026-12-10 ~23:45 CST, Pi 5 via Claude Remote)

**State:** everything is merged to `main` and live; nothing half-built. Today: arrival fixes deployed (dark-house kitchen light, thermostat restore after away, 804 zone 150 m; I129 to I131, D121, D122), garage left-open watch, 804 unlock test, climate page, scenes. **Resume:** read `docs/sessions/2026-12-10-session-end.md` (full ordered backlog). First the watch list (next night garage arrival, next away trip, I128 owner answer, validation to 12-12), then owner picks kiosk or voice. **Lesson:** Claude Remote edits a clone, not `/config`; deploy through the Pi 5 Terminal prompt.

# Earlier (2026-12-10 ~23:15 CST): arrival fixes deployed

I129 live, I130 closed: merged, check clean, suites arrival_garage 14/14 and climate_adaptive 35/35, backup `pre-arrival-fixes`. Rollback: `git revert -m 1` of the merges + reload. Note `docs/sessions/2026-12-10-arrival-fixes-deploy.md`.

# RESUME POINT (2026-12-10 ~22:00 CST, Pi 5)

**(Superseded, now deployed) Arrival fixes: was NOT LIVE except the 804 zone (now 150 m, live). Garage kitchen light (merged) and thermostat restore (branch `feat/climate-restore-after-away`) were edited in the Claude Remote clone, which is not /config. Pi 5 Terminal must run `git pull` then `docs/prompts/pi5/2026-12-10-arrival-fixes-deploy.md`.** Note `docs/sessions/2026-12-10-arrival-fixes.md`.

# RESUME POINT (end of session, 2026-12-10 ~15:30 CST, Pi 5, read only)

**2026-12-10 evening, garage left open (I128, D120):** door sat open 12:53 to 16:26 with no alert. Built a notify-only left-open watch (15 min nobody home or night, 60 min otherwise, both phones), suite 25/25, live by reload. Cause of the stay-open not proven (one radio-remote press at 12:58). **Owner next:** ask Maham if she pressed the remote once or twice and whether the door moved; say if the thresholds are right or you want an auto-close proposal (Tier 3). Also 804 unlock test passed (I124 closed). Note `docs/sessions/2026-12-10-garage-left-open.md`.

**Latest, Aura Domu feasibility: CLOSED, CANCELLED by the owner (D119), continue with HomeDeck as planned. HomeDeck climate issue POSTED by the owner: https://github.com/rodrigo-wa/homedeck/issues/16 (I127). Next: watch it for a reply, then the queue below. Earlier detail (nothing changed on any device):** report `docs/aura-domu-feasibility.md`, note `docs/sessions/2026-12-10-aura-domu-feasibility.md`, issue I127. Verdict: Aura Domu does not fix the heat/cool range gap, HomeDeck has no white background, Aura is too new and per-user to replace HomeDeck. Recommendation: stay on HomeDeck, keep `/dashboard-climate`, file the HomeDeck issue (posted, #16), decide on the refund by 2026-12-18. **Owner next:** pick option A, B or C (report section 6), The queue below is unchanged.

# Earlier resume point (2026-12-10 ~11:30 CST)

**Where we are:** everything from this session is merged to `main` and pushed. Nothing is half-built. HA, Pi 5 and networkpi are untouched except as listed below.

**Finished this session (newest first):**
1. Noor's bedtime turns all Nursery lights off (D118). Story time unchanged.
2. Climate page `/dashboard-climate` (D114 to D117): custom card `climate-deck` v2.1.0, HomeDeck look, pastel page, HA top bar matched, heat/cool range slider, open to all users. Owner approved on his phone. HomeDeck's own climate tile is left as is.
3. Household scenes (D113), 804 arrival rebuilt with guards and watchdog (D112), garage arrival lights rolled back (D110, I123).

**Pick up next session, in this order:**
1. **Kiosk** (blocked on you): when the charger plug is installed, say "kiosk added". Then: sleep and wake (5 min dim clock, screen off 23:00 to 05:00), charging rule (plug on at 30% or less, off at 80%), front-camera wake-on-motion test, entity cleanup (I100).
2. **Voice** (after the kiosk): I125 HomeDeck mic icon does nothing (start read-only); I126 Kiosk Satellite voice satellite so the tablet can be asked questions (needs a wake word choice, leaning "Hey Luna", and a Tier 3 decision on the AI assistant login key).
3. ~~804 unlock test~~ **DONE and PASSED 2026-12-10 16:58 CST** (I124 closed). See `docs/sessions/2026-12-10-804-unlock-test.md`.
4. **Thermostats after away** (Tier 3, needs GREEN LIGHT): the away setting never restores because nothing saves it. Proposed: save before away, restore on coming home. You pick the fallback band (suggested 69 to 75 downstairs, 68 to 75 upstairs) and timing.
5. **Kiosk counted as home** (Tier 2, awaiting your go-ahead): use only Waqar and Maham for presence so "I'm Leaving" lamps get their 2 hour timer.
6. **Hatch Siri on/off switch** (Tier 2): a switch that runs the brown-noise scene on, stops on off. Check first whether `switch.hatch` is already in Apple Home.
7. **Kiosk dashboard redesign:** when you share your ideas.
8. **I122 late-return lights:** new design based on a real arrival (not the garage door), with the arrival guards and a lockout after "all off". Notice-only first.
9. Optional: HomeDeck scene strip on and retire the empty `scene.away`; expose scenes to Apple Home.

**Not in git (left alone on purpose):** `.shopping_list.json` (HA runtime), `image/` folders, `themes/visionos/` (your Liquid Glass themes, now unused by the climate page).

**Read first next time:** this section, then `docs/issues.md` (I122, I125, I126 open), `docs/decisions.md` (D110 to D118) and `docs/sessions/2026-12-10-climate-deck.md`.

---

## Bedtime all off, queue updated (2026-12-10 ~11:15 CST, Pi 5)
1. **Done (D118):** Noor's bedtime (script, HomeDeck button, Siri switch) now turns every Nursery light off, Changing Table included. Hatch untouched. Story time unchanged. Suite 5/5, live run clean (lights were already off), backup `pre-bedtime-all-off`.
2. **Owner:** kiosk charger plug WIP. (804 test since passed, 2026-12-10 16:58.)
3. **Queue for the separate session:** I125 HomeDeck mic icon does nothing; I126 Kiosk Satellite voice satellite and asking the tablet questions; kiosk sleep, wake and charging; thermostat restore after away; Hatch Siri switch; kiosk-as-home fix; kiosk dashboard redesign; I122 late-return lights.
4. **Undo:** `git revert -m 1 <merge>` and reload scripts.

## Climate deck dashboard (2026-12-10, Pi 5)
1. **Done (D115, redesigned D116):** `/dashboard-climate` is one custom card, `climate-deck` v2.1.0 (D117, pastel page, top bar colour synced): cream HomeDeck-style tiles, Figtree type, range slider with heat and cool handles, mode pills. HomeDeck's own thermostat controls stay. Open to all users. Tests: suite 9/9, unit 11/11, jsdom smoke. Backup `pre-climate-deck-card`.
2. **Owner next:** open it on phone and tablet and say what looks off (not seen on a real screen); answer whether to hide HomeDeck's own thermostat controls.
3. **Still open:** Noor's bedtime scene, kiosk charger plug ("kiosk added"), then the separate-session queue.
4. **Undo:** point the dashboard back at two plain thermostat cards; delete the resource `/local/climate_deck/climate-deck.js?v=1.0.0`.

## Household scenes live (2026-12-09 ~23:45 CST, Pi 5)
1. **Done (D113):** five scenes (Turn on lights, Turn off lights, I'm Leaving, I'm Home, Story time). Suite 8/8, merge `e6aedef`, backup `pre-household-scenes`. Noor's bedtime scene held (existing script and Siri switch).
2. **Owner next:** choose the thermostat control option; install the kiosk charger plug and say "kiosk added" (morning); decide Noor's bedtime.
3. **Then (separate session):** kiosk sleep, wake and charging; thermostat restore after away; Hatch Siri switch; kiosk-as-home fix; voice; kiosk dashboard.
4. **Undo:** `git revert -m 1 e6aedef`, reload scenes.

## 804 arrival rebuilt, live (2026-12-09 ~19:10 CST, Pi 5)
1. **Done (D112, I124):** 804 unlock mirrors the garage rule: new passive 100 m `zone.arrival_804`, Automotive check, stale-phone guard, watchdog (notify only). Suite 17/17, merge `2cd33a1`, backup `pre-804-guards`. Live switch ON.
2. **Owner next:** test at the next visit to 804; tell Claude the result (Waqar's phone often reads Unknown, so a blocked arrival is possible).
3. **Pending from the owner (not started):** climate card (heat_cool range), kiosk-as-home fix, scenes, kiosk sleep/wake/charging, kiosk dashboard ideas, I122 return lights. Questions are in the last reply.
4. **Undo:** `git revert -m 1 2cd33a1`, reload automations.

## Garage arrival lights ROLLED BACK (2026-12-09 ~18:30 CST, Pi 5)
1. **Done:** D110 automation reverted (`d4a3e28`), package and suite removed, automations reloaded. Reason (I123): owner turned lights off to leave for dinner, pressed the garage button, and all lights came back on. A garage opening is not an arrival.
2. **Open:** I122 (no lights on a late return) needs a new design with the owner: trigger on a real arrival, not the door alone. Nothing is built.
3. **Note:** the registry still lists `automation.garage_arrival_downstairs_lights_on_after_dark` as `unavailable` (orphan, cannot fire). Removing it is a deletion; owner's call.

## HomeDeck full design live (2026-12-08 ~18:00 CST, Pi 5)
1. **Done (GREEN LIGHT, D109):** Pro active. `tools/homedeck_design.py` applied; suite `homedeck` 9/9; backup `pre-homedeck-design`. No restart, no HA area or group changed.
2. **Owner next:** close and reopen the HA app, test Home, rooms, Security, Cameras, Appliances; report layout changes.
3. **Then:** Maham's phone, Kiosk Satellite (Administrator off when done), retire Homeframe and Glass Home (GREEN LIGHT).
4. **Open:** garage still unavailable after a myQ reload (I120); litter box in `error` since 15:55; front door contact reads open (I119).
5. **Undo:** `python3 tools/homedeck_setup.py restore dashboards/homedeck/config-before-design.json`.

## HomeDeck set up for daily use (2026-12-08 ~16:10 CST, Pi 5)
1. **Done (D108):** `tools/homedeck_setup.py apply` (settings before and after in `dashboards/homedeck/`), `packages/homedeck_watch.yaml` daily 03:25, suite `homedeck` 6/6. Backup `pre-homedeck-config`. No restart.
2. **Owner next:** reopen the HA app, test, buy Pro (Settings, Plan), set HomeDeck as first screen.
3. **Then:** Mobile layout if wanted, Maham, Kiosk Satellite (Administrator off when done), retire Homeframe and Glass Home (GREEN LIGHT).
4. **Open:** garage unavailable (I120).

## HomeDeck replaces Homeframe: plan drafted (2026-12-08, Pi 5)
1. **Done:** site and repo read, plan `docs/homedeck-plan.md` draft v0.1 (D107). Nothing installed.
2. **Waiting on owner:** GREEN LIGHT for install (HA restart), front door + garage on it, 804 left out.
3. **Still open:** Kiosk Satellite setup (below); climate validation to 12-12; Homeframe still running and exposed behind Cloudflare Access until retired.

## Kiosk Satellite setup started (2026-12-07, Pi 5)
1. Tablet signs in as the existing user `820kiosk` (820 Purmela). Owner: keep Administrator ON and "Local access only" OFF during setup. **Turn Administrator off and Local access only on when setup is done.**
2. Next: owner installs the app (voice off, node `kitchen-kiosk`) and says "kiosk added". Then Claude files the entities (I100). First page: `lights-basic`.
3. Homeframe boards parked (owner finds the model confusing); sidebar fixed (I117).

## Homeframe Living Room board built (2026-12-07 ~21:00 CST, Mac)
1. **Done:** Living Room board published (lights, Downstairs thermostat, HomePod) and set as Waqar's home board. No light switched, theme unchanged, no HA config changed.
2. **Owner next:** on the iPhone, open the board, check that the lights tile opens four lamps, and look at the layout. Say if the theme should change.
3. **Open:** I118 (thermostat tile not shown on the board face). Then the other room boards, Maham's account and the TV (M24).
4. Note `docs/sessions/2026-12-07-homeframe-golive.md`. Rollback: remove tiles under Rooms > Living Room and publish; set Home board back to none.

## Thermostat validation week (2026-12-07 ~00:40 CST, Pi 5)
1. **Done:** `packages/climate_validation.yaml` (notices only): pass/fail after the away or coming-home action, daily 12:15 report to 12-12. Suite `climate_adaptive` 32/32. Backup `pre-climate-validation`.
2. **Done (GREEN LIGHT A, D106):** cold days use heat/cool 68 to 78; only a 75+ day picks cool. Nothing changes while someone is home. Backup `pre-climate-cold-band`.
3. **Next:** read the first check notices; delete the validation package after 12-12; then Homeframe room boards (below).

## Homeframe live, remote verified (2026-12-07, Pi 5)
1. **Done:** Homeframe v0.2.0 fresh install; `home.thehabibfam.cc` behind Cloudflare Access (PIN + passkey), cellular verified, Home Screen icon. Watch + suite `homeframe` 13/13 (`9e55da4`). `dashboard.thehabibfam.cc` route deleted.
2. **Resume here (new session):** Homeframe room boards, Living Room first (I116). Tile table in the session note under "Resume point". Then Maham's account and the TV (M24).
3. **Claude next:** first real 804 arrival; evening lights trace.
4. **Themes:** `mushroom` deleted, Material You removal committed. `themes/visionos/` kept (untracked): two user profiles use its "Liquid Glass" theme; owner decides. `.shopping_list.json` stays as is (iCloud grocery sync). Note `docs/sessions/2026-12-07-homeframe-golive.md`.

## 804 live, dashboards fixed, I112 closed (2026-12-06, Pi 5)
1. **Done (owner GREEN LIGHT):** 804 arrival unlock is LIVE (`arrival_804_live` on, backup `pre-804-live`; rollback: switch off). Lights and Glass Home dashboards follow the renames. I112 closed (clean-up ran 04:30 CST, 6/6).
2. **Next:** watch the first real 804 arrival (notice and trace); sunset trace; owner: Homeframe boards and Apple Home rooms (I116).

## Entity map P3 + P2 done, 804 notices fixed (2026-12-06, Pi 5): owner updates Homeframe and Apple Home
1. **Done (owner GREEN LIGHT):** I90 notices (per-person guard, clearer text, still dry run, door never touched); P3 renames (17 IDs, consumers, 8 group helpers, `habib-wh-next`); P2 (HomeKit bridge 35 named entities, Assist groups). Tests green: `arrival_804_notices`, `entity_map_p3`, `entity_map_p2`, `voice_v0`, `evening_outdoor`.
2. **Owner next (I116):** update Homeframe with `docs/design/entity-renames-2026-12-06.md`; in Apple Home reassign rooms and names for the lamps that came back as new accessories. `glasshome` suite fails until then.
3. **Claude next:** sunset trace tonight; I112 check after 04:30 CST; optional retire of the two old scenes (GREEN LIGHT).
4. **Rollback:** backups `pre-804-notices`, `pre-entity-map-p3`, `pre-entity-map-p2`; `git revert -m 1` of merges `658c2b0`, `ce2bbbc`, `4681b97`. Session note `docs/sessions/2026-12-06-entity-map-p3-p2-804.md`.

## Entity map P1 + P4 done, I113 closed (2026-12-06 ~02:15 CST, Pi 5): P3 and P2 wait on owner timing
1. **Done (owner GREEN LIGHT):** I113 fix (porch and driveway stay on); P1 structure (Outside floor, system areas, labels, 10 room/floor/indoor light groups, 2 plug lamps enabled); P4 evening lights by label `evening` (13 lamps) and `away` (4 lamps). Backup `pre-entity-map-p1`. Note `docs/sessions/2026-12-06-entity-map-p1-p4.md`. I110, I111, I113, I97, I98 closed.
2. **Held on purpose:** P3 (ID renames) and P2 (named Siri/Assist lists). Homeframe boards the owner is building use today's IDs; a rename would break them. Owner chooses timing.
3. **Claude next:** after 04:30 CST backup clean-up check (I112, suite `backup_cleanup` 5/6); sunset trace tonight (evening lights by label: 13 lamps on, Nursery stays off; porch and driveway stay on after everyone leaves).
4. **Rollback:** `git revert -m 1 16ab0dc` + reload; or restore `pre-entity-map-p1` (6ea4f062). Groups and labels are removable in the UI.

## Claude Remote always-on servers (2026-12-06 01:25 CST, Pi 5): done, I115 closed (D105)
1. **Done:** four servers (`rc-budgeter`, `rc-hijrah`, `rc-homeassistant`, `rc-resume-agent`) up, survive an add-on restart, and a new session in `/data/repos/homeassistant` answered from the Claude app.
2. **Check any time:** `cd /data/repos/homeassistant && git pull -q && sh scripts/rc-check.sh` in the Remote terminal (read only).
3. **Rollback:** restore the old `run.sh` (saved in the Terminal scratchpad only), `ha store reload`, `ha addons rebuild local_claude_remote`.

## Claude Remote API fix (2026-12-06 ~00:25 CST, Pi 5): option A applied (I114)
1. **Done (owner GREEN LIGHT):** `homeassistant_api: true` and `hassio_api: true` added to the Claude Remote add-on (`/addons/claude_remote/config.yaml`, not in git), rebuilt twice; Supervisor shows both True. Role left at default.
2. **Verified by owner:** both curls return 200 from Claude Remote (I114 closed). The ha-mcp URL step is no longer required.
3. **Claude next:** after 04:30 CST check I112 (backup clean-up, repair cleared). I113 fix waits for GREEN LIGHT.
4. **Rollback:** delete the two config lines, `ha store reload`, `ha addons rebuild local_claude_remote`.

## Live API check + porch finding (2026-12-06 00:15 CST, Pi 5, read only): I113 open
1. **API works** in this session (add-on token, Core proxy 200; ha-mcp tools load). No fix needed. Note `docs/sessions/2026-12-05-live-api-access.md`.
2. **Porch/driveway cause (I113):** sunset ran fine at 17:29, then `Evening: lights off when everyone has left` turned both off at 20:40 (its "not Porch" exclusion is the old Matter light). Driveway also went off at 17:45:57 from outside HA (unknown). I96 closed.
3. **Owner next:** GREEN LIGHT or comment on the I113 fix (Tier 2); say if the 804 "would unlock" notice came at about 20:32.
4. **Claude next:** after 04:30 CST check the backup clean-up (I112), `ha resolution info`, suite `backup_cleanup`.

## Supervisor token repair (2026-12-05, Pi 5): backup clean-up moved to the socket (I112)
1. **Done:** `tools/backup_cleanup.py` uses `SUPERVISOR_SOCKET` inside Core (no token). On `main`. Note `docs/sessions/2026-12-05-supervisor-token.md`.
2. **Claude next:** after the 04:30 run on 2026-12-06, check the trace, rerun the `backup_cleanup` suite (was 5/6, one old backup pending), confirm the repair cleared, close I112.
3. **Blockers:** none.

## Porch and 804 check (2026-12-05, Pi 5, read only): OPEN (I110, I111)
1. **Done:** code on `main` checked. Porch/driveway use the `*_tp` switches. 804 is in dry-run (`input_boolean.arrival_804_live` OFF since I104), so it does not unlock by design. Live traces could not be read: Supervisor token gets 401 from Core API in this session. Nothing changed. Session note `docs/sessions/2026-12-05-porch-804-check.md`.
2. **Owner next:** say what the porch notice or switch showed, and whether the 804 "would unlock, nothing unlocked" notice arrived. Owner decides on 804 live (Tier 3).
3. **Claude next:** restore live API access, read the sunset and arrival traces, close I110/I111. Close I96 after tonight's sunset run.

## Homeframe chosen, go-live planned (2026-12-05, Mac, D104, M24)
1. **Decision:** Homeframe replaces Glass Home 2.0 (D104 supersedes D103) on both iPhones and the living room TV. Kitchen tablet: Kiosk Satellite only, no Homeframe (owner) (Onn, Google TV). Compared 1:1 with the GlassHome app: Homeframe has a TV app, is open source and free with Cloudflare; GlassHome needs Pro ($39.99) for a Cloudflare address. Owner GREEN LIGHT: "set up Cloudflare + Homeframe".
2. **Remote:** `home.thehabibfam.cc` on tunnel `ha-pi5` to `192.168.1.36:8095`, Cloudflare Access (email PIN) created first.
3. **MCP:** Homeframe's MCP server reads boards but cannot edit them in v0.2.0; owner builds boards, Claude reads.
4. **Next:** Pi 5 runs `docs/prompts/pi5/2026-12-05-homeframe-golive.md`; owner follows `docs/homeframe-setup.md` Parts B, C, E (phones and TV). Glass Home 2.0 and Lights stay as fallback; Glass Home removal after a week (Tier 3).
5. **Owner notes:** `habib-wh-next` and `glass-demo` were hidden from the sidebar by the owner on purpose (no action). Round-2 dashboard revisions move to Homeframe in a dedicated session.
6. **Still open from before:** entity map decisions, U2, I90 decision, V1, V2a, I96 trace, climate traces after first both-away.

## Glass Home go-live (2026-12-05 ~02:00 CST, Pi 5): LIVE (D103, M23 done)
1. **Live:** `/glass-home` (Glass Home, 14 views) and `/lights-basic` (Lights, native safety net) in the sidebar. card-mod v4.2.1 installed. Restart done after backup `pre-glasshome-mvp` (bd3b8685).
2. **Fixes:** stale Matter porch id removed (`cf1bba1`); Glass Home alerts template error fixed (merge `d10239f`).
3. **Tests:** glasshome 9/9 (build notice sent), prayer_voice 32/32, voice_v0 15/15, arrival_garage 10/10. No light switched.
4. **Owner next:** open both in the HA app (clear the app cache once if unstyled); quickstart `docs/glasshome-quickstart.md`. Check why `habib-wh-next` and `glass-demo` now show `show_in_sidebar: false`.
5. **Rollback:** use Lights if Glass Home fails; full: revert D103 + `d10239f` + `cf1bba1`, check, restart, or restore `pre-glasshome-mvp`. Note `docs/sessions/2026-12-05-glasshome-golive-parked.md`.

## Glass Home phone dashboard MVP (2026-12-05 ~01:45 CST, Mac, D103)
1. **Built and on main, not live yet:** Glass Home at `/glass-home` + native safety net **Lights** at `/lights-basic` (`1a8747d`, docs `0961158`). Chosen over Homeframe: it works on `ha.thehabibfam.cc` with no tunnel change.
2. **Pi 5 next (owner GREEN LIGHT incl. one restart):** run `docs/prompts/pi5/2026-12-05-glasshome-mvp.md` (sent to the Pi 5 session). Do not toggle lights at night.
3. **Owner next:** `docs/glasshome-quickstart.md` (open, set as the phone's default, feedback for round 2).
4. **Paused by owner:** U2, I90 804 decision, V1, V2a, entity map, I94, I85.
5. **Rollback:** revert `1a8747d`, check, restart; or backup `pre-glasshome-mvp`.

## Garage stale-phone guard (2026-12-05 ~01:00 CST, Pi 5)
1. **Done (I108, owner GREEN LIGHT):** garage opens only if the previous location fix is 30 min old or less. Backup `pre-garage-stale-guard` (6d2d5d1c). New suite `arrival_garage` 10/10. Maham's location fixed by owner (Always).
2. **Rollback:** revert the merge + reload, or restore the backup.

## Session end (2026-12-05 ~00:05 CST, Pi 5): tablet fix, backups, adaptive thermostats live
1. **State:** Core 2026.12.0, OS 18.5, no repairs. Tablet removed from Waqar's person (I104 fixed); 804 auto-unlock OFF. Adaptive climate v0.2 merged (`6f37acd`, tests 26/26); old away_climate removed. 48 old backups deleted (17.68 GB). networkpi untouched.
2. **Backups:** daily clean-up live after the 00:08 restart (`419b2ff`, tests 6/6). I107 closed. All suites green after the restart.
3. **Claude next:** after the first real "both away", check the climate traces (write path, no self-hold). Then the I96 sunset trace and U2.
4. **Owner next (AM):** fix Maham's iPhone location reporting; optional: turn off location in the tablet's Companion app; 804 auto-unlock stays OFF until you decide (I90).
5. **Rollback:** climate: `git revert -m 1 6f37acd` + reload, or restore `pre-climate-adaptive`. Tablet: add `device_tracker.kiosk` back to the person.

## Review (2026-12-04 ~23:20 CST, Pi 5, read only): garage, away climate, backups
1. **Root cause found (I104, urgent):** the counter tablet's tracker is attached to Waqar's person, so HA marks him Home whenever the tablet reports. Caused the far-away garage notices, the 2026-12-02 silent miss (I105) and most of I90 to I92. The 804 unlock rule is still LIVE and can fire on these flips.
2. **Away climate (I106):** acts when either person leaves (as built). Maham's iPhone silent since 12:59 CST.
3. **Backups (I107):** GREEN LIGHT given; 48 old manual backups deleted (17.68 GB). Daily job on `feat/backup-cleanup`, waiting for a restart GREEN LIGHT, then merge.
3b. **Climate:** owner answers in: both-away only, no notice for one away, phone/app changes also win, cold + coming home heats if indoor below 68, heat/cool always 68 to 78, self-checks while away. Draft v0.2 sent; waiting for GREEN LIGHT (Tier 3).
4. **Owner next:** GREEN LIGHT for (a) tablet off Waqar's person + 804 live OFF, (b) one HA restart, (c) climate v0.2; see in `docs/sessions/2026-12-04-geofence-climate-backups-review.md`.
5. **Claude next:** build after answers; nothing changed tonight.

## Session end (2026-12-04 ~22:58 CST, Pi 5): prayer answer fixes U1b live (I102, I103 closed)
1. **State:** Pi 5 up. `fix/prayer-voice-u1b` merged (`020841e`): passed prayers now count down to tomorrow; "what time is Dhuhr tomorrow" answered. Tests `prayer_voice` 32/32, `voice_v0` 15/15 (new spoken "tomorrow" case). Backup `pre-prayer-voice-u1b`. networkpi untouched.
2. **Owner next:** retest "how much time till Fajr" late at night, and "what time is zuhr prayer tomorrow" typed and spoken.
3. **Claude next:** unchanged from the section below (I96 sunset trace, U2, V1 after "kiosk added", V2a after the API key GREEN LIGHT).
4. **Blockers:** none new. I90 804 switch still urgent (Tier 3).
5. **Rollback:** `git revert -m 1 020841e` + reload, or restore `pre-prayer-voice-u1b`.

## Session end (2026-12-04 ~10:10 CST, Pi 5): U1 + V0a built, test pipeline live (D101)
1. **State:** Pi 5 up. Built and merged:
   - U1 prayer answers (`1fda832`);
   - V0a local voice basics (`861f4d9`): 36 exposed entities, Speech-to-Phrase + Piper, "Home (local)" preferred.
   Tests: `prayer_voice` 27/27, `voice_v0` 14/14. Both build notices sent to Waqar. networkpi untouched.
2. **New rules (CLAUDE.md 10-11):** every build runs `python3 tests/ha/run.py <feature> --notify` before merging; every feature notifies Waqar on build and on failure.
3. **Claude next:** 17:29 CST sunset trace (I96); then U2 (Siri Shortcut steps for the owner); V1 after "kiosk added"; V2a after the API key GREEN LIGHT.
4. **Owner next:** type "what's the next prayer" in Assist on the iPhone; U2 HomePod test; entity map decisions; kiosk; **I90 804 switch (urgent, Tier 3)**.
5. **Blockers:** none for U2. V2a needs an Anthropic API key + spend limit (Tier 3).

## Voice LLM agent draft v0.3 (2026-12-04, Pi 5, read only, D99)
1. **Done:** Vatra rejected (D99). V2 "Ask" pipeline designed in `docs/voice-plan.md` ("V2 detail: LLM agent"): wake word 2 → Whisper → Claude Haiku 5.5 (prefer local intents) → Piper; the exposure list is the safety boundary. Note `docs/sessions/2026-12-04-voice-llm-agent.md`.
2. **Blocked by V0:** I95 exposure clean-up and I99 STT/TTS.
3. **Owner next:** provider/model, STT, wake word 2, spend limit; GREEN LIGHT V0, then V2a (API key = Tier 3). Also v0.4: GREEN LIGHT U1 (prayer answers package, Tier 2, can ship before V0) and the U2 Siri Shortcut test on a HomePod. Goal widened (D100): v0.5 puts a "Hey Siri, ask home" Shortcut first; model picked by test; $10 monthly limit proposed.

## Vatra add-on feasibility (2026-12-04, Pi 5, read only): rejected by owner (D99)
1. **Done:** full code read of RazvanR1/Vatra v2.11.3 + live ha-mcp audit. Nothing installed, no HA change. Note `docs/sessions/2026-12-04-vatra-feasibility.md`.
2. **Why skip:** agents/Jarvis need an LLM (none here; Pi 5 CPU too slow); habit learning counts Siri/Apple Home actions as human; Jarvis ignores Assist exposure (undoes I95); defaults are Bucharest time and 16-26 temperature limits; habits are written to `automations.yaml` outside the tier rules; P3 renames would orphan its memory; project is 4 weeks old, one maintainer, admin token.
3. **Owner next:** accept or reject; pick alternatives (habit review via ha-mcp, native guard + `alert:`, LLM agent in the voice pipeline).

## Session end (2026-12-04 09:05 CST, Pi 5): voice plan v0.2, Siri stays
1. **State:** Pi 5 up, no HA config changed since the outdoor fix (I96, merged). networkpi: no work this session part (see older sections for its state).
2. **Last completed:** voice plan v0.2 with the Siri pivot (D98) and wake word options; note `docs/sessions/2026-12-04-voice-plan.md`.
3. **Claude next:** at about 17:29 CST read tonight's sunset trace (both `*_tp` switches on, no failure notice), close I96. Then "kiosk added" steps.
4. **Owner next:** wake word after the Maham trial ("Hey Luna" or "Luna"); step 2 of the pivot; GREEN LIGHT V0; entity map decisions; kiosk install answers.
5. **Blockers:** voice needs STT/TTS (I99) and Assist clean-up (I95). Older open: 804 arrival switch (I90, urgent, Tier 3).

## Voice plan draft v0.2 (2026-12-04, Pi 5, read only): HA voice alongside Siri
1. **Pivot (D98):** Siri stays; HA voice runs next to it; V4 (Siri off) parked.
2. **Done:** plan `docs/voice-plan.md` (V0 ready, V1 kitchen pilot, V2 open questions, V3 more rooms). Owner step 1 answered: separate HA wake word works like "Hey Siri"; recommended "Hey Jarvis" (backup "Hey Luna"), custom models possible; Siri cross-trigger test in the pilot. Correction to I100: a satellite must sit in its room area for room-aware commands; only its screen and LED entities go to System and stay unexposed.
3. **Owner next:** wake word leaning "Hey Luna" or "Luna", deciding after Maham tries them; next numbered steps of the pivot; GREEN LIGHT V0 (Assist clean-up, Speech-to-Phrase + Piper, new pipeline; Tier 2).

## Kiosk Satellite on the Redmi Pad 2 (2026-12-04, Pi 5, read only): owner installs today
1. **Done:** repo and docs reviewed; brief + install checklist https://claude.ai/artifact/2KZdgyMdLSZUgdUpoDFars (copy `docs/design/kiosk-satellite-v0.1.html`). Note `docs/sessions/2026-12-04-kiosk-satellite.md`. Replaces Fully Kiosk (D97).
2. **Blockers for voice:** no STT/TTS in the Assist pipeline (I99); Assist exposes appliances (I95). Install with voice off.
3. **Owner next:** install per the checklist; say "kiosk added"; answer room, token, speech engine, Assist clean-up, Companion app, kiosk page.
4. **Claude next:** device in its room area (I100 corrected), screen and LED entities to System and unexposed, entity hide/exclude, out of bridge and Assist (I100), verify; then the speech engine (Tier 2) and Assist clean-up.

## Entity map draft v0.1 + outdoor fix (2026-12-04, Pi 5)
1. **Done:** full registry review. Root cause of "turn on kitchen" hitting appliances: the HomeKit Bridge sends every switch to Apple Home (oven Sabbath mode = "Oven Clock Light"), and Assist exposes 72 entities (I94, I95). Draft v0.1 redesign: rooms hold lights and sensors only, system areas, room/floor/outdoor light groups, renames, voice lists, guardrails, Zigbee plan. Artifact https://claude.ai/artifact/TP4GtzoiZUxrbWrvQUjWN4, copy `docs/design/entity-map-v0.1.html`. Note `docs/sessions/2026-12-04-entity-map.md`.
2. **Fixed (Tier 2, I96):** outdoor sunset/sunrise automation used the old switch IDs. Backup `pre-outdoor-entity-fix` (7cc44bad), branch `fix/outdoor-entity-ids` (`29caa67`), merged to `main`. Sunrise check skipped (owner turned the lights off by hand); **Claude next: read tonight's sunset trace** (about 17:29 CST, both `*_tp` on, no failure notice).
3. **Owner next:** answer the 8 decisions in the draft. P1 (structure, Tier 2) on approval; P2 (voice lists) and P3 (ID renames) need a GREEN LIGHT. Hold the GlassHome build until P3 is decided.
4. **Claude next:** P1 after approval; then P4 (evening by label, I97).

## GlassHome dashboards (2026-12-04, Pi 5, read only): build sheet ready, owner builds in the UI
1. **Done:** GlassHome add-on (v1.5.1, port 3123, already installed and signed in) studied. Its dashboards are UI-only (own SQLite), so Claude wrote a build sheet: Home (Waqar) and Lights (Maham, version A Area tiles vs B lamp tiles), plus Maham's access settings. Artifact https://claude.ai/artifact/Fs3J7PgEdiL5EbJTUTBZxR, copy `docs/design/glasshome-build.html`. Note `docs/sessions/2026-12-04-glasshome-dashboards.md`. No HA change.
2. **Owner next:** build both dashboards from the sheet; invite Maham as a Local account; report problems.
3. **Claude next:** HA cleanups the owner picks (scenes pointing at 2 missing lights, unassigned 804 lock/Hatch, odd names, room light groups, next-prayer sensor). Tier 2.
4. The geofence items below are still open (804 switch is the urgent one).

## Geofence validation (2026-12-03, read only): 804 lock urgent, garage fixes proposed
1. **Done:** validated the geofenced automations from the recorder (read only). Nothing changed. Findings in `docs/sessions/2026-12-03-geofence-validation.md`, issues I90 to I93.
2. **Urgent, owner decision:** `input_boolean.arrival_804_live` has been ON since 2026-11-25. 13 of 16 arrival runs unlocked the 804 door, some on bad location fixes. Switch it OFF (Tier 3, needs GREEN LIGHT). Owner to say who turned it on.
3. **Garage cause (likely):** Waqar's phone reports 100 m GPS accuracy on 12 of 17 runs (rule needs under 50 m). Maham's reports 3 to 5 m and her runs work. Check iOS Precise Location and Always for the Home Assistant app on Waqar's phone.
4. **Owner answers needed:** 804 switch; garage live switch; notices to both phones or own phone only; compare notice times with the run times in the session note.
5. **Claude next (after GREEN LIGHT):** rule changes in `packages/arrival_garage.yaml` and `packages/arrival_804_lock.yaml` (Tier 2 with backup `pre-geofence-fix`, `ha core check`, reload, verify traces).
6. **Note:** the Pi 5 is ON (HA answered and the recorder has data to 2026-12-03 09:08 CST). The Pi 5 OFF section below is out of date.
7. Rollback: nothing changed in this session.

## Pi 5 shutdown (2026-12-02, owner GREEN LIGHT)
**Pi 5 is OFF.** Owner shut it down. To resume: power it on physically; HA starts on its own. Then check `ha core check`, the networkpi DNS watch automations and the tunnel. Session note `docs/sessions/2026-12-02-pi5-shutdown.md`.
## networkpi powered off (2026-12-02, owner GREEN LIGHT): AdGuard down until power-on
1. **Done:** owner GREEN LIGHT to run `sudo shutdown -h now` on networkpi. Run after this note was pushed. AdGuard Home is down, so the router falls back to the public secondary (ads return on all clients).
2. **Owner next:** power networkpi back on physically (plug in or press the power button). Then SSH/Pi Connect and `systemctl is-active adguardhome`; expect active.
3. **Claude next (resume point):** after power-on, rerun the ACL prompt `docs/prompts/networkpi/2026-12-02-adguard-config-acl.md` from step 0 once `acl` is installed.
4. Rollback: the owner powers on networkpi (no remote power-on).

## AdGuard config ACL (2026-12-02, networkpi, I89, D96): stopped at preflight, `acl` package missing
1. **Done:** `git pull` to `36e9f6e`. Preflight only: `sudo -n true` works, `systemctl is-active adguardhome` active, `/opt/adguardhome` still `drwx------ adguard`. No ACL set, no file changed. Note `docs/sessions/2026-12-02-adguard-config-acl.md`.
2. **Owner next:** install the `acl` package on networkpi (Pi Connect: `sudo apt-get install -y acl`). Then say so.
3. **Claude next (resume point):** rerun `docs/prompts/networkpi/2026-12-02-adguard-config-acl.md` from step 0, then its step 1 setfacl pair (GREEN LIGHT covers those two only).
4. Rollback: none (no change made).

## AdGuard config ACL prompt ready (2026-12-02, Mac, D96, I89): owner GREEN LIGHT given, not yet run
1. **Done:** owner chose the ACL option (D96) and gave a GREEN LIGHT scoped to two `setfacl` commands on networkpi. Prompt `docs/prompts/networkpi/2026-12-02-adguard-config-acl.md` (ACL, checks, rollback, then the config backup script). It does not cover sudoers edits, package installs or AdGuard restarts.
2. **networkpi next:** `git pull; read docs/prompts/networkpi/2026-12-02-adguard-config-acl.md; run it`.
3. **Open:** off-device copy of the config (owner choice); router-path diagnosis prompt (Tier 0) not yet written.

## AdGuard config backup (2026-12-02, networkpi, I89): stopped at step 0, owner read decision needed
1. **Done:** `git pull` to `5ef555a`. Prompt `docs/prompts/networkpi/2026-12-02-adguard-config-backup.md` run for step 0 only. `/opt/adguardhome` is `drwx------ adguard`, so `AdGuardHome.yaml` is not readable by `claude`. Stopped per the prompt; no copy, script or timer. Note `docs/sessions/2026-12-02-adguard-config-backup.md`.
2. **Owner next:** pick a read path for the config (ACL or chmod on the file, a narrow sudo copy rule, or a copy in Pi Connect). Also check `ls -l /etc/sudoers.d/`: `sudo -n -l` suggests the `claude-sudo` draft (ALL, rm excluded) is already live.
3. **Claude next (resume point):** after the choice, rerun step 0 (`test -r`), then step 1 (`backup-config.sh` on `feat/networkpi-adguard-backup`, Tier 2). Step 2 off-device copy still needs an owner choice.
4. Rollback: none (no change made).

## AdGuard validation (2026-12-02, Mac, I87, I88, D95): leaks fixed, monitoring and backup prompts written
1. **Done:** Mac, Xiaomi tablet and owner's iPhone block ad domains. Router: primary `192.168.1.39`, secondary `94.140.14.14` (kept, D95); networkpi address confirmed fixed. iPhone leak was Connectivity Assist (DNS over cellular); Zscaler web proxy is off and untouched. iPhone back on Automatic DNS. Router-forwarded queries are not seen by AdGuard Home (blocking likely by the public AdGuard DNS). Note `docs/sessions/2026-12-02-adguard-validation.md`.
2. **Done (Pi 5, 2026-12-02):** networkpi DNS watch added. dnsip `sensor.example_com` (resolver 192.168.1.39), ping `binary_sensor.192_168_1_39`, automations `networkpi_dns_down` and `networkpi_dns_recovered` in `packages/networkpi_watch.yaml`. Backup `pre-networkpi-dns-watch` (e9858e30). Down path not yet fired (AdGuard not stopped); notice delivery to Waqar not tested live. Session `docs/sessions/2026-12-02-networkpi-dns-watch.md`.
3. **networkpi next (Tier 1-2):** `git pull; read docs/prompts/networkpi/2026-12-02-adguard-config-backup.md; run it` (local dated config copy; off-device copy needs an owner choice).
4. **Owner next:** test Maham's iPhone (`http://doubleclick.net`, check Connectivity Assist if it loads).
5. **Open, Tier 3 (GREEN LIGHT needed):** AdGuard Home as DHCP DNS, stricter blocklist (HaGeZi Pro or OISD Big), optional `googlesyndication.com` rule, DNSSEC state (D72 vs ON). Backlog: UPS, SSD or log2ram for networkpi, failover test (decisions.md).
6. **Rollback:** router secondary back to `1.1.1.1`.

## AdGuard back up (2026-12-02, networkpi, I86): fixed and enabled at boot; owner to confirm clients
1. **Found:** owner reports no ads blocked. networkpi rebooted 07:02:52 CST. `adguardhome.service` is inactive and disabled (never enabled at boot), so nothing listens on :53. The router's primary DNS (`192.168.1.39`, stage 4) times out and clients fall back to the public secondary. Firewall fine. Cause of reboot unknown (journal not readable by `claude`).
0. **Fixed 2026-12-02 (owner GREEN LIGHT):** `systemctl enable --now adguardhome` run by Claude. Active, enabled, :53 and :3001 listening, ad domains return 0.0.0.0. **Owner next:** reconnect Wi-Fi on a device, open `http://192.168.1.39:3001` and confirm it shows in the query log. Items 2 and 3 below are partly superseded (service step done).
2. **Owner next (Pi Connect, networkpi terminal):** `sudo systemctl enable --now adguardhome`. Then `sudo journalctl --list-boots` and `sudo journalctl -b -1 -u adguardhome | tail -50` (reboot cause; paste the tail to Claude). The Mac stays on Automatic DNS (D94); do not set it to `192.168.1.39`. Check the Mac still resolves.
3. **Claude next (read only):** verify `:53` and `:3001` listen and the service is active. Stage 2 and 4 stay as they are; stage 4 is not reopened.
4. Rollback: owner sets router DNS back to Spectrum DNS (one change). Session note `docs/sessions/2026-12-02-adguard-down.md`.

## Adhan fix (2026-11-30 ~22:55 CST, Pi 5, I85): fixed and tested
1. **Done:** `adhan_play` skips volume_set within 0.05 of target, volume/play errors non-fatal, ungated stop step, new `adhan_error_notice` (urgent to Waqar). Tests 0.53 and 0.23 both passed. Backup `pre-adhan-volume-fix`. Note `docs/sessions/2026-11-30-adhan-volume-fix.md`.
2. **Claude next:** read the Isha and Fajr traces; failure notice not yet seen live. Rollback: restore the backup or revert the merge.

## Adhan failing since 2026-11-28 (2026-11-29 17:40 CST, Pi 5): no adhan plays
1. **Done:** diagnosed; every `script.adhan_play` run fails at the volume step with "Failed to send the command to the Apple TV" (Dhuhr, Asr, Maghrib today). Both Apple TV entries reloaded, manual Maghrib run (GREEN LIGHT) still failed. Nothing played, volumes unchanged. Note `docs/sessions/2026-11-29-adhan-maghrib-failure.md` (I85).
2. **Owner next:** decide on the per-speaker volume test (declined for now); re-pairing from the HomePod may be needed.
3. **Claude next:** find which HomePod fails; Isha and Fajr will likely fail too until fixed.

## Kiosk wall user run (2026-11-28, Pi 5, partial)
1. **Done:** backup `pre-kiosk` (288865e6); `ha core check` clean. Wall user not created (no tool can; I42). Fully Kiosk step skipped (owner away). Note `docs/sessions/2026-11-28-kiosk-wall-user.md`.
2. **Owner next:** Settings, People, Users, Add user: Kiosk / `wall`, not admin, local network only ON, type the password; then say "wall done".

## Kiosk tablet (2026-11-28, cloud session): wall user and Fully Kiosk approved, Pi 5 prompt written
1. **Done:** tablet is a Redmi Pad 2, model 25040RP0AL (11", 2560x1600, HyperOS 2; the old 10.1" 1920x1200 spec was wrong, I84). Owner answers recorded as D93. No HA change. Note `docs/sessions/2026-11-28-kiosk-setup.md`.
2. **Owner next (2026-11-28: away from home, DHCP reservation postponed; tablet steps wait until home):** run the Pi 5 prompt now for backup and wall user only (step 3 skips); later tablet IP plus router DHCP reservation (set Wi-Fi MAC to device MAC first); install Fully Kiosk Plus, enable Remote Admin (local network only); HyperOS: battery "No restrictions", autostart on, lock in Recents. Then run the Pi 5 prompt `docs/prompts/pi5/2026-11-28-kiosk-wall-user-fully-kiosk.md` (GREEN LIGHT given for wall user and Fully Kiosk only).
3. **Claude next:** battery automation (needs the tablet plug's entity ID) and idle schedule (5 min dim clock, screen off 23:00 to 05:00). Claude on the tablet not built (see note); ADB needs its own GREEN LIGHT.

## Away lights check (2026-11-26 23:31 CST, Pi 5, read-only, I83): lamps still on, owner decision needed
## Garage arrival LIVE (2026-11-27, Pi 5): switch ON, first real open is the test
1. **Done:** the arrival notice said "Test" because `arrival_garage_live` was OFF (by design). Trace showed every safety check passed on Waqar's drive home. Switch turned ON on the owner's request. Note `docs/sessions/2026-11-27-garage-live.md`.
2. **Claude next:** read the trace at the next arrival (door opens, "Garage Door is opening now." notice, 15 minute still-open notice). Rollback: switch OFF.
3. **Paused:** Away Day / Away Night design (owner answers pending, see the 2026-11-26 away lights section below).

1. **Done:** sunset 17:29:55 on: 4 lamps on, condition passed (both away). A Home Assistant restart at about 17:30 CST cancelled the 2-hour delay, so the off step never ran. Lamps still on at 23:31. No config changed. Note `docs/sessions/2026-11-26-away-lights-check.md`.
2. **Owner next:** (a) turn the four lamps off now (say "go"); (b) confirm the spec: 4 hours and all lights off except Outdoor, or the current 2 hours and four lamps.
3. **Claude next:** after the owner decides, a restart-safe off time (no delay in the run), backup `pre-away-lights-fix`, `ha core check`, read the next away trace.
4. **Design review (later 2026-11-26):** Away Day / Away Night reviewed, nothing built; owner answers needed (session note, last section).


Last updated: 2026-11-26 08:50 CST (Mac, session end). Pi 5: dashboards `habib-home-uc` (Home and Lights tabs replaced) and `uc-home-test` changed; no YAML, automation or entity changed. networkpi: unchanged, not touched.

## Ultra dashboards: UI/UX check passes (session end 2026-11-26 08:50 CST, Mac, D92)
1. **Done:** owner's iPhone defects fixed and measured. New check `docs/design/tests/uiux-check.js` (13 rules, 430/820/1440): 83 failures at 430 before, 0 now on `uc-home-test` and `habib-home-uc`. One Ultra card per tile, HA headings, one type scale, bars in drawers, Ultra lock and cover modules in drawers. Liquid Glass as shipped. `main` = `2e7d652`. Note `docs/sessions/2026-11-26-ultra-glass-look.md`.
2. **Owner next:** review `/habib-home-uc` on the iPhone. Decide: garage drawer opens with one tap (Ultra cover module) or back to long press. GREEN LIGHT a lock confirmation test and a daytime lamp test.
3. **Claude next (resume point):** run `uiux-check.js` after every dashboard change (rule); climate steppers (I81); MKH dashboard; Media tab without `native_card` (I79); hide `uc-home-test` before cutover.

## Lights tab and themed drawers (session end 2026-11-25 23:40 CST, Mac, D88-D90)
1. **Done:** wireframes v0.4 approved; GREEN LIGHT. Groups live: `light.{living_room,bedroom,nursery,upstairs,downstairs}_lights`, `switch.outdoor_lights`. Lights prototype (Floors + Living Room, themed bottom drawer) on `/uc-home-test`, branch `feat/ultra-home-sections` (`068360f`, not merged). Owner iPhone review fixed: prayer spacing, Adhan chip width, 'prayers complete' line removed, light names visible, one box per tile.
2. **Owner next:** look at `/uc-home-test/lights` on the iPhone (now in the sidebar as "UC Home test", admin only; hide again before cutover); OK a daytime test of one lamp (toggle, swatch).
3. **Claude next (resume point):** bigger colour dots in the drawer; remaining rooms (Bedroom, Nursery, Upstairs + plugs), Outdoor card, room power buttons, one shared drawer per room to shrink config (~100 KB for 7 tiles now); then themed climate, lock, garage drawers (D90, view-only tests); then into `habib-home-uc`. Squash-merge the branch (see the session note on `31a90a0`).

## Ultra Home tab on Sections (2026-11-25 21:30 CST, Mac, D87)
1. **Done:** wireframes v0.1 accepted; Sections for the Home tab. Test dashboard `/uc-home-test` with Hero, Prayer, Climate as Ultra Cards, rendered at 430 / 820 / desktop; Ultra-module cards update live (I79 does not apply to them). Generator on branch `feat/ultra-home-sections` (`65acf5f`, not merged).
2. **Owner next:** look at `/uc-home-test`; choose card surface A (frosted) or B (soft tint); edit the light card wireframes v0.2 (canvas artifact 3ib7jm5EkaxchB3fZXcSdS).
3. **Claude next:** move the 3 cards into `habib-home-uc` Home tab (Sections), back up first; then light cards; then audit defects 2–10. Note `docs/sessions/2026-11-25-ultra-home-sections.md`.

## Ultra vs WH-next e2e audit (2026-11-25 19:27 CST, Mac)
1. **Done:** full UI/UX audit in Chrome, report `docs/design/audit-2026-11-25-ultra-vs-wh-next.md` (`e51625f`). Scorecard Ultra / WH-next: function 2/4, editability 4/1, others 3–4. Nothing left changed; both dashboard configs equal their pre-test copies.
2. **Blocker I79:** HA cards inside Ultra Cards never refresh their state; toggles work only once; lock and garage tiles can show stale state. No cutover until fixed.
3. **Other top defects (I77):** wallpaper lost after tab switches, hidden tabs keep a stale layout after resize, Hero x Home 3 px overlap, prayer table after Isha, small targets, opaque media cards.
4. **Note:** garage opened 18:48:49 and closed 18:54:49 outside HA (no HA context); owner informed.
5. **Next (Claude):** I79 test on one card (Ultra modules instead of `native_card`), then audit defects 2–10. Note `docs/sessions/2026-11-25-ultra-uiux-e2e.md`.

## Away climate (2026-11-25 late, Pi 5): live, first departure is the test
1. **Done:** `packages/away_climate.yaml`. When either person is away 10 min, both Nests go to heat/cool 68/78; nothing on return. Backup `pre-away-climate` (e028dd1e). Note `docs/sessions/2026-11-25-away-climate.md`.
2. **Owner next:** check Apple Home for any automation that sets cool on arrival. **Claude next:** read the trace after the first departure.

## Ultra Card MVP (2026-11-25 ~18:20 CST, Pi 5, D86): built, owner review next
1. **State:** Ultra Card v3.14.6 + Connect v1.12.6 (not signed in) installed by the owner from the Marketplace; HA restarted ~18:08 CST; backup `pre-ultra-card` (cbccac46). New dashboard `habib-home-uc` "Habib Home (Ultra)" (admin only): Home, Lights, Media tabs, FreeSpace, Liquid Glass. Merge `d48c28e`. Old dashboards untouched.
2. **Owner next:** open it on the Mac and iPhone (Reset frontend cache on the iPhone if blank); rearrange by hand (`docs/ultra-card-howto.md`); report anything broken. Confirm the unknown HaCasa Nova resource (I78).
3. **Claude next:** fixes from the owner review (I77: Claude cannot see renders); git export after owner edits; MKH dashboard; kiosk after its scope; cutover only on GREEN LIGHT.
4. Note `docs/sessions/2026-11-25-ultra-card-mvp.md`.

## End of session 2026-11-25 evening (Pi 5): notifications and Noor's bedtime live (D85), resume point
1. **State:** `main` = merge `88d0b31`. `script.notify_household` sends plain-English notices (quiet/normal/urgent); lights and Adhan to Waqar only, garage and 804 to both. `script.nursery_bedtime` + `switch.noor_s_bedtime` (Apple Home, bridge reloaded) + "Noor's Bedtime" buttons on habib-mkh-next and habib-wh-next. Backup `pre-notifications` (c7e292b4). Note `docs/sessions/2026-11-25-notifications-bedtime.md`.
2. **Verified at sunset 17:30, owner confirmed on the iPhone:** porch/driveway, evening lights and Maghrib notices arrive silent and grouped. Noor's Bedtime works via Hey Siri.
3. **Garage live switch still OFF** although GREEN LIGHT given: Maham's delivery through the new script unconfirmed, car test (I51) pending, her Activity sensor unavailable (I74). Owner flips `input_boolean.arrival_garage_live` or says "go".
4. **Owner next:** garage drive test (I51) and Maham's phone (I74) when she is back, then the garage live switch; answer the Ultra Card plan questions 1 to 6 and GREEN LIGHT phase 1 (`docs/ultra-card-plan.md`, owner chose Ultra Card over the earlier options).
5. **Claude next:** sunrise 11-26 outdoor-off notice and Fajr notice traces; earlier items below still open (804 real arrival, location refresh, Dhuhr 0.55).
6. Manual notify test from ha-mcp was blocked by the permission classifier; not worked around.

## End of session 2026-11-25 (Pi 5): resume point for the next session (new major features)
1. **State:** `main` = `origin/main`. 16 automations on. `arrival_804_live` ON (owner GREEN LIGHT), `arrival_garage_live` OFF. Adhan volumes Fajr 0.45, others 0.55. Plug lamps in the sunset automation. Switches `switch.skip_evening_lights_tonight` ("Skip Evening Lights") and `switch.adhan_pause` ("Pause Prayer") on both dashboards and in Apple Home. HomeKit Bridge excludes the Matter Porch light and the 804 lock. HA Cloud logged out, no errors. Backups `4ad3c5a6`, `9e5b99f2`, `365507a7`. Details `docs/sessions/2026-11-25-lamps-804-live.md`.
2. **Not yet observed (check first):** sunset 17:30 CST run (outdoor lights, evening lights incl. plugs; read traces), sunrise 11-26 outdoor off, Dhuhr 11-26 at 0.55 with volume restored, location refresh over several cycles, a real 804 arrival, dashboard buttons rendered.
3. **Owner next:** in Apple Home delete the Siri-made automation and assign rooms to the two new accessories; Maham's phone (I74: Location Always and Precise, Background App Refresh, Sync); car test (I51); replace 804 lock batteries (27%); decide on the two Matter plugs bridged as duplicates.
4. **Open:** I69 cloud repair (cannot be fixed), I10 Living Room TV (off, backlog), A5, A6, A7, A10; networkpi items unchanged.

## Skip switches (2026-11-25, Pi 5): `input_boolean.skip_evening_lights` (clears at 03:00) and `script.adhan_pause` / `timer.adhan_pause` (default 2 h) are live; dashboard buttons on both next dashboards and Apple Home switches (`switch.skip_evening_lights_tonight`, `switch.adhan_pause`) added, section 9 of the same note; owner checks Apple Home and the dashboards. Maham's phone still silent (checked 16:12). Note `docs/sessions/2026-11-25-lamps-804-live.md` section 8.

## Plug lamps and 804 live (2026-11-25 late afternoon, Pi 5): merged `8e110d6`, sunset check pending
1. **Done:** upstairs plug lamps join the sunset automation (I53 closed); 804 arrival now says "804 is already unlocked." or "804 is now unlocked." and `arrival_804_live` is ON (owner GREEN LIGHT); HA Cloud shows no errors. Backup `4ad3c5a6`. Note `docs/sessions/2026-11-25-lamps-804-live.md`.
2. **Location check:** Waqar `home` (fresh). Maham still `home`, no report since 15:14; her phone does not answer pings (I74).
3. **Done later:** Adhan volumes live in config (Fajr 0.45, others 0.55, merge `4356cc6`, backup `9e5b99f2`); HomeKit Bridge now excludes the Matter Porch light and the 804 lock (session note section 7). **Waiting on owner:** check Apple Home (Porch appears once, front door still there, Siri porch command); Maham's phone; decide on the two Matter plugs (also bridged as duplicates).
4. **Claude next:** read the Dhuhr trace 2026-11-26 (0.55 set and restored); after sunset 17:30 CST read the outdoor, evening (plugs) traces; 804 trace at the next real arrival; sunrise check 11-26.
5. Rollback: `git revert -m 1 8e110d6` and reload automations; turn `arrival_804_live` OFF.

## Phone sensors and cloud logout (2026-11-25 afternoon, Pi 5, D83): Waqar's phone fixed, car test and Maham pending
1. **Done:** Waqar's iPhone had been sending everything to the dead Nabu Casa cloudhook (I73). Owner logged HA Cloud out (backup `pre-cloud-logout` 3d31a84b), synced the app, set home Wi-Fi. Activity now reports (`Stationary`), plus 9 sensors enabled in HA. HA restarted 15:14 CST; 15 automations on; both live switches OFF.
2. **Owner next:** (a) the car test next time you leave the house: refresh sensors in the app after driving, then tell Claude; (b) configure Maham's phone when she returns (I74: Location Always and Precise, Background App Refresh, Sync, Webhook screenshot, sensor toggles).
3. **Claude next:** read Activity and Audio Output after the car test and recommend the final garage rule; enable Maham's sensors; the sunset and sunrise checks from the cleanup section below.
4. Reminders two-way sync is on (owner); `.shopping_list.json` is gitignored. Check one list only and Maham's phone when the dashboard work resumes.
5. Note `docs/sessions/2026-11-25-automation-cleanup.md` sections 5 to 8.

## Automation cleanup (2026-11-25, Pi 5, D82): merged `60c1fd5`, live, sunset check pending
1. **Done:** entity check (359 entities); garage notices fixed (I62); Porch and Driveway on at sunset, off at sunrise (TP-Link switches, no presence rule); 30 min location refresh; evening all-lights only when someone is home; 804 lock arrival built in DRY RUN (`arrival_804_live` OFF); 3 stale one-time automations and 2 packages deleted; AiDot logger set to error (file applies after a restart). Backup `pre-automation-cleanup` (34e7962a). Note `docs/sessions/2026-11-25-automation-cleanup.md`.
2. **Claude next:** after sunset 17:30 CST read the outdoor and evening traces; after sunrise 11-26 confirm both off; confirm location requests update the trackers.
3. **Owner next:** enable Activity and Motion & Fitness in both Companion apps (I51); replace the 804 lock batteries (27%); repoint dashboards from the Matter Porch light if wanted (I71); answer A4 plug lamps (I53); 804 live only with GREEN LIGHT.
4. **Open:** I69 cloud subscription expired (backups already skip it), Living Room TV unplugged (I10), A5, A6, A7, A10. Rollback: `git revert -m 1 60c1fd5` and reload, or backup `pre-automation-cleanup`.

## Remove Nabu Casa backup location (2026-11-24, Pi 5): partial stop at step 3
1. **Done:** prompt `c943964` read and run through steps 1 and 2 (read-only). Backup config recorded: daily 03:00, keep 7, encryption on, locations `hassio.local`, `cloud.cloud`, `hassio.networkpiBackups`. Remote check: external URL `https://ha.thehabibfam.cc/`, HA Cloud remote disconnected. Last backup `d98b253c` landed on `hassio.local` and `cloud.cloud`, no errors.
2. **Owner next (step 3, UI only):** Settings, System, Backups, Backup settings, Locations. Untick Home Assistant Cloud only. Leave This system and networkpiBackups ticked. Save. Then tell Claude.
3. **Open:** `hassio.networkpiBackups` is not a copy target on the last two automatic backups (`d98b253c`, `de3be299`). Check the share before step 5. Owner: Nabu Casa on the free plan, no card, no charge (2026-11-24).
4. Rollback: tick Home Assistant Cloud again. Note `docs/sessions/2026-11-24-remove-cloud-backup.md`.

## Overnight: WH-next phone redesign, defects, audit (2026-11-19, Pi 5): merged `161f1f0`, loader v17 live
1. **Done:** Home line no longer truncated ("All secure · Down 72° · Up 71°"); Prayer counts down to Fajr after Isha; MKH next empty scroll and cut-off wallpaper fixed (stale header offset); WH-next phone: dense hero (-24 to -33%), Prayer and Home open on launch, Porch in Home, Floors chips, Rooms drawer. Wide screens measured unchanged.
2. **Door and garage on WH-next (I66):** not reproduced, hardened. Owner retest after Reset frontend cache.
3. **Audit:** `docs/audit-2026-11-19-automations.md`, 12 findings, nothing changed. Needs owner answers (section 6); A5 and A9 need GREEN LIGHT. New issues I66, I67 (AiDot login and password logging), I68.
4. **On hold for GREEN LIGHT:** CalDAV, Ring tab on large screens, UI dashboard editor.
5. Note `docs/sessions/2026-11-19-overnight-dashboard-audit.md`. Backup `089e07f1`. Rollback: loader `?v=16` + `git revert -m 1 161f1f0`.




## Fixes and design guide v1.0 (2026-11-17 late evening, Pi 5)
1. **I52 fixed** (AiDot reports pure red after a brightness-only turn-on; cards draw it white). **I64 fixed:** door and garage open HA's dialog on every dashboard, now the default. **I65 fixed** (collapsed section summary). Loader v16 live.
2. **Design guide v1.0 draft:** `docs/design/guide/index.html` with images per component. Waiting for the owner's GREEN LIGHT; then the interactive version and hosting.
3. **Owner next:** hard refresh (Mac) or Reset frontend cache (iPhone); check door and garage taps on habib-wh and habib-wh-next; review the guide.
4. Open: I62 and I63 automation walkthrough, G1 cutover, tablet about 2026-11-20. Note `docs/sessions/2026-11-17-design-guide-v1.md`.
## Defect triage and guide v0.4 draft (2026-11-17 evening, Pi 5)
1. I59 closed; I54 backlog; tablet arrives about 2026-11-20 (I46).
2. **I62 new:** arrival garage dry run fails every run (`notify.waqars_iphone` is not an action). No phone notice has ever been sent. Fix in the I63 automation walkthrough.
3. **I52 again:** lamps drawn red at 22:27 CST. Owner to say whether they were physically red.
4. Design guide Draft v0.4 is in review in chat, not committed. On approval: `docs/design-guide.html` and commit.
5. Note `docs/sessions/2026-11-17-defects-guide-v04.md`.
## Fluid rule and Mac layout (2026-11-17, Pi 5, D81): merged, staging live
1. **Climate drawer padding fixed:** each target box sizes from its own width (one row from 210 px, stacked on phones); the row never touches the edge.
2. **Fluid rule** (`ui-page` `packing: fluid`, logic `fluidPack`, tests): chains (`with`), pins (`column: 1` / `-1`), tallest-first balance, config order inside a column, no sideways jumps after the page settles. Docs `docs/design/library/layout/fluid.md`.
3. **habib-wh-next wide** (`290750ff8d00113b`): hero and prayer / Home and Floors (always open) / Lights (rooms collapsed until clicked) on the right; Lists and Media placed by the rule (1184: Lists under prayer, Media under Lights). **habib-mkh-next wide** (`5491a6568bf3240c`): same pattern without prayer and lists. **Phones unchanged:** same cards, same order, same positions (measured).
4. Loader v13, merge `95bcc40`. Live habib-wh `95f4c477d92c3e07` and habib-mkh `c0d82737c4398684` unchanged and measure the same.
5. **Owner next:** on the Mac, hard refresh (Cmd+Shift+R) and check both staging dashboards; on the iPhone, Reset frontend cache, check the climate drawer. **Claude next:** after Dhuhr 12:16 CST read the `automation.adhan_dhuhr` trace and `input_text.adhan_last_error` (I60).
6. Rollback: loader `?v=12` + `git revert -m 1 95bcc40`. Note `docs/sessions/2026-11-17-library-v1.md` (part 2).

## Adhan gate fix and component library v1 (2026-11-17, Pi 5, D80): merged, staging live
1. **Adhan (I60):** gate was off since 03:05 CST (restart + `initial: off`); Fajr missed. Fixed (`2dcbc36`), gate ON, all 5 automations on, new `input_text.adhan_last_error`. **Claude next:** after Dhuhr 12:16 CST read the `automation.adhan_dhuhr` trace and the error helper.
2. **Library v1** (loader v12, merge `5d5916b`): generic `ui-*` components (page, section, Large card, accordion, drawer incl. climate controls, badge). Docs `docs/design/library/` (Bootstrap 6 format, design guide Draft v0.3). Compact card Locked.
3. **habib-wh-next** rebuilt with sections and Large cards (`15e78b49953621a1`); habib-mkh-next unchanged. Live habib-wh `95f4c477d92c3e07` and habib-mkh `c0d82737c4398684` unchanged; on v12 they measure the same as v11.
4. **Owner next:** Reset frontend cache on the iPhone, check habib-wh-next (sections, Large cards, climate drawer, shade drawer, Adhan badge). Reply "lock Large card" or what to change. Confirm I61 (dashboards and resources missing from HA). Cutover on your word.
5. Rollback: loader `?v=11` + `git revert -m 1 5d5916b`; Adhan `git revert -m 1 2dcbc36` or backup `pre-adhan-gate`. Note `docs/sessions/2026-11-17-library-v1.md`.

## habib-layout and defect fixes (2026-11-17, Pi 5, D78, D79): merged, staging live
1. **Done:** prompt `docs/prompts/pi5/2026-11-16-habib-layout-and-defects.md` finished. Merge `4bba5e5` on main, loader v11 live. Defects I55 to I59 are fixed in the card code, so habib-wh and habib-mkh pick up the chip, dock, prayer, contrast and touch-target fixes now; their configs are unchanged (hashes wh `95f4c477d92c3e07`, mkh `c0d82737c4398684`).
2. **New admin-only dashboards:** `habib-wh-next` (`70f473df0f88e8de`) and `habib-mkh-next` (`902e2f306f8f7695`) on `custom:habib-layout`. All Part 5 criteria pass (measured): 0 broken words, dock bars 52 px one line, chip slack max 11 px, blank max 0.42%, mkh-next ends at 759 px at 430, contrast at least 4.6, 0 targets under 44 px.
3. **Owner next:** Reset frontend cache on the iPhone, then check habib-wh-next and habib-mkh-next. Say the word for cutover. **Mac next:** read-only Chrome check of both staging dashboards.
4. **Flag:** HA lists only 2 dashboards and 2 resources. `habib-home`, `habib-lab`, `habib-kiosk`, `nuvio-shared`, `nuvio.js` and Material Symbols are not listed, and the repo records no deletion. Owner to confirm.
5. Rollback: loader `?v=10`, `git revert -m 1 4bba5e5`, delete the staging dashboards (Tier 3), or restore `pre-habib-layout`. Note `docs/sessions/2026-11-17-habib-layout.md`.

## Design guide Draft v0.2 (2026-11-16 ~21:50 CST, Mac, D77): docs only, awaiting owner review
1. **Audit done, read only** (Chrome on the Mac, nothing tapped or changed): `docs/design/audit-2026-11-16.md` (commit `542f3a2`). Both dashboards at 12 viewports from 430 x 932 to 2560 x 1440, set with a same-origin frame because the Mac window could not reach most sizes. No overflow, clipped text or console error anywhere.
2. **Draft v0.2 written:** `docs/design-guide.md` and `docs/design/habib-tokens.yaml` now carry measured values. Dark values equal what is live; light values stay proposed. Nothing in HA, the theme, the card code or the dashboards changed.
3. **Main findings:** (a) text contrast is below AA: dim text 2.7 to 5.5, typically 3.2 to 3.6, hero text 4.4 (I55); (b) columns follow min(4, floor((view width - 32) / 352)); 1440 gives 3 columns with the docked sidebar and 4 without; (c) habib-mkh is blank between 699 and 700 px wide (I56); (d) the Prayer bar says "Times unavailable" every evening after Isha although the sensors are fine (I57); (e) seven controls under 44 px, the smallest the media volume slider at 6 px; (f) habib-mkh dock bars wrap at 430, and three unused resources still load (I58).
4. **Not done:** light-mode emulation (not available in this Chrome session; "no change in light" is inferred from the computed styles). Real iPhone, iPad and wall tablet checks stay with the owner. Sidebar-hidden column counts are derived from the rule, not seen.
5. **Owner decided (D78, 2026-11-16 ~22:10 CST):** guide waits until defects are fixed; no light mode (one scheme); background colour from one hex code; fix all gaps in guide section 10; standardise components so they scale. Owner's new defects (Mac blank space, iOS hyphenation, Climate bar wrap, empty wide chips) verified in Chrome: I59. Owner chose the container card (D79). **Owner next:** on the Pi 5 type `git pull; read docs/prompts/pi5/2026-11-16-habib-layout-and-defects.md; run it` (Tier 2: defect fixes, single-hex colour, `habib-layout`, staging dashboards `habib-wh-next` and `habib-mkh-next`; live dashboards not replaced). Then the Mac session verifies the staging dashboards in Chrome, the owner checks the iPhone, and cutover follows on the owner's word. No fix applied yet.
6. v1.0 only on "GREEN LIGHT". Notes: `docs/sessions/2026-11-16-design-guide-v02.md`, earlier `docs/sessions/2026-11-16-design-guide.md`. Screenshots were sent to the owner and are not in the repo (public until D25).

## habib-mkh responsive, plug lamps, garage (2026-11-16 ~19:25 CST, Pi 5, D76): live, mock verified
1. habib-mkh: phones (<700 px) keep the compact one-screen layout; tablets and laptops get expanded sections like habib-wh. Room chips and dock bars put the icon in the left third and wrapped text in the right two thirds. Shopping list replaced by Garage. Front door and Garage bars open HA's own dialog in one tap; the card never calls lock or cover services (no "GREEN LIGHT outdoor controls").
2. Groups: Upstairs now has all 5 lamps (3 lights plus 2 smart plugs `switch.upstairs_guest_guest_nightstand`, `switch.study_study_floor_lamp`), on habib-wh and habib-mkh. Downstairs (7) verified complete.
3. Sliders ignore page scrolls (likely cause of the 1% Upstairs reading). Lamp colour logic made stricter; red not reproducible (I52).
4. Loader v10, hashes wh `95f4c477d92c3e07`, mkh `c0d82737c4398684`, commit `5969323`, backup `pre-mkh-responsive` (c42207a8). Note `docs/sessions/2026-11-16-mkh-responsive.md`.
5. **Owner next:** reset frontend cache on the iPhone, check habib-mkh on phone and laptop, tap Upstairs (all 5 should light). Decide I53: add the 2 plugs to the sunset automation? **Claude next:** read lamp colour state at sunset 2026-11-17 ~17:33 CST (I52).
6. Rollback: re-apply `dashboards/habib-mkh-2026-11-16-compact.json` and `dashboards/habib-wh-2026-11-16-fold.json`, loader `?v=9`.

## habib-mkh on one iPhone screen (2026-11-16 16:30 CST, Pi 5, D75): live, mock verified
Hero is 130 px (no Hijri date, no avatars, same weather in smaller type). Each room is a `habib-room` card: small lamp chips (tap toggles), and the chevron opens the full lamp cards. Front door, Climate, Listen and Shopping list sit in a `habib-dock` as 52 px bars, 2 per row; tap one to open it. One section. Loader v9, hash `9dac0e9f30284b82`, commit `e5ed62f`, backup `pre-mkh-compact` (`18afddc4`). habib-wh unchanged. Mock at 430x839 ends at ~814 px. **Owner next:** refresh the app on the MKH iPhone (Reset frontend cache if it looks old) and report fit and tap size. Rollback: re-apply `dashboards/habib-mkh-2026-11-16-fold.json`. Note `docs/sessions/2026-11-16-mkh-compact.md`. Earlier today: cloud session, dashboard v2 plan and prompts P0, P1. Previous: 2026-11-14 (Adhan owner confirm), 2026-11-12 (Pi 5, Adhan build), 2026-11-11 (Mac session, Home v2), 2026-11-09 (Mac session end), 2026-11-08 (backup location, partial stop at step 3).

## Pi 5 DNS to 1.1.1.1 (2026-11-16, Pi 5, D74): done, verified
Owner GREEN LIGHT Pi5 DNS. Backup `pre-pi5-dns` (slug `91b983ed`). `end0` IPv4 DNS set to `1.1.1.1`, `9.9.9.9`; method `auto`, address `192.168.1.36/24`, gateway `192.168.1.1` unchanged. The router `192.168.1.1` is still appended by DHCP; a static switch would remove it. Verified: no AdGuard address, public lookup OK, core running, no DNS log errors, cloud connected. Recheck (ha-mcp, 2026-11-16): `hassio.nameservers` still lists `192.168.1.1` and the router IPv6 `2603:8082:d840:62::1`. Not stale. **Router DNS removal: not done.** ha-mcp has no network-config service, so it can't make the static change. **Owner next:** in Pi 5 UI (Settings, System, Network, end0, IPv4) set method Static, address `192.168.1.36/24`, gateway `192.168.1.1`, DNS `1.1.1.1` and `9.9.9.9`, then tell Claude to re-read `hassio.nameservers`. Rollback: method auto, or restore `pre-pi5-dns`. Note `docs/sessions/2026-11-16-pi5-dns-public.md`.

## Fold on habib-wh, no prayer on habib-mkh (2026-11-16 ~02:00 CST, Pi 5, D71)
habib-wh: prayer, climate, HomePod and shopping list cards now fold to a 60 px summary bar (start folded, tap to open, choice remembered per device). habib-mkh: prayer card removed. Loader v8. Kiosk unchanged. Hashes wh `6f28c6e64b4b7e4a`, mkh `cdee379b6b4eda66`. Backup `pre-dashboard-fold` (cb385e06). Rollback: `-glass` exports plus loader `?v=7`. **Owner next:** refresh the app and try it. Note `docs/sessions/2026-11-16-dashboard-fold.md`.

## Glass dashboards live (2026-11-16 00:55 CST, Pi 5, D70)
habib-wh and habib-mkh redesigned to the owner's 2026 reference: glass panels on an evergreen wallpaper, drawn lamps that glow in their real colour with inline brightness, clock and weather hero, prayer countdown, climate dials, security status, HomePod player, shopping list. `habib-glass.js`, loader v7, theme "Habib Glass" per view, fonts self-hosted. Rendered in local Chromium with mock states; not yet seen in the real frontend. **Owner next:** refresh the app, open both dashboards, report issues. Rollback: `-iter1` exports plus loader `?v=6`; backup `pre-dashboard-glass` (c769dd3d). Note: `docs/sessions/2026-11-16-dashboard-glass.md`. Fajr 05:49 check (D69) still pending.

## Dashboard iteration 1 live (2026-11-16, Pi 5)
habib-ui restyled to Material 3 theme tokens (loader v6) and real habib-wh and habib-mkh views are live; hashes wh `b29a354a4958b891`, mkh `5b147c2b63ec0fe5`. Unrendered by Claude. Owner checks the iPhone; Mac session checks breakpoints; iteration 2 follows. Backup `pre-dashboard-iter1`. Note `docs/sessions/2026-11-16-dashboard-iter1.md`.

## Utilities config applied (2026-11-16 00:00 CST, Pi 5)
Adhan gate turned ON 00:16 CST on the owner's instruction (D69); first live run is Fajr 05:49. Check the trace and volume restore afterwards.
Material You Utilities 2.2.0 now loads via `extra_module_url` plus sidebar panel; restart done, backup `pre-material-you-utilities`. Owner checks UI; Claude checks habib-lab tokens. Fajr sensor looked stale after restart: recheck before 05:49. Details: `docs/sessions/2026-11-16-material-you-utilities-config.md`.

## Material You evaluation done (2026-11-15, Pi 5, read only)
Theme 5.0.15, Utilities 2.1.28 and Material Symbols are already installed (18:02 CST); Utilities is a dashboard resource only. No `pre-material-you` backup exists. Findings and owner questions: `docs/sessions/2026-11-15-material-you-evaluation.md`. Part 2 not run.

## Resume here (2026-11-15 late, garage arrival, D68)
1. **Built, dry run:** garage arrival automation for Door A only (`packages/arrival_garage.yaml`, merge `3e35b28`). `input_boolean.arrival_garage_live` is OFF; owner-only switch. `zone.arrival_home` (150 m, passive) created in HA. Session note `docs/sessions/2026-11-15-arrival-garage.md`.
2. **Owner next:** open both companion apps (Activity sensors, Maham's location). Then 3 real arrivals each in dry run; report back for radius tuning (I51). The 804 lock is a separate residence and a separate later build.
3. **Zones done (D65):** Home 100 m, Neighborhood 500 m, Leander 3000 m, Cedar Park 2700 m, Sasural 200 m. I27 closed. Near Home removed; M16 Cool Down needs a new trigger. Door B (shared home) disabled (D66, I50).
4. **Backups (I24, I25 resolved):** nightly copy to networkpi verified, test backup deleted. M4 left: weekly copy (M6) and pruning (I49).

## Resume here (2026-11-15 evening, nursery lamp, I47)
1. **Fixed:** Evening Away no longer touches the Nursery lamp (`e51a4e0`, on main; both evening packages now on main). Automations reloaded 19:33:44 CST. Verify at tomorrow's sunset (about 17:33 CST). Session note `docs/sessions/2026-11-15-nursery-lamp-evening-away.md`.
2. **Why it fired with the owner home:** both persons were `Neighborhood`, not `home`, because `zone.home` is only 10 m (I27, I43). **Owner decision waiting:** GREEN LIGHT to widen the Home zone to about 100 m (recommended), or another option.
3. **Owner decision waiting:** remove Nursery lights from `scene.turn_on_lights` and `scene.turn_off_lights` (manual only).
4. Components work below is unchanged: tablet render check (I46), then P3 to P5.

## Earlier (2026-11-15, after the components run)
1. **Done on the Pi 5 (Sonnet 5.5):** foundation verified (session note `docs/sessions/2026-11-15-dashboard-p1-foundations.md`), I44 closed. New library: `www/habib/habib-logic.js` (pure logic, 19 node tests), `habib-ui.js` with `habib-light-button`, `habib-action-button`, `habib-status-strip`, a shared bottom sheet, and a diag card that no longer redraws on every state change. Loader `VERSION` 5, resource `/local/habib/loader.js?v=5`. Dashboard `habib-lab` (admin only, sidebar) holds every card; export `dashboards/habib-lab-2026-11-15.json`. Cookbook recipes added. Backup `pre-habib-components` (slug `5bcc956c`).
2. **iPhone verified 2026-11-15 (I46 partly closed):** taps, long-press sheet and Add card picker work; layout fixed to Apple Home style half-width tiles (loader v5, `105e11c`). Tablet sizes still unchecked. Original checklist: (1) on the iPhone open habib-lab and tap the single light, the Upstairs group and the scene button; (2) press and hold a light for the brightness sheet; (3) in Edit dashboard, Add card, search "Habib" and confirm the three Habib cards appear; (4) tell the cloud session what looked wrong. The cloud session renders habib-lab at 430x932, 1280x800 and 960x600.
3. **Next after the checks:** the P3 to P5 prompts (real WH, MKH and kiosk views) build on these cards. Lock, garage and outdoor controls still wait for "GREEN LIGHT outdoor controls" (D60); arrival automations for "GREEN LIGHT arrival automations".
4. Session note: `docs/sessions/2026-11-15-dashboard-p2-components.md`.

## Earlier today (2026-11-15, dashboard v2)
1. **Owner standing GREEN LIGHT (D53, 2026-11-15)** for the dashboard series, with exclusions (lock and garage service calls, Adhan, D42 automations, HomeKit Bridge, network and DNS, secrets). Plan: `docs/dashboard-v2-plan.md` (v0.4). Decisions D52 to D55, issues I35 to I37, milestone M19.
2a. **Owner answers D60 (13:38):** Outdoor group on kiosk and WH only; no Hatch light controls (D61; optional WH brown-noise button only if start and stop are verified); arrival automations drafted in `docs/prompts/pi5/2026-11-15-arrival-lock-garage.md` (needs owner phrases "GREEN LIGHT outdoor controls" and "GREEN LIGHT arrival automations"; zones are an owner step).
2d. **Visual design (I48, D63):** owner wants real Material Design 3. Pi 5 next (read only): `docs/prompts/pi5/2026-11-15-material-you-evaluation.md`. The visual pass and the MKH, WH and kiosk view prompts wait for the owner's choice.
2f. **Owner design answers (D67, 2026-11-15):** M3 card 12dp; function buttons stay half width with icon and text; blur backburnered. M3 reading is done on `main` (`docs/design/m3-reference.md`, `m3-components.md`). Next: Pi 5 Material You evaluation, then the visual pass prompt.
2e. **Mac (reads Material Design 3 pages in Chrome, D63):** `docs/prompts/mac/2026-11-15-m3-reference-read.md`; it writes `docs/design/m3-reference.md`. Cloud session reads that file next.
2c. **I45 (14:07, likely resolved 14:29):** the new dashboards showed "Configuration error"; after a refresh habib-kiosk renders (owner screenshot). Confirm habib-wh and habib-mkh, then run the components prompt. The diagnosis prompt `docs/prompts/pi5/2026-11-15-dashboard-p1-diagnose.md` is optional.
2b. **Foundation prompt done (commits 681dfc5 to f1e2a53, Haiku 5.5, gaps in I44).** Pi 5 next: `docs/prompts/pi5/2026-11-15-dashboard-p2-components.md` (components, Tier 2). Owner first checks the three diag cards (viewport, user, Add card picker).
2. **Pi 5 next (P0 done, commit d41abd5, blockers do not stop P1):** run P1. Open items I39 to I42 and D59. Originally: run P0 then P1. Pointer: `git pull; read docs/prompts/pi5/2026-11-15-dashboard-p0-discovery.md then docs/prompts/pi5/2026-11-15-dashboard-p1-foundations.md (commit see git log); run P0, then P1 if P0 has no blockers`.
3. **Then (cloud or Mac session):** read the P0 report, write P2 (components) and P3 to P5 with real entity IDs; C1 CalDAV (owner creates the app-specific password, enters it in HA) and A1 doorbell takeover (ships disabled) in a parallel lane.
4. **Owner:** confirm D54 defaults (dashboard-side groups, two temperatures, group buttons on all views), where the Porch light appears, and the scope reading of D53. Run the Ring press-latency protocol when P0 writes it (I35). After the tablet arrives: T1, P6, P7, P8.
5. **Owner rule (D58):** in every message to the owner, write a step code only with its full phrase, for example "You complete P0 which is the discovery prompt on the Pi 5". Never a bare code.
5a. **FamFam (D56, D57, I38):** owner chose FamFam for family calendar and grocery (replaces CalDAV C1 and HA Family Hub). Pi 5 prompt `docs/prompts/pi5/2026-11-15-famfam-integration.md` runs after P0, not alongside P1 (it needs a core restart in a prayer-safe window). Owner first creates the FamFam family and organiser token and pastes the token into HA's config flow.
6. Session note: `docs/sessions/2026-11-15-dashboard-plan.md`. `habib-home` (Nuvio) stays the live dashboard until cutover.

## Previous (2026-11-14, Adhan owner confirmation)
- **Owner confirmed 2026-11-14: all 5 Adhan automations work as expected.**
- **Toggle `input_boolean.adhan_enabled` is ON** since 2026-11-14 17:41 CST (owner GREEN LIGHT). Earlier OFF at 13:00 CST had no recorded cause. All five `automation.adhan_*` are on.
- Last code change `7c0a2fa` (finish by track length). Post-fix runs in traces: Dhuhr 11-13 and 11-14, Fajr 11-14 05:48 CST, Isha 11-13 18:44 CST. Outcomes of the notices and volume restore not yet read in detail.
- Session note: `docs/sessions/2026-11-14-adhan-owner-confirm.md`.

## Previous (2026-11-12, Adhan build)
- **Adhan enabled 2026-11-12 17:43 (owner GREEN LIGHT).** Toggle ON. Isha 18:44 Central is the first live run, unsupervised. Supervised runs still pending.
- Previously: built with toggle OFF. Branch `feat/adhan-automation` (`bc0b8c5`), pushed, NOT merged. Contents: `packages/adhan.yaml` (helpers, script `adhan_play`, five prayer automations, startup check). Pre-build backup `pre-adhan-build` (slug `b7f421f8`). `ha core check` clean, reloads OK, verified: helpers exist and `input_boolean.adhan_enabled` is off. No playback, no volume change.
- **Prayer times confirmed by owner (2026-11-12):** the times shown in the integration are correct.
- **Next (owner):** supervised runs of `Adhan.mp3` and `Fajr.mp3` on the Living Room HomePod (owner present). Dry-run notice done 2026-11-12. Enabled and merged 2026-11-12.
- Session note: `docs/sessions/2026-11-12-adhan-build.md`. Read this first, then `docs/issues.md` and the Open list in `docs/decisions.md`.

## Resume here
1. **Home v2 is live on habib-home** (2026-11-11, merged to main `5327aa3`): Prayer Times card (five columns from 460 px, list when narrower), slim Front Door bar (`habib-lock-chip`: opens HA's lock dialog, never calls a service), Scenes (Quick actions), both thermostats. Weather stays in the left hero. The Outside card and the big lock card are gone. Files: `www/habib/habib-cards.js` (Lovelace resource `/local/habib/habib-cards.js?v=1`), layout JSON in `dashboards/nuvio-layout-2026-11-11-*.json`. Rendered at 430, 1280x800 and 1440, guarded tap tests pass.
2. **Owner: tell the Pi 5 to return to main.** On the Pi 5 type: `git pull; read docs/prompts/pi5/2026-11-11-return-to-main.md (commit see git log); run it`. It is still on branch `feat/nuvio-home-build`.
3. **Next iteration (owner, 2026-11-11):** Rooms optimization (tiles, empty Kitchen and Formal Living, "No room" cannot be hidden: I34). Then Media, Family and Map polish, the wall tablet (kiosk, screensaver, 5 min idle), MKH view and per-person visibility.
4. **Owner decisions waiting:** presence zone (I27); HomeDeck removal (I28). Please confirm the 13:44 UTC (8:44 AM CST) lock then unlock at the front door was your own test (logbook shows `lock.unlock` then `lock.lock` 8 s apart under your user, before any of my lock-bar tests; my guarded tests made zero lock calls).
5. **Rollback:** backup `pre-nuvio-extend` (slug `82cc58de`, networkpiBackups), `dashboards/nuvio-layout-2026-11-11-pre-build.json` (Nuvio Import, Replace), Lovelace resource id `c62a8173054c4520be6ec44b5f9d5bbf` (delete to unload the cards).
6. **Session note:** `docs/sessions/2026-11-11-mac-nuvio-build.md`. Decisions D47, D48. Issues I30 to I34. Milestone M18 done.

## Networkpi
**AdGuard Home stage 1 installed (2026-11-16); DOWN since networkpi reboot 2026-12-02 07:02 CST (I86), owner to enable:** was active 2026-11-16 service active, DNS on `192.168.1.39:53`, admin UI on `http://192.168.1.39:3001` (port 3000 failed in the wizard, see the session note). Zero filter lists, DHCP off, no clients. Verified: DNS A and AAAA answers, RSS 47 MB, 224 MB available. Session note `docs/sessions/2026-11-16-adguard-stage1.md`.
- **Decided (D72):** admin port 3001 is standard. `3000/tcp` ufw rule deleted 2026-11-16.
- **Done:** DNSSEC off (owner, 2026-11-16). **Owner next:** keep the sudo rule `/etc/sudoers.d/claude-adguard` until all AdGuard stages are done (owner decision 2026-11-16), then remove it. Check the journal at 24 h (about 2026-11-17 11:30 CST). Stage 2 needs its own GREEN LIGHT.

Baseline 2026-11-08: healthy. Up 15 days, throttle `0x0` (I11 resolved), 389 MB available, disk 15%, no OOM. Phase B (Remote Control, `claude-remote.service`) has run since 2026-10-30, so I12 is closed. Login as `networkpi` (admin), then `sudo -iu claude` for the repo and service.
- **I24/I25 resolved 2026-11-15:** 7 nightly 03:00 backups confirmed (11-09 to 11-15), available memory 305 MB, no OOM, throttle 0x0. New I49: manual backups unpruned (13 files, about 3 GB) and `82cc58de` not found by slug in the share. Next: M6 install needs ntfy topic, healthchecks.io check, runner choice, GREEN LIGHT. Older note follows.
- **I24 backups (old):** HA backs up to the `networkpiBackups` mount (daily 03:00, keep 7). Evidence from HA 2026-11-11: automatic backup `06aa8ab1` (03:00) is listed on `hassio.networkpiBackups`, so the nightly copy works; the disk-side check below is still pending. Pending: confirm the 03:00 run (`sudo ls -la /srv/ha-backups`), then delete test file `2c9d3f0d.tar`, then close I24 and M4.
- **I25 memory:** check after the 03:00 run (`sudo dmesg -T | grep -i -E 'oom|killed process' | tail`, `free -m`). Available memory fell to 250 MB with `smbd` at 179 MB.
- **Monitor and weekly copy (M6):** drafts on `feat/networkpi-monitor` (`ffa5f69`), dry-run tested. Not installed (Tier 3). Needs: ntfy topic, healthchecks.io check, runner decision, GREEN LIGHT.
- **AdGuard (M7, I26):** plan v0.5 in `docs/adguard-plan.md`. Install waits on I25, I24 and M6. I1 answered: router takes two DNS servers; IPv6 on, not changeable in the router app.
- GitHub token (repo-only) expires 2027-04-24.

## Open items
1. Nabu Casa: cloud backup location removal waits on owner step 3 (see top). Subscription keep or cancel: owner decides; do not cancel until the tunnel and geofencing are tested.
2. Make the repo private (D25), when the owner chooses.
3. Owner on hold: redact the owner email in the aidot note in `docs/sessions/2026-10-23-pi5-cleanup-handoff.md`.
4. Watch: `vcgencmd get_throttled` on networkpi (I11).
5. I14: no `pre-glass-cards` backup. I16: Rooms layout and thermostat areas (M14).
6. Nuvio vs Glass Cards decision, after the test. Nuvio Settings (header, bottom bar, screensaver 5 min) are owner UI follow-ups.
7. Tablet model (I5). Garage lock and Meross stay in the backlog. Hatch excluded from HomeKit (I23).
8. Adhan (M12, I17): ENABLED 2026-11-12 (owner GREEN LIGHT). Supervised runs still pending.

## Device state
- **Pi 5** (192.168.1.36): HA core 2026.11.0, Nuvio 2.31.0. HACS removed by HA OS, Nuvio and Glass Cards resources still load from `/local/community/`. Dashboards: `habib-home` (main, Home v1 applied 2026-11-11), `nuvio-shared`, `habib-home-new` (deleted by the owner 2026-11-11). Adhan package removed 2026-11-09 (`d6a1d09`); prayer-times sensors kept. Backup `pre-dashboard-build` (slug `e91f5e77`). Cloudflare Tunnel live (D39). Nabu Casa still active.
- **networkpi** (192.168.1.39, wired): see above.
- **Mac:** caffeinate running (background task `bf6ir4abo`, started 2026-11-11). Repo `.git` repaired 2026-11-09 by `git fetch --refetch origin` (I29). Working tree matches `origin/main`.
- **Router:** DHCP reservations done. Two DNS fields available (I1).

## Automations
16 automations (2026-11-25 evening): notices via `script.notify_household` (D85); 6 Adhan, 2 arrival garage (dry run), 2 arrival 804 (dry run), 804 low battery, evening all-lights, evening away, outdoor lights, location refresh. Sources in `packages/`.

## Rules in force
Autonomy tiers 0-3 and the session protocol in `CLAUDE.md`. Anything Tier 3 (restarts, tunnel, DNS, firewall, credentials, deletions, front door lock, garage door, enabling automations) waits for the owner's "GREEN LIGHT".
