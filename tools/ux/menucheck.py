"""Do the menus the app builds match the written ones (ux/spec/menus-after.txt)?

    python tools/ux/crawl.py kurve.html > /tmp/crawl.json
    python tools/ux/menucheck.py /tmp/crawl.json [--write]

The file holds both sets: "= A graph or a worksheet in front" and "= A scan in front". Every item written must be in
the app's at the same path, and the other way round, except:
  - lists the file writes as "(…)" (undo steps, graphs, fonts, styles, templates, kinds of plot), filled in by the app;
  - labels that name what they act on (SAY: "Undo …", "Filter column C…"), written with the thing in brackets;
  - lines marked "## ↓": shown only when they can apply.
Exits 1 when anything else differs. --write writes the file afresh from the app, keeping the notes after " ## ":
read the difference before committing it.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FILE = ROOT / "ux" / "spec" / "menus-after.txt"
crawl = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
SETS = [("doc", "A graph or a worksheet in front"), ("scan", "A scan in front")]
# Lists the app fills in: by path below the menu's name.
LISTS = [("Window", "Windows in use"), ("Window", "Graphs", "Graphs"), ("Figure", "Text", "Font"), ("Figure", "Styles"), ("Plot", "Templates"), ("Analyze", "Fit tools", "Fit settings"),
         ("Plot", "Plot selected", "Into template"), ("Plot", "Plot selected", "Add to graph"), ("Figure", "Layout"), ("Data", "Sheets", "Move to workbook"), ("Window", "Layout", "Show folder"), ("Image", "Stacks", "Move to workbook")]
SAY = [(re.compile(r"^(Undo|Redo)\b(?! list).*"), r"\1 (what it takes back)"), (re.compile(r"\bcolumns? [A-Z]{1,2}(?=…|$|\b)"), "column (its letter)"),
       (re.compile(r"^(Rows?) \d.*"), "Rows (selected)"), (re.compile(r"^Columns? [A-Z].*"), "Columns (selected)"), (re.compile(r"^With (?!all).*"), "With (the active column)"),
       (re.compile(r" \(\d+\)$"), "")]


def say(label):
    for r, w in SAY:
        label = r.sub(w, label)
    return label


def app_tree(tag):
    """[(path, shortcut)] in the menus' order, a list the app fills in as one line."""
    out, seen = [], set()
    for k, items in crawl["menus"].items():
        if not k.startswith("menubar:" + tag + ":"):
            continue
        top = k.split(":", 2)[2]
        out.append(((top,), None))
        for it in items:
            if it.get("error"):
                sys.exit(f"{k}: {it['error']}")
            if "label" not in it or it["label"].startswith("["):
                continue
            path = (top,) + tuple(say(x) for x in it["path"])
            hit = next((q for q in LISTS if path[:len(q)] == q and len(path) > len(q)), None)
            if hit:
                path = hit + ("(…)",)
            if path in seen or (tag == "doc" and top == "Window" and it.get("winrow")):
                continue
            seen.add(path)
            out.append((path, it.get("kbd")))
    return out


def written():
    tag, stack, out = None, [], {t: [] for t, _ in SETS}
    for line in FILE.read_text(encoding="utf-8").split("\n"):
        if line.startswith("= "):
            tag = next((t for t, n in SETS if n == line[2:].strip()), None)
            continue
        if not tag or not line.strip() or line.lstrip().startswith("#"):
            continue
        depth = (len(line) - len(line.lstrip(" "))) // 2
        body, _, note = line.strip().partition("  ## ")
        body = re.sub(r"  \[[^\]]+\]$", "", body).strip()
        stack = stack[:depth] + [body]
        out[tag].append((tuple(stack), note))
    return out


have, bad = {t: app_tree(t) for t, _ in SETS}, 0
if "--write" in sys.argv:
    notes = {(t, p): n for t, l in written().items() for p, n in l if n}
    head = FILE.read_text(encoding="utf-8").split("\n= ")[0].rstrip()
    lines = [head] if head.lstrip().startswith("#") else []
    for t, name in SETS:
        lines += ["", "= " + name]
        kept = [(p, None) for (tt, p), n in notes.items() if tt == t and n.startswith("↓") and p not in {q for q, _ in have[t]}]
        rows = list(have[t])
        for p, k in kept:                                    # shown only at times: after the last line of its own list
            at = max((i for i, (q, _) in enumerate(rows) if q[:-1] == p[:-1] or q == p[:-1]), default=None)
            if at is not None:
                while at + 1 < len(rows) and rows[at + 1][0][:len(p) - 1] == p[:-1]:
                    at += 1
                rows.insert(at + 1, (p, k))
        for p, k in rows:
            if len(p) == 1:
                lines.append("")
            n = notes.get((t, p))
            lines.append("  " * (len(p) - 1) + p[-1] + (f"  [{k}]" if k else "") + (f"  ## {n}" if n else ""))
    FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("written", FILE)
want = written()
for t, name in SETS:
    a, w = {p for p, _ in have[t]}, {p: n for p, n in want[t]}
    miss = [p for p, n in want[t] if p not in a and not n.startswith("↓")]
    extra = [p for p, _ in have[t] if p not in w]
    print(f"{name}: {len(w)} written, {len(a)} in the app, {len(miss)} not in the app, {len(extra)} not written")
    for p in miss:
        print("  -", " › ".join(p))
    for p in extra:
        print("  +", " › ".join(p))
    bad += len(miss) + len(extra)
sys.exit(1 if bad else 0)
