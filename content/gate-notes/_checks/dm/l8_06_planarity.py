"""Checks for dm/08-graph-theory/06-planarity: faces, bounds, planar or not (graphlib), PYQ keys and practice."""
import itertools
import math
import pathlib
import sys
from fractions import Fraction as Fr

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402
import graphlib as L  # noqa: E402

PR = D.practice(8)
bank = lambda q: str(D.bank()[q]["answer"])  # noqa: E731
C = math.comb
pairs = lambda n: list(itertools.combinations(range(n), 2))  # noqa: E731
KB = lambda a, b: [(i, a + j) for i in range(a) for j in range(b)]  # noqa: E731
Q = lambda n: [(a, b) for a, b in pairs(2 ** n) if bin(a ^ b).count("1") == 1]  # noqa: E731
deg = lambda n, e: [sum(v in x for x in e) for v in range(n)]  # noqa: E731


def planar(n, e):
    r = L.Graph(range(n), list(e)).is_planar()[0]
    assert isinstance(r, bool), "more than 8 vertices need another argument"
    return r


def flat(n, e, at):
    return not L.Graph(range(n), list(e)).crossings_of(at)


def pieces(n, e):
    p = list(range(n))

    def top(v):
        while p[v] != v:
            v = p[v]
        return v
    for a, b in e:
        p[top(a)] = top(b)
    return len({top(v) for v in range(n)})


def girth(n, e):
    s = set(e) | {(b, a) for a, b in e}
    return next((k for k in range(3, n + 1) for t in itertools.permutations(range(n), k) if t[0] == min(t) and all((t[i - 1], t[i]) in s for i in range(k))), None)


# ── Which are planar ──
assert [planar(n, pairs(n)) for n in range(3, 7)] == [True, True, False, False]
assert all(planar(a + b, KB(a, b)) == (min(a, b) <= 2) for a in range(1, 5) for b in range(a, 5)) and flat(9, KB(2, 7), {0: (0, 4), 1: (20, 4), **{2 + i: (10, i) for i in range(7)}}) and not planar(7, KB(3, 4))
assert planar(8, Q(3)) and planar(5, pairs(5)[1:]) and planar(6, KB(3, 3)[1:]) and not planar(6, KB(3, 3))
octa = [p for p in pairs(6) if p not in [(0, 1), (2, 3), (4, 5)]]
assert planar(6, octa) and len(octa) == 12
n5 = 0
for m in range(1 << 10):
    e = [p for i, p in enumerate(pairs(5)) if m >> i & 1]
    n5 += not planar(5, e)
    if planar(5, e):
        g = girth(5, e)
        assert len(e) <= 9 and min(deg(5, e)) <= 5 and (g is None or len(e) <= Fr(g, g - 2) * 3)
assert n5 == 1  # only K5
assert all(planar(6, x) for k in (8,) for x in list(itertools.combinations(pairs(6), k))[::97])  # with 8 edges nothing goes wrong
ring = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (0, 5)]
assert planar(6, ring + [(0, 2), (2, 4), (0, 4), (1, 3)]) and not planar(6, ring + [(0, 3), (1, 4), (2, 5)])
v10 = list(itertools.combinations(range(5), 2))
PET = [(i, j) for i, j in pairs(10) if not set(v10[i]) & set(v10[j])]
assert girth(10, PET) == 5 and Fr(5, 3) * 8 < 15 and not planar(7, [p for p in pairs(7) if p[1] - p[0] not in (1, 6)])
outer = [(i, (i + 1) % 5) for i in range(5)]
star = [(i, (i + 2) % 5) for i in range(5)]
assert {frozenset(x) for x in outer + star} == {frozenset(x) for x in pairs(5)}
assert len(Q(4)) == 32 > 28 and len(Q(3)) == 12 == 2 * 8 - 4 and 55 > 2 * 27


