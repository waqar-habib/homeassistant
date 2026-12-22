# Project Habib Home v2.0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (or superpowers:subagent-driven-development if the owner picks it). Steps use checkbox (`- [ ]`) syntax for tracking. If neither skill is installed on the Pi 5, follow the steps in order as written.

**Goal:** Deliver TSD v1.6 on the live Home Assistant overnight without any light, sound, lock, garage or thermostat action, and leave the physical changes built, tested and ready for the owner to deploy in the morning.

**Architecture:** One runner (Claude Terminal on the Pi 5) works in git worktrees, merges one small feature branch at a time into `/config` (`main`), reloads only what changed, and proves with a before/after device snapshot that nothing moved. Decision logic goes into Jinja macros so it is tested with fake inputs before it is live. Garage, thermostat and HomePod changes stop at a tested branch.

**Tech Stack:** Home Assistant OS on Raspberry Pi 5 (192.168.1.36), YAML packages, Jinja macros, Python 3 (`tests/ha/run.py`), ha-mcp, `ha` CLI, git/GitHub.

**Spec:** `Project_Habib_Home_v2.0___Technical_Specification_Document__Spec_v1.6_.pdf` (project file) and `claude/tsd-v1.6-gap-review.md`. Written against `main` at `95ecdc9`. This plan is the single source of truth: **where it differs from the TSD, this plan wins** (section 3 lists every difference).

---

## 1. Blocker check on the owner's answers

**No blocker for the overnight run.** Two setup actions are needed from the owner before it starts (section 2).

| # | Answer | What the plan does | Status |
|---|---|---|---|
| 1 | B | Owner removes two "ask" rules from `.claude/settings.json`; put back in the morning | Owner action, section 2 |
| 2 | A | Claude Terminal on `/config` | Clear |
| 3 | A | Live tonight: reload-safe, non-physical. Garage, thermostats, HomePods, front door: built, not deployed | Clear |
| 4 | Hybrid | **Assumption:** Zigbee is in this plan, run later. ZHA is chosen; owner fills one table (section 9) | Not needed tonight |
| 5 | A | No `--notify`. One silent (passive) summary at the end | Clear |
| 6 | A | 804 is untouched: no edit to `packages/arrival_804_lock.yaml` | Clear |
| 7 | A | 600 s cooldown plus the I145 fix, with one correction (section 3, row 1) | Morning deploy |
| 8 | A | 3 h manual hold stays; saved setpoints expire after 24 h | Morning deploy |
| 9 | A | Nursery out of both scenes and the downstairs and indoor groups | Tonight |
| 10 | Best judgement | Phones: Waqar 15 Plus, Maham 18 Pro Max. Bridge keeps its named list; adding the garage is an optional owner step | Clear |
| 11 | B | Renames in three batches: R1 and R2 tonight, R3 (garage, HomePods, TV) in the morning | Clear |
| 12 | B | One restart tonight, inside a safe window | Clear |
| 13 | Best hybrid | Section 3 | Clear |
| 14 | Mixed | Stale clean-up (section 3, row 2). On hold: E17, voice. Skipped: guest, vacation and quiet-hours switches. Charging stays 30-80% | Clear |

## 2. Owner: start the run

**Step 1. Loosen the permissions (answer 1B).** Claude must not edit its own permissions, so run this yourself in the Pi 5 terminal shell:

```bash
cd /config && git pull && python3 - <<'E'
import json,pathlib
p=pathlib.Path('.claude/settings.json');d=json.loads(p.read_text())
drop={"Bash(ha core restart:*)","mcp__ha-mcp__ha_remove_entity"}
a=d["permissions"]["ask"];assert drop<=set(a)
d["permissions"]["ask"]=[x for x in a if x not in drop]
p.write_text(json.dumps(d,indent=2)+"\n")
E
git commit .claude/settings.json -m "chore(perm): allow restart and entity removal for the v2.0 overnight run" && git push
```

- It frees only two actions: Core restart, and removing an entity from the registry.
- These still ask, on purpose: backup restore, device and integration removal, integration options (HomeKit bridge), host reboot.

**Step 2. Start a new Claude Code session and attach this file.**

**Step 3. Paste P0, which is the start prompt.** The GREEN LIGHT must be typed by you in that session. The Pi 5 refused one that only arrived through a document (I109).

```text
P0 (start prompt, Project Habib Home v2.0).

GREEN LIGHT, scoped to the attached plan "Project Habib Home v2.0 Implementation Plan":
- Tasks 0 to 7, 11 and 12: build, test, merge to main, push, reload, back up.
- One Home Assistant Core restart (Task 3), only when tools/night.py gate says OK.
- Remove the three dead automations named in Task 2 and rename entities in batches R1 and R2.
- Remove the unused HaCasa dashboard resource, disable the front door's false "open" sensor, take the
  Nursery out of the downstairs and indoor light groups, and remove the kiosk and Apple Watch trackers
  from their persons (Tasks 2, 4 and 7). Update entity IDs inside HomeDeck's settings, nothing else there.
- Tasks 8, 9 and 10: build and test on their branches only. Do NOT merge or deploy.
NOT covered: any call that switches a light, plays sound, moves the garage, locks or unlocks a door,
or changes a thermostat; packages/arrival_804_lock.yaml; the HomeKit bridge; .claude/settings.json.

1. Run the CLAUDE.md start-of-session steps (git pull, HANDOFF, open issues).
2. Save the attached plan unchanged as docs/superpowers/plans/2026-12-22-habib-home-v2.md, commit, push.
3. Execute it task by task in this one session, no parallel subagents on /config. Follow Global
   Constraints and the Task Loop exactly. Run phases back to back. Do not ask me questions: I am asleep.
4. If a task fails, follow "When something fails", then go on to the next task that does not depend on it.
5. Finish with Task 12 whatever happens, even if only some tasks are done.
```

**If the session stops partway**, paste P-RESUME, which is the resume prompt:

```text
P-RESUME. Read docs/superpowers/plans/2026-12-22-habib-home-v2.md and its status file
docs/superpowers/plans/2026-12-22-status.md. My GREEN LIGHT from P0 applies with the same limits.
Confirm /config is on main and clean, run tools/night.py gate, and continue at the first unticked task.
```

## 3. Where this plan differs from the TSD, the answers or earlier plans

