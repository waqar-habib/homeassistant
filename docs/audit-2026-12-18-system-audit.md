# Smart home audit, 2026-12-18 (read only; nothing changed, nothing built)

Scope: 40 automations (37 on, 3 dead), 9 scripts, 8 scenes, 7 zones, 21 helpers, 3 persons, 15 packages, 4 shared templates, plus the 90 open or part-open items in `docs/issues.md`. Method: config files, live state, traces, history for 12-17 and 12-18. Scenarios marked LIVE were seen in today's data; REASONED were worked out from the code and not run (running them would move lights, locks or thermostats).

## 1. How the pieces connect

INPUTS: two iPhones (person state, location accuracy, Activity), the kiosk tablet (still a "person"), sun, weather forecast, prayer-time sensors, myQ garage cloud, Nest thermostats, the 804 and front door locks.

DERIVED STATES (what rules actually read):
- `zone.home` person count: read by evening-lights-off, Evening Away, sunset lights. Includes the tablet. 
- `sensor.climate_household` (home / coming_home / away): read by the climate rule. Uses the two phones only, own distance rule.
- `zone.arrival_home` and `zone.arrival_804` (passive 100 m) plus per-person armed flags: read by the garage and 804 arrival rules.
- Garage cover, `light.indoor_lights`, `sun.sun`: guards inside the arrival rule.
- `timer.adhan_pause`, `input_boolean.skip_evening_lights`, `input_boolean.adhan_enabled`: manual skips.

CHAINS (who triggers whom):
1. Leave: phones leave -> `climate_household` away (10 min) -> climate apply (saves your setpoints, writes 68 to 78). In parallel `zone.home` hits 0 (only if the tablet lets it) -> lights off after 5 min -> Evening Away starts (dark, before 22:00) -> its own 2 h delay turns 4 lamps off.
2. Arrive by car: person leaves 10 min -> armed flag -> enters arrival zone driving -> garage opens (live) -> kitchen light if dark and all lamps off -> 15 min open-door notice. 804 mirrors this at its own zone.
3. Come home: `climate_household` away -> coming_home (5 mile and "towards") -> restore -> "Welcome home". Then person becomes home -> restore again.
4. Sunset: outdoor lamps (always), evening lights (if `zone.home` > 0 and not skipped), Evening Away (if `zone.home` = 0).
5. Prayer: prayer sensor time -> adhan automation -> pause timer, adhan_enabled, then play script (saves/restores HomePod volume).
6. Scenes: I'm Leaving / I'm Home / Turn on/off lights set lamps only. No link to chains 1 to 3.
7. Notices: everything goes through `script.notify_household`.

The problem pattern: three different meanings of "home" (zone.home with tablet, person state, arrival zone) and manual scenes that know nothing about the automatic rules.

## 2. Stress test (real events)

| # | Scenario | Result today | Fix |
|---|---|---|---|
| S1 | LIVE 12-18 13:41: "I'm Leaving" at midday | 4 lamps on in daylight, thermostats untouched | F1 |
| S2 | LIVE 12-18: Maham sits at 804 (5.2 miles away); coming_home flips at 14:14, 15:57, 16:02 | 5 thermostat rewrites, repeated "Welcome home" | F2 |
| S3 | LIVE 12-18 13:43: both out, `zone.home` stays 1 (tablet) | "everyone left" rules not reliable: fired 12-16 18:29 (tablet off), not on 12-17 or 12-18 | F3 |
| S4 | LIVE 12-17 21:01 night arrival, garage live | Door opened, kitchen ceiling on at 21:02 (I129 works). Thermostats and other lamps rely on person state and the owner | F4 |
| S5 | LIVE 12-18: skip Maghrib and evening lights | Works, but needs Claude; pause timer is a 1 h workaround (it would also skip Isha if set longer) | D7 |
| S6 | LIVE 12-15 (I137): Apple Home scene switched pause and skip together, no Maghrib, no lights | Fixed by removing switches from the bridge; the cause scene may still exist | D7 |
| S7 | REASONED: HA restart during Evening Away's 2 h wait | Lamps stay on all night (I83, open since 11-26) | D8 |
| S8 | REASONED: phone silent or unknown | Climate treats as home (safe). Garage refuses stale fix. Lights rule counts as not home (could switch lamps off 5 min after) | D1 |
| S9 | LIVE 12-18 03:49: myQ cloud drops 4 min | Garage `unavailable`, arrival would refuse and say why | none |
| S10 | REASONED: arrive in daylight while away | Garage opens, thermostats wait for person state, no lights (correct) | D6 |
| S11 | REASONED, corrected 12-19: second person arrives while first's run is still open (up to 15 min) | Second run is dropped silently (`mode: single`, `max_exceeded: silent`). Armed flag stays on, no door, no kitchen light, no notice. The 30 min lock is never reached. Live evidence: 12-18 22:08:11 Waqar, 22:08:12 Maham. See section 4 (A1) | A1 |
| S12 | REASONED: front door left unlocked | No alert (garage and 804 have watchdogs) | D9 |
| S13 | LIVE: 3 dead automations, offline Guest lamp (I134), empty "Away" scene, HomeDeck check failing daily (I135) | Noise and dead buttons | D10 |
| S14 | LIVE 12-18: 6 climate writes in 3 h while both sat at 804 | Thermostat wear and notices | F2 |

