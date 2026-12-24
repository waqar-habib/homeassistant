# QA checklist: Habib Home v2 (Liquid Glass)

**State at writing:** built and tested on mock data only. Nothing is deployed. Every step below that touches Home Assistant or a device needs the owner, at the tier shown. HomeDeck is never edited.

## 0. Before deploying (read only)

| # | Check | How | Pass |
|---|---|---|---|
| 0.1 | Catalog matches live HA | from the worktree: `python3 tests/ha/run.py ui_v2` | 6 of 6 |
| 0.2 | Layout review | download the `ui-screens` artifact of the latest `ui-v2` run | no clipped or overlapping content |
| 0.3 | Which users are admins | Settings > People | recorded (unverified so far) |

## 1. Deploy the preview (Tier 2, no restart)

1. Take the bundle from CI: `gh run download <run-id> -n habib-ui -D <empty folder>`.
2. Copy `habib-ui.<hash>.js` to `/config/www/ui-v2/` and commit it through a reviewed merge. `/config/www` already exists, so no restart is needed.
3. Add the Lovelace resource `/local/ui-v2/habib-ui.<hash>.js`, type `module` (`ha_config_set_dashboard_resource`).
4. Create a dashboard with URL path `habib-v2`, title "Habib v2 (preview)", from `ui-v2/config/habib-v2.json` (`ha_config_set_dashboard`). Optionally set `"build": "<hash>"` in the card.
5. Export it to `dashboards/habib-v2/config.json`.

## 2. Tablet user mapping (Q8)

The app picks a layout by comparing the signed-in user with the `user_id` on each persona's person entity.

| # | Step | Expected |
|---|---|---|
| 2.1 | Developer Tools > States > `person.kiosk_tablet` | has a `user_id` (test 0.1 confirmed this on 2026-12-24) |
| 2.2 | Settings > People > "820 Purmela": note the linked user | the user the Kiosk Satellite app signs in with |
| 2.3 | Open `/habib-v2` on the tablet | left rail with Home, Cameras, Media |
| 2.4 | If a narrow Guest view appears instead | the tablet signs in as another user. Link that user to `person.kiosk_tablet`, or point `personas.kiosk.person` at the right person |

## 3. Persona checks (lamps only, owner present)

| # | Who, device | Check |
|---|---|---|
| 3.1 | Waqar, iPhone and MacBook | five tabs; a lamp toggles; garage and lock show a sheet, then **Cancel** |
| 3.2 | Maham, iPhone | opens on Calendar ("No calendar connected"); add and tick a grocery item; one lamp toggles |
| 3.3 | Maham, Nursery (only when nobody is asleep there) | first tap arms, double tap does nothing, second tap acts |
| 3.4 | Guest mode on a phone | no lock, garage, camera or appliance anywhere; hold 2 s to leave |
| 3.5 | iPhone | "Reduce transparency" removes all blur and stays after reopening the app |
| 3.6 | iPhone | a tap gives a haptic tick (unverified) |

## 4. Tablet

| # | Check | Expected |
|---|---|---|
| 4.1 | CSS viewport: Chrome `chrome://inspect` on a computer, `innerWidth` x `innerHeight` | record it; screenshots assumed 1280x800 or 1098x686 |
| 4.2 | `switch.820kiosk_ha_kiosk_mode`: note its state (off on 2026-12-24), then turn it on | HA's top bar and sidebar are hidden |
| 4.3 | Confirm you can still leave the dashboard with the app's own gesture or PIN | yes, before leaving it on |
| 4.4 | Rollback of 4.2 | turn the switch off |
| 4.5 | `sh tools/kiosk_screenshot.sh <path>.jpg` and look at it | three columns, no page scroll (`CLAUDE.md` rule 12) |
| 4.6 | Ring the doorbell | pop-up with picture; Dismiss closes it; it closes itself after 60 s |
| 4.7 | Screensaver and motion wake | unchanged |
| 4.8 | Publish a second build, then `button.820kiosk_reload_page` | new build loads through the app's local proxy (caching there is untested) |
| 4.9 | 24 hours on the wall | no reload loop; battery temperature within 3 °C of HomeDeck; scrolling stays smooth |

## 5. Cutover (Tier 3, GREEN LIGHT)

### 5.1 Parity with HomeDeck on the tablet

| HomeDeck does | v2 | Decide |
|---|---|---|
| Rooms and lights | yes | |
| Grocery and to-do | yes (no reorder) | |
| Calendar | empty state | connect a calendar |
| Lock and garage with "asks first" | **status only** on the tablet | should the tablet operate them? |
| Climate | read only | should the tablet set it? |
| Doorbell pop-up | yes | |
| Cameras | still picture, tap for live | |
| Media | volume, play or pause, HA media browser | |
| Weather, next prayer, voice status | yes | |
| Vacuum, sprinklers, presence | no | needed? |

### 5.2 Switch over, one device at a time

1. Phones and Mac: each person sets `habib-v2` as the default dashboard in their profile.
2. Tablet: set `select.820kiosk_dashboard_view` and `select.820kiosk_default_dashboard` to the new dashboard.
3. Keep HomeDeck installed for at least one week.

## 6. Rollback

| Problem | Action |
|---|---|
| Bad release | set the resource URL to the previous hash, reload |
| Tablet unusable | set both `select.820kiosk_*dashboard*` back to `homedeck`; turn `switch.820kiosk_ha_kiosk_mode` off (both work remotely) |
| Phone or Mac | pick HomeDeck in the sidebar; change the default dashboard back |
| Remove v2 | delete the `habib-v2` dashboard and the resource; `git revert` the bundle merge |
