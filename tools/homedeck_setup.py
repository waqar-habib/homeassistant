#!/usr/bin/env python3
"""HomeDeck daily-use setup (D108), through HomeDeck's own WebSocket API. Keeps the owner's choices and adds to them.

  homedeck_setup.py export <file>    save the current HomeDeck settings to a file
  homedeck_setup.py restore <file>   put saved settings back
  homedeck_setup.py apply            apply the setup in docs/homedeck-plan.md section 4
Close HomeDeck on phones first: an open screen can overwrite these settings with its older copy.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tests" / "ha"))
import run  # noqa: E402

ROOMS = ["master", "living_room", "nursery", "kitchen", "game_room", "big_guest", "small_guest", "outdoor", "climate", "security"]
GARAGE = "cover.general_garage_door_garage_door"
FREE_ROOMS = ["living_room", "kitchen", "climate", "security"]
FREE_DEVICES = ["light.living_room_buffet", "light.living_room_console_lamp", "light.living_room_floor_lamp",
                "light.living_room_side_table", "light.kitchen_ceiling", "lock.living_room_front_door", GARAGE,
                "climate.downstairs", "climate.upstairs"]
# Room light groups: each room card already switches all its lamps.
GROUPS = {f"light.{n}_lights" for n in ("living_room", "kitchen", "master_bedroom", "nursery", "game_room", "guest_room", "study", "outdoor")}
EXTRA_HIDDEN = GROUPS | {
    "media_player.nursery_hatch_media_player",
    "camera.outdoor_front_door_live_view",  # Ring is battery powered; cards would keep asking it for pictures
    "switch.outdoor_front_door_in_home_chime", "switch.outdoor_front_door_motion_detection",
    "sensor.outdoor_front_door_last_activity",
    "binary_sensor.living_room_front_door_current_status_of_the_door",  # reads "open" while locked
    "binary_sensor.general_garage_door_door_open", "binary_sensor.general_garage_door_vacation_mode",
    "binary_sensor.general_garage_door_work_light",
}
KEEP = {"sensor.living_room_front_door_battery_level"}


def save(cfg):
    run.ws_call({"type": "homedeck/config/save", "config": cfg})


def apply():
    cfg = run.ws_call({"type": "homedeck/config"})
    rooms = {r["id"]: r for r in run.ws_call({"type": "homedeck/rooms"})["rooms"]}
    category = {e["entity_id"]: e.get("entity_category") for e in run.ws_call({"type": "config/entity_registry/list"})}
    cfg["selected_rooms"] = [r for r in ROOMS if r in rooms]
    cfg["free_rooms"], cfg["free_devices"] = FREE_ROOMS, FREE_DEVICES
    options = cfg.setdefault("entity_options", {})
    options.setdefault(GARAGE, {})["confirm"] = True
    options.setdefault("binary_sensor.living_room_front_door_current_status_of_the_door", {})["not_security"] = True
    cfg.setdefault("global_actions", {})["lights_on"] = False  # "Turn all on" would light the Nursery
    cfg["home"]["presence_people"] = ["person.waqar_habib", "person.maham_habib"]
    layouts = cfg.setdefault("layouts", {})
    for room in cfg["selected_rooms"]:
        layout = layouts.setdefault(f"room:{room}", {k: [] for k in ("order", "hidden", "wide", "added", "tall", "small")})
        for ent in rooms[room]["entities"]:
            i = ent["entity_id"]
            key = f"entity:{i}"
            if (i in EXTRA_HIDDEN or (category.get(i) and i not in KEEP)) and key not in layout["hidden"]:
                layout["hidden"].append(key)
    save(cfg)


def main():
    cmd = sys.argv[1]
    if cmd == "export":
        Path(sys.argv[2]).write_text(json.dumps(run.ws_call({"type": "homedeck/config"}), indent=1, sort_keys=True) + "\n")
    elif cmd == "restore":
        save(json.loads(Path(sys.argv[2]).read_text()))
    elif cmd == "apply":
        apply()
    else:
        sys.exit(__doc__)


main()
