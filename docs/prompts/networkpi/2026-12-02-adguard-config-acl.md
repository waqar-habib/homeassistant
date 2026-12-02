# Prompt: grant `claude` read access to the AdGuard config (ACL), then run the config backup

Target: networkpi
Date: 2026-12-02
Tier: 3 (permission change on a file holding the admin password hash)
GREEN LIGHT: yes (2026-12-02, owner: "GREEN LIGHT to give sudo to networkpi Claude to perform the steps for me"). Scope: the two `setfacl` commands below and their checks, nothing else. Decision D96, issue I89.

This GREEN LIGHT does NOT cover editing `/etc/sudoers` or `/etc/sudoers.d/`, installing packages, restarting or stopping AdGuard, changing any other path or user, or reading the content of `AdGuardHome.yaml`. If sudo is not available without a password, stop and report; do not change sudoers.

```
Read HANDOFF.md, docs/issues.md (I89), docs/decisions.md (D96), docs/sessions/2026-12-02-adguard-config-backup.md and CLAUDE.md rules.

Step 0 (Tier 0) Preflight.
- `which setfacl` (if missing: stop and report; do not install packages).
- `sudo -n true && echo sudo-ok` (if it fails: stop and report; do not edit sudoers).
- `ls -ld /opt/adguardhome /opt/adguardhome/AdGuardHome.yaml` and `getfacl /opt/adguardhome /opt/adguardhome/AdGuardHome.yaml` (record the "before" state, no file content).
- `systemctl is-active adguardhome` (expect active). Do not restart it.

Step 1 (Tier 3, covered by the GREEN LIGHT above) Two commands, in this order.
- sudo setfacl -m u:claude:--x /opt/adguardhome          (traverse only, no listing)
- sudo setfacl -m u:claude:r-- /opt/adguardhome/AdGuardHome.yaml   (read this one file)

Step 2 (Tier 0) Verify.
- getfacl on both paths: each shows a `user:claude` entry with exactly the rights above.
- `test -r /opt/adguardhome/AdGuardHome.yaml && echo readable` as the `claude` user (no sudo).
- `ls /opt/adguardhome` must still FAIL for `claude` (no listing); `systemctl is-active adguardhome` still active; `dig @192.168.1.39 doubleclick.net +short` still 0.0.0.0.
- If any check fails, run the rollback and stop.

Step 3 Continue with `docs/prompts/networkpi/2026-12-02-adguard-config-backup.md`: skip its step 0 permission stop (now cleared), run its step 1 (Tier 2: backup-config.sh on branch feat/networkpi-adguard-backup, daily timer 03:30, mode 600, keep 14). The script must check readability first and log a clear error if the ACL is gone (AdGuard UI saves can replace the file and drop its ACL); do not use sudo in the script. Never print or commit file content. Step 2 of that prompt (off-device copy) still needs an owner choice: ask, do not guess.

Step 4 (Tier 1) Record.
- docs/sessions/2026-12-02-adguard-config-acl.md (before and after getfacl output, no content), update I89 in docs/issues.md, HANDOFF.md. Commit `docs(session): AdGuard config ACL and backup` to main; script on its branch. Also report whether /etc/sudoers.d/ holds the claude-sudo rule (`ls -l /etc/sudoers.d/`, read only) so the owner can decide on tightening it.

Rollback (Tier 3, same scope): sudo setfacl -x u:claude /opt/adguardhome /opt/adguardhome/AdGuardHome.yaml
Reply under 12 lines: before/after ACL, verification results, backup timer status, what needs the owner.
```
