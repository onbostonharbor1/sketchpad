"""docs/build/makeCodePdf.py

Builds docs/Figures-code.pdf: the Figures source files, commented, in
reading order, with an introduction and a clickable table of contents.

    python3 docs/build/makeCodePdf.py

Not part of the app. Needs pygments and pypdf (Python) and Playwright
(Node); see pdfdoc.py.
"""

import html
import os
import re
import subprocess
from datetime import date

from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import JavascriptLexer

from pdfdoc import build_pdf, page_shell

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "docs", "Figures-code.pdf")

# Reading order, with a one-line role for the table of contents.
FILES = [
    ("ui/figures/figureModel.js",     "The figure as plain data"),
    ("ui/figures/figures.js",         "Entry point; where all the state lives"),
    ("ui/figures/figuresNav.js",      "Subtabs, the left-hand controls"),
    ("ui/figures/figureLayers.js",    "Insert, draw, select and hide layers"),
    ("draw/drawTransform.js",         "Moving and turning: the math"),
    ("ui/figures/figurePoints.js",    "Discs: data, finding, drawing"),
    ("ui/figures/figurePointer.js",   "The mouse and keys in points mode"),
    ("ui/figures/figureCentroid.js",  "Move and turn a whole layer"),
    ("ui/figures/figureWelds.js",     "Welds"),
    ("ui/figures/figuresCommands.js", "Commands panel and caption menu"),
    ("ui/figures/figuresDisplay.js",  "The saved-figure category list"),
    ("ui/figures/figuresState.js",    "Navigation bookkeeping"),
]
# Include modules added since the original reading list.
known = {path for path, _ in FILES}
for name in sorted(os.listdir(os.path.join(ROOT, "ui", "figures"))):
    path = "ui/figures/" + name
    if name.endswith(".js") and path not in known:
        role = re.sub(r"([A-Z])", r" \1", name[:-3]).strip().capitalize()
        FILES.append((path, role))
APPENDIX = [
    ("ui/interactor.js", "Handle dragging, shared with the Draw tab (not re-commented)"),
]


def anchor_of(path):
    return "f-" + os.path.basename(path).replace(".", "-")


def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True).stdout.strip()


FORMATTER = HtmlFormatter(linenos="inline", style="default", cssclass="code", wrapcode=True)
EXTRA_CSS = FORMATTER.get_style_defs(".code") + """
/* Comments: dark green, upright, so the explanation reads as text. */
.code .c, .code .c1, .code .cm, .code .cs, .code .ch { color: #2e6b3a; font-style: normal; }
.code .linenos { color: #a3a9b4; padding-right: 1.2em; }
.code pre { background: none; border: 0; padding: 0; margin: 0;
            font-size: 8.2pt; line-height: 1.3; }
.code pre code { background: none; padding: 0; font-size: inherit;
                 line-height: inherit; border-radius: 0; }
.code span { line-height: inherit; }
"""


def code_section(path, role):
    src = open(os.path.join(ROOT, path), encoding="utf-8").read()
    lines = src.count("\n")
    a = anchor_of(path)
    name = os.path.basename(path)
    return (
        f"<div class='section' id='{a}'>"
        f"<div class='filehead'><h1>{html.escape(name)}</h1>"
        f"<span class='path'>{html.escape(path)} &middot; {lines} lines</span></div>"
        f"<p class='kicker'>{html.escape(role)}</p>"
        f"<p class='back'><a href='#contents'>&larr; Contents</a></p>"
        f"{highlight(src, JavascriptLexer(), FORMATTER)}"
        f"</div>"
    )


def files_table():
    rows = []
    for path, role in FILES + APPENDIX:
        n = open(os.path.join(ROOT, path), encoding="utf-8").read().count("\n")
        rows.append(f"<tr><td><a href='#{anchor_of(path)}'><code>{html.escape(path)}</code></a></td>"
                    f"<td>{html.escape(role)}</td><td style='text-align:right'>{n}</td></tr>")
    return ("<table class='files'><tr><th>File</th><th>What it does</th>"
            "<th style='text-align:right'>Lines</th></tr>" + "".join(rows) + "</table>")


INTRO = [
    ("map", "Where to start", "<p>Begin with figureModel for saved data and figures for live tab state. Follow selection through figureLayers and figurePoints. For a drag, compare figureWeldMove with figureSolver. For circular breakup, follow figureBreakApart into figureWedges. The remaining modules follow the core reading list alphabetically.</p>"),
    ("files", "File guide", None),
]


def make_html(toc):
    today = date.today().strftime("%d %B %Y").lstrip("0")
    commit = git("rev-parse", "--short", "HEAD")
    branch = git("rev-parse", "--abbrev-ref", "HEAD")
    parts = [
        "<div class='cover'><div class='kicker'>Sketchpad</div>"
        "<h1>The Figures code, commented</h1>"
        "<div class='sub'>Figures through Build 503</div>"
        f"<div class='meta'>Built {today} from {html.escape(branch)} at {html.escape(commit)}.<br>"
        "Core reading order and module reference.</div></div>",
        f"<div class='section' id='contents'><h1>Contents</h1>{toc}</div>",
    ]
    for a, title, body in INTRO:
        content = files_table() if body is None else body
        parts.append(f"<div class='section' id='{a}'><h1>{html.escape(title)}</h1>{content}</div>")
    for path, role in FILES:
        parts.append(code_section(path, role))
    for path, role in APPENDIX:
        parts.append(code_section(path, "Appendix. " + role))
    return page_shell("Sketchpad: the Figures code", "".join(parts), EXTRA_CSS)


def main():
    entries = [("group", "Before the code")]
    heading = {}
    for a, title, _ in INTRO:
        entries.append(("row", a, title, ""))
        heading[a] = title
    entries.append(("group", "The files, in reading order"))
    for path, role in FILES:
        entries.append(("row", anchor_of(path), os.path.basename(path), role))
        heading[anchor_of(path)] = os.path.basename(path)
    entries.append(("group", "Appendix"))
    for path, role in APPENDIX:
        entries.append(("row", anchor_of(path), os.path.basename(path), role))
        heading[anchor_of(path)] = os.path.basename(path)
    pages = build_pdf(make_html, entries, heading, OUT, "Sketchpad · The Figures code, commented")
    print("wrote", OUT, pages)


if __name__ == "__main__":
    main()
