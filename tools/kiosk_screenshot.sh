#!/bin/sh
# Kiosk Satellite screenshot helper (owner GREEN LIGHT 2026-12-19, CLAUDE.md rule 12).
# Takes a screenshot of the kitchen tablet through its REST API (port 2324, LAN only) and saves it as a JPEG you can open
# with the Read tool. The admin token is read from /config/secrets.yaml (key kiosk_admin_bearer) INSIDE this script and goes to
# curl on stdin: it is never printed, never put on a command line, and never written anywhere. Only the file path and size are printed.
# Usage: sh tools/kiosk_screenshot.sh [output.jpg] [width] [quality]
#   defaults: /tmp/kiosk-screenshot.jpg, 1280, 80. Use the session scratchpad directory for the output path.
# Exit codes: 0 ok, 1 token missing, 2 tablet did not answer or returned an error, 3 reply had no image.
# Tablet address is DHCP (192.168.1.250); change KS_HOST if it moves (same address as packages/kiosk_admin.yaml).
set -u
OUT="${1:-/tmp/kiosk-screenshot.jpg}"
WIDTH="${2:-1280}"
QUALITY="${3:-80}"
KS_HOST="${KS_HOST:-192.168.1.250}"
SECRETS="/config/secrets.yaml"

TOKEN_LINE=$(sed -n 's/^kiosk_admin_bearer:[[:space:]]*//p' "$SECRETS" 2>/dev/null | head -n 1 | sed "s/^[\"']//; s/[\"']\$//")
if [ -z "$TOKEN_LINE" ]; then
  echo "kiosk_screenshot: no kiosk_admin_bearer in secrets.yaml" >&2
  exit 1
fi

TMP=$(mktemp) || exit 2
trap 'rm -f "$TMP"' EXIT
CODE=$(printf 'Authorization: %s\n' "$TOKEN_LINE" | curl -s -m 25 -o "$TMP" -w '%{http_code}' \
  -X POST -H @- -H 'Content-Type: application/json' \
  -d "{\"width\":$WIDTH,\"quality\":$QUALITY}" \
  "http://$KS_HOST:2324/api/commands/screenshot")
if [ "$CODE" != "200" ]; then
  echo "kiosk_screenshot: tablet answered HTTP $CODE (000 = no answer, 401 = token expired)" >&2
  exit 2
fi
python3 -I - "$TMP" "$OUT" <<'PY' || exit 3
import base64, json, sys
d = json.load(open(sys.argv[1]))
data = d.get("data")
if not d.get("ok") or not data:
    sys.exit("kiosk_screenshot: reply had no image")
open(sys.argv[2], "wb").write(base64.b64decode(data))
PY
echo "$OUT ($(wc -c < "$OUT") bytes)"
