# 2026-12-02 AdGuard not blocking ads (networkpi, read only, partial stop)

Owner report (2026-12-02 07:29 CST): "AdGuard has been a complete failure and absolutely no ads are being blocked."

Session ran on networkpi as the `claude` user. **No change made.** Starting or enabling the service needs root, and the `claude` sudo rule does not allow it.

## Findings

| Check | Result |
|---|---|
| Host uptime | Booted 2026-12-02 07:02:52 CST (`uptime -s`). Checked at 07:30 |
| `adguardhome.service` | `inactive (dead)`, unit `disabled`. `NRestarts=0`, no failed exit recorded. Not running since boot |
| Listeners | None on `:53` or `:3001` (`ss -lntup` empty). `curl http://192.168.1.39:3001` returns 000 |
| Enabled at boot? | No. The unit file `networkpi/adguard/adguardhome.service` has `WantedBy=multi-user.target`, but the install never ran `enable`. Stage 1 note: "Service not enabled at boot" |
| Firewall (ufw) | OK. `53/tcp`, `53/udp` and `3001/tcp` allowed from 192.168.1.0/24. `22` and `445` as before |
| Memory | 385 MB available |
| Host resolver | `/etc/resolv.conf` points at the router `192.168.1.1` and `2603:8082:d840:62::1`, as before |
| Cause of reboot | Unknown. `last reboot` is empty and `claude` cannot read the journal |

## Why no ads are blocked

The router's primary DNS was set to `192.168.1.39` on 2026-11-16 (stage 4, owner applied). With nothing listening on port 53, clients time out on the primary and fall back to the public secondary. Internet works, and nothing is filtered. This fits the report, but I have not checked the router's current DNS fields.

Possible second effect, not verified: the Mac's Wi-Fi DNS was set manually to `192.168.1.39` only (stage 2). If it still is, the Mac has no working resolver right now.

## Not done and why

- `sudo systemctl enable --now adguardhome` is needed. `/etc/sudoers.d/claude-adguard` allows only the stage 1 install commands and ufw rules, so I did not try a workaround.
- Reboot cause not found. Needs the journal from the previous boot (owner, Pi Connect: `sudo journalctl --list-boots` and `sudo journalctl -b -1 -u adguardhome`).

## Resume point

1. **Owner (Pi Connect, networkpi terminal):** `sudo systemctl enable --now adguardhome`. This starts AdGuard now and at every boot. Needs its own GREEN LIGHT as a Tier 3 change; the owner's 2026-11-16 D73 GREEN LIGHT covered "get this working", and the owner's report asks for it.
2. **Claude after that (read only):** `systemctl is-active adguardhome`, `ss -lntup` shows `:53` and `:3001`, and the service log for errors if readable.
3. **Owner:** check the router's DNS fields. The Mac stays on Automatic DNS (D94), so do not set `192.168.1.39` on it. Confirm the Mac still resolves.
4. **Owner, if it keeps stopping:** the boot journal above. Until the cause is known, the router's secondary (public) keeps the house online while AdGuard is down.

Issue I86 (this report). M7 status updated. HANDOFF updated.

## Addendum: Mac DNS (owner report, same day)

- `scutil --dns` on the Mac: resolvers `2603:8082:d840:62::1` and `192.168.1.1` (DHCP). No `192.168.1.39`. The Mac is on Automatic DNS, so AdGuard's status does not affect it.
- The stage 2 manual DNS (D73) caused a Wi-Fi outage when the owner was on another network: a LAN-only resolver is unreachable away from home. Not recorded in the repo before this note.
- Decision D94: Macs and laptops stay on Automatic DNS. No manual `192.168.1.39` on any device.
- Router DNS fields still unchecked. Owner to report them.

## Addendum: router DNS fields (owner, same day)

- Router primary DNS: `192.168.1.39` (AdGuard, currently DOWN). Secondary DNS: `1.1.1.1`. So stage 4 is set in the router as planned.
- Effect now: every client that uses the router's primary waits for a timeout on each lookup before falling back to `1.1.1.1`. Expect slow browsing or stalls, not a clean failure.
- The Mac still shows the old DHCP resolvers (`192.168.1.1`), so it has not renewed its lease since the change. Reconnecting Wi-Fi or renewing the lease should pick up the new settings.
- Decision needed: enable AdGuard now (`sudo systemctl enable --now adguardhome`, owner GREEN LIGHT), or set the router primary to `1.1.1.1` until AdGuard is ready (owner, router app).

## Fix applied (owner GREEN LIGHT "option 1", 2026-12-02)

- Claude ran `sudo systemctl enable --now adguardhome` (new sudo rule `claude-sudo`, create/read/update, no delete).
- Verified: service `active` and `enabled` (boots with the host). Listening on `192.168.1.39:53` (udp, tcp) and `:3001`. Available memory 301 MB.
- DNS answers from `192.168.1.39`: `example.com`, `apple.com`, `delta.com` resolve; `doubleclick.net` and `googleadservices.com` return `0.0.0.0` (blocked).
- Not yet verified: the 07:02 reboot cause (journal not read); that real client devices now appear in the AdGuard query log; the Mac and iPhone have renewed their DHCP lease and use the router DNS. Owner: reconnect Wi-Fi on a device, then open the AdGuard query log (`http://192.168.1.39:3001`).
- Lesson: stage 1 was installed without `enable`, so any reboot silently ended filtering. Now fixed.
