#!/usr/bin/env python3
"""Read-only check of the v2 UI catalog against live Home Assistant. GET /states only."""
import json
import os
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
API = os.environ.get("HA_API_URL", "http://supervisor/core/api")

cfg = json.loads((ROOT / "ui-v2/config/habib-v2.json").read_text())["views"][0]["cards"][0]
req = urllib.request.Request(f"{API}/states", headers={"Authorization": f"Bearer {os.environ.get('SUPERVISOR_TOKEN', '')}"})
with urllib.request.urlopen(req, timeout=30) as resp:
    states = {s["entity_id"]: s for s in json.load(resp)}


def ids(node):
    """Every entity id in the slots (the isolation and never_show lists are checked separately)."""
    if isinstance(node, dict):
        for key, value in node.items():
            if key not in ("isolation", "never_show", "type"):
                yield from ids(value)
    elif isinstance(node, list):
        for value in node:
            yield from ids(value)
    elif isinstance(node, str) and node.count(".") == 1 and node.islower() and " " not in node:
        yield node


def expand(entity_id, seen=None):
    seen = seen if seen is not None else set()
    if entity_id not in seen:
        seen.add(entity_id)
        for member in states.get(entity_id, {}).get("attributes", {}).get("entity_id", []) or []:
            expand(member, seen)
    return seen


used = set(ids(cfg))
nursery = set().union(*(expand(e) for e in cfg["isolation"]["entities"]))
guest_rooms = [r for r in cfg["rooms"] if r["id"] in cfg["guest"]["rooms"]]
report = {
    "missing": sorted(used - states.keys()),
    "never_show_used": sorted(used & set(cfg["never_show"])),
    "nursery_in_aggregates": sorted(nursery & set().union(*(expand(a["entity"]) for a in cfg["aggregates"]))),
    "nursery_for_guest": sorted(nursery & set().union(*(expand(r["group"]) for r in guest_rooms))),
    "persons_without_user": sorted(p["person"] for p in cfg["personas"].values() if not states.get(p["person"], {}).get("attributes", {}).get("user_id")),
    "calendars_unlisted": sorted(e for e in states if e.startswith("calendar.") and e not in cfg["calendars"]),
}
arg = sys.argv[1]
print(f"{arg}={len(report[arg])}" + (f" {report[arg]}" if report[arg] else ""))
