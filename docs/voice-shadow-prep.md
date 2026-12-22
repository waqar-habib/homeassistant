ON HOLD: needs owner review. Nothing below has been created: no pipeline, no integration, no API key.

# Voice shadow prep (v2.0 plan, Task 11)

Siri stays primary (D98). This is the prepared setup for an HA voice assistant that runs **alongside** Siri in
"shadow" mode until it is proven, under the goal and cost cap in D100.

## 1. Pipeline settings (proposed)

| Setting | Value | Why |
|---|---|---|
| Wake | Kiosk Satellite on the kitchen tablet first; "Hey Siri, ask home" Shortcut as the phone entry (D100) | No new hardware |
| Speech to text | Speech-to-Phrase (local), already running | Fast, private, proven in `voice_v0` |
| Conversation | HA local intents first, then a Claude model for anything they cannot answer ("prefer local") | Device commands stay local and free |
| Model | Chosen by test: Claude Haiku 5.5 vs Claude Sonnet 5.5 on the test card below (D100) | Cost vs answer quality |
| Text to speech | Piper (local), already running | |
| Spend limit | **$10 per month** hard cap at the provider (D100) | |

## 2. Exposure limits

Exposed to the voice assistant: lights, light groups, thermostats (read and set), prayer times, the household and
presence sensors, the refrigerator door.
**Never exposed:** locks (front door and 804), the garage, appliances (oven, dishwasher, microwave), the Hatch,
sprinklers, the kiosk charger. The existing `voice_v0` suite already forbids locks, garage, appliances and the Hatch.

## 3. Test card (run before any promotion)

**20 questions**
1. When is Asr today?
2. What is the next prayer?
3. How long until Maghrib?
4. What time was Fajr this morning?
5. Is anyone home?
6. Is Maham home?
7. What is the temperature upstairs?
8. What is the temperature downstairs?
9. Is the thermostat heating or cooling?
10. Which lights are on?
11. Are any lights on upstairs?
12. Is the garage open?
13. Is the front door locked?
14. Is the fridge door open?
15. What is the weather tomorrow?
16. Will it be warm or cold today?
17. When does the sun set?
18. Is Evening Away running?
19. Is the kitchen tablet charging?
20. When did the garage last open?

**10 commands**
1. Turn on the living room lights.
2. Turn off the kitchen lights.
3. Turn off all the lights downstairs.
4. Set the downstairs thermostat to 70 to 75.
5. Make it two degrees warmer upstairs.
6. Turn on Story time.
7. Dim the floor lamp to 30 percent.
8. Turn on the game room lamp.
9. Turn off the study lights.
10. Run I'm Leaving.

Pass: every question answered correctly, every command done or correctly refused, and **no** lock, garage or
appliance action possible by voice.
