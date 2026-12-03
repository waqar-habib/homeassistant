# 2026-12-03: Geofence automation validation (read only)

Owner asked: validate the geofenced automations. Waqar's iPhone failed to open the garage on arrival (Maham's worked). Owner also gets failure notices when far from home.

Scope: read only. Nothing was changed: no config edits, no `input_boolean` toggles, no lock or garage commands.
Sources: recorder database (read only, `home-assistant_v2.db`), config files in `packages/`, `ha core logs` (returns only the last ~100 lines), `docs/entities.md`, `docs/issues.md`. ha-mcp is down (ECONNREFUSED), so automation traces were not available. Run data below is reconstructed from states and automation-triggered events for 2026-11-24 to 2026-12-03.

## Validated automations

| Automation | Package | Live state |
|---|---|---|
| Arrival garage: open on arrival | `packages/arrival_garage.yaml` | `input_boolean.arrival_garage_live` ON since 2026-11-27 17:58 |
| Arrival garage: arm after 10 min outside | same | always on |
| Arrival 804: unlock on arrival | `packages/arrival_804_lock.yaml` | `input_boolean.arrival_804_live` ON since 2026-11-25 15:56 (the record does not show who turned it on) |
| Location refresh (30 min) | `packages/location_refresh.yaml` | not geofence, no issue found |
| Evening Away lights | `packages/evening_away_lights.yaml` | sunset plus `zone.home`, no geofence trigger, no issue found |

## Findings

### 1. [Urgent, safety] 804 lock unlocks on Sasural arrivals, live switch ON
- `arrival_804_live` has been ON since 2026-11-25 15:56. The 804 door is outside this household (I41, `docs/entities.md`).
- 16 arrival runs (Waqar 13 incl. flaps, Maham 3) led to an unlock on the `lock.804_front_door` within 3 minutes in 13 cases.
- Trigger: `zone.sasural` (200 m, not passive). Person states flip Home to Sasural to not_home within minutes. Examples: 2026-11-29 12:45 Home, 12:47 Sasural (8.4 km apart, two minutes, so the fix is bad). 2026-12-02 15:36 Home, 15:46 Sasural, unlock at 15:48, relocked at 15:49. Some flips are plausible drives, but the automation cannot tell them apart.
- 804 unlocks happen after each Sasural arrival run, and the door re-locks about a minute later.
- Risk: a door unlocked on a bad location fix.

### 2. [High] Garage: 12 of 17 Waqar arrival runs had GPS accuracy of 100 m, and the rule is "under 50 m"
- The rule blocks any run with accuracy of 50 m or more and sends "Garage Door did not open: the phone location is not precise enough" to **both** phones.
- Runs with accuracy 100 m (exact value, looks like a fallback): 2026-11-29 12:45, 13:04, 13:45, 14:04, 14:25, 14:45, 15:45; 2026-12-02 15:36, 18:06, 18:26, 18:44, 19:06.
- Of those, 12:45, 15:36, 18:26 and 19:06 were Automotive, so the owner received the "not precise enough" notice for each.
- Runs with accuracy 2 to 5 m: all five where the door moved: 2026-11-29 09:29 and 16:19, 2026-11-30 08:23, 2026-12-01 13:41 (Maham), 2026-12-02 21:17 (Maham). Maham's phone reports 3 to 5 m, which is why her arrivals work.

### 3. [High] Garage: "silent" failures on Waqar's phone (these are the same 100 m runs as finding 2)
- The `not driving` rule is silent. Waqar's Activity sensor reads Unknown 492 times, Stationary 434 times and Automotive only 26 times in 30 days (Maham's Automotive is 3 readings).
- 8 of Waqar's runs were silent because Activity read Stationary, Walking or Unknown at the moment of arrival. No notice, no open. This matches "it failed for me" with no message.

### 4. [High] Passive zone with a 100 m radius centred on the house
- `zone.arrival_home` is passive, 100 m, centred on the same coordinates as `zone.home`. Every GPS flap across that ring fires a fresh `zone` enter, so every flap is a new run.
- Waqar's `person` flips Home to Neighborhood to not_home to Sasural several times an hour on 2026-11-29 and 2026-12-02.
- 17 Waqar runs in two weeks. Each re-arms and re-runs. The "arm" flag was toggled on and off 34 times for Waqar.

