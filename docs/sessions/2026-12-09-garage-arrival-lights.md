# Session 2026-12-09: garage arrival lights (Pi 5)

1. Owner asked why no lights came on at the 23:06 CST return on 2026-12-08. Finding: no automation reacts to an arrival or to the garage door. Sunset automations (`evening_lights`, `evening_away_lights`) run at sunset only. `zone.neighborhood` is not a trigger anywhere. The arrival garage rule opened the door at 23:06:20 and has no light step. Lights came on from 23:08 by HomeKit commands (manual).
2. Owner answers: downstairs lights except Nursery; any opening counts. GREEN LIGHT.
3. Built (D110, I122): `packages/garage_arrival_lights.yaml`. Trigger Door A closed to opening or open; sun below horizon; none of Kitchen, Living Room, Master Bedroom groups on. Quiet notice on success, urgent if a room did not turn on. Branch `feat/garage-arrival-lights`, merge `03ef94a`, backup `pre-garage-arrival-lights` (4cf8ab3f), `ha core check` clean, reload only.
4. Tests: `garage_arrival_lights` 9/9. Manual run with skip_condition: trace finished on the success branch. One bug caught before merge: the `extract` filter does not exist in this Core, replaced by a loop.
5. Not verified: a real garage-open after dark. Also, I120 looks recovered (door read `closed`), not separately confirmed.

Resume point: confirm the first real run (trace `garage_arrival_lights`, notice on Waqar's phone). Rollback: `git revert -m 1 03ef94a`, then `automation.reload`.
