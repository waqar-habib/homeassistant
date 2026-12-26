#!/usr/bin/env python3
"""PG Dash safety check (D167). Read only. Prints one JSON line: {"problems": [plain-English strings]}.

Home Assistant passes its entity list and the Nursery lights (packages/pg_dash_watch.yaml). The script reads the saved
dashboard file and the installed card. Changes made later on a device are kept in that user's HA storage and are not
covered; tests/ha/suites/pg_dash.yaml checks that the live page equals the saved file.
"""
import argparse
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CARD = ROOT / "www/community/pg-dash-next/pg-dash-next.js"
REVIEWED_SHA256 = "4425b4d37a5df3d2b8551da92054deb52213787c989b7e2956504c17f5c77c0f"  # v3.6.0, reviewed 2026-12-25
HATCH = "media_player.nursery_hatch_media_player"
ENTITY = re.compile(r"\b(?:binary_sensor|button|camera|climate|cover|input_boolean|input_text|light|lock|media_player|person"
                    r"|scene|script|sensor|switch|weather)\.[a-z0-9_]+\b")


def entity_ids(cfg):
    return set(ENTITY.findall(json.dumps(cfg).replace("\\n", " ")))


def problems(cfg, known, nursery, card_sha):
    if not known or not nursery:
        return ["the check could not run: Home Assistant sent no device list"]
    out = []
    wrapper = cfg["views"][0]["cards"][0]
    if "lock.804_front_door" not in wrapper["card"].get("exclude", []):
        out.append("the 804 front door can show on PG Dash")
    for display in wrapper["displays"]:
        p = {**wrapper["base"], **display["profile"]}
        missing = sorted((nursery | {HATCH}) - set(p.get("allOffSkip", [])))
        if missing:
            out.append(f"All off on {p['name']} would also switch off {', '.join(missing)}")
        if p.get("confirmSecurity") is not True:
            out.append(f"{p['name']} no longer asks before unlocking or opening the garage")
    gone = sorted(entity_ids(cfg) - known)
    if gone:
        out.append(f"{len(gone)} item(s) point at devices that no longer exist: {', '.join(gone[:3])}")
    if card_sha is None:
        out.append("the PG Dash card is not installed")
    elif card_sha != REVIEWED_SHA256:
        out.append("PG Dash was updated to a version Claude has not reviewed")
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--known", default="")
    ap.add_argument("--nursery", default="")
    a = ap.parse_args()
    try:
        found = problems(json.loads((ROOT / "dashboards/pg-dash/dashboard.json").read_text()),
                         set(filter(None, a.known.split(","))), set(filter(None, a.nursery.split(","))),
                         hashlib.sha256(CARD.read_bytes()).hexdigest() if CARD.exists() else None)
    except Exception as err:  # noqa: BLE001 - a broken file is a finding, not a crash
        found = [f"the check could not run ({type(err).__name__})"]
    print(json.dumps({"problems": found}))
