#!/usr/bin/env python3
"""HomeDeck safety check (D108, D109). Read only: reads HomeDeck's saved settings, HA's entity list and
the version; changes nothing. Prints one JSON line: {"problems": [plain-English strings]}.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GARAGE = "cover.general_garage_door_garage_door"
REVIEWED = "0.21.0"  # 2026-12-22 (v2.0 Task 2): global_actions.lights_on still gates "Turn all on", confirm still asks first, selected_rooms still filters


def stored(name):
    return json.loads((ROOT / ".storage" / name).read_text())["data"]


def shown(cfg):
    """Every entity put on a screen by hand: Home, pages, favorites, cards added to rooms, notices."""
    ids = set(cfg.get("visibility", {}).get("visible_home_entities", [])) | set(cfg.get("favorites", []))
    ids |= set(cfg.get("home", {}).get("badges", []))
    for page in cfg.get("pages", []):
        ids |= set(page.get("entity_ids", []))
    for layout in cfg.get("layouts", {}).values():
        ids |= set(layout.get("added", []))
    return ids


def problems():
    out = []
    try:
        cfg = stored("homedeck.config")
        version = json.loads((ROOT / "custom_components" / "homedeck" / "manifest.json").read_text())["version"]
        known = {e["entity_id"] for e in stored("core.entity_registry")["entities"]}
    except Exception:
        return ["HomeDeck or its settings could not be found"]
    if not cfg.get("entity_options", {}).get(GARAGE, {}).get("confirm"):
        out.append("the garage no longer asks before moving, so one tap opens it")
    rooms = cfg.get("selected_rooms") or []
    if not rooms or "804_offsite" in rooms or any("804" in e for e in shown(cfg)):
        out.append("the 804 front door can show on HomeDeck")
    if cfg.get("global_actions", {}).get("lights_on", True):
        out.append('"Turn all on" is back, and it would switch on the Nursery lights')
    missing = sorted(shown(cfg) - known)
    if missing:
        out.append(f"{len(missing)} card(s) point at devices that no longer exist: {', '.join(missing[:3])}")
    if version != REVIEWED:
        out.append(f"HomeDeck was updated to {version}, which Claude has not reviewed")
    return out


if __name__ == "__main__":
    print(json.dumps({"problems": problems()}))
