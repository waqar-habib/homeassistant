#!/usr/bin/env python3
"""Paper dashboard safety check. Read only. Prints one JSON line: {"problems": [plain-English strings]}.

Home Assistant passes its entity list and the Nursery lights (packages/paper_watch.yaml). The script reads the saved
dashboard file. tests/ha/suites/paper.yaml checks that the live page equals the saved file; the rules inside the card
(what asks first, what is refused) are covered by tests/ui/paper-core.test.mjs.
"""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENTITY = re.compile(r"\b(?:binary_sensor|camera|climate|cover|event|input_boolean|input_datetime|light|lock|media_player|person"
                    r"|scene|script|sensor|switch|todo|vacuum|weather|select|button|number|water_heater)\.[a-z0-9_]+\b")
GUEST_NEVER = {"doors", "cameras", "scenes", "climate", "lights", "nursery", "shopping", "tonight", "family", "system", "attention",
               "comfort", "zones", "climate24", "garage", "quiet", "activity", "litter", "lightsum", "appliances"}
SAFETY = {"double_tap", "hold"}


def problems(cfg, known, nursery):
    if not known or not nursery:
        return ["the check could not run: Home Assistant sent no device list"]
    card, out = cfg["views"][0]["cards"][0], []
    if "lock.804_front_door" not in card.get("never_show", []):
        out.append("the 804 front door is no longer blocked")
    loose = sorted(nursery - set(card.get("isolated", [])))
    if loose:
        out.append(f"Nursery devices are no longer kept out of groups and scenes: {', '.join(loose)}")
    if "switch.nursery_hatch_brown_noise" not in card["personas"]["kiosk"].get("hide_entities", []):
        out.append("the kitchen tablet can switch the Hatch")
    if [d["name"] for d in card.get("doors", []) if d.get("safety") not in SAFETY]:
        out.append("a door or lock has no safety setting")
    controls = [c for a in card.get("appliances", []) for c in a.get("controls", [])]
    if any(c["entity"].startswith("water_heater.") and c.get("option") != "off" for c in controls):
        out.append("the oven could be heated from the dashboard")
    if any(c.get("asks") is False or c.get("option") in ("power_on", "power_off") for c in controls):
        out.append("a machine could be started without a second tap")
    guest = card["personas"]["guest"].get("only") or GUEST_NEVER
    if GUEST_NEVER & set(guest) or any(x.startswith(("cam:", "floor:", "level:", "appliance:")) for x in guest):
        out.append("guests can see more than lights and music")
    gone = sorted(set(ENTITY.findall(json.dumps(card))) - known)
    if gone:
        out.append(f"{len(gone)} item(s) point at devices that no longer exist: {', '.join(gone[:3])}")
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--known", default="")
    ap.add_argument("--nursery", default="")
    a = ap.parse_args()
    try:
        found = problems(json.loads((ROOT / "dashboards/paper/dashboard.json").read_text()),
                         set(filter(None, a.known.split(","))), set(filter(None, a.nursery.split(","))))
    except Exception as err:  # noqa: BLE001 - a broken file is a finding, not a crash
        found = [f"the check could not run ({type(err).__name__})"]
    print(json.dumps({"problems": found}))