| # | Topic | Asked for | This plan | Why |
|---|---|---|---|---|
| 1 | Garage 600 s + queue | Queue the second arrival, 600 s cooldown | Same, plus: the run ends about 2.5 min after opening, and an arrival older than 180 s can never open the door | Today a run lasts until the door closes (up to 15 min). Queue + 600 s alone could **reopen a door you had just closed** when the queued arrival finally ran |
| 2 | "Delete everything unused for a week" | Delete | Deletes what is dead or has no job. **Rules that wait for a failure are listed for your yes/no instead** | A lock battery alert, DNS-down alert or Adhan error notice is silent when all is well. "Unused for a week" would delete your safety net |
| 3 | "Midnight test alerts" | Purge | The match is the 03:25 HomeDeck check, failing every night (I147). It is repaired, and both 3 AM self-tests move to daytime | It also guards "Turn all on" (Nursery) and "garage asks first" |
| 4 | I'm Leaving / I'm Home | Daylight and thermostat logic (I140) | Daylight logic only | The climate rule already sets the away band 10 min after **both** leave. A button would change the temperature for whoever is still home (against D102) |
| 5 | Light group YAML | 9 member IDs | Existing UI groups are edited | None of the 9 IDs exist |
| 6 | `script.plain_english_notify` | New script | `script.notify_household` gets a plain-English filter | It already carries all notices |
| 7 | Renames | Everything | 218 non-compliant IDs. Lights, thermostats, `820kiosk_*`, phones and automations stay | They already comply or are tied to the tablet. No renamed entity is on the recorded Apple Home list |
| 8 | Recorder globs | `sensor.uptime*`, `sensor.*_rssi` | Widened to match real IDs | The TSD patterns match nothing here |
| 9 | Presence "Wi-Fi anti-flap" | 120 s | 120 s hold on "coming home", 5 min on "everyone left" | No Wi-Fi presence source exists |
| 10 | Decouple deadbolts | Remove | 804 stays (answer 6A) | Offsite door, live by D111 and D112 |
| 11 | Rollback runbook | SSH to 192.168.1.39 | Section 10 | .39 is networkpi. Home Assistant is .36 |
| 12 | Schedule | Dec 22 to Jan 5 | Software tonight and tomorrow; Zigbee when ready; 2-3 day soak kept before the final tag | Owner's instruction |

## Global Constraints

- **Nothing physical overnight.** Never call `light.*`, `switch.turn_*`/`toggle`, `scene.turn_on`, `cover.*`, `lock.*`, `climate.*`, `media_player.*`, `tts.*`, `assist_satellite.*`, or a script or `automation.trigger` that leads to one. Only exceptions: `automation.turn_off/turn_on` where a step names it, and `input_boolean`/`input_text`/`input_datetime` helpers a step names.
- **No notices** except the one passive summary in Task 12. Never use `run.py --notify` (owner answer 5A overrides CLAUDE.md rule 10 for this run).
- **Never touch:** `packages/arrival_804_lock.yaml`, `secrets.yaml`, `.storage/` by hand, HomeKit bridge options, `.claude/settings.json`, HomeDeck's layout or look (entity IDs inside its settings may be remapped).
- **Nursery:** `light.nursery_*` and the Hatch are in no all-off scene and no floor or house group. Exceptions: `scene.story_time`, `script.nursery_bedtime`.
- **The garage never closes by itself.** No `cover.close_cover` anywhere.
- **Refusals:** if a tool call prompts or is denied, do not find another route to the same effect. Log it under "Morning" in the status file and move on.
- **The gate:** before every merge, reload or restart, `python3 tools/night.py gate` must print `OK`. No new deploy after 05:15 local.
- **History lags** by up to 5 minutes once Task 3 is live. Verify with live states, not the logbook.
- **Public repo:** no locations, coordinates, tokens or snapshots in git. Snapshots go to `/data/night/`.
- **Values:** GPS accuracy limit 50 m; presence hold 15 min; "coming home" 5 km and 120 s; garage cooldown 600 s; arrival age limit 180 s; saved setpoint life 24 h; charging 30-80%; quiet notices are `level: quiet`.

### Task Loop (every task that goes live)

1. `git worktree add /data/wt/<slug> -b <branch> main`, and work there.
2. Write the test, see it fail, implement, see it pass.
   - Static tests: `python3 -m unittest discover -s tests/static -v`
   - Macro tests: `python3 tests/ha/run.py <suite>` from the worktree
3. Commit and push the branch.
4. `python3 tools/night.py backup pre-<slug>`, then `python3 tools/night.py snap <slug>`.
5. `python3 tools/night.py gate` prints `OK`.
6. In `/config`: `git switch main && git pull && git merge --no-ff <branch>`, then `ha core check`. **If the check fails: `git revert -m 1 HEAD --no-edit`, no reload.**
7. Reload only what the task names. Order: helpers, templates, scripts, scenes, automations.
8. Run the live suite. Wait 6 minutes, because the longest trigger delay here is 5. Then `python3 tools/night.py diff <slug>` prints `NO PHYSICAL CHANGE`.
9. `git push`, tick the task in the status file, commit the status file.

### When something fails

1. Test or check fails: fix on the branch, at most 3 attempts. Then park the branch, log an issue in `docs/issues.md`, go on.
2. `diff` reports a change: `git revert -m 1 <merge> --no-edit`, reload, push. **Do not switch the device back**, which would be another physical action. Log device, time and cause.
3. Home Assistant does not answer within 10 minutes of the restart: revert the merge, `ha core check`, `ha core restart` once more. Still down: stop all work, write the status file, push. A backup restore is the owner's call (section 10).
4. Two reverts in one night: stop deploying. Continue only with build-only and docs tasks.

## Review Focus

1. **Nobody is home when the presence rule goes live** (true at 20:30 on 12-21). Lamps already on must not be switched off just because the new sensor starts at 0. Test in Task 7.
2. **Both arrive in one car and the door is closed before the second arrival is processed.** The door must not open again. Test in Task 8.
3. **A phone with HomeDeck open writes its old settings back after a rename**, losing the garage "ask first" setting. It must be detected. Test in Task 5.
4. **Home Assistant is down when the 2-hour Evening Away timer ends.** Lamps must go off at the next start. Test in Task 7.
5. **A reload while an automation is running** kills it halfway. The gate must refuse. Test in Task 1.

## File Structure

| File | Job |
|---|---|
| `tools/night.py` (new) | Gate, snapshot, diff, partial backup |
| `tools/rename_map.py` (new) | Plan, apply, verify, roll back a rename batch |
| `tools/stale_audit.py` (new) | Lists unused automations and scripts by class |
| `tests/static/test_static.py` (new) | Checks that need no Home Assistant (also run on GitHub) |
| `.github/workflows/validate.yml` (new) | Runs the static tests on every push |
| `custom_templates/presence.jinja` (new) | Presence filter and km conversion |
| `custom_templates/household_scenes.jinja` (new) | Light lists for I'm Leaving / I'm Home, day and night |
| `custom_templates/plain_notice.jinja` (new) | Turns entity IDs into names |
| `packages/presence.yaml` (new) | `sensor.presence_waqar`, `sensor.presence_maham`, `sensor.household_adults_home` |
| `packages/household_scenes.yaml` (new) | Runs the light lists when a scene is tapped |
| `packages/recorder.yaml` (new) | Storage settings |
| `packages/front_door_watch.yaml` (new, morning) | Unlocked notice |
| `packages/zigbee_buttons.yaml` (new, later) | Button dispatcher |

---

# PHASE 0: baseline and clean-up (v2.0.0)

