# 2026-12-06 Entity map P1 and P4, I113 fix (Pi 5)

## Done
1. **I113 (owner GREEN LIGHT):** departure rule no longer switches off porch or driveway. Suite `evening_outdoor`. Merged to `main` (`cbf5580`).
2. **P1 (owner GREEN LIGHT, Tier 2, backup `pre-entity-map-p1` 6ea4f062):**
   - Floor Outside (Outdoor area moved there). New system areas Appliances, Security, Climate, System, 804 (offsite); "Automation Switches" renamed Routines.
   - Labels created: appliance, security, climate, infra, offsite, evening, away. Removed: downstairs, upstairs, material_you. Devices moved and labelled (oven, dishwasher, microwave, fridge, washer, dryer, litter robot, front door lock, Ring, garage light, 2 Nests, Pi 5, Zooz, HomeKit Bridge, networkpi ping, 804 lock).
   - Light groups (helpers): kitchen, master_bedroom, nursery, game_room, guest_room, study, outdoor, downstairs, upstairs, indoor (`light.<name>_lights`); `living_room_lights` already existed.
   - `light.study_study_floor_lamp` and `light.upstairs_guest_guest_nightstand` enabled, their switches hidden.
3. **P4 (done early, urgent):** with the new groups in `states.light`, the sunset wildcard would have turned the Nursery on (via `downstairs_lights`) and the departure rule would have switched the porch off (via `outdoor_lights`). Both evening automations now target label `evening` (13 lamps); evening away targets label `away` (4 lamps). Outdoor sunset package left on the `*_tp` switches (reliable path).
4. Tests: all suites green except `backup_cleanup` 5/6 (one old manual backup still pending, I112).

## Not done (waiting on owner)
- **P3 (entity ID renames)** and **P2 (named HomeKit and Assist lists).** Homeframe (D104) boards are built by the owner in the UI and reference today's IDs, so a rename now would break the boards the owner is building. Plan: rename first, then P2 once (one bridge reload, one Apple Home room pass).
- Draft table of renames is in `docs/design/entity-map-v0.1.html`. Conflict to handle: rename the disabled Matter `light.outdoor_porch` to `light.outdoor_porch_matter` before `light.outdoor_porch_2` takes the plain name.

## Resume point
Owner chooses P3 timing (after Homeframe boards are built, or now with boards rebuilt). Then P3, P2, tests, session note.
