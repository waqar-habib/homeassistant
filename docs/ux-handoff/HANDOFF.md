# UI workstream handoff: Liquid Glass v2.0

**Branch:** `ui/liquid-glass-v2` (local only, not pushed). **Worktree:** `/config-ui-v2`.
**Last completed:** discovery and engineering plan v0.1 (2026-12-24, overnight).
**Next step:** Gate 2 review of `ENGINEERING_PLAN.md`; answer Q1 to Q9. No code until then.

## Files

| File | Content |
|---|---|
| `DESIGN_SPEC.md` | spec v0.1, text extracted from the PDF |
| `PROMPT_01.md` | prompt 01, text extracted from the PDF |
| `ui_inventory.md` | live entity census |
| `ENGINEERING_PLAN.md` | architecture, contracts, personas, rollback, phases |

## Inventory in ten lines

1. Core 2026.12.3, OS 18.5, frontend 20261125.7. No user dashboards, no resources. HomeDeck 0.21.0 is the daily driver (protected).
2. No calendar entity exists. This blocks the Calendar view.
3. One to-do list: `todo.shopping_list`.
4. 18 lamps and switched lights, 11 groups. Aggregates exclude the Nursery.
5. The Hatch sits in Master Bedroom, so Nursery isolation needs an explicit list.
6. Spec IDs that changed: `cover.garage_door`, `person.kiosk_tablet`.
7. Thermostats expose no heating or cooling status; no guest room thermostat.
8. Kiosk: Kiosk Satellite app on Android 16, 110 entities, loads HA through `127.0.0.1:2325`.
9. 59 entities unavailable or unknown, mostly unpressed buttons. One real offline lamp, disconnected on purpose.
10. Safari and iOS ignore `prefers-reduced-transparency`; the app needs its own switch.

## Resume

1. The worktree path is temporary (add-on container). If it is gone: `git -C /config worktree prune && git -C /config worktree add /config-ui-v2 ui/liquid-glass-v2`.
2. The branch exists only on the Pi. Before pushing, remember the repo is public until D25 and these files name rooms, people and entities.
3. `CLAUDE.md` session-end steps (root `HANDOFF.md`, `docs/sessions/`, push to `main`) were **not** run: this run was limited to this folder.

## Follow-ups outside this workstream

1. `CLAUDE.md` environment table is stale (Core version, dashboard).
2. Admin roles of the three person-linked users are unverified.