### Task 0: Preflight and baseline

**Files:** Create `docs/superpowers/plans/2026-12-22-status.md`

- [ ] **Step 1:** In `/config`: `git status --short` shows nothing tracked as modified except `.shopping_list.json`. Anything else: commit it as `chore: pre-v2 runtime state`, unless it holds secrets.
- [ ] **Step 2:** `ha core info` shows version 2026.12.2 or later. Home Assistant flags 2026.12.2 as a critical security update. If older: do not update tonight, log it for the morning.
- [ ] **Step 3:** Full backup: `ha backups new --name "v2-baseline"`. Record the slug. It must be listed by `ha backups list`.
- [ ] **Step 4:** `git tag v2-baseline && git push origin v2-baseline`
- [ ] **Step 5:** `python3 tests/ha/run.py --all`. Save the pass/fail counts in the status file as the baseline. Known failures: `arrival_garage` case 9 and `climate_adaptive` "iPhone only" (I146), `homedeck` cases 1 and 5 (I147). `entity_map_p3` fails while the guest room lamp is offline (I134).
- [ ] **Step 6:** Turn `automation.adhan_asr` ON (it was off for 12-21 only) and confirm all five prayer automations read `on`. This plays nothing until Asr.
- [ ] **Step 7:** Record in the status file, read only: `input_boolean.arrival_garage_live`, both `arrival_garage_armed_*` flags, `sensor.climate_household`, both persons (home or away only), `number.outdoor_garage_door_auto_close_timer`. If that timer is above 0, put it at the top of the morning list, because the garage must never close by itself.
- [ ] **Step 8:** Commit the status file (one checkbox per task, "Morning" list, backup slugs) and push.

### Task 1: Night tooling and CI

**Files:** Create `tools/night.py`, `tests/static/test_static.py`, `.github/workflows/validate.yml`. Modify `tests/ha/run.py`. Branch `chore/v2-tooling`. No reload.

**Interfaces (produced, used by every later task):**
- `night.py gate [--daytime]`: prints `OK`, or `WAIT: <reason>` with exit 1.
- `night.py snap <name>` writes `/data/night/<name>.json`. `night.py diff <name>` prints `NO PHYSICAL CHANGE`, or one line per change with exit 1.
- `night.py backup <name>` calls `hassio.backup_partial` with `homeassistant: true`, waits, prints the slug, exits 1 on failure. If that action is refused, use `ha backups new --name <name>`.
- Pure functions for tests: `gate_reasons(now, automations, garage, prayers, daytime=False) -> list[str]` and `physical_diff(before, after, household) -> list[str]`.
- New `run.py` case type `template_file`: fields `file`, `template`, `expect`. It sends the file's text from the current checkout followed by `template` to `/api/template`, so macros are tested before they are deployed. Do not use `{% import %}` in these cases.

- [ ] **Step 1: Write failing tests** in `tests/static/test_static.py`:

```python
P = [dt(6, 10)]  # one prayer time; dt(h, m) = 2026-12-22 local
def test_gate_ok(self):            self.assertEqual(gate_reasons(dt(2,0), [], "closed", P), [])
def test_gate_running(self):       self.assertTrue(gate_reasons(dt(2,0), [("automation.x",1)], "closed", P))
def test_gate_garage_open(self):   self.assertTrue(gate_reasons(dt(2,0), [], "open", P))
def test_gate_blackouts(self):
    for h, m in [(2,50),(3,29),(4,5),(4,39),(5,15),(5,59)]:
        self.assertTrue(gate_reasons(dt(h,m), [], "closed", P), (h,m))
def test_gate_prayer_daytime(self):
    self.assertTrue(gate_reasons(dt(6,0), [], "closed", P, daytime=True))
    self.assertEqual(gate_reasons(dt(9,0), [], "closed", P, daytime=True), [])
def test_diff_light(self):
    self.assertTrue(physical_diff({"light.a":{"s":"off"}}, {"light.a":{"s":"on"}}, "home"))
def test_diff_ignores_charger(self):
    self.assertEqual(physical_diff({"switch.kiosk_charger":{"s":"on"}}, {"switch.kiosk_charger":{"s":"off"}}, "home"), [])
def test_all_yaml_parses(self): ...        # every tracked *.yaml, with !include and !secret accepted
def test_automation_ids_unique(self): ...  # across packages/*.yaml
def test_garage_never_closes(self): ...    # "cover.close_cover" in no package
def test_lock_calls(self): ...             # lock.unlock only in arrival_804_lock.yaml; lock.lock nowhere
def test_open_cover_one_place(self): ...   # cover.open_cover only in arrival_garage.yaml
def test_adhan_gate_no_initial(self): ...  # input_boolean.adhan_enabled has no "initial" (I60)
```

- [ ] **Step 2:** Run them. Expected: errors, `night` not found.
- [ ] **Step 3: Implement.** Reuse `call` and `ws_call` from `tests/ha/run.py`. Rules:
  - `gate` blackouts: 02:50-03:30 (nightly backup, self-tests), 04:05-04:40 (database purge, backup clean-up), from 05:15 until 15 minutes after Fajr. Also 15 min before to 20 min after any prayer (`sensor.living_room_adhan_*_prayer`), garage `open`, `opening` or `closing` (a myQ dropout does not block), or any automation or script with `current` above 0. `--daytime` keeps the prayer, garage and running checks only.
  - `snap` covers: `light.*` (not `light.820kiosk_*`), `cover.*`, `lock.*`, `climate.*` (mode and setpoints), `media_player.*` (state and volume), and `switch.outdoor_porch_tp`, `switch.outdoor_driveway_tp`, `switch.kitchen_kitchen`, `switch.nursery_hatch_brown_noise`.
  - `diff` waits up to 3 minutes for `unavailable` devices to return. It ignores devices unavailable in the "before" file, and a setpoint equal to the away band (heat/cool 68-78, or cool 78) while `sensor.climate_household` is `away`. After batch R1 it matches the renamed kitchen switch through the rename CSV.
- [ ] **Step 4:** Static tests pass. `python3 tools/night.py snap t1 && python3 tools/night.py diff t1` prints `NO PHYSICAL CHANGE`.
- [ ] **Step 5:** Add `validate.yml`: on push and pull request, `actions/checkout@v4`, `pip install pyyaml`, `python3 -m unittest discover -s tests/static -v`.
- [ ] **Step 6:** Commit `chore(ci): night guard, static tests, GitHub validation`, push, merge. If GitHub refuses the push because the token may not change workflows, move the file to `docs/ci/validate.yml`, commit again, and list it for the morning.

### Task 2: Clean-up

**Files:** Create `tools/stale_audit.py`. Modify `packages/homedeck_watch.yaml`, `packages/prayer_voice.yaml`, `tools/homedeck_check.py`, `tests/ha/suites/homedeck.yaml`, `docs/issues.md`. Branch `feat/v2.0-cleanup`. Reload: automations.

