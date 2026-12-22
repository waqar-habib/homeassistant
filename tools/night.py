#!/usr/bin/env python3
"""Night guard for the v2.0 run (plan docs/superpowers/plans/2026-12-22-habib-home-v2.md, Task 1).

    night.py gate [--daytime]   OK, or "WAIT: <reason>" with exit 1
    night.py snap <name>        writes /data/night/<name>.json (physical devices only)
    night.py diff <name>        compares now with that snapshot
    night.py backup <name>      partial backup (Home Assistant settings, no database); prints the slug

diff output:
    NO PHYSICAL CHANGE                     nothing physical changed (exit 0)
    NO PHYSICAL CHANGE BY HOME ASSISTANT   only people changed things (app, Apple Home, the device itself);
                                           each change is listed with who did it (exit 0)
    otherwise one line per change made by an automation, a script or an unknown source (exit 1)
The second form was added on 2026-12-22 because the run moved to daytime with both adults home
(owner P0 note): a lamp someone switches by hand is not a deploy fault, and must not trigger a revert.

Snapshots hold device states only (no locations), and live outside git in /data/night/.
Needs SUPERVISOR_TOKEN. Never switches anything.
"""
from __future__ import annotations

import csv
import datetime as dt
import json
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO / "tests" / "ha"))

SNAP_DIR = Path("/data/night")
EXTRA_SWITCHES = {"switch.outdoor_porch_tp", "switch.outdoor_driveway_tp", "switch.kitchen_ceiling",
                  "switch.nursery_hatch_brown_noise"}
PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"]
BAD = {"unavailable", "unknown", "none", ""}
HA_CAUSES = {"automation_triggered", "script_started"}
HA_DOMAINS = {"automation", "script", "scene"}


# ---------------------------------------------------------------- pure functions (tested statically)

def _at(now: dt.datetime, h: int, m: int) -> dt.datetime:
    return now.replace(hour=h, minute=m, second=0, microsecond=0)


def gate_reasons(now: dt.datetime, automations, garage: str, prayers, daytime: bool = False) -> list[str]:
    """Why a merge, reload or restart must wait now. Empty list = go.

    automations: (entity_id, current) pairs; garage: worst garage cover state; prayers: datetimes (aware).
    """
    out: list[str] = []
    if not daytime:
        local = [p.astimezone(now.tzinfo) for p in prayers]
        fajr = min((p for p in local if p.date() == now.date() and p.hour < 9), default=_at(now, 7, 0))
        windows = [(_at(now, 2, 50), _at(now, 3, 30), "nightly backup and self-tests (02:50-03:30)"),
                   (_at(now, 4, 5), _at(now, 4, 40), "database purge and backup clean-up (04:05-04:40)"),
                   (_at(now, 5, 15), fajr + dt.timedelta(minutes=15), "05:15 until 15 minutes after Fajr")]
        for start, end, why in windows:
            if start <= now <= end:
                out.append(why)
    for p in prayers:
        if p - dt.timedelta(minutes=15) <= now <= p + dt.timedelta(minutes=20):
            out.append(f"prayer at {p.astimezone(now.tzinfo):%H:%M} (15 min before to 20 min after)")
    if garage in {"open", "opening", "closing"}:
        out.append(f"garage is {garage}")
    busy = [e for e, cur in automations if (cur or 0) > 0]
    if busy:
        out.append("running: " + ", ".join(sorted(busy)))
    return out


def tracked(entity_id: str) -> bool:
    domain = entity_id.split(".", 1)[0]
    if domain == "light":
        return not entity_id.startswith("light.820kiosk_")
    return domain in {"cover", "lock", "climate", "media_player"} or entity_id in EXTRA_SWITCHES


def _num(v):
    try:
        return round(float(v), 1)
    except (TypeError, ValueError):
        return None


def _away_band(a: dict) -> bool:
    lo, hi, t = _num(a.get("lo")), _num(a.get("hi")), _num(a.get("t"))
    return (lo == 68 and hi == 78) or (a.get("s") == "cool" and t == 78)


