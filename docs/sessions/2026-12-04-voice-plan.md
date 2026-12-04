# 2026-12-04 Voice plan and wake word (Pi 5, read only, docs only)

## Done
1. Voice plan draft v0.1 `docs/voice-plan.md` (`8e00871`): HA-managed voice, Speech-to-Phrase + Piper local, Kiosk Satellite first, phases V0 to V4, voice safety rules.
2. **Pivot, D98 (`53aa487`):** Siri stays. HA voice runs alongside Siri and the HomePods. V4 (Siri off) parked until an HA assistant is proven fully functional and smarter than Siri and Maham no longer depends on "Hey Siri". Plan now v0.2.
3. Owner step 1 answered from the Kiosk Satellite repo (`app/assets/wake_words`, `docs/custom-wake-words.md`): separate always-on HA wake word, two per kiosk (Wake word 1 and 2). Built-in lists per engine recorded in the plan. Custom models can be added on the kiosk. Recommended "Hey Jarvis", backup "Hey Luna". Siri cross-trigger test added to the pilot.
4. Owner leaning "Hey Luna" or "Luna" (`4800ca7`, `494cc3a`); decides after seeing what comes naturally to Maham. "Luna" alone needs a custom model and false-triggers more often. Trial path: Wake Word Tester on the kiosk (works before V0), or Wake word 1 = Hey Luna, Wake word 2 = Ok Luna.
5. I100 correction recorded: a satellite sits in its room area; only its screen and LED entities go to System and stay unexposed.

## No config changes
Nothing in HA changed this session part. No backups needed.

## Resume point
1. 17:29 CST today: read the sunset trace of `automation.outdoor_porch_and_driveway_on_at_sunset_off_at_sunrise` (both `switch.outdoor_porch_tp` and `switch.outdoor_driveway_tp` on, no failure notice); record the result for I96.
2. Owner says "kiosk added": put the device in its room area, screen/LED entities to System, hide or exclude unused entities, keep them out of the bridge and Assist, verify.
3. Owner: final wake word after the Maham trial; step 2 of the pivot; GREEN LIGHT V0 (Tier 2: Assist clean-up, Speech-to-Phrase + Piper, pipeline "Home (local)"); entity map decisions.
