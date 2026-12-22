#!/usr/bin/env python3
"""Lists automations and scripts by how they are used (v2.0 plan, Task 2). Read only.

    stale_audit.py [--days 7] [--md]

Classes:
  active   ran in the last N days
  dead     restored: true (Home Assistant remembers it, but no YAML defines it any more)
  orphan   a script not run for N days that nothing references (scripts have no trigger)
  watcher  an automation not run for N days: it waits for a failure or a rare event. Never deleted by
           this run; listed for the owner.
"Referenced by" searches the live config files, UI dashboards and HomeDeck's settings. Tests and tools
do not count as users.
"""
from __future__ import annotations

import datetime as dt
import json
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO / "tests" / "ha"))
import run  # noqa: E402

SOURCES = ["packages/*.yaml", "automations.yaml", "scripts.yaml", "scenes.yaml", "dashboards/*.yaml",
           "glasshome/*.yaml", "custom_templates/*.jinja", "www/**/*.js"]


def texts() -> dict[str, str]:
    out = {}
    for pat in SOURCES:
        for p in REPO.glob(pat):
            if p.is_file():
                out[str(p.relative_to(REPO))] = p.read_text(errors="ignore")
    try:
        out["HomeDeck settings"] = json.dumps(run.ws_call({"type": "homedeck/config"}))
    except Exception:  # noqa: BLE001
        pass
    try:
        for d in run.ws_call({"type": "lovelace/dashboards/list"}):
            try:
                cfg = run.ws_call({"type": "lovelace/config", "url_path": d["url_path"]})
                out[f"dashboard {d['url_path']}"] = json.dumps(cfg)
            except Exception:  # noqa: BLE001
                pass
    except Exception:  # noqa: BLE001
        pass
    return out


def audit(days: int = 7) -> list[dict]:
    code, raw = run.call("GET", "/states")
    states = json.loads(raw)
    corpus = texts()
    cutoff = dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=days)
    rows = []
    for s in states:
        eid = s["entity_id"]
        domain, obj = eid.split(".", 1)
        if domain not in {"automation", "script"}:
            continue
        a = s["attributes"]
        last = a.get("last_triggered")
        last_dt = dt.datetime.fromisoformat(last) if last else None
        rx = re.compile(rf"(?<![a-z0-9_]){re.escape(eid)}(?![a-z0-9_])")
        refs = sorted(n for n, t in corpus.items() if rx.search(t))
        if a.get("restored"):
            cls = "dead"
        elif last_dt and last_dt >= cutoff:
            cls = "active"
        elif domain == "script" and not refs:
            cls = "orphan"
        else:
            cls = "watcher"  # an automation waiting for its trigger, or a script something still calls"
        rows.append({"entity": eid, "name": a.get("friendly_name", ""), "last": (last or "never")[:16],
                     "refs": refs, "class": cls, "state": s["state"]})
    order = {"dead": 0, "orphan": 1, "watcher": 2, "active": 3}
    return sorted(rows, key=lambda r: (order[r["class"]], r["entity"]))


def main() -> int:
    days = int(sys.argv[sys.argv.index("--days") + 1]) if "--days" in sys.argv else 7
    rows = audit(days)
    print("| Entity | Last triggered | Referenced by | Class |\n|---|---|---|---|")
    for r in rows:
        refs = ", ".join(r["refs"][:3]) + (" ..." if len(r["refs"]) > 3 else "") or "-"
        print(f"| `{r['entity']}` | {r['last']} | {refs} | {r['class']} |")
    counts = {c: sum(r["class"] == c for r in rows) for c in ("dead", "orphan", "watcher", "active")}
    print("\n" + ", ".join(f"{k} {v}" for k, v in counts.items()))
    return 0


if __name__ == "__main__":
    sys.exit(main())
