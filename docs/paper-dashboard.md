# Paper dashboard, end to end (`/paper-home`, version 1.5.4)

Paper is the household's default Home Assistant dashboard (D169 to D173). It is one custom card that fills the page and draws everything itself. No build step, no cloud service, no third-party card.

1. [What you see](#1-what-you-see)
2. [How it is built](#2-how-it-is-built)
3. [Settings file](#3-settings-file-dashboardjson)
4. [People and permissions](#4-people-and-permissions)
5. [Safety](#5-safety)
6. [What is remembered, and where](#6-what-is-remembered-and-where)
7. [Data behind the charts](#7-data-behind-the-charts)
8. [Look and sizes](#8-look-and-sizes)
9. [Home Assistant's bar and sidebar](#9-home-assistants-bar-and-sidebar)
10. [Change something](#10-change-something)
11. [Test](#11-test)
12. [Release and rollback](#12-release-and-rollback)
13. [When something is wrong](#13-when-something-is-wrong)
14. [What differs from the 1.3 design guide](#14-what-differs-from-the-13-design-guide)

## 1. What you see

| Page (`id`) | Cards |
|---|---|
| Home (`today`) | Date and weather, prayer times, favorites, scenes, climate, doors. Wide screens add the front door picture, weather and "Worth a look" |
| Climate | House average and mode per floor; one card per floor with Heat and Cool; last 24 hours. The bronze button on a floor opens its own chart |
| Lights (`rooms`) | One card per room, one tile per lamp, dimmer on the tile, a button for the whole room |
| Energy, **hidden** since 1.4 | By the hour (yesterday or today), last 7 days (tap a day), today and this month |
| Security | Cameras, recent activity, state of the house, doors, family |
| Outside | Outdoor lamps, weather, garage door, garage camera, tonight's exceptions |
| House | Shopping, litter box, appliances, listening, tonight, family, technical facts |

- **Header:** title, short facts (a tap opens their page), Home, Menu. It stays on top while scrolling.
- **Floating dock** (1.5): every page that is switched on, one tap away, and a + button (Find, or add to shopping). Along the bottom on a phone; down the right edge on the tablet and computers, with the clock, Arrange and Display. Not shown to someone with one page (guests).
- **Menu:** pages, Find (also adds to shopping), Arrange, Show or hide pages, Paper and display, show the Home Assistant bar. `⌘K` or `Ctrl K` opens Find.
- **Menu, Show or hide pages** has a switch per page. Home always shows. A hidden page is gone from the menu, Find and every link; its cards keep their order and can still be added to other pages.
- **Every card folds** with the arrow at its top right. Folded, it keeps one line of news.
- **On a phone, Prayer Times, Favorites, Scenes and Doors start folded** (1.5, Favorites since 1.5.1); on the tablet and computers they start open. Opening or folding one is remembered on that device.
  - Folded Prayer Times is the next-prayer panel alone; a tap opens the card.
  - Folded Favorites (1.5.1) is round buttons with short names: six across on a phone, three to a row on the tablet and computers (1.5.2). One tap switches, the Nursery takes two, a long press opens details. Tap the title to open the full card, for Edit and dimming.
  - Folded Scenes and Doors keep one round button per scene, lock and garage. **Tap twice** (any speed, within 4 seconds).
- **Labels are in title case** (1.5): names, headings, buttons and states. Sentences (messages and hints) stay sentences. New names in `dashboard.json` must be written that way; a test checks it.
- **A long press** on a lamp opens Home Assistant's own details (colour, history).
- **The kitchen tablet** goes back to Home after 2 minutes and shows the doorbell by itself.

### The kitchen tablet's pages (1.5.3)

The tablet has its own page rules (`"fixed": true` in its settings). Phones, the iPad and computers are unchanged.

- **Every page is exactly as tall as the screen and never scrolls.** Status pills, Menu and the dock are the same on every page, in the same place.
- **Widgets come in three shades** (1.5.4): light, medium and dark, so that widgets next to each other differ. The page behind them is one background. The place decides, not the widget, so shades are chosen again when a widget is dropped; while it is dragged they all stay. Cameras are pictures and have none. A single button that is on stays bright. Only a page that three shades cannot solve keeps one short edge with equal neighbours.
- **Favorites** is a page of its own, after Home, and starts blank. Add a Widget offers cards, whole rooms, and single lamps, rooms and scenes as one button each.
- **Every card is a widget.** The Arrange button in the dock works on every page: drag to move, pull the bronze corner to resize, x to remove. A frame shows where it lands; red means there is no room. Dropped on one other widget, the two change places. With a keyboard: arrows move, Shift and arrows resize.
- **Upstairs and Downstairs are two widgets.** From 9 rows tall they add the last 24 hours.
- **A widget fits its box by itself**, in this order: larger or normal text, the same card set closer together, smaller text (never under 85%), its compact form (prayer times, favorites, scenes, doors). What still does not fit is behind **Show All**, which opens the whole card. The text size setting is the size to aim for; a page may use less so that it fits.
- **Home keeps its columns** until someone moves a widget there. Put Back the Original undoes that; on Favorites it is Clear the Page.
- A small Doors or Scenes widget has the folded card's buttons, so it takes two taps (section 5). The full Doors widget keeps press and hold.

## 2. How it is built

```
Lovelace dashboard "paper-home" (storage mode)          resource: /local/habib/paper/habib-paper.js?v=<version>
 └ 1 view, type panel
    └ custom:habib-paper + settings (dashboards/paper/dashboard.json)
       ├ habib-paper.js     shell: HA connection, saved choices, pages, header, every service call
       ├ core.js            rules without DOM: people, permissions, safety, layouts, prayer times
       ├ data.js            history and statistics: loading and parsing
       ├ grid.js            the tablet's free pages: placing widgets and choosing their shades, without DOM
       ├ board.js           the tablet's free pages: drawing, dragging, text that fits
       ├ kit.js             shared parts: head, tile, slider, segments, hold button
       ├ modal-shell.js     dialogs: menu, find, display, favorites, doorbell, floor chart
       ├ charts.js          <paper-chart> (drag to read) and sparklines
       ├ styles.js, icons.js
       └ cards/             overview, rooms, climate, energy, security, outside, house
```

A card is an object, not a separate web component:

```js
name: { title, brief(p, arg), draw(p, arg), bare }
```

| Part | Meaning |
|---|---|
| `p` | the Paper element: `p.st(id)`, `p.do(...)`, `p.flip(...)`, `p.open(...)`, `p.fetch(...)`, `p.c` (settings this person may see) |
| `arg` | what follows the colon in an id: `room:kitchen`, `cam:garage` |
| `brief` | the one line shown when folded |
| `shut` | optional: draws the whole folded card instead of that line (prayers, scenes, doors) |
| `bare` | the card draws several cards itself (floors, cameras) |

Lit 3.3.3 (BSD), Newsreader and Hanken Grotesk (OFL) are served from the Pi. **`/local` is public:** no name and no entity ID may be in `www/habib/paper/`. A test checks it.

| Around it | Purpose |
|---|---|
| `packages/paper_doorbell.yaml` | a ring ends the tablet's screensaver |
| `packages/paper_outdoor.yaml` | `sensor.outdoor_temperature`, so the charts have an outside line |
| `packages/paper_watch.yaml`, `tools/paper_check.py` | daily safety check at 09:43, quiet notice on failure only |

## 3. Settings file (`dashboard.json`)

The only file with names and entity IDs. It is the complete Lovelace config: `views[0].cards[0]` holds everything below.

| Key | What it holds |
|---|---|
| `version` | must equal `VERSION` in `core.js` |
| `never_show` | blocked for everyone, whatever else says (804 door) |
| `isolated` | Nursery devices: always two taps, never inside a group or scene |
| `hidden_pages` | page ids hidden until a person switches them on; now `["energy"]`. Home cannot be hidden |
| `personas` | per kind of person: `users`, `pages`, `favorites`, `hide`, `only`, `hide_entities`, `max_live` |
| `rooms` | `group`, `lights`, `extras`, `icon`, `short` (optional, on a room, lamp or extra: the name under a folded favorite, at most two words of 8 letters); `nursery: true` or `outdoor: true` where it applies |
| `climate`, `climate_limits`, `outdoor_temp` | floors, allowed range, outside sensor |
| `doors` | `safety`: `hold` or `double_tap`; `sensor` and `battery` are optional |
| `cameras` | `id`; `live_only: true` when the camera has no still picture |
| `energy.sources` | per meter: `today`, `month`, `last_month`, `color` (`green`, `bronze`, `slate`, `terra`), `icon` |
| `activity` | what counts as an event, and its wording |
| `litter`, `appliances`, `media`, `scenes`, `overrides`, `attention`, `system`, `people`, `prayers`, `doorbell` | one list per card |

A page:

```json
{"id": "climate", "title": "Climate", "icon": "thermo", "pills": ["inside", "outside"], "widths": [1, 2.1],
 "layout": {"phone": [["zones", "comfort"]], "tablet": [["comfort"], ["zones"]], "wide": [["comfort"], ["zones", "climate24"]]}}
```

- `canvas` (used where the person has `fixed`): a free page, 12 columns by 24 rows. Each widget is `[id, column, row, width, height]`, counted from 0. `[]` is a blank page; without `canvas` the page uses its `wide` columns. A widget that overlaps or leaves the page stops the card with a message.
- `fixed` and `pills` on a person: pages that fill the screen, and the same status pills on all of them.
- `floor:<name>` is one thermostat, `item:<entity>` one button. `item` works only for what may be a favorite.
- `layout`: columns, each a list of card ids. `widths` applies to wide screens while the page still has that many columns.
- `pills`: `prayer family inside outside lights lights_in lights_out doors garage cameras energy shopping`.
- `added`: cards that joined a page later. People who arranged that page get them once.
- A wrong card id or safety word stops the card with a message that names it.

## 4. People and permissions

| Kind | Users | Sees | Live cameras at once |
|---|---|---|---|
| admin | Waqar, Macbook | everything | 4 (2 on a phone) |
| family | Maham | everything except technical facts | 2 |
| kiosk | 820 Kiosk | as family, without the Hatch switch | 1 |
| guest | anyone else | date, prayers, 3 rooms, music, weather | 0 |

Permission follows the cards. A device can be changed only if a card this person may see lists it as writable (`moduleEntities` in `core.js`). Everything else is refused, including unknown services and calls aimed at an area or a label. Favorites and Find are shortcuts and add no permission.

## 5. Safety

| Control | How it asks |
|---|---|
| Front door lock, both ways | press and hold for 0.9 seconds |
| Front door and garage on the **folded** Doors card (1.5, owner) | second tap within 4 seconds, however fast |
| Scenes on the **folded** Scenes card (1.5, owner) | second tap within 4 seconds, however fast |
| Garage door, both ways | second tap within 4 seconds |
| Nursery lamps, dimmers, scenes, Hatch | second tap |
| Thermostat mode; Tonight switches | second tap |
| A lock or door without a `safety` setting | press and hold |
| 804 door | never shown, never called |

Two taps faster than 0.35 seconds count as one, except on the folded cards' buttons, where a quick double tap is the gesture. Letting go early cancels a hold. There is no PIN: a PIN checked in the browser can be read by anyone who can open the page.

> **These rules exist only inside Paper.** HomeDeck, the Home Assistant app, voice and other dashboards do not know them, and any signed-in user can still call the lock or garage there. To restrict a lock or door everywhere, do it in Home Assistant, at the entity and script level:
>
> 1. Do not expose the entity to voice assistants, and hide it so it does not appear in generated dashboards.
> 2. On other dashboards, use a script with a condition (who is home, time of day, a confirmation) instead of the entity itself.
> 3. Hiding is not a lock: Home Assistant has no per-person setting for a single entity. A person who must not open a door should not have a login that can.

## 6. What is remembered, and where

| What | Where | Belongs to |
|---|---|---|
| Arranged pages, favorites, shown and hidden pages | Home Assistant user data, key `habib_paper` (`layouts`, `seen`, `favorites`, `pages`) | the Home Assistant login, on every device that uses it (the Mac and the tablet have their own) |
| Free pages of the tablet (1.5.3) | the same user data, `canvas`, per screen kind and page | the tablet's login |
| Folded and opened cards, text size, day or night, solid cards, HA bar | browser storage `habib-paper` | this device |
| Last picture of a camera without stills | browser storage `habib-paper-frame:<camera>` | this device, never sent |

Layouts are saved per screen kind (`phone:`, `tablet:`, `wide:`) and page. Pages arranged on the kitchen tablet before 1.3 are saved under `tablet:` and still used.

## 7. Data behind the charts

| Chart | Source | Kept |
|---|---|---|
| Climate, floor chart | recorder history of both thermostats and `sensor.outdoor_temperature` | 3 days (`purge_keep_days`) |
| Energy | hourly statistics of `energy_today` of fridge, dryer and washer; the running hour is the live meter | long-term statistics |
| Recent activity | history of doorbell, motion, lock, garage | last 24 hours shown |

- Answers are reused for 5 minutes (climate), 10 minutes (energy) and 1 minute (activity). After a failure Paper asks again after a minute.
- "Usual" is the average of the other days shown.
- Only three appliances report energy. The house has no solar, battery, price or whole-house meter in Home Assistant.
- The outside line is the met.no forecast for the home, not a thermometer.
- Neither thermostat reports whether it is heating at the moment, so no chart shows run time.

## 8. Look and sizes

| Token | Light | Night |
|---|---|---|
| Page | `#eceae5` with a soft gradient | `#171412` |
| Card | `#f7f5f0`, 82% | `#231f1c` |
| On (icons) / on (buttons with text) | `#b0915f` / `#8a6a3c` | `#b98f52` / `#c39a5c` |
| Main button | `#2d2823` | `#efe6d8` |
| Tablet widgets: light, medium, dark | `#fffefb` `#e4d8c3` `#c6b18d` | `#473d34` `#2f2822` `#0d0b09` |
| Heat, cool, good, alert | `#9c4322 #2f6480 #4c7a5e #a3301c` | lighter versions |

- Each tablet shade brings its own text, heat, cool, good and alert colours (`styles.js`, `data-shade`), so words stay above 4.5:1. The browser test measures it. Change a shade and its inks together.
- Radii: 22 card, 15 tile, 999 pill. Hanken Grotesk everywhere; the serif only for the large date. Numbers are tabular.
- Buttons with white text use a darker bronze than the mockups: the lighter one is below the 4.5:1 contrast limit.
- Bronze is on, green is secure, red asks or warns. There is always a word next to the colour.

| Screen | Width | Columns |
|---|---|---|
| phone | under 768 | 1; dialogs come from the bottom |
| tablet | 768 to 1023 | 2 (the dock takes about 100 px) |
| wide | from 1024 | 3, or 4 from 1240 at normal text size |

Text and buttons go from 90 to 160% per device and start at 100% on every screen (1.5.2; tablets started at 120% before). A device that already chose a size keeps it. Android on the kitchen tablet adds another 10%, which enlarges text without telling the layout, so nothing that must fit there may rely on the card's width in `em`. Larger text can lower the number of columns. A card is as tall as what it holds; only a chart grows to fill the screen (1.5.2).

## 9. Home Assistant's bar and sidebar

While Paper is on screen it switches on Home Assistant's own kiosk mode (hides the sidebar) and hides the dashboard's top bar. Leaving Paper restores both. **Menu, Show the Home Assistant bar** brings them back on that device, for example to open HomeDeck or Settings. Any page is also reachable by address, such as `/homedeck`.

## 10. Change something

| Goal | Do |
|---|---|
| Move, add or remove a card for yourself | Menu, Arrange this page |
| Show or hide a page for yourself | Menu, Show or hide pages |
| Show Energy for everyone again | remove `"energy"` from `hidden_pages`, deploy (section 12) |
| Change favorites | Edit on the Favorites card |
| New lamp, room, meter, event | edit `dashboard.json`, deploy (section 12) |
| New card | 1. draw it in `cards/`; 2. list its entities in `moduleEntities` and its id in `allModules` (`core.js`); 3. add it to a page and that page's `added`; give it a size in `SIZE` (`grid.js`); 4. add it to `GUEST_NEVER` in `tools/paper_check.py` if guests must not see it; 5. new version |
| Solar, battery or price later | add the meters to Home Assistant first, then extend `cards/energy.js` |

Never edit files in `/config/www/habib/paper` directly: they are live. Work in a separate copy: `git worktree add -b <branch> <folder> main`.

## 11. Test

| Test | Covers |
|---|---|
| `node --test tests/ui/paper-core.test.mjs tests/ui/paper-data.test.mjs tests/ui/paper-grid.test.mjs` | permissions, safety, layouts, prayer times, history parsing |
| `node tests/ui/paper/browser.mjs <folder>` (needs `PW`, `CHROMIUM`) | every page, light and night, at 1280 x 800, 820 x 1180, 390 x 844 and 1440 x 900, plus the real tablet size; sideways scroll, button size, contrast, cut text; about 140 interactions; on the tablet also: no page scrolls, nothing is cut off without Show All, no widget covers another, the columns are banded |
| CI `paper-ui` | the same in WebKit, the iPhone's engine |
| `python3 tests/ha/test_paper_check.py` | the daily check notices unsafe settings |
| `python3 tests/ha/run.py paper` | live system, read only |
| `sh tools/kiosk_screenshot.sh <file>` | what the kitchen tablet really shows |

The browser tests use made-up data and never contact Home Assistant. On the tablet, `evalJs` through the kiosk gateway can change the page before a screenshot (`c.go('security')`).

## 12. Release and rollback

**Release**

1. In a worktree: change, then `python3 tools/paper_version.py <new>`. Every version a device has loaded needs a new number, because `/local` is cached for 31 days.
2. Run the tests, push the branch, wait for `paper-ui` and `validate`.
3. Merge to `main` in `/config`. Run `ha core check`. If a package changed, reload its integration (template, automation).
4. Set the resource URL to the new `?v=`, then save `dashboard.json` to `paper-home` (`lovelace/config/save`). First check that the live config equals the previous file, so nobody's change is overwritten.
5. Reload the tablet page and take a screenshot. Other devices: reload the app once.
6. `python3 tests/ha/run.py paper --notify --build "Paper <new>"`, commit the report, tag `paper-v<new>`.

**Rollback to 1.5.0** (tag `paper-v1.5.0`): the same steps as below with that tag and `?v=1.5.0`.

**Rollback to 1.4.0** (tag `paper-v1.4.0`): `git checkout paper-v1.4.0 -- www/habib/paper dashboards/paper tests/ha/suites/paper.yaml tests/ui docs/paper-dashboard.md`, set the resource to `?v=1.4.0`, save the old `dashboard.json` to `paper-home`, reload the devices and commit. Saved layouts and favorites work in both.

**Rollback to 1.3.1** (tag `paper-v1.3.1`): `git checkout paper-v1.3.1 -- www/habib/paper dashboards/paper tests/ha/suites/paper.yaml tests/ui`, set the resource to `?v=1.3.1`, save the old `dashboard.json` to `paper-home`, reload the devices and commit. Energy shows again; other choices are ignored.

**Rollback to 1.5.3** (tag `paper-v1.5.3`, banded columns instead of shades): `git checkout paper-v1.5.3 -- www/habib/paper dashboards/paper tests/ui tests/ha/suites/paper.yaml`, set the resource to `?v=1.5.3`, save that `dashboard.json` to `paper-home`, reload the devices and commit. Arranged pages work in both.

**Rollback to 1.5.2** (tag `paper-v1.5.2`): `git checkout paper-v1.5.2 -- www/habib/paper dashboards/paper tests/ui tests/ha/suites/paper.yaml tools/paper_check.py`, `git rm -q --cached --ignore-unmatch www/habib/paper/grid.js www/habib/paper/board.js tests/ui/paper-grid.test.mjs`, set the resource to `?v=1.5.2`, save that `dashboard.json` to `paper-home`, reload the devices and commit. Free pages stay stored and are ignored.

**Rollback to 1.5.1** (tag `paper-v1.5.1`): `git checkout paper-v1.5.1 -- www/habib/paper dashboards/paper tests/ui tests/ha/suites/paper.yaml`, set the resource to `?v=1.5.1`, save that `dashboard.json` to `paper-home`, reload the devices and commit.

**Rollback to 1.2.1** (tag `paper-v1.2.1`)

```bash
git checkout paper-v1.2.1 -- www/habib/paper dashboards/paper tools/paper_check.py tests/ha/test_paper_check.py tests/ha/suites/paper.yaml tests/ui
git rm -rq --ignore-unmatch www/habib/paper/cards www/habib/paper/{kit,data,charts,modal-shell}.js tests/ui/paper-data.test.mjs
```

Then set the resource to `?v=1.2.1`, save the old `dashboard.json` to `paper-home`, reload the devices and commit. Saved layouts and favorites work in both versions. `sensor.outdoor_temperature` can stay.

**Without Paper:** open `/homedeck`, or set it as the default (`ha_config_set_dashboard(url_path="homedeck", set_default=true)` and `select.820kiosk_default_dashboard`).

## 13. When something is wrong

| You see | Likely cause | Do |
|---|---|---|
| "Configuration error" with a sentence | a wrong id in `dashboard.json` | read the sentence, fix that id |
| Old look on one device | cached files | reload the app; check the resource `?v=` |
| "Not connected, values may be old" | Home Assistant is restarting or Wi-Fi is down | wait; it reconnects by itself |
| "The history could not be loaded" | recorder is starting or failing | look at the Home Assistant log for `recorder` |
| No outside line in the charts | the sensor is new or the weather service is offline | it fills during the first 24 hours |
| "did not answer" after a tap | the device did not report back within 10 seconds | check the device itself |
| Sidebar is gone | Paper hides it | Menu, Show the Home Assistant bar |

## 14. What differs from the 1.3 design guide

| Guide or mockup | Paper 1.3 | Why |
|---|---|---|
| Solar, battery, price, self-powered | appliance energy only | none of these exist in Home Assistant here |
| Vacuum page with floor plan | House page | there is no robot vacuum; the litter box is shown there |
| Fans, pergola, 12 cameras, 8 zones | outdoor lamps, 2 cameras, 2 floors | the household's real devices |
| Its `dashboard.json` structure and entity IDs | the existing Lovelace structure, extended | Home Assistant needs `views[].cards[]`, and IDs such as `lock.front_door` do not exist |
| `pin` safety tier | not built | see section 5 |
| Remember which cameras were live | not built | it would start the battery doorbell camera on its own |
| `manifest.json` | `VERSION` and `tools/paper_version.py` | one number, checked by a test |
| Pinch to zoom in charts | drag to read | two fingers belong to the page on phones |
