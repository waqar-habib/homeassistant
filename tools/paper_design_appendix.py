#!/usr/bin/env python3
"""Copies the stylesheet, grid rules, fitting rules and icons into the appendices of docs/paper-dashboard.md.
No argument: rewrite them. --check: exit 1 if the document no longer matches the code."""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
doc = root / "docs/paper-dashboard.md"
src = root / "www/habib/paper"
MARK = "<!-- appendices: written by tools/paper_design_appendix.py, do not edit by hand -->\n"

def read(name):
    return (src / name).read_text()

css = re.search(r"css`\n(.*)`;", read("styles.js"), re.S).group(1)
parts = [("Appendix A: stylesheet (`styles.js`)", "css", css), ("Appendix B: placing and shading (`grid.js`)", "js", read("grid.js")),
         ("Appendix C: drawing, dragging and fitting (`board.js`)", "js", read("board.js")), ("Appendix D: icons (`icons.js`)", "js", read("icons.js"))]
text = doc.read_text()
new = text.split(MARK)[0].rstrip("\n") + "\n\n" + MARK + "".join(f"\n## {title}\n\n```{lang}\n{body.rstrip()}\n```\n" for title, lang, body in parts)
if "--check" in sys.argv:
    sys.exit(0 if new == text else "docs/paper-dashboard.md appendices are out of date: run tools/paper_design_appendix.py")
doc.write_text(new)
print(f"{doc.relative_to(root)}: {len(new)} characters")
