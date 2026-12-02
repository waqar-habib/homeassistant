# 2026-12-02 AdGuard DNS validation from the Mac (read only)

Prompt: `docs/prompts/mac/2026-12-02-adguard-validation.md` (commit 90af043). Tier 0. No setting changed anywhere.

## Verdict

The Mac never asks AdGuard. Its resolvers are the router's IPv6 address and the router's IPv4 address, and the IPv6 one answers first, so ad domains resolve normally. AdGuard itself blocks correctly when queried directly.

## Step 1, Mac DNS state

| Item | Value |
|---|---|
| Resolver order (scutil) | [0] 2603:8082:d840:62::1 (router IPv6), [1] 192.168.1.1 (router IPv4), both on en0 |
| Manual DNS on Wi-Fi | none (Automatic, per D94) |
| Mac IPv4 | 192.168.1.52 |
| DHCPv4 DNS handed out | 192.168.1.1 only |
| DHCPv4 lease time | 0xa8c0 = 43200 s (12 h) |
| DHCPv6 DNS handed out | 2603:8082:d840:62::1 only |
| Answers first | IPv6 router resolver |

## Step 2, resolution (A answers)

| Name | System resolver | AdGuard 192.168.1.39 | Router IPv6 |
|---|---|---|---|
| doubleclick.net | real (172.217.73.x) FAIL | 0.0.0.0 blocked | real |
| googleadservices.com | real (172.217.216.x) FAIL | 0.0.0.0 blocked | real |
| googlesyndication.com | real (192.178.128.x) FAIL | real (172.217.216.x) not blocked | real |
| adservice.google.com | real (192.178.128.x) FAIL | 0.0.0.0 blocked | real |
| apple.com | 17.253.144.10 | same | same |
| delta.com | 204.74.99.103 | same | same |
| example.com | real | real | real |

Notes: system resolver used 2603:8082:d840:62::1 for every name. googlesyndication.com is not in the AdGuard DNS filter rules as tested, so it passes even when AdGuard is used.

## Step 3, AdGuard (read via its own UI and API GETs, no login prompt, no change)

| Item | Value |
|---|---|
| Protection | ON, v0.107.80 |
| Stats (7 days) | 15 queries, 7 blocked (47%), 0 malware, 0 adult |
| Top clients (stats) | networkpi.lan 192.168.1.39, Mac.lan 192.168.1.52 |
| Filters | AdGuard DNS filter: on, 199413 rules. AdAway Default Blocklist: off, 0 rules |
| Custom rules | 0 |
| Upstreams | tls://1.1.1.1, tls://9.9.9.9, mode parallel; bootstrap 9.9.9.10, 149.112.112.10, 2620:fe::10, 2620:fe::fe:10 |
| DNSSEC | **ON** (D72 expects OFF). Finding, not changed |
| Blocking mode | default |
| Safe Search | off |
| Blocked services | none |
| Per-client rules | none |
| Clients seen in log | 192.168.1.52 (Mac), 192.168.1.39 (networkpi). No iPhone IP, no router IP |
| Query log, last hour | 10 rows: 7 from the Mac (these are this prompt's own nslookup tests), 3 from networkpi |
| doubleclick.net in log | 3 rows, all "FilteredBlackList" (blocked): Mac 09:06:04 (test), networkpi 08:38 and 07:53 |

The query log holds 500 rows back to 2026-11-16 (492 from the Mac). Outside the test minutes the Mac sends AdGuard almost nothing in the last hour.

## Step 4, router: not done

`http://192.168.1.1` redirects to HTTPS and Chrome shows a certificate error ("Privacy error"). Clicking through a certificate warning was not authorised, so nothing was read. Owner can read the three router values (below) or approve the click-through.

## Step 5, ad test page

ads-blocker.com/testing loaded. It only serves local placeholder ads ("no advertising scripts or real ads are used"), so it says nothing about DNS. Inconclusive.

## Owner checklist (iPhone, Wi-Fi on)

1. Settings > Wi-Fi > (i) > Configure DNS: Automatic? Note the DNS shown.
2. Settings > [owner name] > iCloud > Private Relay: on or off. On means likely bypass.
3. Settings > Wi-Fi > (i) > Limit IP Address Tracking: on or off.
4. Safari: visit an ad-heavy site, note result.
5. After step 4, look in AdGuard Query Log for a new client IP.
Router: DHCP DNS (IPv4), IPv6 DNS/RDNSS advertised, primary/secondary DNS, any DNS relay toggle.

## Most likely cause

The router hands out its own address as DNS in both DHCPv4 (192.168.1.1) and DHCPv6 (2603:8082:d840:62::1). Setting the router's WAN-side primary DNS to 192.168.1.39 does not change what DHCP tells clients, and the IPv6 resolver is preferred. Both Mac paths therefore reach the router's resolver, which does not forward to AdGuard (it returned real ad addresses). The same likely holds for the iPhone.

## Next (owner decision, Tier 3, not done here)

Set the router's LAN/DHCP DNS (IPv4) to 192.168.1.39, and stop advertising the IPv6 DNS (or point it at AdGuard's IPv6 address if it has one). Rollback: restore the router's previous DHCP DNS values, renew the lease. Also review DNSSEC state against D72, and consider adding a rule for googlesyndication.com.

