#!/usr/bin/env python3
"""Put a new Cloudflare tunnel token in place without ever showing it (I179).

Run on the Pi 5 in a real terminal, not through Claude's "!" prompt: python3 /config/tools/cloudflare_tunnel_token.py
First rotate the token in Cloudflare (docs/tunnel-token.md) and copy it. This script then
  1. asks for it with a hidden prompt and checks that it is a new token of the same tunnel,
  2. stores it in secrets.yaml as cloudflared_tunnel_token,
  3. points the Cloudflared app at that secret, restarts the app and waits until the tunnel is connected.
Only the Cloudflared app restarts, Home Assistant does not.
"""
import base64
import getpass
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

APP, NAME = "396f0234_cloudflared", "cloudflared_tunnel_token"
REF = f"!secret {NAME}"
CONNECTED = "Registered tunnel connection"


def decode(text):
    """The token in the pasted text (a whole install command is fine) and its fields; ValueError without the text."""
    found = re.findall(r"eyJ[A-Za-z0-9+/_=-]{60,}", text)
    if len(found) != 1:
        raise ValueError("That is not a tunnel token. It starts with eyJ and is one long word.")
    try:
        raw = found[0].rstrip("=")
        fields = json.loads(base64.b64decode(raw + "=" * (-len(raw) % 4), altchars=b"-_" if re.search("[-_]", raw) else None))
        ok = isinstance(fields, dict) and all(fields.get(k) for k in "ats")
    except ValueError:
        ok = False
    if not ok:
        raise ValueError("The token is damaged or not complete. Copy it again.")
    return found[0], fields


def check_new(fields, current):
    """Refuse the old token and one of another tunnel. A current value that is a reference cannot be compared."""
    if not current or current.startswith("!"):
        return
    old = decode(current)[1]
    if (old["a"], old["t"]) != (fields["a"], fields["t"]):
        raise ValueError("This token belongs to another tunnel.")
    if old["s"] == fields["s"]:
        raise ValueError("This is still the old token. Rotate it in Cloudflare first.")


def store(path, token):
    """Replace or add the one line, keep everything else, and never leave half a file."""
    lines = [x for x in path.read_text().splitlines() if not x.startswith(f"{NAME}:")] if path.exists() else []
    tmp = path.with_name(path.name + ".tmp")
    with os.fdopen(os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w") as f:
        f.write("\n".join([*lines, f'{NAME}: "{token}"']) + "\n")
    tmp.replace(path)


def connected(log, last):
    """Whether the tunnel registered after the line `last`, the end of the log before the restart."""
    return CONNECTED in (log.rsplit(last, 1)[-1] if last else log)


def call(path, body=None, method=None):
    req = urllib.request.Request(f"http://supervisor/addons/{APP}/{path}", method=method, data=None if body is None else json.dumps(body).encode(),
                                 headers={"Authorization": f"Bearer {os.environ['SUPERVISOR_TOKEN']}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read().decode(errors="replace")


def install(token, path, api=call, sleep=time.sleep, say=print):
    fields = decode(token)[1]
    options = json.loads(api("info"))["data"]["options"]
    check_new(fields, options.get("tunnel_token"))
    store(path, token)
    say("Saved in secrets.yaml. Waiting 70 seconds until Home Assistant has read it.")
    sleep(70)
    api("options", {"options": {**options, "tunnel_token": REF}}, "POST")
    last = next((x for x in reversed(api("logs").splitlines()) if x.strip()), "")
    say("Restarting the Cloudflared app.")
    api("restart", {}, "POST")
    for _ in range(24):
        sleep(5)
        if connected(api("logs"), last):
            return True
    return False


def main():
    if not sys.stdin.isatty():
        sys.exit("No terminal for a hidden prompt. Open a terminal and run this there.")
    if "SUPERVISOR_TOKEN" not in os.environ:
        sys.exit("Run this in the Claude Terminal app on the Pi 5.")
    try:
        token = decode(getpass.getpass("New tunnel token (hidden): "))[0]
        ok = install(token, Path("/config/secrets.yaml"))
    except ValueError as e:
        sys.exit(f"Stopped: {e} Nothing was changed.")
    except (urllib.error.URLError, OSError, KeyError) as e:   # the reason could repeat the options, so only its kind is shown
        sys.exit(f"Stopped: Home Assistant refused a step ({type(e).__name__} {getattr(e, 'code', '')}). Tell Claude; run this again to retry.")
    print("Done: the tunnel is connected with the new token. Tell Claude: token saved." if ok else "The app restarted but the tunnel is not connected after 2 minutes. Tell Claude.")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
