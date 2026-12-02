# 2026-12-02 Post-boot check (owner GREEN LIGHT: steps 1, 2, 3)

## Done
- **Step 1 (Pi 5, Tier 0): passed.** `ha_get_system_health` config_check: valid, no errors or warnings. Core 2026.11.3, Supervisor healthy, no unhealthy or unsupported items. Automations `networkpi_dns_down` and `networkpi_dns_recovered` are on. `sensor.example_com` = 104.20.23.154. `binary_sensor.192_168_1_39` = on. Cloudflared is installed as an add-on; tunnel reachability not separately tested. Adhan next run not checked.
- **Step 2 (AdGuard, Tier 0): passed.** Raw DNS queries to 192.168.1.39: `doubleclick.net` returns 0.0.0.0 (blocked); `example.com` and `googlesyndication.com` resolve normally. Web UI on :3001 open.
- **Step 3 (networkpi ACL, Tier 3): NOT RUN.** This Pi 5 session cannot reach networkpi. `~/.ssh` has no keys and no known_hosts, and `ssh networkpi` in batch mode fails with "Host key verification failed" (unknown host key). I did not accept a host key or work around auth. The prompt `docs/prompts/networkpi/2026-12-02-adguard-config-acl.md` is written to run on networkpi itself. Its step 0 also requires `acl` to be installed, which I could not verify.

## Impact
- No config, file, ACL, or service changed on any device. Read-only checks only.

## Resume point
1. Owner, on networkpi via Pi Connect: confirm `which setfacl` (install `acl` if missing), then `git pull` and run the ACL prompt from step 0. Its two `setfacl` commands are covered by the GREEN LIGHT.
2. Or set up SSH from this Pi 5 (owner decision: key pair and host-key verification), then Claude runs the prompt remotely.
3. Still open: notification delivery to the owner's phone (I75), off-device config copy (owner choice), I88 external monitor.
