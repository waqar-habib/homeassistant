# 2026-12-02 Pi 5 shutdown (owner GREEN LIGHT)

## Done
- Owner GREEN LIGHT: "shut down the Pi 5". Backup was offered and not requested, so none was taken in this step (existing `pre-networkpi-dns-watch` backup, slug `e9858e30`, is the latest pre-change point).
- Session notes and handoff written before power-off, so nothing is lost.

## Impact
- Home Assistant offline: automations (Adhan, arrival, lights, notices) stop.
- Cloudflare tunnel down; remote HA access unavailable.
- networkpi DNS watch (`packages/networkpi_watch.yaml`) cannot alert while the Pi 5 is off. I88 (no external monitor) still open.

## Resume point
1. Owner powers the Pi 5 on physically (power button or replug). HA starts by itself.
2. Claude checks after boot: `ha core check`, `automation.networkpi_dns_down` and `_recovered` exist, `sensor.example_com` answers, tunnel reachable, Adhan next run.
3. Then owner's next step: confirm notice delivery to Waqar's phone (I75), then networkpi prompt `docs/prompts/networkpi/2026-12-02-adguard-config-backup.md`.
