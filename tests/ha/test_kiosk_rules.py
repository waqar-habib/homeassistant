"""The expressions in the kiosk and evening packages, taken from the files and rendered by Home Assistant with made-up readings.
Read only: nothing is switched. Run: python3 tests/ha/test_kiosk_rules.py (needs SUPERVISOR_TOKEN)."""
import re
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tests" / "ha"))
import run  # noqa: E402
import yaml  # noqa: E402


class Loose(yaml.SafeLoader):
    """Home Assistant's own tags are not needed here."""


Loose.add_multi_constructor("!", lambda loader, suffix, node: None)


def package(name):
    return yaml.load((ROOT / "packages" / f"{name}.yaml").read_text(), Loader=Loose)


def automation(name, aid):
    return next(a for a in package(name)["automation"] if a["id"] == aid)


def variables(steps, key):
    """The template behind a variable, wherever it stands in the actions."""
    for s in steps:
        if key in s.get("variables", {}):
            return s["variables"][key]
        for inner in (s.get("repeat", {}).get("sequence", []), s.get("then", [])):
            if (hit := variables(inner, key)) is not None:
                return hit
    return None


def render(template, swaps=(), head=""):
    for a, b in swaps:
        assert a in template, f"{a} is not in the template any more"
        template = template.replace(a, b)
    status, text = run.call("POST", "/template", {"template": head + template})
    assert status == 200, text
    return text.strip()


class Battery(unittest.TestCase):
    """Which reading is trusted, and what the plug does with it."""

    def reading(self, live, live_age, app, app_age):
        t = package("kiosk_charging")["template"][0]["sensor"][0]["state"]
        seen = "'unavailable'" if live_age is None else f"(now() - timedelta(minutes={live_age})).isoformat()"
        return render(t, [("states('sensor.820kiosk_battery')", f"'{live}'"), ("states('sensor.820kiosk_last_seen')", f"({seen})"),
                          ("states('sensor.kiosk_battery_level')", f"'{app}'"), ("states.sensor.kiosk_battery_level.last_reported", f"(now() - timedelta(minutes={app_age}))")])

    def want(self, reading, missing=0):
        t = variables(automation("kiosk_charging", "kiosk_charging_rule")["actions"], "want")
        value = f"'{reading}'" if isinstance(reading, str) else reading
        return render(t, head=f"{{% set reading = {value} %}}{{% set missing_min = {missing} %}}")

    def test_the_night_of_january_first(self):
        """The Companion app stuck at 91% for 7 hours, the tablet really at 1%: the plug must go on."""
        self.assertEqual(self.reading("1.0", 1, "91", 440), "1")
        self.assertEqual(self.want(1), "on")

    def test_which_source(self):
        self.assertEqual(self.reading("55.0", 2, "91", 3), "55")              # both there: the live one
        self.assertEqual(self.reading("unavailable", None, "48", 5), "48")    # the kiosk app is away: the Companion app
        self.assertEqual(self.reading("55.0", 30, "48", 5), "48")             # the kiosk app stopped reporting
        self.assertEqual(self.reading("unavailable", None, "91", 60), "None")  # an old number is no number
        self.assertEqual(self.reading("unknown", None, "unavailable", 1), "None")

    def test_plug(self):
        for level, want in ((1, "on"), (30, "on"), (31, "none"), (79, "none"), (80, "off"), (100, "off")):
            self.assertEqual(self.want(level), want, level)

    def test_no_reading_charges(self):
        self.assertEqual(self.want("unknown", 3), "none")
        self.assertEqual(self.want("unknown", 10), "on")
        self.assertEqual(self.want("unavailable", 200), "on")


class Brightness(unittest.TestCase):
    RULE = automation("kiosk_dashboard_brightness", "kiosk_dashboard_brightness")

    def test_level_by_hour(self):
        t = variables(self.RULE["actions"], "level")
        got = render(" ".join(t.replace("now().hour", str(h)) for h in range(24))).split()
        self.assertEqual(got, ["8"] * 6 + ["15"] * 3 + ["50"] * 14 + ["8"])

    def test_times_and_page_agree(self):
        """The level changes at the hours it is written for, and Paper is dark exactly while the level is the night's."""
        at = next(t["at"] for t in self.RULE["triggers"] if t["trigger"] == "time")
        self.assertEqual(sorted(at), ["06:00:00", "09:00:00", "23:00:00"])
        kiosk = __import__("json").loads((ROOT / "dashboards/paper/dashboard.json").read_text())["views"][0]["cards"][0]["personas"]["kiosk"]
        if "night" in kiosk:                                       # since Paper 1.8.2
            self.assertEqual(kiosk["night"], [23, 6])

    def test_set_before_the_wake(self):
        saver = next(t for t in self.RULE["triggers"] if t["trigger"] == "state")
        self.assertIn("on", saver["to"])


class Evening(unittest.TestCase):
    TODO = variables(automation("evening_lights", "evening_all_lights_on_at_sunset")["actions"], "todo")

    def todo(self, state, **attrs):
        """Is this lamp sent 3500 K and 100%?"""
        head = f"{{% set lamp_lights = ['light.x'] %}}{{% set A = {attrs!r} %}}{{% macro none_() %}}{{% endmacro %}}"
        return render(self.TODO, [("is_state_attr(e, 'color_mode', 'color_temp')", "(A.get('color_mode') == 'color_temp')"), ("state_attr(e, ", "A.get("),
                                  ("is_state(e, 'on')", f"('{state}' == 'on')")], head) == "['light.x']"

    def test_lamps(self):
        color = ["color_temp", "rgbw"]
        self.assertTrue(self.todo("off", supported_color_modes=color))
        self.assertTrue(self.todo("on", supported_color_modes=color, color_mode="color_temp", color_temp_kelvin=2700, brightness=255))
        self.assertTrue(self.todo("on", supported_color_modes=color, color_mode="color_temp", color_temp_kelvin=3500, brightness=90))
        self.assertTrue(self.todo("on", supported_color_modes=color, color_mode="rgbw", brightness=255))
        self.assertFalse(self.todo("on", supported_color_modes=color, color_mode="color_temp", color_temp_kelvin=3496, brightness=255))
        self.assertTrue(self.todo("off", supported_color_modes=["onoff"]))
        self.assertFalse(self.todo("on", supported_color_modes=["onoff"], color_mode="onoff"))

    def test_what_is_sent(self):
        text = str(automation("evening_lights", "evening_all_lights_on_at_sunset")["actions"])
        self.assertIn("{'brightness_pct': 100, 'color_temp_kelvin': 3500}", text)

    def test_upstairs_off(self):
        a = automation("evening_lights", "evening_upstairs_off_2130")
        self.assertEqual(a["triggers"], [{"trigger": "time", "at": "21:30:00"}])
        self.assertNotIn("conditions", a)                          # always


if __name__ == "__main__":
    unittest.main()
