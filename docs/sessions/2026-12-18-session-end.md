# 2026-12-18 Session end: skip, scenes, audit, plan v0.2, external case study

Nothing is built. Everything below is read-only analysis or docs. The only live change today was the 12-18 skip (no config edited).

## Done
1. Maghrib adhan and evening lights skipped for 12-18 only (`docs/sessions/2026-12-18-maghrib-and-evening-lights-skip.md`). Verified in traces. The skip switch clears itself at 03:00.
2. Findings on "I'm Leaving" / "I'm Home" and repeated "Welcome home" notices (`2026-12-18-leaving-home-scenes-welcome-notices.md`): scenes have no daylight or thermostat logic; the "5 km" rule is really 5 miles (template `distance()` uses US units); a named place 5.2 miles away flaps `coming_home`; the kiosk tablet person keeps `zone.home` at 1 or more.
3. Fix plan v0.1, F1 to F4, including night arrival through the garage (`2026-12-18-leaving-home-fix-plan.md`).
4. Full audit with connection map and stress table S1 to S14 (`docs/audit-2026-12-18-system-audit.md`).
5. Plan v0.2 with owner decisions D1 to D13 and recommended defaults (`2026-12-18-audit-and-plan.md`).
6. Anonymized case study for the external auditor, published as a private artifact (https://claude.ai/artifact/Xq1qSpuMSsoGsGFGwU2iiW). It is deliberately not in the repo. The owner shares it from the artifact's Share menu.

## Decisions
None recorded. D1 to D13 are still open (no entry in `docs/decisions.md` yet, on purpose).

## Problems found (logged as I138 to I142 in `docs/issues.md`)
Unit bug, tablet in `zone.home`, scenes, night arrival, Evening Away timer lost on restart. Unverified: two 13:41 thermostat changes did not update the 3-hour hold (cause unknown).

## Resume point
1. Owner answers D1 to D13 (for example "1A 2A ...") and gives an explicit "GREEN LIGHT". Until then build nothing.
2. Owner may bring back the external auditor's report. Review it against plan v0.2 and fold changes into the plan first.
3. Build on one branch: backup `pre-leaving-home-fixes`, edit packages and scenes, `ha core check`, reload only, suites `climate_adaptive`, `arrival_garage`, `scenes_household`, new `presence_kiosk` (plus replay tests if D12A), `python3 tests/ha/run.py <feature> --notify --build "..."`, merge, verify traces.
4. Rollback: revert the merge, reload, restore the scenes, re-attach the tablet tracker to its person.
5. Owner to-dos: Maham phone Location Always plus Precise; Waqar phone Precise; guest room lamp offline (I134); delete the leftover Apple Home scene that set the pause and skip switches.
6. The kiosk setup walkthrough from 12-17 is still paused at step 1 (`2026-12-17-kiosk-satellite-setup.md`).