## 3. Decisions (reply like 1A 2A ...)

See the reply in the session; the same list is repeated in `docs/sessions/2026-12-18-audit-and-plan.md`.

## 4. Add-on item A1: garage arrival drops a second arrival (I145)

Found 2026-12-19 in a read-only review (`docs/sessions/2026-12-19-garage-review.md`). Nothing changed. Needs owner GREEN LIGHT (door control, Tier 3).

**What happens now.** `automation.arrival_garage_open` is `mode: single` with `max_exceeded: silent`. The whole run stays busy until the door is closed (up to 15 min wait) or the 2 min open wait ends. Any zone entry during that time is dropped before its first action, so the armed flag is never cleared and nothing is logged.

**Live evidence.** 2026-12-18: Waqar enters at 22:08:11, the door opens at 22:08:24 and closes at 22:13:08. Maham enters at 22:08:12. Her armed flag (on since 13:53) is still on at 23:13 on 12-19.

**Scenarios where the gap causes a failure**

| # | Scenario | Failure | Severity |
|---|---|---|---|
| E1 | Both drive home together (one car, both phones enter the zone) | Second entry dropped. Only one notice, and the second person's armed flag stays on | Medium |
| E2 | Second person arrives 1 to 15 min after the first, while the first run waits for the door to close | No door for the second person if it was closed again, no dark-house kitchen light, no notice | High at night |
| E3 | Second person's flag is stale (armed earlier, not cleared, as now for Maham) | Next drive-in opens the door with nobody expecting it. Right now the switch is on | High |
| E4 | Dark-house light: first person's run did not reach the light step (lamp on, or the door was not closed) | The second arrival would have been the one to turn the light on, and it was dropped | Medium |
| E5 | Joint arrival while the first run is in its 30 min "already opened" lock | Even a queued run would be blocked by the lock and report "did not open", so no light | Medium |
| E6 | Owner asks "did the door open for me?" after a drop | No trace, no notice. The only evidence is a stale flag | Medium (trust) |

**Proposed fixes (pick one set)**

- **F1 (recommended): queue, do not drop.** Change to `mode: queued` with `max: 4` and keep `max_exceeded` out of it. The second run waits and then runs. Clear the person's armed flag as the first action, so a queued run that is later blocked still resets its flag.
- **F2: separate the light from the door.** Run the dark-house light step whenever the arrival passes its checks and the door is already open or opening, not only when this run opened it. That covers E4 and E5, and whichever person arrives second.
- **F3: stale-flag guard.** Clear any armed flag that is still on after 60 min outside the zone, or at 03:00 daily, with a quiet notice to the owner. Covers E3 and E6.
- **F4 (fallback): per-person mode.** `mode: parallel`, `max: 2`, with the 30 min lock moved to a shared guard. Simpler to read, but both runs can send a door-open command, so it needs a guard against double sends.

**Recommended build (Tier 3, GREEN LIGHT):** F1 + F2 + F3. Back up first (`pre-garage-queue`). Run `ha core check`, reload automations. Add suite cases in `tests/ha/suites/arrival_garage.yaml` for the queue and the flag reset. The staggered-arrival test needs the owner present (drive or walk in), so it can't be run read-only.

**Quick interim (no code change, owner's call):** turn `input_boolean.arrival_garage_live` OFF or clear `input_boolean.arrival_garage_armed_maham` until F1 is built.
