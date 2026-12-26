"""tools/pg_dash_check.py must catch every unsafe setting. Run: python3 tests/ha/test_pg_dash_check.py"""
import copy
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
import pg_dash_check as chk  # noqa: E402

CONFIG = json.loads((ROOT / "dashboards/pg-dash/dashboard.json").read_text())
KNOWN = chk.entity_ids(CONFIG)
NURSERY = {"light.nursery_lights", "light.nursery_floor_lamp"}
CARD = chk.REVIEWED_SHA256


class Check(unittest.TestCase):
    def setUp(self):
        self.cfg = copy.deepcopy(CONFIG)
        self.card = self.cfg["views"][0]["cards"][0]

    def found(self, known=KNOWN, nursery=NURSERY, card=CARD):
        return " | ".join(chk.problems(self.cfg, known, nursery, card))

    def test_deployed_settings_are_clean(self):
        self.assertEqual(self.found(), "")

    def test_804_shown(self):
        self.card["card"]["exclude"].remove("lock.804_front_door")
        self.assertIn("804", self.found())

    def test_nursery_light_in_all_off(self):
        self.card["base"]["allOffSkip"].remove("light.nursery_floor_lamp")
        self.assertIn("light.nursery_floor_lamp", self.found())

    def test_new_nursery_light(self):
        self.assertIn("light.nursery_new", self.found(nursery=NURSERY | {"light.nursery_new"}))

    def test_hatch_in_all_off(self):
        self.card["base"]["allOffSkip"].remove("media_player.nursery_hatch_media_player")
        self.assertIn("nursery_hatch", self.found())

    def test_one_display_stops_asking(self):
        self.card["displays"][3]["profile"]["confirmSecurity"] = False
        self.assertIn("Kitchen tablet", self.found())

    def test_missing_entity(self):
        self.assertIn("scene.i_m_home", self.found(known=KNOWN - {"scene.i_m_home"}))

    def test_unreviewed_version(self):
        self.assertIn("has not reviewed", self.found(card="0" * 64))

    def test_card_not_installed(self):
        self.assertIn("not installed", self.found(card=None))

    def test_phone_home_has_no_list_cards(self):
        """PG Dash 3.6.0 and 3.7.0 crash when a phone's Home shows the to-do or chores card (I159)."""
        for d in self.card["displays"]:
            if d["profile"]["deviceType"] == "phone":
                self.assertLessEqual({"card.todo", "card.chores"}, set(d["profile"]["hidden"]["home-cards"]), d["profile"]["name"])

    def test_save_times_are_milliseconds(self):
        """A profile stamped in seconds looks older than the one on the device and is never applied."""
        for d in self.card["displays"]:
            self.assertGreater(d["profile"]["updatedAt"], 1_700_000_000_000, d["profile"]["name"])

    def test_no_entity_list(self):
        self.assertIn("could not run", self.found(known=set()))


if __name__ == "__main__":
    unittest.main()
