# 2026-12-18 Audit and plan v0.2 (awaiting owner choices and GREEN LIGHT)

Report: `docs/audit-2026-12-18-system-audit.md`. Plan v0.1 (F1 to F4): `docs/sessions/2026-12-18-leaving-home-fix-plan.md`. Nothing built.

Decisions (owner replies like "1A 2A ..."):
D1 Presence: A one household status (Waqar home, Maham home, nobody, arriving) used by every rule (recommended); B only fix tablet and the 5 km rule.
D2 I'm Leaving, thermostat: A away band now (recommended); B nothing.
D3 I'm Home daylight rule: A yes (recommended); B no.
D4 Night arrival: A only when nobody else was home (recommended); B also when someone is home and all lamps are off; C thermostats only.
D5 Skip switch on arrival: A lights come on anyway (recommended); B honour the skip.
D6 Daytime arrival: A thermostats restore at once, no lights (recommended); B leave to the climate rule.
D7 Skipping prayers and lights: A per-prayer "skip today" switches plus a "Quiet evening" button, kept out of Apple Home (recommended); B only the Quiet evening button; C no change.
D8 Evening Away timer: A restart-safe (recommended); B leave.
D9 Front door: A notice if unlocked 10 min at night or nobody home (recommended); B also auto-lock (Tier 3); C nothing.
D10 Clean-up: A delete 3 dead automations and the empty Away scene (recommended); B leave.
D11 Notices: A one summary notice per arrival or trip (recommended); B leave.
D12 Tests: A add replay tests of 12-17 and 12-18 (recommended); B standard suites only.
D13 Tablet: A remove tracker from its person, new people count, tablet location off (recommended); B new people count only.
