# Devices

Facts only. Unknowns are tracked in `docs/decisions.md` under Open and in `docs/issues.md`.

## Pi 5 (Home Assistant)
- Hardware: Raspberry Pi 5, 8 GB RAM, SD card
- OS: Home Assistant OS 2026.10.2
- Address: 192.168.1.36
- Role: Home Assistant, Claude Terminal add-on, ha-mcp add-on, `/config` linked to GitHub
- Planned: cloudflared add-on for remote access (D6)
- Dashboard: Paper (HomeDeck deprecated 2026-12-30, D185). Homeframe retired 2026-12-12 (D124): add-on, `home.thehabibfam.cc` route, DNS and Access app removed
- Break-glass: HA OS cannot run Raspberry Pi Connect. Route is iPhone, Raspberry Pi Connect to networkpi, then SSH to the Pi 5's SSH add-on over the LAN. Second route: HA web terminal through the Cloudflare URL

## networkpi (always-on backend)
- Hardware: Raspberry Pi 3B+, wired Ethernet
- OS: Raspberry Pi OS Lite 64-bit, Debian 13.5 (trixie), aarch64, zram swap
- Hostname and user: `networkpi`
- Address: 192.168.1.39 (confirmed in Raspberry Pi Connect's remote terminal)
- Memory: 905 MB total, 151 MB used and 753 MB available at idle, 904 MB zram swap
- Storage: SD card, `lsblk` reports 29.1 GB (root partition 29 GB, 2.8 GB used, 25 GB free). The owner expected 64 GB, see I2
- Remote access: Raspberry Pi Connect (iPhone-capable)
- Planned services (D7, D8):
  - AdGuard Home (DNS and ad blocking), after the router check in I1
  - Claude Code CLI in tmux under systemd, with `/remote-control` so sessions show in the Claude iOS app
  - Samba share as Home Assistant's backup location
  - Uptime monitoring and alerts for HA, networkpi, DNS, and internet
- Not planned: Home Assistant itself (RAM)

## Hatch Rest (Baby Noor's Rest), nursery
- Manufacturer: Hatch, model RestIot, sw 7.1.645
- Integration: `ha_hatch` (official HA integration), device area Nursery
- Exposes: a light (`light.nursery_hatch_light`), a clock light (`light.nursery_hatch_clock`), a media player (sound machine), a Wi-Fi sensor, battery and charging sensors, a toddler-lock switch, and scenes (brahms lullaby, brown noise, white noise)
- Apple Home: not bridged as of 2026-10-30. The HomeKit Bridge filter (`domain: light`) would expose the two lights after a bridge reload (Tier 3, not approved)
- Detail: `docs/entities.md`, section Hatch

## Areas (2026-10-30)
- Nest thermostats (Matter): downstairs in Living Room, upstairs in Game Room. Owner's answers. Their switch and sensor entities inherit the device area.
- Milo's Poop Can (Litter Robot 4): Laundry. Owner's answer: Laundry stays.
- Hatch: Nursery.
- Weather, sun, backup, updates and to-do entities with no room: General. Owner's answer: General stays. Detail in `docs/entities.md`.

## Network
- Router: Spectrum SBE1V1R, managed through the My Spectrum app. DHCP reservations exist for the critical devices. Custom DNS unverified (I1)
- Clients seen in the My Spectrum Services list (partial, the screenshot ends at networkpi): Google Nest Thermostat (2), Rain Bird Sprinkler, Home Assistant-WiFi, Home Assistant-Eth, LG Washer, LG Dryer, LG Refrigerator, Chamberlain myQ, Brother Printer, Amazon Ring, networkpi. Bulbs, plugs and other devices were not captured
- Backup size: 254 MB automatic, 260 MB manual (2026-10-23)
