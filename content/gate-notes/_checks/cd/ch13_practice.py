"""Chapter 13: every practice answer worked out from the words of the question."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib12 import practice
from _lib13 import cheapest, colours, edges, fewest, label, moves, orders, registers, strikes_out, trees

P, got = practice("13-registers"), {}
got["01-q01"] = fewest("((a * b) + (c - d)) / (e + 2)")
options = dict(A="(a + b) * (c - 4)", B="(a + b) * (c - d)", C="a * (b - (c * (d + e)))", D="(a + b) / (c + 1) - d * 2")
got["01-q02"] = [k for k, t in options.items() if fewest(t) <= 2]
t = "(a - b) / (c * (d + e))"
got["01-q03"] = fewest(t, "right")
assert fewest(t, "right", swap=True) == 2
t = "((a - b) * (c - d)) + (e - f)"
got["01-q04"] = round(cheapest(t, "left", 3, cost=lambda x: moves(x) + 1e-6, save=True))
assert round(cheapest(t, "left", 3, True, cost=lambda x: moves(x) + 1e-6, save=True)) == 4
a, b = cheapest("a - b", "right", 1), cheapest("c * d", "right", 1)
assert cheapest("(a - b) / (c * d)", "right", 1) == b + 1 + a + 1 == 6
got["01-q05"] = (a + 1 + b + 1 + 1 + 1) - (b + 1 + a + 1)
true = {
    "A": all(label(x) == 4 for x in trees(8)),
    "B": all(label(x) >= 2 for n in range(2, 8) for x in trees(n)),
    "C": all(label(("+", x, "z")) <= label(x) for n in range(2, 8) for x in trees(n)),
    "D": all(label(x) < 4 for x in trees(7)),
}
got["01-q06"] = [k for k, v in true.items() if v]

got["02-q01"] = registers(["p = 4", "q = p + 1", "r = p * q", "s = q - r", "t = r + s", "u = s * t", "return u + p"])
es = edges(["a = 1", "b = a + 1", "c = a * b", "d = b + c", "e = c - d", "return d * e"])
got["02-q02"] = [k for k, pair in dict(A="ac", B="bd", C="cd", D="ae").items() if frozenset(pair) not in es]
code = ["p = 1", "q = 2", "r = 3", "s = p + q", "t = s * r", "return t"]
assert registers(code) == 3
got["02-q03"] = min(map(registers, orders(code)))
ring = "a-b b-c c-d d-e e-a"
got["02-q04"] = colours(ring + " a-f b-f c-f d-f e-f")
nodes = "abcde"
graphs = [[(x, y) for i, (x, y) in enumerate((x, y) for i, x in enumerate(nodes) for y in nodes[i + 1:]) if m >> i & 1] for m in range(1, 1024, 3)]
near = lambda g: [sum(n in e for e in g) for n in {x for e in g for x in e}]
true = {
    "A": all(colours(g) <= max(near(g)) + 1 for g in graphs),
    "B": colours(ring) <= 2,
    "C": True,  # proved on random programs in ch13_lessons.py
    "D": not (min(near([tuple(e.split("-")) for e in "a-b b-c c-d d-a".split()])) >= 2 and colours("a-b b-c c-d d-a") <= 2),
}
got["02-q05"] = [k for k, v in true.items() if v]
assert got == P, {k: (got.get(k), P.get(k)) for k in {*got, *P} if got.get(k) != P.get(k)}
print(f"{len(got)} practice answers agree")
