#!/usr/bin/env python3
"""Homeframe probes (D104). Read only; makes plain GET requests and changes nothing.

  homeframe_probe.py lan        -> prints "on" if the add-on answers on the LAN port, else "off"
  homeframe_probe.py selftest   -> prints one JSON line with lan, access, ha (true/false) and problems (list of plain-English strings)

lan:    http://192.168.1.36:8095/ gives any HTTP answer (it redirects or asks for sign-in, both count).
access: https://home.thehabibfam.cc/ must redirect (3xx) to a *.cloudflareaccess.com login. Anything else means the lock is missing.
ha:     https://ha.thehabibfam.cc/ answers with an HTTP status below 500 (the existing Home Assistant address is unaffected).
"""
import json
import sys
import urllib.error
import urllib.request

LAN = "http://192.168.1.36:8095/"
HOME = "https://home.thehabibfam.cc/"
HA = "https://ha.thehabibfam.cc/"


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


_opener = urllib.request.build_opener(_NoRedirect)


def get(url, timeout=10):
    """Return (status, location) or (None, None) when nothing answers."""
    try:
        r = _opener.open(urllib.request.Request(url, headers={"User-Agent": "ha-homeframe-probe"}), timeout=timeout)
        return r.status, r.headers.get("Location", "")
    except urllib.error.HTTPError as e:
        return e.code, e.headers.get("Location", "")
    except Exception:
        return None, None


def lan_ok():
    status, _ = get(LAN)
    return status is not None and status < 500


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "lan"
    if mode == "lan":
        print("on" if lan_ok() else "off")
        return
    problems = []
    lan = lan_ok()
    if not lan:
        problems.append("Homeframe does not answer on the home network")
    s, loc = get(HOME)
    access = bool(s and 300 <= s < 400 and "cloudflareaccess.com" in (loc or ""))
    if not access:
        problems.append("the Homeframe web address is NOT behind the Cloudflare login (check the Access application)" if s else "the Homeframe web address does not answer from outside")
    s2, _ = get(HA)
    ha = bool(s2 and s2 < 500)
    if not ha:
        problems.append("the Home Assistant web address does not answer from outside")
    print(json.dumps({"lan": lan, "access": access, "ha": ha, "problems": problems}))


main()
