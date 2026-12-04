# HA feature tests

Owner rule (2026-12-04): every build ships with a test suite, and every build reports to Waqar's iPhone in plain English.

1. One suite per feature: `tests/ha/suites/<feature>.yaml`. Case types are `conversation`, `template`, `state` and `service_exists` (see `run.py`). Cases are read only: never switch, unlock or open anything.
2. Run after every build, before merging: `python3 tests/ha/run.py <feature> --notify --build "<what was built>"`.
   - All pass: normal notice "… is live. All N checks passed."
   - Any fail: urgent notice, report in `tests/ha/reports/<feature>.md`, issue logged in `docs/issues.md`, fix on the branch, rerun.
3. Run everything: `python3 tests/ha/run.py --all` (for example after a Core update).
4. Runtime: each feature also notifies Waqar when it fails in use, and where it makes sense it runs a daily self-test that notifies only on failure (example: `automation.prayer_voice_daily_self_test`, 03:15).
