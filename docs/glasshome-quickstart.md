# Glass Home: quick start (phone)

MVP of 2026-12-05 (D103). Two dashboards, both in the HA app and at `https://ha.thehabibfam.cc`, at home or away:

| Dashboard | Address | What it is |
|---|---|---|
| **Glass Home** | `https://ha.thehabibfam.cc/glass-home/home` | The main dashboard: glass style, favourites, rooms, scenes, climate, weather |
| **Lights** (safety net) | `https://ha.thehabibfam.cc/lights-basic/lights` | Plain HA cards, no custom code. Always works, even if Glass Home breaks after an update |

## 1. Open it (30 seconds)
1. Open the **Home Assistant app** on the iPhone (same login and 2FA as before).
2. Tap the **menu (☰)** at the top left. You should see **Glass Home** and **Lights** in the sidebar.
3. Tap **Glass Home**.

Not in the sidebar? The Pi 5 hasn't finished the go-live yet. Check for the "Glass Home dashboard" build notice on the phone.

## 2. Make it the phone's default (1 minute)
1. In the HA app, tap your **profile** (your name, at the bottom of the sidebar).
2. Under **Dashboard**, pick **Glass Home**. This applies only to this phone; Maham's and the kiosk keep their own.
3. Now the app opens straight onto Glass Home.

## 3. Using it
1. **Home page:** the weather and the date at the top. Below them are your 4 favourites (Waqar's lamp, Maham's lamp, Nursery lamp, Living floor lamp). Tap a favourite to switch it on or off. Swipe sideways for more pages.
2. **Bottom bar:** expect **Home, Lights, Climate** and **Settings** at the end. Media, Security, Energy and Plan are switched off, so they're hidden. (The exact layout comes from Glass Home itself; this MVP hasn't been seen on a real phone yet.)
   - **Lights:** room switches for Master, Nursery and Living Room; **All on / All off** (indoor only); and two scene buttons (**Bright** = all lights on, **All off**).
   - **Climate:** the Downstairs thermostat.
   - **Rooms** (`/glass-home/rooms`, linked from the Home page): every light in each room, including Kitchen, Upstairs and Outdoor; the Upstairs thermostat is under Upstairs.
3. **Brightness:** open the light (tap its name or icon area, depending on the card) for the slider. If a card doesn't respond the way you expect, use **Lights**: tap = on/off, **long-press = brightness**.
4. **Night use:** open the app, tap the favourite. Two taps, no Siri.

## 4. What's left out on purpose
- **Front door lock, garage, 804, cameras:** not on the phone dashboard yet. Access controls wait for your decision (D60, D35). They're still in the HA app under Settings → Devices.
- **Hatch, sprinklers, appliances:** left out to keep it simple.
- **Glass Home's Settings page can't save.** The dashboard is file-based so it lives in git. Tell Claude what to change instead; changes go in `glasshome/config.yaml`.

## 5. If something is wrong
1. **A light is missing or misnamed:** tell Claude its name; it's a one-line change.
2. **"Set up" box on a card:** that setting is missing. The **Setup** page (`/glass-home/setup`) names it.
3. **Glass Home blank or "Configuration error":** use **Lights** and tell Claude. Rollback is ready (backup `pre-glasshome-mvp`).
4. **Looks plain, not glassy:** card-mod is missing. It still works; Claude installs card-mod.

## 6. Feedback for round 2
Write down while you use it: what you reach for that isn't there, what takes more than 2 taps, and what's confusing. Claude turns that list into the next iteration.
