# 2026-12-04 Voice LLM agent, draft v0.3 (Pi 5, read only)

## Done
1. Owner rejected the Vatra add-on and chose to explore alternative 3 (D99).
2. Designed the V2 "Ask" pipeline. It is in `docs/voice-plan.md`, section "V2 detail: LLM agent" (voice plan v0.3):
   - two assistants on each satellite;
   - open STT on the second one, because Speech-to-Phrase cannot pass free questions to an LLM;
   - the Assist exposure list is the safety boundary, with read-only door, garage and prayer-time sensors exposed instead of actuators;
   - Anthropic `claude-haiku-5-5` recommended (about $0.35 a month in the base case);
   - Whisper local recommended for STT;
   - steps V2a (typed test) and V2b (kiosk wake word 2), with pass criteria and rollback.
3. Sources checked: HA Anthropic, Gemini and OpenAI integrations; "Prefer handling commands locally" behaviour and community bug reports; Speech-to-Phrase and Whisper latency on a Pi. Pricing comes from the Anthropic model table (cached 2026-11-03).
4. No HA change.

## Blockers
V0 first: the I95 exposure clean-up (otherwise the LLM can reach the oven and other appliances) and I99 (no STT or TTS).

## Resume point
1. Owner decisions: LLM provider and model; STT (Whisper or cloud); wake word 2; monthly spend limit; GREEN LIGHT for V0, then V2a (the API key is a credential, Tier 3).
2. Claude next after the GREEN LIGHT: V0 (exposure clean-up, Speech-to-Phrase, Piper, "Home (local)"), then V2a.

## Follow-up: prayer questions (owner pain point)
v0.3 alone is not reliable for prayer-time questions (kitchen-only reach, UTC timestamps, prayer names, music). Proposed v0.4 in `docs/voice-plan.md`: U1 package `prayer_voice.yaml` (sentence triggers + template sensors, Tier 2, can ship before V0), U2 Siri Shortcuts → HA Assist, U3 LLM glossary, U4 Siri Shortcut for the nickname playlist. Owner next: GREEN LIGHT U1 (and U2 test on a HomePod).
