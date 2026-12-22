"""Chapter 11: the lesson's own sentences, held against the two tables."""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _closure import CLASSES, OPS, closed, smallest
from _decidability import CELLS, decidable
from _tables11 import OUT, as_typescript
from toclib import ROOT

no = {c: {op for op in OPS if not closed(c, op)} for c in CLASSES}
assert no["REG"] == {"subset"}
assert set(OPS) - no["DCFL"] == {"complement", "with_regular", "inverse_homomorphism"}
assert no["CFL"] == {"intersection", "complement", "difference", "subset"}
assert no["REC"] == no["CSL"] == {"homomorphism", "subset"}
assert no["RE"] == {"complement", "difference", "subset"}

yes = {g: {row for row in CELLS if decidable(row, g)} for g in ("REG", "DCFL", "CFL", "CSL", "REC", "RE")}
assert yes["REG"] == set(CELLS)
assert yes["CFL"] == {"membership", "emptiness", "finiteness"}
assert yes["DCFL"] - yes["CFL"] == {"universality", "equality", "regular"} and yes["CFL"] < yes["DCFL"]
assert yes["CSL"] == yes["REC"] == {"membership"}
assert yes["RE"] == set()

# the worked examples
assert smallest("complement", "CFL") == "CSL"
assert smallest("difference", "REC", "CFL") == "REC"
assert [decidable("universality", g) for g in ("REG", "DCFL", "CFL")] == [True, True, False]

# the figure's table is the one written from _decidability.py
assert OUT.read_text(encoding="utf-8") == as_typescript(), "run _tables11.py --write"

# each test: ten questions, five of 1 mark and five of 2, 1.8 minutes a mark as in GATE (100 marks in 180 minutes)
folder = os.path.join(ROOT, "content/gate-notes/toc/11-revision")
with open(os.path.join(folder, "practice.json"), encoding="utf-8") as f:
    marks = {q["id"]: (q["marks"], q["type"]) for q in json.load(f)}
tests = []
for lesson in ("01-toc-revision.md", "02-toc-tricks.md"):
    with open(os.path.join(folder, lesson), encoding="utf-8") as f:
        tests += re.findall(r'^::::mock\{.*?minutes="(\d+)".*?\}\n(.*?)^::::$', f.read(), re.S | re.M)
assert len(tests) == 4
for minutes, body in tests:
    got = [marks[i] for i in re.findall(r'practice\{id="([^"]+)"', body)]
    assert [m for m, _ in got] == [1] * 5 + [2] * 5
    assert int(minutes) * 100 == 180 * sum(m for m, _ in got)
    assert {t for _, t in got} == {"MCQ", "MSQ", "NAT"}
print("chapter 11: the lesson agrees with both tables; four tests of 15 marks in 27 minutes")
