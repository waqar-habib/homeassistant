# PG Dash (Next) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status:** v1.0, GREEN LIGHT 2026-12-26 (D168). Tasks 1 to 5 done; Task 6 waits for the owner's device checks; Task 7 waits for the tablet (I158). The live config is `dashboards/pg-dash/`, not the attachment (I159). Session note: `docs/sessions/2026-12-26-pg-dash-deploy.md`.

**Goal:** Put PG Dash (Next) 3.6.0 on both iPhones, the MacBook and the kitchen tablet, each with its own ready-made setup, next to HomeDeck until the owner cuts over.

**Architecture:** One storage dashboard `/pg-dash` holds one card. A small wrapper card (`habib-pg-dash`) recognises the signed-in user and device type, saves that device's profile into PG Dash's own per-user storage, then shows the stock PG Dash card. No fork, no restart, no HomeDeck edit.

**Tech stack:** PG Dash (Next) from the HA Marketplace (custom repository), one ES module in `www/habib/`, ha-mcp for dashboards and resources, YAML packages, `tests/ha`.

**Spec:** `docs/ux-handoff/DESIGN_SPEC.md`, `ENGINEERING_PLAN.md` and `ui_inventory.md` on branch `ui/liquid-glass-v2` (personas, devices, safety rules). Liquid Glass visuals are on hold.

**Attachments (exact content to deploy):** `2026-12-25-pg-dash-next/dashboard.json`, `2026-12-25-pg-dash-next/habib-pg-dash.js`.

## Global Constraints

- PG Dash version: exactly `v3.6.0` (tag commit `1e0e37c`). It needs HA 2024.4+ (live: 2026.12.3) and iOS 16.4+ or WebView 111+.
- HomeDeck is not edited or removed. It is the fallback.
- No "all off" may touch a Nursery light or the Hatch. There is no "all on" control.
- 804 is never shown.
- Unlocking and opening the garage always ask first.
- `/local/` is public: no names or entity IDs in `www/habib/`.
- `updatedAt` in `dashboard.json` must be earlier than the moment of deploy. Raise it only to push new settings over a device's own edits.
- Rules 1, 2, 5, 7, 10, 11 and 12 of `CLAUDE.md` apply. No restart is needed.

## Review Focus

1. A phone opens HA at a new address (home, then `ha.thehabibfam.cc`): same setup, no questions. Task 2 test 3.
2. Someone changes a setting on their device, then reloads: the change stays. Task 2 test 2.
3. PG Dash or the wrapper fails to load: HomeDeck is one tap away in the sidebar. Task 6.
4. An entity in the config is renamed or removed: the daily check names it. Task 4.
5. The Update Manager installs a newer PG Dash that nobody reviewed: the daily check reports it. Task 4.

---

## 1. What each person gets

| | Waqar, iPhone 15 Plus | Waqar, MacBook Air | Maham, iPhone | Kitchen tablet (Redmi Pad 2) | Guest |
|---|---|---|---|---|---|
| HA user | Waqar Habib | Macbook or Waqar Habib | Maham Habib | 820 Kiosk | whichever device is handed over |
| Pages | Home, Rooms, Climate, Weather, Media, Security, Family (groceries), Alerts | same | Home, Rooms (lights), Family (groceries) | Home, Rooms, Climate, Weather, Media, Security, Family | separate `/guest-home` page |
| Home shows | weather, needs attention, 4 scenes, Pause Prayer, Skip Evening Lights, groceries, family, prayer times | same, 3 columns | weather, 3 room light buttons, scenes, Noor's bedtime, Story time, groceries, prayer times | clock, weather, Kitchen lights, groceries, room light buttons, scenes, prayer times | living room, kitchen and guest lights, HomePod volume, upstairs temperature |
| Navigation | bottom bar | left rail | bottom bar, 3 pages | left rail, back to Home after 2 minutes | none |
| Nursery | yes, asks first | yes, asks first | yes, asks first | hidden | hidden |
| Lock and garage | yes, asks first | yes, asks first | page hidden | yes, asks first (as HomeDeck does today) | hidden |

This filters what is shown. It is not security: all four accounts are HA administrators.

### Live data behind it (ha-mcp, 2026-12-25 19:40 CST)