- [ ] **Step 1: Dead automations.** Confirm each is `unavailable` with `restored: true` and has no YAML, then remove it from the registry with `ha_remove_entity`:
  - `automation.climate_validation_daily_report`
  - `automation.climate_validation_did_the_rule_work`
  - `automation.garage_arrival_downstairs_lights_on_after_dark`
- [ ] **Step 2: `stale_audit.py`** prints a table: entity, last triggered, referenced by, class.
  - `active`: ran in the last 7 days.
  - `dead`: `restored: true`, no YAML.
  - `orphan`: a script or automation not run for 7 days that nothing references and that has no trigger.
  - `watcher`: not run for 7 days, but it waits for a failure or a rare event.
- [ ] **Step 3:** Delete `dead` and `orphan` items (YAML edit, then registry). Expected from the 12-21 export: only the three above. **Do not delete a `watcher`.** Put the watcher table in the status file under "Morning: keep or delete?" with one plain sentence each on what is lost.
- [ ] **Step 4: HomeDeck check (I147).** Read the installed HomeDeck version. Review its changes since 0.19.4 for the four things the check guards: garage asks first, 804 hidden, "Turn all on" off, no missing devices. If all hold, set `REVIEWED` to that version. If something is unclear, leave it and log why. Update the "pages and menu order" case to expect the single page `Favorites`.
- [ ] **Step 5: Quiet nights.** Move `homedeck_daily_self_test` 03:25 to `09:40:00` and `prayer_voice_daily_self_test` 03:15 to `09:55:00`, with descriptions and comments.
- [ ] **Step 6: HaCasa.** If a dashboard resource containing `HaCasa` exists, save its URL in the status file and remove that resource through ha-mcp. Leave its files on disk.
- [ ] **Step 7: Door sensor (I119, I133).** Disable, do not delete, `binary_sensor.living_room_front_door_current_status_of_the_door`. It belongs to the lock and reads open while locked.
- [ ] **Step 8: E17 on hold.** Add an issue: "E17: on hold for owner review. No definition found in Home Assistant, repo or tests. Not blocking." Create nothing else.
- [ ] **Step 9:** Task Loop. Suites `homedeck`, `prayer_voice`, `entity_map_p3`. Commit `feat(v2.0): clean-up`, then `git tag v2.0.0 && git push origin v2.0.0`.

---

# PHASE 1: storage, nursery, names (v2.1.0)

### Task 3: Recorder and the one restart

**Files:** Create `packages/recorder.yaml`, `tests/ha/suites/recorder.yaml`. Branch `feat/v2.1-recorder`.

- [ ] **Step 1: Write the package** (exact values):

```yaml
recorder:
  commit_interval: 300
  purge_keep_days: 3
  auto_purge: true
  exclude:
    domains: [media_player, update, weather]
    entity_globs:
      - sensor.*_uptime*
      - sensor.*_reboot_count*
      - sensor.*_rssi*
      - sensor.*_signal_strength*
      - sensor.*_signal_level*
      - sensor.*_linkquality*
      - sensor.820kiosk*
      - sensor.load_*
    entities: [sun.sun]
```

  Tablet battery history stays, through `sensor.kiosk_battery_*`. **Cost to know:** at the next 04:12 purge, history older than 3 days is gone (the default is 10). The `v2-baseline` full backup must exist first.
- [ ] **Step 2: Suite:** `sensor.kiosk_battery_level` is a number; a `command` case checks through the history API that `sun.sun` has no rows from the last 10 minutes. Run it 15 minutes after the restart.
- [ ] **Step 3:** Task Loop steps 1 to 6. **Do not reload.**
- [ ] **Step 4: Make the restart silent.** Check each line:
  - `input_number.adhan_saved_volume` is 0. If not, skip the restart, because startup would change a HomePod volume.
  - No light automation running, garage closed, gate `OK`.
  - `automation.turn_off` these two, and write "RE-ENABLE" with their names in the status file and commit it: `automation.outdoor_porch_and_driveway_on_at_sunset_off_at_sunrise` (it sets the porch at every start) and `automation.evening_lights_off_when_everyone_has_left`.
- [ ] **Step 5:** `ha core restart`. Poll until the API answers, at most 10 minutes.
- [ ] **Step 6:** Wait 6 minutes, then turn both automations back ON and confirm `on`. Clear "RE-ENABLE".
- [ ] **Step 7:** Confirm `input_boolean.adhan_enabled` and all five prayer automations are `on`, `sensor.climate_household` has a value, and the persons load. Run `night.py diff`, then suites `recorder`, `adhan`, `climate_adaptive`.
- [ ] **Step 8:** Push, tick. **If no gate window is left tonight:** revert the merge, keep the branch, list for the morning.

### Task 4: Nursery isolation

**Files:** Modify `scenes.yaml`, `tests/ha/suites/scenes_household.yaml`, `tests/static/test_static.py`. Create `tests/ha/suites/nursery_isolation.yaml`. Branch `feat/v2.1-nursery`. Reload: scenes.

- [ ] **Step 1: Failing tests.**
  - Static: in `scenes.yaml` the word `nursery` appears only under `story_time`.
  - Suite: expand each of `light.downstairs_lights`, `light.upstairs_lights`, `light.indoor_lights`, `light.outdoor_lights` two levels deep and count members matching `nursery|hatch`; expect `^0$`.
  - `scenes_household`: "Turn off lights" becomes the 13-light list below. The "covers every individual indoor light" case also rejects `nursery`.
- [ ] **Step 2:** Remove the three `light.nursery_*` entries from `turn_off_lights` and `im_leaving`. 13 lights remain in each: `game_room_lamp`, `guest_room_lamp`, `guest_room_nightstand`, `kitchen_ceiling`, `living_room_buffet`, `living_room_console_lamp`, `living_room_floor_lamp`, `living_room_side_table`, `master_bedroom_dresser`, `master_bedroom_mahams_lamp`, `master_bedroom_waqars_lamp`, `study_floor_lamp`, `study_nightstand`.
- [ ] **Step 3: Groups** (UI helpers, through ha-mcp). Read and save the current members of `light.downstairs_lights` and `light.indoor_lights` in the status file first; that is the rollback. Remove `light.nursery_lights` or the single nursery lamps, whichever is listed. Change nothing else. Saving a group does not switch lights; `diff` proves it.
- [ ] **Step 4:** Task Loop. Commit `feat(nursery): out of all-off scenes and house groups`.
- [ ] **Step 5:** Morning list: "HomeDeck's own all-off button on the kitchen tablet may still switch the Nursery off. It is HomeDeck's code, and I cannot confirm whether it can skip a room."

### Task 5: Renames R1 and R2

**Files:** Create `tools/rename_map.py`, `docs/design/renames-v2-r1.csv`, `-r2.csv`, `tests/ha/suites/renames_v2.yaml`. Modify every file `apply` rewrites. Branches `feat/v2.1-rename-r1`, then `feat/v2.1-rename-r2`. Reload: templates, automations.

