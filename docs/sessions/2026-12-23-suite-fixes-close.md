# 2026-12-23 suite fixes and session close (Pi 5)

**Owner GREEN LIGHT (today):** fix all six items from the failing-suite review, then close the session.

## Done
1. **Charger (case 7):** the grep matched `packages/kiosk_charging.yaml`, the charging rule itself, so it was a false fail. Now it excludes that file. `kiosk_charger` 7/7 (`fbae46f`).
2. **Guest lamp (`entity_map_p3` 1 and 2, `glasshome` 3):** I134 closed by the owner. The lamp is disconnected on purpose, so the suite excludes it (`589294f`). The scenes still list it; owner decides whether to remove it.
3. **Light count (`entity_map_p3` 4):** 19 vs 18 was `light.820kiosk_screen`, the tablet's own screen light. It is now excluded from the household count. 18|11, 6/6 (`589294f`).
4. **`glasshome`:** retired. The suite file was already removed in `16b2711`; the orphan report `tests/ha/reports/glasshome.md` is deleted (`fbae46f`).
5. **Voice exposure (`voice_v0` 1):** approved list now includes `binary_sensor.kiosk_sustained_motion` and `switch.nursery_hatch_brown_noise` (`e5c3c31`). 15/15 after installing `aiohttp` (see below).
6. **Backup (`backup_cleanup` 4):** owner "Ok". No change. The 04:30 job prunes the one manual backup older than 3 days. The suite will pass after that run.

Merged `fix/suites-2026-12-23` to `main` (`bf5d932`). Reports rerun and committed (`7838a2b`). Notify sent for each build.

## Tablet battery this morning (I153)
- 22:50 on 12-22: 61%. No readings until 11:19 on 12-23: 3%.
- Plug switched **on** at 11:14. Charged to 80% by 14:51, plug off.
- Discharging since 15:07, 49% at 17:00. Plug went unavailable at 15:38 and 16:24 (Meross LAN, 192.168.1.168).
- Not yet known: what triggered the 11:14 switch-on. Trace of `automation.kiosk_charging_keep_battery_30_to_80` will show it.

## Environment change
- Installed `pyyaml` and `aiohttp` into `/data/packages/python/venv` with `pip3`, so `tests/ha/run.py` runs from the Pi terminal.

## Open (owner decisions)
- I153: trigger for the 11:14 switch-on; plug connection.
- I154: Hatch safety rule forbids `switch.hatch`, an old ID. Owner confirms Siri exposure of Hatch and the forbid list is updated.
- Guest lamp: remove it from the Turn off lights and I'm Leaving scenes? (owner)
- Backup: v2-baseline (`1c8635ea`) is pruned after 12-25 if it is the old backup. Download it first if wanted.

## Resume point
Next session: I153 trace check; I154 answer; then the 12-22 status list (E17 I148, HomeDeck "Turn all on" I149, kiosk motion and Hatch in Assist per I154).
