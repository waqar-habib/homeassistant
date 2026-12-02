# Prompt: alert when networkpi DNS (AdGuard) stops answering

Target: pi5
Date: 2026-12-02
Tier: 2 (new HA config, notification only; no device control)
GREEN LIGHT: not needed (Tier 2). Owner approved the monitor on 2026-12-02 ("Let's do this").

Why: if networkpi dies or AdGuard stops, the router falls back to the public secondary (`94.140.14.14`), so nothing visibly breaks and ads silently come back. The Pi 5 is independent of networkpi for DNS (D74), so it is the right place to watch. This is the HA-side part of M6; it does not replace the external monitor (a dead Pi 5 would not alert).

```
Read HANDOFF.md, docs/issues.md (I86, I87), docs/sessions/2026-12-02-adguard-validation.md and CLAUDE.md rules 1 to 9. Pi 5 only, no networkpi changes.

Step 0 (Tier 0) Check.
- Via ha-mcp, list existing entities for 192.168.1.39 or networkpi (ping, dnsip, uptime). Do not guess entity IDs. Confirm `script.notify_household` exists and read how it is called (fields). Report, do not change.

Step 1 (Tier 2) Back up, then add the probe.
- ha backups new --name "pre-networkpi-dns-watch".
- Probe that proves DNS works, not just ping: HA's `dnsip` integration (resolver 192.168.1.39, hostname `example.com`, IPv4), or a command_line/shell check `dig @192.168.1.39 example.com +time=2 +tries=1` if dnsip cannot pin the resolver. Prefer the config-entry route through ha-mcp or the UI-managed route; if YAML, put it in `packages/networkpi_watch.yaml` and add nothing to secrets.
- Also a ping binary_sensor for 192.168.1.39 so "host down" and "AdGuard down" can be told apart in the notice.
- `ha core check`; stop on any error. Reload only what is needed (no restart).

Step 2 (Tier 2) Alert automation.
- Trigger: DNS probe fails (or the sensor is unavailable) for 5 minutes. Notice through `script.notify_household` to the owner only, text: "networkpi DNS is down. Ads may return; the internet still works via the secondary DNS." Add whether ping still answers (host up, AdGuard down vs host down).
- Recovery notice when the probe answers again for 2 minutes. At most one down notice per hour while it stays down.
- Restart-safe: use the state trigger with `for:`, not a delay inside a run (I83).

Step 3 (Tier 0) Verify, no outage caused.
- Confirm the new entities exist and read the probe state (should be OK). Do NOT stop AdGuard on networkpi. Read the automation trace by dry-running the condition if possible, or wait for a natural event. State plainly what was and was not verified.

Step 4 (Tier 1) Record.
- docs/sessions/2026-12-02-networkpi-dns-watch.md, docs/milestones.md (M6: HA-side DNS watch added; external monitor still open), HANDOFF.md. Branch for config, commit `feat(monitor): networkpi DNS watch`, docs straight to main. Never write secrets.
- Rollback: disable the automation, remove the package or integration entry, or restore backup `pre-networkpi-dns-watch`.

Reply under 12 lines: what was added (entity IDs read back from ha-mcp), what was verified, what was not.
```
