Target: pi5
Date: 2026-12-31
Tier: 1
GREEN LIGHT: not needed (Tier 1, docs only)

```
Close I183 (kitchen tablet brightness at night).

Owner result, 2026-12-31 (his words): "Closed complete." He ran the manual
checks in docs/tablet-brightness-checks.md (checks 1 to 6, 12/30 12:00 PM to
12/31 9:15 AM) and reports the issue closed. Optional check 7 (12/31 10:59 PM)
was not part of the close condition. No per-check failures were reported.

Do this:
1. git pull, then read HANDOFF.md and I183 in docs/issues.md.
2. Read-only: confirm automation.kiosk_dashboard_brightness_by_time_of_day
   exists, is on, and its traces show the 23:00 and 09:00 runs on 12/30 to
   12/31 without errors. Confirm no "Kitchen tablet brightness" failure notice
   was sent in that window. If either check fails, do not close: log it in
   I183 and tell the owner.
3. If both pass, mark I183 closed in docs/issues.md (closed 2026-12-31, owner
   checks passed, D189 automation stays as built) and note it in
   docs/tablet-brightness-checks.md.
4. Write the session note, update HANDOFF.md and docs/milestones.md if needed,
   commit as docs(session): close I183 tablet brightness, push to main.
```
