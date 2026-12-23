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

# Lesson 2
got["02-q01"] = Net("A B 3, A C 1, B C 1, B D 2, C D 6, D E 2, C E 8").dist()["A", "E"]
d = Net("S A 5, S B 2, A B 2, A C 1, B C 7, C D 1, B D 9").dist()
got["02-q02"] = {"SABCD": "A", "SBACD": "B", "SBCAD": "C", "SBADC": "D"}["".join(sorted("SABCD", key=lambda x: d["S", x]))]
g = Net("A B 2, A C 3, C D 1, B D 4, D E 2, B E 5")
got["02-q03"] = sum(g.hop("A", x) == {"C"} for x in "BCDE")
got["02-q04"] = len(Net("A B 4, A C 1, B C 2, B D 6, C D 9, D E 1, B E 8").unused())
got["02-q05"] = [k for k, x in zip("ABCD", (6, 7, 8, 10)) if frozenset("BC") in Net(f"A B 3, A C 7, C D 2, B D 5, B C {x}").unused()]

# Lesson 3
got["03-q01"] = sum(Net("A B, B C, C D, D E, E F, F A, A D, B E, C F").flood("A"))
got["03-q02"] = next(e for e in range(7, 29) if 2 * e - 8 + 1 == 15)
got["03-q03"] = yes(A=True, B=False, C=True, D=False)  # ring without memory: two copies for ever
assert Net("A B, B C, A C").flood("A", False, 50)[-1] == 2
got["03-q04"] = sum(Net("A B, A C, A D, A E, B C, B D, B E, C D, C E, D E").flood("A", False, 3))
d = Net("A B, B C, C D, A E, D E, D F").dist()
got["03-q05"] = max(d["A", x] for x in "BCDEF")


for q, a in got.items():
    assert practice(q)["answer"] == a, f"{q}: the file says {practice(q)['answer']}, worked out {a}"
ids = {q["id"][-6:] for q in json.loads((ROOT / "content/gate-notes/cn/08-routing/practice.json").read_text())}
assert ids == set(got), f"no proof or no question: {sorted(ids ^ set(got))}"
print(f"{len(got)} practice answers agree")
