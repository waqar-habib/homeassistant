# Voice plan: HA voice alongside Siri (draft v0.2, 2026-12-04)

**Pivot (owner, 2026-12-04, D98): Siri stays.** HA voice runs next to Siri; it does not replace it. Siri is removed only if an HA assistant is proven fully functional and smarter than Siri, and Maham no longer depends on "Hey Siri". V4 (Siri off) is parked. The HomeKit Bridge stays (I94 still needs its include list narrowed).

Earlier direction (v0.1, superseded): voice fully managed by Home Assistant, no external bridges. Draft until GREEN LIGHT.

## Wake word (owner step 1, checked 2026-12-04 in the Kiosk Satellite repo)
1. Yes: HA voice uses its own always-listening wake word, on the device, like "Hey Siri" (works with the screen black and in the background). Each Kiosk Satellite has Wake word 1 (Assistant 1) and Wake word 2 (Assistant 2).
2. Built in, by engine:
   - vsWakeWord (default): Hey Jarvis, Hey Luna, Hey Alfred, Hey Vesta, Hey Mycroft, Hey Home Assistant, Alexa, Ok Nabu, Ok Computer, Ok Nova, Ok Luna, Ok Vesta.
   - microWakeWord (the ESPHome format, shared with Voice PE-class speakers): Hey Jarvis, Hey Luna, Hey Mycroft, Hey Home Assistant, Okay Nabu, Okay Computer, Alexa, Hey Baby.
   - openWakeWord: Hey Jarvis, Hey Luna, Hey Mycroft, Hey Rhasspy, Home Assistant, Ok Nabu, Okay Computer, Alexa.
3. Custom phrase: possible. Train a model (openWakeWord notebook with synthetic voices, or the microWakeWord trainer) and add it on the kiosk (Settings > Voice Satellite > Wake Word > Custom Models). ESPHome speakers take microWakeWord models only.
4. Coexistence rule: the HA wake word must not sound like "Siri" or "Hey Siri", and Siri must not fire on it. Test: say "Hey Siri" 10 times near the kiosk, expect 0 HA wakes; say the HA word 10 times near a HomePod, expect 0 Siri wakes.
5. Recommendation: "Hey Jarvis" as Wake word 1 (all three engines, most-used model, no sound overlap with Siri). Backup: "Hey Luna". Avoid "Alexa" (guest Echo devices) and "Hey Home Assistant" (5 syllables).
7. Owner leaning (2026-12-04): "Hey Luna" or "Luna"; decides after seeing what comes naturally to Maham. "Hey Luna" (all three engines) and "Ok Luna" (vsWakeWord) are built in. "Luna" on its own is not built in: it needs a custom model, and a one-word, two-syllable wake word false-triggers more often.
6. Pilot pass: at least 9 of 10 wakes at 3 m in a normal voice, at most 1 false wake a day over 7 days (wake word diagnostics on), 0 cross-triggers with Siri.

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
- V4 Siri off (Tier 3): **parked by D98.** Only reopened by the owner once HA voice is proven better than Siri. Kept for reference: move Siri habits (Noor's Bedtime) to Assist; audit Apple Home automations; HomeKit Bridge to a short list, then remove; decide the `Front Door` accessory; optionally remove Apple Home from the Matter fabrics. iPhones keep voice through the HA Companion app (Assist button or Shortcut, Watch). HomePods stay as adhan speakers or are retired later.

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
