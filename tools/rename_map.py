#!/usr/bin/env python3
"""Entity ID renames for v2.0 (plan Task 5), in batches R1, R2, R3.

    rename_map.py plan <R1|R2|R3>      write docs/design/renames-v2-<batch>.csv (old,new), print counts, collisions
    rename_map.py apply <R1|R2|R3>     HomeDeck export, registry rename, file rewrite, HomeDeck and UI dashboards
    rename_map.py verify <R1|R2|R3>    no old ID left anywhere; locks and covers in HomeDeck still ask first
    rename_map.py rollback <R1|R2|R3>  apply the CSV in reverse

apply, verify and rollback work from the committed CSV, in file order. Files are rewritten in one pass per
text (in R3, Door A's new lockout ID is Door B's old one). Whole IDs only: no [a-z0-9_] directly before or
after; a dot before is allowed (states.cover.x). History files are never rewritten.
Close HomeDeck on phones and the tablet first: an open screen can write its old settings back.
"""
from __future__ import annotations

import csv
import json
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO / "tests" / "ha"))

SKIP_DOMAINS = {"automation", "script", "scene", "zone", "timer"}
OPT = r"(_[a-z0-9_]+)?"
RULES: list[tuple[str, str, str]] = [
    # (batch, regex on the object id, replacement)
    ("R1", rf"^changing_table{OPT}$", r"nursery_changing_table\1"),
    ("R1", rf"^(dresser|mahams_lamp|waqars_lamp){OPT}$", r"master_bedroom_\1\2"),
    ("R1", r"^(driveway_restart|porch_restart)$", r"outdoor_\1"),
    ("R1", r"^kitchen_restart$", "kitchen_ceiling_restart"),
    ("R1", r"^kitchen_kitchen(_[a-z0-9_]+)$", r"kitchen_ceiling\1"),
    ("R1", r"^kitchen_kitchen$", "kitchen_ceiling"),
    ("R1", r"^smart_plug(_[a-z0-9_]+)?_2$", r"guest_room_nightstand\1"),
    ("R1", rf"^smart_plug{OPT}$", r"study_floor_lamp\1"),
    ("R1", rf"^smart_wi_fi_light_switch{OPT}$", r"outdoor_porch_matter\1"),
    ("R1", rf"^800_series_long_range_usb_controller{OPT}$", r"system_zwave_controller\1"),
    ("R2", rf"^(?:kitchen|appliances)_dishwasher_fd867033b(?:_dishwasher)?{OPT}$", r"kitchen_dishwasher\1"),
    ("R2", rf"^kitchen_microwave_030000124344(?:_microwave)?{OPT}$", r"kitchen_microwave\1"),
    ("R2", rf"^kitchen_oven_sngd094556q{OPT}$", r"kitchen_oven\1"),
    ("R2", r"^oven_sabbath_mode$", "kitchen_oven_sabbath_mode"),
    ("R2", rf"^milos_poop_can{OPT}$", r"laundry_milos_poop_can\1"),
    ("R2", r"^nest_thermostat(_[a-z0-9_]+)_2$", r"downstairs_thermostat\1"),
    ("R2", r"^nest_thermostat_2$", "downstairs_thermostat"),
    ("R2", r"^nest_thermostat(_[a-z0-9_]+)$", r"upstairs_thermostat\1"),
    ("R2", r"^nest_thermostat$", "upstairs_thermostat"),
    ("R2", r"^192_168_1_39(.*)$", r"system_networkpi\1"),
    ("R2", r"^example_com(.*)$", r"system_networkpi_dns\1"),
    ("R2", rf"^820_purmela{OPT}$", r"kiosk_tablet\1"),
    ("R3", r"^garage_door_remote_control_lockout$", "shared_garage_door_remote_control_lockout"),
    ("R3", r"^general_garage_door_garage_door_2$", "shared_garage_door"),
    ("R3", r"^general_garage_door(_[a-z0-9_]+)_2$", r"shared_garage_door\1"),
    ("R3", r"^general_garage_door_garage_door$", "garage_door"),
    ("R3", r"^(?:general|outdoor)_garage_door(_[a-z0-9_]+)$", r"garage_door\1"),
    ("R3", rf"^living_room_living_room_homepod{OPT}$", r"living_room_homepod\1"),
    ("R3", rf"^living_room_living_room_tv{OPT}$", r"living_room_tv_box\1"),
]
COMPILED = [(b, re.compile(rx), rep) for b, rx, rep in RULES]

