#!/usr/bin/env python3
"""HomeDeck safety check (D108). Read only: reads HomeDeck's saved settings and version, changes nothing.
Prints one JSON line: {"problems": [plain-English strings]}.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GARAGE = "cover.general_garage_door_garage_door"
REVIEWED = "0.19.3"


def problems():
    out = []
    try:
        cfg = json.loads((ROOT / ".storage" / "homedeck.config").read_text())["data"]
        version = json.loads((ROOT / "custom_components" / "homedeck" / "manifest.json").read_text())["version"]
    except Exception:
        return ["HomeDeck or its settings could not be found"]
    if not cfg.get("entity_options", {}).get(GARAGE, {}).get("confirm"):
        out.append("the garage no longer asks before moving, so one tap opens it")
    rooms = cfg.get("selected_rooms") or []
    if not rooms or "804_offsite" in rooms or "804_offsite" in cfg.get("free_rooms", []) \
            or "lock.804" in json.dumps([cfg.get("layouts"), cfg.get("pages"), cfg.get("favorites")]):
        out.append("the 804 front door can show on HomeDeck")
    if cfg.get("global_actions", {}).get("lights_on", True):
        out.append('"Turn all on" is back, and it would switch on the Nursery lights')
    if version != REVIEWED:
        out.append(f"HomeDeck was updated to {version}, which Claude has not reviewed")
    return out


print(json.dumps({"problems": problems()}))
