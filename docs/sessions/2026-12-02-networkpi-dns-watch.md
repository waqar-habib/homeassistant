# 2026-12-02 networkpi DNS watch (Pi 5, prompt `docs/prompts/pi5/2026-12-02-networkpi-dns-watch.md`, b654508)

Tier 2, notification only. No networkpi change. AdGuard was not stopped.

## Step 0, read-only check
- No existing entities or integrations for 192.168.1.39, networkpi, ping or dnsip.
- `script.notify_household` exists. Fields: `message` (required), `title`, `to` (both, waqar, maham), `level` (quiet, normal, urgent, critical), `group`.

## Step 1, backup and probes
- Backup `pre-networkpi-dns-watch`, slug `e9858e30`, full, on networkpiBackups. `ha core check` passed.
- Added config entries through the UI-managed flow (ha-mcp), not YAML:
  - dnsip, hostname `example.com`, resolver `192.168.1.39`, port 53 (entry `01M8VR6XP286QGWCFWH06RZBMJ`, loaded).
  - ping, host `192.168.1.39` (entry `01M8VR739Z35CF8YRCZWKFNX41`). `count` is not accepted by this flow, so the default was used.

## Step 2, alerts
- File `packages/networkpi_watch.yaml`:
  - `automation.networkpi_dns_down`: `sensor.example_com` unavailable or unknown for 5 min. Notice to Waqar, normal level. Text says whether ping still answers. At most one notice per hour.
  - `automation.networkpi_dns_recovered`: DNS answers for 2 min, only if the down automation fired in the last 24 h. Quiet notice.
- `ha core check` passed. `automation.reload` run, no restart.

## Step 3, verification (read back)
- `sensor.example_com` = `104.20.23.154`, attribute `resolver` = `192.168.1.39`.
- `binary_sensor.192_168_1_39` = `on`.
- Both automations exist, `on`, mode single, not triggered (`last_triggered` null).

## Not verified
- The down path has not fired. AdGuard was not stopped, by rule.
- `script.notify_household` was not tested with a live notice. Owner's phone delivery is still open (I75).
- The ping config entry did not take a `count` option. Default interval only.
- Uptime Kuma or another external monitor is still needed, because a dead Pi 5 cannot send this alert (I88).

## Rollback
Disable both automations, or delete the package file and the two config entries, or restore backup `e9858e30`.

## Resume point
Owner to confirm delivery. Then the networkpi prompt `docs/prompts/networkpi/2026-12-02-adguard-config-backup.md`.