# Files apply rewrites (live config and tests). History (docs/sessions, docs/prompts, docs/decisions.md,
# old dashboards/*.json) is never rewritten.
REWRITE = ["packages/*.yaml", "custom_templates/*.jinja", "tests/ha/suites/*.yaml", "tools/*.py",
           "glasshome/config.yaml", "dashboards/lights-basic.yaml", "docs/entities.md", "docs/voice-exposure.md",
           "scenes.yaml", "scripts.yaml", "automations.yaml"]
SELF = "tools/rename_map.py"


def new_id(entity_id: str) -> tuple[str, str] | None:
    domain, obj = entity_id.split(".", 1)
    if domain in SKIP_DOMAINS or domain.startswith("input_"):
        return None
    for batch, rx, rep in COMPILED:
        if rx.match(obj):
            return batch, f"{domain}.{rx.sub(rep, obj)}"
    return None


def csv_path(batch: str) -> Path:
    return REPO / "docs" / "design" / f"renames-v2-{batch.lower()}.csv"


def load(batch: str, reverse: bool = False) -> list[tuple[str, str]]:
    with csv_path(batch).open() as fh:
        rows = [(r["old"], r["new"]) for r in csv.DictReader(fh)]
    return [(n, o) for o, n in reversed(rows)] if reverse else rows


def id_regex(ids) -> re.Pattern:
    alt = "|".join(re.escape(i) for i in sorted(ids, key=len, reverse=True))
    return re.compile(rf"(?<![a-z0-9_])({alt})(?![a-z0-9_])")


def rewrite_text(text: str, pairs: list[tuple[str, str]]) -> tuple[str, int]:
    """One pass: every old ID is replaced by its new one, so a chain (A->B, B->C) never double-applies."""
    m = dict(pairs)
    if not m:
        return text, 0
    rx = id_regex(m)
    n = 0

    def sub(mo):
        nonlocal n
        n += 1
        return m[mo.group(1)]
    return rx.sub(sub, text), n


def rewrite_obj(obj, pairs):
    """Rewrite IDs in a JSON-like object, keys and values, including the "entity:<id>" form."""
    text, n = rewrite_text(json.dumps(obj), pairs)
    return json.loads(text), n


def files() -> list[Path]:
    out = []
    for pat in REWRITE:
        out += [p for p in REPO.glob(pat) if p.is_file() and str(p.relative_to(REPO)) != SELF]
    return sorted(set(out))


# ---------------------------------------------------------------- live steps

def registry() -> list[dict]:
    import run
    return run.ws_call({"type": "config/entity_registry/list"})


def cmd_plan(batch: str) -> int:
    reg = registry()
    rows = []
    for e in reg:
        r = new_id(e["entity_id"])
        if r and r[0] == batch:
            rows.append((e["entity_id"], r[1]))
    existing = {e["entity_id"] for e in reg}
    olds = {o for o, _ in rows}
    news = [n for _, n in rows]
    dup = sorted({n for n in news if news.count(n) > 1})
    clash = sorted(n for n in news if n in existing and n not in olds)
    path = csv_path(batch)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["old", "new"])
        w.writerows(sorted(rows))
    print(f"{batch}: {len(rows)} renames -> {path.relative_to(REPO)}")
    print(f"collisions: two old IDs to one new: {dup or 'none'}; new ID already taken: {clash or 'none'}")
    return 1 if dup or clash else 0


def homedeck_get():
    import run
    return run.ws_call({"type": "homedeck/config"})


def homedeck_save(cfg):
    import run
    run.ws_call({"type": "homedeck/config/save", "config": cfg})


def dashboards():
    import run
    out = []
    for d in run.ws_call({"type": "lovelace/dashboards/list"}):
        if d.get("mode") == "yaml":
            continue
        try:
            out.append((d["url_path"], run.ws_call({"type": "lovelace/config", "url_path": d["url_path"]})))
        except Exception:  # noqa: BLE001 - an empty dashboard has no config
            pass
    try:
        out.append((None, run.ws_call({"type": "lovelace/config"})))
    except Exception:  # noqa: BLE001
        pass
    return out