668 entities, 16 areas, 3 floors, 0 repairs. All 71 existing entity IDs in `dashboard.json` were found live; the 72nd is the helper Task 5 creates. PG Dash's own room builder was run on the live data. It showed:

| Finding | Handling |
|---|---|
| 804 lock appears as a room and on Security | on the card's `exclude` list, so it is gone on every device |
| Thermostats sit in a "Climate" area, so no room has a temperature | placed in Living Room and Game Room, on the displays only |
| "Climate", "Security", "System", "Routines" show as rooms | switched off as rooms (Appliances stays for Waqar: washer and dryer) |
| The Hatch is in Master Bedroom | held out of "All media off", asks first, hidden on the tablet |
| Garage is called "Garage Door Light Garage door" | renamed on the card only |

### Compared with the v2.0 spec

| Spec item | In PG Dash |
|---|---|
| Nursery two-tap | A tap asks "Are you sure?". **Gap:** sliding to dim does not ask |
| Doorbell pop-up | Yes, Task 5 |
| Calendar | Off until a calendar is connected (I155) |
| Climate hold badge and resume | **Gap:** not shown (I156) |
| Oven, dishwasher, microwave, litter box | **Gap:** PG Dash has no controls for them. HomeDeck still does |
| Tablet clock, night look, motion wake | Unchanged: PG Dash's own screen saver is off, Kiosk Satellite keeps the job |

### Risks

| Case | Outcome |
|---|---|
| Best | Every device opens finished, with no setup questions |
| Base | One or two layout fixes per device after screenshots |
| Worst | PG Dash misbehaves on iPhone (its author has not tested iOS). Stay on HomeDeck and delete the dashboard |

Third-party code runs in the browser with each user's admin rights, as HomeDeck does. The source names two hosts for loading theme files (jsDelivr and GitHub raw). The Flat theme used here has no file of its own.

---

## 2. Tasks

### Task 1: Preflight, backup, install

**Files:** none in git. **Produces:** Marketplace plugin `pg-dash-next` and its dashboard resource.

- [ ] **Step 1:** `git pull`, then `git checkout -b feat/pg-dash`. `ha core check` must pass. `ha_get_overview`: 0 repairs.
- [ ] **Step 2:** If the ha-mcp app updated itself to 10.0.0 (it was waiting on 12-25), reconnect and read its skill guide again.
- [ ] **Step 3:** Check the project's open GitHub issues for iOS, Redmi or 3.6.0 problems. Not done during planning: the query was blocked.
- [ ] **Step 4:** `ha backups new --name "pre-pg-dash"`. Record the slug.
- [ ] **Step 5:** `ha_manage_hacs(action="add_repository", repository="power-geek-tech/pg-dash-next", category="plugin")`, then `ha_manage_hacs(action="download", repository_id="power-geek-tech/pg-dash-next", version="v3.6.0")`.
- [ ] **Step 6:** `ha_config_list_dashboard_resources`: one new module URL containing `pg-dash-next.js`. If it is missing, add it with `ha_config_set_dashboard_resource`.
- [ ] **Step 7:** Compare the installed `www/community/pg-dash-next/pg-dash-next.js` with the reviewed SHA-256 `4425b4d37a5df3d2b8551da92054deb52213787c989b7e2956504c17f5c77c0f`. If it differs, stop and review.

### Task 2: Wrapper card

**Files:** Create `www/habib/habib-pg-dash.1.js` (copy of the attachment), `tests/ui/habib-pg-dash.test.mjs`.

**Produces:** element `habib-pg-dash`; `seed({hass, displays, base, local, ua, touch}) -> Promise<string|null>`; `matchDisplay(displays, user, kind)`; `deviceKind(ua, touch) -> 'iphone'|'android'|'mac'|null`.

- [ ] **Step 1: Write the test** with a fake `localStorage` and a fake connection that stores `frontend/set_user_data`:
  1. New iPhone, user "A": returns the profile ID; stored profile contains the base settings; `pg-dash:display-id` is set.
  2. Stored profile with a newer `updatedAt` and `accent: 'mint'`: a second `seed` leaves `mint`.
  3. Empty `localStorage`, same user (new address): returns the same ID and leaves the stored profile unchanged.
  4. Unknown user: returns `null` and writes nothing.
  5. `pg-dash:display-id` is already `other`: returns `null` and writes nothing.
  6. `deviceKind` returns `null` for a Macintosh user agent with `touch` 5 (an iPad).
