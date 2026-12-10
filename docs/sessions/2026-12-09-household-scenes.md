# Session 2026-12-09 (late): household scenes (Pi 5)

1. Owner replies: thermostat screenshot is from Apple Home (wants a simple, HomeDeck-supported option); smart plug for the kiosk charger arrives in the morning; front-camera wake-on-motion approved for a test; scene list given; broad GREEN LIGHT for the scene work.
2. Built (D113): Turn on lights, Turn off lights, I'm Leaving, I'm Home, Story time in `scenes.yaml` via ha-mcp (strict best-practices key used). Backup `pre-household-scenes`, merge `e6aedef`, suite `scenes_household` 8/8, scene reload only. Live check: Turn off lights (all lights already off, outdoor lights stayed on).
3. Held: "Noor's bedtime" scene. `script.nursery_bedtime` and the Siri switch "Noor's Bedtime" already exist (Changing Table 7% red, other Nursery lights off). Owner to choose: keep as is, or change to all Nursery lights off.
4. Not done on purpose: HomeDeck scene strip (off since D109; `scene.away` is an empty scene and would show), Apple Home exposure of scenes (bridge options unreadable without ha_mcp_tools), scene activation tests other than Turn off lights (baby asleep).

Resume: owner picks a thermostat control option; "kiosk added" and plug installed in the morning, then kiosk sleep/wake and charging; Noor's bedtime decision. Rollback of scenes: `git revert -m 1 e6aedef` then `scene.reload`.
