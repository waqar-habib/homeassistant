# HomeDeck setup plan (draft v0.1, 2026-12-08)

> **Deprecated (D185, 2026-12-30).** Paper replaced HomeDeck. Its daily check, notices and tests are removed.

Status: **approved 2026-12-08 (D108).** Pro bought and full design applied the same day (D109); the design in `tools/homedeck_design.py` supersedes section 4.
Sources: https://homedeck.pro/en/ (and `/en/legal/`, `/desktop/`), https://github.com/rodrigo-wa/homedeck at `7f3d55a` (v0.19.3, 2026-12-04).

## 1. Verdict
Go, as a short pilot. It fixes the two Homeframe problems: no boards or screens to learn (an HA area is a room), and single lamps, thermostats, the front door and the garage can all be controlled.

| | HomeDeck | Homeframe |
|---|---|---|
| Install | HA integration, a sidebar page | Separate add-on |
| Sign-in | Your HA login (and 2FA) | Its own accounts |
| Remote | Already works through `ha.thehabibfam.cc` | Own hostname + Cloudflare Access |
| Single lamps | Yes | Not as tiles |
| Locks | Control, unlock needs a second tap | View only |
| Claude can configure it | Expected yes, through its WebSocket API (untested) | No |

## 2. Cost
- Free: 4 rooms, 10 controls (lights, switches, fans, covers, climate, media, locks). Layouts: Grid, List.
- We need about 8 rooms and 22 controls, so **Pro: US$14.99 once** (or US$7.99 a year). Pro adds the phone ("Mobile") layout. 14-day refund.
- One licence per HA installation; unlimited phones and tablets. Checked online every 7 days, 30 days' grace.

## 3. Risks, and what we do about each

| # | Risk (from the code) | Action |
|---|---|---|
| 1 | Third-party code runs inside HA with full control. Project is 5 weeks old, one author, AI-written, 20 stars, 9 open issues | Back up first. Pin 0.19.3, no auto-update, I read the changes before each update |
| 2 | **A single tap opens or closes a cover, including the garage** | Turn on "Ask before switching" on the garage before any phone sees it; test checks it |
| 3 | Any signed-in HA user can change HomeDeck's settings (no admin check on save). "Who can see" only hides cards, it is not security | "Lock editing" on the tablet; daily check of the safety settings |
| 4 | Uploaded floor plans and room photos are served without sign-in (random file name) | Don't upload any |
| 5 | Pro sends licence key and installation ID to homedeck.pro; weather falls back to Open-Meteo with home coordinates if HA's weather is down | Accept |
| 6 | Source-available, not open source | Accept |
| 7 | Not stated as tested on HA 2026.12 | The pilot is the test |

Code review result: server code calls out only to the licence server; the built panel file references only homedeck.pro, Open-Meteo and plain links. No `eval`, no token access found. Release zip matches the repo's integration folder. Not done: rebuilding the panel from source, or a line-by-line audit of the interface code.

## 4. What shows (proposed)

| Room | Controls |
|---|---|
| Living Room | 4 lamps |
| Kitchen | ceiling |
| Master Bedroom | 3 lamps |
| Nursery | 3 lamps (Hatch left out) |
| Game Room, Guest Room, Study | 1, 2, 2 lamps |
| Outdoor | porch, driveway |
| Security | front door (second tap), garage (ask first), cameras optional |
| Climate | Upstairs, Downstairs |

Left out: **804 (offsite)**, Appliances, Routines (can add later), and the plug "auto update / auto off / LED" switches. Hidden inside HomeDeck, not in HA. "Turn all off" only touches lights.

## 5. Phases

| # | Step | Who | Owner time | Tier |
|---|---|---|---|---|
| 1 | Backup, add the repo in Marketplace, download 0.19.3, config check, **restart HA**, add the integration | Claude | 0 | 3 |
| 2 | Free pilot config: Living Room, Kitchen, Security, Climate (9 controls), garage protected, 804 out | Claude | 0 | 2 |
| 3 | Test on your iPhone at home: HA app, HomeDeck in the sidebar | You | 10 min | |
| 4 | Buy Pro in Settings → Plan; full rooms; Mobile layout | You buy, Claude configures | 5 min | 2 |
| 5 | Cellular check through `ha.thehabibfam.cc`. No Cloudflare change | You | 2 min | |
| 6 | Maham: HA app, HomeDeck as first screen | You | 10 min | |
| 7 | Kitchen tablet: point Kiosk Satellite at `http://192.168.1.36:8123/homedeck` (untested), lock editing, then make `820kiosk` non-admin | Both | 15 min | 2 |
| 8 | Retire Homeframe: remove its watch package first (or it alerts), delete the `home` Cloudflare route and Access app, uninstall the add-on. Glass Home too | Both | 10 min | 3 |

Pass for step 3: every lamp switches; the garage does not move on one tap; the front door does not unlock on one tap; thermostat change works (it counts as "your change", 3 h hold); you like it.

"Local first": steps 1 to 4 are tested on home Wi-Fi. Note that the page is reachable remotely, behind your HA login, from the moment it is installed.

## 6. Tests and notices (rules 10, 11)
Suite `tests/ha/suites/homedeck.yaml`: integration loaded, panel registered, garage still protected, 804 not in the rooms, editing choices intact. Daily self-test, notice only on failure.

## 7. Outcomes and rollback
- Best: on both iPhones the same day.
- Base: two sessions, some tidying of names and order.
- Worst: breaks on 2026.12 or Maham dislikes it. Remove the integration, delete it in Marketplace, restart (about 10 min); ask for a refund within 14 days.

## 8. Open questions
1. Front door and garage on HomeDeck? Recommended: yes, protected.
2. 804 left out? Recommended: yes.
