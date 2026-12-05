# Session 2026-12-04: prayer answer fixes U1b (I102, I103), Pi 5

Prompt: `docs/prompts/pi5/2026-12-04-prayer-voice-u1b.md` (c3bac35). Tier 2, no GREEN LIGHT needed (D101).

## Done
1. Backup `pre-prayer-voice-u1b` (slug ceef99c4).
2. Reviewed branch `fix/prayer-voice-u1b` (d9bc2f7): 3 files, logic matches `prayer_data` (passed prayer: `minutes_until` already counts to tomorrow's start).
3. `ha core check` passed. Reloaded custom templates, templates, automations. No restart.
4. `trigger.sentence` holds the matched text on Core 2026.11.3 (the tomorrow branch fired live).
5. Tests: `prayer_voice` 32/32 (build notice sent), `voice_v0` 15/15 with a new spoken case "what time is zuhr prayer tomorrow" (heard "zuhar", answered "Tomorrow, Dhuhr is at about 12:21 PM."). Speech-to-Phrase retrained without a restart.
6. Merged to `main` `020841e` (--no-ff), pushed. I102 and I103 closed.

## Live answers (22:54 CST)
- "how much time till fajr" → "Fajr was at 6:02 AM today. The next Fajr is in 7 hours and 7 minutes, tomorrow at about 6:02 AM."
- "what time is zuhr prayer tomorrow" → "Tomorrow, Dhuhr is at about 12:21 PM."

## Problems
None.

## Rollback
`git revert -m 1 020841e`, reload custom templates and automations; or restore backup `pre-prayer-voice-u1b`.

## Resume point
Owner retest on the iPhone (typed and spoken). Then the open items in HANDOFF.md (I96 sunset trace, U2).
