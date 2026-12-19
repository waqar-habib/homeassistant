#!/bin/sh
# Create (or renew) the Kiosk Satellite admin token and store it in secrets.yaml as kiosk_admin_bearer.
# The password is typed silently and the token is never printed. Run on the Pi 5: sh tools/kiosk_admin_token.sh
# Needs the tablet's Remote Administration password (Settings > Device > Remote Administration on the tablet).
set -eu
HOST="${KIOSK_HOST:-192.168.1.250}"
SECRETS=/config/secrets.yaml
# Password comes from KS_PW if set (use a throwaway password, see below); otherwise a hidden prompt, which needs a real terminal.
if [ -z "${KS_PW:-}" ]; then
  [ -t 0 ] || { echo "No terminal for a hidden prompt. Run with KS_PW='<password>' sh $0 (use a throwaway password)."; exit 1; }
  printf "Kiosk admin password (hidden): "
  stty -echo; read -r KS_PW; stty echo; echo
fi
export KS_PW
TOKEN=$(python3 - "$HOST" <<'PY'
import json, os, sys, urllib.request
req = urllib.request.Request(
    f"http://{sys.argv[1]}:2324/api/login",
    data=json.dumps({"password": os.environ["KS_PW"], "ttl_days": 90}).encode(),
    headers={"Content-Type": "application/json"})
try:
    print(json.load(urllib.request.urlopen(req, timeout=10))["token"])
except Exception as e:
    sys.exit("login failed: %s" % type(e).__name__)
PY
)
unset KS_PW
[ -n "$TOKEN" ] || { echo "no token returned"; exit 1; }
# Replace an existing line, else append. The token never goes to the screen.
if grep -q '^kiosk_admin_bearer:' "$SECRETS" 2>/dev/null; then
  grep -v '^kiosk_admin_bearer:' "$SECRETS" > "$SECRETS.tmp" && mv "$SECRETS.tmp" "$SECRETS"
fi
printf 'kiosk_admin_bearer: "Bearer %s"\n' "$TOKEN" >> "$SECRETS"
chmod 600 "$SECRETS" 2>/dev/null || true
echo "Saved kiosk_admin_bearer (90 days). Tell Claude: token saved."
