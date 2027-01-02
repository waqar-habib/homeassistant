"""tools/paper_check.py must notice each unsafe change. Run: python3 tests/ha/test_paper_check.py"""
import copy
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
from paper_check import ENTITY, problems  # noqa: E402

CFG = json.loads((ROOT / "dashboards/paper/dashboard.json").read_text())
KNOWN = set(ENTITY.findall(json.dumps(CFG)))
NURSERY = {"light.nursery_lights", "light.nursery_floor_lamp", "light.nursery_changing_table", "light.nursery_bookshelf"}


class PaperCheck(unittest.TestCase):
    def broken(self, change):
        cfg = copy.deepcopy(CFG)
        change(cfg["views"][0]["cards"][0])
        return " ".join(problems(cfg, KNOWN, NURSERY))

    def test_saved_file_is_clean(self):
        self.assertEqual(problems(CFG, KNOWN, NURSERY), [])

    def test_unsafe_changes_are_found(self):
        self.assertIn("804", self.broken(lambda c: c["never_show"].remove("lock.804_front_door")))
        self.assertIn("groups and scenes", self.broken(lambda c: c["isolated"].remove("light.nursery_floor_lamp")))
        self.assertIn("Hatch", self.broken(lambda c: c["personas"]["kiosk"].pop("hide_entities")))
        for card in ("doors", "garage", "activity", "cam:front_door", "level:downstairs", "appliance:oven", "appliances"):
            self.assertIn("guests", self.broken(lambda c, card=card: c["personas"]["guest"]["only"].append(card)))
        self.assertIn("safety", self.broken(lambda c: c["doors"][0].pop("safety")))
        self.assertIn("safety", self.broken(lambda c: c["doors"][1].update(safety="none")))
        self.assertIn("guests", self.broken(lambda c: c["personas"]["guest"].pop("only")))

    def test_machines_stay_safe(self):
        def oven(c, **new): next(a for a in c["appliances"] if a["id"] == "oven")["controls"][0].update(**new)
        self.assertIn("heated", self.broken(lambda c: oven(c, option="Bake")))
        self.assertIn("second tap", self.broken(lambda c: oven(c, asks=False)))

    def test_new_nursery_lamp_and_missing_device(self):
        self.assertIn("light.nursery_new", " ".join(problems(CFG, KNOWN, NURSERY | {"light.nursery_new"})))
        self.assertIn("no longer exist", " ".join(problems(CFG, KNOWN - {"light.study_lights"}, NURSERY)))

    def test_no_device_list(self):
        self.assertIn("could not run", problems(CFG, set(), NURSERY)[0])


if __name__ == "__main__":
    unittest.main()
