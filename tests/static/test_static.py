"""Static checks that need no Home Assistant (v2.0 plan, Task 1). Also run on GitHub.

Run: /usr/bin/python3 -m unittest discover -s tests/static -v   (from the repo root)
"""
from __future__ import annotations

import datetime as dt_mod
import re
import subprocess
import sys
import unittest
from pathlib import Path

import yaml

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "tools"))

from night import cause, cause_from_context, gate_reasons, physical_diff  # noqa: E402
from rename_map import new_id, retired_ids, rewrite_text  # noqa: E402

TZ = dt_mod.timezone(dt_mod.timedelta(hours=-6))


def dt(h: int, m: int) -> dt_mod.datetime:
    return dt_mod.datetime(2026, 12, 22, h, m, tzinfo=TZ)


class AnyTagLoader(yaml.SafeLoader):
    """Accepts !include, !secret, !input and every other HA tag."""


def _any_tag(loader, suffix, node):
    if isinstance(node, yaml.ScalarNode):
        return loader.construct_scalar(node)
    if isinstance(node, yaml.SequenceNode):
        return loader.construct_sequence(node)
    return loader.construct_mapping(node)


AnyTagLoader.add_multi_constructor("!", _any_tag)


def tracked_yaml() -> list[Path]:
    try:
        out = subprocess.run(["git", "ls-files", "*.yaml", "*.yml"], cwd=REPO,
                             capture_output=True, text=True, check=True).stdout.split()
        return [REPO / p for p in out if (REPO / p).exists()]
    except Exception:  # noqa: BLE001 - no git: fall back to a walk
        return [p for p in REPO.rglob("*.y*ml") if ".storage" not in p.parts]


def packages() -> dict[str, str]:
    return {p.name: p.read_text() for p in sorted((REPO / "packages").glob("*.yaml"))}


def code_lines(text: str) -> str:
    """Text without YAML comments, so a comment that names a forbidden action does not count."""
    return "\n".join(re.sub(r"(^|\s)#.*$", "", line) for line in text.splitlines())


P = [dt(6, 10)]  # one prayer time


class Gate(unittest.TestCase):
    def test_gate_ok(self):
        self.assertEqual(gate_reasons(dt(2, 0), [], "closed", P), [])

    def test_gate_running(self):
        self.assertTrue(gate_reasons(dt(2, 0), [("automation.x", 1)], "closed", P))

    def test_gate_garage_open(self):
        self.assertTrue(gate_reasons(dt(2, 0), [], "open", P))

    def test_gate_garage_dropout_does_not_block(self):
        self.assertEqual(gate_reasons(dt(2, 0), [], "unavailable", P), [])

    def test_gate_blackouts(self):
        for h, m in [(2, 50), (3, 29), (4, 5), (4, 39), (5, 15), (5, 59)]:
            self.assertTrue(gate_reasons(dt(h, m), [], "closed", P), (h, m))

    def test_gate_prayer_daytime(self):
        self.assertTrue(gate_reasons(dt(6, 0), [], "closed", P, daytime=True))
        self.assertEqual(gate_reasons(dt(9, 0), [], "closed", P, daytime=True), [])

    def test_gate_prayer_window_edges(self):
        q = [dt(12, 30)]
        self.assertEqual(gate_reasons(dt(12, 14), [], "closed", q), [])
        self.assertTrue(gate_reasons(dt(12, 15), [], "closed", q))
        self.assertTrue(gate_reasons(dt(12, 50), [], "closed", q))
        self.assertEqual(gate_reasons(dt(12, 51), [], "closed", q), [])


