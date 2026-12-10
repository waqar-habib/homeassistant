# Aura Domu vs HomeDeck Pro: feasibility check (2026-12-10, v1.0 draft)

Status: **CLOSED, CANCELLED 2026-12-10 (owner, D119): we continue with HomeDeck as planned.** Read-only analysis. Nothing was installed or changed on the live system.
Sources: `github.com/krystianokris/aura-domu` v0.19.21 (commit `95e5cd0`, cloned to a scratch directory, code read, nothing executed), GitHub API metadata, our installed HomeDeck 0.19.3 bundle, live read-only checks through ha-mcp.

## 1. Verdict

| Question | Answer |
|---|---|
| Does Aura Domu fix the climate gap? | **No.** Its thermostat dial writes one `temperature` only. With a heat/cool range it disables −/+ and shows "target 71–76" read-only. Both our thermostats are in `heat_cool` with `temperature: null` right now (live read), so Aura is as stuck as HomeDeck |
| Can we get the Aura look inside HomeDeck with no YAML? | **Partly, not the white background.** HomeDeck 0.19.3 offers 25 gradient background presets (10 adaptive, 15 fixed) plus a photo option, no custom colour, and 14 pale accent swatches. Measured from the bundle's colour values, no preset is light: the brightest fixed one (amber) runs from 76% to 36% brightness, most are under 30%. The "Minimal" theme was not seen on a screen |
| Is Aura Domu the better production dashboard for us? | **No, not today.** Reasons in section 5 |
| Should we ask for the HomeDeck refund? | **Not on this evidence.** Refund window runs to about 2026-12-22 (14 days from the 12-08 purchase, per `docs/homedeck-plan.md`; confirm the exact terms on homedeck.pro) |

## 2. What each product is

| | HomeDeck Pro 0.19.3 (live) | Aura Domu 0.19.21 |
|---|---|---|
| Kind | HA integration plus its own sidebar panel | One dashboard card (`custom:aura-domu`), one 2.5 MB JS file |
| Cost, licence | US$14.99 once, source-available, licence check to homedeck.pro every 7 days | Free, MIT, no licence server |
| Age, activity | Repo created 2026-11-02, 20 stars, 9 open issues, 8 releases in 4 weeks | Repo created 2026-11-27 (13 days), 130 stars, 28 open issues, **21 releases, 8 of them in the last 24 hours** |
| Maintainers | 1 | 1 plus 1 active co-developer (69 of 157 commits) |
| Look | Apple Home style, glass, dark gradient backgrounds, cream tiles | Soft neumorphic, light, dark or system theme, drawn scenes |
| Install | Marketplace plus integration setup | Marketplace resource, then a dashboard with one card |
| Where settings live | Server side, one global config (we script it: `tools/homedeck_design.py`) | Per HA user and per browser (user data plus localStorage). Global defaults need YAML |
| Source auditability | Minified panel bundle | Unminified, readable; no `eval`; only external hosts are github.com and Google Fonts |

## 3. Climate, the main attraction (verified)

1. Aura's dial: `climateBody()` disables −/+ when there is no single setpoint (`noTarget`), and only prints the range text. All 4 `set_temperature` call sites send `temperature`, none sends `target_temp_low` or `target_temp_high`.
2. Live state 2026-12-10: `climate.downstairs` heat_cool 71 to 76, `climate.upstairs` heat_cool 69 to 75, `temperature: null`, no `hvac_action`, no presets, supported features include range.
3. Aura's Heating tab is boiler and radiator logic (boiler card, circuits, gas, Comfort 22 / Eco 21 °C defaults, optional "Heating plan"). The plan **writes an HA automation** (`POST config/automation/config/...`, admin only). Nest is treated as a boiler-controlling thermostat, so the tab would likely appear. It would compete with our adaptive climate (D102, D106). Must stay off if ever installed.
4. Aura's open issues (checked by keyword search) contain no request for range support; HomeDeck's 15 issues contain none either.
5. Our own `custom:climate-deck` (D115 to D117, owner: "this is great") is the only control we have that edits the range. It is separate from HomeDeck, so a HomeDeck update cannot break it.

## 4. Fit with our house (verified live, Aura not installed)