- [ ] **Step 2:** `node --test tests/ui/habib-pg-dash.test.mjs` fails (module not found).
- [ ] **Step 3:** Copy the attachment to `www/habib/habib-pg-dash.1.js`.
- [ ] **Step 4:** Run the test again: 6 pass. `grep -cE "waqar|maham|kiosk|light\." www/habib/habib-pg-dash.1.js` prints `0`.
- [ ] **Step 5:** Commit `feat(pg-dash): add device setup wrapper`.

The resource is added after the file is on `main` (Task 3), because HA serves `/config/www`. Every later version gets a new file number: `/local/` is cached for 31 days.

### Task 3: Dashboards

**Files:** Create `dashboards/pg-dash/dashboard.json` (copy of the attachment), `dashboards/pg-dash/guest.json`.

- [ ] **Step 1:** Write `guest.json`: one `sections` view, path `guest`, built-in cards only. Tiles: `light.living_room_lights`, `light.kitchen_lights`, `light.guest_room_nightstand`, `media_player.living_room_homepod` (feature `media-player-volume-slider`), `climate.upstairs` (feature `target-temperature`, name "Upstairs temperature").
- [ ] **Step 2:** Commit `feat(pg-dash): add dashboard configs`.
- [ ] **Step 3:** Add resource `/local/habib/habib-pg-dash.1.js` (type module).
- [ ] **Step 4:** Create `pg-dash` with `ha_config_set_dashboard` (title "PG Dash", icon `mdi:tablet-dashboard`, in sidebar, config from the file, current BestPracticeKey).
- [ ] **Step 5:** Create `guest-home` the same way (title "Guest", icon `mdi:account-heart`).
- [ ] **Step 6:** Read both back: the stored config equals the files.

### Task 4: Check, tests and daily watch

**Files:** Create `tools/pg_dash_check.py`, `packages/pg_dash_watch.yaml`, `tests/ha/suites/pg_dash.yaml`. Pattern: `tools/homedeck_check.py`, `packages/homedeck_watch.yaml`.

**Produces:** `pg_dash_check.py` prints `{"problems": [...]}`; `shell_command.pg_dash_check`; `automation.pg_dash_daily_safety_check` at 09:42, `quiet` level, notice only on failure.

- [ ] **Step 1: Write the suite:**
  - the check returns `{"problems": []}`
  - dashboards `pg-dash` and `guest-home` exist
  - both resources are registered
  - the daily check is on
  - `shell_command.pg_dash_check` exists
- [ ] **Step 2:** `python3 tests/ha/run.py pg_dash` fails.
- [ ] **Step 3: Write the check.** It reads the live dashboard config and the entity registry and reports:
  - `lock.804_front_door` missing from `exclude`
  - any Nursery light or `media_player.nursery_hatch_media_player` missing from `allOffSkip`
  - `confirmSecurity` not true
  - a referenced entity that no longer exists
  - an installed version other than `3.6.0`

  It checks what is deployed. Changes made later on a device live in that user's storage and are not covered.
- [ ] **Step 4:** Add the package, `ha core check`, reload shell commands and automations.
- [ ] **Step 5:** Suite passes. Commit `feat(pg-dash): add safety check and tests`.

### Task 5: Doorbell on the tablet

**Files:** Create `packages/pg_dash_doorbell.yaml`; extend the suite.

