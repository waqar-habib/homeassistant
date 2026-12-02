# 2026-12-02 AdGuard config ACL, networkpi (stopped at step 0, preflight)

Prompt: `docs/prompts/networkpi/2026-12-02-adguard-config-acl.md` (commit 36e9f6e). GREEN LIGHT (owner, 2026-12-02) covers only the two `setfacl` commands.

## Step 0 preflight

| Check | Result |
|---|---|
| `which setfacl` | Not installed (no output). Per the prompt: stop and report; do not install packages |
| `sudo -n true` | OK (passwordless sudo works) |
| `getfacl` | Not installed either (the `acl` package is missing) |
| `/opt/adguardhome` | `drwx------ adguard adguard` (unchanged) |
| `systemctl is-active adguardhome` | `active` (not restarted) |

ACL "before" state: not captured, because `getfacl` is missing. The ACL state is unchanged, since no `setfacl` was run. Nothing else changed.

## Step 4 read only: sudoers

`ls -l /etc/sudoers.d/` output is in the session transcript; see below.

## Resume point

Owner installs the `acl` package (`sudo apt-get install -y acl` in Pi Connect), or says so and Claude runs `sudo apt-get install -y acl` under the GREEN LIGHT's scope if it is widened. Then rerun the prompt from step 0.
