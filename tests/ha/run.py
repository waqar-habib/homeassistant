#!/usr/bin/env python3
"""Home Assistant feature test runner (owner rule 2026-12-04: every build ships with a test suite).

Usage (from /config, inside the Claude Terminal app on the Pi 5):
    python3 tests/ha/run.py <feature> [<feature> ...] [--notify] [--build "<what was built>"]
    python3 tests/ha/run.py --all [--notify]

Suites live in tests/ha/suites/<feature>.yaml. Each case is one of:
    conversation: send `text` to Assist, the reply must match `expect` (regex); optional `agent_id`.
    template:     render `template` in HA, the result must match `expect` (regex).
    state:        entity `entity_id` must exist; its state must match `expect` (regex, optional);
                  `attributes` (map of name -> regex) optional.
    service_exists: `service` (domain.name) must be registered.
    exposure:     Assist exposure (`assistant`, default conversation). `require`: must be exposed; `forbid`: must not be;
                  `exact`: true means nothing outside `require` may be exposed.
    template_file: render the text of `file` (from this checkout) followed by `template`; the result must
                  match `expect`. Tests macros before they are deployed. Do not use {% import %} in these.
    command:      run local read-only `argv` (list) from /config; stdout must match `expect`.
                  An argv starting with "python3" runs on the interpreter that runs this file.
    tts:          `engine` speaks `text`; the audio must be at least `min_bytes` (default 2000).
    voice_roundtrip: `tts` speaks `text`, `stt` transcribes it; the transcript must match `expect` (regex).
                  Optional `answer_expect`: the transcript is then sent to Assist and the reply must match (questions only).
Cases must be read only: never test by switching a device, unlocking or opening anything.

Output: a table on stdout, a report at tests/ha/reports/<feature>.md (overwritten each run, committed with the build),
exit code 0 when everything passed, 1 otherwise.
--notify sends one plain-English notice to Waqar's iPhone through script.notify_household:
success = normal level, failure = urgent level (D85 levels). Bugs found here are logged in docs/issues.md by Claude.
Needs SUPERVISOR_TOKEN (present in the Claude Terminal app). No secrets are read or printed.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent
API = os.environ.get("HA_API_URL", "http://supervisor/core/api")
TOKEN = os.environ.get("SUPERVISOR_TOKEN", "")


def call(method: str, path: str, body: dict | None = None):
    req = urllib.request.Request(
        f"{API}{path}", method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read().decode()
            return r.status, raw
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()


def ws_call(msg: dict):
    """One WebSocket command (some settings, such as Assist exposure, have no REST endpoint)."""
    import asyncio
    import aiohttp

    async def go():
        async with aiohttp.ClientSession() as s:
            async with s.ws_connect(API.replace("http", "ws", 1).rsplit("/api", 1)[0] + "/websocket") as ws:
                await ws.receive_json()
                await ws.send_json({"type": "auth", "access_token": TOKEN})
                if (await ws.receive_json()).get("type") != "auth_ok":
                    raise RuntimeError("websocket auth failed")
                await ws.send_json({"id": 1, **msg})
                while True:
                    r = await ws.receive_json()
                    if r.get("id") == 1:
                        if not r.get("success"):
                            raise RuntimeError(str(r.get("error")))
                        return r.get("result")
    return asyncio.run(go())


def speak(engine: str, text: str) -> bytes:
    code, raw = call("POST", "/tts_get_url", {"engine_id": engine, "message": text, "language": "en_US",
                     "options": {"preferred_format": "wav", "preferred_sample_rate": 16000,
                                 "preferred_sample_channels": 1, "preferred_sample_bytes": 2}})
    if code != 200:
        raise RuntimeError(f"tts HTTP {code}")
    req = urllib.request.Request(API.rsplit("/api", 1)[0] + json.loads(raw)["path"],
                                 headers={"Authorization": f"Bearer {TOKEN}"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def run_case(case: dict) -> tuple[bool, str]:
    kind = case.get("type")
    expect = case.get("expect")
    if kind == "conversation":
        body = {"text": case["text"], "language": case.get("language", "en")}
        if case.get("agent_id"):
            body["agent_id"] = case["agent_id"]
        code, raw = call("POST", "/conversation/process", body)
        if code != 200:
            return False, f"HTTP {code}"
        speech = json.loads(raw).get("response", {}).get("speech", {}).get("plain", {}).get("speech", "")
        return bool(re.search(expect, speech)), speech
    if kind == "template":
        code, raw = call("POST", "/template", {"template": case["template"]})
        if code != 200:
            return False, f"HTTP {code}: {raw[:200]}"
        out = raw.strip()
        return bool(re.search(expect, out)), out
    if kind == "template_file":
        text = (ROOT.parent.parent / case["file"]).read_text() + case["template"]
        code, raw = call("POST", "/template", {"template": text})
        if code != 200:
            return False, f"HTTP {code}: {raw[:200]}"
        out = raw.strip()
        return bool(re.search(expect, out)), out
    if kind == "state":
        code, raw = call("GET", f"/states/{case['entity_id']}")
        if code != 200:
            return False, f"missing (HTTP {code})"
        st = json.loads(raw)
        ok = expect is None or bool(re.search(expect, str(st["state"])))
        detail = f"state={st['state']}"
        for name, rx in (case.get("attributes") or {}).items():
            val = st.get("attributes", {}).get(name)
            if val is None or not re.search(rx, str(val)):
                ok = False
                detail += f"; {name}={val!r} did not match"
        return ok, detail
    if kind == "service_exists":
        domain, name = case["service"].split(".", 1)
        code, raw = call("GET", "/services")
        if code != 200:
            return False, f"HTTP {code}"
        found = any(d["domain"] == domain and name in d.get("services", {}) for d in json.loads(raw))
        return found, "registered" if found else "not registered"
    if kind == "exposure":
        res = ws_call({"type": "homeassistant/expose_entity/list"})["exposed_entities"]
        who = case.get("assistant", "conversation")
        exposed = {e for e, v in res.items() if v.get(who)}
        missing = sorted(set(case.get("require") or []) - exposed)
        leaked = sorted(set(case.get("forbid") or []) & exposed)
        extra = sorted(exposed - set(case.get("require") or [])) if case.get("exact") else []
        ok = not (missing or leaked or extra)
        return ok, f"{len(exposed)} exposed" + (f"; missing {missing}" if missing else "") + \
            (f"; must not be exposed {leaked}" if leaked else "") + (f"; not on the list {extra}" if extra else "")
    if kind == "tts":
        audio = speak(case["engine"], case["text"])
        return len(audio) >= case.get("min_bytes", 2000), f"{len(audio)} bytes"
    if kind == "command":
        # Local read-only command (argv list, run from /config); stdout must match `expect`.
        import subprocess
        argv = [sys.executable if i == 0 and a == "python3" else a for i, a in enumerate(case["argv"])]
        p = subprocess.run(argv, cwd=ROOT.parent.parent, capture_output=True, text=True, timeout=120)
        out = (p.stdout or p.stderr).strip()
        return bool(re.search(expect, out)), out[:300]
    if kind == "voice_roundtrip":
        audio = speak(case["tts"], case["text"])
        pcm = audio[44:] if audio[:4] == b"RIFF" else audio
        req = urllib.request.Request(f"{API}/stt/{case['stt']}", data=pcm, method="POST", headers={
            "Authorization": f"Bearer {TOKEN}", "Content-Type": "application/octet-stream",
            "X-Speech-Content": "format=wav; codec=pcm; sample_rate=16000; bit_rate=16; channel=1; language=en"})
        with urllib.request.urlopen(req, timeout=60) as r:
            out = json.loads(r.read().decode())
        text = out.get("text") or ""
        ok = out.get("result") == "success" and bool(re.search(case["expect"], text, re.I))
        if ok and case.get("answer_expect"):
            ok, reply = run_case({"type": "conversation", "text": text, "expect": case["answer_expect"]})
            return ok, f"heard '{text}' -> {reply}"
        return ok, text or str(out)
    return False, f"unknown case type {kind!r}"


def run_suite(feature: str) -> dict:
    suite = yaml.safe_load((ROOT / "suites" / f"{feature}.yaml").read_text())
    results = []
    for case in suite["cases"]:
        try:
            ok, got = run_case(case)
        except Exception as err:  # noqa: BLE001 - a crashing case is a failing case
            ok, got = False, f"error: {err}"
        results.append({"name": case["name"], "ok": ok, "got": got})
    return {"feature": feature, "title": suite.get("title", feature), "results": results}


def write_report(rep: dict, build: str | None) -> Path:
    now = dt.datetime.now().astimezone().strftime("%Y-%m-%d %H:%M %Z")
    passed = sum(r["ok"] for r in rep["results"])
    lines = [f"# Test report: {rep['title']} (`{rep['feature']}`)", "",
             f"Run {now}. {passed} of {len(rep['results'])} passed." + (f" Build: {build}." if build else ""), "",
             "| # | Case | Result | Got |", "|---|---|---|---|"]
    for i, r in enumerate(rep["results"], 1):
        got = str(r["got"]).replace("|", "\\|").replace("\n", " ")[:160]
        lines.append(f"| {i} | {r['name']} | {'pass' if r['ok'] else '**FAIL**'} | {got} |")
    path = ROOT / "reports" / f"{rep['feature']}.md"
    path.parent.mkdir(exist_ok=True)
    path.write_text("\n".join(lines) + "\n")
    return path


def notify(rep: dict, build: str | None) -> None:
    total = len(rep["results"])
    failed = [r for r in rep["results"] if not r["ok"]]
    what = build or rep["title"]
    if not failed:
        msg = f"{what} is live. All {total} checks passed."
        level = "normal"
    else:
        names = "; ".join(r["name"] for r in failed[:3]) + (" and more" if len(failed) > 3 else "")
        msg = (f"{what}: {len(failed)} of {total} checks failed ({names}). "
               f"Claude has the report and will log and fix it.")
        level = "urgent"
    call("POST", "/services/script/notify_household",
         {"to": "waqar", "level": level, "group": "builds", "title": f"Build: {rep['title']}", "message": msg})


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("features", nargs="*")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--notify", action="store_true")
    ap.add_argument("--build")
    a = ap.parse_args()
    if not TOKEN:
        print("SUPERVISOR_TOKEN is not set; run inside the Claude Terminal app.")
        return 2
    feats = sorted(p.stem for p in (ROOT / "suites").glob("*.yaml")) if a.all else a.features
    if not feats:
        ap.error("name a feature or use --all")
    all_ok = True
    for f in feats:
        rep = run_suite(f)
        path = write_report(rep, a.build)
        ok = all(r["ok"] for r in rep["results"])
        all_ok &= ok
        print(f"\n== {rep['title']} ({f}): {sum(r['ok'] for r in rep['results'])}/{len(rep['results'])} passed -> {path.relative_to(ROOT.parent.parent)}")
        for r in rep["results"]:
            print(f"  [{'PASS' if r['ok'] else 'FAIL'}] {r['name']}: {str(r['got'])[:140]}")
        if a.notify:
            notify(rep, a.build)
    return 0 if all_ok else 1


if __name__ == "__main__":
    sys.exit(main())
