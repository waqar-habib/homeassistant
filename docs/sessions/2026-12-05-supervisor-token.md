# 2026-12-05 Supervisor token deprecation (I112)

1. **Trigger:** HA repair "Deprecated use of the Supervisor API token" (stops working in 2027.6.0).
2. **Cause:** `tools/backup_cleanup.py` (run by `shell_command.backup_cleanup`, daily 04:30) called Supervisor `/backups` with `SUPERVISOR_TOKEN` over TCP. No other caller in the config; `tests/ha/run.py` runs in the Terminal app.
3. **Fix (Tier 2, owner chose merge):** script uses the Supervisor Unix socket (`SUPERVISOR_SOCKET`, no token) inside Core; token over TCP kept as the Terminal fallback. Pushed to `main` (rebased onto other sessions' commits).
4. **Verified:** py_compile, `ha core check`, token-path dry run, socket path against a fake Unix server (no Authorization header sent). Not verified against the real socket.
5. **Tests:** `backup_cleanup` 5/6. Failing: "no manual backup older than 3 days is left" (`would_delete: 1`, likely aged out since the last run, unconfirmed).
6. **Resume point:** after the 04:30 run on 2026-12-06: check the trace and the daily notice, rerun `python3 tests/ha/run.py backup_cleanup --notify --build "post-run check"`, confirm 6/6, check the repair cleared (may need Supervisor to re-check), then close I112.
7. **Rollback:** `git revert 1fae461`-equivalent (see `git log`), no reload needed (script read on each run).
