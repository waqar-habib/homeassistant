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
| S11 | REASONED: second person arrives after first | 30 min lock on garage rule, lights already on | ok |
| S12 | REASONED: front door left unlocked | No alert (garage and 804 have watchdogs) | D9 |
| S13 | LIVE: 3 dead automations, offline Guest lamp (I134), empty "Away" scene, HomeDeck check failing daily (I135) | Noise and dead buttons | D10 |
| S14 | LIVE 12-18: 6 climate writes in 3 h while both sat at 804 | Thermostat wear and notices | F2 |

## 3. Decisions (reply like 1A 2A ...)

See the reply in the session; the same list is repeated in `docs/sessions/2026-12-18-audit-and-plan.md`.
