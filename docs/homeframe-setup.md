# Homeframe setup: phones, tablet, TV and remote access (D104, M24)

Owner GREEN LIGHT 2026-12-05: "GREEN LIGHT to set up Cloudflare + Homeframe."
Kiosk Satellite stays the tablet's main app; Homeframe is only the page it shows. Homeframe v0.2.0 runs as an HA add-on on the Pi 5. Screens use port **8095** (TV app 8520). Its admin also opens from HA's sidebar.

Who does what: **Pi 5** = Claude on the Pi 5 (prompt `docs/prompts/pi5/2026-12-05-homeframe-golive.md`). **You** = steps in a browser or on a device. Do the parts in order.

## Part A. Pi 5: get it ready (about 10 min)
Pi 5 checks the add-on, updates it to 0.2.0, makes the backup `pre-homeframe`, starts it and tells you the port. If Music Assistant already uses 8095, Homeframe picks another port and the Pi 5 tells you which one. Use that port everywhere below.

## Part B. You: guided setup in Homeframe (about 15 min)
1. HA sidebar → **Homeframe** (or Settings → Apps → Homeframe → Open Web UI).
2. Follow the guided setup. It connects to HA by itself.
3. **Rooms & people → Accounts:** an admin account for you, and an Adult account for Maham. Use strong passwords: Homeframe has no two-factor of its own (Cloudflare Access in Part C covers that).
4. **Settings → Network (& sign-in):**
   - Names this server answers to: add `home.thehabibfam.cc`.
   - Home network: `192.168.1.0/24`.
   - Reverse proxy address: the address the Pi 5 gives you (the Cloudflared add-on's internal address). **Important:** without it, visitors from outside look like they're on your home network.
5. Leave Features → **AI assistants** off for now (Part F).

## Part C. Cloudflare: Access first, then the address (about 10 min)
Same Cloudflare account as `ha.thehabibfam.cc`. **Do step 1 before step 2**, so the address never goes live without a lock on it.
1. **Zero Trust → Access → Applications → Add → Self-hosted.**
   - Name `Homeframe`, domain `home.thehabibfam.cc`.
   - Policy `Household`: Allow, Include **Emails**: your email and Maham's.
   - Login method: **One-time PIN**. Session duration: **1 month**, so the phones rarely ask.
2. **Networks → Tunnels → `ha-pi5` → Routes (formerly Public Hostname) → Add:**
   - Subdomain `home`, domain `thehabibfam.cc`, type **HTTP**, URL `192.168.1.36:8095`.
   - This works the same way as the existing `ha` route, which points at `192.168.1.36:8123`.
3. Tell the Pi 5 "Cloudflare done". It checks that the address asks for the Cloudflare PIN and doesn't show Homeframe directly.

## Part D. Pi 5: verify, tests, failure notice
The Pi 5 checks the add-on and both addresses, adds the `homeframe` test suite and runs it (you get the build notice). It also adds a notice that fires when Homeframe stops (CLAUDE.md rules 10 and 11).

## Part E. You: the screens
1. **iPhones (yours, then Maham's):**
   - In Safari open `https://home.thehabibfam.cc`.
   - Enter your email and the PIN Cloudflare emails you, then sign in to Homeframe.
   - Tap Share → **Add to Home Screen**.
   - The same icon works at home and away. There's no iOS app; this is how it's meant to run.
2. **Living room TV (Onn, Google TV):**
   - On the Onn box: Settings → System → About, tap **Build** 7 times to turn on developer mode. Then Developer options → turn on **USB debugging** and **Wireless debugging**.
   - In Homeframe: **Screens → Add a screen → TV** and follow the steps. Homeframe installs its TV app over the home network. Your usual Google TV home screen stays installed.
3. **Kitchen tablet (Redmi Pad): Kiosk Satellite is the main app and stays in charge** (owner, 2026-12-05):
   - In Homeframe: **Screens → Add a screen → a browser screen** for the kitchen, with a board for it. Copy the screen's address.
   - In **Kiosk Satellite**: set that address as its page (its default dashboard / custom page).
   - Don't give Homeframe Kiosk Satellite's remote admin password, and don't install Homeframe's tablet app. Homeframe can't change the page, turn the screen off or pop things up on the tablet. Kiosk Satellite keeps voice, screen and wake.

## Part F. Later: Claude and Homeframe's MCP server
Homeframe has a built-in MCP server. In v0.2.0 it can **read** boards, rooms and screens, and send messages and list items. It **cannot add or move tiles yet** (Homeframe's docs list that as a follow-up). So for now you build the boards and Claude reads them and suggests changes. Turning it on: Features → AI assistants → on; Settings → API and assistants → new key with only the `read` scope. The key goes into Claude's local settings, never into the repo.

## If something goes wrong
1. **Phone control right now:** **Lights** (`/lights-basic`) in the HA app always works. Glass Home 2.0 also stays for about a week.
2. **Remote address problem:** delete the `home` route in Cloudflare (one click). HA's own address isn't touched.
3. **Homeframe problem:** stop the add-on. Full undo: restore backup `pre-homeframe`.