**Interfaces:** `rename_map.py plan|apply|verify|rollback <R1|R2|R3>`. `new_id(entity_id: str) -> tuple[str, str] | None` returns (batch, new ID).

Rules, first match wins, on the part after the dot. Skip the domains `automation`, `script`, `scene`, `zone`, `input_*`, `timer`.

| Batch | Old pattern | New |
|---|---|---|
| R1 | `changing_table_X` | `nursery_changing_table_X` |
| R1 | `dresser_X`, `mahams_lamp_X`, `waqars_lamp_X` | `master_bedroom_` + same |
| R1 | `driveway_restart`, `porch_restart` | `outdoor_` + same |
| R1 | `kitchen_restart`; `kitchen_kitchen_X`; `kitchen_kitchen` | `kitchen_ceiling_restart`; `kitchen_ceiling_X`; `kitchen_ceiling` |
| R1 | `smart_plug_X_2`; `smart_plug_X` | `guest_room_nightstand_X`; `study_floor_lamp_X` |
| R1 | `smart_wi_fi_light_switch_X` | `outdoor_porch_matter_X` |
| R1 | `800_series_long_range_usb_controller_X` | `system_zwave_controller_X` |
| R2 | `(kitchen\|appliances)_dishwasher_fd867033b_[dishwasher_]X` | `kitchen_dishwasher_X` |
| R2 | `kitchen_microwave_030000124344_[microwave_]X` | `kitchen_microwave_X` |
| R2 | `kitchen_oven_sngd094556q_X`; `oven_sabbath_mode` | `kitchen_oven_X`; `kitchen_oven_sabbath_mode` |
| R2 | `milos_poop_can_X` | `laundry_milos_poop_can_X` |
| R2 | `nest_thermostat_X_2`; `nest_thermostat_2` | `downstairs_thermostat_X`; `downstairs_thermostat` |
| R2 | `nest_thermostat_X`; `nest_thermostat` | `upstairs_thermostat_X`; `upstairs_thermostat` |
| R2 | `192_168_1_39*`; `example_com*` | `system_networkpi*`; `system_networkpi_dns*` |
| R2 | `820_purmela` | `kiosk_tablet` |
| R3 | `garage_door_remote_control_lockout` (Door B, disabled; do this one first) | `shared_garage_door_remote_control_lockout` |
| R3 | `general_garage_door_garage_door_2`; `general_garage_door_X_2` | `shared_garage_door`; `shared_garage_door_X` |
| R3 | `general_garage_door_garage_door` | `garage_door` |
| R3 | `general_garage_door_X`; `outdoor_garage_door_X` | `garage_door_X` |
| R3 | `living_room_living_room_homepod`; `living_room_living_room_tv` | `living_room_homepod`; `living_room_tv_box` |

Checked against the 12-21 export: **R1 91, R2 102, R3 25, total 218**, no two old IDs share a new one. Live counts may differ slightly. A collision or a difference above 10% stops the batch.

- [ ] **Step 1: Failing static tests** for `new_id`: `sensor.nest_thermostat_temperature_2` gives `("R2","sensor.downstairs_thermostat_temperature")`; `select.smart_plug_power_on_behavior_2` gives `("R1","select.guest_room_nightstand_power_on_behavior")`; `cover.general_garage_door_garage_door` gives `("R3","cover.garage_door")`; `person.820_purmela` gives `("R2","person.kiosk_tablet")`; `light.kitchen_ceiling`, `climate.upstairs` and `lock.804_front_door` give `None`.
- [ ] **Step 2: Implement.**
  - `plan` writes the CSV (old, new) and prints counts and collisions.
  - `apply`, in this order: (a) save the HomeDeck settings with `homedeck_setup.py export dashboards/homedeck/config-before-<batch>.json`; (b) rename in the entity registry; (c) replace IDs in `packages/`, `custom_templates/`, `tests/ha/suites/`, `tools/*.py` (not `tools/rename_map.py`), `glasshome/config.yaml`, `dashboards/lights-basic.yaml`, `docs/entities.md`, `docs/voice-exposure.md`; (d) replace IDs in HomeDeck's settings, keys and values, including the `entity:<id>` form; (e) replace IDs in UI-made dashboards.
  - `apply`, `verify` and `rollback` work from the committed CSV, in file order. Replace all IDs in one pass over each text: in R3, Door A's new lockout ID is Door B's old one.
  - Match whole IDs only: no `[a-z0-9_]` directly before or after. A dot before is allowed, because `states.cover.X` is used.
  - History files (`docs/sessions/`, `docs/prompts/`, `docs/decisions.md`, old `dashboards/*.json`) are never rewritten.
  - `verify` fails if an old ID is still in the registry, in those files, in HomeDeck or in a UI dashboard, or if a HomeDeck entry for a lock or cover lacks `confirm: true`.
  - `rollback` applies the CSV in reverse.
- [ ] **Step 3: R1.** `plan R1`, commit the CSV, Task Loop with `apply R1` run directly after the merge, commit the rewritten files, reload, `verify R1`.
- [ ] **Step 4: R2.** The same. Then confirm `sensor.downstairs_thermostat_temperature` is on the same device as `climate.downstairs`, and the upstairs pair likewise.
- [ ] **Step 5:** Run every suite. No new failure against the Task 0 baseline. Tag and push `v2.1.0`.

---

# PHASE 2: notices (v2.2.0)

### Task 6: Plain-English notices

**Files:** Create `custom_templates/plain_notice.jinja`, `tests/ha/suites/plain_notice.yaml`. Modify `packages/notifications.yaml`, `packages/climate_adaptive.yaml` (notice text only), `tests/static/test_static.py`. Branch `feat/v2.2-notices`. Reload: custom templates, scripts, automations.

**Interfaces:** macro `plain(text) -> str` replaces every entity ID with its friendly name, or with the ID's words if it has none. `notify_household` uses it for title and message.

- [ ] **Step 1: Failing tests** (`template_file`):
  - `plain('climate.upstairs is unavailable')` has no `climate.` in it.
  - `plain('sensor.does_not_exist_x is off')` gives `^does not exist x is off$`.
  - `plain('Garage Door is opening now.')` is unchanged.
  - `plain('Open at 7:30 p.m. today')` is unchanged. Only real Home Assistant domains count as entity IDs.
- [ ] **Step 2: Failing static tests:** `notify.` actions appear only in `notifications.yaml` and `location_refresh.yaml`; no `message:` text holds a literal entity ID.
- [ ] **Step 3:** Implement. In `climate_adaptive_self_test` replace raw IDs with names, and end every failure notice with what to check: "The upstairs thermostat is offline. Check that its screen is on and that Wi-Fi works."
- [ ] **Step 4:** Read every other `level: urgent` or `critical` message in `packages/`. Each must say what failed and what to look at. Fix the ones that do not. Leave `arrival_804_lock.yaml` alone; list any there for the morning.
- [ ] **Step 5:** Task Loop. Do not send a test notice. Tag and push `v2.2.0`.