**Produces:** `input_text.kitchen_tablet_page` (already set as the tablet's `pageHelper`); automation `pg_dash_doorbell_on_tablet`.

- [ ] **Step 1:** Add suite cases: the helper exists, the automation is on.
- [ ] **Step 2:** Automation: trigger on `event.outdoor_front_door_ding` (event type `ring`), mode `restart`. Actions: turn off `switch.820kiosk_screensaver_active` (`continue_on_error`), set the helper to an empty text, then to `camera.outdoor_front_door_live_view`; after 60 s set it to `home`.
- [ ] **Step 3:** `ha core check`, reload input texts and automations, run the suite. Commit `feat(pg-dash): show the doorbell on the tablet`.

If the tablet still shows HomeDeck, the helper changes and nothing visible happens.

### Task 6: Phones and MacBook

- [ ] **Step 1:** Merge to `main` and push. Run `python3 tests/ha/run.py pg_dash --notify --build "PG Dash dashboard"`.
- [ ] **Step 2 (owner):** Open **PG Dash** in the sidebar on Waqar's iPhone, the MacBook and Maham's iPhone. Expected: a finished Home and no setup questions.
- [ ] **Step 3 (owner):** On each device check that one lamp switches; a Nursery lamp asks first; the front door asks before unlocking (cancel it); 804 is nowhere. On Waqar's iPhone repeat on cellular.
- [ ] **Step 4:** Fix what the owner reports in `dashboard.json`. To push a fix over saved settings, set `updatedAt` to the current time.

Fallback on any device: open HomeDeck in the sidebar.

### Task 7: Kitchen tablet

**Blocked until the tablet is back online** (I158).

- [ ] **Step 1:** `binary_sensor.820kiosk_connectivity` is `on`. Note the current values of `select.820kiosk_dashboard_view` and `select.820kiosk_default_dashboard` (expected `homedeck`).
- [ ] **Step 2:** Set `select.820kiosk_dashboard_view` to the PG Dash option. Leave the default dashboard alone for now.
- [ ] **Step 3:** Run `sh tools/kiosk_screenshot.sh <scratchpad>/pg-home.jpg` and open the picture. Expected: three columns, groceries visible, nothing cut off, no setup questions. If it shows the compact layout, turn on `switch.820kiosk_ha_kiosk_mode` and take another.
- [ ] **Step 4:** Screenshot Rooms, Security and Media the same way. Expected: no Nursery, no 804, no Hatch.
- [ ] **Step 5:** After 5 minutes the flip clock starts, and a tap returns to PG Dash. Ask the owner to press the doorbell once.
- [ ] **Step 6:** Set `select.820kiosk_default_dashboard` to PG Dash.

Rollback: set both selects back to `homedeck`.

### Task 8: Soak and close

- [ ] **Step 1:** Look for a way to keep the Update Manager from installing PG Dash by itself, and use it. If there is none, skip each new version until it is reviewed.
- [ ] **Step 2:** Soak for 3 days with HomeDeck in place. The daily check stays silent.
- [ ] **Step 3 (owner):** Make PG Dash the default dashboard in each person's HA profile.
- [ ] **Step 4:** Update `HANDOFF.md`, `docs/decisions.md`, `docs/milestones.md`, `docs/issues.md`, the dashboard row in `CLAUDE.md` (I157) and the session note.

HomeDeck's removal is a separate Tier 3 decision.

## 3. Rollback

1. Delete dashboards `pg-dash` and `guest-home` and the wrapper resource.
2. `ha_manage_hacs(action="remove", repository_id="power-geek-tech/pg-dash-next")`.
3. `git revert -m 1` the merge of `feat/pg-dash`, `ha core check`, reload automations and shell commands.
4. Full restore only if needed: backup `pre-pg-dash`.

Each user's saved PG Dash settings stay in HA storage and do nothing.

## 4. Approval

| Item | Tier | Default if the owner only says GREEN LIGHT |
|---|---|---|
| Tasks 1 to 6 | 2 | run in one pass |
| Task 7, tablet | 2 | runs when the tablet is online |
| Tablet operates lock and garage | owner choice | yes, asking first, as HomeDeck does now |
| Calendar (I155) | 3, credentials | stays off |
| HomeDeck removal | 3 | not included |

## 5. Not verified

1. The final `dashboard.json` was checked for valid JSON, live entities and areas. It was not run through PG Dash's profile cleaner (that command was blocked). Task 6 shows whether every setting took.
2. The wrapper's save logic passed a scratch test against PG Dash 3.6.0's own storage code on 12-25. The wrapper has not run in a browser.
3. The tablet's screen size in browser pixels is unknown, so its layout is a prediction until Task 7 Step 3.
4. The option names of the tablet's dashboard selects were not readable while it is offline.
