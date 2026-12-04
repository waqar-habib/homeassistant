# Voice plan: HA voice alongside Siri (draft v0.5, 2026-12-04; U1 and V0a built)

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
6. Pilot pass: at least 9 of 10 wakes at 3 m in a normal voice, at most 1 false wake a day over 7 days (wake word diagnostics on), 0 cross-triggers with Siri.
7. Owner leaning (2026-12-04): "Hey Luna" or "Luna"; decides after seeing what comes naturally to Maham. "Hey Luna" (all three engines) and "Ok Luna" (vsWakeWord) are built in. "Luna" on its own is not built in: it needs a custom model, and a one-word, two-syllable wake word false-triggers more often.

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
- V2 Ask pipeline (optional, detailed below in "V2 detail: LLM agent", draft v0.3): second wake word on Kiosk Satellite → open STT → LLM agent with local intents first. Record cost.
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

## V2 detail: LLM agent (draft v0.3, 2026-12-04, D99)
Chosen after the Vatra add-on was rejected (D99). Nothing is built yet. Installing the integration and creating the pipeline is Tier 2. The API key is a credential, so it is Tier 3.

### Design
1. **Two assistants on each satellite.**
   - Wake word 1 → "Home (local)": Speech-to-Phrase + built-in intents + Piper. Unchanged from V0: fast commands.
   - Wake word 2 → "Ask": open STT → LLM agent with "Prefer handling commands locally" ON → Piper.
2. **Why open STT for "Ask":** Speech-to-Phrase only recognises the phrases it was trained on, so a free question never reaches the LLM. "Ask" needs Whisper or a cloud STT.
3. **Safety boundary = the Assist exposure list.** The official LLM integrations act only through the Assist API, on exposed entities. The same list as V0 applies (I95 clean-up first): no locks, no garage cover, no appliances. For status questions, expose read-only sensors instead of actuators: `binary_sensor.general_garage_door_door_open`, `binary_sensor.living_room_front_door_current_status_of_the_door`, the prayer-time sensors, and indoor temperatures.
4. **What leaves the house:** the transcript text, plus the names, areas and states of the exposed entities. Audio stays local if Whisper is used.

### Options
| Layer | Recommended | Alternatives | Notes |
|---|---|---|---|
| LLM | Anthropic (official integration), `claude-haiku-5-5` | `claude-sonnet-5-5` (smarter, about 20x the price); Google Gemini (one key for STT, TTS and LLM); OpenAI | Haiku 5.5 costs $0.10 per 1M input tokens and $0.50 per 1M output tokens (prompts up to 100K). Needs an API key from the Anthropic Console; a Claude subscription is not an API key |
| STT ("Ask") | Whisper app, local | OpenAI or Gemini STT (cloud, audio leaves the house) | Whisper small-int8 on a Pi 5: about 2 to 4 s (secondary source, to be measured). Cloud only if Whisper fails the accent and name test |
| TTS | Piper (V0) | Gemini or OpenAI TTS | Same voice for both assistants |
| Wake word 2 | "Hey Jarvis" if wake word 1 is a Luna word | owner choice | Both are built in on all three engines; run the Siri cross-trigger test for both |

### Cost estimate (Haiku 5.5, assumptions shown)
Assumptions: about 40 exposed entities after I95. Each LLM call is about 5k input tokens (prompt, entities, tools) and is made about twice per request (a tool round trip), with about 300 output tokens per request.
| Case | LLM requests per day | Per month |
|---|---|---|
| Best | 3 | about $0.10 |
| Base | 10 | about $0.35 |
| Worst | 30 | about $1.10 (Sonnet 5.5 at the same volume: about $20) |
Set a monthly spend limit in the Anthropic Console (for example $5).

### Latency (expected, to be measured in the pilot)
Wake word 2 → Whisper 2 to 4 s → local intent check (under 0.5 s) → LLM about 1 to 3 s with the tool round trip → Piper about 0.5 s. Total: best 4 s, base 5 to 7 s, worst over 10 s. Community reports show "Prefer handling commands locally" sometimes adds delay or misroutes follow-up turns. The pilot measures this.

### Steps
1. V2a (Tier 2, after V0 and I95): add the Anthropic integration with an owner-created key (owner GREEN LIGHT for the credential). Create a conversation agent with Assist control on and "Prefer handling commands locally" on. Create pipeline "Ask" with no STT yet. Test by typing in the Assist dialog on the iPhone: 20 questions plus 10 commands.
2. V2b (Tier 2): install the Whisper app; add it to "Ask"; set Kiosk Satellite wake word 2 to "Ask". One week in the kitchen.
3. Pass criteria:
   - at least 18 of 20 questions answered correctly;
   - commands still handled locally (visible in the debug view);
   - median reply time under 7 s;
   - zero actions on unexposed entities;
   - cost under $2 per month.

### Rollback
Delete the "Ask" pipeline and the wake word 2 assignment; remove the integration; revoke the key in the Anthropic Console. "Home (local)" is not touched.