---

# PHASE 3: presence, scenes, arrival, climate (v2.3.0)

### Task 7: Presence, Evening Away and daylight scenes (live tonight)

**Files:** Create `custom_templates/presence.jinja`, `custom_templates/household_scenes.jinja`, `packages/presence.yaml`, `packages/household_scenes.yaml`, `tests/ha/suites/presence.yaml`. Modify `packages/evening_lights.yaml`, `packages/evening_away_lights.yaml`, `scenes.yaml`, `tests/ha/suites/scenes_household.yaml`. Branch `feat/v2.3-presence`. Reload, in this order: custom templates, input booleans, timers, templates, scenes, automations.

**Interfaces (produced):**
- `to_km(d)`, `reading_is_bad(raw, accuracy)`, `presence_next(prev, raw, accuracy, bad_minutes)`
- `sensor.presence_waqar`, `sensor.presence_maham`: filtered person state, attribute `bad_since` (`ok`, or the time the reading went bad)
- `sensor.household_adults_home`: 0, 1 or 2. A presence of `unknown` counts as home, so lights are never switched off on a guess. It is `unavailable` until both presence sensors have a `bad_since` value.
- `scene_plan(name, sun_up)` returns JSON `{"on": [...], "off": [...]}`
- `input_boolean.evening_away_running`, `timer.evening_away` (2 h, `restore: true`)

- [ ] **Step 1:** Write `custom_templates/presence.jinja` exactly (checked with sample inputs outside Home Assistant):

```jinja
{%- macro to_km(d) -%}
{{ (d | float(0)) * 110.574 / distance(0, 0, 1, 0) }}
{%- endmacro -%}

{%- macro reading_is_bad(raw, accuracy) -%}
{{ 'yes' if raw in ['unknown', 'unavailable', 'none', ''] or (accuracy | float(0)) > 50 else '' }}
{%- endmacro -%}

{%- macro presence_next(prev, raw, accuracy, bad_minutes) -%}
{%- if not (reading_is_bad(raw, accuracy) | trim) -%}{{ raw }}
{%- elif prev not in ['unknown', 'unavailable', 'none', ''] and (bad_minutes | float(0)) < 15 -%}{{ prev }}
{%- elif raw in ['unknown', 'unavailable', 'none', ''] -%}unknown
{%- else -%}{{ raw }}{%- endif -%}
{%- endmacro -%}
```

  `to_km` works whether `distance()` returns miles or km: 110.574 is one degree of latitude at the equator, in km.
- [ ] **Step 2: Failing tests** (`template_file`):

| Case | Expect |
|---|---|
| `to_km(distance(0,0,1,0)) \| float \| round(1)` | `110.6` |
| `presence_next('home','not_home',12,0)` | `not_home` |
| `presence_next('home','not_home',100,0)` | `home` |
| `presence_next('home','not_home',100,16)` | `not_home` |
| `presence_next('home','unavailable','',5)` | `home` |
| `presence_next('home','unavailable','',15)` | `unknown` |
| `scene_plan('im_leaving', false)` | on: the 4 `away` lamps; off: the other 9 of the 13 in Task 4 |
| `scene_plan('im_leaving', true)` | on: none; off: all 13 |
| `scene_plan('im_home', false)` | on: the 7 lamps in today's scene; off: none |
| `scene_plan('im_home', true)` | both empty |
| any `scene_plan` | no `nursery`, `hatch` or `outdoor` |

- [ ] **Step 3: `packages/presence.yaml`.** Trigger-based template sensors on state changes of `person.waqar_habib` and `person.maham_habib`, every minute, at start and on template reload. `bad_since` is set when a reading first goes bad and is `ok` otherwise. The `unavailable` rule on `sensor.household_adults_home` matters: without it the count would start at 2 and drop to 0 while the sensors load, which looks like everyone leaving and would switch lamps off. It must not change every minute, to spare the SD card.
- [ ] **Step 4: Departure rule** (`evening_lights_off_when_everyone_leaves`): trigger on `sensor.household_adults_home` below 1 for 5 min. Add this condition, so a reload, a restart or the sensor's first value never switches lamps off:

```yaml
- condition: template
  value_template: "{{ trigger.from_state is not none and trigger.from_state.state | int(0) >= 1 }}"
```

  Skip while `input_boolean.evening_away_running` is on (replaces the `current` check). The sunset rules read `sensor.household_adults_home` instead of `zone.home`.
- [ ] **Step 5: Evening Away without a delay.** The start run turns on the `away` lamps, sets the flag, starts the timer and sends its notice. A second automation, `evening_away_finish`, triggers on `timer.finished` for `timer.evening_away` **and** on Home Assistant start; condition: flag on and timer idle; action: lamps off, flag off, quiet notice. The start trigger is required: Home Assistant's timer page says `timer.finished` does not trigger automations when the timer ran out while it was stopped.
- [ ] **Step 6: Scenes.** `scene.i_m_leaving` and `scene.i_m_home` keep their names and icons with `entities: {}`, so HomeDeck does not change (the empty `scene.away` shows it lists empty scenes). An automation triggers on their state change and applies `scene_plan`. Condition: the scene's timestamp is at most 10 s old. Without that, a restart would replay the last tap and switch lights.
- [ ] **Step 7: Static tests:** no `delay` of an hour or more in `packages/`; `zone.home` is not used as a trigger or condition in any package; `evening_away_finish` has a Home Assistant start trigger; the departure rule holds the `from_state` condition; `sensor.household_adults_home` has an `availability` template.
- [ ] **Step 8:** Task Loop. Live checks: `sensor.household_adults_home` matches the two persons; `night.py diff` after 6 minutes is clean **even if nobody is home** (Review Focus 1).
- [ ] **Step 9: Trackers, only after Step 8 is clean.** Save both tracker lists in the status file, then remove `device_tracker.kiosk` from `person.kiosk_tablet` (I139) and `device_tracker.waqars_iphone_apple_watch` from `person.waqar_habib` (I146; restores the "iPhone only" rule of I104). Wait 6 minutes and run `diff` again.
- [ ] **Step 10:** Suites `presence`, `scenes_household`, `evening_outdoor`, `arrival_garage` (case 9 now passes). Tag and push `v2.3.0-rc.1`.

### Task 8: Garage arrival (BUILD ONLY)

**Files:** Modify `packages/arrival_garage.yaml`, `custom_templates/arrival_garage.jinja`, `tests/ha/suites/arrival_garage.yaml`. Branch `am/garage`. **Do not merge.** Use the current entity IDs; R3 rewrites them later.

**Interfaces:** macro `arrival_decision(door, activity, accuracy, person_state, fault, vacation, prev_fix_min, entry_age_s, since_open_s)` returns exactly one of `open`, `already_open`, `silent:<reason>`, `blocked:<plain reason>`. Dry run or live is decided outside it.