## Update, later 2026-12-02: router, Mac, tablet, iPhone

1. **Router (Spectrum SBE1V1R, app-managed).** Primary DNS was already `192.168.1.39`, secondary `1.1.1.1`. Clients are handed the router itself (IPv4 and IPv6) and the router proxies. The app requires primary and secondary to differ. No DHCP DNS field exists.
2. **Time-boxed test (owner, option 3).** Secondary changed from `1.1.1.1` to `94.140.14.14` (AdGuard public DNS; verified from the Mac to block `doubleclick.net` and `googleadservices.com`). Mac then got `0.0.0.0` for `doubleclick.net`, `googleadservices.com`, `adservice.google.com` through the router's IPv6 resolver. `googlesyndication.com` still resolves (not in the filter). So the `1.1.1.1` secondary was the leak.
3. **Finding:** the router-forwarded lookups did not appear in the AdGuard Home log (only the Mac's direct tests). The blocking therefore likely comes from the public AdGuard DNS, not AdGuard Home. Inference, not proven.
4. **Xiaomi Pad (kiosk tablet):** `doubleclick.net` refused to load in Chrome, so covered.
5. **Owner's iPhone (employer management profile, Zscaler Client Connector 4.5.1):** `doubleclick.net` loaded. Zscaler tunnel log: ZIA web proxy is off ("proxy is off", "Not installing ZIA routes"), off-trusted-network, ZPA on with 0 bytes, a local DNS proxy with SystemDNSEnabled. With manual Wi-Fi DNS `192.168.1.39` the phone appeared in the AdGuard log as `iPhone-4.lan` and ad domains were blocked at AdGuard, yet the page still loaded. dnsleaktest.com showed Cloudflare resolvers plus one T-Mobile (cellular carrier) resolver.
6. **Cause found by owner:** the iPhone Wi-Fi setting **Connectivity Assist** (Settings, Wi-Fi, network (i)) was on. It sent some DNS lookups over cellular to the carrier resolver, which does not block ads. Turning it off fixed the leak. (My earlier explanation that Zscaler proxied Safari was wrong; the Zscaler log shows its web proxy is off.)
7. **Lesson:** on iPhone, check Connectivity Assist (and Private Relay, Limit IP Address Tracking) before blaming a VPN or management profile. Check what the dnsleaktest resolver list shows.
8. **Not touched:** Zscaler and the management profile were not changed.

## Open items

1. Owner: iPhone Configure DNS back to Automatic (manual `192.168.1.39` was a test only); Limit IP Address Tracking was turned off for the test, owner decides to re-enable.
2. Owner decision: keep secondary `94.140.14.14` (public AdGuard DNS, keeps blocking if networkpi is down, queries go to an outside service) or restore `1.1.1.1`. Current router value: `94.140.14.14` (not yet confirmed as final).
3. Maham's iPhone: not tested yet. Test: Wi-Fi off and on, `http://doubleclick.net` in Safari; check Connectivity Assist if it loads.
4. AdGuard Home is probably not receiving router-forwarded queries. Options: (a) keep as is (public AdGuard DNS blocks), (b) make AdGuard Home the DHCP server so clients get `192.168.1.39` directly (Tier 3, may not be possible on the Spectrum router, needs a runbook).
5. Stricter blocklist (candidates: HaGeZi Pro, OISD Big, on top of the AdGuard DNS filter; D73 changes): only meaningful once AdGuard Home actually answers client queries (item 4). Tier 3, owner GREEN LIGHT.
6. Optional custom rule for `googlesyndication.com`. DNSSEC is ON in AdGuard Home; D72 expects OFF (not changed).
7. Content-blocker route for iPhone Safari (first-party ads such as cnn.com) was offered, not decided.

## Close-out, 2026-12-02

1. Owner cleared iPhone browsing data and confirmed blocking works; iPhone Configure DNS is back to Automatic.
2. Owner decisions recorded as D95 (secondary kept, networkpi address fixed, UPS and SSD to backlog, monitor and config backup approved). Failover test not requested.
3. Risk review of a networkpi outage (best, base, worst): best, the router falls back to the secondary within a second or two; base, 1 to 5 s timeout on first lookups; worst, DNS stalls if the secondary were removed. Power loss can corrupt the SD card. Logged as I88.
4. Prompts written: `docs/prompts/pi5/2026-12-02-networkpi-dns-watch.md`, `docs/prompts/networkpi/2026-12-02-adguard-config-backup.md` (commit b654508). Neither has been run.
5. Resume point: run the two prompts on their devices; test Maham's iPhone; owner decides the Tier 3 items listed in HANDOFF.md.
