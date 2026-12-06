#!/usr/bin/env python3
"""Delete old manual backups (owner GREEN LIGHT 2026-12-04, I107).

Policy:
  - Automatic backups (made by HA's backup schedule) are never touched; HA's own retention trims them.
  - Manual backups (everything else: pre-<change> backups, app-update backups, backups made by hand)
    older than --days (default 3) are deleted from every location (local and the networkpi share).
  - The newest --keep (default 3) manual backups are always kept, whatever their age.

Runs inside the HA Core container (shell_command.backup_cleanup, daily) or the Claude Terminal app.
Uses the Supervisor API: the Unix socket (SUPERVISOR_SOCKET) inside HA Core, else SUPERVISOR_TOKEN over TCP
(Claude Terminal). Reads no secrets file.
Prints one JSON line. Exit code 0 = fine, 1 = something failed (the automation then notifies Waqar).
A run stops deleting after --budget seconds (default 45, under shell_command's 60 s limit);
what is left is deleted on the next run and reported as "remaining".
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import sys
import time
import http.client
import socket
import urllib.request

API = os.environ.get("SUPERVISOR_API", "http://supervisor")
TOKEN = os.environ.get("SUPERVISOR_TOKEN", "")
# Inside HA Core, the Supervisor is reached over a Unix socket with no token (the SUPERVISOR_TOKEN
# over TCP is deprecated and stops working in HA 2027.6.0). The Claude Terminal app has no socket,
# so it keeps using the token over TCP.
SOCKET = os.environ.get("SUPERVISOR_SOCKET", "")


class _UnixConnection(http.client.HTTPConnection):
    def __init__(self, path: str, timeout: int):
        super().__init__("localhost", timeout=timeout)
        self._path = path

    def connect(self) -> None:
        self.sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        self.sock.settimeout(self.timeout)
        self.sock.connect(self._path)


def call(method: str, path: str, timeout: int = 30) -> dict:
    if SOCKET:
        conn = _UnixConnection(SOCKET, timeout)
        try:
            conn.request(method, path, headers={"Content-Type": "application/json"})
            r = conn.getresponse()
            body = r.read().decode()
            if r.status >= 400:
                raise RuntimeError(f"HTTP {r.status} {method} {path}: {body[:200]}")
            return json.loads(body or "{}")
        finally:
            conn.close()
    req = urllib.request.Request(f"{API}{path}", method=method,
                                 headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode() or "{}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=float, default=3)
    ap.add_argument("--keep", type=int, default=3)
    ap.add_argument("--budget", type=float, default=45)
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    out = {"ok": True, "dry_run": a.dry_run, "deleted": 0, "freed_gb": 0.0, "would_delete": 0,
           "remaining": 0, "manual": 0, "automatic": 0, "errors": []}
    if not TOKEN and not SOCKET:
        out.update(ok=False, errors=["SUPERVISOR_SOCKET and SUPERVISOR_TOKEN both missing"])
        print(json.dumps(out))
        return 1
    start = time.monotonic()
    try:
        backups = call("GET", "/backups")["data"]["backups"]
        now = dt.datetime.now(dt.timezone.utc)
        manual = []
        for b in backups:
            info = call("GET", f"/backups/{b['slug']}/info")["data"]
            auto = (info.get("extra") or {}).get("with_automatic_settings") is True \
                or str(b.get("name", "")).startswith("Automatic backup")
            if auto:
                out["automatic"] += 1
                continue
            when = dt.datetime.fromisoformat(b["date"])
            if when.tzinfo is None:
                when = when.replace(tzinfo=dt.timezone.utc)
            size = sum((v or {}).get("size_bytes", 0) for v in (b.get("location_attributes") or {}).values())
            manual.append((when, b["slug"], b.get("name", ""), size))
        manual.sort(reverse=True)
        out["manual"] = len(manual)
        cutoff = now - dt.timedelta(days=a.days)
        targets = [m for m in manual[a.keep:] if m[0] < cutoff]
        out["would_delete"] = len(targets)
        if not a.dry_run:
            for i, (when, slug, name, size) in enumerate(targets):
                if time.monotonic() - start > a.budget:
                    out["remaining"] = len(targets) - i
                    break
                try:
                    call("DELETE", f"/backups/{slug}", timeout=60)
                    out["deleted"] += 1
                    out["freed_gb"] += size / 1e9
                except Exception as e:  # keep going; report at the end
                    out["errors"].append(f"{name} ({slug}): {e}")
    except Exception as e:
        out["errors"].append(f"{type(e).__name__}: {e}")
    out["freed_gb"] = round(out["freed_gb"], 2)
    out["ok"] = not out["errors"]
    print(json.dumps(out))
    return 0 if out["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
