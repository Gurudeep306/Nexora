"""Checks for dm/05-algebraic-structures/02-groups: every group, table, inverse, order, PYQ key and practice answer."""
import itertools
import math
import pathlib
import sys
from fractions import Fraction as Fr

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402
import grouplib as G  # noqa: E402

PR = D.practice(5)
bank = lambda q: str(D.bank()[q]["answer"])  # noqa: E731
own = lambda g: [a for a in g.e if g.inverse(a) == a]  # noqa: E731
SMALL = [G.add(n) for n in range(1, 9)] + [G.units(n) for n in (5, 7, 8, 9, 12, 15)] + [G.S3, G.D4, G.KLEIN, G.product(G.add(2), G.add(4))]
assert all(g.group() for g in SMALL)

# ── Which set is a group ──
assert len(G.S3.e) == 6 and G.S3.kind() == 4 and len(G.D4.e) == 8 and G.D4.kind() == 4 and G.KLEIN.kind() == 5 and own(G.KLEIN) == G.KLEIN.e
for p in (3, 5, 7, 11, 13):
    assert G.times(range(1, p), p).kind() == 5
assert G.times(range(1, 6), 6).kind() == 0 and G.times([0, 1], 8).kind() == 3
D.must_contain(bank("cse-2000-b-4-a"), "0 has no inverse")
twos = [x for x in range(8) if x != 1 and G.times([1, x], 8).group()]
assert twos == [3, 5, 7]
D.must_contain(bank("cse-2000-b-4-b"), *["{1,%d}" % x for x in twos])
D.assert_key("cse-1996-a-4", "C")
D.assert_key("cse-2002-a-6", "B")
mat = lambda A, B: tuple(tuple(sum(A[i][k] * B[k][j] for k in range(len(A))) for j in range(len(A))) for i in range(len(A)))  # noqa: E731
A2, B2 = ((1, 1), (0, 1)), ((1, 0), (1, 1))
assert mat(A2, B2) != mat(B2, A2)
D.assert_key("cse-1995-a-42", "D")
two = [m for m in itertools.product(range(2), repeat=4) if (m[0] * m[3] - m[1] * m[2]) % 2]
gl2 = G.Op([((a, b), (c, d)) for a, b, c, d in two], lambda A, B: tuple(tuple(v % 2 for v in r) for r in mat(A, B)))
assert gl2.kind() == 4 and len(gl2.e) == 6
ut = G.Op([((a, f, e), (0, b, d), (0, 0, c)) for a in (1, 2) for b in (1, 2) for c in (1, 2) for d in range(3) for e in range(3) for f in range(3)], lambda A, B: tuple(tuple(v % 3 for v in r) for r in mat(A, B)))
assert ut.closed() and not ut.commutative() and all(ut.inverse(a) is not None for a in ut.e)
D.assert_key("cse-2005-cs-46", "A")
s6 = [1, 2, 3, 5, 7, 8, 9]
m10 = lambda a, b: a * b % 10  # noqa: E731
facts = [any(m10(a, b) not in s6 for a in s6 for b in s6)] + [not any(m10(x, b) == 1 for b in s6) for x in (2, 3, 8)]
assert m10(2, 3) == 6 and m10(3, 7) == 1
D.assert_key("cse-2006-cs-3", "ABCD"[facts.index(False)])
D.assert_key("cse-2009-cs-1", "A")
D.assert_key("cse-1996-a-29", "C")
w = G.Op(range(3), lambda a, b: (a + b) % 3)  # the powers of ω
assert w.kind() == 5
D.assert_key("cse-2010-cs-4", "A")
Qs = [Fr(a, b) for a in range(1, 7) for b in range(1, 7)]
half = lambda a, b: a * b / 2  # noqa: E731
assert all(half(a, 2) == a and half(a, 4 / a) == 2 and half(half(a, b), Fr(3)) == half(a, half(b, Fr(3))) for a in Qs for b in Qs)
X = [frozenset(c) for k in range(4) for c in itertools.combinations("xyz", k)]
delta = G.Op(X, lambda a, b: (a - b) | (b - a))
full = frozenset("xyz")
assert delta.kind() == 5 and delta.identity() == frozenset() and own(delta) == X and all(delta(a, full - a) == full for a in X)
D.assert_key("cse-2023-cs-41", ["A", "D"])

