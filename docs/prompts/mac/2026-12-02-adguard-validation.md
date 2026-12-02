# Prompt: AdGuard DNS validation from the Mac (Claude in Chrome + Terminal, read only)

Target: mac
Date: 2026-12-02
Tier: 0 (read only: Terminal DNS checks, AdGuard UI read, router read). Docs-only commit at the end (Tier 1).
GREEN LIGHT: not needed (Tier 0-2). No setting is changed by this prompt. Any fix is a separate Tier 3 decision for the owner.

```
You are the Mac Claude Code session. Goal: find out why ads still show on the owner's Mac and iPhone, using read-only checks only. Do NOT change any setting in AdGuard, the router, the Mac, or the iPhone. Do NOT type any password, token or code. If any login page appears (AdGuard, router, or Home Assistant), STOP that test, record "login required", and move on. Never copy credentials into commands, files or the repo.

Background (already known, from the repo):
- AdGuard Home runs on networkpi at 192.168.1.39 (DNS :53, admin UI http://192.168.1.39:3001). Filter: AdGuard DNS filter only (decision D73). Filter list ID 1. Safe Search should be off. No custom rules expected.
- Router primary DNS is set to 192.168.1.39, secondary 1.1.1.1 (owner report, 2026-12-02).
- On 2026-12-02 the Mac's Terminal showed the IPv4 DNS as 192.168.1.1 (the router) and an IPv6 DNS 2603:8082:d840:62::1. `nslookup doubleclick.net` used the IPv6 resolver and returned real addresses (192.178.128.x), so the ad domain was NOT blocked.
- Mac is on Automatic DNS (decision D94). Do not set any manual DNS.

Work in this order. Write results to the scratchpad as you go. Name every value you read.

Step 1, Mac DNS state (Terminal, read only)
  a. scutil --dns | grep -E "nameserver|if_index|flags" | head -30
  b. networksetup -getdnsservers Wi-Fi
  c. ipconfig getifaddr en0 ; ipconfig getv en0 (note the lease, if shown)
  d. Record: IPv4 DNS servers in use, IPv6 DNS servers in use, which one answers first.

Step 2, Resolution test (Terminal, read only)
  For each name: doubleclick.net, googleadservices.com, googlesyndication.com, adservice.google.com, apple.com, delta.com, example.com
  a. nslookup NAME                      (system resolver, as the Mac uses it)
  b. nslookup NAME 192.168.1.39         (AdGuard directly, IPv4)
  c. nslookup NAME 2603:8082:d840:62::1 (router IPv6, to show the bypass)
  Expected when working: ad names return 0.0.0.0 from 192.168.1.39 and from the system resolver; normal names return real addresses.
  Record each answer as a table: name | system | AdGuard IPv4 | router IPv6.
  If the system resolver returns a real address for an ad name, mark it FAIL (bypass). If 192.168.1.39 does not answer, mark "AdGuard not reachable from Mac" and continue.

Step 3, AdGuard UI, read only (Chrome, Claude in Chrome)
  Load the Chrome tools in one ToolSearch call (tabs_context_mcp, tabs_create_mcp, navigate, computer, read_page, get_page_text, javascript_tool, gif_creator is not needed). Work in a new tab and close it at the end.
  Open http://192.168.1.39:3001. If a login page shows, STOP this step (record "login required"). Otherwise record:
  a. Dashboard: protection status (on/off), DNS queries today, blocked count, block percentage, and whether any query shows a client name for the Mac and the iPhone.
  b. Filters > DNS blocklists: each list, enabled or not, and its rule count. Expected: AdGuard DNS filter on, AdAway Default Blocklist off. Any other enabled list is a finding.
  c. Filters > Custom filtering rules: count of user rules. Expected: none.
  d. Settings > DNS settings: upstream servers, DNSSEC state (expected OFF per D72), and any "Enable parallel requests" or fallback setting. Record them.
  e. Settings > DNS settings > Blocked services and Safe Search (Settings > General or Filters > Parental, wherever this version shows it): record Safe Search state. Expected OFF.
  f. Settings > Client settings: any per-client rules or exemptions. Record the list (IP or name only, no secrets).
  g. Query log: filter for the Mac's IP (from Step 1c) and for doubleclick.net. Record: did the Mac's queries appear at all? For doubleclick.net, was the status "Blocked" or "Allowed"? Record the client IP for each row. Take the count of queries from the Mac's IP in the last hour.
  h. Query log: also filter for the router's address 192.168.1.1 and for any client IP that is not the Mac. Record the distinct client IPs you see (the iPhone's IP is unknown; note any IP the owner recognises).
  Screenshots go to the scratchpad only, never to the repo.

Step 4, Router, read only (Chrome, same rules: no login typed)
  The router admin page is usually http://192.168.1.1 (the owner knows the make; if unsure, ask the owner in your reply instead of guessing). If a login page appears, STOP and record "login required". If it opens:
  a. Find the DHCP server / LAN page: the DNS server handed to clients (IPv4). Record the exact value(s).
  b. Find the IPv6 settings: the IPv6 DNS server (RDNSS) advertised to clients, if any. Record it.
  c. Find DNS settings: primary, secondary, and any "DNS relay / proxy" toggle. Record each value.
  Do not change anything, even if a field looks wrong.

Step 5, Ad-visible test (Chrome, optional)
  Open a public ad test page (for example https://ads-blocker.com/testing/ if it loads). Record what the page reports (ads loaded or blocked). If the page is unreachable, skip and say so. This is a visual check only. It does not prove DNS works, but it shows what the Mac actually sees.

Step 6, Owner checks to report back (do not do these yourself, list them for the owner)
  iPhone, with Wi-Fi on (not cellular):
  1. Settings > Wi-Fi > (i) > Configure DNS: should say Automatic; note the DNS server shown.
  2. Settings > [owner's name] > iCloud > Private Relay: note on or off. If on, a Private Relay bypass is likely.
  3. Settings > Wi-Fi > (i) > Limit IP Address Tracking: note on or off.
  4. Open Safari, visit the same ad test page as Step 5, note result.
  5. On the AdGuard query log, check whether the iPhone's queries appear. Record its IP if shown.

Output:
  a. Reply to the owner in under 20 lines: one line per step (Step 1 to 5), then the owner checklist, then the single most likely cause supported by the evidence, and what the owner should do next. Do not guess beyond the evidence.
  b. Write the full results to docs/sessions/2026-12-02-adguard-validation.md (tables, values, screenshots named by file; no secrets and no personal details; refer to the person as "owner").
  c. Commit with: "docs(session): AdGuard DNS validation from Mac (read only)" and push to main (Tier 1). Retry on network failure. If the push still fails, say so.
  d. Make NO changes to any other file. Make NO change to AdGuard, the router, the Mac DNS, or the iPhone.
  e. End the commit message with:
     Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>
```