def physical_diff(before: dict, after: dict, household: str, renames: dict | None = None) -> list[str]:
    """One line per physical change between two snapshots ({entity: {"s": state, ...}})."""
    renames = renames or {}
    out = []
    for old_id, b in sorted(before.items()):
        new_id = renames.get(old_id, old_id)
        if not tracked(old_id) and not tracked(new_id):
            continue
        a = after.get(new_id)
        if a is None or str(b.get("s")) in BAD or str(a.get("s")) in BAD:
            continue  # unavailable devices are handled by the caller (wait, then note)
        if new_id.startswith("climate.") and household == "away" and _away_band(a):
            continue
        for key in sorted(set(b) | set(a)):
            if b.get(key) != a.get(key):
                out.append(f"{new_id}: {key} {b.get(key)} -> {a.get(key)}")
    return out


def cause(entry: dict) -> tuple[str, str]:
    """('ha' | 'person' | 'device', words) from one logbook entry."""
    if entry.get("context_event_type") in HA_CAUSES or entry.get("context_domain") in HA_DOMAINS:
        return "ha", f"{entry.get('context_domain')}: {entry.get('context_name') or entry.get('context_entity_id')}"
    if entry.get("context_user_id"):
        return "person", "a person in the Home Assistant app"
    if entry.get("context_domain") == "homekit":
        return "person", "Apple Home"
    if entry.get("context_entity_id"):
        return "device", f"follows {entry['context_entity_id']}"
    return "device", "the device itself (switch, remote or its own app)"


def cause_from_context(ctx: dict, ha_ids: set[str]) -> tuple[str, str]:
    """Fallback for entities the recorder does not keep (media players): the live state's own context.

    ha_ids: context ids of the latest automation and script runs (their entities carry that context).
    """
    ctx = ctx or {}
    if ctx.get("id") in ha_ids or ctx.get("parent_id") in ha_ids:
        return "ha", "an automation or script (live context)"
    if ctx.get("user_id"):
        return "person", "a person in the Home Assistant app (live context)"
    return "device", "the device itself or Apple Home (live context)"


# ---------------------------------------------------------------- live helpers

def _states() -> list[dict]:
    from run import call
    code, raw = call("GET", "/states")
    if code != 200:
        raise SystemExit(f"Home Assistant did not answer (HTTP {code})")
    return json.loads(raw)


def _renames() -> dict:
    m = {}
    for f in sorted((REPO / "docs" / "design").glob("renames-v2-*.csv")):
        with f.open() as fh:
            for row in csv.DictReader(fh):
                m[row["old"]] = row["new"]
    return m


def _snapshot(states: list[dict]) -> dict:
    snap = {}
    for s in states:
        e, a = s["entity_id"], s["attributes"]
        if not tracked(e):
            continue
        rec = {"s": s["state"]}
        d = e.split(".", 1)[0]
        if d == "light" and a.get("brightness") is not None:
            rec["b"] = a.get("brightness")
        if d == "climate":
            rec.update(lo=a.get("target_temp_low"), hi=a.get("target_temp_high"), t=a.get("temperature"))
        if d == "media_player" and a.get("volume_level") is not None:
            rec["v"] = round(float(a["volume_level"]), 2)
        snap[e] = rec
    return snap


def _household(states: list[dict]) -> str:
    return next((s["state"] for s in states if s["entity_id"] == "sensor.climate_household"), "unknown")


def cmd_gate(daytime: bool) -> int:
    states = _states()
    now = dt.datetime.now().astimezone()
    autos = [(s["entity_id"], s["attributes"].get("current", 0)) for s in states
             if s["entity_id"].split(".")[0] in {"automation", "script"}]
    rank = {"open": 3, "opening": 3, "closing": 3, "closed": 1}
    covers = [s["state"] for s in states if s["entity_id"].startswith("cover.") and "garage" in s["entity_id"]]
    garage = max(covers, key=lambda c: rank.get(c, 0), default="closed")
    prayers = []
    for s in states:
        if s["entity_id"] in {f"sensor.living_room_adhan_{p}_prayer" for p in PRAYERS} and s["state"] not in BAD:
            prayers.append(dt.datetime.fromisoformat(s["state"]))
    reasons = gate_reasons(now, autos, garage, prayers, daytime)
    if reasons:
        print("WAIT: " + "; ".join(reasons))
        return 1
    print("OK")
    return 0


def cmd_snap(name: str) -> int:
    SNAP_DIR.mkdir(parents=True, exist_ok=True)
    states = _states()
    body = {"taken": dt.datetime.now(dt.timezone.utc).isoformat(), "household": _household(states),
            "devices": _snapshot(states)}
    (SNAP_DIR / f"{name}.json").write_text(json.dumps(body, indent=1, sort_keys=True))
    print(f"snapshot {name}: {len(body['devices'])} devices -> {SNAP_DIR / (name + '.json')}")
    return 0


