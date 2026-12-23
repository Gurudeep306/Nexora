"""Chapter 8: every practice answer worked out again from the words of the question."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib_routing import INF, ROOT, Net, practice, walk

got = {}


def yes(**k):
    return [x for x, v in k.items() if v]


# Lesson 1
got["01-q01"] = yes(A=True, B=False, C=False, D=True)  # work on the packet in hand
got["01-q02"] = "B"  # static entries work without protocol, map or list
t = dict(P="Q", Q="R", R="Z", S="T", T="S", U="P")
got["01-q03"] = [k for k, x in zip("ABCD", "PUST") if walk(t, x, "Z", 50)[-1] == "Z"]
got["01-q04"] = walk(dict(A="B", B="C", C="A"), "A", "D", 8).count("B")
t = dict(A="B", B="C", C="B")
good = [k for k, (x, y) in dict(A=("A", "D"), B=("B", "A"), C=("C", "D")).items() if all(walk({**t, x: y}, s, "D", 50)[-1] == "D" for s in "ABC")]
assert len(good) == 1
got["01-q05"] = good[0]


for q, a in got.items():
    assert practice(q)["answer"] == a, f"{q}: the file says {practice(q)['answer']}, worked out {a}"
ids = {q["id"][-6:] for q in json.loads((ROOT / "content/gate-notes/cn/08-routing/practice.json").read_text())}
assert ids == set(got), f"no proof or no question: {sorted(ids ^ set(got))}"
print(f"{len(got)} practice answers agree")
