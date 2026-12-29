"""Every chapter with "flow": true leads to its ideas before it uses them (docs/gate/cn/TEACHING.md §1 and §2).

Before the first category: two sections, a figure and a list. In every category: at least 35 words before the first figure, rule or
example, and "Spot it" only after them.
"""
import glob
import json
import os
import re

from dbmslib import ROOT

FIGURE = re.compile(r"^:{3,}(?:machine|viz|lab)\{", re.M)
START = re.compile(r"^:{3,}(?:machine|viz|lab|note|example|mock)\{", re.M)
LEAD, SECTIONS = 35, 2


def words(text):
    text = re.sub(r"^:{3,}.*$", "", text, flags=re.M)
    text = re.sub(r"\]\([^)\s]*\)", "]", re.sub(r"\$\$?[^$]*\$\$?", " x ", text))
    return len(re.findall(r"[A-Za-z][A-Za-z’'-]*", text))


def problems(text):
    body = text.split("\n---\n", 1)[1]
    head, *sections = re.split(r"^## ", body, flags=re.M)
    first = next((i for i, s in enumerate(sections) if "**Spot it:**" in s), None)
    if first is None:
        return []
    out = []
    way = "\n".join(sections[:first])
    if first < SECTIONS:
        out.append(f"{first} sections before the first category, at least {SECTIONS} lead to the idea")
    if not FIGURE.search(way):
        out.append("no figure before the first category")
    if not re.search(r"^(?:- |\d+\. )", way, re.M):
        out.append("no list before the first category")
    for s in sections[first:]:
        name = s.split("\n", 1)[0]
        spot, start = s.find("**Spot it:**"), START.search(s)
        if spot < 0 or not start:
            continue
        lead = words(s[len(name):start.start()])
        if lead < LEAD:
            out.append(f"“{name}”: {lead} words before its first figure, at least {LEAD} say which problem it solves")
        if spot < start.start():
            out.append(f"“{name}”: Spot it stands before the idea")
    return out


found, lessons = [], 0
for meta in sorted(glob.glob(os.path.join(ROOT, "content/gate-notes/dbms/*/_meta.json"))):
    if not json.load(open(meta, encoding="utf-8")).get("flow"):
        continue
    for f in sorted(glob.glob(os.path.join(os.path.dirname(meta), "[0-9]*.md"))):
        lessons += 1
        found += [f"{os.path.basename(f)}: {p}" for p in problems(open(f, encoding="utf-8").read())]
assert not found, "\n".join(found)
print(f"{lessons} lessons lead from the problem to the idea")