class Diff(unittest.TestCase):
    def test_diff_light(self):
        self.assertTrue(physical_diff({"light.a": {"s": "off"}}, {"light.a": {"s": "on"}}, "home"))

    def test_diff_ignores_charger(self):
        self.assertEqual(physical_diff({"switch.kiosk_charger": {"s": "on"}},
                                       {"switch.kiosk_charger": {"s": "off"}}, "home"), [])

    def test_diff_ignores_unavailable_before(self):
        self.assertEqual(physical_diff({"light.a": {"s": "unavailable"}}, {"light.a": {"s": "on"}}, "home"), [])

    def test_diff_away_band_ignored_when_away(self):
        b = {"climate.up": {"s": "heat_cool", "lo": 70, "hi": 76}}
        a = {"climate.up": {"s": "heat_cool", "lo": 68, "hi": 78}}
        self.assertEqual(physical_diff(b, a, "away"), [])
        self.assertTrue(physical_diff(b, a, "home"))

    def test_diff_follows_rename(self):
        b = {"switch.kitchen_kitchen": {"s": "off"}}
        a = {"switch.kitchen_ceiling": {"s": "off"}}
        self.assertEqual(physical_diff(b, a, "home", {"switch.kitchen_kitchen": "switch.kitchen_ceiling"}), [])
        a2 = {"switch.kitchen_ceiling": {"s": "on"}}
        self.assertTrue(physical_diff(b, a2, "home", {"switch.kitchen_kitchen": "switch.kitchen_ceiling"}))

    def test_diff_kiosk_screen_ignored(self):
        self.assertEqual(physical_diff({"light.820kiosk_screen": {"s": "on"}},
                                       {"light.820kiosk_screen": {"s": "off"}}, "home"), [])


class Renames(unittest.TestCase):
    def test_reused_id_is_not_retired(self):
        self.assertEqual(retired_ids([("switch.a", "switch.b"), ("switch.c", "switch.a")]), {"switch.c"})

    def test_new_id_examples(self):
        self.assertEqual(new_id("sensor.nest_thermostat_temperature_2"), ("R2", "sensor.downstairs_thermostat_temperature"))
        self.assertEqual(new_id("select.smart_plug_power_on_behavior_2"), ("R1", "select.guest_room_nightstand_power_on_behavior"))
        self.assertEqual(new_id("cover.general_garage_door_garage_door"), ("R3", "cover.garage_door"))
        self.assertEqual(new_id("person.820_purmela"), ("R2", "person.kiosk_tablet"))
        for e in ["light.kitchen_ceiling", "climate.upstairs", "lock.804_front_door"]:
            self.assertIsNone(new_id(e), e)

    def test_skip_domains(self):
        self.assertIsNone(new_id("automation.kitchen_kitchen"))
        self.assertIsNone(new_id("input_boolean.smart_plug"))

    def test_rewrite_whole_ids_only(self):
        pairs = [("switch.kitchen_kitchen", "switch.kitchen_ceiling")]
        self.assertEqual(rewrite_text("states.switch.kitchen_kitchen", pairs)[0], "states.switch.kitchen_ceiling")
        self.assertEqual(rewrite_text("switch.kitchen_kitchen_led", pairs)[0], "switch.kitchen_kitchen_led")
        self.assertEqual(rewrite_text("entity:switch.kitchen_kitchen", pairs)[0], "entity:switch.kitchen_ceiling")

    def test_rewrite_chain_one_pass(self):
        pairs = [("switch.a_lockout", "switch.b_lockout"), ("switch.c_lockout", "switch.a_lockout")]
        self.assertEqual(rewrite_text("switch.a_lockout switch.c_lockout", pairs)[0], "switch.b_lockout switch.a_lockout")


class Cause(unittest.TestCase):
    def test_logbook_automation_is_ha(self):
        self.assertEqual(cause({"context_event_type": "automation_triggered", "context_domain": "automation",
                                "context_name": "x"})[0], "ha")

    def test_logbook_person_and_homekit(self):
        self.assertEqual(cause({"context_user_id": "u"})[0], "person")
        self.assertEqual(cause({"context_domain": "homekit"})[0], "person")
        self.assertEqual(cause({})[0], "device")

    def test_live_context(self):
        self.assertEqual(cause_from_context({"id": "a1"}, {"a1"})[0], "ha")
        self.assertEqual(cause_from_context({"id": "z", "parent_id": "a1"}, {"a1"})[0], "ha")
        self.assertEqual(cause_from_context({"id": "z", "user_id": "u"}, {"a1"})[0], "person")
        self.assertEqual(cause_from_context({"id": "z"}, {"a1"})[0], "device")


