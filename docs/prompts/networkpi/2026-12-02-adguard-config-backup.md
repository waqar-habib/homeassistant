# Prompt: back up the AdGuard Home configuration on networkpi

Target: networkpi
Date: 2026-12-02
Tier: 1 for step 0 and the docs; Tier 2 for steps 1 and 2 (a user cron/timer and a local script, no DNS service change, no restart of AdGuard)
GREEN LIGHT: not needed (Tier 0-2). Owner asked for this on 2026-12-02.

Why: a dead SD card or a bad write would take AdGuard with it. A copy of `AdGuardHome.yaml` lets a rebuild take minutes. The file holds the admin password hash, so it never goes in git, chat or the repo.

```
Read HANDOFF.md, docs/issues.md (I86), docs/sessions/2026-12-02-adguard-validation.md and CLAUDE.md rules. RAM is tight: one command at a time.

Step 0 (Tier 0) Locate.
- systemctl cat adguardhome (note WorkingDirectory), ls -l /opt/adguardhome, confirm the config path (expected /opt/adguardhome/AdGuardHome.yaml) and size. Check whether the `claude` user can read it: if not, say so and stop (the owner decides whether to grant a narrow sudo rule; do not widen sudoers yourself).
- Read networkpi/sudoers/claude-sudo.sudoers and networkpi/*.sh for any existing backup or copy script (M4, weekly-copy.sh may sit on branch feat/networkpi-monitor). Reuse its destination if one exists. Report.

Step 1 (Tier 2) Local dated copy.
- Script networkpi/adguard/backup-config.sh (committed, no secrets): copy AdGuardHome.yaml to ~/adguard-backups/AdGuardHome-YYYY-MM-DD.yaml, mode 600, keep the last 14, log one line per run. Do not copy query logs or statistics (large, low value); filter lists re-download.
- Run it once by hand; show the file name, size and mode (never the content).
- Schedule it daily 03:30 with a systemd user timer (or cron if the user manager is not available); show the timer status.

Step 2 (Tier 1) Off-device copy: ask, do not guess.
- A copy on the same SD card does not survive SD failure. Offer the owner these options with one line each and wait: (a) copy into the existing `ha-backups` Samba share path only if that share is itself copied off the Pi (check M4 notes); (b) pull from the Mac with scp (owner runs it, not automated); (c) leave local-only for now and log it as known debt.
- Do not open any new port or share.

Step 3 (Tier 1) Record.
- Restore note in networkpi/README or docs/sessions: stop adguardhome, copy the chosen dated file over /opt/adguardhome/AdGuardHome.yaml (chown adguard), start adguardhome, check `dig @192.168.1.39 doubleclick.net` returns 0.0.0.0.
- docs/sessions/2026-12-02-adguard-config-backup.md, HANDOFF.md, commit `docs(session): AdGuard config backup` to main (Tier 1); script on a branch `feat/networkpi-adguard-backup`. No secrets, no file contents in any commit.
- Rollback: disable the timer, delete ~/adguard-backups.

Reply under 12 lines: paths, retention, schedule, what needs the owner (step 2 choice).
```
