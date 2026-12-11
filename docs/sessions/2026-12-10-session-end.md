# 2026-12-10 Session end (Claude Remote on Pi 5, evening)

## Done today (newest first)
1. **Arrival fixes (I129 to I131, D121, D122), owner report from 21:32 CST.**
   - Dark house: after the arrival rule's own garage open, at night with every indoor light off, `light.kitchen_ceiling` turns on (merge `a137455`). Live after the Pi 5 deploy.
   - Cold house: thermostats now save your setpoints before the away band and restore them on coming home (cold or mixed day) and on home. Fallback downstairs 70 to 76, upstairs 69 to 76. Your change still wins for 3 hours. Merge `f2290be`. Live.
   - 804 zone: `zone.arrival_804` raised 100 m to 150 m through the zone API (live, I131 closed). The unlock itself took 31 s after entry and the door relocked 60 s later (lock response, not radius).
   - Deploy: Pi 5 Terminal ran the prompt `docs/prompts/pi5/2026-12-10-arrival-fixes-deploy.md`; check clean, suites 14/14 and 35/35, backup `pre-arrival-fixes`.
2. Earlier today (see their own notes): garage left-open watch (I128, D120), 804 unlock test passed (I124), Aura Domu cancelled (D119), climate page (D114 to D117), Noor's bedtime all off (D118), household scenes (D113).

## Problems and lessons
1. Claude Remote works in a clone that is not `/config`; it has no `ha` CLI, no python3, and cannot make backups (403). Config edits from there are not live until the Pi 5 Terminal pulls and reloads. I wrongly reported the garage change as live; corrected the same evening.
2. Automation entity IDs come from the alias, not the YAML `id:` (for example `automation.climate_adaptive_targets_when_away_or_coming_home`). Use ha-mcp or the states list, never guess.
3. Weak test case: "open rule has the dark-house step" only checks the automation id. Owner accepted this; RCA from traces if a real arrival fails.

## Backlog (full, in order)
**Watch (no action, Claude reads traces):**
1. First night-time garage arrival: lights step ran, kitchen ceiling on.
2. Next away trip: `input_text.climate_saved_*` fill, "Welcome home" notice on return, thermostats back at your values.
3. I128 garage left-open: owner to ask Maham about the radio remote and confirm thresholds (15 min night or nobody home, 60 min otherwise), or ask for an auto-close proposal (Tier 3).
4. Climate validation notices to 2026-12-12, then delete `packages/climate_validation.yaml` (Tier 3, deletion).
5. HomeDeck climate issue #16 (I127): watch for a reply. Aura Domu refund decision by 2026-12-18.

**Owner-blocked:**
6. Kiosk charger plug installed: say "kiosk added". Then sleep and wake (5 min dim clock, screen off 23:00 to 05:00), charging rule (on at 30% or less, off at 80%), front-camera wake-on-motion test, entity cleanup (I100). Turn Administrator off and Local access only on for `820kiosk` when done.
7. Apple Home rooms and names for renamed lamps, Homeframe boards on new IDs (I116, I118).

**Build queue:**
8. Voice: I125 HomeDeck mic icon does nothing (start read-only); I126 Kiosk Satellite voice satellite (wake word, leaning "Hey Luna"; Tier 3 for the AI assistant key); V2 "Ask" pipeline (`docs/voice-plan.md`).
9. Kiosk counted as home: presence from Waqar and Maham only so "I'm Leaving" lamps get their 2 hour timer (Tier 2, awaiting go-ahead).
10. Hatch Siri on/off switch (Tier 2); check first whether `switch.hatch` is already in Apple Home.
11. Kiosk dashboard redesign (when the owner shares ideas).
12. I122 late-return lights: design on a real arrival with guards and an "all off" lockout, notice only first. The dark-house kitchen light covers the garage case only.
13. Optional: HomeDeck scene strip, retire empty `scene.away`, expose scenes to Apple Home; remove orphan `automation.garage_arrival_downstairs_lights_on_after_dark` (deletion, owner's call).

**Older open items (see `docs/issues.md`):** I51, I56, I58, I62, I63, I66 to I69, I71, I74, I78 to I81, I83, I84, I87 to I92, I94, I105, I120 (myQ drops), I119 (front door sensor). Networkpi: AdGuard config backup (I89, ACL then script), failover test (I88), DHCP DNS, stricter blocklist, UPS or SSD (Tier 3 items need GREEN LIGHT). Cloudflare, Samba backups, uptime monitoring (M4 to M7) still in progress.

## Resume point
Start with the Watch list (traces only). Then the owner picks: kiosk (item 6) or voice (item 8). Nothing is half-built; `main` is known good at the session-end commit.
