#!/usr/bin/env python3
"""Give Paper a new version everywhere at once: every ?v= in www/habib/paper, VERSION in core.js and dashboard.json.

/local is cached for 31 days, so any version a device has already loaded needs a new number. Changes files only; the
resource URL in Home Assistant is set when deploying (docs/paper-dashboard.md, "Release").
Usage: python3 tools/paper_version.py 1.3.1
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def bump(text, new):
    text = re.sub(r"\?v=\d+\.\d+\.\d+", f"?v={new}", text)
    text = re.sub(r"(VERSION = ')\d+\.\d+\.\d+", rf"\g<1>{new}", text)
    return re.sub(r'("version": ")\d+\.\d+\.\d+', rf"\g<1>{new}", text)


if __name__ == "__main__":
    if len(sys.argv) != 2 or not re.fullmatch(r"\d+\.\d+\.\d+", sys.argv[1]):
        sys.exit("usage: paper_version.py <major.minor.patch>")
    base = ROOT / "www/habib/paper"
    for f in [*base.glob("*.js"), *base.glob("cards/*.js"), ROOT / "dashboards/paper/dashboard.json"]:
        if f.name.startswith("lit-"):
            continue
        old = f.read_text()
        if (new := bump(old, sys.argv[1])) != old:
            f.write_text(new)
            print(f.relative_to(ROOT))
