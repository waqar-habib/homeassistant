# 2026-12-18 I'm Leaving / I'm Home scenes and repeated "Welcome home" notices (Pi 5 Terminal, read only)

Nothing changed. Findings and proposals only.

1. Scenes (`scenes.yaml`, D113): `scene.i_m_leaving` is lights only (4 lamps ON, 12 OFF), `scene.i_m_home` turns 7 downstairs lamps ON. Neither checks the time of day and neither touches a thermostat. Activated 13:41 CST on 12-18, so the lamps came on in daylight. A scene cannot hold a condition; it needs a script wrapper.
2. Repeated notices. Cause is in `sensor.climate_household` (packages/climate_adaptive.yaml): "coming_home" is true when a person is within `d <= 5` of home and the proximity sensor says "towards". The template `distance()` returns MILES (US units), so the rule means 5 miles, not the 5 km in the comments and docs. `zone.sasural` (804, Maham's family) is 5.2 miles from home and Maham sits there. GPS wobble moves her across the 5 mile line and "towards" flaps, so the household flips away -> coming_home -> away. Today 13:43 to 16:06: coming_home at 14:14, 15:57, 16:02 (16:02 was the real return); each away -> coming flip runs `climate_adaptive_restore` and sends "Welcome home". Evidence: trace 8b3f63cd (21:57 UTC): Waqar not_home, Maham in Sasural.
3. Side finding: `zone.home` persons include `person.820_purmela` (kiosk tablet), so `zone.home` reads 1 while both owners are out. It does not feed the climate sensor (uses the two named persons) but it does feed the evening-lights "someone home" condition and the "away" check on lights.

Proposals (awaiting owner): see reply of 2026-12-18.