| # | Finding | Effect |
|---|---|---|
| 1 | 8 room light group helpers have an area (Game Room, Guest Room, Kitchen, Living Room, Master Bedroom, Nursery, Outdoor, Study) | Zero-config would list each group beside its own lamps. Fix is hiding them per user in Aura's Customise, or changing HA registry flags (not done, outside this task) |
| 2 | Front door lock, garage door and both thermostats have no area on the entity registry entry | Aura builds Security and rooms from areas. Whether device-level areas rescue them is unverified (the area lookup tool is not installed) |
| 3 | `lock.804_front_door` has no area, `hidden_by: null` | Currently out of zero-config by lack of area, which is luck, not a guard (D60) |
| 4 | "Turn all off" and room light buttons act on lights; Nursery exclusion is a YAML `exclude_lights` or per-device hide | Same per-user, per-device chore |
| 5 | Three accounts (Waqar, Maham, `820kiosk`) each hold their own Aura settings | About 3 times the setup, and Claude cannot script it without editing `.storage` (rule 3) |
| 6 | Full-screen kiosk look needs the separate `kiosk-mode` community card plus a `kiosk_mode:` YAML key in the dashboard | Conflicts with "no YAML". Kiosk Satellite (our wrapper) may hide the HA header itself: not verified |
| 7 | Heating, Bins, F1, Football, Energy tabs are European features | Tabs without data hide themselves; Heating is the exception (item 3 of section 3) |

## 5. Scorecard (1 to 5, 5 best, my judgement from the evidence above)

| Criterion | HomeDeck Pro | Aura Domu |
|---|---|---|
| Family familiarity (Apple Home feel) | 5 | 2 |
| Climate heat/cool range | 1 | 1 |
| Climate single setpoint, mode buttons | 3 | 4 |
| Look the owner prefers (white, clean type) | 2 | 5 |
| Works with no YAML on our setup | 4 | 2 |
| One central config Claude can apply and test | 4 | 1 |
| Stability and update safety | 3 | 2 |
| Code transparency | 2 | 4 |
| Cost | 3 (paid) | 5 (free) |
| Kiosk readiness | 3 | 3 |

## 6. Options

| Option | Best case | Base case | Worst case | Effort |
|---|---|---|---|---|
| A. Stay on HomeDeck, tune the look in its own settings, file the climate issue | Upstream adds range editing; look closer to Aura | Cosmetic gain only, climate stays on the Climate page | White background never arrives in HomeDeck | 30 min, UI only |
| B. A plus a throwaway Aura pilot on one dashboard | Owner sees it on the real tablet, decides with facts | Confirms section 4 | Marketplace install adds a resource; removable in 2 min | 1 hour, Tier 2 |
| C. Switch fully to Aura Domu | Free, light look, wall tablet scaling | Rebuild per user, 3 accounts, climate still on the Climate page | Daily releases change layout or break per-user settings; heating plan collision; refund window lost | Several sessions, Tier 3 |

**Recommendation: A now. B only if the owner still wants to see Aura on the tablet after looking at the public demo (`krystianokris.github.io/aura-domu/demo/`, no install). Not C.** Decide on the refund by 2026-12-18 so there are 4 spare days.

## 7. Improvements available now, no YAML, none applied

1. File the HomeDeck issue (draft below). No existing issue covers it. Needs the owner's OK to post (outward facing).
2. On the tablet, in HomeDeck's own settings, try the "Minimal" and "Dark" themes and the accent colour swatches, and send a screenshot. Reversible, UI only. Expectation: not white.
3. Keep `/dashboard-climate` (`climate-deck` v2.1.0) as the climate control on every device; add it as a bookmark or home-screen shortcut on the phones and the kiosk (HomeDeck has no way to host it).
4. Hold HomeDeck at 0.19.3 until the changes in 0.19.4 (family kit, people sheet, popup and camera fixes) are read. Open upstream issues #10 and #14 (popups behind content) are worth testing on the kiosk before any update.
5. Optional, Aura-inspired: nothing in Aura's look can be copied into HomeDeck without custom CSS, which is out of scope.

### Draft upstream issue (no personal data)

> **Climate card cannot edit a heat/cool range**
> Version 0.19.3, HA 2026.12, two Matter (Nest) thermostats in °F. In `heat_cool` mode the entity has `temperature: null` and `target_temp_low` / `target_temp_high` set, and supports `TARGET_TEMPERATURE_RANGE`. HomeDeck's climate tile only offers a single setpoint, so the range cannot be changed from HomeDeck (the tile shows no usable target). Request: in heat_cool, show two handles or two steppers (low and high) calling `climate.set_temperature` with `target_temp_low` and `target_temp_high`, with a minimum gap. Expected: range editable like in Apple Home.

## 8. Not verified

1. No screen render of either product (no screenshot tool here). HomeDeck "Minimal" look, and how Aura would look on our data, are unseen.
2. Aura code review is a targeted read (climate, service calls, network, storage, locks), not a line-by-line audit of 8,966 lines.
3. Device-inherited areas for the lock, garage and thermostats.
4. Whether Kiosk Satellite hides the HA header.
5. Aura's 28 open issues were searched by keyword, not read.

## 9. Rollback

Nothing to roll back. This task added documents only.
