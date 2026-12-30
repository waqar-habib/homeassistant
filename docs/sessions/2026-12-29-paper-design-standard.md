# Session 2026-12-29 evening, Pi 5: Paper 1.5.4 becomes the design standard

## Done (D179)

1. Owner reviewed 1.5.4 on the tablet, reset the pages without shades: "all pages are now as expected". The active design is the standard from here on. Task 1 of the 1.5.3 request accepted; I167 closed.
2. `docs/paper-dashboard.md`: new section 15 (rebuild from a blank canvas: screen, geometry, grid, type, color, shades, fitting, parts, every page, rebuild steps) and appendices A to D (stylesheet, `grid.js`, `board.js`, icons), written by `tools/paper_design_appendix.py`.
3. New `docs/design/paper/`: `tablet-standard.json` (the tablet's arrangement and ten favorites) and eight reference pictures with made-up data, drawn by `tests/ui/paper/reference.mjs`.
4. CI `paper-ui` now fails if the appendices and the code differ. CLAUDE.md dashboard row points to Paper; the Habib Glass guide is marked replaced.

## How the layout was captured

1. All seven pages seen on the tablet (screenshots, not committed: they show family and cameras). The screensaver was stopped and started again; the tablet was left on Home. Opening Security started the front door live view. No light, lock, door or thermostat operated.
2. Reading the saved layouts from Home Assistant's user data was **denied by the permission system**; not worked around. The places in `tablet-standard.json` were read off the screenshots, then redrawn with sample data: widget boxes match the tablet.
3. Favorites is filled now (8 widgets). Climate is a two-column arrangement (floors, weather). Home is the standard columns. Lights, Security, Outside and House are the standard places.

## Not done

1. No change to the running dashboard: no new version, resource or restart.
2. The standard places in `dashboard.json` still differ from the tablet on Favorites and Climate. Offered: make them match, so Put Back the Original returns to the standard.
3. One known difference in a reference picture: the Fajr countdown wraps; the tablet shows one line (Android text zoom).

## Checks

Rule tests 55/55, appendix check, layout table against the file, pictures viewed. Live suite not run (nothing live changed).

## Resume point

Tasks 2 to 5 of the 1.5.3 request (owner describes them). I168 Cloudflare tunnel check, read only first. Lights design A, B or C (D176): ask whether it still applies now the look is the standard. I166 shopping sync. Kiosk Satellite base URL back to home.
