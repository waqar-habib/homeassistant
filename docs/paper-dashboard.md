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

## Change something

1. **On a device:** Arrange button, then drag, use the arrows, remove or add. Saved per person and per kind of screen.
2. **For everyone:** edit `dashboard.json`, then save it to `paper-home` (`lovelace/config/save`). The suite checks that both match.
3. **Code:** raise `VERSION` in `core.js`, the three `?v=` in `habib-paper.js` and the resource URL together. `/local` is cached for 31 days.

## Test

- `node --test tests/ui/paper-core.test.mjs` (rules)
- `tests/ui/paper/browser.mjs` (real browser, mock data; CI runs it in WebKit as `paper-ui`)
- `python3 tests/ha/run.py paper` (live, read only)

## Rollback

Delete the `paper-home` dashboard and the `/local/habib/paper/` resource, revert the merge, reload automations and shell commands. HomeDeck is not affected.
