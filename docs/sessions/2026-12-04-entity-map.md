# 2026-12-04 Entity review and new entity map, draft v0.1 (Pi 5)

## Done
1. Full read of the HA registries (read-only WebSocket dump: 90 devices, 787 entities, 57 config entries, 11 areas, 2 floors, 3 labels, Assist exposure).
2. Root cause of "turn on kitchen" switching appliances (I94, I95):
   - HomeKit Bridge `HASS Bridge:21064` is in include mode for whole domains `lock, climate, switch, light`, so every non-config switch reaches Apple Home. In Kitchen that includes `switch.kitchen_oven_sngd094556q_sabbath_mode` (named "Oven Clock Light").
   - Assist exposes 72 entities, including the oven, dishwasher sabbath, washer and dryer power, 8 Rain Bird zones, Ring switches and about 12 entities that no longer exist.
3. Design draft v0.1 published (private artifact): https://claude.ai/artifact/TP4GtzoiZUxrbWrvQUjWN4. Copy in `docs/design/entity-map-v0.1.html`.
   - Rooms hold lights and sensors only. Appliances, Security, Climate, Routines, System and 804 (offsite) become system areas with no floor. New floor Outside.
   - One light group per room (`light.<room>_lights`), floor groups, `light.indoor_lights`, `light.outdoor_lights` (porch + driveway).
   - Renames to `light.<room>_<fixture>`; voice include lists; label-based automations; motion guardrails; Zigbee plan (ZHA vs Z2M, router plugs, USB extension, channel).
   - Rollout P0 to P5 with tiers.
4. **P0 fix (Tier 2):** `packages/outdoor_lights.yaml` pointed at `switch.outdoor_porch` / `switch.outdoor_driveway`, which were renamed to `*_tp` on 2026-12-03 (not recorded in any session). The 00:44 CST run on 12-04 sent an urgent "None and None did not turn on" notice. Backup `pre-outdoor-entity-fix` (7cc44bad), branch `fix/outdoor-entity-ids` commit `29caa67`, `ha core check` clean, automations reloaded (I96).

## Other findings (in the draft)
1. Evening sunset automation uses a wildcard over `states.light` (minus Nursery), so every new light turns on at sunset (I97).
2. `light.study_study_floor_lamp` and `light.upstairs_guest_guest_nightstand` (switch_as_x) are disabled, so the scenes skip them (I98). Corrects the earlier GlassHome note, which said they did not exist.
3. Duplicate Porch Matter device (`light.outdoor_porch`, disabled, no area); `light.unk_1` and `light.unk_2` (aidot, disabled); second TV entry (cast); floor id typo `upstairss`; labels `upstairs`/`downstairs` copy the floors; `material_you` label is left over.
4. 804 lock is outside this household (I41): its own offsite area in the draft.

## Resume point
1. Owner turned porch and driveway off by hand at about 07:00 CST and asked to skip the sunrise check. `fix/outdoor-entity-ids` merged to `main` on the clean `ha core check` and reload. **Not yet seen live:** read tonight's sunset trace (about 17:29 CST): both `*_tp` switches on, no "did not turn on" notice.
2. The owner answers the 8 decisions in the draft. P1 (structure, Tier 2) needs only approval of the model; P2 and P3 need a GREEN LIGHT.
3. Pause the GlassHome build until P3 is decided (widgets lock in the entity IDs).