def apply_pairs(pairs: list[tuple[str, str]], batch: str, label: str) -> int:
    import run
    # (a) HomeDeck settings before anything changes
    before = homedeck_get()
    out = REPO / "dashboards" / "homedeck" / f"config-before-{label}.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(before, indent=1, sort_keys=True) + "\n")
    print(f"HomeDeck settings saved to {out.relative_to(REPO)}")
    # (b) registry, in CSV order. A chain in R3 (Door B lockout away before Door A takes its ID) needs that order.
    live = {e["entity_id"] for e in registry()}
    done = 0
    for old, new in pairs:
        if old not in live:
            print(f"  skip {old}: not in the registry")
            continue
        try:
            run.ws_call({"type": "config/entity_registry/update", "entity_id": old, "new_entity_id": new})
            done += 1
        except Exception as err:  # noqa: BLE001
            print(f"  FAILED {old} -> {new}: {err}")
            return 1
    print(f"registry: {done} renamed")
    # (c) files
    total = 0
    for p in files():
        text, n = rewrite_text(p.read_text(), pairs)
        if n:
            p.write_text(text)
            total += n
            print(f"  {p.relative_to(REPO)}: {n}")
    print(f"files: {total} replacements")
    # (d) HomeDeck settings
    cfg, n = rewrite_obj(homedeck_get(), pairs)
    if n:
        homedeck_save(cfg)
    print(f"HomeDeck: {n} replacements")
    # (e) UI dashboards
    for url, cfg in dashboards():
        new_cfg, n = rewrite_obj(cfg, pairs)
        if n:
            msg = {"type": "lovelace/config/save", "config": new_cfg}
            if url:
                msg["url_path"] = url
            run.ws_call(msg)
            print(f"  dashboard {url or 'default'}: {n}")
    return 0


def retired_ids(pairs: list[tuple[str, str]]) -> set[str]:
    """Old IDs that must be gone. An ID that another rename takes over (R3: the garage lockouts) stays."""
    return {o for o, _ in pairs} - {n for _, n in pairs}


def cmd_verify(batch: str) -> int:
    pairs = load(batch)
    olds = retired_ids(pairs)
    rx = id_regex(olds)
    bad = []
    left = sorted(olds & {e["entity_id"] for e in registry()})
    if left:
        bad.append(f"still in the registry: {left[:5]}")
    for p in files():
        hits = sorted(set(rx.findall(p.read_text())))
        if hits:
            bad.append(f"{p.relative_to(REPO)}: {hits[:3]}")
    cfg = homedeck_get()
    hits = sorted(set(rx.findall(json.dumps(cfg))))
    if hits:
        bad.append(f"HomeDeck: {hits[:3]}")
    for url, d in dashboards():
        hits = sorted(set(rx.findall(json.dumps(d))))
        if hits:
            bad.append(f"dashboard {url or 'default'}: {hits[:3]}")
    shown = set(cfg.get("favorites", []))
    for layout in cfg.get("layouts", {}).values():
        shown |= set(layout.get("added", []))
    for e in sorted(shown):
        if e.split(".")[0] in {"lock", "cover"} and not cfg.get("entity_options", {}).get(e, {}).get("confirm"):
            bad.append(f"HomeDeck: {e} no longer asks first")
    for e, opt in cfg.get("entity_options", {}).items():
        if e.split(".")[0] in {"lock", "cover"} and opt.get("confirm") is False:
            bad.append(f"HomeDeck: {e} confirm is off")
    print("\n".join(bad) if bad else f"{batch} verified: {len(pairs)} renames, no old ID left")
    return 1 if bad else 0


def main(argv: list[str]) -> int:
    if len(argv) != 2 or argv[1] not in {"R1", "R2", "R3"}:
        print(__doc__)
        return 2
    cmd, batch = argv
    if cmd == "plan":
        return cmd_plan(batch)
    if cmd == "apply":
        return apply_pairs(load(batch), batch, batch.lower())
    if cmd == "rollback":
        return apply_pairs(load(batch, reverse=True), batch, f"rollback-{batch.lower()}")
    if cmd == "verify":
        return cmd_verify(batch)
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