class Config(unittest.TestCase):
    def test_all_yaml_parses(self):
        bad = []
        for p in tracked_yaml():
            try:
                list(yaml.load_all(p.read_text(), Loader=AnyTagLoader))
            except Exception as err:  # noqa: BLE001
                bad.append(f"{p.relative_to(REPO)}: {str(err).splitlines()[0]}")
        self.assertEqual(bad, [])

    def test_automation_ids_unique(self):
        seen: dict[str, str] = {}
        dupes = []
        for name, text in packages().items():
            doc = yaml.load(text, Loader=AnyTagLoader) or {}
            autos = doc.get("automation") or []
            if isinstance(autos, dict):
                autos = list(autos.values())
            for a in autos:
                aid = isinstance(a, dict) and a.get("id")
                if aid:
                    if aid in seen:
                        dupes.append(f"{aid} in {seen[aid]} and {name}")
                    seen[aid] = name
        self.assertEqual(dupes, [])

    def test_garage_never_closes(self):
        hits = [n for n, t in packages().items() if "cover.close_cover" in code_lines(t)]
        self.assertEqual(hits, [])

    def test_lock_calls(self):
        unlock = [n for n, t in packages().items() if "lock.unlock" in code_lines(t)]
        self.assertTrue(set(unlock) <= {"arrival_804_lock.yaml"}, unlock)
        lock = [n for n, t in packages().items() if re.search(r"\block\.lock\b", code_lines(t))]
        self.assertEqual(lock, [])

    def test_open_cover_one_place(self):
        hits = [n for n, t in packages().items() if "cover.open_cover" in code_lines(t)]
        self.assertTrue(set(hits) <= {"arrival_garage.yaml"}, hits)

    def test_notify_only_in_two_packages(self):
        hits = [n for n, t in packages().items() if re.search(r"action:\s*notify\.", code_lines(t))]
        self.assertTrue(set(hits) <= {"notifications.yaml", "location_refresh.yaml"}, hits)

    def test_no_literal_entity_id_in_messages(self):
        dom = (r"(?:automation|binary_sensor|button|camera|climate|cover|device_tracker|fan|input_boolean|"
               r"input_datetime|input_number|input_select|input_text|light|lock|media_player|number|person|"
               r"scene|script|select|sensor|switch|timer|update|vacuum|weather|zone)")
        bad = []
        for name, text in packages().items():
            lines = text.splitlines()
            for i, line in enumerate(lines):
                if not re.match(r"\s*message:", line):
                    continue
                ind = len(line) - len(line.lstrip())
                block = [line] + [x for x in lines[i + 1:i + 10] if x.startswith(" " * (ind + 2))]
                literal = re.sub(r"\{\{.*?\}\}|\{%.*?%\}", "", " ".join(block))
                if re.search(rf"(?<![A-Za-z0-9_.'\"]){dom}\.[a-z0-9_]+", literal):
                    bad.append(f"{name}:{i + 1}")
        self.assertEqual(bad, [])

    def test_nursery_only_in_story_time(self):
        scenes = yaml.load((REPO / "scenes.yaml").read_text(), Loader=AnyTagLoader)
        hits = [s["id"] for s in scenes if "nursery" in str(s.get("entities", {}))]
        self.assertEqual(hits, ["story_time"])

    def test_no_long_delay(self):
        bad = []
        for name, text in packages().items():
            for m in re.finditer(r"delay:\s*\n((?:\s+\w+:.*\n)+)|delay:\s*\"?(\d+):(\d+):(\d+)", text):
                if m.group(2) is not None:
                    if int(m.group(2)) >= 1:
                        bad.append(name)
                elif re.search(r"hours:\s*[1-9]", m.group(1)):
                    bad.append(name)
        self.assertEqual(bad, [])

    def test_zone_home_not_a_trigger_or_condition(self):
        hits = [n for n, t in packages().items() if re.search(r"entity_id:\s*zone\.home\b", code_lines(t))]
        self.assertEqual(hits, [])

    def _automation(self, file, aid):
        doc = yaml.load((REPO / "packages" / file).read_text(), Loader=AnyTagLoader)
        return next(a for a in doc["automation"] if a.get("id") == aid)

    def test_evening_away_finish_has_start_trigger(self):
        a = self._automation("evening_away_lights.yaml", "evening_away_finish")
        self.assertTrue(any(t.get("trigger") == "homeassistant" and t.get("event") == "start" for t in a["triggers"]))

    def test_departure_rule_from_state_guard(self):
        a = self._automation("evening_lights.yaml", "evening_lights_off_when_everyone_leaves")
        self.assertIn("trigger.from_state is not none and trigger.from_state.state | int(0) >= 1",
                      str(a["conditions"]))

    def test_household_count_has_availability(self):
        doc = yaml.load((REPO / "packages" / "presence.yaml").read_text(), Loader=AnyTagLoader)
        sensors = [s for block in doc["template"] for s in block.get("sensor", [])]
        hh = next(s for s in sensors if s.get("unique_id") == "household_adults_home")
        self.assertIn("availability", hh)

    def test_garage_open_rule_queued_short_waits(self):
        doc = yaml.load((REPO / "packages" / "arrival_garage.yaml").read_text(), Loader=AnyTagLoader)
        rule = next(a for a in doc["automation"] if a.get("id") == "arrival_garage_open")
        self.assertEqual(rule["mode"], "queued")
        self.assertNotIn("max_exceeded", rule)
        waits = re.findall(r"'timeout': '(\d+):(\d+):(\d+)'", str(rule["actions"]))
        self.assertTrue(waits)
        for h, m, s in waits:
            self.assertLessEqual(int(h) * 3600 + int(m) * 60 + int(s), 120)

    def test_open_cover_once(self):
        text = code_lines((REPO / "packages" / "arrival_garage.yaml").read_text())
        self.assertEqual(text.count("cover.open_cover"), 1)

    def test_climate_manual_hold_still_3_hours(self):
        self.assertIn("timedelta(hours=3)", (REPO / "packages" / "climate_adaptive.yaml").read_text())

    def test_no_automation_lost_since_baseline(self):
        """Every automation id in packages at tag v2-baseline still exists, unless removed on purpose."""
        removed_on_purpose: set[str] = {"homedeck_daily_self_test"}   # D185
        try:
            names = subprocess.run(["git", "ls-tree", "--name-only", "v2-baseline", "packages/"], cwd=REPO,
                                   capture_output=True, text=True, check=True).stdout.split()
        except Exception:  # noqa: BLE001 - no tag in a shallow clone (CI): nothing to compare
            self.skipTest("tag v2-baseline not available")
        old = set()
        for n in names:
            text = subprocess.run(["git", "show", f"v2-baseline:{n}"], cwd=REPO, capture_output=True, text=True).stdout
            doc = yaml.load(text, Loader=AnyTagLoader) or {}
            old |= {a.get("id") for a in (doc.get("automation") or []) if isinstance(a, dict)}
        now = set()
        for text in packages().values():
            doc = yaml.load(text, Loader=AnyTagLoader) or {}
            now |= {a.get("id") for a in (doc.get("automation") or []) if isinstance(a, dict)}
        self.assertEqual(sorted(old - now - removed_on_purpose), [])

    def test_self_test_notices_quiet(self):
        """D158: no self-test may alert the owner; every level it sends is quiet."""
        bad = []
        for name, text in packages().items():
            doc = yaml.load(text, Loader=AnyTagLoader) or {}
            for a in doc.get("automation") or []:
                if not isinstance(a, dict) or "self_test" not in str(a.get("id", "")):
                    continue
                levels = re.findall(r"'level': '([^']*)'", str(a.get("actions")))
                if not levels or any(lv != "quiet" for lv in levels):
                    bad.append(f"{name}:{a['id']} {levels}")
        self.assertEqual(bad, [])

    def test_adhan_gate_no_initial(self):
        doc = yaml.load((REPO / "packages" / "adhan.yaml").read_text(), Loader=AnyTagLoader)
        gate = doc["input_boolean"]["adhan_enabled"]
        self.assertNotIn("initial", gate)


if __name__ == "__main__":
    unittest.main()
