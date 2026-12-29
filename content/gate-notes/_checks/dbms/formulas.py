"""Every formula of the course is derived in a figure and has a worked example (docs/gate/dbms/BENCHMARK.md §1).

docs/gate/dbms/formulas/NN.json lists the formulas of chapter NN. Fails when an entry names a figure or an example that its
lesson does not have, and when a lesson states more formulas in its Rules than the ledger has entries for it.
"""
import collections
import glob
import json
import os
import re

from dbmslib import ROOT

NOTES = os.path.join(ROOT, "content/gate-notes/dbms")
lessons = {re.sub(r"^\d\d-", "", os.path.basename(f))[:-3]: open(f, encoding="utf-8").read() for f in glob.glob(os.path.join(NOTES, "*", "*.md"))}
FIELDS = {"id", "name", "tex", "when", "wrong", "lesson", "derive", "example"}


def blocks(text, kind):
    return set(re.findall(r"^:{3,}" + kind + r"\{[^}\n]*#([a-z0-9-]+)", text, re.M))


problems, seen, per = [], set(), collections.Counter()
for path in sorted(glob.glob(os.path.join(ROOT, "docs/gate/dbms/formulas", "*.json"))):
    chapter = os.path.basename(path)[:-5]
    for f in json.load(open(path, encoding="utf-8")):
        at = f"{chapter} {f.get('id')}"
        if set(f) != FIELDS or not all(isinstance(v, str) and v for v in f.values()):
            problems.append(f"{at}: needs exactly {sorted(FIELDS)}, all filled")
            continue
        if f["id"] in seen:
            problems.append(f"{at}: this id is used twice")
        seen.add(f["id"])
        per[f["lesson"]] += 1
        text = lessons.get(f["lesson"])
        if text is None:
            problems.append(f"{at}: there is no lesson {f['lesson']}")
            continue
        if f["derive"] not in blocks(text, "machine"):
            problems.append(f"{at}: {f['lesson']} has no figure #{f['derive']} that derives it")
        if f["example"] not in blocks(text, "example"):
            problems.append(f"{at}: {f['lesson']} has no worked example #{f['example']}")
revision = {re.sub(r"^\d\d-", "", os.path.basename(f))[:-3] for f in glob.glob(os.path.join(NOTES, "17-revision", "*.md"))}  # they repeat rules of other chapters
for slug, text in lessons.items():
    if slug in revision:
        continue
    rules = [r for r in re.findall(r"^\*\*Rule:\*\*(.*)$", text, re.M) if re.search(r"\$[^$]*(=|\\le|\\ge|\\approx)[^$]*\$", r)]
    if len(rules) > per[slug]:
        problems.append(f"{slug}: {len(rules)} rules with a formula, {per[slug]} in the ledger")
assert not problems, "\n".join(problems)
print(f"{len(seen)} formulas, each with its derivation and a worked example")