## Upgrade proposal v0.4 (2026-12-04): prayer questions and the nickname playlist
Owner pain point: "How much time is left for Dhuhr?" and "Is it time for Maghrib?" Siri cannot answer these, and it cannot play a playlist named after our daughter's nickname. **Verdict on v0.3 alone: not reliable.**
- It only listens at the kitchen kiosk.
- The prayer sensors are UTC timestamps (`sensor.living_room_adhan_*_prayer`; Isha already shows tomorrow's UTC date), so the LLM would have to convert time zones and subtract.
- Whisper can mishear prayer names.
- Music is not covered.

1. **U1, prayer answers computed in HA ($0, Tier 2, can ship before V0).** New package `packages/prayer_voice.yaml`:
   - template sensors for the current prayer, the next prayer, minutes left, and a ready-made sentence, all in local time;
   - one sentence-trigger automation with name variants (Dhuhr/Zuhr/Duhr, Asr/Asar, Maghrib/Magrib, Isha/Esha, Fajr/Fajar) and phrases such as "how much time is left for {prayer}", "is it time for {prayer}", "when is {prayer}", "what's the next prayer".
   It reads the prayer sensors only and does not touch the adhan automations. Speech-to-Phrase learns sentence triggers (fixed lists, no wildcards). "Prefer local" answers it before the LLM, so these questions cost $0. The sensors are exposed so the LLM can answer odd phrasings from ready numbers.
2. **U2, whole-house reach through Siri ($0).** A Siri Shortcut on both iPhones ("Prayer time", optionally "Time for Dhuhr" and so on) uses the HA Companion app's Assist action with fixed text and speaks the reply. Works on iPhone and Apple Watch. On a HomePod it needs a test: there is an unconfirmed report that HomePod mini on audioOS 26.4 no longer runs custom shortcuts. Fallback: the shortcut calls a webhook and HA plays the reply as TTS on that HomePod.
3. **U3, LLM instructions.** The agent's custom instructions get a glossary (prayer names and spellings, household names, the daughter's nickname), a rule to use the prayer sensors' minutes and never compute times itself, and one-sentence answers.
4. **U4, nickname playlist (Siri side, $0).** A Siri Shortcut with an easy-to-say name runs "Play Playlist" on that playlist, or the playlist gets a phonetic name. HA cannot play Apple Music playlists on HomePods today. Music Assistant 2.7 (AirPlay 2 + Apple Music) is parked because of reports of HomePods not showing up and of Siri losing control.
5. **Cost cap.** No change: Haiku 5.5 with a $5 monthly Console limit. Prayer questions never reach the LLM.

## Goal and direction v0.5 (2026-12-04, D100)
**Owner goal:** one low-friction way for Waqar and Maham to ask the house almost anything, from anywhere, and get a reliable answer, so small questions don't mean finding and unlocking a phone. Prayer questions are one example, not the scope.

1. **Entry point first: "Hey Siri, ask home".** A Siri Shortcut on both iPhones and Watches dictates the question, sends it to HA Assist (pipeline "Ask" through the Companion app's "Assist in app" action, which can choose the pipeline; to verify) and speaks the answer. Siri already listens wherever the phones and Watches are. HomePods are to be tested. The kiosk wake word becomes the second way in. This moves V2 ahead of any satellite hardware. Expected friction: two steps ("ask home", then the question) and about 5 to 8 s; test whether a one-shot phrase works.
2. **Pick the model by reliability, with a cap.** Run the V2a test card on `claude-haiku-5-5` and `claude-sonnet-5-5`. Choose the cheapest model that passes at least 90%. At 10 questions a day: about $0.35 a month on Haiku, about $7 on Sonnet; at 30 a day: about $1.10 or about $20. Console spend limit $10 a month.
3. **General knowledge.** Turn on the integration's web fetch option for questions outside the house (the web search options are not yet verified on the official page). They cost more tokens; the spend limit covers that.
4. **Household context.** The agent's instructions cover who's who, rooms, prayer method, routines and nicknames, plus "answer in one sentence" and "say you don't know rather than guess". They are stored in HA's agent settings, not in this public repo.
5. **Promote loop.** Once a month, a 10-minute review of the Assist debug history. Frequent questions become deterministic local answers (like U1), so they are instant and cost nothing. Failures become instruction fixes. The LLM handles the long tail.
6. **Division of labour (D98).** Siri keeps timers, alarms, calls, messages, reminders and music. HA + Claude take house state ("is anything left on?", "did the garage close?"), prayers and general questions.
7. **Guardrails unchanged.** The exposure list is the limit: no locks, garage or appliances. A spend limit is set.

**Order:** U1 prayer package → V0 exposure clean-up → V2a (integration, "Ask" pipeline, "Ask home" Shortcut, 30-question test card across house state, prayers, general knowledge, time zones and conversions, plus one week of real use) → kiosk wake word 2 with Whisper later.

## Build status (2026-12-04)
1. **U1 built** (merge `1fda832`): `packages/prayer_voice.yaml`, `custom_templates/prayer_voice.jinja`, `sensor.next_prayer`, daily self-test at 03:15. Tests `prayer_voice` 27/27.
2. **V0a built:** exposure cleaned to 36 entities (`docs/voice-exposure.md`); Speech-to-Phrase and Piper apps installed; pipeline "Home (local)" (Speech-to-Phrase, built-in agent, Piper `en_US-lessac-medium`) is preferred; `packages/voice_watch.yaml` sends engine down/back notices. Tests `voice_v0` 14/14, including Piper to Speech-to-Phrase voice round trips that check the spoken answer.
3. **Not done in V0a:** entity map P1 to P3 (waiting for the owner's 8 decisions); HomeKit Bridge include list (I94, Tier 3).
4. **Next:** U2 (Siri Shortcut "prayer time", HomePod test), the kiosk pilot V1 after "kiosk added", then V2a (needs the API key GREEN LIGHT).