- [ ] **Step 1: Failing tests.** Good values: `closed, Automotive, 10, home, off, off, 1, 5, 99999`.

| Changed input | Expect |
|---|---|
| none | `open` |
| `since_open_s` 599 / 600 | `blocked:it already opened in the last 10 minutes` / `open` |
| `entry_age_s` 180 / 181 | `open` / `silent:late` |
| door `closed`, `entry_age_s` 660, `since_open_s` 660 (door closed again before the second arrival ran) | `silent:late` |
| door `open` or `opening` | `already_open` |
| activity `Walking` | `silent:not driving` |
| accuracy 50 | `blocked:the phone location is not precise enough` |
| `prev_fix_min` 31 | `blocked:the phone had not sent a location for 31 minutes before this` |
| fault `on` / vacation `on` / door `unavailable` | `blocked:` with a plain reason |

- [ ] **Step 2: Implement.** Checks run in this order: late, not driving, unavailable, already open, then the rest. In the open rule:
  - `mode: queued`, `max: 4`, no `max_exceeded`. Clear the person's armed flag first.
  - `entry_age_s` is `now()` minus `trigger.to_state.last_updated`, calculated when the run starts its checks.
  - The run ends after the 2-minute "did it open" check. The 15-minute wait moves to a new automation `arrival_garage_still_open`: cover not closed for 15 min, last arrival open under 20 min ago, and only by day with someone home. The left-open watch already covers the other cases, so there is no double notice.
  - Kitchen and lamp step for `open` **and** `already_open`: sun below horizon and the other adult not home, or home for less than 3 minutes. Then turn on label `evening` (no Nursery) and end Evening Away (cancel timer, flag off). If the other adult was already home: keep today's rule, kitchen ceiling only when `light.indoor_lights` is off.
  - The thermostat restore stays with the climate rule, which acts when someone is home.
  - Arming distance: `to_km(distance) * 1000 > radius + 50`. Today "100 m" is really 161 m, because `distance()` returns miles.
  - New `arrival_garage_clear_stale_flag`: person home for 10 min and flag still on: turn it off.
- [ ] **Step 3: Static tests:** the open rule is `queued`; no wait in it is longer than 2 min; `cover.open_cover` appears once.
- [ ] **Step 4: Check without deploying.** In `/config`: `git switch --detach am/garage`, `ha core check`, `git switch main`. No reload while detached. Confirm `git status` shows `main`.
- [ ] **Step 5:** Commit `feat(garage): queued arrivals, 600 s cooldown, night arrival (not deployed)`, push, tick as BUILT.

### Task 9: Climate (BUILD ONLY)

**Files:** Modify `packages/climate_adaptive.yaml`, `tests/ha/suites/climate_adaptive.yaml`. Branch `am/climate`. **Do not merge.**

- [ ] **Step 1: Household sensor (I138).** Use `sensor.presence_*` for home and unknown, and `to_km(distance(...)) <= 5`. Test: 5.2 miles gives 8.4 km, so it is not `coming_home`.
- [ ] **Step 2:** The `coming` trigger gets `for: "00:02:00"`.
- [ ] **Step 3: 24 h life for saved setpoints.** New helpers `input_datetime.climate_saved_until_upstairs` and `_downstairs`, set to now + 24 h whenever `climate_adaptive_apply` saves. `climate_adaptive_restore` uses saved values only before that time, otherwise the fallback band (70-76 downstairs, 69-76 upstairs). Put the choice in a macro `saved_or_fallback(saved, until_ts, now_ts, floor)` with tests at 23 h 59 min, 24 h 01 min, and empty.
- [ ] **Step 4:** The 3-hour manual hold is unchanged. Static test: `timedelta(hours=3)` is still there.
- [ ] **Step 5:** Detached check as in Task 8 Step 4. Commit, push, tick as BUILT.

### Task 10: Front door notice (BUILD ONLY)

**Files:** Create `packages/front_door_watch.yaml`, `tests/ha/suites/front_door_watch.yaml`. Branch `am/front-door`. **Do not merge.** Notice only; it never locks.

- [ ] **Step 1:** Macro `door_notice_due(state, unlocked_min, adults_home, hour)` with tests: unlocked 10 min at 23:00 with 2 home gives `yes`; 9 min gives empty; 10 min at 14:00 with 1 home gives empty; 10 min at 14:00 with 0 home gives `yes`; `locked` or `unavailable` gives empty. Night is 22:00 to 06:00.
- [ ] **Step 2:** Automation every 5 min on `lock.living_room_front_door`. One notice per unlocking, both phones, `normal`: "The front door has been unlocked for 10 minutes. Lock it from the door or the Home app."
- [ ] **Step 3:** Detached check, commit, push, tick as BUILT.

---

# PHASE 4: handoff and close (v2.4.0 after the soak)

### Task 11: Handoff documents and held items

**Files:** Create `docs/design/backend-contract-v2.md`, `docs/voice-shadow-prep.md`. Modify `docs/issues.md`, `docs/decisions.md`, `docs/milestones.md`. Docs go to `main`.

- [ ] **Step 1: Contract for the UI/UX team.** Stable IDs to build on: room, floor and house light groups, both thermostats, front door, garage (`cover.garage_door` after R3), presence, scenes. State which IDs freeze after v2.3.0. State that `guest_mode`, `vacation_mode` and `quiet_hours_override` do not exist (owner skipped them).
- [ ] **Step 2: Voice prep, ON HOLD.** Write the pipeline settings, exposure limits (no locks, garage or appliances), the $10 monthly cap (D100), and a test card of 20 questions and 10 commands. Create no pipeline, integration or key. First line: "ON HOLD: needs owner review". Siri stays primary (D98).
- [ ] **Step 3:** Record decisions D132 onward: the 14 answers and each row of section 3. Update I119, I138 to I142, I145 to I147 with "live", "built, not deployed" or "open".

### Task 12: Close the night (always run)

- [ ] **Step 1:** `/config` is on `main`, clean and pushed. "RE-ENABLE" is empty. All automations that were on at Task 0 are on, except those removed.
- [ ] **Step 2:** `python3 tests/ha/run.py --all`. Compare with the baseline. New failures get an issue.
- [ ] **Step 3:** `night.py diff` against the first snapshot of the night. Explain any line.
- [ ] **Step 4:** Remove worktrees of merged branches. Keep the `am/*` branches.
- [ ] **Step 5:** Write `docs/sessions/2026-12-22-v2-overnight.md` and the top of `HANDOFF.md`: what is live, what is built, what failed, backup slugs, the morning list. Commit and push.
- [ ] **Step 6:** One notice through `script.notify_household`, `to: waqar`, `level: quiet`: "Overnight work finished. X of 11 tasks are done, Y need you. Nothing was switched on or moved." Use the last sentence only if every `diff` was clean.

---

# 7. Morning: owner present, after Fajr

**Check first (about 10 minutes):**

