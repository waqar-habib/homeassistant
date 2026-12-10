# 2026-12-10 Aura Domu vs HomeDeck feasibility (Pi 5, read only)

1. Owner asked for a full analysis of `krystianokris/aura-domu` against our HomeDeck Pro setup, no live change, no custom YAML, possible refund. Full report: `docs/aura-domu-feasibility.md`.
2. Method: cloned Aura v0.19.21 into the scratchpad (not executed), read README, changelog, climate, service-call, network and storage code, GitHub metadata for both repos, our HomeDeck 0.19.3 bundle and `dashboards/homedeck/config.json`, live light, lock, cover and thermostat registry and state through ha-mcp (reads only).
3. Findings: Aura's thermostat dial cannot edit a heat/cool range (same gap as HomeDeck; both our thermostats are in heat_cool with `temperature: null`); HomeDeck has no light background preset (white look not possible in 0.19.3); Aura is 13 days old with 21 releases (8 in 24 h), per-user settings, needs YAML or kiosk-mode for global defaults and full screen, and its optional Heating plan writes an HA automation.
4. Recommendation: stay on HomeDeck, keep `/dashboard-climate`, file the HomeDeck climate issue (draft in the report, not posted), decide on the refund by 2026-12-18 (window ends about 2026-12-22). Aura pilot only on the owner's request.
5. Not changed: HA, HomeDeck, any dashboard, any entity. No decision logged (owner has not chosen). Not verified: renders of either product, Aura's heat/cool "Auto" button mapping, device-level areas for the lock and garage, Kiosk Satellite header hiding.

Resume point: owner reads the report and picks A, B or C (section 6), says whether to post the HomeDeck issue, and tries HomeDeck's Minimal and Dark themes on the tablet if wanted. Then the queue in `HANDOFF.md` continues (kiosk charger plug, "kiosk added").

## Closed
Owner agreed with the recommendation and closed the evaluation as cancelled (D119): continue with HomeDeck as planned, no Aura pilot, no refund request for now. Issue text in `docs/homedeck-climate-issue-draft.md` was reviewed and posted by the owner (the Pi's gh token cannot create issues on other repos): https://github.com/rodrigo-wa/homedeck/issues/16. Resume point: watch the issue for a maintainer reply, then the queue in `HANDOFF.md`.