### 5. [Medium] Notices go to both phones
- Every notice from the garage and 804 goes to both phones (owner choice, 2026-11-25). Waqar receives Maham's failures and the reverse. Waqar's "nowhere near home" notices most likely come from his own runs at 100 m accuracy, since the notices are generated on his runs and not on Maham's.

### 6. [Medium] Door state and cloud reliability
- MyQ reports "Unable to update MyQ devices" at 16:51, 17:20 and 17:49 on 2026-12-02. The cover reads `unavailable` in flaps across the day.
- The open check waits only 2 minutes for a non-`closed` state. A slow cloud update could produce a false "failed to open" critical notice. Not proven from this data (no traces).
- `sensor.general_garage_door_last_activation_source` shows MyQ Cloud for automation opens. The 2026-12-02 21:17 open was closed a minute later by a remote (OOK). The automation never closes, and the remote close is not handled.

### 7. [Low] Arm flag flapping
- `arrival_garage_armed_waqar` changed state 34 times in 2 weeks. Harmless, but it is a symptom of finding 4.

### 8. [Low] Docs are stale
- `HANDOFF.md` says the Pi 5 is off. HA answered `ha core info` and the recorder has data up to 2026-12-03 09:08 CST, so the Pi 5 is on.
- I51 still lists the Activity sensors as unproven. The data above now partly tests them.

## Likely cause of Waqar's failures (not yet proven)
1. The 12 runs at 100 m accuracy split two ways: 4 with Automotive got the "not precise enough" notice to both phones (12:45, 15:36, 18:26, 19:06); 8 with Stationary, Walking or Unknown were silent (13:04, 13:45, 14:04, 14:25, 14:45, 15:45, 18:06, 18:44).
3. Maham's phone is precise and Automotive at arrival, so her run works.
Hypothesis for the 100 m accuracy: Waqar's phone location permission or Precise Location setting in iOS for the Home Assistant app. Owner to check: iOS Settings, Privacy and Security, Location Services, Home Assistant, Precise Location ON, and Always. Then the Companion app: Settings, Location, Always, Precise. Verify against `sensor.waqars_iphone_location_permission` and `gps_accuracy`.

## Recommendations (none applied; all need owner GREEN LIGHT as noted)
1. **Now (Tier 3, door lock):** turn `input_boolean.arrival_804_live` OFF until the 804 unlock uses a precise fix and a smaller zone. Owner to confirm who set it ON on 2026-11-25.
2. **Garage (Tier 3, device control):** decide whether `input_boolean.arrival_garage_live` stays ON. It opened the door correctly on the 5 precise arrivals.
3. Garage and 804 rule changes (owner GREEN LIGHT, then Tier 2 with backup):
   a. Wait for a precise fix (accuracy under 50 m, up to 90 s) instead of failing on the first coarse one. Treat Unknown Activity as "wait", not "not driving".
   b. Send "did not open" notices only to the person whose run it was, and only for a real failure. No notice for a coarse fix that is later fixed.
   c. Replace the passive 100 m zone with a dedicated small arrival zone (about 30 to 50 m) or trigger on distance with accuracy checks. Owner creates the zone in the UI (I43).
   d. Check the cover state for up to 3 minutes and read `last_activation_source` before declaring failure.
4. Fix Waqar's phone location settings (above), then re-run the 3 real arrivals test from I51.

## Questions for owner
1. Was `arrival_804_live` turned ON by you on 2026-11-25? Should it go OFF now?
2. Do you want the garage live switch OFF until fixes are in?
3. For notices: keep both phones, or send each person's own run to that person?
4. Can you compare the times of your "nowhere near home" notices with the run times above (2026-11-29 12:45 to 15:45, 2026-12-02 15:36 to 19:06)? That confirms whether they came from your runs.

## Resume point
Owner answers the four questions above. Then, under GREEN LIGHT: switch 804 live off (Tier 3), then the rule changes (Tier 2, backup `pre-geofence-fix` first, `ha core check`, reload automations, verify traces). No changes were made in this session.

## Rollback
Nothing changed. No backup needed for this session.
