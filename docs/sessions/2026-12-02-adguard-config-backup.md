# 2026-12-02 AdGuard config backup, networkpi (stopped at step 0)

Prompt: `docs/prompts/networkpi/2026-12-02-adguard-config-backup.md` (commit b654508). Run on networkpi from the `claude` user. Tier 0 only; no file, service or sudoers change.

## Step 0 result (Tier 0): stopped, config not readable

| Item | Value |
|---|---|
| Unit | `/etc/systemd/system/adguardhome.service`, `User=adguard`, `WorkingDirectory=/opt/adguardhome`, `MemoryMax=200M` |
| Config path | `/opt/adguardhome/AdGuardHome.yaml` (expected per prompt) |
| `/opt/adguardhome` | `drwx------ adguard adguard` |
| `claude` can read the config | No (`test -r` false). Per the prompt: say so and stop. Nothing copied, no content read |
| Existing backup script | None in `main`. `weekly-copy.sh` (draft, not installed) is on `origin/feat/networkpi-monitor` (`9024b0e`, `ffa5f69`). It copies the newest HA backup from `/srv/ha-backups` to `/srv/ha-backups/weekly`. It is for HA backups, not AdGuard, so no destination reused |

## Found while checking (for the owner)

- `sudo -n -l` on networkpi lists `(ALL) NOPASSWD: ALL, !/usr/bin/rm, !/usr/bin/rmdir, !/usr/bin/unlink, !/usr/bin/shred` for `claude`. The file header of `networkpi/sudoers/claude-sudo.sudoers` says it is a DRAFT, not installed, and the owner installs it. The live sudo output suggests it is already active. Not verified further. The owner should confirm with `ls -l /etc/sudoers.d/` in the Pi Connect terminal.
- The prompt's own rule is followed: sudo was not used to read the config, and sudoers was not changed.

## Not done (blocked on the owner)

1. Owner decision: grant a narrow read path for the backup. Options: (a) `chmod`/ACL on `AdGuardHome.yaml` so `claude` can read it; (b) a sudo rule that copies only that file; (c) the owner runs the copy in the Pi Connect terminal.
2. Steps 1 to 3 (script, timer, off-device copy choice, record) wait on step 1 above.

## Resume point

After the owner picks a read option: rerun from step 0 (confirm `test -r`), then step 1 (`networkpi/adguard/backup-config.sh` on branch `feat/networkpi-adguard-backup`, Tier 2).

Issue I89 logged in `docs/issues.md`.