# ── Tables ──
for g in SMALL:
    for a in g.e:
        assert len({g(a, x) for x in g.e}) == len(g.e) == len({g(x, a) for x in g.e})
        for b in g.e:
            assert [x for x in g.e if g(a, x) == b] == [g(g.inverse(a), b)] and g.inverse(g(a, b)) == g(g.inverse(b), g.inverse(a))
t4 = [t for t in G.group_tables(4)]
assert len(t4) == 4 and [len(G.group_types(n)) for n in range(1, 6)] == [1, 1, 1, 2, 1]
fit = []
for rows in itertools.product(itertools.permutations("eabc"), repeat=2):
    g = G.table("e a b c", ["e a b c", "a b c e", " ".join(rows[0]), " ".join(rows[1])])
    if g.group() and g.identity() == "e":
        fit.append(" ".join(rows[1]))
assert fit == ["c e a b"]
D.assert_key("cse-2004-cs-72", "ABCD"[["c a e b", "c b a e", "c b e a", "c e a b"].index(fit[0])])
sq = [["e", "a", "b", "c", "d"], ["a", "e", "c", "d", "b"]]
full5 = 0
for r in itertools.product(itertools.permutations("eabcd"), repeat=2):
    rows = sq + [list(x) for x in r]
    if [x[0] for x in r] != ["b", "c"] or any(len({x[k] for x in rows}) < 4 for k in range(5)):
        continue
    last = [(set("eabcd") - {x[k] for x in rows}).pop() for k in range(5)]
    if last[0] == "d" and len(set(last)) == 5:
        full5 += 1
        assert not G.table("e a b c d", [" ".join(x) for x in rows + [last]]).associative()
assert full5, "the table with a · a = e can be completed"
U15 = G.units(15)
assert U15.e == [1, 2, 4, 7, 8, 11, 13, 14] and U15.inverse(7) == 13 and U15.inverse(4) == 4 and U15(7, 11) == 2
D.assert_key("cse-2005-cs-13", "ABCD"[[(3, 13), (2, 11), (4, 13), (8, 14)].index((U15.inverse(4), U15.inverse(7)))])
for g in (G.S3, G.D4):
    assert all(g(g.inverse(g(a, g.inverse(b))), g(a, c)) == g(b, c) for a in g.e for b in g.e for c in g.e)

for n in (2, 3):  # associative and every row and column a shuffle: always a group
    for t in itertools.product(range(n), repeat=n * n):
        g = G.Op(range(n), lambda a, b: t[a * n + b])
        if all(len({g(a, x) for x in g.e}) == n == len({g(x, a) for x in g.e}) for a in g.e) and g.associative():
            assert g.group()

# ── Orders and abelian ──
walk = [pow(7, k, 15) for k in range(1, U15.order(7) + 1)]
assert walk[-2:] == [13, 1] and own(G.units(8)) == [1, 3, 5, 7] and G.units(9).order(2) == 6
for g in SMALL + [G.add(9), G.product(G.add(3), G.add(3))]:
    n, o = len(g.e), own(g)
    assert all((g(a, a) == g.identity()) == (a in o) for a in g.e) and (n % 2 or len(o) > 1) and (n % 2 == 0 or len(o) == 1)
    sq2 = all(g(a, b, a, b) == g(a, a, b, b) for a in g.e for b in g.e)
    iv = all(g.inverse(g(a, b)) == g(g.inverse(a), g.inverse(b)) for a in g.e for b in g.e)
    assert sq2 == iv == g.commutative() and (len(o) < n or g.commutative())
