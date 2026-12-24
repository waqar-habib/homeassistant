# UI workstream handoff: Liquid Glass v2.0

**Branch:** `ui/liquid-glass-v2`. **Worktree:** `/config-ui-v2` (temporary, see Resume).
**Last completed:** Phases 1 to 4 (2026-12-24, overnight). **Nothing is deployed to Home Assistant.**
**Next step:** review the screenshots, close the gaps below, then `QA_CHECKLIST.md`.

## Verified

| Check | Result |
|---|---|
| Unit and component tests | 145 pass, locally and in CI |
| Type check and build | clean; one module, 77 kB (23 kB gzipped), no entity IDs or names inside |
| Live catalog suite `ui_v2` (read only) | 6 of 6 |
| CI screenshots (mock data, WebKit and Chromium) | 15 views, reviewed; checks report no findings |

Screenshot review found and fixed: dock at the top instead of the bottom; clipped grocery field; see-through confirm sheet; room summary duplicated; two of three MacBook columns unpainted in WebKit; truncated room names; tiny camera pictures.

## Commands

| Where | Command |
|---|---|
| Mac | `cd ui-v2 && npm ci && npm test && npm run typecheck && npm run build` |
| Mac preview | `npm run dev`, open `http://localhost:5173/?user=maham` (also `waqar`, `kiosk`, `stranger`; `&dark=0`, `&ring=1`) |
| GitHub Actions | push to any `ui/**` branch; jobs `build` (artifact `habib-ui`) and `screens` (artifact `ui-screens`) |
| Pi, read only | `python3 tests/ha/run.py ui_v2` |

On the Pi, do not run `npm install` inside `ui-v2/`. This run installed into a temporary folder outside the repo (about 105 MB, written once).

## Files

| Path | Content |
|---|---|
| `docs/ux-handoff/DESIGN_SPEC.md`, `PROMPT_01.md` | inputs |
| `docs/ux-handoff/ui_inventory.md` | live entity census |
| `docs/ux-handoff/ENGINEERING_PLAN.md` | v1.0 |
| `docs/ux-handoff/QA_CHECKLIST.md` | deploy, verification, cutover, rollback |
| `.github/workflows/ui-v2.yml` | CI build and screenshots |
| `tests/ha/suites/ui_v2.yaml`, `tests/ha/ui_v2_check.py`, `tests/ha/reports/ui_v2.md` | read-only catalog check |
| `ui-v2/config/habib-v2.json` | dashboard config and entity catalog |
| `ui-v2/src/styles/` | `tokens.css`, `shared.ts` |
| `ui-v2/src/core/` | `actions.ts` (the only service caller), `persona.ts`, `tier.ts`, `availability.ts`, `arm.ts`, `appliance.ts`, `hold.ts`, `pending.ts`, `subscription.ts`, `prefs.ts`, `icons.ts` |
| `ui-v2/src/config/schema.ts` | types, validation, `never_show` filter |
| `ui-v2/src/components/` | `base.ts`, `index.ts`, and `habib-` glass-surface, light-tile, climate-capsule, appliance-card, list-card, status-pill, room-module, security-tile, scene-chips, media-strip, toggle-row, info-list, camera-card, weather, doorbell-popup |
| `ui-v2/src/views/` | `view.ts`, `waqar-view.ts`, `maham-view.ts`, `guest-view.ts`, `kiosk-view.ts` |
| `ui-v2/src/shell/habib-app.ts`, `src/host/habib-card.ts`, `src/main.ts`, `src/types.ts` | app shell and Lovelace card |
| `ui-v2/dev/` | `harness.ts`, `mock-hass.ts`, `fixtures.ts`, `screenshots.mjs` |
| `ui-v2/test/` | unit and component tests |
| `ui-v2/` root | `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `README.md`, `.gitignore` |

## Open gaps

### Backend (need the owner)

| # | Gap | Effect | Next action |
|---|---|---|---|
| B1 | No calendar connected | Calendar shows "No calendar connected" | name the calendar; connecting it adds credentials (Tier 3) |
| B2 | No script ends a climate hold | hold badge only, no "resume" button (spec 5.4) | add `script.climate_resume_now` (Tier 3, setpoints) |
| B3 | No `hvac_action` on the Nest entities | no heating or cooling line | re-check while a system runs |
| B4 | No guest room thermostat | guest temperature changes all of upstairs, limited to 68 to 76 °F (provisional) | confirm the range |
| B5 | Admin roles unverified | persona preview needs an HA admin | Settings > People |

### Differences from the plan or spec

| # | Difference | Why |
|---|---|---|
| D1 | Tablet shows lock and garage **status only** | spec 4.1 lists no tablet security control; HomeDeck does offer it |
| D2 | Grocery list has no reorder | not in the run instructions; needs a drag control |
| D3 | Long press opens HA's details dialog, not a custom sheet with history graphs | HA's dialog already has history |
| D4 | Desktop uses a top bar; no collapsible sidebar | spec allows either |
| D5 | Cameras show a still picture; tap for live | avoids a refresh timer |
| D6 | Light tiles do not blur; only the cards around them do | keeps the blur budget |
| D7 | On phones, "Reduce transparency" and "Guest mode" are icons only in the dock | seven labelled buttons do not fit; screen readers still get the names |
| D8 | Guests can change the temperature only while upstairs is already on | there is no mode control for guests |
| D9 | Confirm and doorbell sheets are 97% opaque, not deep glass | blur inside a blurred card is unreliable and text showed through |

### Unverified on real hardware

| # | Item |
|---|---|
| U1 | Tablet CSS viewport, frame rate, memory, battery temperature |
| U2 | Kiosk Satellite proxy caching and WebSocket behaviour with the new bundle |
| U3 | Haptics in the iOS Companion app |
| U4 | `switch.820kiosk_ha_kiosk_mode` hiding the top bar |
| U5 | Every service call: tests use a mock; no device was ever touched |
| U6 | Dock and card blur on a real iPhone: headless WebKit did not render it, so text showed through the dock in screenshots |

No build notice was sent to the owner's phone (`CLAUDE.md` rule 11): nothing is live yet, so "is live" would be wrong. Send it with the preview deploy.

## Resume

1. If `/config-ui-v2` is gone: `git -C /config worktree prune && git -C /config worktree add /config-ui-v2 ui/liquid-glass-v2`.
2. The repo is public until D25, and these files name rooms, people and entities.
