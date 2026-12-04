# Voice plan: HA-managed voice, Siri phased out (draft v0.1, 2026-12-04)

Owner direction (2026-12-04): move to voice fully managed by Home Assistant, no external bridges, many voice devices around the house instead of two HomePods. Supersedes the decision rule in `docs/voice-feasibility.md` (Apple Home as front end) once approved. Draft until GREEN LIGHT.

## Facts (checked 2026-12-04)
1. Only Assist pipeline: "Home Assistant" (preferred), agent `conversation.home_assistant`, no STT, no TTS, no wake word (I99).
2. Assist exposure: 72 entities, including appliances, sprinklers and stale entries (I95).
3. Apple Home paths today: HomeKit Bridge `HASS Bridge:21064` (all lock, climate, switch, light); separate HomeKit accessory `Front Door` (lock domain, accessory mode); Matter multi-admin: the Leedarson plugs (and likely the Nests and the Kasa porch) are also on the "Apple Home" fabric, so Siri reaches some devices directly, not only through the bridge.
4. Matter devices checked use Wi-Fi, not Thread, so no HomePod border-router dependency was found.
5. HomePods are also the adhan speakers through the `apple_tv` integration. That path is not Siri and keeps working.
6. HomePods cannot be HA voice satellites.

## Architecture
Device wake word → HA pipeline: STT → conversation agent → TTS → back to the device. Satellites in an area answer "turn off the lights" for that area only (area-aware). HA settles duplicate wake words between satellites.

| Layer | Pick | Why |
|---|---|---|
| STT, fast home commands | Speech-to-Phrase (app) | Local, under 1 s on a Pi, trained on exposed entity, area and floor names; home commands only |
| STT, open sentences (optional) | Whisper (app) or HA Cloud | Whisper: local, about 2 to 4 s on the Pi 5. Cloud: fast, paid |
| Agent | Built-in Assist intents | Deterministic, local. Optional LLM (Claude) only on a second assistant, prefer local intents on |
| TTS | Piper (app) | Local. Google Translate TTS exists but is cloud |
| Satellites | Kiosk Satellite (kitchen tablet) first; then HA Voice PE or similar per room | Kiosk Satellite: two assistants and two wake words per device |

## Phases
- V0 Ready (Tier 2): clean up Assist exposure (lights, room and floor groups, thermostats, routine switches; no locks, garage or appliances); entity map P1 (+ P3 or at least names and aliases, because Speech-to-Phrase learns from names); install Speech-to-Phrase + Piper; new pipeline "Home (local)", preferred.
- V1 Kitchen pilot (1 week): Kiosk Satellite voice on, device in the room area with the screen and LED entities overridden to System and not exposed (I100). Test card of 20 commands, both voices. Pass: at least 18 of 20 understood, reply under 2 s, zero wrong-room actions.
- V2 Open questions (optional): second wake word on Kiosk Satellite → Whisper or Cloud pipeline, optionally Claude as agent. Record cost.
- V3 More rooms: one satellite per room, starting with Living Room and Master. Satellites in the room area; volume and night mute schedule; Nursery without a mic unless the owner wants one.
- V4 Siri off (Tier 3): move Siri habits (Noor's Bedtime) to Assist; audit Apple Home automations; HomeKit Bridge to a short list, then remove; decide the `Front Door` accessory; optionally remove Apple Home from the Matter fabrics. iPhones keep voice through the HA Companion app (Assist button or Shortcut, Watch). HomePods stay as adhan speakers or are retired later.

## Safety rules for voice
1. Never expose locks, garage or appliances directly. Expose one-way scripts only ("lock up": lock + close garage). No unlock or open by voice.
2. Every satellite sits in a room area; its own non-sensor entities are overridden to System and not exposed.
3. A wrong-room action in a test sets the phase back.

## Open owner questions
1. Speech engine (Speech-to-Phrase + Piper recommended).
2. Satellite hardware budget and rooms.
3. What the `Front Door` HomeKit accessory is for.
4. Maham's habits: Siri phrases she uses daily.
5. Keep or retire the HomePods (adhan quality).