D.must_contain(bank("cse-1992-b-14-a"), "pairing")
D.assert_key("cse-1994-a-10", "C")
D.assert_key("cse-2022-cs-17", ["A", "B", "C"])
D.assert_key("cse-2024-2-cs-53", len(own(G.product(G.add(2), G.add(3), G.add(4)))))
Z12 = G.add(12)
assert [Z12.order(a) for a in (3, 5, 6)] == [4, 12, 2]
for n in range(1, 21):
    g = G.add(n)
    assert all(g.order(a) == n // math.gcd(a, n) for a in range(n)) and len(own(g)) == 1 + (n % 2 == 0)
assert len(own(G.product(*[G.add(2)] * 4))) - 1 == 15
assert G.product(G.add(6), G.add(12)).order((2, 3)) == 12
Z10 = G.add(10)
assert [Z10.order(k) for k in (9, 4, 5)] == [10, 5, 2]

# ── Permutations (first the left one, then the right one) ──
def cyc(n, *cs):
    m = {i: i for i in range(1, n + 1)}
    for c in cs:
        for i, x in enumerate(c):
            m[x] = c[(i + 1) % len(c)]
    return tuple(m[i] for i in range(1, n + 1))


then = lambda f, g: tuple(g[x - 1] for x in f)  # noqa: E731


def order(f):
    k, x = 1, f
    while x != tuple(range(1, len(f) + 1)):
        x, k = then(x, f), k + 1
    return k


f5 = cyc(5, (1, 3, 4), (2, 5))
assert then(f5, cyc(5, (1, 4, 3), (2, 5))) == (1, 2, 3, 4, 5) and then(f5, f5) == cyc(5, (1, 4, 3)) and order(f5) == 6
assert then(cyc(3, (1, 2)), cyc(3, (2, 3))) == cyc(3, (1, 3, 2)) and then(cyc(3, (2, 3)), cyc(3, (1, 2))) == cyc(3, (1, 2, 3))
Sn = lambda n: itertools.permutations(range(1, n + 1))  # noqa: E731
assert sum(order(f) <= 2 for f in Sn(4)) == 10 and max(order(f) for f in Sn(7)) == 12 and {order(f) for f in Sn(5)} == {1, 2, 3, 4, 5, 6}

# ── Practice ──
A = lambda i: PR[f"nx-dm-05-02-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), G.units(11).inverse(7))
assert G.times([1, 3, 7, 9], 10).group()
D.assert_mcq(A(2), "B")
D.assert_nat(A(3), sum(G.add(20).order(a) == 5 for a in range(20)))
g = G.S3
prods = [lambda a, b, c: g(c, b, a), lambda a, b, c: g(b, a, c), lambda a, b, c: g(b, c, a), lambda a, b, c: g(a, c, b)]
tr = [t for t in itertools.product(g.e, repeat=3) if g(*t) == g.identity()]
D.assert_mcq(A(4), "".join(l for l, f in zip("ABCD", prods) if all(f(*t) == g.identity() for t in tr)))
g5 = G.product(G.add(2), G.add(4), G.add(6))
D.assert_nat(A(5), sum(g5.order(a) == 2 for a in g5.e))
law = [all(b == c for a in g.e for b in g.e for c in g.e if g(a, b) == g(a, c)), all(g.inverse(g(a, b)) == g(g.inverse(a), g.inverse(b)) for a in g.e for b in g.e),
       all(g.inverse(g.inverse(a)) == a for a in g.e), all(a == g.identity() for a in g.e if g(a, a) == a)]
D.assert_msq(A(6), [l for l, ok in zip("ABCD", law) if ok])
D.assert_nat(A(7), next(x for x in range(-50, 50) if 4 + x + 4 * x == 19))
D.assert_nat(A(8), G.add(12).order(8))
z4 = {"e": 0, "b": 1, "a": 2, "c": 3}
back = {v: k for k, v in z4.items()}
assert back[(z4["a"] * 2) % 4] == "e" and back[(z4["b"] * 2) % 4] == "a" and back[(z4["c"] * 2) % 4] == "a"
D.assert_mcq(A(9), "ABCD"["eabc".index(back[(z4["c"] + z4["b"]) % 4])])
e8 = G.product(*[G.add(2)] * 3)
D.assert_msq(A(10), [l for l, ok in zip("ABCD", [e8.commutative(), len(e8.e) % 2 == 0, any(e8.order(a) == 4 for a in e8.e), any(e8(a, b) == e8.identity() for a, b in itertools.combinations(e8.e, 2))]) if ok])
print("l5_02 OK: groups, tables, orders, 17 PYQ keys and 10 practice answers")
