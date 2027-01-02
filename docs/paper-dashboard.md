# Paper dashboard, end to end (`/paper-home`, version 1.8.2)

Paper is the household's default Home Assistant dashboard (D169 to D173). It is one custom card that fills the page and draws everything itself. No build step, no cloud service, no third-party card.

**The kitchen tablet's look at 1.5.4 is the design standard (D179), and since 1.6.0 every screen follows it (D180).** Section 15 and the appendices describe it in enough detail to build it again from nothing.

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
15. [Design standard: rebuild from a blank canvas](#15-design-standard-rebuild-from-a-blank-canvas), with appendices A to D

## 1. What you see

| Page (`id`) | Cards |
|---|---|
| Home (`today`) | Date and weather, prayer times, doors, favorites, scenes, both floors. Waqar also has State of the House, and the front door picture on the phone |
| Favorites | Nursery, Downstairs, four single lamps or rooms, scenes, date. **On the kitchen tablet** (1.8.2): a large Nursery card, the calendar in the corner, Downstairs, four rooms and the four scenes as one button each |
| Climate | One card per floor with Heat and Cool, weather. Phones and an upright iPad add mode per floor and the last 24 hours; elsewhere both are behind the temperature (its chart, then All Settings) |
| Lights (`rooms`) | Since 1.8 one line per room in three cards (Downstairs, Upstairs, Outside): the mark or name switches the room, the slider dims the lamps that are on, the arrow shows every lamp. A summary with Turn Off Indoors; scenes on larger screens |
| Energy, **hidden** since 1.4 | By the hour (yesterday or today), last 7 days (tap a day), today and this month |
| Cameras (`security`) | Cameras, recent activity, State of the House, doors, family |
| Outdoor (`outside`) | Outdoor lamps, weather, garage door, garage camera, tonight's exceptions |
| Household (`house`) | Shopping, litter box, appliances, listening, tonight, family, technical facts |
| Appliances (`appliances`, `Machines` in the dock) | Since 1.8 a card per machine: a moving picture of what it does, time left, levels, energy, buttons. In the Menu until someone gives it a place in the dock |

- **Header:** title and time, the same four short facts on every page (a tap opens their page), Menu. It stays on top while scrolling.
- **Floating dock** (1.5): up to six pages (seven until 1.7.1), one tap away, and a + button (Find, or add to shopping). Along the bottom on a phone; down the right edge on the tablet and computers, with the clock, Arrange and Display. Not shown to someone with one page (guests).
- **Menu:** pages, Find (also adds to shopping), Arrange, Dock and Pages, Paper and display, show the Home Assistant bar. `⌘K` or `Ctrl K` opens Find.
- **The dock can be rearranged** (1.7.1): hold an icon for a moment and drag it (a mouse just drags), or use Menu, Dock and Pages, with arrows and a switch per page. **The first icon is the page that opens**, and the one the kitchen tablet goes back to: Favorites, until someone changes it. The dock keeps its size and its six places; further pages are in the Menu.
- **Menu, Dock and Pages** also switches pages on and off; one switched on joins at the end. Home always shows. A hidden page is gone from the menu, Find and every link; its cards keep their order and can still be added to other pages.
- **Every card folds** with the arrow at its top right. Folded, it keeps one line of news.
- **On a phone, Prayer Times, Favorites, Scenes and Doors start folded** (1.5, Favorites since 1.5.1); on the tablet and computers they start open. Opening or folding one is remembered on that device.
  - Folded Prayer Times is the next-prayer panel alone; a tap opens the card.
  - Folded Favorites (1.5.1) is round buttons with short names: six across on a phone, three to a row on the tablet and computers (1.5.2). One tap switches, a long press opens the light menu. Tap the title to open the full card, for Edit and dimming.
  - Folded Scenes and Doors keep one round button per scene, lock and garage. **Tap twice** (any speed, within 4 seconds).
- **Labels are in title case** (1.5): names, headings, buttons and states. Sentences (messages and hints) stay sentences. New names in `dashboard.json` must be written that way; a test checks it.
- **A long press** on a lamp or a room's button opens the light menu (1.8.2), a sheet that comes up from below: on or off, brightness, and three colors: 2700K, 3500K and red. Pull it down, tap beside it or press x to close. On anything that is not a lamp a long press opens Home Assistant's own details.
- **The kitchen tablet is dark from 23:00 to 06:00** (1.8.2), whatever Paper and Display says. Its brightness follows the same hours (`packages/kiosk_dashboard_brightness.yaml`).
- **The kitchen tablet** goes back to the first page of its dock after 2 minutes and shows the doorbell by itself.

### Pages that fill the screen

Since 1.6.0 on every tablet lying down, computer and larger screen (`"fixed": true`, width from 1024 and height from 600); before that on the kitchen tablet only. Phones, an upright iPad and very low windows scroll instead (section 15.12).

- **Every page is exactly as tall as the screen and never scrolls.** Status pills, Menu and the dock are the same on every page, in the same place.
- **Widgets come in three shades** (1.5.4): light, medium and dark, so that widgets next to each other differ. The page behind them is one background. The place decides, not the widget, so shades are chosen again when a widget is dropped; while it is dragged they all stay. Cameras are pictures and have none. A single button that is on stays bright. Only a page that three shades cannot solve keeps one short edge with equal neighbours.
- **Favorites** is a page of its own, after Home, with the widgets of section 15.8. Add a Widget offers cards, whole rooms, and single lamps, rooms and scenes as one button each.
- **Every card is a widget.** Arrange works on every page and every screen (Menu, or the dock): drag to move, pull the bronze corner to resize, x to remove. A frame shows where it lands; red means there is no room. Dropped on one other widget, the two change places. On a phone and an upright iPad **hold a widget for a moment, then move it**; a quick swipe scrolls, and the other widgets make way (15.9). With a keyboard: arrows move, Shift and arrows resize.
- **Upstairs and Downstairs are two widgets.** From 18 rows tall they add the last 24 hours.
- **What is in a widget follows its size** (1.7): text, icons, sliders and spacing grow and shrink with its width and its height, already while the corner is pulled. Text stays between 85% and 300%, buttons at least 44 px. What does not fit even then turns compact (prayer times, favorites, scenes, doors) or is behind **Show All**, which opens the whole card. At its approved size a widget looks exactly as approved.
- **Home and Climate keep their columns** until someone moves a widget there. Put Back the Original returns any page to the standard.
- A small Doors or Scenes widget has the folded card's buttons, so it takes two taps (section 5). The full Doors widget keeps press and hold.

## 2. How it is built

```
Lovelace dashboard "paper-home" (storage mode)          resource: /local/habib/paper/habib-paper.js?v=<version>
 └ 1 view, type panel
    └ custom:habib-paper + settings (dashboards/paper/dashboard.json)
       ├ habib-paper.js     shell: HA connection, saved choices, pages, header, every service call
       ├ core.js            rules without DOM: people, permissions, safety, layouts, prayer times
       ├ data.js            history and statistics: loading and parsing
       ├ grid.js            free pages: placing widgets, choosing shades, scale of larger screens, without DOM
       ├ board.js           free pages: drawing, dragging, text that fits; shades on every page
       ├ dock.js            the dock: its six pages, dragging them to another place
       ├ kit.js             shared parts: head, tile, slider, segments, hold button
       ├ modal-shell.js     dialogs: menu, find, display, favorites, doorbell, floor chart
       ├ charts.js          <paper-chart> (drag to read) and sparklines
       ├ styles.js, icons.js
       ├ machines.js        what each machine is doing, without DOM (1.8)
       ├ art.js             the machines' pictures (1.8)
       └ cards/             overview, rooms, climate, energy, security, outside, house, machines, state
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
| `isolated` | Nursery devices: never inside a group or scene (one tap since 1.8.2) |
| `hidden_pages` | page ids hidden until a person switches them on; now `["energy"]`. Home cannot be hidden |
| `dock` | the house's order of the pages; the first one opens (1.7.1). A person's own order goes before it |
| `personas` | per kind of person: `users`, `pages`, `favorites`, `hide`, `only`, `hide_entities`, `max_live` |
| `rooms` | `group`, `lights`, `extras` (switches or scenes shown beside the lamps), `icon`, `short` (optional, on a room, lamp or extra: the name under a folded favorite, at most two words of 8 letters); `level` (the card on the Lights page); `nursery: true` or `outdoor: true` where it applies |
| `climate`, `climate_limits`, `outdoor_temp` | floors, allowed range, outside sensor |
| `doors` | `safety`: `hold` or `double_tap`; `sensor` and `battery` are optional |
| `cameras` | `id`; `live_only: true` when the camera has no still picture |
| `energy.sources` | per meter: `today`, `month`, `last_month`, `color` (`green`, `bronze`, `slate`, `terra`), `icon` |
| `activity` | what counts as an event, and its wording |
| `appliances` | per machine `id`, `kind` (its picture), `status` with its states, and what it has of `remaining`, `total`, `door`, `clean`, `steps`, `temp`, `heater`, `timer`, `gauges` (`below` or `above` is the limit), `checks`, `facts`, `energy`, `light`, `settings`, `controls`. **Only what stands in `controls`, `light` and `settings` can ever be sent**; `ready` names the machine's Remote Start |
| `attention` | what State of the House watches besides doors, cameras and lamps: `entity` or `entities`, `states`, `below` or `offline`, `name`, `say`, `battery: true` for the Batteries row |
| `media`, `scenes`, `overrides`, `system`, `people`, `prayers`, `doorbell` | one list per card |

A page:

```json
{"id": "climate", "title": "Climate", "icon": "thermo", "widths": [1, 2.1],
 "layout": {"phone": [["floor:upstairs", "floor:downstairs", "weather"]], "tablet": [["floor:upstairs", "floor:downstairs"], ["weather"]], "wide": [["floor:upstairs", "floor:downstairs"], ["weather"]]}}
```

- `canvas` (used where the person has `fixed`): a free page, 24 columns by 48 rows (12 by 24 up to 1.6). Each widget is `[id, column, row, width, height]`, counted from 0. `[]` is a blank page; without `canvas`, or in a very low window, the page uses its `wide` columns. A widget that overlaps or leaves the page stops the card with a message.
- `fixed` and `pills` on a person: pages that fill the screen, and the same status pills on all of them.
- `arranged` on a person: a name for the current standard, now `1.6`. Pages are saved under that name, so changing it starts everybody on the new standard; what was saved before stays stored but is not used. The kitchen tablet has none: its arrangement is the standard. `arranged` on a page does the same for that page only, for everyone (Lights, `1.8`).
- `night` on a person, `[from, to]` in hours: the page is dark then (the tablet: `[23, 6]`; change it together with the brightness package).
- `month` is the calendar: this month, today marked, the Hijri date. It shows no appointments (no calendar is connected, I155).
- `floor:<name>` is one thermostat, `item:<entity>` one button. `item` works only for what may be a favorite.
- `layout`: columns, each a list of card ids. `widths` applies to wide screens while the page still has that many columns.
- `pills` (on a page only when the person has none): `prayer family inside outside lights lights_in lights_out doors garage cameras energy shopping`.
- `short`: the word in the dock when the title is longer than 9 letters.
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
| Nursery lamps, dimmers, colors, Story Time, Noor's Bedtime | one tap (owner, 1.8.2; two until 1.8.1) |
| Hatch Brown Noise (Bedroom, since 1.7.2) | one tap |
| A room's slider (1.8) | at once. It reaches only lamps that are on |
| Light menu (1.8.2) | at once |
| Washer and dryer start and stop, dishwasher start, pause and cancel, litter box Clean Now (1.8) | second tap; a start only while Remote Start is on at the machine |
| Oven (1.8) | light one tap, Turn Off second tap. **It cannot be heated from here** |
| Fridge and freezer temperature (1.8) | plus and minus change only the number shown; Set sends it. Whole degrees within the fridge's own limits |
| Thermostat mode; Tonight switches | second tap |
| A lock or door without a `safety` setting | press and hold |
| 804 door | never shown, never called |

Two taps faster than 0.35 seconds count as one, except on the folded cards' buttons, where a quick double tap is the gesture. Letting go early cancels a hold. There is no PIN: a PIN checked in the browser can be read by anyone who can open the page.

> **These rules exist only inside Paper.** The Home Assistant app, voice and other dashboards do not know them, and any signed-in user can still call the lock or garage there. To restrict a lock or door everywhere, do it in Home Assistant, at the entity and script level:
>
> 1. Do not expose the entity to voice assistants, and hide it so it does not appear in generated dashboards.
> 2. On other dashboards, use a script with a condition (who is home, time of day, a confirmation) instead of the entity itself.
> 3. Hiding is not a lock: Home Assistant has no per-person setting for a single entity. A person who must not open a door should not have a login that can.

## 6. What is remembered, and where

| What | Where | Belongs to |
|---|---|---|
| Arranged pages, favorites, shown and hidden pages | Home Assistant user data, key `habib_paper` (`layouts`, `seen`, `favorites`, `pages`, `dock`, `house` for the rows of State of the House) | the Home Assistant login, on every device that uses it (the Mac and the tablet have their own) |
| Free pages | the same user data, `boards`, per screen kind and page, since 1.7 on the finer grid. `canvas` holds pages saved up to 1.6; they are read and doubled until the page is saved again | the login |
| Folded and opened cards, text size, day or night, solid cards, HA bar | browser storage `habib-paper` | this device |
| Last picture of a camera without stills | browser storage `habib-paper-frame:<camera>` | this device, never sent |

Layouts are saved per screen kind (`phone:`, `tablet:`, `wide:`) and page, since 1.6.0 with the name of the standard (`phone:today@1.6`), except on the kitchen tablet. Pages arranged on the kitchen tablet before 1.3 are saved under `tablet:` and still used.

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

The kitchen tablet in full detail: section 15.

| Token | Light | Night |
|---|---|---|
| Page | `#eceae5` with a soft gradient | `#171412` |
| Pills, dock, dialogs | `#f7f5f0` | `#231f1c` |
| On (icons) / on (buttons with text) | `#b0915f` / `#8a6a3c` | `#b98f52` / `#c39a5c` |
| Main button | `#2d2823` | `#efe6d8` |
| Cards: light, medium, dark | `#fffefb` `#e4d8c3` `#c6b18d` | `#473d34` `#2f2822` `#0d0b09` |
| Heat, cool, good, alert | `#9c4322 #2f6480 #4c7a5e #a3301c` | lighter versions |

- Each shade brings its own text, heat, cool, good and alert colours (`styles.js`, `data-shade`), so words stay above 4.5:1. The browser test measures it. Change a shade and its inks together.
- Radii: 22 card, 15 tile, 999 pill. Hanken Grotesk everywhere; the serif only for the large date. Numbers are tabular.
- Buttons with white text use a darker bronze than the mockups: the lighter one is below the 4.5:1 contrast limit.
- Bronze is on, green is secure, red asks or warns. There is always a word next to the colour.

| Screen | Width | Columns |
|---|---|---|
| phone | under 768 | 1; dialogs come from the bottom |
| tablet | 768 to 1023 | 2 (the dock takes about 100 px) |
| wide | from 1024 | the standard page, filling the screen (from 600 high); lower windows scroll in 2 or 3 columns |

Text and buttons go from 90 to 160% per device and start at 100% on every screen (1.5.2; tablets started at 120% before). A device that already chose a size keeps it. Android on the kitchen tablet adds another 10%, which enlarges text without telling the layout, so nothing that must fit there may rely on the card's width in `em`. Larger text can lower the number of columns. A card is as tall as what it holds; only a chart grows to fill the screen (1.5.2).

## 9. Home Assistant's bar and sidebar

While Paper is on screen it switches on Home Assistant's own kiosk mode (hides the sidebar) and hides the dashboard's top bar. Leaving Paper restores both. **Menu, Show the Home Assistant bar** brings them back on that device, for example to open Settings. Any page is also reachable by address, such as `/homedeck`.

## 10. Change something

| Goal | Do |
|---|---|
| Move, resize, add or remove a widget for yourself, on any device | Menu, Arrange This Page |
| Show, hide or reorder pages for yourself, choose the page that opens | Menu, Dock and Pages, or drag in the dock |
| Show Energy for everyone again | remove `"energy"` from `hidden_pages`, deploy (section 12) |
| Change favorites | Edit on the Favorites card |
| New lamp, room, meter, event | edit `dashboard.json`, deploy (section 12) |
| New card | 1. draw it in `cards/`; 2. list its entities in `moduleEntities` and its id in `allModules` (`core.js`); 3. add it to a page and that page's `added`; give it a size in `SIZE` (`grid.js`); 4. add it to `GUEST_NEVER` in `tools/paper_check.py` if guests must not see it; 5. new version |
| Solar, battery or price later | add the meters to Home Assistant first, then extend `cards/energy.js` |

Never edit files in `/config/www/habib/paper` directly: they are live. Work in a separate copy: `git worktree add -b <branch> <folder> main`.

## 11. Test

| Test | Covers |
|---|---|
| `node --test tests/ui/paper-core.test.mjs tests/ui/paper-data.test.mjs tests/ui/paper-grid.test.mjs tests/ui/paper-machines.test.mjs` | permissions, machine states, safety, layouts, prayer times, history parsing |
| `node tests/ui/paper/browser.mjs <folder>` (needs `PW`, `CHROMIUM`) | every page, light and night, at 1280 x 800, 820 x 1180, 390 x 844 and 1440 x 900, plus the real tablet size; sideways scroll, button size, contrast, cut text; about 140 interactions; eleven more sizes from 1024 x 768 to 2560 x 1440; everywhere: neighbours differ in shade, contrast on every shade; where pages fill the screen: nothing scrolls, nothing is cut off without Show All, no widget covers another; the computer has the tablet's cards on every page; content follows while a corner is pulled, widgets at very different sizes, dragging with real touches on a phone |
| CI `paper-ui` | the same in WebKit, the iPhone's engine |
| `python3 tests/ha/test_paper_check.py` | the daily check notices unsafe settings |
| `python3 tests/ha/run.py paper` | live system, read only |
| `sh tools/kiosk_screenshot.sh <file>` | what the kitchen tablet really shows |
| `node tests/ui/paper/reference.mjs` (needs `PW`, `CHROMIUM`) | redraws the reference pictures of section 15 from the standard layout |
| `python3 tools/paper_design_appendix.py --check` | the appendices still match the code |

The browser tests use made-up data and never contact Home Assistant. On the tablet, `evalJs` through the kiosk gateway can change the page before a screenshot (`c.go('security')`).

## 12. Release and rollback

**Release**

1. In a worktree: change, then `python3 tools/paper_version.py <new>`. Every version a device has loaded needs a new number, because `/local` is cached for 31 days.
2. Run the tests, push the branch, wait for `paper-ui` and `validate`.
3. Merge to `main` in `/config`. Run `ha core check`. If a package changed, reload its integration (template, automation).
4. Set the resource URL to the new `?v=`, then save `dashboard.json` to `paper-home` (`lovelace/config/save`). First check that the live config equals the previous file, so nobody's change is overwritten.
5. Reload the tablet page and take a screenshot. Other devices: reload the app once.
6. `python3 tests/ha/run.py paper --notify --build "Paper <new>"`, commit the report, tag `paper-v<new>`.

**Rollback to 1.8.1** (tag `paper-v1.8.1`): `git checkout paper-v1.8.1 -- www/habib/paper dashboards/paper docs/design/paper/tablet-standard.json tests/ui tests/ha/suites/paper.yaml tests/ha/test_paper_check.py tools/paper_check.py`, set the resource to `?v=1.8.1`, save that `dashboard.json` to `paper-home`, reload the devices and commit. The tablet's earlier Favorites page comes back as it was; the Nursery asks twice again. At night the page is light again, at 8% brightness.

**Rollback to 1.8.0** (tag `paper-v1.8.0`): `git checkout paper-v1.8.0 -- www/habib/paper dashboards/paper tests/ui`, set the resource to `?v=1.8.0`, save that `dashboard.json` to `paper-home`, reload the devices and commit. The litter box shows its cleanings again.

**Rollback to 1.7.2** (tag `paper-v1.7.2`): `git checkout paper-v1.7.2 -- www/habib/paper dashboards/paper tests/ui tests/ha/suites/paper.yaml tests/ha/test_paper_check.py tools/paper_check.py .github/workflows/paper-ui.yml`, `git rm -q --cached --ignore-unmatch www/habib/paper/{machines,art}.js www/habib/paper/cards/{machines,state}.js tests/ui/paper-machines.test.mjs`, set the resource to `?v=1.7.2`, save that `dashboard.json` to `paper-home`, reload the devices and commit. An earlier arrangement of the Lights page comes back; new widgets on arranged pages and chosen rows are ignored, not deleted.

**Rollback to 1.7.1** (tag `paper-v1.7.1`): as for 1.6.0 below, with that tag and `?v=1.7.1`. Separators on arranged pages are ignored, not deleted; the Hatch is back in Nursery with two taps.

**Rollback to 1.7.0** (tag `paper-v1.7.0`): as for 1.6.0 below, with that tag and `?v=1.7.0`. Saved dock orders are ignored, not deleted.

**Rollback to 1.6.0** (tag `paper-v1.6.0`): `git checkout paper-v1.6.0 -- www/habib/paper dashboards/paper docs/design/paper tests/ui tests/ha/suites/paper.yaml`, set the resource to `?v=1.6.0`, save that `dashboard.json` to `paper-home`, reload the devices and commit. Pages arranged before 1.7 come back as they were; ones arranged since are ignored, not deleted.

**Rollback to 1.5.4** (tag `paper-v1.5.4`, the standard on the kitchen tablet only): `git checkout paper-v1.5.4 -- www/habib/paper dashboards/paper tests/ui tests/ha/suites/paper.yaml`, set the resource to `?v=1.5.4`, save that `dashboard.json` to `paper-home`, reload the devices and commit. Pages people had arranged before 1.6.0 come back by themselves; ones arranged since are ignored.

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

**Without Paper:** choose another default dashboard in Home Assistant (Settings, Dashboards) and in `select.820kiosk_default_dashboard`. HomeDeck (`/homedeck`) still opens while its integration is installed, but nothing checks it any more (D185).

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
| Vacuum page with floor plan | Household page | there is no robot vacuum; the litter box is shown there |
| Fans, pergola, 12 cameras, 8 zones | outdoor lamps, 2 cameras, 2 floors | the household's real devices |
| Its `dashboard.json` structure and entity IDs | the existing Lovelace structure, extended | Home Assistant needs `views[].cards[]`, and IDs such as `lock.front_door` do not exist |
| `pin` safety tier | not built | see section 5 |
| Remember which cameras were live | not built | it would start the battery doorbell camera on its own |
| `manifest.json` | `VERSION` and `tools/paper_version.py` | one number, checked by a test |
| Pinch to zoom in charts | drag to read | two fingers belong to the page on phones |

## 15. Design standard: rebuild from a blank canvas

The owner made the look on the kitchen tablet the standard on 2026-12-29 (D179): Paper 1.5.4, tag `paper-v1.5.4`. Since 1.6.0 every screen uses it (15.12); the tablet itself did not change by a pixel. This section and the appendices give what is needed to build it again from nothing. Change the look only on the owner's word, and update this section in the same commit.

| Source | Holds |
|---|---|
| This section | geometry, tokens, rules, parts, every page |
| `docs/design/paper/tablet-standard.json` | the tablet's own arrangement and favorites, as saved in Home Assistant |
| `dashboards/paper/dashboard.json` | names, entity IDs, pages, standard widget places (section 3) |
| Appendices A to D | the stylesheet, placing and shading rules, fitting rules and icons, copied from the code |
| `docs/design/paper/*.jpg` | reference pictures with made-up data |

If two disagree: the appendices win over the prose, and `tablet-standard.json` wins over the standard places in `dashboard.json`.

### 15.1 The reference screen

| Property | Value |
|---|---|
| Screen | kitchen tablet, landscape, **1138 x 711** CSS px (a 1600 px wide screenshot is 1.406 times that) |
| Text | Paper size 100%, and Android enlarges text by another 10% without telling the layout |
| Look | light (`Paper`), not following the device; Solid Cards off (the dock is solid on the kiosk anyway) |
| Home Assistant | sidebar and top bar hidden |
| Person | Home Assistant user `820 Kiosk`, persona `kiosk`: `fixed: true`, one set of pills on every page, `max_live` 1 |
| Pages, in dock order | Favorites, Home, Climate, Lights, Security, House; Outside is in the Menu (Energy exists and is hidden) |

Principles: the page never scrolls; header, pills, Menu and dock stand in the same place on every page; one background; each widget is one card in one of three shades; bronze means on; a word always stands next to a color; text never goes under 85%.

### 15.2 Skeleton

```
<div class="bg">                                    fixed, full screen, the paper gradient
<div class="app docked fixed" data-shell="wide">    height 100dvh, padding 0 82px 12px 14px, overflow hidden
  <header class="top">  title | pills | nav         height 60 (padding 8 0; everything in it 44 high)
  <main class="board">                              margin 5.5 5.5 2 ; gap 11
  <div class="rail">  clock | tabs | tools | add    fixed, right 6, width 70, full height, centred
  <dialog>                                          only while something is open
  <div role="status">                               the note at the bottom, 4.5 s
```

Measured on the reference screen (x, y, width, height in CSS px):

| Part | Box | Type |
|---|---|---|
| Title | 14, 16.5, -, 27 | `h1` 650 weight, 1.45em (21.75 px), letter spacing -0.02em; the time beside it on the same baseline, 14 px gap, .95em, `--ink-2` |
| Pills | right-aligned, ending 10 px before Menu; y 8, height 44, 8 px apart | pill shape, padding 0 16, .95em; label `--ink-2`, `·`, value bold `--ink` (green if secure, red if not); background `--card-solid`, 1 px `--rim` inside, `--lift` |
| Menu | 956, 8, 100, 44 | the same chip, grid icon and "Menu", 600 weight, `--ink` |
| Board | 19.5, 65.5, **1031 x 631.5** | |
| Rail | 1062, 0, 70, 711 | column, 10 px between parts, centred vertically |
| Clock | centred in the rail, y 38 | serif 500, 22 px; AM/PM below, sans 600, 11 px |
| Tabs | 1063, 97.5, 68 x 392 | solid pill, radius 44, padding 4; each tab 60 x 64: icon 21 px over an 11 px 600 label; current tab: `--raised`, `--accent-ink`, small shadow |
| Tools | 1072, 499.5, 50 x 94 | solid pill: Arrange and Paper and Display, 44 px round; Arrange is dark while arranging |
| Add | 1069, 603.5, 56 x 56 | round, `--accent`, white plus, `--float`; opens Find or Add |

Tab height is `max(44px, min(64px, (100dvh - 300px) / number of tabs))`, so more pages make shorter tabs.

Header pills on the tablet, in order, on every page: next prayer (name and time left), Family (`All Home`, `1 Home`, `Away`), Lights (`9 On`, `All Off`), Outside (temperature). A pill that belongs to another page is a button to it.

The title is the page name, except on Home: Good Night (21:00 to 04:00), Good Morning (to 12:00), Good Afternoon (to 17:00), Good Evening.

### 15.3 The two kinds of page

**Free page (widgets).** 24 columns by 48 rows filling the board, gap 11 (12 by 24 up to 1.6: the same places, half the step). On the reference screen:

```
x = 19.5 + column * 43.4        width  = w * 43.4 - 11
y = 65.5 + row    * 13.4        height = h * 13.4 - 11
```

A widget is `[id, column, row, w, h]`, counted from 0. It is exactly its box; what does not fit follows section 15.6. A widget has no fold arrow.

**Column page.** Used while nothing on the page has been moved since it was last laid out as columns. `.col` stacks with 11 px between cards, each card as tall as its content, columns equal unless the page has `widths` and as many columns as `widths` has entries. Cards keep their fold arrow. If the cards do not fit the screen, the whole page takes smaller text together. Pressing Arrange turns it into widgets in the same places (heights rounded up to whole rows).

### 15.4 Type and color

Fonts, served from the Pi (OFL), declared on the document: **Hanken Grotesk** as `Paper Sans` (everything), **Newsreader** as `Paper Serif` (the large date numeral and the rail clock only). Base `400 15px/1.4`. Numbers are tabular and lining. Labels are in title case (section 1).

| Role | Size | Weight |
|---|---|---|
| Card title `h2` | 1.2em, spacing -0.01em | 600 |
| Small heading (`.caps`) | .76em, spacing .07em, upper case | 600 |
| Quiet text | .92em, `--ink-2` | 400 |
| Date numeral | 5.2em serif, spacing -0.045em | 300 |
| Floor temperature | 2.05em | 400 |
| Weather temperature | 3em | 400 |
| Next prayer name / time left | 1.7em / 1.3em | 600 |
| Dock label | 11 px | 600 |

| Token | Light | Night | Used for |
|---|---|---|---|
| `--canvas` | `#eceae5` | `#171412` | page |
| `--card` | `rgba(249,247,243,.82)` | `rgba(38,33,30,.88)` | card, before a shade replaces it |
| `--card-solid` | `#f7f5f0` | `#231f1c` | pills, dock, dialogs |
| `--raised` | `#ffffff` | `#4a4138` | a tile or button that is on |
| `--ink` / `--ink-2` / `--ink-3` | `#211e1a` / `#5d574e` / `#a59d90` | `#f2ebe0` / `#bdb1a0` / `#7a6f61` | text, quiet text, faint |
| `--accent` / `--accent-ink` | `#8a6a3c` / `#7a5b2e` | `#c39a5c` / `#dcb67c` | buttons with white text / bronze words |
| `--bronze` | `#b0915f` | `#b98f52` | the round mark of a thing that is on, sliders |
| `--cta` | `#2d2823` | `#efe6d8` | main button, the note |
| `--heat` / `--cool` | `#9c4322` / `#2f6480` | `#e9956f` / `#86b8d1` | targets |
| `--good` / `--alert` | `#4c7a5e` / `#a3301c` | `#7fae90` / `#f29c86` | secure / asks or warns |

The page background is three layers: `radial-gradient(90% 75% at 12% 0%, #fbfaf7, transparent 70%)`, `radial-gradient(85% 80% at 100% 100%, #d3c4a6, transparent 62%)`, `linear-gradient(160deg, #eceae5, #d9d6cf)`.

Shape: card radius 22, tile radius 15, pill 999. Card shadow `--lift`: `0 1px 2px rgba(74,58,36,.06), 0 10px 26px rgba(74,58,36,.09)` plus a 1.5 px `--rim` line inside. Gap 11, card side padding 16, top and bottom 12, title row margin 7.

### 15.5 The three shades

Every card, on free pages and in columns, gets one of three shades. A camera has none (it is a picture).

| | Light (0) | Medium (1) | Dark (2) |
|---|---|---|---|
| Day card | `#fffefb` | `#e4d8c3` | `#c6b18d` |
| Day tile | `#f5f1e9` | `rgba(255,253,248,.5)` | `rgba(255,252,244,.42)` |
| Day rim | `#ffffff` | `rgba(255,255,255,.5)` | `rgba(255,255,255,.34)` |
| Night card | `#473d34` | `#2f2822` | `#0d0b09` |
| Night tile | `rgba(255,244,228,.08)` | `rgba(255,244,228,.06)` | `rgba(255,244,228,.07)` |

Medium and dark darken the inks too (quiet text, bronze words, heat, cool, good, alert, lines) so words stay above 4.5:1. The exact values are at the end of appendix A.

**The place decides the shade, not the card.** Cards are read column by column (left edge, then top). Two cards are neighbours when they share more than 4 px of one direction and are no more than 40 px apart in the other. Each takes the first of light, medium, dark that no neighbour before it has; where three are not enough, the search keeps equal shades on the shortest shared edge (appendix B, `shades`). While a widget is dragged all keep theirs.

A single button widget that is on is `--raised` (white by day) whatever its shade. A tile inside a card that is on is `--raised` too.

### 15.6 How a widget fits its box

**Its size sets how large the content may be** (appendix B, `growth`; appendix C, `widget`). Every widget has a reference size, at which it looks as approved:

1. the size it had when its page of columns was first arranged (kept with the widget, `r`), else
2. its place on the standard page (single buttons: 4 x 12), else
3. its usual size (`SIZE`).

With `a` and `b` the width and height compared with the reference, the limit is `limit at the reference * min(a, b)^0.7 * max(a, b)^0.3`. So both sides count, and the one that grew less counts more. The limit at the reference is 1.1 (a single button 1.35), or 1 on phones and for widgets that came from columns. Within it, the first that fits wins:

1. The card as designed, text in steps of .05 from the limit down, not below 95%.
2. The same card **set closer together** (`.dense`): tiles 8 apart, a dimmer without its bulb mark, a plain tile with the words beside the icon. A wide, low single button takes this form when it reads larger that way, with its state at the right.
3. Smaller text, never below **85%**. Buttons stay at least 44 px, the thermostat's 40.
4. The compact form, for prayer times, favorites, scenes and doors (their folded look).
5. Rows with less air (`.snug`: rows 42 instead of 48 or 54 px at 100%, smaller faces), so nothing is hidden for want of a few pixels.
6. The card cut off with **Show All**: a 74 px fade into the card color with a bronze label, opening the whole card over the page.

Text, icons and buttons follow `--s`; gaps, padding and slider tracks follow `--z`. A size does not fit when a word would be wider than its place. In a narrow widget tiles stand in one column and the thermostat's two steppers above each other. While the corner is pulled the widget is drawn at each step, so all of this is seen at once.

Inside a widget, tile grids, scene buttons and the prayer list stretch to use the height; steppers sit in the middle; a chart takes the rest (at least 150 px).

**When it is measured** (1.8): when a widget's size or content changes, and again as soon as the page's own fonts are in use. A hidden word (`.probe`) shows that by changing its width; Safari's font events come too early.

### 15.7 Parts

| Part | Build |
|---|---|
| Card (`article.paper`) | radius 22, padding 12 16, shade color, rim and lift |
| Title row | optional mark, title (a link with a small chevron when the card has its own page), something on the right (`Edit`, a state word, a temperature, a power button), fold arrow on column pages |
| Mark | round, 2.4em, `--track`; **on**: `--bronze` fill, white icon, 5 px `--glow` ring; good: green on pale green; bad: red on pale red |
| Tile | 2 per row (3 from 27em wide), 10 apart, at least 88 high: mark top left, state word top right (`On`, `Off`, `71%`, `Tap Again`), name and note along the bottom. Off: `--tile`. On: `--raised`, line and shadow |
| Dimmer tile | the tile plus a slider along its bottom: 6 px track, 22 px white knob with a bronze ring |
| Row | 54 high (48 on the tablet), rows parted by a 1 px line: mark, name over detail, button on the right. The button is 44 px to the finger but drawn 36 px high, so two of them stay 11 px or more apart |
| Power button | pill, power icon and what a tap does (`Off` when on: bronze; `On` when off: white) |
| Scene buttons (`.taps`) | 2 per row, at least 50 high, radius 15, mark and name |
| Stepper | pill track; round 44 px minus and plus buttons on `--raised`; `Heat` or `Cool` over the number at 1.6em in the heat or cool color; two side by side |
| Outline button | pill, `--raised`, 1 px line, 600 (`Unlock`, `Open`) |
| Big button | full width, at least 96 high, radius 15, 1.2em (garage) |
| Camera | picture to the card edge, radius 22 (no padding, no shade): bottom gradient with name and `Tap for Live` / `Tap to Stop`, expand button bottom right, `Connecting` / `Live` tag top left |
| Tick row | 22 px ring, item name; bought items struck through; an `Add an Item` field under a line. **The list has a fixed height of five rows**: with more items it shows four and ends with `Show All n`; as a widget it shows what its height holds, ending the same way |
| Separator (`line:1`, `line:2`, ...) | a 1.5 px line in the text color at 22%, across its own width; one column wide when added (8 of 24, a phone's whole width), 2 rows high; only its width changes; it may stand anywhere on an arranged page and has no shade |
| Meter | 6 px bar, green, terra beyond its limit (then its words are red too) |
| State of the House (`quiet`, 1.8) | title and `Edit`; a 2.8em shield, `No Issues Detected` over `Six Items Validated`, or a red triangle, `2 Issues Detected` over their names. Then rows of icon, name, value, 44 px high: what needs a look first and in red, also without a row of its own. Two columns from 34em wide or when the widget is low; half a phone wide: `House`, `No Issues`, no icons. A tap opens the page behind the row, never a lock |
| Room line (1.8) | mark, name over `2 of 4 On`, percent, arrow; under it the slider while a dimmable lamp is on. In a widget the arrow opens the room over the page, in a column it opens in place |
| Machine picture (`art.js`, 1.8) | 100 x 100 line drawing, 6.6em on its card, 3.9em on a line, 3.4em when idle. **Washer, dryer:** turning drum, water or warm air, progress as a ring. **Dishwasher:** plates, moving spray arm and drops, stars when clean; its stages as three bars. **Oven:** the window glows with the heat, rising waves, light. **Microwave:** turning plate. **Fridge:** both temperatures, a door that stands open. **Litter box:** litter in the drum, fill of the drawer, turning while it cleans. A red triangle when it needs a look. Reduced motion stops the movement |
| Energy bars (1.8) | two bars, today and yesterday; a tap changes to this and last month |

Icons are one hand-drawn set of 24 px line icons, 1.6 stroke, round ends (appendix D). Motion: a new page lets cards rise 8 px over .3 s; dialogs rise 24 px over .28 s; reduced motion turns all of it off.

### 15.8 The pages

Widget places are `[column, row, w, h]`. "Columns" pages are laid out as section 15.3 says.

#### Home (columns, three equal, 336 wide)

![Home](design/paper/home.jpg)

| Column 1 | Column 2 | Column 3 |
|---|---|---|
| `date`, `prayers`, `doors` | `favorites` | `scenes`, `floor:upstairs`, `floor:downstairs` |

- **date** (half a phone wide, 1.8: smaller numeral beside weekday and month, the Hijri date on its own line, temperature and range on one line, the sky under it; nothing wraps): day of month as the large serif numeral; weekday (600, 1.4em), month and year, Hijri date in bronze; a line; sky icon, temperature, sky word; high / low on the right. Its content sits 5 px lower than in other cards, because the numeral is taller than its line: the space above and below looks the same.
- **prayers:** inset panel with an eight-pointed star lattice: `NEXT PRAYER` (`, TOMORROW` after Isha), name, time, time left, a bronze progress bar. Under it the five prayers, 34 px rows: icon, name, time; passed ones quiet; the next one bronze with a `NEXT` outline pill. A column too narrow for name, time and countdown puts the countdown on its own line with `left`; the tablet shows it on one line, the reference picture wraps it.
- **favorites:** title, `Edit`, then tiles two per row, 69 px or more. The tablet's ten, in order: Living Room All, Console, Bedroom All, Dresser, Kitchen Ceiling, Nursery All, Bookshelf, Game Room Lamp, Story Time, Noor's Bedtime.
- **scenes:** Lights On, Lights Off, I'm Home, I'm Leaving, two by two.
- **floor:** floor name with chevron, mode under it (`Auto`, or `Held Until`), room temperature on the right, Heat and Cool steppers.
- **doors:** Front Door (`Locked`, button `Unlock`, press and hold) and Garage (`Closed`, button `Open`, two taps).

#### Favorites (free)

The picture and the first table are the kitchen tablet since 1.8.2. Everyone else keeps the page below it.

![Favorites](design/paper/favorites.jpg)

| Kitchen tablet | Place |
|---|---|
| `nursery` | 0, 0, 16, 30 |
| `month` | 16, 0, 8, 20 |
| `floor:downstairs` | 16, 20, 8, 28 (the place for the large thermostat card planned for 1.8.3) |
| `item:` Living Room, Kitchen, Bedroom, Game Room | 0 / 4 / 8 / 12, 30, 4, 9 |
| `item:` Lights On, Lights Off, I'm Home, I'm Leaving | 0 / 4 / 8 / 12, 39, 4, 9 |

| Everyone else | Place |
|---|---|
| `date` | 0, 2, 12, 12 |
| `nursery` | 0, 14, 12, 28 |
| `item:light.kitchen_ceiling` | 12, 2, 4, 12 |
| `item:light.master_bedroom_lights` | 16, 2, 4, 12 |
| `item:light.game_room_lamp` | 20, 2, 4, 12 |
| `item:light.living_room_lights` | 12, 14, 4, 12 |
| `floor:downstairs` | 16, 14, 8, 12 |
| `scenes` | 12, 26, 12, 16 |

Rows 0, 1 and 42 to 47 are empty. A page emptied of every widget shows a centred card: star mark, "A Blank Page", a line of help, `Add a Widget`.

- **nursery:** crib mark, `Nursery`, `3 of 3 On`, power button; three dimmer tiles; a dashed line; Story Time and Noor's Bedtime tiles (side by side across the whole card from 33em wide).
- **month** (1.8.2): month name, Hijri date, year; seven columns from Sunday, 28 px round places, today filled in the accent color, passed days quiet.
- **item:** one tile filling the box, no card around it. On the tablet a room's only lamp goes by the room's name (`Kitchen`, `Ceiling`).

#### Climate (columns, widths 1 and 2.1: 329 and 691)

![Climate](design/paper/climate.jpg)

| Column 1 | Column 2 |
|---|---|
| `floor:upstairs`, `floor:downstairs` | `weather` |

- **weather:** title and `Sunrise` or `Sunset` time; sky icon, temperature, sky word, high and low; Wind and Humidity boxes; five days (day, icon, high, low).

#### Lights (free, standard places)

![Lights](design/paper/lights.jpg)

| Widget | Place | Content |
|---|---|---|
| `level:downstairs` | 0, 0, 9, 40 | Living Room, Kitchen, Bedroom, Nursery |
| `level:upstairs` | 9, 0, 8, 27 | Game Room, Guest Room, Study |
| `level:outside` | 9, 27, 8, 13 | Outdoor |
| `lightsum` | 17, 0, 7, 10 | `6 Lights On`, `4 Indoors, 2 Outside`, Turn Off Indoors |
| `scenes` | 17, 10, 7, 20 | as on Home |

The room cards (`room:kitchen`) of 1.7 are still in Add a Widget. On a phone: summary, Downstairs, Upstairs, Outside.

#### Cameras (`security`, free, standard places)

![Security](design/paper/security.jpg)

| Widget | Place | Content |
|---|---|---|
| `cam:front_door` | 0, 0, 8, 24 | live only; starts for 30 s when the page opens |
| `cam:garage` | 0, 24, 8, 24 | still picture, tap for live |
| `quiet` | 8, 0, 8, 20 | State of the House, see 15.7; in this height its rows stand in two columns |
| `doors` | 8, 20, 8, 14 | as on Home |
| `family` | 8, 34, 8, 14 | picture, name, where |
| `activity` | 16, 0, 8, 48 | `Recent Activity`, `24 Hours`; icon, event, time; up to 12 |

#### Outdoor (`outside`, free, standard places)

![Outside](design/paper/outside.jpg)

| Widget | Place | Content |
|---|---|---|
| `cam:garage` | 0, 0, 8, 22 | as above |
| `garage` | 0, 22, 8, 18 | state word, big `Open` or `Close`, "Tap twice to move the door" |
| `room:outdoor` | 8, 0, 8, 16 | Porch, Driveway |
| `tonight` | 8, 16, 8, 14 | `Asks Twice`; Pause Prayer Calls, Skip Evening Lights |
| `weather` | 16, 0, 8, 26 | as on Climate |

#### Household (`house`, free, standard places)

![House](design/paper/house.jpg)

| Widget | Place | Content |
|---|---|---|
| `shopping` | 0, 0, 8, 26 | `n to Buy`, tick rows, add field, Show All when long |
| `litter` | 0, 26, 8, 22 | picture and state; Clean Now; Drawer and Litter side by side; weight, today's visits (1.8.1) |
| `appliances` | 8, 0, 8, 26 | running, done and stopped machines first, one line each; the idle ones as small pictures; warnings in red |
| `media` | 8, 26, 8, 22 | `Listening`: per speaker a row, play or pause, volume slider |
| `tonight` | 16, 0, 8, 14 | as on Outside |
| `family` | 16, 14, 8, 14 | as on Security |

#### Appliances (free, standard places)

![Appliances](design/paper/appliances.jpg)

| Column 0 to 7 | Column 8 to 15 | Column 16 to 23 |
|---|---|---|
| `appliance:washer` 0,0,8,17 | `appliance:dishwasher` 8,0,8,26 | `appliance:fridge` 16,0,8,26 |
| `appliance:dryer` 0,17,8,17 | `appliance:oven` 8,26,8,22 | `litter` 16,26,8,22 |
| `appliance:microwave` 0,34,8,14 | | |

Picture with the most useful number beside it, buttons, levels, energy and facts. Under 20 rows a widget leaves out energy and facts; a tap on the picture shows all.

#### Energy (hidden, standard places)

`energy_day` 0,0,16,26 (bars by hour and a running total), `energy_week` 0,26,16,22 (seven days), `energy_now` 16,0,8,30 (today and this month).

### 15.9 Arranging

![Arranging](design/paper/arrange.jpg)

- Header: `Arrange <Page>`, "Drag to move. Pull the corner to resize.", `Put Back the Original` (only when something is saved), `Add a Widget`, dark `Done`.
- Widgets fade to 55%, get a dashed outline, a dark x at the top left and a bronze resize corner at the bottom right (44 px targets, 30 px circles).
- A bronze frame shows where the widget lands, red when there is no room. Dropped on exactly one other widget, the two swap. Resizing never swaps; it stops at the last size that had room. Arrow keys move, Shift and arrows resize.
- **On a page that scrolls** (phone, upright iPad) there is always room: the others make way, a widget passes another at its middle, two side by side change places, and widgets close up towards the top. A finger lifts a widget after .22 s, so a quick swipe scrolls; the corner reacts at once. Near the top or bottom edge the page scrolls by itself.
- A very low window cannot be arranged and says so.

![A phone page with widgets at many sizes, and one being dragged](design/paper/resized.jpg)
- Add a Widget shows one group at a time: Home, Rooms and Lights (whole rooms, then single lamps, rooms and scenes), Climate, Security, Outside, House, Listening, Layout (the separator, which can be added more than once). Each entry has a mark and a switch. A new widget takes the first free place, preferring columns that line up in fours, and shrinks toward its smallest size before it is refused.

Default and smallest sizes (w x h) on a wide page: date 8x12 / 6x8; prayers 8x24 / 6x8; favorites 8x24 / 6x9; scenes 8x12 / 6x5; doors 8x14 / 6x5; floor 8x12 / 6x9; item 4x8 / 3x5; room 8x20 / 6x11; nursery 8x26 / 6x13; cam 8x18 / 4x9. On a phone: the whole width / half of it, a chart two thirds, a single button half / a quarter. The full list is `SIZE` in appendix B.

### 15.10 Over the page

**Light menu** (`dialog.lamp`, 1.8.2): stands on the bottom edge on every screen, 560 wide at most, upper corners 22, comes up in .32 s. A 44 x 5 handle (pull more than 70 px down to close); round mark, name over room, power button, x; `Brightness` with the percent at 1.5em, over a 64 px high bronze bar with a white handle; three equal buttons, 104 high, each a 2.9em disc (`#ffc67f`, `#ffe6cb`, `#e0301e`) over `2700K`, `3500K`, `Red`; the one the lamp shows has a 2 px bronze line. A lamp without color leaves out what it cannot do.

Centred card, 460 wide (Menu 560, Add a Widget 680, a floor's chart 980), radius 22, `--card-solid`, at most 90% high; behind it `rgba(58,48,36,.6)` with no blur on the tablet. Menu: a grid of page buttons, then Find, Arrange This Page, Dock and Pages, Paper and Display, the Home Assistant bar. The doorbell opens "Someone Is at the Door" with live video and the outdoor lamps for 60 s. After 2 minutes without a touch the tablet goes back to the first page of its dock (Favorites). An icon held in the dock follows the finger after .35 s on a white, floating circle; the others move over by one place.

### 15.11 Build it again

1. Put the code in `/config/www/habib/paper/` (`git checkout paper-v1.6.0 -- www/habib/paper dashboards/paper tests/ui`). Without the repository, write it from section 2 and this section, taking appendices A to D as they are. The two font files and their licences go in `fonts/`.
2. Add the dashboard resource `/local/habib/paper/habib-paper.js?v=1.6.0` (module) and a storage dashboard `paper-home` with one panel view, then save `dashboard.json` into it. Change its entity IDs if the devices changed (`docs/entities.md`).
3. Create the non-admin user `820 Kiosk` for the tablet and sign the tablet in with it.
4. `dashboard.json` already holds the standard layout and the tablet's favorites. Only if the tablet shows something else: on the tablet's page, signed in as that user, save the content of `tablet-standard.json` as user data: `hass.callWS({type: 'frontend/set_user_data', key: 'habib_paper', value: <the file>})`, then reload. Or place the widgets by hand from section 15.8.
5. Check it: `node tests/ui/paper/reference.mjs <folder> <geometry.json>` draws every page from the two JSON files at the reference size; compare with `docs/design/paper/*.jpg`. Then screenshot the tablet (`sh tools/kiosk_screenshot.sh`).

### 15.12 Other screens

![Computer](design/paper/computer.jpg)

**Computers, an iPad lying down, larger screens** (from 1024 wide and 600 high) show the same pages: same header, dock, places, widths and shades. Everything grows in proportion: `u = min(width / 1138, height / 711)`, in steps of .05, from .85 to 1.6. Text, buttons, gaps, padding and corners are multiplied by `u`; the text setting of the device comes on top. Examples: 1440 x 789 is 1.1, 1440 x 900 is 1.25, 1920 x 1080 is 1.5, 1024 x 768 is .9. Buttons stay at least 44 px.

![Phones](design/paper/phones.jpg)

**Phones** (under 768 wide) are too narrow for the tablet's pages, so the same cards stand in one column and the page scrolls. Since 1.7 every widget can be dragged and resized there too, on 12 columns (34 px a step at 430 wide) and rows 13 px apart; a page nobody arranged looks as it did in 1.6:

- Same header (title and time, Menu; the pills in a row under it that slides sideways), same gaps, corners, type and cards.
- Shades go light, medium, dark in turn from the top; a camera is passed over.
- Single buttons (`item:`) stand two to a row.
- The dock lies along the bottom, 50 high, six tabs and the + button; words are 10 px under 420 wide. A tab is never narrower than 40 px: on a very narrow phone the row slides sideways.
- Prayer Times, Favorites, Scenes and Doors start folded (the owner's earlier choice, D174 and D175).
- Page order: Home is `date prayers favorites scenes doors floor:upstairs floor:downstairs`; Favorites is `date`, the four buttons, `floor:downstairs`, `scenes`, `nursery`; Climate adds `comfort` and `climate24` below the weather.

**An upright iPad** (768 to 1023) and a very low window scroll too, in two or three columns, with shades chosen as in 15.5 and the dock on the right.

| Person | Differs from the tablet in |
|---|---|
| Waqar | `quiet` (State of the House) under Downstairs on Home: the top line and at most two issues, then Show All; `system` 16,28,8,20 on House; the Hatch switch in Bedroom (not on the tablet); own favorites |
| Maham | Nursery card on the phone's Home; the Hatch switch in Bedroom (not on the tablet); own favorites |
| Guests | one page, no dock, pills prayer and outside |

The pictures here come from `tests/ui/paper/browser.mjs`.

After changing the look: update this section, `tablet-standard.json` if the arrangement changed, run `python3 tools/paper_design_appendix.py` and `reference.mjs`, and commit them together.

<!-- appendices: written by tools/paper_design_appendix.py, do not edit by hand -->

## Appendix A: stylesheet (`styles.js`)

```css
:host {
  display: block; margin: 0; color: var(--ink); background: var(--canvas);
  --canvas: #eceae5; --bg: radial-gradient(90% 75% at 12% 0%, #fbfaf7 0%, transparent 70%), radial-gradient(85% 80% at 100% 100%, #d3c4a6 0%, transparent 62%), linear-gradient(160deg, #eceae5, #d9d6cf);
  --card: rgba(249, 247, 243, .82); --card-solid: #f7f5f0; --rim: rgba(255, 255, 255, .92); --tile: rgba(255, 255, 255, .62); --raised: #ffffff; --glass: rgba(247, 245, 240, .8); --track: rgba(70, 60, 45, .085); --line: rgba(70, 58, 40, .14);
  --ink: #211e1a; --ink-2: #5d574e; --ink-3: #a59d90;
  --accent: #8a6a3c; --accent-ink: #7a5b2e; --on-accent: #ffffff; --bronze: #b0915f; --on-bronze: #ffffff; --glow: rgba(214, 170, 92, .38);
  --cta: #2d2823; --on-cta: #fbf8f2; --heat: #9c4322; --cool: #2f6480; --good: #4c7a5e; --good-ink: #2f6245; --good-well: #dfe9df; --terra: #b8582f; --alert: #a3301c; --alert-well: #f3dcd2;
  --shade: 74, 58, 36; --lift: 0 1px 2px rgba(var(--shade), .06), 0 10px 26px rgba(var(--shade), .09); --float: 0 2px 6px rgba(var(--shade), .12), 0 24px 60px rgba(var(--shade), .3);
  --serif: 'Paper Serif', 'New York', ui-serif, Georgia, serif; --sans: 'Paper Sans', -apple-system, system-ui, sans-serif;
  --u: 1; --z: var(--u); --s: 1; --r: min(var(--s), calc(1.2 * var(--u))); --tap: max(44px, calc(44px * var(--s))); --gap: calc(11px * var(--u)); --pad: calc(16px * var(--u)); --radius: calc(22px * var(--u)); --radius-t: calc(15px * var(--u));
  font: 400 calc(15px * var(--s))/1.4 var(--sans); -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent;
}
:host([look='night']) {
  color-scheme: dark;
  --canvas: #171412; --bg: radial-gradient(90% 75% at 12% 0%, #221d19 0%, transparent 70%), radial-gradient(85% 80% at 100% 100%, #33291c 0%, transparent 62%), #171412;
  --card: rgba(38, 33, 30, .88); --card-solid: #231f1c; --rim: rgba(255, 238, 214, .09); --tile: rgba(255, 244, 228, .055); --raised: #4a4138; --glass: rgba(35, 31, 28, .8); --track: rgba(255, 240, 220, .08); --line: rgba(255, 238, 214, .13);
  --ink: #f2ebe0; --ink-2: #bdb1a0; --ink-3: #7a6f61;
  --accent: #c39a5c; --accent-ink: #dcb67c; --on-accent: #1d1610; --bronze: #b98f52; --on-bronze: #1d1610; --glow: rgba(214, 170, 92, .2);
  --cta: #efe6d8; --on-cta: #211c17; --heat: #e9956f; --cool: #86b8d1; --good: #7fae90; --good-ink: #9fcbad; --good-well: #26352b; --terra: #dd8157; --alert: #f29c86; --alert-well: #48261d; --shade: 0, 0, 0;
}
:host([solid]) { --card: var(--card-solid); }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) { :host { --card: var(--card-solid); } }
@media (prefers-contrast: more) { :host { --ink-2: var(--ink); --line: var(--ink-3); } }
* { box-sizing: border-box; }
button, input { font: inherit; color: inherit; }
button { border: 0; background: none; padding: 0; cursor: pointer; text-align: inherit; touch-action: manipulation; }
button:disabled { cursor: default; }
h1, h2, h3, p, ul { margin: 0; padding: 0; font-weight: inherit; }
ul { list-style: none; }
b { font-weight: 600; } small { font-size: .86em; color: var(--ink-2); }
:focus-visible { outline: 2px solid var(--accent-ink); outline-offset: 2px; }
.ico { width: 1.45em; height: 1.45em; flex: none; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; display: block; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.probe { position: absolute; top: 0; left: 0; visibility: hidden; pointer-events: none; white-space: nowrap; font: 600 20px var(--sans); } .probe i { font: 300 20px var(--serif); }
.caps { font-size: .76em; font-weight: 600; letter-spacing: .07em; text-transform: uppercase; color: var(--ink-2); }
.quiet { color: var(--ink-2); font-size: .92em; } .quiet.bad, b.bad { color: var(--alert); font-weight: 600; } .quiet.good, b.good { color: var(--good-ink); } .mid { text-align: center; }
.date, .under, .coming, .salah, .top, .big, .now, .deg, .facts2, .days, .wx, .fact, .week, .trend, .stepper, .word, .feed time { font-variant-numeric: lining-nums tabular-nums; }

/* ---- page ---- */
.bg { position: fixed; inset: 0; background: var(--bg); background-color: var(--canvas); }
.app { position: relative; min-height: calc(100vh - var(--top, 0px)); min-height: calc(100dvh - var(--top, 0px)); padding: 0 calc(14px * var(--u)) calc(12px * var(--u) + env(safe-area-inset-bottom, 0px)); }
.top { position: sticky; z-index: 5; top: var(--top, 0px); display: flex; align-items: center; gap: calc(10px * var(--u)); padding: calc(8px * var(--u)) 0; }
/* What scrolls under the header fades into the page instead of showing through the title. */
.top::before { content: ''; position: absolute; z-index: -1; inset: calc(var(--top, 0px) * -1) -14px -6px; background: linear-gradient(var(--canvas) 78%, transparent); opacity: 0; transition: opacity .2s; } :host([scrolled]) .top::before { opacity: .97; }
.title { flex: 1 0 auto; max-width: 100%; display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 calc(14px * var(--u)); } .title h1 { font: 650 1.45em/1.12 var(--sans); letter-spacing: -.02em; } .title p { color: var(--ink-2); font-size: .95em; margin-top: 2px; }
.pills, .nav { display: flex; gap: 8px; flex: none; } .pills { min-width: 0; flex: 0 1 auto; overflow-x: auto; scrollbar-width: none; padding: 6px 4px; margin: -6px -4px; }
.chip { flex: none; display: inline-flex; align-items: center; min-height: var(--tap); padding: 0 16px; border-radius: 999px; background: var(--card-solid); box-shadow: inset 0 0 0 1px var(--rim), var(--lift); font-size: .95em; white-space: nowrap; color: var(--ink-2); }
.chip b { color: var(--ink); margin-left: .28em; } .chip b.good { color: var(--good-ink); } .chip b.bad { color: var(--alert); }
.nav .chip { gap: 9px; color: var(--ink); font-weight: 600; } .chip .ico { width: 1.25em; height: 1.25em; }
.chip:active, .pill:active, .round:active, .power:active { transform: scale(.97); }
.board { position: relative; display: grid; gap: var(--gap); }
.col { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; }
/* A card is as tall as what it holds. Only a chart grows, so a chart page still fills the screen. */
.app[data-shell='wide'] { display: flex; flex-direction: column; } .app[data-shell='wide'] .board { flex: 1 0 auto; }
.app[data-shell='wide'] .col > :last-child:has(> paper-chart):not(.shut) { display: flex; flex-direction: column; flex: 1 0 auto; }
.app[data-shell='phone'] .top { gap: 8px; }
.app:not([data-shell='wide']) .top { flex-wrap: wrap; row-gap: 8px; } .app:not([data-shell='wide']) .title { flex: 1 1 0; } .app:not([data-shell='wide']) .nav { order: 1; } .app[data-shell='phone'] .arranging .nav { gap: 6px; } .arranging .chip:disabled b, .arranging .chip:disabled { opacity: .55; } .app[data-shell='phone'] .arranging .title p { flex-basis: 100%; font-size: .82em; }
.app:not([data-shell='wide']) .pills { order: 2; flex: 1 0 100%; margin: 0 -14px -4px; padding: 2px 14px 8px; } .pills:empty { display: none; } .pills::-webkit-scrollbar { display: none; }
/* A page that scrolls: single buttons stand two to a row. */
.app:not(.fixed) .col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: start; } .app:not(.fixed) .col > * { grid-column: 1 / -1; } .app:not(.fixed) .col > .item { grid-column: auto; }

/* ---- cards ---- */
.paper { container-type: inline-size; position: relative; background: var(--card); border-radius: var(--radius); padding: calc(12px * var(--u)) var(--pad); box-shadow: inset 0 0 0 1.5px var(--rim), var(--lift); min-width: 0; }
.group { display: grid; gap: var(--gap); grid-template-columns: repeat(auto-fit, minmax(min(100%, 15em), 1fr)); } .col > .bare { display: grid; } .group.cams { align-content: start; } .cams { grid-template-columns: repeat(auto-fit, minmax(min(100%, 16.5em), 1fr)); }
.paper > header, .shead { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; } .paper > header { margin-bottom: calc(7px * var(--z)); }
.ttl { flex: 1; min-width: 0; display: grid; gap: 1px; } .ttl small { font-size: .88em; }
h2 { font: 600 1.2em/1.25 var(--sans); letter-spacing: -.01em; } h3.caps { margin: calc(12px * var(--z)) 0 calc(6px * var(--z)); display: flex; justify-content: space-between; gap: calc(8px * var(--z)); } h3.caps span { text-transform: none; letter-spacing: 0; font-weight: 500; }
.more { display: inline-flex; align-items: center; gap: calc(4px * var(--z)); min-height: var(--tap); margin: calc((1.25em - var(--tap)) / 2) 0; } .more .ico { width: .95em; height: .95em; color: var(--ink-2); stroke-width: 2; }
.paper > header > .quiet, .paper > header > .link { flex: none; }
.fold { width: var(--tap); height: var(--tap); flex: none; display: grid; place-items: center; color: var(--ink-2); border-radius: 50%; margin: calc((1.5em - var(--tap)) / 2) calc(var(--tap) * -.28) calc((1.5em - var(--tap)) / 2) calc(var(--tap) * -.2); }
.fold .ico { width: 1.2em; height: 1.2em; stroke-width: 1.9; transition: transform .25s; } .fold[aria-expanded='false'] .ico { transform: rotate(180deg); }
.shut > header { margin: 0; } .paper.shut > header > .quiet { flex: 0 1 auto; min-width: 0; text-align: right; } .shut .ttl { flex: 1 0 auto; }
.shut .fold::after { content: ''; position: absolute; inset: 0; border-radius: var(--radius); }
.link { color: var(--accent-ink); font-weight: 600; font-size: .92em; min-height: var(--tap); margin: calc((1.4em - var(--tap)) / 2) 0; display: inline-flex; align-items: center; justify-content: flex-end; min-width: 48px; }
.mark { width: 2.4em; height: 2.4em; flex: none; border-radius: 50%; display: grid; place-items: center; color: var(--ink-2); background: var(--track); transition: background .2s, color .2s, box-shadow .2s; } .mark .ico { width: 1.3em; height: 1.3em; }
.row { display: flex; align-items: center; gap: calc(12px * var(--z)); min-height: calc(54px * var(--s)); } .row + .row { border-top: 1px solid var(--line); }
.hit { flex: 1; min-width: 0; min-height: calc(54px * var(--s)); display: flex; align-items: center; gap: calc(12px * var(--z)); border-radius: 12px; }
/* the button of a row looks smaller than it is to the finger, so two of them keep a clear gap */
.row > .pill { border: 4px solid transparent; background-clip: padding-box; box-shadow: inset 0 0 0 1px var(--line); padding: 0 calc(14px * var(--z)); margin-right: -4px; }
.row .mark.face { width: 2.9em; height: 2.9em; overflow: hidden; } .mark.face img { width: 100%; height: 100%; object-fit: cover; }
.is-on .mark { background: var(--bronze); color: var(--on-bronze); box-shadow: 0 0 0 5px var(--glow); } .is-good .mark { background: var(--good-well); color: var(--good-ink); } .is-bad .mark { background: var(--alert-well); color: var(--alert); } .is-off .mark { color: var(--ink-3); }
.is-wait .mark { animation: wait 1s ease-in-out infinite alternate; } @keyframes wait { to { opacity: .35; } }
.txt { min-width: 0; display: grid; gap: 1px; } .txt b { line-height: 1.25; overflow-wrap: anywhere; }
.is-bad .txt small, .row.is-armed .txt small { color: var(--alert); font-weight: 600; } .is-off .txt b { color: var(--ink-2); }
.pill { flex: none; min-height: var(--tap); padding: 0 calc(17px * var(--z)); border-radius: 999px; background: var(--raised); box-shadow: inset 0 0 0 1px var(--line), 0 1px 3px rgba(var(--shade), .1); font-weight: 600; font-size: .95em; display: inline-flex; align-items: center; justify-content: center; gap: calc(8px * var(--z)); }
.pill.strong { background: var(--cta); color: var(--on-cta); box-shadow: none; } .danger, .pill.danger { background: var(--alert); color: var(--card-solid); box-shadow: none; } .pill:disabled { opacity: .5; }
.round { width: var(--tap); height: var(--tap); border-radius: 50%; display: grid; place-items: center; flex: none; } .round.chip { padding: 0; background: var(--accent); color: var(--on-accent); box-shadow: none; } .x { margin: calc(-4px * var(--z)) calc(-6px * var(--z)) calc(-4px * var(--z)) 0; } .shead .x { background: var(--raised); box-shadow: var(--lift); }
.power { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: calc(7px * var(--z)); min-height: var(--tap); padding: 0 calc(15px * var(--z)) 0 calc(12px * var(--z)); border-radius: 999px; background: var(--raised); box-shadow: 0 1px 3px rgba(var(--shade), .14); font-weight: 600; font-size: .95em; } .power .ico { width: 1.2em; height: 1.2em; }
.power.on { background: var(--accent); color: var(--on-accent); } .power.is-armed { background: var(--alert); color: var(--card-solid); padding: 0 calc(12px * var(--z)); }
.power + .fold { margin-left: calc(var(--tap) * -.14); }
/* press and hold: the fill shows how long is left */
.keep { position: relative; overflow: hidden; isolation: isolate; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; touch-action: none; }
.keep::before { content: ''; position: absolute; z-index: -1; inset: 0; background: var(--alert); transform: scaleX(0); transform-origin: left; } .keep.is-held::before { transform: none; transition: transform var(--keep) linear; } .keep.is-held { color: var(--card-solid); }

/* segments: equal choices side by side */
.seg { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); background: var(--track); border-radius: 999px; padding: calc(3px * var(--z)); }
.seg button { min-height: var(--tap); padding: 0 calc(6px * var(--z)); border-radius: 999px; font-weight: 500; text-align: center; font-size: .95em; color: var(--ink-2); white-space: nowrap; }
.seg button[aria-pressed='true'] { background: var(--raised); color: var(--ink); font-weight: 600; box-shadow: 0 1px 4px rgba(var(--shade), .2); } .seg button.is-armed { background: var(--alert); color: var(--card-solid); font-size: .82em; font-weight: 600; }
header > .seg { flex: 0 1 15em; } .mode + .quiet { margin-top: calc(10px * var(--z)); }

/* tiles */
.tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: calc(10px * var(--z)); } .tiles + .tiles { margin-top: calc(10px * var(--z)); } .extra { border-top: 1px dashed var(--ink-3); padding-top: calc(10px * var(--z)); }
.tile { border-radius: var(--radius-t); background: var(--tile); box-shadow: inset 0 0 0 1px var(--rim), 0 1px 3px rgba(var(--shade), .05); display: flex; flex-direction: column; transition: background .2s, box-shadow .2s; }
.tile .hit { min-height: calc(88px * var(--s)); padding: calc(11px * var(--z)) calc(12px * var(--z)); display: grid; grid-template-columns: auto minmax(0, 1fr); align-content: space-between; align-items: center; gap: calc(6px * var(--z)) calc(8px * var(--z)); border-radius: var(--radius-t); } .tile .txt { grid-column: 1 / -1; }
.word { text-align: right; font-weight: 500; font-size: .92em; color: var(--ink-2); }
.tile.is-on { background: var(--raised); box-shadow: inset 0 0 0 1px var(--line), 0 3px 10px rgba(var(--shade), .1); } .tile.is-on .word { color: var(--ink); font-weight: 600; }
.tile.is-armed { box-shadow: inset 0 0 0 2px var(--alert); } .tile.is-armed .word { color: var(--alert); font-weight: 600; } .tile .hit:active { transform: scale(.985); }
.tile .slide { padding: 0 calc(12px * var(--z)); margin-top: calc(-8px * var(--z)); } .tile.dims .hit { min-height: calc(80px * var(--s)); padding-bottom: calc(6px * var(--z)); }
.slide { display: flex; align-items: center; gap: calc(12px * var(--z)); font-size: .87em; color: var(--ink-2); } .row + .slide { padding: 0 0 calc(8px * var(--z)) 3.6em; margin-top: calc(-8px * var(--z)); } .slide output { width: 3.2em; text-align: right; }
input[type='range'] { -webkit-appearance: none; appearance: none; flex: 1; min-width: 0; width: 100%; height: var(--tap); margin: 0; background: none; touch-action: pan-y; cursor: pointer; border-radius: 8px; }
input[type='range']::-webkit-slider-runnable-track { height: calc(6px * var(--z)); border-radius: 99px; background: linear-gradient(to right, var(--bronze) var(--v), var(--track) var(--v)); }
input[type='range']::-webkit-slider-thumb { -webkit-appearance: none; width: calc(22px * var(--s)); height: calc(22px * var(--s)); margin-top: calc(3px * var(--z) - 11px * var(--s)); border-radius: 50%; background: #fff; box-shadow: 0 0 0 1.5px var(--accent), 0 2px 5px rgba(var(--shade), .25); }
input[type='range']::-moz-range-track { height: calc(6px * var(--z)); border-radius: 3px; background: linear-gradient(to right, var(--bronze) var(--v), var(--track) var(--v)); } input[type='range']::-moz-range-thumb { width: 22px; height: 22px; border: 1.5px solid var(--accent); border-radius: 50%; background: #fff; }
.taps { display: grid; grid-template-columns: 1fr 1fr; gap: calc(10px * var(--z)); }
.taps button { min-height: calc(56px * var(--s)); border-radius: var(--radius-t); background: var(--tile); box-shadow: inset 0 0 0 1px var(--rim), 0 1px 3px rgba(var(--shade), .05); padding: calc(6px * var(--z)) calc(12px * var(--z)) calc(6px * var(--z)) calc(8px * var(--z)); display: flex; align-items: center; gap: calc(10px * var(--z)); font-weight: 600; line-height: 1.2; } .taps button:active { transform: scale(.98); } .taps button.is-wait { opacity: .6; } .taps .mark { width: 2.2em; height: 2.2em; }

/* calendar */
.month { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); grid-auto-rows: minmax(1.75em, auto); place-items: center; font-variant-numeric: lining-nums tabular-nums; } .month i { font-style: normal; font-size: .76em; font-weight: 600; color: var(--ink-2); } .month span { width: 1.9em; height: 1.9em; display: grid; place-items: center; border-radius: 50%; } .month .past { color: var(--ink-2); } .month .today { background: var(--accent); color: var(--on-accent); font-weight: 700; }
.fit > .month { flex: 1; grid-auto-rows: minmax(1.75em, 1fr); }

/* date and prayers */
.date { display: flex; align-items: center; gap: calc(15px * var(--z)); } .date .num { font: 300 5.2em/.8 var(--serif); padding: .07em 0 .03em; letter-spacing: -.045em; margin-left: -.03em; }
article > .date { padding-top: calc(5px * var(--z)); } article > .date + .under { margin-bottom: calc(-5px * var(--z)); }
.date .wk { flex: 1; min-width: 0; display: grid; gap: 1px; color: var(--ink-2); } .date .wk b { font: 600 1.4em/1.15 var(--sans); letter-spacing: -.01em; color: var(--ink); padding-right: calc(var(--tap) * .5); } .date .fold { position: absolute; top: 4px; right: calc(var(--pad) - var(--tap) * .28); margin: 0; }
.hijri { color: var(--accent-ink); font-weight: 600; }
.under { display: flex; justify-content: space-between; align-items: center; gap: calc(12px * var(--z)); border-top: 1px solid var(--line); margin-top: calc(11px * var(--z)); padding-top: calc(8px * var(--z)); } .under .sky { display: flex; align-items: center; gap: calc(10px * var(--z)); color: var(--ink-2); } .under .sky b { display: flex; gap: calc(7px * var(--z)); align-items: center; font: 600 1.4em/1.1 var(--sans); color: var(--ink); } .under .ico { width: 1em; height: 1em; color: var(--accent-ink); }
.coming { position: relative; overflow: hidden; background: var(--tile); box-shadow: inset 0 0 0 1px var(--rim); border-radius: var(--radius-t); padding: calc(12px * var(--z)) calc(15px * var(--z)) calc(14px * var(--z)); } .coming > :not(.khatam) { position: relative; } .coming > .fold.fold { position: absolute; top: 0; right: 0; margin: 0; }
.khatam { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: var(--line); stroke-width: 1; opacity: .75; }
.coming .line { display: flex; align-items: baseline; gap: calc(10px * var(--z)); margin: 2px 0 calc(10px * var(--z)); } .coming .line b { font: 600 1.7em/1.15 var(--sans); letter-spacing: -.02em; } .coming time { color: var(--ink-2); white-space: nowrap; } .coming .left { margin-left: auto; text-align: right; white-space: nowrap; } .coming .left b { font-size: 1.3em; }
.bar, .meter { height: calc(6px * var(--z)); border-radius: 3px; background: color-mix(in srgb, var(--ink-3) 40%, transparent); overflow: hidden; } .bar i, .meter i { display: block; height: 100%; border-radius: 3px; background: var(--bronze); } .meter i { background: var(--good); } .meter.bad i { background: var(--terra); } .meter { margin: calc(-4px * var(--z)) 0 calc(8px * var(--z)); }
.salah { margin-top: calc(4px * var(--z)); } .salah li { display: flex; align-items: center; gap: calc(12px * var(--z)); min-height: calc(41px * var(--s)); } .salah li + li { border-top: 1px solid var(--line); } .salah .ico { color: var(--ink-2); margin: 0 calc(4px * var(--z)); } .salah b { font-weight: 500; } .salah time { margin-left: auto; font-weight: 600; white-space: nowrap; }
.salah .past b, .salah .past time { color: var(--ink-2); font-weight: 400; } .salah .past .ico { color: var(--ink-3); } .salah .next :is(.ico, b, time, .caps) { color: var(--accent-ink); } .salah .next b { font-weight: 600; } .salah .next .caps { border: 1px solid currentColor; border-radius: 999px; padding: 1px calc(8px * var(--z)); }

/* climate */
.therm { background: var(--tile); box-shadow: inset 0 0 0 1px var(--rim); border-radius: var(--radius-t); padding: calc(6px * var(--z)) calc(10px * var(--z)) calc(10px * var(--z)); margin: 0 calc(-6px * var(--z)); } .therm + .therm { margin-top: calc(10px * var(--z)); }
.therm .top { all: unset; box-sizing: border-box; cursor: pointer; display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: var(--tap); padding: 0 calc(6px * var(--z)); border-radius: 10px; } .therm .top::before { content: none; } .therm .top:focus-visible { outline: 2px solid var(--accent-ink); }
.therm .txt b { font-size: 1.1em; } .deg { font: 400 2.2em/1 var(--sans); letter-spacing: -.03em; }
.steps { display: flex; gap: calc(8px * var(--z)); margin-top: calc(4px * var(--z)); } .steps > * { flex: 1; min-width: 0; }
.stepper { display: flex; align-items: center; justify-content: space-between; background: var(--track); border-radius: 999px; padding: calc(3px * var(--z)); } .stepper button { width: var(--tap); height: var(--tap); border-radius: 50%; display: grid; place-items: center; flex: none; background: var(--raised); box-shadow: 0 1px 4px rgba(var(--shade), .16); } .stepper button:active { transform: scale(.94); } .stepper button:disabled { opacity: .4; }
.stepper span { white-space: nowrap; text-align: center; line-height: 1.1; font-size: .8em; color: var(--ink-2); } .stepper b { display: block; font: 600 1.6em/1.1 var(--sans); } .stepper.size { flex: none; } .stepper.size output { min-width: 3.4em; text-align: center; font-weight: 600; } .heat b { color: var(--heat); } .cool b { color: var(--cool); }
.big { text-align: center; display: grid; justify-items: center; gap: 2px; margin: calc(4px * var(--z)) 0 calc(10px * var(--z)); } .big b { font: 400 4.6em/1 var(--sans); letter-spacing: -.045em; } .big small { display: flex; align-items: center; gap: calc(6px * var(--z)); font-size: .95em; } .big .ico { width: 1.1em; height: 1.1em; } .big.left { justify-items: start; text-align: left; }
.zone { display: flex; flex-direction: column; } .now { font: 400 3.3em/1.05 var(--sans); letter-spacing: -.04em; margin-bottom: calc(6px * var(--z)); } .trend { margin-top: auto; padding-top: calc(14px * var(--z)); display: flex; align-items: center; gap: calc(12px * var(--z)); } .trend small { text-align: right; white-space: nowrap; } .trend small b { display: block; color: var(--ink); }
.spark { flex: 1; min-width: 0; height: calc(44px * var(--s)); } .spark path { fill: none; vector-effect: non-scaling-stroke; stroke-width: 2; stroke-linejoin: round; stroke: var(--bronze); } .spark .lo, .spark .hi { stroke-width: 1.2; stroke-dasharray: 3 3; stroke: var(--heat); opacity: .7; } .spark .hi { stroke: var(--cool); }
paper-chart { height: clamp(200px, 32dvh, 340px); } paper-chart.tall { height: clamp(260px, calc(100dvh - 520px), 560px); } .app[data-shell='wide'] .col > :last-child > paper-chart { flex: 1 1 auto; } paper-chart.full { height: min(60dvh, 520px); }
.legend { display: flex; flex-wrap: wrap; gap: calc(4px * var(--z)) calc(16px * var(--z)); font-size: .88em; color: var(--ink-2); margin-bottom: calc(8px * var(--z)); } .legend li { display: flex; align-items: center; gap: calc(7px * var(--z)); } .legend i { width: 1.25em; height: 4px; border-radius: 2px; background: var(--c); } .legend .dash { background: repeating-linear-gradient(to right, var(--c) 0 4px, transparent 4px 7px); }
.blank { padding: calc(24px * var(--z)) 0; text-align: center; }

/* energy */
.week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: calc(6px * var(--z)); } .week button { display: grid; justify-items: center; gap: calc(5px * var(--z)); padding: calc(8px * var(--z)) 2px; border-radius: 14px; min-width: 40px; } .week button[aria-pressed='true'] { background: var(--raised); box-shadow: 0 1px 4px rgba(var(--shade), .14); } .week button[aria-pressed='true'] small { color: var(--ink); font-weight: 600; } .week b { font-size: .88em; }
.stack { height: clamp(70px, 14dvh, 130px); width: min(60%, 38px); display: flex; flex-direction: column; justify-content: flex-end; gap: 1px; } .stack i { display: block; border-radius: 4px; flex: none; }

/* weather, facts, activity */
.wx { display: flex; align-items: center; gap: calc(14px * var(--z)); margin: 2px 0 calc(12px * var(--z)); } .wx > .ico { width: 2.7em; height: 2.7em; stroke-width: 1.3; color: var(--accent-ink); } .wx > b { font: 400 3em/1 var(--sans); letter-spacing: -.04em; }
.facts2 { display: grid; grid-template-columns: 1fr 1fr; gap: calc(10px * var(--z)); margin-bottom: calc(12px * var(--z)); } .facts2 div { background: var(--tile); box-shadow: inset 0 0 0 1px var(--rim); border-radius: 12px; padding: calc(7px * var(--z)) calc(12px * var(--z)); display: grid; }
.days { display: grid; grid-template-columns: repeat(5, 1fr); text-align: center; } .days li { display: grid; gap: calc(4px * var(--z)); justify-items: center; }
.fact { display: flex; justify-content: space-between; align-items: center; gap: calc(12px * var(--z)); min-height: calc(42px * var(--s)); } .fact + .fact { border-top: 1px solid var(--line); } .fact b { font-weight: 500; display: flex; align-items: center; gap: calc(9px * var(--z)); } .fact b .ico { color: var(--ink-2); } .fact span { font-weight: 600; text-align: right; }
.calm { display: flex; align-items: center; gap: calc(14px * var(--z)); margin-bottom: calc(8px * var(--z)); } .calm .mark { width: 3.4em; height: 3.4em; background: var(--good-well); color: var(--good-ink); } .calm.bad .mark { background: var(--alert-well); color: var(--alert); } .calm .mark .ico { width: 1.8em; height: 1.8em; } .calm .fold { align-self: flex-start; }
.feed li { display: flex; align-items: center; gap: calc(11px * var(--z)); min-height: calc(48px * var(--s)); } .feed li + li { border-top: 1px solid var(--line); } .feed .mark { width: 2.1em; height: 2.1em; } .feed b { flex: 1; min-width: 0; font-weight: 500; line-height: 1.25; } .feed time { color: var(--ink-2); font-size: .9em; text-align: right; }

/* cameras: one box for a still, a last frame and live video */
.photo { padding: 0; overflow: hidden; } .shot { position: relative; } .shot .view { position: relative; display: block; width: 100%; aspect-ratio: 16 / 10; border-radius: var(--radius-t); overflow: hidden; background: #2b2622; color: #fff; } .photo .view { border-radius: var(--radius); }
.shot img, .shot .blank, .shot .live { position: absolute; inset: 0; width: 100%; height: 100%; } .shot img { object-fit: cover; } .shot .blank { display: grid; place-items: center; padding: 0 calc(12px * var(--z)) 1em; }
.shot .live { opacity: 0; pointer-events: none; display: grid; align-items: center; background: #000; transition: opacity .3s; --ha-card-border-radius: 0; --ha-card-border-width: 0; --ha-card-box-shadow: none; } .shot .live.on { opacity: 1; }
.shot .cap { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: baseline; gap: calc(10px * var(--z)); padding: calc(26px * var(--z)) calc(62px * var(--z)) calc(13px * var(--z)) calc(15px * var(--z)); background: linear-gradient(transparent, rgba(18, 14, 10, .82) 62%); color: #fff; } .shot .cap small { color: #fff; }
.shot .tag { position: absolute; left: 12px; top: 12px; padding: calc(3px * var(--z)) calc(11px * var(--z)); border-radius: 999px; background: rgba(24, 19, 15, .86); color: #fff; font-size: .84em; font-weight: 600; } .shot .tag.on::before { content: ''; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: #ff7a66; margin-right: calc(6px * var(--z)); vertical-align: .08em; }
.shot .open { position: absolute; right: 7px; bottom: 5px; color: #fff; } .photo > .fold.fold { position: absolute; z-index: 1; top: 8px; right: 8px; margin: 0; background: rgba(24, 19, 15, .6); color: #fff; }

/* outside */
.bigdoor { width: 100%; min-height: calc(96px * var(--s)); border-radius: var(--radius-t); background: var(--raised); box-shadow: inset 0 0 0 1px var(--line), var(--lift); font-weight: 600; font-size: 1.2em; text-align: center; margin: calc(4px * var(--z)) 0 calc(10px * var(--z)); } .bigdoor.danger { background: var(--alert); color: var(--card-solid); }

/* shopping */
.tick { width: 100%; display: flex; align-items: center; gap: calc(13px * var(--z)); min-height: var(--tap); } .tick i { width: 22px; height: 22px; flex: none; border-radius: 50%; display: grid; place-items: center; box-shadow: inset 0 0 0 1.5px var(--ink-2); color: transparent; } .tick i .ico { width: 14px; height: 14px; stroke-width: 2.4; } .tick.done { color: var(--ink-2); text-decoration: line-through; } .tick.done i { background: var(--accent); color: var(--on-accent); box-shadow: none; } .tick span { overflow-wrap: anywhere; }
.five { min-height: calc(5 * var(--tap)); } .tick.all { justify-content: center; color: var(--accent-ink); font-weight: 600; font-size: .95em; }
.entry { display: flex; align-items: center; gap: calc(10px * var(--z)); border-top: 1px solid var(--line); margin-top: calc(6px * var(--z)); padding-top: calc(6px * var(--z)); } .entry input { flex: 1; min-width: 0; height: var(--tap); border: 0; background: none; font-size: max(16px, 1em); outline-offset: -2px; border-radius: 8px; } input::placeholder { color: var(--ink-2); opacity: 1; }

/* narrow cards, wherever they are. em follows the text size, so larger text counts as a narrower card. */
@container (max-width: 27em) { header:has(> .seg) { flex-wrap: wrap; } header > .seg { order: 3; flex: 1 0 100%; } }
@container (min-width: 27em) { .tiles { grid-template-columns: repeat(3, minmax(0, 1fr)); } } @container (min-width: 33em) { .tiles.extra { grid-template-columns: repeat(auto-fit, minmax(11em, 1fr)); } }
@container (max-width: 21.5em) { .date { gap: calc(12px * var(--z)); } .date .num { font-size: 4.7em; } .date .wk b { font-size: 1.25em; } }
@container (max-width: 19.5em) {
  .coming { padding: calc(10px * var(--z)) calc(13px * var(--z)) calc(13px * var(--z)); } .coming .line { gap: calc(8px * var(--z)); flex-wrap: wrap; row-gap: 0; margin-bottom: calc(8px * var(--z)); } .coming .line b { font-size: 1.4em; } .coming time { margin-left: auto; font-weight: 500; } .coming .left { flex-basis: 100%; margin: 0; text-align: left; } .coming .line .left b { font-size: 1.1em; } .coming .left::after { content: ' left'; }
  .taps { gap: calc(8px * var(--z)); } .taps button { padding: calc(6px * var(--z)) calc(8px * var(--z)) calc(6px * var(--z)) calc(6px * var(--z)); gap: calc(7px * var(--z)); font-size: .95em; } .taps .mark { width: 1.95em; height: 1.95em; } .tiles { gap: calc(8px * var(--z)); } .tile .hit { padding: calc(9px * var(--z)) calc(10px * var(--z)); } .tile .txt b { font-size: .97em; } .tile .slide { padding: 0 calc(10px * var(--z)); } .stepper button { width: max(40px, calc(40px * var(--s))); }
}
@container (max-width: 16em) { .steps { flex-direction: column; gap: calc(6px * var(--z)); } .steps .stepper button { width: calc(52px * var(--s)); height: max(44px, calc(40px * var(--s))); border-radius: 999px; } .steps .stepper span { display: flex; align-items: baseline; gap: calc(8px * var(--z)); font-size: .92em; } .steps .stepper b { font-size: 1.4em; } }
@container (max-width: 15.6em) { .salah .caps { display: none; } .salah li { gap: calc(9px * var(--z)); } .tile .txt b, .taps button { font-size: .92em; } .hijri { font-size: .95em; } }
/* A page that fills the screen (1138 x 711 on the kitchen tablet, the same page larger elsewhere) sets its rows a little closer. */
.app.fixed .row, .app.fixed .hit { min-height: calc(48px * var(--s)); } .app.fixed[data-page-id='today'] .tile .hit { min-height: calc(69px * var(--s)); padding: calc(7px * var(--z)) calc(10px * var(--z)); gap: calc(3px * var(--z)) calc(8px * var(--z)); } .app.fixed .therm { padding-bottom: calc(8px * var(--z)); } .app.fixed .therm + .therm { margin-top: calc(7px * var(--z)); } .app.fixed .therm .deg { font-size: 1.9em; }

/* folded scenes and doors: the actions stay in reach */
.quick { flex: 1 1 0; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: calc(6px * var(--z)); min-width: calc(var(--tap) * 2 + 6px); margin: calc((1.5em - var(--tap)) / 2) 0; }
.quick button { position: relative; z-index: 1; width: var(--tap); height: var(--tap); flex: none; display: grid; place-items: center; border-radius: 50%; color: var(--ink-2); background: var(--raised); box-shadow: inset 0 0 0 1px var(--line), 0 1px 3px rgba(var(--shade), .12); }
.quick button .ico { width: 1.35em; height: 1.35em; } .quick button:active { transform: scale(.94); }
.quick button.is-good { background: var(--good-well); color: var(--good-ink); box-shadow: none; } .quick button.is-bad { background: var(--alert-well); color: var(--alert); box-shadow: none; }
.quick button.is-off, .quick button:disabled { color: var(--ink-3); } .quick button.is-wait { animation: wait 1s ease-in-out infinite alternate; }
.quick button.is-armed { background: var(--alert); color: var(--card-solid); box-shadow: 0 0 0 4px color-mix(in srgb, var(--alert) 25%, transparent); }
.shut > header.quick-row { gap: calc(8px * var(--z)); } .shut > header.quick-row .ttl { flex: none; }
.peek { cursor: pointer; }
/* folded favorites: six across on a phone, three in a narrow card or with large text */
.paper.shut > header:has(+ .favs) { margin-bottom: calc(10px * var(--z)); }
.favs { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: calc(10px * var(--z)) calc(4px * var(--z)); }
.favs button { position: relative; z-index: 1; min-width: 0; display: grid; justify-items: center; align-content: start; gap: calc(6px * var(--z)); text-align: center; font-size: .75em; font-weight: 600; line-height: 1.15; border-radius: 12px; }
.favs .mark { width: var(--tap); height: var(--tap); background: var(--raised); box-shadow: inset 0 0 0 1px var(--line), 0 1px 3px rgba(var(--shade), .12); } .favs .mark .ico { width: calc(21px * var(--s)); height: calc(21px * var(--s)); }
.favs .is-on .mark { background: var(--bronze); box-shadow: 0 0 0 4px var(--glow); } .favs .is-off { color: var(--ink-2); } .favs .is-off .mark { color: var(--ink-3); }
.favs .is-armed { color: var(--alert); } .favs .is-armed .mark { background: var(--alert); color: var(--card-solid); box-shadow: 0 0 0 4px color-mix(in srgb, var(--alert) 25%, transparent); }
.favs button:active .mark { transform: scale(.94); }
@container (max-width: 19.5em) { .favs { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
/* Tablets and computers: three to a row. Six crowd there, and a tablet that enlarges text does not tell the card. */
.app:not([data-shell='phone']) .favs { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: calc(14px * var(--z)) calc(8px * var(--z)); }
/* Tighter prayer times and scenes away from the phone. */
.app:not([data-shell='phone']) .coming { padding: calc(9px * var(--z)) calc(13px * var(--z)) calc(11px * var(--z)); } .app:not([data-shell='phone']) .coming .line { margin: 0 0 calc(8px * var(--z)); }
.app:not([data-shell='phone']) .salah li { min-height: calc(34px * var(--s)); } .app:not([data-shell='phone']) .taps button { min-height: calc(50px * var(--s)); }

/* the floating dock: you steer with glass, you read from paper */
.glass { background: var(--glass); -webkit-backdrop-filter: blur(22px) saturate(125%); backdrop-filter: blur(22px) saturate(125%); box-shadow: inset 0 0 0 1px var(--rim), var(--float); }
:host([solid]) .glass, :host([kiosk]) .glass { background: var(--card-solid); -webkit-backdrop-filter: none; backdrop-filter: none; }
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) { .glass { background: var(--card-solid); -webkit-backdrop-filter: none; backdrop-filter: none; } }
.dock, .rail { position: fixed; z-index: 6; }
.tabs { display: grid; border-radius: 999px; padding: 4px; }
.tabs button { min-width: 0; border-radius: 999px; display: grid; place-items: center; align-content: center; gap: 1px; color: var(--ink-2); font-weight: 600; font-size: calc(11px * var(--r)); line-height: 1.2; white-space: nowrap; }
.tabs button[aria-current='page'] { color: var(--accent-ink); background: var(--raised); box-shadow: 0 1px 4px rgba(var(--shade), .18); }
.tabs .ico { width: calc(21px * var(--r)); height: calc(21px * var(--r)); }
.add { width: calc(56px * var(--r)); height: calc(56px * var(--r)); flex: none; display: grid; place-items: center; border-radius: 50%; background: var(--accent); color: var(--on-accent); box-shadow: var(--float); } .add .ico { width: 1.6em; height: 1.6em; }
.tabs button:active, .add:active, .tools button:active { transform: scale(.94); }
.dock { left: 10px; right: 10px; bottom: calc(8px + env(safe-area-inset-bottom, 0px)); display: flex; align-items: center; justify-content: center; gap: 8px; }
/* More pages than fit: the tabs slide sideways, they never get too small to hit. */
.dock .tabs { flex: 1; min-width: 0; max-width: 520px; grid-auto-flow: column; grid-auto-columns: minmax(40px, 1fr); overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; } .dock .tabs::-webkit-scrollbar { display: none; }
.dock .tabs button { min-height: calc(50px * var(--r)); }
/* an icon that is held follows the finger, the others make way */
.tabs button { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; } .sorting button { transition: transform .18s; } .sorting button.held { transition: none; position: relative; z-index: 1; background: var(--raised); color: var(--accent-ink); box-shadow: var(--float); } .dock .sorting { overflow: visible; }
@media (max-width: 359px) { .dock .tabs span { display: none; } .dock { left: 8px; right: 8px; gap: 6px; } .dock .add { width: 48px; height: 48px; } }
.rail { top: var(--top, 0px); bottom: env(safe-area-inset-bottom, 0px); right: calc(6px * var(--u) + env(safe-area-inset-right, 0px)); width: calc(70px * var(--r)); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(10px * var(--u)); }
.rail .clock { font: 500 calc(22px * var(--r))/1 var(--serif); text-align: center; font-variant-numeric: lining-nums tabular-nums; } .rail .clock small { display: block; margin-top: 3px; font: 600 calc(11px * var(--r))/1 var(--sans); }
/* Seven pages on a narrow phone: smaller words, a little less air. */
@media (max-width: 419px) { .dock .tabs button { font-size: calc(10px * var(--r)); letter-spacing: -.01em; } } @media (max-width: 385px) { .dock { left: 5px; right: 5px; gap: 5px; } .dock .add { width: 48px; height: 48px; } }
/* The tabs take what the clock, tools and add button leave free. */
.rail .tabs { --tab: max(44px, min(calc(64px * var(--r)), calc((100dvh - var(--top, 0px) - 90px * var(--u) - 210px * var(--r)) / var(--n)))); width: calc(68px * var(--r)); grid-auto-rows: var(--tab); border-radius: 44px; padding: 4px; }
.rail .tools { display: grid; justify-items: center; border-radius: 999px; padding: 3px; }
.tools button { width: var(--tap); height: var(--tap); display: grid; place-items: center; border-radius: 50%; color: var(--ink-2); } .tools button[aria-pressed='true'] { background: var(--cta); color: var(--on-cta); }
/* Room for the dock, so nothing hides behind it. */
.app.docked[data-shell='phone'] { padding-bottom: calc(92px * var(--r) + env(safe-area-inset-bottom, 0px)); }
.app.docked:not([data-shell='phone']) { padding-right: calc(82px * var(--r) + env(safe-area-inset-right, 0px)); }
.app.docked[data-shell='phone'] .note { bottom: calc(92px * var(--r) + env(safe-area-inset-bottom, 0px)); }

/* ---- pages that fill the screen (tablets, computers): no scrolling ---- */
.app.fixed { height: calc(100vh - var(--top, 0px)); height: calc(100dvh - var(--top, 0px)); min-height: 0; overflow: hidden; }
.app.fixed .title { flex: 0 0 auto; flex-wrap: nowrap; } .app.fixed .pills { margin-left: auto; }
.app.fixed .board { flex: 1 1 0; min-height: 0; margin: calc(var(--gap) / 2) calc(var(--gap) / 2) 2px; grid-template-rows: minmax(0, 1fr); font-size: calc(1em * var(--k, 1)); }
.fixed .col { position: relative; min-height: 0; } .fixed .col > article { flex: none; }
.app.fixed .board.canvas { grid-template: repeat(var(--rows), minmax(0, 1fr)) / repeat(var(--cols), minmax(0, 1fr)); font-size: inherit; }
/* more than the page can hold, even with the smallest text: every card gives up a little and offers the rest */
.board.tight .col > article { flex: 0 1 auto; min-height: 84px; overflow: hidden; }
.slot { position: relative; min-width: 0; min-height: 0; }
.fit.fit { --pad: calc(16px * var(--z)); height: 100%; padding-top: calc(12px * var(--z)); padding-bottom: calc(12px * var(--z)); display: flex; flex-direction: column; font-size: calc(1em * var(--k, 1)); } .fit > * { flex: none; }
.fit:has(> .rest) { overflow: hidden; }
.fit > :is(.tiles, .taps, .salah) { flex: 1 0 auto; } .fit > :is(.tiles, .taps) { grid-auto-rows: minmax(min-content, 1fr); } .fit > .salah { display: grid; } .fit > .tiles .hit { height: 100%; } .fit > .tiles .dims .hit { height: auto; flex: 1; }
.fit > .steps { margin-top: auto; margin-bottom: auto; } .fit > .trend { flex: 0 1 auto; margin-top: 0; padding-top: calc(6px * var(--z)); }
.fit > paper-chart { flex: 1 1 0; height: auto; min-height: 150px; }
.fit.shut { justify-content: safe center; } .app.fixed .fit.shut:has(> .peek) { padding: calc(5px * var(--z)); } .fit .peek .coming { padding: calc(9px * var(--z)) calc(13px * var(--z)) calc(11px * var(--z)); } .fit.shut > .favs { grid-template-columns: repeat(auto-fit, minmax(max(5.7em, 27%), 1fr)); }
.fit.photo.photo { padding: 0; } .fit.photo .shot, .fit.photo .view { height: 100%; min-height: 84px; aspect-ratio: auto; }
.paper.item { padding: 0; background: none; box-shadow: none; border-radius: var(--radius-t); } .item > .tile { height: 100%; background: var(--card); box-shadow: inset 0 0 0 1.5px var(--rim), var(--lift); } .item > .tile .hit { flex: 1; } .fit.item > .tile { flex: 1 0 auto; height: auto; } .fit.item > .tile .hit { min-height: calc(62px * var(--s)); padding: calc(9px * var(--z)) calc(12px * var(--z)); }
.item > .tile.is-on { background: var(--raised); } .item > .tile.is-armed { box-shadow: inset 0 0 0 2px var(--alert), var(--lift); }
.rest { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; height: 74px; display: grid; justify-items: center; align-content: end; padding-bottom: calc(9px * var(--z)); border-radius: 0 0 var(--radius) var(--radius); background: linear-gradient(transparent, var(--card-solid) 52%); color: var(--accent-ink); font-weight: 600; font-size: .95em; }
/* less air between rows, before anything is hidden */
.fit.snug > header { margin-bottom: calc(3px * var(--z)); } .fit.snug :is(.row, .row .hit) { min-height: calc(42px * var(--s)); } .fit.snug .row .mark.face { width: 2.6em; height: 2.6em; } .fit.snug .fact { min-height: calc(34px * var(--s)); } .fit.snug .feed li { min-height: calc(40px * var(--s)); } .fit.snug .salah li { min-height: calc(28px * var(--s)); } .fit.snug .under { margin-top: calc(6px * var(--z)); padding-top: calc(4px * var(--z)); }
/* a separator: a thin line across its place, easy to hold while arranging */
.paper.line.line { padding: 0; background: none; box-shadow: none; border-radius: 0; justify-content: center; } .line hr { width: 100%; height: 1.5px; margin: 0; border: 0; border-radius: 1px; background: var(--ink); opacity: .22; }
.slot.thin > .cover { inset: auto 0; top: 50%; height: 44px; transform: translateY(-50%); border-radius: 12px; } .slot.thin > .corner { top: 50%; bottom: auto; transform: translateY(-50%); } .edits .slot.thin { z-index: 2; } .edits .slot.thin > article { overflow: visible; }
/* a word stays whole while there is any other way */
.fit:not(.split) .txt b { overflow-wrap: normal; } .fit:not(.split) h2 { overflow-wrap: normal; }
/* a page of widgets that scrolls: rows 13 pixels apart */
.app:not(.fixed) .board.canvas { grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); grid-auto-rows: 2px; } .app:not(.fixed) .board.canvas:has(.start) { min-height: 60dvh; grid-template: none; }
.app[data-shell='phone'] .fit.shut > .favs { grid-template-columns: repeat(auto-fit, minmax(max(4.4em, 15%), 1fr)); }
@container (max-width: 14.5em) { .fit > .tiles { grid-template-columns: minmax(0, 1fr); } } @container (max-width: 11.5em) { .fit > .taps, .fit .facts2 { grid-template-columns: minmax(0, 1fr); } }
/* light, medium, dark (grid.js, shades). Each shade brings the inks that stay readable on it. */
.board article[data-shade] { background: var(--card); } .board article.item[data-shade] { background: none; } .board article[data-shade] .rest { background: linear-gradient(transparent, var(--card) 52%); }
.board:not(.edits) .item > .tile { transition: box-shadow .2s; } .edits article[data-shade], .edits article[data-shade] > .tile { transition: background-color .25s; } @media (prefers-reduced-motion: reduce) { .edits article[data-shade], .edits article[data-shade] > .tile { transition: none; } }
article[data-shade='0'] { --card: #fffefb; --tile: #f5f1e9; --rim: #ffffff; }
article[data-shade='1'] { --card: #e4d8c3; --tile: rgba(255, 253, 248, .5); --rim: rgba(255, 255, 255, .5); --ink-2: #51493d; --ink-3: #857b6b; --accent-ink: #64481f; --cool: #245068; --heat: #86371a; --good: #356046; --good-ink: #28543a; --alert: #8c2817; }
article[data-shade='2'] { --card: #c6b18d; --tile: rgba(255, 252, 244, .42); --rim: rgba(255, 255, 255, .34); --ink-2: #3d362b; --ink-3: #6f624d; --accent: #6a4c22; --accent-ink: #4a3212; --cool: #173f55; --heat: #6d2810; --good: #22482f; --good-ink: #1d432b; --alert: #741b0c; --line: rgba(60, 44, 20, .24); --track: rgba(60, 44, 20, .07); }
:host([look='night']) article[data-shade='0'] { --card: #473d34; --tile: rgba(255, 244, 228, .08); --rim: rgba(255, 238, 214, .16); --raised: #5f5144; --ink-2: #d6cab9; --ink-3: #95897a; --accent-ink: #e6c48e; --good-ink: #abd6b9; --heat: #f7b89b; --cool: #99c6dd; --alert: #f7ad9a; --line: rgba(255, 238, 214, .17); }
:host([look='night']) article[data-shade='1'] { --card: #2f2822; --tile: rgba(255, 244, 228, .06); --rim: rgba(255, 238, 214, .1); --raised: #54483d; --ink-2: #c4b8a7; --ink-3: #83786a; --accent-ink: #dcb67c; --good: #7fae90; --good-ink: #9fcbad; --heat: #e9956f; --cool: #86b8d1; --alert: #f29c86; }
:host([look='night']) article[data-shade='2'] { --card: #0d0b09; --tile: rgba(255, 244, 228, .07); --rim: rgba(255, 238, 214, .12); --ink-2: #bdb1a0; --ink-3: #7a6f61; --accent: #c39a5c; --accent-ink: #dcb67c; --good: #7fae90; --good-ink: #9fcbad; --heat: #e9956f; --cool: #86b8d1; --alert: #f29c86; --line: rgba(255, 238, 214, .13); --track: rgba(255, 240, 220, .1); }
@media (prefers-contrast: more) { .board article[data-shade] { --ink-2: var(--ink); --line: var(--ink-3); } }
.read { font: 400 2.05em/1 var(--sans); letter-spacing: -.03em; min-width: var(--tap); min-height: var(--tap); text-align: right; margin: calc(-6px * var(--z)) 0; font-variant-numeric: tabular-nums; }
/* the same card set closer together: a dimmer without its bulb, a tile with its words beside the icon */
.dense .tiles { gap: calc(8px * var(--z)); } .dense .tiles + .tiles { margin-top: calc(8px * var(--z)); padding-top: calc(8px * var(--z)); } .dense .dims .mark { display: none; } .dense .tile.dims .hit { min-height: 40px; padding: calc(8px * var(--z)) calc(12px * var(--z)) 0; grid-template-columns: minmax(0, 1fr) auto; } .dense .dims .txt { grid-column: 1; grid-row: 1; } .dense .dims .word { grid-column: 2; } .dense .dims .slide { margin-top: calc(-6px * var(--z)); }
.dense .tile:not(.dims) .hit { min-height: 48px; padding: calc(6px * var(--z)) calc(10px * var(--z)); grid-template-columns: auto minmax(0, 1fr); align-content: center; gap: 0 calc(9px * var(--z)); } .dense .tile:not(.dims) .mark { grid-row: 1 / 3; } .dense .tile:not(.dims) .txt { grid-column: 2; grid-row: 1; } .dense .tile:not(.dims) .word { grid-column: 2; grid-row: 2; text-align: left; } .dense .extra small { display: none; }
/* the smallest button keeps its name and state, the smallest thermostat its numbers */
.item.split .tile small { display: none; } @container (max-width: 12.5em) { .fit .steps .stepper button { width: 44px; } }
/* a wide, low button: words beside the icon, the state at the right */
@container (min-width: 11em) { .item.dense > .tile .hit { grid-template-columns: auto minmax(0, 1fr) auto; } .item.dense > .tile .txt { grid-row: 1 / 3; } .item.dense > .tile .word { grid-column: 3; grid-row: 1 / 3; } }
/* arranging a free page */
.edits .slot > article { opacity: .55; pointer-events: none; overflow: hidden; }
.edits .slot { z-index: 1; } .slot.lift { z-index: 3; } .slot.lift > article.paper { opacity: .92; box-shadow: var(--float); }
.cover { position: absolute; inset: 0; width: 100%; border-radius: var(--radius); outline: 1.5px dashed var(--ink-3); outline-offset: -1.5px; cursor: grab; touch-action: none; -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; } .app:not(.fixed) .cover { touch-action: pan-y; } .cover:focus-visible { outline: 2.5px solid var(--accent-ink); }
.corner { position: absolute; width: 44px; height: 44px; display: grid; place-items: center; touch-action: none; } .corner .ico { width: 30px; height: 30px; padding: 6px; border-radius: 50%; background: var(--cta); color: var(--on-cta); stroke-width: 2.2; box-shadow: 0 1px 5px rgba(var(--shade), .35); }
.corner.off { top: 0; left: 0; } .corner.size { bottom: 0; right: 0; cursor: nwse-resize; } .corner.size .ico { background: var(--accent); color: var(--on-accent); }
.ghost { z-index: 2; border-radius: var(--radius); background: color-mix(in srgb, var(--accent) 22%, transparent); box-shadow: inset 0 0 0 2px var(--accent); pointer-events: none; } .ghost.bad { background: color-mix(in srgb, var(--alert) 18%, transparent); box-shadow: inset 0 0 0 2px var(--alert); }
.start { position: relative; grid-area: 1 / 1 / -1 / -1; place-self: center; display: grid; justify-items: center; gap: 10px; text-align: center; max-width: 23em; padding: 26px 28px; background: var(--card-solid); border-radius: var(--radius); box-shadow: inset 0 0 0 1.5px var(--rim), var(--lift); } .start .mark { width: 3.4em; height: 3.4em; } .start .pill { margin-top: 6px; }
.shelves { position: sticky; top: 0; z-index: 2; display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 6px; padding: 6px 0; background: var(--card-solid); } .shelves .chip { padding: 0 14px; font-weight: 600; box-shadow: inset 0 0 0 1px var(--line); } .shelves .chip[aria-pressed='true'] { background: var(--cta); color: var(--on-cta); box-shadow: none; }
dialog.gallery { width: min(calc(680px * var(--s)), calc(100vw - 24px)); } .shelf { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 14.5em), 1fr)); gap: 0 22px; } .shelf .pick { border-radius: 0; border-top: 1px solid var(--line); } .pick[aria-checked='true'] .sw { background: var(--bronze); box-shadow: none; } .pick[aria-checked='true'] .sw::after { background: var(--on-bronze); transform: translateX(1.26em); }
dialog.widget .sheet { position: relative; } dialog.widget .x { position: absolute; top: 14px; right: 16px; margin: 0; background: var(--raised); box-shadow: var(--lift); } .solo { container-type: inline-size; } .solo > header { padding-right: calc(var(--tap) + 8px); display: flex; align-items: center; gap: 10px; margin-bottom: 10px; } .solo > .coming { margin-right: calc(var(--tap) + 8px); }


/* the Lights page: one line per room */
.lr { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; column-gap: calc(10px * var(--z)); min-height: calc(58px * var(--s)); } .lr + .lr, .lamps + .lr { border-top: 1px solid var(--line); }
.lr .tap { min-height: max(var(--tap), calc(56px * var(--s))); display: flex; align-items: center; gap: calc(12px * var(--z)); min-width: 0; border-radius: 12px; } .lr .pct { font-weight: 600; font-size: .92em; font-variant-numeric: tabular-nums; }
.lr .open { width: 40px; height: var(--tap); display: grid; place-items: center; color: var(--ink-2); margin-right: -10px; } .lr .open .ico { width: 1.15em; height: 1.15em; stroke-width: 1.9; transition: transform .2s; } .lr .open[aria-expanded='false'] .ico { transform: rotate(180deg); }
.lr .slide { grid-column: 1 / 3; margin: calc(-9px * var(--z)) 0 calc(-3px * var(--z)) 3.6em; } .lr.is-armed small { color: var(--alert); font-weight: 600; } .lamps { padding: 2px 0 calc(12px * var(--z)); }
.sum { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: calc(10px * var(--z)); } button.mach { width: 100%; border-radius: 14px; } .pill.idle { opacity: .55; } .pairs { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.2em), 1fr)); column-gap: calc(20px * var(--z)); } .pairs .fact { border-top: 1px solid var(--line); min-height: calc(38px * var(--s)); }
.sum .fold { order: 3; } .sum .txt { flex: 1 1 8em; } .sum .txt > b { font-size: 1.2em; } .sum .pill { flex: 0 1 auto; }
/* State of the House */
.top1 { display: flex; align-items: center; gap: calc(12px * var(--z)); margin-bottom: calc(5px * var(--z)); } .top1 .mark { width: 2.8em; height: 2.8em; background: var(--good-well); color: var(--good-ink); } .top1.bad .mark { background: var(--alert-well); color: var(--alert); } .top1 .mark .ico { width: 1.55em; height: 1.55em; } .top1 b { font-size: 1.1em; }
.stats .fact { width: 100%; min-height: max(44px, calc(42px * var(--s))); font: inherit; } .stats .fact b { min-width: 0; text-align: left; } .fact b .ico { width: 1.3em; height: 1.3em; } .fact .good { color: var(--good-ink); } .fact .bad, .fact.hot b, .fact.hot b .ico { color: var(--alert); } .fact.hot b { font-weight: 600; } .stats .fact:active { transform: scale(.99); }
@container (min-width: 34em) { .stats { display: grid; grid-template-columns: 1fr 1fr; column-gap: calc(28px * var(--z)); } .stats .fact:nth-child(2) { border-top: 0; } }
.fit.dense .stats { display: grid; grid-template-columns: 1fr 1fr; column-gap: calc(16px * var(--z)); } .fit.dense .stats .fact:nth-child(2) { border-top: 0; } .fit.dense .stats .ico, .fit.dense .stats .long { display: none; } .fit.dense .stats .fact { min-height: 40px; gap: calc(6px * var(--z)); }
@container (max-width: 15.6em) { .top1 .long, .stats .long, header .long, .stats .ico { display: none; } .top1 { gap: calc(9px * var(--z)); } .top1 .mark { width: 2.2em; height: 2.2em; } .fit.dense .stats, .stats { grid-template-columns: minmax(0, 1fr); } .fit.dense .stats .fact:nth-child(2) { border-top: 1px solid var(--line); } .stats .fact { gap: calc(6px * var(--z)); } .lr .pct { display: none; } .lr { column-gap: calc(6px * var(--z)); } .lr .slide { margin-left: 0; grid-column: 1 / -1; } }
/* appliances: a picture says what the machine does */
.art { display: block; flex: none; overflow: visible; fill: none; stroke-linecap: round; stroke-linejoin: round; } .art * { vector-effect: non-scaling-stroke; } .art .body { fill: var(--raised); stroke: var(--ink-2); stroke-width: 1.5; } .art .ln { stroke: var(--ink-2); stroke-width: 1.4; } .art .soft { opacity: .55; } .art .dot { fill: var(--ink-2); }
.art .pane { fill: var(--track); stroke: var(--ink-2); stroke-width: 1.3; } .art .warm { fill: color-mix(in srgb, var(--bronze) 34%, var(--raised)); } .art .lamp { fill: var(--bronze); } .art .none { fill: none; } .art .r0 { stroke: var(--track); stroke-width: 4.5; } .art .r1 { stroke: var(--bronze); stroke-width: 4.5; }
.art .water { fill: color-mix(in srgb, var(--cool) 45%, transparent); } .art .drops { stroke: var(--cool); stroke-width: 2; } .art .c1 { fill: var(--bronze); } .art .c2 { fill: var(--cool); } .art .c3 { fill: var(--good); } .art .heat { stroke: var(--terra); stroke-width: 1.7; } .art .tick { stroke: var(--good); stroke-width: 3; }
.art .dish { fill: var(--raised); stroke: var(--ink-2); stroke-width: 1.3; } .art .dish.clean { stroke: var(--good); } .art .arm { fill: var(--cool); } .art .shine { fill: var(--bronze); } .art .fire { fill: var(--terra); } .art .light { fill: var(--glow); } .art .cold { fill: color-mix(in srgb, var(--cool) 13%, transparent); } .art .glow { fill: color-mix(in srgb, var(--bronze) 42%, transparent); }
.art .deg { fill: var(--ink); stroke: none; font: 600 15px var(--sans); text-anchor: middle; font-variant-numeric: tabular-nums; } .art .sand { fill: color-mix(in srgb, var(--bronze) 60%, transparent); } .art .waste { fill: var(--good); } .art .full { fill: var(--terra); } .art .warn { fill: var(--alert-well); stroke: var(--alert); stroke-width: 2; } .art.is-offline { opacity: .45; }
.art :is(.spin, .turn, .sway) { transform-box: fill-box; transform-origin: center; } .art .spin { animation: spin 3.6s linear infinite; } .art .spin.slow { animation-duration: 9s; } @keyframes spin { to { transform: rotate(360deg); } } .art .sway { animation: sway 1.3s ease-in-out infinite alternate; } @keyframes sway { from { transform: scaleX(1); } to { transform: scaleX(.25); } }
.art .turn { animation: turn 3s ease-in-out infinite alternate; } @keyframes turn { from { transform: translateX(-5px); } to { transform: translateX(5px); } } .art .rise { animation: wait 1.1s ease-in-out infinite alternate; } .art .drops { animation: wait .7s ease-in-out infinite alternate; } .art .drops.late { animation-delay: -.7s; }
.ap { width: 100%; display: flex; align-items: center; gap: calc(13px * var(--z)); padding: calc(7px * var(--z)) 0; min-height: var(--tap); } .ap + .ap { border-top: 1px solid var(--line); } .ap .art { width: 3.9em; height: 3.9em; } .ap .txt { flex: 1; } .ap .bar { display: block; margin-top: calc(5px * var(--z)); } .ap .time { font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.park { display: grid; grid-template-columns: repeat(auto-fit, minmax(5.2em, 1fr)); gap: calc(8px * var(--z)) calc(6px * var(--z)); } .ap + .park { border-top: 1px solid var(--line); padding-top: calc(9px * var(--z)); margin-top: calc(2px * var(--z)); } .park button { display: grid; justify-items: center; align-content: start; gap: 1px; text-align: center; min-width: 0; min-height: var(--tap); border-radius: 12px; } .park .art { width: 3.4em; height: 3.4em; margin-bottom: 3px; } .park b { font-size: .88em; } .park small { font-size: .8em; }
.dense .ap { padding: calc(3px * var(--z)) 0; } .dense .ap .art { width: 3em; height: 3em; } .dense .park { grid-template-columns: repeat(auto-fit, minmax(4.4em, 1fr)); } .dense .park .art { width: 2.7em; height: 2.7em; }
small.good { color: var(--good-ink); font-weight: 600; } small.bad { color: var(--alert); font-weight: 600; } .ap:active, .park button:active { transform: scale(.98); }
.warnline { width: 100%; min-height: var(--tap); display: flex; align-items: center; gap: calc(9px * var(--z)); color: var(--alert); font-weight: 600; font-size: .92em; }
.mach { display: flex; align-items: center; gap: calc(18px * var(--z)); margin-bottom: calc(8px * var(--z)); } .mach .art { width: 6.6em; height: 6.6em; } .says { min-width: 0; display: grid; gap: 2px; } .says b { font: 600 1.35em/1.15 var(--sans); letter-spacing: -.015em; } .says b.num { font-size: 1.9em; font-weight: 500; font-variant-numeric: tabular-nums; } .says small { font-size: .92em; }
.stages { list-style: none; margin: 0 0 calc(8px * var(--z)); padding: 0; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: calc(6px * var(--z)); font-size: .86em; color: var(--ink-2); } .stages i { display: block; height: calc(6px * var(--z)); border-radius: 3px; margin-bottom: 4px; background: color-mix(in srgb, var(--ink-3) 40%, transparent); } .stages .past i { background: var(--bronze); } .stages .here { color: var(--ink); font-weight: 600; } .stages .here i { background: var(--bronze); animation: wait 1.2s ease-in-out infinite alternate; }
.acts { display: flex; flex-wrap: wrap; gap: calc(8px * var(--z)); margin: calc(8px * var(--z)) 0; } .acts .pill { flex: 1 1 auto; } .acts .pill[aria-pressed='true'] { background: var(--bronze); color: var(--on-bronze); box-shadow: 0 0 0 4px var(--glow); } .hint { margin-bottom: calc(6px * var(--z)); }
.sets { display: grid; grid-template-columns: 1fr 1fr; gap: calc(8px * var(--z)); margin-bottom: calc(8px * var(--z)); } .set { display: grid; gap: calc(6px * var(--z)); align-content: start; min-width: 0; } .set .pill { width: 100%; } .set.is-new .stepper b { color: var(--accent-ink); } @container (max-width: 17em) { .sets { grid-template-columns: minmax(0, 1fr); } }
.lvls { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.6em), 1fr)); column-gap: calc(20px * var(--z)); margin-bottom: calc(4px * var(--z)); }
.lvl { display: grid; grid-template-columns: 1fr auto; align-items: baseline; min-height: calc(36px * var(--s)); align-content: center; row-gap: calc(4px * var(--z)); } .lvl b { font-weight: 500; } .lvl span { font-weight: 600; font-variant-numeric: tabular-nums; } .lvl .meter { grid-column: 1 / -1; margin: 0; } .lvl.bad :is(b, span) { color: var(--alert); }
.use { width: 100%; min-height: var(--tap); display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: calc(3px * var(--z)) calc(10px * var(--z)); padding: calc(6px * var(--z)) 0; font-size: .9em; } .use span { color: var(--ink-2); } .use i { height: calc(9px * var(--z)); border-radius: 5px; background: linear-gradient(to right, var(--bronze) var(--w), var(--track) var(--w)); } .use i.was { background: linear-gradient(to right, var(--ink-3) var(--w), var(--track) var(--w)); } .use b { font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
@container (max-width: 14em) { .mach { gap: calc(10px * var(--z)); flex-direction: column; align-items: flex-start; } .mach .art { width: 5.2em; height: 5.2em; } .ap .time { display: none; } .ap .art { width: 3em; height: 3em; } }
/* half a phone wide, the date is its own drawing: number and weekday, the Hijri date on a line, the weather on two */
.year, .range { white-space: nowrap; }
@container (max-width: 15.6em) {
  article > .date { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 min(calc(12px * var(--z)), 6cqi); } .date .num { grid-row: 1 / 3; font-size: min(4em, 30cqi); } .date .wk { display: contents; } .date .wk > b { font-size: 1.2em; align-self: end; padding: 0; } .date .wk > span:not(.hijri) { color: var(--ink-2); align-self: start; } .date .year { display: none; } .date .hijri { grid-column: 1 / -1; margin-top: calc(8px * var(--z)); }
  .under { flex-wrap: wrap; row-gap: 2px; margin-top: calc(8px * var(--z)); } .under .sky { display: contents; } .under .sky > span { order: 3; flex: 1 0 100%; } .under .range { margin-left: auto; }
  .fit.split .under .sky > span { display: none; } .fit.split .date .hijri { margin-top: 3px; }   /* very low: the icon says the sky */
  .fit > .date { margin-top: auto; } .fit > .under { margin-bottom: auto !important; }
}

/* dialogs */
dialog { border: 0; padding: 0; color: var(--ink); background: var(--card-solid); box-shadow: inset 0 0 0 1.5px var(--rim), var(--float); width: min(calc(460px * var(--s)), calc(100vw - 24px)); max-height: min(90vh, 860px); border-radius: var(--radius); overflow: auto; overscroll-behavior: contain; } dialog.zone { width: min(980px, calc(100vw - 48px)); } dialog.menu { width: min(calc(560px * var(--s)), calc(100vw - 24px)); }
dialog::backdrop { background: rgba(58, 48, 36, .34); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); } :host([kiosk]) dialog::backdrop { background: rgba(58, 48, 36, .6); -webkit-backdrop-filter: none; backdrop-filter: none; }
/* the light menu comes up from below on every screen */
dialog.lamp { width: min(calc(560px * var(--s)), 100vw); max-width: 100vw; margin: auto auto 0; border-radius: var(--radius) var(--radius) 0 0; transition: transform .2s; } dialog.lamp[open] { animation: pullup .32s cubic-bezier(.2, .9, .3, 1); } @keyframes pullup { from { transform: translateY(100%); } }
dialog.lamp .sheet { padding: 0 22px calc(26px + env(safe-area-inset-bottom, 0px)); } .grab { height: 32px; display: grid; place-items: center; touch-action: none; cursor: grab; } .grab i { width: 44px; height: 5px; border-radius: 9px; background: var(--ink-3); }
.lamp .shead { flex-wrap: nowrap; margin-bottom: 18px; } .lamp .shead .ttl { flex: 1; min-width: 0; } .lamp .shead h2 { font-size: 1.4em; } .lamp .shead.is-on .mark { background: var(--bronze); color: var(--on-bronze); box-shadow: 0 0 0 5px var(--glow); }
.level { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 8px; } .level b { font-size: 1.5em; font-variant-numeric: tabular-nums; }
.bright { position: relative; height: calc(64px * var(--s)); border-radius: var(--radius-t); overflow: hidden; background: linear-gradient(to right, var(--bronze) var(--v), var(--track) var(--v)); box-shadow: inset 0 0 0 1px var(--line); } .bright::before { content: ''; position: absolute; top: 24%; bottom: 24%; left: clamp(6px, calc(var(--v) - 13px), calc(100% - 13px)); width: 5px; border-radius: 9px; background: #fff; box-shadow: 0 0 0 1px rgba(var(--shade), .25); }
.bright .slide { position: absolute; inset: 0; } .bright input { height: 100%; opacity: 0; } .bright:focus-within { outline: 2px solid var(--accent-ink); outline-offset: 2px; }
.tones { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 12px; margin-top: 14px; } .tones button { min-height: calc(104px * var(--s)); border-radius: var(--radius-t); background: var(--tile); box-shadow: inset 0 0 0 1px var(--line); display: grid; place-items: center; align-content: center; gap: 9px; font-weight: 600; } .tones button:active { transform: scale(.98); } .tones i { width: 2.9em; height: 2.9em; border-radius: 50%; box-shadow: inset 0 0 0 1.5px rgba(var(--shade), .16); }
.tones [data-tone='warm'] i { background: #ffc67f; } .tones [data-tone='neutral'] i { background: #ffe6cb; } .tones [data-tone='red'] i { background: #e0301e; } .tones [aria-pressed='true'] { background: var(--raised); box-shadow: inset 0 0 0 2px var(--bronze); }
dialog[open] { animation: rise .28s cubic-bezier(.25, 1.1, .4, 1); } @keyframes rise { from { transform: translateY(24px); opacity: 0; } }
@media (max-width: 767px) { dialog, dialog.zone, dialog.menu, dialog.gallery { width: 100vw; max-width: 100vw; margin: auto 0 0; border-radius: var(--radius) var(--radius) 0 0; } .sheet { padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px)) !important; } dialog.find { margin: 0 0 auto; border-radius: 0 0 var(--radius) var(--radius); } dialog.find .sheet { padding-top: calc(14px + env(safe-area-inset-top, 0px)); } .shead .legend { order: 3; flex-basis: 100%; } .shead { flex-wrap: wrap; } }
.sheet { padding: 20px 22px; } .sheet h2 { font-size: 1.4em; } .shead > h2 { flex: 1; } .shead .legend { margin: 0; } .sheet > .tiles { margin-top: 12px; }
.pages { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 8.2em), 1fr)); gap: 10px; } .pages button { min-height: calc(84px * var(--s)); padding: 11px 12px; border-radius: var(--radius-t); background: var(--tile); box-shadow: inset 0 0 0 1px var(--line); display: grid; align-content: space-between; gap: 8px; font-weight: 600; } .pages button[aria-current='page'] { background: var(--raised); box-shadow: inset 0 0 0 1.5px var(--accent); } .pages [aria-current='page'] .mark { background: var(--bronze); color: var(--on-bronze); }
.cmds { margin-top: 14px; display: grid; } .cmds button { display: flex; align-items: center; gap: 13px; min-height: calc(48px * var(--s)); font-weight: 500; } .cmds button + button { border-top: 1px solid var(--line); } .cmds .ico { color: var(--ink-2); }
.btns { display: grid; gap: 10px; margin-top: 18px; } .btns .pill { min-height: calc(50px * var(--s)); font-size: 1.05em; } .btns.stay { position: sticky; bottom: 0; margin: 14px -22px -20px; padding: 10px 22px 18px; background: var(--card-solid); }
.field { display: flex; align-items: center; gap: 10px; background: var(--track); border-radius: 999px; padding: 0 10px 0 16px; } .field input { flex: 1; min-width: 0; height: calc(52px * var(--s)); border: 0; background: none; font-size: max(16px, 1.05em); outline: none; } .field:focus-within { outline: 2px solid var(--accent-ink); outline-offset: 2px; } .found { margin-top: 10px; }
.opt { display: flex; align-items: center; justify-content: space-between; gap: 14px; min-height: 64px; } .opt + .opt { border-top: 1px solid var(--line); } .opt.wrap { flex-wrap: wrap; padding: 8px 0; } .opt .seg { flex: 1 1 17em; }
dialog.choose .quiet { margin-bottom: 8px; } .sw { flex: none; margin-left: auto; width: 3.2em; height: 1.9em; border-radius: 999px; background: var(--track); box-shadow: inset 0 0 0 1.5px var(--ink-3); position: relative; } .sw::after { content: ''; position: absolute; top: .3em; left: .32em; width: 1.3em; height: 1.3em; border-radius: 50%; background: var(--ink-3); transition: transform .18s; } .row > .toggle { flex: none; min-width: 60px; min-height: 44px; display: grid; align-items: center; } .row > .toggle:disabled { opacity: .45; } .row > .round:disabled { opacity: .25; } .toggle[aria-checked='true'] .sw { background: var(--bronze); box-shadow: none; } .toggle[aria-checked='true'] .sw::after { background: var(--on-bronze); transform: translateX(1.26em); } .toggle[aria-checked='false'] .txt b { color: var(--ink-2); }
.pick > .ico { margin-left: auto; width: 1.7em; height: 1.7em; color: var(--ink-3); } .pick[aria-checked='true'] > .ico { fill: var(--bronze); color: var(--bronze); } .pick[aria-checked='true'] .mark { background: var(--bronze); color: var(--on-bronze); } .sheet > .link { margin-top: 8px; }
.note { position: fixed; z-index: 20; left: 50%; bottom: calc(26px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); width: max-content; max-width: calc(100vw - 32px); padding: 13px 20px; border-radius: 22px; background: var(--cta); color: var(--on-cta); font-weight: 500; animation: rise2 .25s ease-out; } @keyframes rise2 { from { opacity: 0; transform: translate(-50%, 10px); } }
.board.turn .paper { animation: settle .3s cubic-bezier(.2, .8, .3, 1) backwards; } @keyframes settle { from { transform: translateY(8px); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
```

## Appendix B: placing and shading (`grid.js`)

```js
// The free canvas: placement rules only, without DOM or Lit (tests/ui/paper-grid.test.mjs).
// A widget is {id, x, y, w, h}. In dashboard.json it is written short: ["scenes", 0, 0, 8, 12].
// `r` on a saved widget is the size it had when its page was first arranged: there its content is drawn at 100%.

/** WIDE always fills the screen. The other two scroll: rows are 13 pixels apart, and widgets close up towards the top. */
export const WIDE = { cols: 24, rows: 48 }, TALL = { cols: 24, rows: Infinity }, PHONE = { cols: 12, rows: Infinity };
export const STEP = 13;

// ---------- sizes on a wide page: [width, height, smallest width, smallest height] ----------
const SIZE = {
  date: [8, 12, 6, 8], month: [8, 20, 5, 15], prayers: [8, 24, 6, 8], favorites: [8, 24, 6, 9], scenes: [8, 12, 6, 5], lights: [8, 28, 6, 14], lightsum: [8, 8, 6, 6], level: [8, 30, 6, 9], doors: [8, 14, 6, 5], media: [8, 22, 6, 11],
  shopping: [8, 20, 6, 11], appliances: [8, 26, 6, 13], appliance: [8, 18, 6, 11], weather: [8, 22, 6, 11], family: [8, 14, 6, 8], tonight: [8, 14, 6, 8], comfort: [8, 28, 7, 17], climate24: [16, 24, 7, 15], garage: [8, 18, 6, 11],
  quiet: [8, 29, 6, 8], activity: [8, 28, 6, 11], energy_day: [16, 26, 10, 18], energy_week: [16, 22, 10, 16], energy_now: [8, 28, 6, 14], litter: [8, 24, 6, 11], nursery: [8, 26, 6, 13], system: [8, 26, 6, 11],
  line: [8, 2, 2, 2], cam: [8, 18, 4, 9], room: [8, 20, 6, 11], floor: [8, 12, 6, 9], item: [4, 8, 3, 5],
};
/** A phone has 12 columns: a widget starts across the whole page and may shrink to half of it, a chart to two thirds, a single button to a quarter. */
export function sizeOf(id, grid = WIDE) {
  const kind = id.split(':')[0], [w, h, minW, minH] = SIZE[kind] || [8, 16, 6, 8];
  if (grid !== PHONE) return { w, h, minW, minH };
  if (kind === 'line') return { w: 12, h, minW: 3, minH };
  if (kind === 'date') return { w: 12, h, minW: 6, minH: 10 };        // at half the width its lines need this
  return kind === 'item' ? { w: 6, h: 8, minW: 3, minH } : { w: 12, h, minW: /^(comfort|climate24|energy_)/.test(kind) ? 8 : 6, minH };
}

/** A separator: only its width can change. A page may have several, `line:1`, `line:2` and so on. */
export const isLine = (id) => /^line:\d+$/.test(id);
export const nextLine = (list) => { let n = 1; while (list.some((b) => b.id === `line:${n}`)) n++; return `line:${n}`; };

/** These draw several cards at once. On a canvas each floor and each camera stands alone. */
export const GROUPS = ['climate', 'zones', 'cameras'];
export const floorId = (t) => `floor:${t.entity.slice(t.entity.indexOf('.') + 1)}`;
export const splitGroups = (cols, c) => cols.map((col) => col.flatMap((id) => (id === 'climate' || id === 'zones' ? c.climate.map(floorId) : id === 'cameras' ? c.cameras.map((x) => `cam:${x.id}`) : id)));

// ---------- placing ----------
const within = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const beside = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w;
const reading = (a, b) => a.y - b.y || a.x - b.x;
export const overlaps = (a, b) => beside(a, b) && a.y < b.y + b.h && b.y < a.y + a.h;
/** The same widget, no smaller than it may be and inside the page. */
export function clampBox(b, grid = WIDE) {
  const s = sizeOf(b.id, grid), w = within(Math.round(b.w), s.minW, grid.cols), h = isLine(b.id) ? s.h : within(Math.round(b.h), s.minH, grid.rows);
  return { id: b.id, x: within(Math.round(b.x), 0, grid.cols - w), y: within(Math.round(b.y), 0, grid.rows - h), w, h, ...(Array.isArray(b.r) && b.r.length === 2 && b.r.every((n) => n > 0) ? { r: b.r } : {}) };
}
/** A scrolling page has no holes: in this order, every widget goes up until it meets one. */
export function settle(order) {
  const out = [];
  for (const b of order) out.push({ ...b, y: Math.max(0, ...out.filter((o) => beside(o, b)).map((o) => o.y + o.h)) });
  return out;
}
/** A saved page as it may be drawn: only known widgets, each once, inside the page and never on top of another. */
export function readCanvas(list, may, grid = WIDE) {
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    const b = Array.isArray(raw) ? { id: raw[0], x: raw[1], y: raw[2], w: raw[3], h: raw[4] } : raw;
    if (typeof b?.id !== 'string' || ![b.x, b.y, b.w, b.h].every(Number.isFinite) || !may(b.id) || out.some((o) => o.id === b.id)) continue;
    const box = clampBox(b, grid);
    if (grid.rows === Infinity || !out.some((o) => overlaps(o, box))) out.push(box);
  }
  return grid.rows === Infinity ? settle(out.sort(reading)) : out;
}
/** Up to 1.7 the warnings had a widget of their own. State of the House took it over, and its place on saved pages. */
export function renamed(list, grid = WIDE) {
  if (!Array.isArray(list)) return list;
  const id = (b) => (Array.isArray(b) ? b[0] : b?.id), has = list.some((b) => id(b) === 'quiet');
  return list.filter((b) => !has || id(b) !== 'attention').map((b) => {
    if (id(b) !== 'attention') return b;
    const [, x, y, w, h] = Array.isArray(b) ? b : [0, b.x, b.y, b.w, b.h];
    return { id: 'quiet', x, y, w, h: grid.rows === Infinity ? Math.max(h, sizeOf('quiet', grid).h) : h };
  });
}
/** Up to 1.6 a page had 12 columns and 24 rows. The same places on today's grid, which is twice as fine. */
export const doubled = (list) => (Array.isArray(list) ? list.map((b) => (Array.isArray(b) ? [b[0], ...b.slice(1).map((n) => n * 2)] : { ...b, x: b.x * 2, y: b.y * 2, w: b.w * 2, h: b.h * 2 })) : list);
/** The page after a widget was moved or resized, or null when there is no room. */
export function place(list, id, to, resize = false, grid = WIDE) {
  const from = list.find((b) => b.id === id), box = clampBox({ ...from, ...to, id }, grid), rest = list.filter((b) => b.id !== id), hit = rest.filter((b) => overlaps(b, box));
  if (grid.rows === Infinity) return flow(list, from, box, rest, hit, resize, grid);
  const put = (moved) => list.map((b) => (b.id === id ? box : b.id === moved?.id ? moved : b));
  if (!hit.length) return put();
  if (resize || hit.length > 1) return null;
  const other = clampBox({ ...hit[0], x: from.x, y: from.y }, grid);           // dropped on one other widget, the two change places
  return overlaps(other, box) || rest.some((b) => b.id !== other.id && overlaps(b, other)) ? null : put(other);
}
/** On a scrolling page there is always room: the others make way. A widget goes past another at its middle. */
function flow(list, from, box, rest, hit, resize, grid) {
  let order;
  if (resize) order = [...rest, box].sort(reading);
  else {
    const other = hit.length === 1 && Math.abs(box.y - from.y) < from.h / 2 ? clampBox({ ...hit[0], x: from.x }, grid) : null;
    if (other && !beside(other, box)) order = [...rest.filter((b) => b.id !== other.id), other, { ...box, y: from.y }].sort(reading);   // side by side: change places
    else { const edge = box.y > from.y ? box.y + box.h : box.y, ahead = (b) => b.y + b.h / 2 < edge; rest.sort(reading); order = [...rest.filter(ahead), box, ...rest.filter((b) => !ahead(b))]; }
  }
  const done = new Map(settle(order).map((b) => [b.id, b]));
  return list.map((b) => done.get(b.id));
}
/** Adds a widget where it fits first, reading the page column by column. It gets smaller before it is refused (null). */
export function add(list, id, grid = WIDE) {
  const s = sizeOf(id, grid);
  if (grid.rows === Infinity) {
    const end = Math.max(0, ...list.map((b) => b.y + b.h));
    for (let y = 0; y <= end; y++) for (let x = 0; x <= grid.cols - s.w; x += s.w) { const box = { id, x, y, w: s.w, h: s.h }; if (!list.some((b) => overlaps(b, box))) return settle([...list, box].sort(reading)); }
  }
  for (const [w, h] of [[s.w, s.h], [s.w, Math.ceil((s.h + s.minH) / 2)], [s.w, s.minH], [s.minW, s.minH]]) {
    const late = (x) => (x % w ? 2 : 0) + (x % 8 ? 1 : 0), xs = [...Array(grid.cols - w + 1).keys()].sort((a, b) => late(a) - late(b) || a - b);   // where columns line up first
    for (const x of xs) for (let y = 0; y <= grid.rows - h; y++) { const box = { id, x, y, w, h }; if (!list.some((b) => overlaps(b, box))) return [...list, box]; }
  }
  return null;
}
/** Columns as they stand on the screen, turned into widgets in the same places. `cols`: per column [{id, height}] in pixels. */
export function fromColumns(cols, height, gap) {
  const { cols: COLS, rows: ROWS } = WIDE, unit = (height + gap) / ROWS, n = Math.max(1, cols.length), out = [];
  cols.forEach((col, i) => {
    const x = Math.round((i * COLS) / n), w = Math.round(((i + 1) * COLS) / n) - x, want = col.map((c) => (c.height + gap) / unit), min = col.map((c) => sizeOf(c.id).minH), rows = want.map((v, k) => Math.max(min[k], Math.ceil(v - .02)));
    for (let over = rows.reduce((a, b) => a + b, 0) - ROWS; over > 0; over--) {
      const k = rows.reduce((best, r, j) => (r > min[j] && (best < 0 || r - want[j] > rows[best] - want[best]) ? j : best), -1);
      if (k < 0) break;
      rows[k]--;
    }
    let y = 0;
    col.forEach((c, k) => { if (y + rows[k] <= ROWS) out.push({ id: c.id, x, y, w, h: rows[k], r: [w, rows[k]] }); y += rows[k]; });
  });
  return out;
}
/** The same for a page that scrolls. `cards`: [{id, l, t, w, h}] in pixels from the page's corner. */
export function fromCards(cards, width, gap, grid) {
  const unit = (width + gap) / grid.cols;
  return settle(cards.map((c) => { const b = clampBox({ id: c.id, x: c.l / unit, y: c.t / STEP, w: (c.w + gap) / unit, h: Math.ceil((c.h + gap) / STEP - .02) }, grid); return { ...b, r: [b.w, b.h] }; }).sort(reading));
}

// ---------- content that grows with its widget ----------
/** How much larger than at its reference size a widget is: 1 there. Both sides count, the one that changed less counts more, so nothing outgrows its box. */
export function growth(w, h, [w0, h0]) { const a = w / w0, b = h / h0; return Math.min(a, b) ** .7 * Math.max(a, b) ** .3; }

// ---------- shades ----------
/** Light, medium or dark (0, 1, 2) for every widget, so that neighbours differ. The place decides, not the widget: read column by column, each takes the first shade its neighbours leave.
    `boxes`: [{id, l, t, r, b}] in pixels, `near`: the widest gap that still makes two widgets neighbours. Where three shades cannot do it, the shortest shared edge keeps one shade. */
export function shades(boxes, near) {
  const list = [...boxes].sort((a, b) => a.l - b.l || a.t - b.t), n = list.length, pick = [];
  const edge = (a, b) => { const x = Math.min(a.r, b.r) - Math.max(a.l, b.l), y = Math.min(a.b, b.b) - Math.max(a.t, b.t); return x > 4 && y >= -near ? x : y > 4 && x >= -near ? y : 0; };
  const shared = list.map((a, i) => list.slice(0, i).map((b) => edge(a, b)));
  let best = [], cost = Infinity, steps = 0;
  const go = (i, sum) => {
    if (sum >= cost || steps++ > 60000) return;                    // the limit keeps an odd page quick; a first answer is there after n steps
    if (i === n) { best = pick.slice(0, n); cost = sum; return; }
    for (let s = 0; s < 3 && cost > 0; s++) { pick[i] = s; go(i + 1, shared[i].reduce((c, e, j) => (pick[j] === s ? c + e : c), sum)); }
  };
  go(0, 0);
  return Object.fromEntries(list.map((b, i) => [b.id, best[i]]));
}

/** On a scrolling page the shades go in turn from the top, as long as no two neighbours match. */
export function shadesDown(boxes, near) {
  const list = [...boxes].sort((a, b) => a.t - b.t || a.l - b.l), pick = inTurn(list.map((b) => b.id));
  const touch = (a, b) => { const x = Math.min(a.r, b.r) - Math.max(a.l, b.l), y = Math.min(a.b, b.b) - Math.max(a.t, b.t); return (x > 4 && y >= -near) || (y > 4 && x >= -near); };
  return list.some((a, i) => list.slice(i + 1).some((b) => pick[a.id] === pick[b.id] && touch(a, b))) ? shades(boxes, near) : pick;
}
/** One column, as on a phone: light, medium, dark in turn, so all three show. It also holds where two buttons share a row. */
export const inTurn = (ids) => Object.fromEntries(ids.map((id, i) => [id, i % 3]));

// ---------- other screens ----------
/** The standard was drawn on 1138 x 711. Another screen shows the same page larger or a little smaller, in steps of 5%. The tenth of a step keeps a rounded pixel from changing the size. */
export const STANDARD = [1138, 711], LOWEST = 600;
export const screenScale = (width, height) => Math.max(SMALLEST, Math.min(1.6, Math.floor(Math.min(width / STANDARD[0], height / STANDARD[1]) * 20 + .1) / 20));

// ---------- text that fits ----------
/** Nothing is drawn smaller than this. Below it a widget turns compact, or offers the rest with Show All. */
export const SMALLEST = .85, LARGEST = 3;
/** Text sizes to try in a box, largest first. `most` grows and shrinks with the widget. */
export function scales(size, most) {
  const out = [];
  for (let k = size * Math.min(LARGEST, most); k > SMALLEST + .001; k -= .05) out.push(Math.round(k * 100) / 100);
  return [...out, SMALLEST];
}
```

## Appendix C: drawing, dragging and fitting (`board.js`)

```js
// Free pages: widgets on a canvas, moving and resizing them, and content that follows the size of its box.
import { html, nothing, repeat } from './lit-3.3.3.js';
import * as G from './grid.js?v=1.8.2';
import { icon } from './icons.js?v=1.8.2';

const GROW = { item: 1.35 }, GROW_CARD = 1.1, NEAR = 40;        // widgets up to 40 pixels apart are neighbours
const HOLD_MS = 220, SLOP = 8, EDGE = 90;                       // a finger rests this long before it lifts a widget: a quick swipe scrolls
const kind = (id) => id.split(':')[0];
const area = (b) => `grid-area:${b.y + 1}/${b.x + 1}/span ${b.h}/span ${b.w}`;
const WAYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export function canvas(p, boxes, turn) {
  const { lift, grid } = p, edit = p.editing, moving = edit && lift?.mode === 'move';
  const rows = grid.rows === Infinity ? Math.max(1, ...boxes.map((b) => b.y + b.h)) : grid.rows;
  return html`<main class="board canvas ${turn ? 'turn' : ''} ${edit ? 'edits' : ''}" style="--cols:${grid.cols};--rows:${rows}">
    ${edit && lift ? html`<div class="ghost ${lift.ok ? '' : 'bad'}" style=${area(lift.cell)}></div>` : nothing}
    ${repeat(boxes, (b) => b.id, (b) => {
      const on = edit && lift?.id === b.id, title = p.nameOf(b.id);
      return html`<div class="slot ${on ? 'lift' : ''} ${G.isLine(b.id) ? 'thin' : ''}" data-slot=${b.id} style="${area(b)}${on && moving ? `;transform:translate(${lift.dx}px,${lift.dy}px)` : ''}">${p.widget(b.id, b)}
        ${edit ? html`<button class="cover" data-move=${b.id} aria-label="${title}. Drag to move. Arrow keys move it, with Shift they resize it" @pointerdown=${(e) => grab(p, e, b, 'move')} @keydown=${(e) => keys(p, e, b)} @contextmenu=${(e) => e.preventDefault()}></button>
          <button class="corner off" data-remove=${b.id} aria-label="Remove ${title}" @click=${() => p.saveCanvas(p.boxes.filter((x) => x.id !== b.id))}>${icon('close')}</button>
          <button class="corner size" data-resize=${b.id} aria-label="Resize ${title}" @pointerdown=${(e) => grab(p, e, b, 'size')} @keydown=${(e) => keys(p, e, b)}>${icon('corner')}</button>` : nothing}</div>`;
    })}
    ${boxes.length ? nothing : html`<div class="start"><span class="mark">${icon('star')}</span><h2>A Blank Page</h2><p class="quiet">Add the widgets, lamps and scenes you use most, and put them where you like.</p><button class="pill strong" data-start @click=${() => { p.arrange(true); p.open({ kind: 'gallery' }); }}>${icon('plus')}Add a Widget</button></div>`}
  </main>`;
}
/** What is drawn while a widget is held. Resizing shows the real size at once. On a page that scrolls the others make way at once too. */
export function shown(p) {
  const { lift, boxes } = p;
  if (!boxes || !lift?.next || (lift.mode === 'move' && p.fixed)) return boxes;
  return lift.mode === 'move' ? lift.next.map((b) => (b.id === lift.id ? boxes.find((x) => x.id === b.id) : b)) : lift.next;
}

/** The widget follows the finger, a frame shows where it will land. Nothing is saved before it is let go. */
function grab(p, e, b, mode) {
  if (e.button || p.lift) return;
  const slow = e.pointerType === 'touch' && mode === 'move' && !p.fixed, { grid } = p, x0 = e.clientX, y0 = e.clientY, id = e.pointerId, list = p.boxes, target = e.currentTarget;
  const board = p.renderRoot.querySelector('.board'), r = board.getBoundingClientRect(), gap = parseFloat(getComputedStyle(board).columnGap) || 0, s0 = window.scrollY;
  const ux = (r.width + gap) / grid.cols, uy = p.fixed ? (r.height + gap) / grid.rows : G.STEP;
  let good = null, last = '', x = x0, y = y0, frame = 0, timer = 0;
  const step = () => {
    const dx = x - x0, dy = y - y0 + window.scrollY - s0, cx = Math.round(dx / ux), cy = Math.round(dy / uy);
    const cell = G.clampBox(mode === 'move' ? { ...b, x: b.x + cx, y: b.y + cy } : { ...b, w: Math.min(grid.cols - b.x, b.w + cx), h: Math.min(grid.rows - b.y, b.h + cy) }, grid), key = JSON.stringify(cell);
    if (key !== last) { last = key; const next = G.place(list, b.id, cell, mode === 'size', grid); p.lift = { ...p.lift, ok: !!next, cell: next?.find((o) => o.id === b.id) || cell }; if (next) good = next; }
    p.lift = { ...p.lift, dx, dy, next: good };
    p.requestUpdate();
  };
  /** Near the top or the bottom the page scrolls by itself. */
  const roll = () => {
    const top = p.renderRoot.querySelector('.top').getBoundingClientRect().bottom, by = y < top + EDGE / 2 ? -9 : y > window.innerHeight - EDGE - 40 ? 9 : 0, was = window.scrollY;
    if (by) { window.scrollBy(0, by); if (window.scrollY !== was) step(); }
    frame = requestAnimationFrame(roll);
  };
  const start = () => { p.lift = { id: b.id, mode, dx: 0, dy: 0, cell: b, ok: true, next: null }; p.fire('haptic', 'selection'); target.focus({ preventScroll: true }); if (!p.fixed) roll(); p.requestUpdate(); };
  const move = (ev) => {
    if (ev.pointerId !== id) return;
    x = ev.clientX; y = ev.clientY;
    if (p.lift) return step();
    if (Math.hypot(x - x0, y - y0) > SLOP) end({ pointerId: id, type: 'pointercancel' });   // it was a swipe
  };
  const end = (ev) => {
    if (ev.pointerId !== id) return;
    clearTimeout(timer); cancelAnimationFrame(frame);
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
    const held = p.lift;
    p.lift = null;
    if (held && last && ev.type === 'pointerup' && p.editing) {
      if (mode === 'move' && !held.ok) p.say('There is no room there.');
      else { if (!held.ok) p.say('There is no more room there.'); if (good && JSON.stringify(good) !== JSON.stringify(list)) p.saveCanvas(good); }
    }
    p.requestUpdate();
  };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  if (slow) timer = setTimeout(start, HOLD_MS); else { e.preventDefault(); start(); }
}
function keys(p, e, b) {
  const way = WAYS[e.key], { grid } = p;
  if (!way) return;
  e.preventDefault();
  const size = e.shiftKey, far = !size && way[1] && grid.rows === Infinity ? 400 : 1;      // up and down a scrolling page: past the next widget
  let next = null;
  for (let n = 1; n <= far; n++) {
    const to = size ? { ...b, w: b.w + way[0], h: b.h + way[1] } : { ...b, x: b.x + way[0] * n, y: b.y + way[1] * n };
    if (size && (b.x + to.w > grid.cols || b.y + to.h > grid.rows)) return;
    next = G.place(p.boxes, b.id, to, size || grid.rows !== Infinity, grid);
    if (next && JSON.stringify(next) !== JSON.stringify(p.boxes)) break;
  }
  if (next) p.saveCanvas(next); else p.say('There is no room there.');
}

/** What stands on the page now, as widgets in the same places: the start of arranging a page that still has columns. */
export function snapshot(p) {
  const board = p.renderRoot.querySelector('.board');
  if (!board) return [];
  const gap = parseFloat(getComputedStyle(board).columnGap) || 0;
  if (p.fixed) return G.fromColumns([...board.querySelectorAll('.col')].map((col) => [...col.querySelectorAll('[data-module]')].map((a) => ({ id: a.dataset.module, height: a.getBoundingClientRect().height }))), board.clientHeight, gap);
  const at = board.getBoundingClientRect();
  return G.fromCards([...board.querySelectorAll('[data-module]')].map((a) => { const r = a.getBoundingClientRect(); return { id: a.dataset.module, l: r.left - at.left, t: r.top - at.top, w: r.width, h: r.height }; }), at.width, gap, p.grid);
}

/** Gives every card its shade, on a free page and on a page of columns. While one is dragged they all keep theirs. A camera is a picture and has none. */
export function shade(p) {
  const board = p.renderRoot.querySelector('.board');
  if (!board || p.lift) return;
  const at = board.getBoundingClientRect(), all = [...board.querySelectorAll('article[data-module]:not(.photo, .line)')], one = p.shell === 'phone' && !p.boxes;
  const boxes = all.map((el) => { const r = el.getBoundingClientRect(); return { id: el.dataset.module, l: p1(r.left - at.left), t: p1(r.top - at.top), r: p1(r.right - at.left), b: p1(r.bottom - at.top) }; }), key = JSON.stringify(one ? all.map((el) => el.dataset.module) : boxes);
  if (p._shadeKey !== key) { p._shadeKey = key; p._shades = one ? G.inTurn(all.map((el) => el.dataset.module)) : p.shell === 'phone' ? G.shadesDown(boxes, NEAR) : G.shades(boxes, NEAR); }
  for (const el of all) { const s = String(p._shades[el.dataset.module]); if (el.dataset.shade !== s) el.dataset.shade = s; }
}

/** Finds the largest content that fits. On a canvas every widget has its own size; a page of columns shares one, so it reads as one page. */
export class Fit {
  constructor(p) { this.p = p; this.seen = new Map(); this.small = new Set(); this.over = new Set(); }
  /** `space`: gaps, padding and slider tracks, compared with the widget at its reference size. */
  apply(el, k, space) {
    const { scale: size } = this.p;
    el.style.setProperty('--k', k / size);
    el.style.setProperty('--s', k);
    el.style.setProperty('--tap', `${Math.round(44 * Math.max(1, k))}px`);   // smaller text keeps full-size buttons
    if (space) el.style.setProperty('--z', (space * size) / this.p.size);
  }
  run() {
    const { p } = this, board = p.renderRoot?.querySelector('.board');
    if (!board || (!p.boxes && !p.fixed)) return;
    if (p.boxes ? this.canvas(board) : this.columns(board)) p.requestUpdate();
  }
  /** Normal text first, then the same card set closer together, then smaller text, then rows with less air (`snug`), so nothing is hidden for want of a few pixels. */
  find(el, most, fits, set = (k) => this.apply(el, k)) {
    const { scale: size } = this.p, sizes = G.scales(size, most), full = Math.min(.95, most * .95);
    const pass = (dense, list, snug = false) => { el.classList.toggle('dense', dense); el.classList.toggle('snug', snug); const k = largest(list, (x) => { set(x); return fits(); }); if (k) { set(k); return k; } return 0; };
    const small = sizes.filter((k) => k <= size);
    return pass(false, sizes.filter((k) => k >= size * full)) || pass(true, small) || pass(true, small, true);
  }
  /** A widget: how large its content may get follows its box, compared with the size where it is right at `base`. */
  widget(el, box, fits) {
    const { p } = this, { ref, base } = p.reference(box), g = G.growth(box.w, box.h, ref), size = p.scale, most = base * g;
    const set = (k) => this.apply(el, k, k / size > base ? k / size / base : Math.max(.7, Math.min(1, g)));
    el.classList.remove('split');
    let k = this.find(el, most, fits, set);
    if (kind(box.id) === 'item') {                                  // a wide, low button may read larger with its words beside the icon
      const loose = el.classList.contains('dense') ? 0 : k, side = (el.classList.add('dense'), largest(G.scales(size, most), (x) => { set(x); return fits(); }));
      if (side && side > loose * 1.1) { k = side; set(k); } else if (loose) { el.classList.remove('dense'); set(loose); }
    }
    if (k) return true;
    el.classList.add('split');                                      // only now may a long word break
    return !!this.find(el, G.SMALLEST / size, fits, set);
  }
  mark(set, id, on) { if (set.has(id) === on) return false; if (on) set.add(id); else set.delete(id); return true; }
  canvas(board) {
    let changed = false;
    const { p } = this;
    for (const slot of board.querySelectorAll('.slot')) {
      const id = slot.dataset.slot, place = p.shown?.find((b) => b.id === id), el = slot.firstElementChild;
      if (!place || G.isLine(id)) continue;
      const box = `${p1(slot.clientWidth)}x${p1(slot.clientHeight)}|${p.scale}|${place.w}x${place.h}|${p1(p.renderRoot.host.clientWidth)}|${kind(id) === 'favorites' ? p.favorites().length : ''}`, was = this.seen.get(id), fits = () => holds(el);
      if (was?.box !== box) {                                      // a new size: start again from the full card
        this.seen.set(id, { box });
        if (this.mark(this.small, id, false) | this.mark(this.over, id, false)) { changed = true; continue; }
      }
      const now = this.seen.get(id), count = el.getElementsByTagName('*').length;
      if (now.el === el && now.count === count && (now.over || fits())) continue;
      const ok = this.widget(el, place, fits);
      if (!ok && !this.small.has(id) && p.hasSmall(id)) { this.small.add(id); changed = true; continue; }
      Object.assign(now, { el, count, over: !ok });
      changed = this.mark(this.over, id, !ok && kind(id) !== 'item') || changed;   // a single button has nothing more to show
    }
    return changed;
  }
  columns(board) {
    const cards = [...board.querySelectorAll('.col > article')], room = board.getBoundingClientRect(), key = [board, Math.round(room.width), Math.round(room.height), this.p.scale, cards.map((c) => c.dataset.module + c.getElementsByTagName('*').length)].join('|');
    const fits = () => cards.every((c) => c.getBoundingClientRect().bottom <= room.bottom + 1);
    if (this.board === board && this.key === key && (this.tight || fits())) return false;
    this.board = board; this.key = key; this.tight = false;
    board.classList.remove('tight');
    this.tight = !this.find(board, 1, fits);
    board.classList.toggle('tight', this.tight);
    return cards.map((c) => this.mark(this.over, c.dataset.module, this.tight && c.scrollHeight > c.clientHeight + 2)).some(Boolean);
  }
  reset() { this.seen.clear(); this.small.clear(); this.over.clear(); this.key = null; }
}
/** The reference of a widget: its size and text there. Kept with the widget, else its place on the standard page, else its usual size. */
export function reference(b, page, grid, fixed) {
  const usual = G.sizeOf(b.id, grid), item = kind(b.id) === 'item', std = fixed && !item && page?.canvas?.find((x) => x[0] === b.id);
  if (b.r) return { ref: b.r, base: 1 };
  return { ref: std ? std.slice(3) : fixed && item ? [4, 12] : [usual.w, usual.h], base: fixed ? GROW[kind(b.id)] || GROW_CARD : 1 };
}
const p1 = Math.round;
/** The first size of a falling list that fits. A long list is halved until it is found, so a drag stays smooth. */
function largest(list, fits) {
  if (list.length <= 8) return list.find(fits);
  let lo = 0, hi = list.length - 1;
  if (!fits(list[hi])) return undefined;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (fits(list[mid])) hi = mid; else lo = mid + 1; }
  return list[lo];
}
/** Everything in the card ends above its bottom padding and inside its sides, and no word is wider than its place. */
function holds(el) {
  const pad = parseFloat(getComputedStyle(el).paddingBottom) || 0, end = el.getBoundingClientRect().bottom - (el.classList.contains('snug') ? Math.min(pad, 4) : pad) + .5;
  return el.scrollWidth <= el.clientWidth + 1 && [...el.children].every((c) => c.classList.contains('rest') || c.getBoundingClientRect().bottom <= end)
    && (el.classList.contains('split') || [...el.querySelectorAll('.txt, .txt b, h2, .taps button')].every((e) => e.scrollWidth <= e.clientWidth + 1));
}
```

## Appendix D: icons (`icons.js`)

```js
// One hand-drawn set of 24 px line icons, so the pages keep a pen-on-paper look and need no icon font.
import { svg, html } from './lit-3.3.3.js';

const P = {
  page: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5', bulb: 'M9.5 18h5M10.5 21h3M12 3a6 6 0 0 1 3.6 10.8c-.7.6-1.1 1.2-1.1 2.2h-5c0-1-.4-1.6-1.1-2.2A6 6 0 0 1 12 3z',
  thermo: 'M10 4.5a2 2 0 0 1 4 0V14a4 4 0 1 1-4 0zM12 9v8', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 15v2', unlock: 'M6 11h12v9H6zM8.5 11V7a3.5 3.5 0 0 1 6.8-1.2M12 15v2',
  home: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6', garage: 'M4 20V9l8-5 8 5v11M7 20v-8h10v8M7 15h10M7 17.5h10', garageopen: 'M4 20V9l8-5 8 5v11M7 20v-8h10v8',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20', arrange: 'M4 5h7v7H4zM4 15.5h7V19H4zM14 5h6v4h-6zM14 12h6v7h-6z', look: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 4v16M12 8l5.5-1.8M12 12h8M12 16l5.5 1.8',
  plus: 'M12 5v14M5 12h14', corner: 'M19 9v10H9M19 19l-8-8', minus: 'M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5', close: 'M6 6l12 12M18 6L6 18', basket: 'M4 10h16l-1.8 9H5.8zM8 10l3-6M16 10l-3-6M10 13.5v2.5M14 13.5v2.5',
  up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', left: 'M19 12H5M11 6l-6 6 6 6', right: 'M5 12h14M13 6l6 6-6 6', grip: 'M8 7h8M8 12h8M8 17h8',
  moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  cloud: 'M7 18a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 18z', partly: 'M8.5 19a3.4 3.4 0 0 1-.3-6.8 4.7 4.7 0 0 1 9 1A2.9 2.9 0 0 1 17 19zM6 11.5A4 4 0 0 1 12.6 7M8.8 2.8v1.7M3.2 8.6h1.7M4.8 4.6L6 5.8M12.8 4.6l-1.1 1.2',
  rain: 'M7 14.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.2 3.4 3.4 0 0 1-.2 6.8zM8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3', snow: 'M7 14a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 14zM8 18v.01M12 17.5v.01M16 18v.01M10 21v.01M14 21v.01',
  storm: 'M7 14a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.2A3.4 3.4 0 0 1 17 14M12.5 12l-2.5 4.5h4L11.5 21', fog: 'M5 8h11M8 12h11M5 16h9M17 16h2', wind: 'M4 9h10a2.5 2.5 0 1 0-2.5-2.5M4 13h14a2.5 2.5 0 1 1-2.5 2.5M4 17h7',
  play: 'M8 5.5v13l10.5-6.5z', pause: 'M8.5 6v12M15.5 6v12', speaker: 'M5 9.5h3.5L13 6v12l-4.5-3.5H5zM16 9.5a4 4 0 0 1 0 5M18.3 7a8 8 0 0 1 0 10', tv: 'M4 6h16v11H4zM9 20.5h6',
  person: 'M12 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM5.5 20a6.5 6.5 0 0 1 13 0', leave: 'M13 4H6v16h7M10.5 12H20M16.5 8.5L20 12l-3.5 3.5', bell: 'M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5L19 18.5H5zM10.5 21h3',
  sofa: 'M5 11.5V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3.5M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2', pot: 'M5 10.5h14V17a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 17zM2.5 13H5M19 13h2.5M3.5 10.5h17M9.5 7.5c0-1.2 1-1.2 1-2.5M13.5 7.5c0-1.2 1-1.2 1-2.5',
  bed: 'M3 19V6M3 16.5h18M21 19v-4.5a3 3 0 0 0-3-3H3M6 11.5V10a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 11 10v1.5', gamepad: 'M7.5 8h9a4.5 4.5 0 0 1 4.4 5.4l-.6 3a2 2 0 0 1-3.6.8L15.2 15H8.8l-1.5 2.2a2 2 0 0 1-3.6-.8l-.6-3A4.5 4.5 0 0 1 7.5 8zM8.2 10v3M6.7 11.5h3M15.2 10.5v.01M17.2 12.5v.01',
  suitcase: 'M5 8h14v11.5H5zM9 8V4.5h6V8M9 8v11.5M15 8v11.5', desk: 'M3 11h18M5 11v8.5M19 11v8.5M13 11v4.5h6M8.5 11V6.5M6 6.5L8.5 4l4 2.5z', tree: 'M12 21v-7M12 17l3-2.5M12 3a4 4 0 0 1 3.9 5A3.8 3.8 0 0 1 15.2 15.5H8.8A3.8 3.8 0 0 1 8.1 8 4 4 0 0 1 12 3z',
  sunrise: 'M3 18.5h18M7 18.5a5 5 0 0 1 10 0M12 9V3.5M9.5 6L12 3.5 14.5 6M4.2 12l1.5 1.2M19.8 12l-1.5 1.2', sunset: 'M3 18.5h18M7 18.5a5 5 0 0 1 10 0M12 3.5V9M9.5 6.5L12 9l2.5-2.5M4.2 12l1.5 1.2M19.8 12l-1.5 1.2', stars: 'M18 15.5A7.5 7.5 0 0 1 8.5 6 7.5 7.5 0 1 0 18 15.5zM16.5 3.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8zM20.5 10.5v.01',
  crib: 'M4 5v15M20 5v15M4 9.5h16M4 17h16M8 9.5V17M12 9.5V17M16 9.5V17', star: 'M12 4l2.4 5.1 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.8l5.6-.7z', chev: 'M6 14.5l6-6 6 6',
  grid: 'M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z', power: 'M12 3.5v8M7.2 6.5a7.5 7.5 0 1 0 9.6 0', shield: 'M12 3.5l7 2.5v5.5c0 4.300-2.900 7.400-7 9-4.100-1.600-7-4.700-7-9V6zM8.800 12l2.300 2.300 4.300-4.600', bolt: 'M13 3L5.500 13.500H11L10 21l8-11h-5.500z',
  go: 'M9.5 6l6 6-6 6', bars: 'M4 20V9M9.300 20V4M14.700 20v-8M20 20V7', washer: 'M5 3.500h14v17H5zM12 9a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM8 6h.01M11 6h2', fridge: 'M6.500 3h11v18h-11zM6.500 10h11M9.500 6v1.500M9.500 13v3', dish: 'M5 3.500h14v17H5zM5 8h14M8 5.800h.01M9 12v5M12 12v5M15 12v5',
  oven: 'M4.500 4h15v16h-15zM4.500 9h15M7.500 6.500h.01M10.500 6.500h.01M13.500 6.500h3M7.500 12h9v5h-9z', microwave: 'M3 6h18v12H3zM15.500 6v12M6 9h6.500v6H6zM18 9.500v.01M18 12v.01', paw: 'M12 12c-2.500 0-4.800 2.600-4.800 4.700 0 1.500 1.100 2.300 2.400 2.300 1 0 1.500-.4 2.400-.4s1.400.4 2.400.4c1.300 0 2.400-.8 2.400-2.300C16.800 14.600 14.500 12 12 12zM5.500 10v1.500M9.300 6v2M14.700 6v2M18.500 10v1.500',
  walk: 'M13 4.500v.01M10 21l2-5.500-2.500-2.500 1-5 3 1 1.500 2.500 2.500 1M9.500 13L8 16l-2.500 2M12 15.500l2.500 2L15 21', bar: 'M3.500 5h17v14h-17zM9 5v14M5.800 8.500h.8M5.800 11.500h.8', hand: 'M8 12V6a1.500 1.500 0 0 1 3 0v5M11 11V4.500a1.500 1.500 0 0 1 3 0V11M14 11V6a1.500 1.500 0 0 1 3 0v8a6 6 0 0 1-6 6.500c-2.600 0-4-1.200-5.200-3.300L4 14a1.500 1.500 0 0 1 2.500-1.500L8 14',
  expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7', book: 'M12 6.5C10 5 7 4.8 4 5.2V18c3-.4 6-.2 8 1.3 2-1.5 5-1.7 8-1.3V5.2c-3-.4-6-.2-8 1.3zM12 6.5v12.8', alert: 'M12 4l9 16H3zM12 10v4.5M12 17.3v.01', camera: 'M4 8h3l1.5-2.5h7L17 8h3v11H4zM12 10.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
};
export const icon = (name) => html`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${svg`<path d=${P[name] || P.page} />`}</svg>`;

const SKY = { 'clear-night': 'moon', cloudy: 'cloud', exceptional: 'alert', fog: 'fog', hail: 'snow', lightning: 'storm', 'lightning-rainy': 'storm', partlycloudy: 'partly', pouring: 'rain', rainy: 'rain', snowy: 'snow', 'snowy-rainy': 'snow', sunny: 'sun', windy: 'wind', 'windy-variant': 'wind' };
const WORD = { 'clear-night': 'Clear', partlycloudy: 'Partly Cloudy', 'lightning-rainy': 'Thunderstorm', lightning: 'Lightning', pouring: 'Heavy Rain', rainy: 'Rain', snowy: 'Snow', 'snowy-rainy': 'Sleet', 'windy-variant': 'Windy', exceptional: 'Unusual' };
export const skyIcon = (s) => SKY[s] || 'cloud';
export const skyWord = (s) => WORD[s] || (s ? s[0].toUpperCase() + s.slice(1) : '');
```
