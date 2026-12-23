# 2026-12-23 GitHub auth, validate workflow, device suites (Pi 5)

**Owner to-dos from 12-22: status**

1. `gh auth refresh -h github.com -s workflow`: **done** by the owner on the Pi 5 (device-code login). `gh auth status` confirms `waqar-habib` with scopes `gist`, `read:org`, `repo`, `workflow`.
2. `.github/workflows/validate.yml` in the GitHub web editor: **done**. It is on `main` as commit `402a5be` ("Create validate.yml"), 305 bytes, same as the local copy.
3. Device test suites after 13:00: owner reports the run **completed**. The repo holds no 12-23 reports. The reports in `tests/ha/reports/` are from the 12-22 run (13:46 to 13:47 CST, `homedeck` 23:07 CST).

## Suite results on disk (`tests/ha/reports/`, 12-22)

26 suites: 21 all-pass, 5 with failures. 8 failing cases in total.

| Suite | Result | Failing case | Known issue or note |
|---|---|---|---|
| `voice_v0` | 14/15 | Assist exposure has 2 extras: `binary_sensor.kiosk_sustained_motion`, `switch.nursery_hatch_brown_noise` | Listed in the 12-22 status note (item 11). Not yet an issue |
| `entity_map_p3` | 3/6 | `light.guest_room_lamp` unavailable; group member check; count 19 vs 18 lights | Guest room lamp offline, I134 |
| `glasshome` | 7/9 | `light.guest_room_lamp` unavailable; card-mod missing | Glass Home was removed on 12-23, so this suite is stale. Retire or rewrite it |
| `kiosk_charger` | 6/7 | Plug is in the HomeKit bridge YAML or packages (count 1) | Listed in the 12-22 status note (item 11). Not yet an issue |
| `backup_cleanup` | 5/6 | One manual backup older than 3 days would be deleted (dry run) | Pending clean-up from the I112 history. Runs at 04:30 |

The `homedeck` suite passed 11/11 on its 23:07 run, after the 12-22 HomeDeck check.

## Decisions and state

- Nothing in Home Assistant config changed in this session. Only `gh` credentials and repo docs.
- Glass Home is gone from the config (stale cleanup, `docs/sessions/2026-12-23-stale-cleanup.md`), so its suite must not be counted as a live failure.
- No new issues opened in this note. The failures above map to I134 and the 12-22 status items. Voice and kiosk-charger extras still need issue entries (owner decision).

## Resume point

1. Owner confirms which run the "completed" suites were. If that run is newer than the 12-22 reports, commit its reports under `tests/ha/reports/` (Tier 1).
2. Owner decides the 8 failing cases: guest lamp (I134), Assist extras, kiosk-charger bridge check, backup dry-run.
3. Retire or rewrite the `glasshome` suite (Tier 2, Claude can do it on a branch).
4. Then the 12-22 status list: `v2-baseline` before 12-25, guest lamp, E17 (I148), HomeDeck "Turn all on" (I149).

## Blockers

None for the GitHub items. The suite results need the owner's confirmation before they are recorded as passing.
