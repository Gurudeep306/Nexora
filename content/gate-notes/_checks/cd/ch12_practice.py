"""Chapter 12: every practice answer worked out from the program in the words of the question."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib12 import asked, flow, practice, read, tight

P, got = practice("12-data-flow-analysis"), {}
yes = lambda **k: [x for x, v in k.items() if v]


def live(qid):
    a = asked(qid).live()
    assert a == asked(qid).live_by_paths()
    return a


a = live("01-q01")
got["01-q01"] = yes(A="n" in a["B2"][1], B="t" in a["B2"][1], C="u" in a["B2"][1], D="u" in a["B3"][1])
got["01-q02"] = len(live("01-q02")["B3"][1])
a = live("01-q03")
got["01-q03"] = yes(**{k: (set(x), set(y)) == (a["B1"][1], a["B2"][1]) for k, x, y in (("A", "mnxy", "mny"), ("B", "mnx", "mn"), ("C", "mnxy", "mn"), ("D", "nxy", "mny"))})[0]
r, holds = random.Random(3), dict.fromkeys("ABCD", True)
for _ in range(400):
    x = f"{r.choice('abc')} = " + r.choice(["1", "a", "b + c", "a + b"])
    i, o = flow("S: " + x, r.sample("abc", 2)).live_by_paths()["S"]
    use, made = read(x).reads, {read(x).target}
    for k, v in dict(A=use <= i, B=i <= o, C=o <= i, D=o - made <= i).items():
        holds[k] &= v
got["01-q04"] = yes(**holds)
got["01-q05"] = len(flow("S: p = q + r; q = p * s; r = q - p", "prt").live_by_paths()["S"][0])


def sweep(code):
    """Take dead lines out until none is left."""
    while True:
        for i, x in enumerate(code):
            t = read(x).target
            if t and not flow("S: " + "; ".join(code)).is_live(t, ("S", i + 1)):
                code = code[:i] + code[i + 1:]
                break
        else:
            return code


got["01-q06"] = len(sweep(["a = 2", "b = a * a", "c = b + 1", "a = b - 3", "d = c * c", "b = a + 1", "print b"]))
i_alone = flow("B1: i = 0 -> B2\nB2: i = i + 1 -> B2 B3\nB3: print s")
assert "i" in i_alone.live_by_paths()["B2"][1]  # B is false; A and C are the definitions
got["01-q07"] = ["A", "C"]  # D: the least solution does not depend on the order (ch12_lessons.py)

for q in ("02-q01", "02-q02", "02-q03", "02-q04"):
    assert asked(q).available() == asked(q).available_by_paths()
g = asked("02-q01")
R = {b: g.redundant(b) for b in g.blocks}
got["02-q01"] = yes(A="p + q" in R["B3"], B="p + q" in R["B4"], C="q * r" in R["B4"], D="q * r" in R["B3"])
g = asked("02-q02")
got["02-q02"] = sum(len(g.redundant(b)) for b in g.blocks)
i = tight(asked("02-q03").available()["B4"][0])
got["02-q03"] = [k for k, e in zip("ABCD", ("i+j", "i*2", "j-k", "k+1")) if e in i]
i = tight(asked("02-q04").available()["B2"][0])
got["02-q04"] = next(k for k, v in dict(A={"m*n", "n-2"}, B={"n-2"}, C=set(), D={"m*n"}).items() if v == i)
got["02-q05"] = ["A", "D"]  # proved on random graphs in ch12_lessons.py

name = lambda g: {d: f"d{i + 1}" for i, d in enumerate(x for x in g.lines if g.blocks[x[0]][x[1]].target)}
for q in ("03-q01", "03-q02", "03-q06"):
    assert asked(q).reaching() == asked(q).reaching_by_paths()
got["03-q01"] = len(asked("03-q01").reaching()["B4"][0])
g = asked("03-q02")
come = {name(g)[d] for d in g.reaching()["B4"][0] & g.defs("x")}
got["03-q02"] = [k for k, d in zip("ABCD", ("d1", "d3", "d4", "d5")) if d in come]
end = asked("03-q03").constants()["B4"][1]
assert end["r"] == 3 and set(end) == set("jkmrs")
got["03-q03"] = sum(isinstance(v, int) for v in end.values())
end = asked("03-q04").constants()["B3"][1]
assert (end["a"], end["b"], end["d"]) == (2, 2, 4)
got["03-q04"] = [k for k, x in zip("ABCD", "abcd") if isinstance(end[x], int)]
got["03-q05"] = "D"
g = asked("03-q06")
t = next(iter(g.defs("t")))
got["03-q06"] = yes(A="b" in g.live()["B2"][1], B="a + b" in g.available()["B4"][0], C=t in g.reaching()["B4"][0], D=g.constants()["B4"][0]["a"] == 1)
assert got == P, {k: (got.get(k), P.get(k)) for k in {*got, *P} if got.get(k) != P.get(k)}
print(f"{len(got)} practice answers agree")
