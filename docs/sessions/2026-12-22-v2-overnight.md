# 2026-12-22 v2.0 run (Pi 5 Terminal), daytime instead of overnight

Owner P0 GREEN LIGHT typed in the session at 09:57 CST, scoped to `docs/superpowers/plans/2026-12-22-habib-home-v2.md`.
Run 09:57 to 11:40 CST with both adults home. Status file: `docs/superpowers/plans/2026-12-22-status.md`.

## Live (tags v2.0.0, v2.1.0, v2.2.0, v2.3.0-rc.1)

1. **Tooling** (`273c0a3`): `tools/night.py` gate, snap, diff, backup; `tests/static` (about 40 checks); `run.py`
   `template_file` case type, and `python3` command cases use the right interpreter. Diff tells changes by people
   (app, Apple Home, the device) from changes by Home Assistant; only the latter fail.
2. **Clean-up** (`a077015`): 3 dead automations removed; front door status sensor disabled and un-exposed (I119);
   HomeDeck 0.21.0 reviewed (I147); self-tests moved to 09:40 and 09:55. No HaCasa resource existed.
3. **Recorder** (`e061873`, one restart 10:14): 5-minute commits, 3 days kept, chatty sensors excluded.
4. **Nursery isolation** (`e5b3690`): out of Turn off lights, I'm Leaving and the downstairs and indoor groups.
5. **Renames** R1 91 IDs (`80f0a16`), R2 102 IDs (`2eb1531`): registry, files, HomeDeck settings, dashboards.
6. **Plain-English notices** (`0f1b6ef`, fix `08f4b7c`): `plain()` filter in `notify_household`; failure notices say
   what to check.
7. **Presence** (`53919e6`): `sensor.presence_waqar/maham`, `sensor.household_adults_home`; evening rules no longer use
   `zone.home` (I139); Evening Away on a restorable timer (I142); I'm Leaving and I'm Home follow daylight (I140);
   tablet person tracks nothing, Waqar tracks the iPhone only (I146).
8. **Extra Tier 2 fix** (`752401b`): the garage left-open notice had been failing with a TypeError (I151).

## Built, not deployed (owner deploys with AM1)

`am/garage` (queued arrivals, 600 s cooldown, 180 s age limit, night arrival, stale flag clear-up),
`am/climate` (presence sensors, real km, 2-minute coming hold, 24 h saved setpoints),
`am/front-door` (unlocked 10 minutes notice, never locks). All three pass the detached `ha core check` and their tests.

## Problems

1. `python3` on PATH is a venv without `yaml`; every run used `/usr/bin/python3`.
2. GitHub refused the workflow file (token has no `workflow` scope): parked at `docs/ci/validate.yml`.
3. **I150:** the first Task 6 merge deleted the climate self-test for about 1 minute (edit matched the wrong block).
   Fixed at attempt 2; a new static test guards against losing any automation.
4. Merge conflicts in `tests/static/test_static.py` and test reports between parallel branches; resolved by hand.

## Checks

Every diff was clean of Home Assistant changes. Diff over the whole run (10:02 to 11:31): downstairs set to 72-76 from
the kitchen tablet at 10:29 (a person), the 804 door locked itself, the Hatch stopped by itself. Full suite at 11:30: no
failure caused by the run; remaining failures predate it (guest lamp offline I134, HomeDeck "Turn all on" drift I149,
card-mod, kiosk charger check, Assist exposure extras) or are time-based (a backup turned 3 days old today).

## Backups

`v2-baseline` full `1c8635ea` (tag `v2-baseline` = `8585ba1`); partials `240a3934`, `90bdd3f0`, `d3c24443`, `2f159448`,
`415ea96e`, `0012133b`, `78f44090`, `0b933b46`, `94e86403`.

## Resume point

Morning list in the status file. Next: owner pastes AM1 (deploy `am/garage`, `am/climate`, `am/front-door`, then R3),
puts the permissions back, switches HomeDeck "Turn all on" off. Then a 2-3 day soak and `v2.4.0`.
