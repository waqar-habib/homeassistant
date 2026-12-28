# Paper dashboard (`/paper-home`)

A modular control centre with a plain paper look (D169). One custom card, no build step, no third-party service.

| Part | Where |
|---|---|
| Rooms, people, pages, default layouts, safety lists | `dashboards/paper/dashboard.json` (the only file with names and entity IDs) |
| Safety rules, layout and date logic | `www/habib/paper/core.js` |
| Cards and sheets | `www/habib/paper/habib-paper.js` |
| Colours, type, glass | `www/habib/paper/styles.js`; icons in `icons.js` |
| Lit 3.3.3 (BSD), Newsreader and Hanken Grotesk (OFL) | same folder, served from the Pi |

## Design rules

1. **Paper for content, glass for controls.** Cards are opaque. Only the dock, rail, sidebar and tool buttons are glass. No glass on glass.
2. **Three shells.** Under 700 px: bottom dock. Tablet or touch: right rail. Desk: left sidebar. Up to 3 columns.
3. **Amber means on, clay means now or selected, green means secure, red means act.** Always with a word next to it.
4. **Safety:** Nursery and Tonight switches need a second tap within 4 seconds. Lock and garage open a sheet. 804 is blocked in code. An unknown user gets the guest view.
5. The tablet shell has blur off, and it returns to Today after 2 minutes.
6. **Top bar:** while Paper is on screen it sets Home Assistant's bar and page colours (`_chrome` in `habib-paper.js`), tells the phone app (`theme-update`), and restores everything on leaving. Dialogs keep Home Assistant's own colours.
7. **Date card** always leads Today and cannot be moved or removed. The Hijri date uses the Umm al-Qura calendar and changes at midnight, like the Prayer Times page.
8. **Cameras:** a camera with `"live_only": true` has no still picture. It plays by itself when its card opens, stops after 30 seconds, and its last frame is kept on that device only. The arrows button opens Home Assistant's full view.

9. **Favorites:** one big button per lamp, room or scene. Edit on the card chooses them; saved per person in Home Assistant (`habib_paper`, `favorites`). The starting set is `favorites` under each person in `dashboard.json`. A favorite is only a shortcut: it gives no permission of its own, and Nursery lamps still ask twice.
10. **Folding:** the chevron at the top right folds a card to its name and one line of news. Remembered per device and per page.
11. **Text and buttons:** 90 to 160%, per device, under Paper and display. Tablets start at 120%. Android on the kitchen tablet enlarges text by another 10%. Everything scales with `--s`; the bar stops at 125%. Larger text can lower the number of columns.
12. **Climate:** one card, one panel per floor, no scale and no mode sentence. A small line appears only when a change is being held or the mode is not automatic.
13. **Nursery on the tablet:** lamps, Story time and bedtime, all asking twice. The Hatch switch is hidden there.

## Change something

1. **On a device:** Arrange button, then drag, use the arrows, remove or add. Saved per person and per kind of screen.
2. **For everyone:** edit `dashboard.json`, then save it to `paper-home` (`lovelace/config/save`). The suite checks that both match.
3. **Code:** raise `VERSION` in `core.js`, the three `?v=` in `habib-paper.js` and the resource URL together. `/local` is cached for 31 days.

## Add a card to an existing page

Put it in the page's `layout` and also in that page's `added` list. People who have arranged that page then get it once; without `added` it stays in their tray.

## Test

- `node --test tests/ui/paper-core.test.mjs` (rules)
- `tests/ui/paper/browser.mjs` (real browser, mock data; CI runs it in WebKit as `paper-ui`)
- `python3 tests/ha/run.py paper` (live, read only)
- On the tablet: `evalJs` through the kiosk gateway can press Paper's own tabs before a screenshot (`c._go('doors')`)

## Rollback

Delete the `paper-home` dashboard and the `/local/habib/paper/` resource, revert the merge, reload automations and shell commands. Set the default page back to `homedeck` (`ha_config_set_dashboard(url_path="homedeck", set_default=true)` and `select.820kiosk_default_dashboard`).
