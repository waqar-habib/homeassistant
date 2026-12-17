# 2026-12-16 Kiosk charger plug via meross_lan (Pi 5 Terminal)

1. Owner installed meross_lan v6.0.4 from HACS (no restart needed), signed in once with the primary Meross account, added the plug, set the connection to HTTP only. Backup `pre-meross-lan` taken before.
2. Claude (Tier 2, owner GREEN LIGHT): renamed `switch.kiosk` to `switch.kiosk_charger` ("Charger" on device "Kiosk"), area System, removed from Assist exposure. Not in the HomeKit bridge: the bridge has an explicit entity list (I137); the live list could not be read through ha-mcp, and a read of `.storage` was denied, so this rests on the I137 record.
3. On/off test with owner OK: off at about 10:12:40 made `sensor.kiosk_battery_state` go to discharging; on returned it to charging. The plug really powers the tablet.
4. Battery entity exists: `sensor.kiosk_battery_level`, `sensor.kiosk_battery_state`. Location tracking untouched (I104).
5. Suite `tests/ha/suites/kiosk_charger.yaml` 7/7, notice sent, report committed. No Assist-exposure case (it cannot be tested read only).
6. Decision D125, `docs/entities.md` updated.

## Resume point
Charging rule (plug on at 30% or less, off at 80%, failure notice through `script.notify_household`, daily self-test), kiosk sleep and wake, I100 entity cleanup. Owner enables the wake sensors listed in the reply (see HANDOFF).

## Part 2: charging rule (D126)
Built on `feat/kiosk-charging-rule`, backup `pre-kiosk-charging`, `ha core check` clean, reload, suite 12/12, merged to main. Rule switch turned on after the reload; manual triggers of the rule and the watch ran clean with no action (battery 75%). The plug was off since 12:19 (cause not Claude; likely a manual or Meross app switch). Open: first live on at 30% and off at 80% not yet observed.

## Part 3: wake sensors check
Tablet had been unplugged (owner switched the plug off at 12:19 and unplugged it), then plugged into the Meross plug again and the plug switched on by the owner at 72%. New wake entities: `binary_sensor.kiosk_interactive` (on), `sensor.kiosk_screen_brightness` (72). Still missing: light sensor reading, proximity, any motion entity. Owner checks Kiosk Satellite options the next morning. Resume: verify the 80% off trace, then motion wake and the sleep/wake build.
