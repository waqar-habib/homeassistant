Target: pi5 (Claude Terminal, the session that edits /config and has ha-mcp)
Date: 2026-12-17
Tier: 0 to start (read-only catch-up). Entity and config changes during the walkthrough follow the normal tiers.
GREEN LIGHT: not needed to start. None given for any change yet.

```
cd /config && git pull. Follow the session protocol (HANDOFF.md, open issues, decisions, milestones, newest three session notes).

Task: resume the "Kiosk Satellite setup" backlog item with the owner, settings by settings, on the Redmi Pad 2 kiosk tablet.

1. Read docs/kiosk-satellite-setup-plan.md in full (the plan, findings, walkthrough order, open decisions). It was drafted from a full read of the Kiosk Satellite docs; do not re-read all of them. Fetch a single page from raw.githubusercontent.com/jxlarrea/kiosk-satellite/HEAD/docs/<name>.md only when you need exact wording for the setting in front of us.
2. Also read: D93, D97, D98, D125, D126 in docs/decisions.md; I100, I104, I126 in docs/issues.md; docs/sessions/2026-12-16-meross-kiosk-plug.md; docs/sessions/2026-12-04-kiosk-satellite.md; packages/kiosk_charging.yaml.
3. Tier 0 live check with ha-mcp, then report in 6 lines or fewer:
   a) Is the Kiosk Satellite ESPHome device in HA? Name, area, entity list (screen light, motion, battery, charging, update, etc.). If it is not there, say so.
   b) Current state of switch.kiosk_charger, sensor.kiosk_battery_level, and the last trace of automation.kiosk_charging_keep_battery_30_to_80 (did the 80% off path fire? the 30% on path?).
   c) Which kiosk entities are exposed to Assist or the HomeKit bridge (I100). Read only.
   d) Whether the update entity shows a newer Kiosk Satellite version.
   Never read secrets.yaml or .storage. Change nothing.
4. Then ask the owner the 4 open decisions in the plan (token, night motion wake, analytics, motion snapshots) and start at walkthrough step 1: ask him to read out the tablet's Settings > Device > Permissions Manager and Kiosk Satellite Service pages, and the app version. Go one settings page at a time, with a recommended value and the reason, and wait for the owner after each page.
5. Rules: the owner taps settings on the tablet; you cannot. Any HA-side change (entity area, rename, exclusion, exposure, automation) is Tier 2 with a backup first and `ha core check`; anything touching the charging rule, restarts, tokens, users or the HomeKit bridge is Tier 3 and waits for GREEN LIGHT. Never ask the owner to paste a token or password into chat; he types them on the tablet or in the HA UI. Kiosk Mode and Home Launcher come last. Keep "Administrator" and "Local access only" as recorded in HANDOFF (admin on during setup, turn off when done).
6. Per the session protocol, write docs/sessions/2026-12-17-kiosk-satellite-setup.md with the settings agreed, rewrite HANDOFF.md, update docs/issues.md (I100, I126) and commit docs to main when we stop.
```
