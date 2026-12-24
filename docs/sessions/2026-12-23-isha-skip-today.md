# 2026-12-23 Skip today's Isha adhan (Pi 5 Terminal)

1. Owner request: pause Isha adhan using the switch, for 12-23 only.
2. Checked 18:26 CST: Isha 18:47, Maghrib 17:35 (already passed), Fajr 12-24 about 06:15. `timer.adhan_pause` idle, `input_boolean.adhan_enabled` on.
3. Action: `script.adhan_pause` with hours 5.5 (ha-mcp, 18:26:50 CST). The script also turned on `switch.adhan_pause` ("Pause Prayer"), which is the switch the owner meant. `timer.adhan_pause` is active and finishes 2026-12-23 23:56:50 CST. The 18:47 Isha trigger is gated by that timer, so it does nothing. Fajr 12-24 is after the timer ends.
4. Maghrib was not in the window (timer started after 17:35), so it was not affected.
5. No config files changed (runtime timer and switch only). No backup or commit needed for the change itself.

Resume point: after 18:47 CST, check the `automation.adhan_isha` trace for run on 12-23 (expect `failed_conditions` at the timer condition) and that the owner heard no adhan. The timer returns to idle at 23:56 CST and `switch.adhan_pause` follows it. Nothing else pending.

Notes: `switch.adhan_pause` is not defined in `packages/` (the 12-15 note says the bridge switches were removed from HomeKit). Its origin should be checked in the entity registry before the next skip, so it is not confused with the removed switch.
