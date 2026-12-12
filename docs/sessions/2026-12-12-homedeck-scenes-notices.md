# 2026-12-12 HomeDeck scenes check and morning notices (Pi 5 Claude Remote, read only)

No config changed. Remote session has no Python and no `.storage`, so live HomeDeck settings were read from the 12-12 01:04 export in `dashboards/homedeck/config.json`.

1. Landing page scenes (5 shown): Turn on lights, Away, I'm Leaving, I'm Home, Story time. Turn off lights is hidden; Away is an empty scene (does nothing).
2. Static check: all scene lights exist; `light.guest_room_lamp` is unavailable (I134). I'm Leaving worked live 12-11 20:10 CST (4 lamps stayed on, others off). Turn on lights, I'm Home and Story time never activated since restart; not run live (morning, baby, bedrooms).
3. Notices: HomeDeck 03:25 is real (I135). Homeframe 03:20 is stale noise (I136). Thermostat validation ended today (I136).
Resume: owner GREEN LIGHT for I135 and I136 changes, says whether to run the 3 untested scenes live, checks the guest lamp.
