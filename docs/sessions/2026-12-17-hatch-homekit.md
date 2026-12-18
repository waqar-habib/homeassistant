# 2026-12-17 Hatch switch in Master Bedroom and HomeKit (Pi 5 Terminal)

1. Hatch device area is now Master Bedroom (`area_id` master, device `Baby Noor's Rest`, named Hatch). Verified in HA: the Hatch media player and its entities show under Master Bedroom.
2. Switch renamed to "Hatch" (package `nursery_hatch.yaml`, entity id unchanged) and assigned area Master Bedroom. Config check passed and templates reloaded. Commit on main, merge after the feature branch.
3. HomeKit: the HASS Bridge (`01M467TB2KX58SFCTCZFSV0X21`) already included domain `switch`, so the switch is exposed with no filter change. Backup `pre-hatch-homekit` (slug 3e8cb060) taken first. Bridge reloaded (`homeassistant.reload_config_entry`); the entry is loaded.
4. Not verified here: the Apple Home tile and Siri. Owner to test "Hey Siri, turn on Hatch" and "turn off Hatch".
5. Entities: no other switch changed. Earlier entries (`switch.hatch` HACS, update and auto-update switches, toddler lock) are config or diagnostic category or disabled, so HomeKit should skip them. Not checked against Apple Home.

Resume: owner confirms the Siri on/off and the HomeDeck tile in Master Bedroom. Rollback: move the switch out of Master Bedroom, or remove it from the bridge via its options, or restore backup `pre-hatch-homekit`.
