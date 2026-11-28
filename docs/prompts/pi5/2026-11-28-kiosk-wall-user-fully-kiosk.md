# Prompt: Kiosk tablet, wall user and Fully Kiosk integration (D93)

Target: pi5
Date: 2026-11-28
Tier: 3 (new HA user, new integration). Steps 0 and 1 are Tier 0.
GREEN LIGHT: yes, 2026-11-28 (owner, in chat), for exactly two actions: (1) create the wall user, (2) add the Fully Kiosk Browser integration. Nothing else. No dashboard work (the owner is building it), no automations, no ADB, no router or network change, no `kiosk-mode` install.

Context: Redmi Pad 2, model 25040RP0AL, on a counter in landscape, front camera uncovered. Fully Kiosk Browser Plus runs on it. The owner does the tablet steps and types every password in a UI, never in chat or the repo.

```
Read HANDOFF.md, docs/issues.md (I84) and docs/decisions.md D93. Never print secrets. Entity IDs only from ha-mcp or docs/entities.md. One change at a time; stop on any failed check.

Step 0 (Tier 0) Read only.
- HA version, `ha core check` clean, existing users (ha-mcp or `ha`; if the user list is unreadable, say so, I42).
- Step 2 (wall user) does NOT need the tablet. Do it first. Step 3 needs the tablet IP (DHCP reservation) and Fully Kiosk Plus with Remote Admin on (local network only). Those two steps happen ON the tablet and in the router; the Pi 5 cannot install or configure Fully Kiosk. If they are not confirmed by the owner, do steps 1, 2 and 4, skip step 3 and say so.

Step 1 (Tier 2) Backup: `ha backups new --name "pre-kiosk"`. Confirm it exists.

Step 2 (Tier 3) Wall user.
- Display name "Kiosk", username `wall`, NOT admin. If the owner can set "Can only log in from the local network" in advanced mode, recommend ON.
- ha-mcp may not create users. If it cannot, give the owner the UI path (Settings, People, Users, Add user) and wait. The owner types the password in the UI.
- Verify: the user exists, is not admin, not owner. Do not set a default dashboard (owner is building it).

Step 3 (Tier 3) Fully Kiosk Browser integration.
- Owner adds it in Settings, Devices and services, Add integration, Fully Kiosk Browser: host = tablet IP, password = Remote Admin password (typed by the owner in the UI). Use ha-mcp only to start or verify the flow, never to carry the password.
- Verify via ha-mcp: device online, list its entities (battery level, plugged in, screen, brightness, screensaver, motion if present, any screenshot image). Record IDs in docs/entities.md addendum. No restart should be needed.

Step 4 Report and stop.
- Write docs/sessions/2026-11-28-kiosk-wall-user.md, update HANDOFF.md, docs/issues.md (I84), docs/milestones.md (M17). Commit docs(session) and push.
- Ask the owner which smart plug powers the tablet; the battery automation (restart-safe, numeric_state triggers, no delays; default on below 30%, off at 80%, notice below 15%) is built next from the entities listed. Do not build it in this run.
```
