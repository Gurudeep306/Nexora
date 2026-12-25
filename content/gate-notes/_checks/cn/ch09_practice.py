"""Chapter 9: every practice answer worked out again from the words of the question."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib_routing import INF, ROOT, Net, broken, practice, walk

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

# Lesson 4
link, t, u = dict(X=1, Y=3, Z=6), dict(X=8, Y=5, Z=1), dict(X=9, Y=6, Z=5)
(ct, nt), (cu, nu) = (min((link[n] + v[n], n) for n in link) for v in (t, u))
got["04-q01"] = yes(A=ct == 7, B=nt == "X", C=cu == 9, D=nu == "Z")
got["04-q02"] = min(9 + 0, 2 + 4)
g = Net("A B 1, B C 2, C D 1, D E 2, E F 1, A F 20")
v, k = g.first(), 0
while (w := g.round(v)) != v:
    v, k = w, k + 1
got["04-q03"] = k
g = Net("A B 1, A D 8, B C 1, B D 5, C D 1")
got["04-q04"] = g.round(g.first())["A"]["D"]
o = broken(Net("V W 6, W X 1, X Y 1, Y Z 1"), "V", "W", "V", 8, 1)
got["04-q05"] = next(k for k, v in enumerate(o) if v["Z"][0] == o[-1]["Z"][0])

# Lesson 5
v = broken(Net("A B, B C"), "B", "C", "C", 9)[-1]
got["05-q01"] = min(v["A"][0], v["B"][0])
got["05-q02"] = "B"  # RFC 2453: the longest path is 15 hops
got["05-q03"] = (1 / 20) / (1 / 20 + 1 / 60)
p, q = 2, INF
for who in "QP":  # 7 s, 12 s
    p, q = (1 + q, q) if who == "Q" else (p, 1 + p)
got["05-q04"] = {(INF, INF): "A", (2, INF): "B", (4, 3): "C", (2, 3): "D"}[p, q]
by = dict(T="X", U="Y", V="Y")
to = lambda n: {d for d in by if by[d] != n}
got["05-q05"] = yes(A="T" in to("Y"), B={"U", "V"} <= to("X"), C="U" in to("Y"), D="U" not in to("Y"))
bad = [k for k, n in dict(A="A B, B C, C D", B="C A, C B, C D", C="A B, B C, A C, C D", D="A C, C D").items()
       if any(c < INF for x, (c, _) in broken(Net(n), "C", "D", "D", 9, rule="split")[-1].items() if x != "D")]
assert len(bad) == 1
got["05-q06"] = bad[0]

# Lesson 6
got["06-q01"] = Net("P Q 4, P R 1, Q R 2, Q S 5, R S 8").dist()["P", "S"]
flood = lambda n, e: 2 * e - n + 1
g = Net("A B, B C, C D, D E, E F, F A, A C, B D")
assert all(sum(g.flood(x)) == flood(6, 8) for x in g.nodes)
got["06-q02"] = 2 * flood(50, 119)
got["06-q03"] = yes(A=True, B=True, C=False, D=False)  # RFC 2328: own links, sequence number
got["06-q04"] = yes(A=True, B=False, C=False, D=True)
got["06-q05"] = 6 * flood(6, 8) - 4 * 2 * 8

# Lesson 7: RFC 2453, 2328, 4271
got["07-q01"] = yes(A=False, B=True, C=True, D=False)
got["07-q02"] = 10 + 180
may = {a for a in (2, 3, 5, 6) if a not in (4, 2, 6, 1)}
got["07-q03"] = {frozenset({3}): "A", frozenset({2, 6}): "B", frozenset({3, 5}): "C", frozenset({2, 3, 5, 6}): "D"}[frozenset(may)]
got["07-q04"] = yes(A=True, B=False, C=True, D=False)
got["07-q05"] = min(64 // a + a - 1 for a in range(1, 65) if 64 % a == 0)


for q, a in got.items():
    want = practice(q)["answer"]
    assert (abs(want - a) < 1e-9 if isinstance(a, float) else want == a), f"{q}: the file says {practice(q)['answer']}, worked out {a}"
ids = {q["id"][-6:] for q in json.loads((ROOT / "content/gate-notes/cn/09-routing/practice.json").read_text())}
assert ids == set(got), f"no proof or no question: {sorted(ids ^ set(got))}"
print(f"{len(got)} practice answers agree")
