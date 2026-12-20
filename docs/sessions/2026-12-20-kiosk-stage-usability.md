# 2026-12-20 Kiosk Stage view usability (Pi 5 Terminal)

Owner request: the HomeDeck "Stage" view on the kitchen tablet was practically unusable; owner away from the tablet ("nap trapped") and gave GREEN LIGHT to change everything possible (Tier 2, backup `pre-kiosk-stage`, branch `feat/kiosk-stage-usability`).

## Findings from the live screenshot (before)
1. Right glass panel ("The whole house") wasted 28% of the width, mostly empty: Stage is built for a 3D plan, none is configured.
2. Cards look showed 1.3 rooms per screen; scene strip clipped; empty grey brightness bars on every lamp; "I'm Leaving" twice; Hatch preset chips in Bedroom.
3. No clock, no door or garage state; Edit and settings gear exposed.

## Done
1. Tablet: `homedeck-stage-look` list, `homedeck-folded` Lights sections folded except Living (setLocalStorage, reload).
2. HomeDeck config (API): `room_scenes` off, `show_clock` on, `lights_off` on, `lights_on` off, Front Door and Garage added to Kitchen with confirm.
3. Result checked by screenshot (`tools/kiosk_screenshot.sh`, rule 12): five rooms and Climate on the first screen, page scrolls only 161 px, clock in header, "Doors and locks" row in the panel.
4. Suite `homedeck` 9/11 (report `tests/ha/reports/homedeck.md`). The 2 failures pre-date this work: I147.

## Not possible in Stage / left alone
Panel size, panel emptiness, header notices (tested: not rendered in Stage), Kiosk Battery chip in Kitchen (ESPHome `sensor.820kiosk_battery`, shown despite being hidden), Edit button, scene strip clipping at the right edge.

## Notes
- Kiosk HomeDeck screensaver (sky clock) shows after every page reload; `commands/stopScreensaver` clears it.
- The `getLocalStorage` gateway call returns the tablet's HA login token inside its payload. Do not call it with output shown; use `evalJs` for single keys instead.
- An open HomeDeck screen can overwrite config with an old copy (phones): re-check `lights_on` if the 03:25 check complains again.

## Rollback
`python3 tools/homedeck_setup.py restore dashboards/homedeck/config-before-kiosk-stage.json`; tablet `homedeck-stage-look` = cards, `homedeck-folded` = ["section:home-0"].

## Resume point
Owner looks at the tablet and says what is still annoying. If Stage is still not good enough: option B (switch the tablet's own view to Grid, Sidebar or Focus; key `homedeck-device-view`, currently `stage`) or C (purpose-built Habib Glass kiosk dashboard). Open: I147.
