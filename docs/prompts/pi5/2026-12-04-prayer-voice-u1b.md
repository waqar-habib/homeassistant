# Prompt: deploy the prayer answer fixes (I102, I103)

Target: pi5
Date: 2026-12-04
Tier: 2 (template and sentence change to the U1 package; no device control, adhan untouched)
GREEN LIGHT: not needed (Tier 2). U1 approved under D101.

Why: the owner tested on the iPhone at 10:48 PM. (1) "how much time till Fajr?" after Fajr had passed gave no countdown (I102). (2) "what time is Dhuhr tomorrow?" was not understood (I103). The fix was written on the Mac and pushed as branch `fix/prayer-voice-u1b` (commit d9bc2f7). It has not been checked or tested against live HA.

```
Read HANDOFF.md, docs/issues.md (I102, I103) and CLAUDE.md rules 1 to 11.

Step 1 (Tier 2) Back up and switch.
- ha backups new --name "pre-prayer-voice-u1b".
- git fetch; git checkout fix/prayer-voice-u1b. Review the diff against main (3 files: custom_templates/prayer_voice.jinja, packages/prayer_voice.yaml, tests/ha/suites/prayer_voice.yaml).

Step 2 (Tier 2) Check and reload.
- ha core check; stop on any error.
- Reload templates, custom templates (homeassistant.reload_custom_templates) and automations. No restart.
- Confirm that `trigger.sentence` holds the matched text for conversation triggers on this Core version. If it does not, use another way to detect "tomorrow" and record it.

Step 3 (Tier 0) Test.
- python3 tests/ha/run.py prayer_voice --notify --build "Prayer answers fix: countdown after a prayer has passed, and questions about tomorrow"
- python3 tests/ha/run.py voice_v0
- If a case fails: log it in docs/issues.md, fix it on the branch and run again (rule 10).
- Speech-to-Phrase: confirm that it retrained on the new "tomorrow" sentences (restart the app only if it does not pick them up by itself). If it is easy, add a voice_roundtrip case for "what time is zuhr prayer tomorrow".

Step 4 (Tier 2) Merge and record.
- Merge into main (--no-ff), commit the reports and push.
- Close I102 and I103 with the result. Write the session note and update HANDOFF.md (Tier 1).
- Tell the owner what to retest: "how much time till Fajr" late at night, and "what time is zuhr prayer tomorrow" typed and spoken.
- Rollback: git revert the merge, reload, or restore backup pre-prayer-voice-u1b.
```