def _logbook(entity: str, since: str) -> list[dict]:
    from run import call
    code, raw = call("GET", f"/logbook/{since}?entity={entity}")
    return json.loads(raw) if code == 200 else []


def cmd_diff(name: str) -> int:
    before = json.loads((SNAP_DIR / f"{name}.json").read_text())
    renames = _renames()
    deadline = time.time() + 180
    while True:
        states = _states()
        after = _snapshot(states)
        gone = [renames.get(e, e) for e, b in before["devices"].items()
                if str(b.get("s")) not in BAD and str(after.get(renames.get(e, e), {}).get("s", "unavailable")) in BAD]
        if not gone or time.time() > deadline:
            break
        time.sleep(20)
    lines = physical_diff(before["devices"], after, _household(states), renames)
    notes = [f"NOTE: {e} is unavailable now (was available; not counted as a change)" for e in gone]
    if not lines:
        print("\n".join(notes + ["NO PHYSICAL CHANGE"]))
        return 0
    # Who made each change. The logbook can lag up to 5 minutes (recorder commit_interval), so retry.
    verdicts: dict[str, tuple[str, str]] = {}
    deadline = time.time() + 360
    while True:
        for line in lines:
            ent = line.split(":", 1)[0]
            if ent in verdicts:
                continue
            entries = [x for x in _logbook(ent, before["taken"]) if x.get("entity_id") == ent]
            if entries:
                kinds = [cause(x) for x in entries]
                verdicts[ent] = next((k for k in kinds if k[0] == "ha"), kinds[-1])
        missing = {ln.split(":", 1)[0] for ln in lines} - set(verdicts)
        if missing:
            # No logbook entry: media players are not recorded, and attribute-only changes (a thermostat
            # setpoint, a lamp's brightness) never reach the logbook. Use the live state's own context.
            live = {s["entity_id"]: s for s in _states()}
            ha_ids = {s["context"]["id"] for e, s in live.items() if e.split(".")[0] in {"automation", "script"}}
            for ent in list(missing):
                if ent in live and (ent.split(".")[0] == "media_player" or time.time() > deadline - 300):
                    verdicts[ent] = cause_from_context(live[ent].get("context"), ha_ids)
            missing = {ln.split(":", 1)[0] for ln in lines} - set(verdicts)
        if not missing or time.time() > deadline:
            break
        time.sleep(30)
    fail = []
    by_people = []
    for line in lines:
        kind, words = verdicts.get(line.split(":", 1)[0], ("unknown", "no logbook entry"))
        (by_people if kind in {"person", "device"} else fail).append(f"{line}  [by {words}]")
    print("\n".join(notes))
    if fail:
        print("\n".join(fail + by_people))
        return 1
    print("\n".join(by_people + ["NO PHYSICAL CHANGE BY HOME ASSISTANT"]))
    return 0


def cmd_backup(name: str) -> int:
    from run import API, TOKEN
    body = json.dumps({"name": name, "homeassistant": True, "homeassistant_exclude_database": True}).encode()
    req = urllib.request.Request(f"{API}/services/hassio/backup_partial", data=body, method="POST",
                                 headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=900) as r:
            r.read()
    except Exception as err:  # noqa: BLE001 - refused or failed: fall back to the CLI
        print(f"hassio.backup_partial failed ({err}); using ha backups new")
        p = subprocess.run(["ha", "backups", "new", "--name", name], capture_output=True, text=True)
        if p.returncode != 0:
            print(p.stdout + p.stderr)
            return 1
    p = subprocess.run(["ha", "backups", "list", "--raw-json"], capture_output=True, text=True)
    found = [b for b in json.loads(p.stdout)["data"]["backups"] if b["name"] == name]
    if not found:
        print(f"backup {name} not found in the list")
        return 1
    newest = max(found, key=lambda b: b["date"])
    print(newest["slug"])
    return 0


def main(argv: list[str]) -> int:
    if not argv:
        print(__doc__)
        return 2
    cmd, rest = argv[0], argv[1:]
    if cmd == "gate":
        return cmd_gate("--daytime" in rest)
    if cmd in {"snap", "diff", "backup"} and rest:
        return {"snap": cmd_snap, "diff": cmd_diff, "backup": cmd_backup}[cmd](rest[0])
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
