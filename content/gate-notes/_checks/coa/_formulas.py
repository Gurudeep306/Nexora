"""Every formula of a chapter is derived in a figure and has a worked example (docs/gate/cn/BENCHMARK.md §1).

    from _formulas import ledger
    ledger("04", "04-instructions")   # docs/gate/coa/formulas/04.json against the lessons of the chapter
"""
import glob
import json
import os
import re

from coalib import ROOT

FIELDS = {"id", "name", "tex", "when", "wrong", "lesson", "derive", "example"}


def ledger(chapter, folder):
    lessons = {re.sub(r"^\d\d-", "", os.path.basename(f))[:-3]: open(f, encoding="utf-8").read() for f in glob.glob(os.path.join(ROOT, "content/gate-notes/coa", folder, "*.md"))}
    entries = json.load(open(os.path.join(ROOT, "docs/gate/coa/formulas", f"{chapter}.json"), encoding="utf-8"))
    assert len({e["id"] for e in entries}) == len(entries), "an id is used twice"
    for e in entries:
        assert set(e) == FIELDS and all(e.values()), f"{e.get('id')}: needs exactly {sorted(FIELDS)}, all filled"
        text = lessons[e["lesson"]]
        assert re.search(r"^:{3,}machine\{[^}\n]*#" + e["derive"] + r"[ }]", text, re.M), f"{e['id']}: {e['lesson']} has no figure #{e['derive']}"
        assert re.search(r"^:{3,}example\{[^}\n]*#" + e["example"] + r"[ }]", text, re.M), f"{e['id']}: {e['lesson']} has no worked example #{e['example']}"
    for slug, text in lessons.items():
        # A formula stands in the line of the rule or in the display that follows it.
        rules = [r for r in re.findall(r"^\*\*Rule:\*\*((?:(?!\n\*\*|\n:::|\n## ).|\n)*)", text, re.M) if "$$" in r]
        have = sum(e["lesson"] == slug for e in entries)
        assert have >= len(rules), f"{slug}: {len(rules)} rules with a formula, {have} in the ledger"
    print(f"{len(entries)} formulas, each with its derivation and a worked example")