1. Read the top of `HANDOFF.md`.
2. Tap "I'm Home" and "I'm Leaving" in daylight. No light should come **on**.
3. Turn a Nursery lamp on, tap "Turn off lights". The Nursery lamp stays on. Turn it off by hand.
4. Close and reopen HomeDeck on both phones and the tablet. An open copy can write old settings back.
5. In the Home app: no charger plug, oven or dishwasher Sabbath switch, or tablet screen.

**Then paste AM1, which is the morning deploy prompt:**

```text
AM1 (morning deploy, Habib Home v2.0). I am home and watching. HomeDeck is closed on both phones and the tablet.
GREEN LIGHT to deploy, one at a time, waiting for my "next" after each:
  1. am/garage   2. am/climate   3. am/front-door   4. rename batch R3 (garage, HomePods, TV)
Use the Task Loop in docs/superpowers/plans/2026-12-22-habib-home-v2.md with "night.py gate --daytime".
Garage: set input_boolean.arrival_garage_live OFF before the merge, and turn it ON only when I say so after
the suite passes. Never move the door yourself.
Climate: on merge, set climate_saved_until_* to now + 24 h for any floor that has saved setpoints.
R3: before renaming, store confirm:true in HomeDeck for BOTH the old and the new garage ID. After it, run
rename_map.py verify R3, the suites adhan, arrival_garage, garage_left_open and homedeck, and tell me the
next prayer that will be the first live test of the renamed HomePod.
Then tag v2.3.0, walk me through the "Morning" list in the status file, and stop.
```

- **After R3:** reopen HomeDeck everywhere, tap the garage tile, and check that it **asks first**. Cancel.
- **First Adhan after R3** is the live test of the new HomePod name. If it is silent: `rename_map.py rollback R3`.
- **Garage test:** one real drive home each. If you can, one arrival together, closing the door within 10 minutes. It must not open again.

**Your list:**

| Item | How |
|---|---|
| Watchers: keep or delete? | Table in the status file. Recommendation: keep |
| Put the permissions back | Shell: `cd /config && git revert --no-edit $(git log --format=%h -1 --grep="chore(perm): allow restart")` then `git push` |
| Garage in Apple Home (optional) | After R3: Settings, Devices & services, HomeKit Bridge, Configure, tick `cover.garage_door` |
| Guest room lamp offline (I134) | Check its power and Wi-Fi, and sign in to AiDot again |
| Empty "Away" scene | Say "delete" or "keep" |
| E17 and voice | Review when ready; both on hold |
| `v2-baseline` backup | Download it if you want it past 12-25. Manual backups older than 3 days are pruned |

# 8. Soak, then v2.4.0

- Two to three days with no code changes, except fixes as `v2.3.x`.
- Pass: no light, lock, garage or thermostat action you did not expect; no repeated "Welcome home"; all prayers played; HomeDeck check quiet.
- Then say "tag v2.4.0". From there, entity IDs are frozen for the UI/UX team.

# 9. Zigbee (later, after your prep)

**Decision:** ZHA, not Zigbee2MQTT. Best for 9 devices: no broker or extra app to run, and its network is saved in the normal backups. Tradeoff: Zigbee2MQTT exposes more device settings. Switching later means pairing all 9 again.

**Your prep:**

1. Dongle-P on a 1.5-2 m shielded USB 2.0 extension, in a **USB 2.0 (black) port**, away from the Z-Wave stick, router and Wi-Fi access point.
2. Batteries in, devices labelled M1-M5, B1-B3 and T1. Do not pair yet.
3. Fill this in. Empty cells mean "pair it, but it controls nothing".

| Device | Room | What it should do |
|---|---|---|
| M1 to M5 motion | | |
| B1 to B3 button (single / double / hold) | | |
| T1 AirGuard temperature and pressure | | Reading only |

**Then paste Z1, which is the Zigbee prompt:**

```text
Z1 (Zigbee onboarding, Habib Home v2.0). GREEN LIGHT for ZHA with the Sonoff Dongle-P and 9 devices. My table: <paste>.
Follow section 9 of docs/superpowers/plans/2026-12-22-habib-home-v2.md. One step at a time; wait for my output.
```

- [ ] **Z1.1** Backup `pre-zigbee`. Confirm the dongle shows under `/dev/serial/by-id/` and is not the Zooz Z-Wave stick.
- [ ] **Z1.2** Owner adds "Zigbee Home Automation" in the UI: radio type `znp`, new network, **channel 25** before any device is paired. Confirm the channel on the network page.
- [ ] **Z1.3** Pair one device at a time, at its final place. Name them `<area>_motion`, `<area>_button`, `<area>_air_*`. Set the motion timeout to 10 s if ZHA offers the setting; if not, record the default.
- [ ] **Z1.4** Hide new entities from voice (Assist) and leave them off the HomeKit bridge.
- [ ] **Z1.5** Build `script.zigbee_button_intent_dispatcher` (fields `button`, `press`: `single`, `double` or `hold`) in `packages/zigbee_buttons.yaml`. It maps to the table. An empty cell does nothing. Tests: every button and press pair has an entry, and none reaches a lock, the garage or the Nursery.
- [ ] **Z1.6** Motion lights only where the table asks, one room at a time, owner present. Check after 24 h that all 9 still report. Tag `v2.5.0`.

# 10. Rollback

| Problem | Do this |
|---|---|
| One feature misbehaves | In `/config`: `git revert -m 1 <merge>`, `ha core check`, reload that domain, push |
| A rename batch | `python3 tools/rename_map.py rollback <batch>`, then revert its merge |
| Groups or person trackers | Put back the lists saved in the status file. Git does not hold these |
| Everything | Settings, System, Backups, restore `v2-baseline` (Home Assistant settings), then `git reset --hard v2-baseline` in `/config` |
| Home Assistant will not start | Console on the Pi 5 (**192.168.1.36**): `ha core logs`, `ha backups list`, `ha backups restore <slug>` |

Git covers only files. Groups, helpers, entity names and the HomeKit bridge live in Home Assistant's own storage, which is why each step also takes a backup.

# 11. TSD coverage

| TSD section | Where |
|---|---|
| 1.3 tests, disruption gate, HomeDeck hold | Global Constraints, Task 1 |
| 2.1 remediation roster | Task 2; kiosk IDs kept; guest lamp: owner; porch Matter switch already disabled |
| 3 names, nursery, floor and outdoor groups | Tasks 4 and 5 |
| 4 Zigbee; recorder; backups | Section 9; Task 3; the existing daily backup clean-up, checked by its suite |
| 4 IPv6 DNS posture | Morning, owner, in the My Spectrum app. Not reachable from the Pi 5 |
| 5 plain-English notices | Task 6 |
| 6 presence, garage, HVAC, HomeKit | Tasks 7, 8, 9; section 7 |
| 7 contract, voice, kiosk | Task 11; charging 30-80% kept; night look stays weather mood at 5% (D130), not Black; remote admin already LAN only |
| 8 schedule, rollback | Phases; section 10 |