def both8():
    """Eight vertices: graph and complement both planar (a ladder-like example)."""
    e = [(i, i + 1) for i in range(7)] + [(i, i + 2) for i in range(6)]
    for x in ([], [(0, 7)], [(0, 3)], [(4, 7)]):
        f = e + x
        if planar(8, f) and planar(8, [p for p in pairs(8) if p not in f]):
            return True
    import random
    r = random.Random(1)
    for _ in range(4000):
        f = r.sample(pairs(8), 14)
        if planar(8, f) and planar(8, [p for p in pairs(8) if p not in f]):
            return True
    return False


assert both8()

# ── Euler ──
face = lambda v, e, k=1: k + 1 - v + e  # noqa: E731
D.assert_key("cse-2005-cs-10", "ABCD"[[6, 8, 9, 13].index(face(13, 19))])
D.assert_key("cse-2012-cs-17", "ABCD"[[3, 4, 5, 6].index(face(10, 15) - 1)])
D.assert_key("cse-2021-1-cs-16", 8 + 5 - 2)
D.assert_key("cse-2015-1-cs-54", 3 * 10 - 6)
assert face(12, 17) == 7 and face(15, 20, 3) == 9 and face(60, 90) == 32
D.must_contain(bank("cse-1992-a-1-x"), "3n-6")
D.assert_key("cse-1992-a-2-viii", ["C"])
D.assert_key("cse-2007-cs-4", "B")
D.assert_key("cse-2011-cs-17", "B")
D.assert_key("cse-2005-cs-47", "A")
assert all(6 * v / 2 > 3 * v - 6 for v in range(3, 50)) and 5 * 12 / 2 == 30 == 3 * 12 - 6
D.assert_key("cse-2003-cs-40", "D")
assert all(face(v, math.ceil(3 * v / 2)) >= v / 2 + 2 for v in range(4, 60))
D.assert_key("cse-2014-3-cs-52", "A")
body = {}
for d, g in itertools.product(range(3, 9), repeat=2):
    x = Fr(1, d) + Fr(1, g) - Fr(1, 2)
    if x > 0:
        e = 1 / x
        body[d, g] = (int(2 * e / d), int(e), int(2 * e / g))
assert body == {(3, 3): (4, 6, 4), (3, 4): (8, 12, 6), (4, 3): (6, 12, 8), (3, 5): (20, 30, 12), (5, 3): (12, 30, 20)}
assert min(v for v in range(3, 40) if 5 * v <= 2 * (3 * v - 6)) == 12 and face(10, 24) == 16 == 2 * 24 // 3
for p, h in itertools.product(range(0, 30), range(0, 12)):
    e2 = 5 * p + 6 * h
    if e2 % 6 == 0 and e2 // 3 - e2 // 2 + p + h == 2:
        assert p == 12
assert 20 - 6 == 14 and 9 + 14 == 23 < 54 and [int(Fr(g, g - 2) * 8) for g in (3, 4, 5, 6)] == [24, 16, 13, 12]

# ── Practice ──
A = lambda i: PR[f"nx-dm-08-06-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), face(9, 15))
D.assert_mcq(A(2), "".join(l for l, g in zip("ABCD", [(8, KB(2, 6)), (8, Q(3)), (7, KB(3, 4)), (5, pairs(5)[1:])]) if not planar(*g)))
D.assert_nat(A(3), len(KB(2, 8)))
D.assert_mcq(A(4), "ABCD"[[24, 36, 28, 12].index(4 * 12 // 2)])
D.assert_nat(A(5), face(20, 25, 4))
D.assert_msq(A(6), ["A", "B", "D"])
D.assert_nat(A(7), body[4, 3][0])
wheel7 = [(i, (i + 1) % 5) for i in range(5)] + [(i, h) for i in range(5) for h in (5, 6)]
assert planar(7, wheel7) and len(wheel7) == 15
D.assert_mcq(A(8), "ABCD"[[1, 3, 5, 6].index(21 - 15)])
D.assert_nat(A(9), body[3, 5][1])
D.assert_mcq(A(10), "B")
assert face(7, 11) == 6
print("l8_06 OK: planar or not, faces, bounds, bodies, 11 PYQ keys and 10 practice answers")
