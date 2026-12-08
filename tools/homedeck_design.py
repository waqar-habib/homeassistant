#!/usr/bin/env python3
"""HomeDeck full design (D109), through HomeDeck's own WebSocket API.

Keeps the owner's look (layout, background, doorbell pop-up, today card) and rebuilds Home, rooms,
pages, navigation and header notices. Close HomeDeck on phones first: an open screen can overwrite
these settings with its older copy. Undo:
  python3 tools/homedeck_setup.py restore dashboards/homedeck/config-before-design.json
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tests" / "ha"))
import run  # noqa: E402

LOCK = "lock.living_room_front_door"
GARAGE = "cover.general_garage_door_garage_door"
DOWN, UP = "climate.downstairs", "climate.upstairs"
# Each sensor sits on its thermostat's device in HA (the IDs alone do not say which is which).
DOWN_TEMP, UP_TEMP = "sensor.nest_thermostat_temperature_2", "sensor.nest_thermostat_temperature"
BEDTIME, SKIP, PRAYER = "switch.noor_s_bedtime", "switch.skip_evening_lights_tonight", "switch.adhan_pause"
LITTER = "vacuum.milos_poop_can_litter_box"
DISHES = "binary_sensor.kitchen_dishwasher_fd867033b_dishwasher_is_clean"
FRIDGE_DOOR = "binary_sensor.kitchen_refrigerator_door"
DOOR_BATTERY = "sensor.living_room_front_door_battery_level"

ROOMS = ["living_room", "kitchen", "master", "nursery", "game_room", "big_guest", "small_guest", "outdoor"]


def lamps(*names):
    return [f"light.{n}" for n in names]


ROOM_SECTIONS = {
    "living_room": [("Lights", lamps("living_room_floor_lamp", "living_room_side_table", "living_room_console_lamp", "living_room_buffet")),
                    ("Comfort & media", [DOWN, "media_player.living_room_living_room_tv", "media_player.living_room_living_room_homepod"])],
    "kitchen": [("Lights", lamps("kitchen_ceiling"))],
    "master": [("Lights", lamps("master_bedroom_waqars_lamp", "master_bedroom_mahams_lamp", "master_bedroom_dresser")),
               ("Media", ["media_player.master_bedroom_homepod"])],
    "nursery": [("Lights", lamps("nursery_changing_table", "nursery_floor_lamp", "nursery_bookshelf")),
                ("Bedtime", [BEDTIME])],
    "game_room": [("Lights", lamps("game_room_lamp")), ("Comfort", [UP])],
    "big_guest": [("Lights", lamps("guest_room_lamp", "guest_room_nightstand"))],
    "small_guest": [("Lights", lamps("study_floor_lamp", "study_nightstand"))],
    "outdoor": [("Lights", lamps("outdoor_porch", "outdoor_driveway"))],
}

HOME_SECTIONS = [
    ("Doors & climate", [f"entity:{e}" for e in (LOCK, GARAGE, DOWN, UP)]),
    ("Lights", [f"entity:light.{n}" for n in ("living_room_lights", "kitchen_ceiling", "master_bedroom_lights", "upstairs_lights", "outdoor_lights")]),
    ("Downstairs", ["room:living_room", "room:kitchen", "room:master", "room:nursery"]),
    ("Upstairs & outside", ["room:game_room", "room:big_guest", "room:small_guest", "room:outdoor"]),
    ("Today & routines", ["widget:today", "widget:security", f"entity:{BEDTIME}", f"entity:{SKIP}", f"entity:{PRAYER}"]),
]

SECURITY_SECTIONS = [
    ("Doors", [LOCK, GARAGE]),
    ("Status", ["binary_sensor.living_room_front_door_intrusion", DOOR_BATTERY, "sensor.outdoor_front_door_last_activity"]),
]
# Readings only, plus the litter box. Nothing here can start a washer, dryer, oven or dishwasher.
APPLIANCE_SECTIONS = [
    ("Laundry", ["sensor.laundry_washer_current_status", "sensor.laundry_washer_remaining_time",
                 "sensor.laundry_dryer_current_status", "sensor.laundry_dryer_remaining_time"]),
    ("Kitchen", ["sensor.kitchen_dishwasher_fd867033b_dishwasher_operating_mode",
                 "sensor.kitchen_dishwasher_fd867033b_dishwasher_time_remaining", DISHES, FRIDGE_DOOR,
                 "sensor.kitchen_refrigerator_water_filter", "sensor.kitchen_refrigerator_fresh_air_filter",
                 "sensor.kitchen_oven_sngd094556q_cook_time_remaining"]),
    ("Milo", [LITTER, "sensor.milos_poop_can_litter_level", "sensor.milos_poop_can_waste_drawer", "sensor.milos_poop_can_pet_weight"]),
]

NAMES = {
    LOCK: "Front Door", GARAGE: "Garage",
    "binary_sensor.living_room_front_door_intrusion": "Door tamper", DOOR_BATTERY: "Door battery",
    "sensor.outdoor_front_door_last_activity": "Last doorbell activity",
    "camera.outdoor_front_door_live_view": "Front Door", "camera.general_garage_door_camera": "Garage",
    "sensor.laundry_washer_current_status": "Washer", "sensor.laundry_washer_remaining_time": "Washer time left",
    "sensor.laundry_dryer_current_status": "Dryer", "sensor.laundry_dryer_remaining_time": "Dryer time left",
    "sensor.kitchen_dishwasher_fd867033b_dishwasher_operating_mode": "Dishwasher",
    "sensor.kitchen_dishwasher_fd867033b_dishwasher_time_remaining": "Dishwasher time left",
    DISHES: "Dishes clean", FRIDGE_DOOR: "Fridge door",
    "sensor.kitchen_refrigerator_water_filter": "Water filter",
    "sensor.kitchen_refrigerator_fresh_air_filter": "Fridge air filter",
    "sensor.kitchen_oven_sngd094556q_cook_time_remaining": "Oven time left",
    LITTER: "Litter box", "sensor.milos_poop_can_litter_level": "Litter level",
    "sensor.milos_poop_can_waste_drawer": "Waste drawer", "sensor.milos_poop_can_pet_weight": "Milo's weight",
}
HOME_NAMES = {"light.living_room_lights": "Living Room", "light.kitchen_ceiling": "Kitchen",
              "light.master_bedroom_lights": "Bedroom", "light.upstairs_lights": "Upstairs",
              "light.outdoor_lights": "Outdoor", DOWN: "Downstairs", UP: "Upstairs"}

# Time-left cards show only while the machine runs (the dishwasher keeps a stale time when off).
SHOW_WHEN = {
    "sensor.laundry_washer_remaining_time": ("sensor.laundry_washer_current_status", "neq", "power_off"),
    "sensor.laundry_dryer_remaining_time": ("sensor.laundry_dryer_current_status", "neq", "power_off"),
    "sensor.kitchen_dishwasher_fd867033b_dishwasher_time_remaining": ("sensor.kitchen_dishwasher_fd867033b_dishwasher_operating_mode", "neq", "Off"),
    "sensor.kitchen_oven_sngd094556q_cook_time_remaining": ("sensor.kitchen_oven_sngd094556q_cook_time_remaining", "above", "0"),
}

# Header notices: each shows only while it needs attention. A tap opens details; none of them acts.
NOTICES = {
    GARAGE: ("Garage open", ("eq", "open")),
    DISHES: ("Dishes are clean", None),
    FRIDGE_DOOR: ("Fridge door open", None),
    LITTER: ("Litter box", ("eq", "error")),
    DOOR_BATTERY: ("Door battery low", ("below", "20")),
}


def rule(entity, check, value=None):
    return {"rules": [{"entity": entity, "is": check, **({"value": value} if value is not None else {})}]}


def sectioned(prefix, groups, layout):
    """Order with a heading before each group. `layout` keeps what it already hides."""
    order, titles = [], {}
    for n, (title, keys) in enumerate(groups):
        key = f"section:{prefix}-{n}"
        titles[key] = title
        order += [key, *keys]
    hidden = [k for k in layout.get("hidden", []) if k not in order]
    return {**{k: layout.get(k, []) for k in ("wide", "added", "tall", "small")},
            "order": order, "hidden": hidden, "sections": titles}


def hide(layout, *keys):
    layout["hidden"] = layout.get("hidden", []) + [k for k in keys if k not in layout.get("hidden", [])]
    return layout


def design(cfg, rooms):
    entities = {r["id"]: [e["entity_id"] for e in r["entities"]] for r in rooms.values()}
    # "security" stays selected so Home's security card can watch it; it is hidden as a room below.
    cfg["selected_rooms"] = [r for r in ROOMS + ["security"] if r in rooms]
    layouts = cfg.setdefault("layouts", {})
    empty = lambda: {k: [] for k in ("order", "hidden", "wide", "added", "tall", "small")}

    for room, groups in ROOM_SECTIONS.items():
        layout = layouts.get(f"room:{room}") or empty()
        new = sectioned(room, [(t, [f"entity:{e}" for e in ids]) for t, ids in groups], layout)
        new["added"] = [e for _, ids in groups for e in ids if e not in entities[room]]
        layouts[f"room:{room}"] = new

    home = sectioned("home", HOME_SECTIONS, empty())
    home["hidden"] = ["room:security", "widget:climate", "widget:media"]
    layouts["home"] = home
    cfg["visibility"]["visible_home_entities"] = [k.split(":", 1)[1] for _, keys in HOME_SECTIONS for k in keys if k.startswith("entity:")]
    cfg["visibility"]["home_cards"]["scenes"] = False  # the strip offered "Turn on lights", which lights the Nursery
    layouts["sidebar"] = {"order": [f"room:{r}" for r in ROOMS], "hidden": ["room:security"], "wide": []}
    layouts["media"] = hide(layouts.get("media") or empty(), "entity:media_player.nursery_hatch_media_player")

    pages = [("security-home", "Security", "shield", SECURITY_SECTIONS), ("appliances", "Appliances", "laundry", APPLIANCE_SECTIONS)]
    kept = [p for p in cfg.get("pages", []) if p["id"] not in {p[0] for p in pages}]
    cfg["pages"] = kept + [{"id": i, "title": t, "type": "custom", "icon": icon, "entity_ids": [e for _, ids in g for e in ids]}
                           for i, t, icon, g in pages]
    for page_id, _, _, groups in pages:
        layouts[f"page:{page_id}"] = sectioned(page_id, [(t, [f"entity:{e}" for e in ids]) for t, ids in groups], empty())

    cfg["navigation"].update(rooms=True, scenes=False, media=True, security=False, cameras=True,
                             order=["security-home", "cameras", "appliances", "media"])
    # Stills instead of live video until tapped: the doorbell camera runs on a battery.
    cfg["live_cameras"] = False
    layouts["cameras"] = empty()

    cfg.setdefault("names", {}).update(NAMES)
    cfg.setdefault("room_names", {})["home"] = HOME_NAMES
    options = cfg.setdefault("entity_options", {})
    options.setdefault(GARAGE, {})["confirm"] = True
    options.setdefault(BEDTIME, {})["confirm"] = True
    for entity, when in SHOW_WHEN.items():
        options.setdefault(entity, {})["visible_when"] = rule(*when)
    for room, sensor in (("living_room", DOWN_TEMP), ("game_room", UP_TEMP)):
        cfg.setdefault("rooms", {}).setdefault(room, {})["temperature"] = sensor

    cfg["home"]["badges"] = list(NOTICES)
    cfg["home"]["badge_texts"] = {e: text for e, (text, _) in NOTICES.items()}
    cfg["home"]["badge_rules"] = {e: rule(e, *when) for e, (_, when) in NOTICES.items() if when}
    cfg["home"]["badge_taps"] = {}
    return cfg


def main():
    cfg = run.ws_call({"type": "homedeck/config"})
    rooms = {r["id"]: r for r in run.ws_call({"type": "homedeck/rooms"})["rooms"]}
    run.ws_call({"type": "homedeck/config/save", "config": design(cfg, rooms)})
    print("saved")


if __name__ == "__main__":
    main()
