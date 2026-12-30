"""Checks for dm/08-graph-theory/03-connectivity: pieces, bounds, cuts, diameters, PYQ keys and practice."""
import itertools
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402

PR = D.practice(8)
bank = lambda q: str(D.bank()[q]["answer"])  # noqa: E731
C = math.comb
pairs = lambda n: list(itertools.combinations(range(n), 2))  # noqa: E731


def near(n, e):
    a = {v: set() for v in range(n)}
    for u, v in e:
        a[u].add(v)
        a[v].add(u)
    return a


def pieces(vs, a):
    left, k = set(vs), 0
    while left:
        k, todo = k + 1, [left.pop()]
        while todo:
            new = a[todo.pop()] & left
            left -= new
            todo += new
    return k


def comps(n, e, gone=()):
    return pieces([v for v in range(n) if v not in gone], near(n, e))


def dist(n, e):
    a, out = near(n, e), []
    for s in range(n):
        d, wave = {s: 0}, [s]
        while wave:
            wave2 = []
            for v in wave:
                for u in a[v]:
                    if u not in d:
                        d[u] = d[v] + 1
                        wave2.append(u)
            wave = wave2
        out.append(d)
    return out


diam = lambda n, e: max(max(d.values()) if len(d) == n else math.inf for d in dist(n, e))  # noqa: E731


def cutv(n, e):
    k = comps(n, e)
    return [v for v in range(n) if comps(n, e, (v,)) > k]


def bridges(n, e):
    k = comps(n, e)
    return [x for x in e if comps(n, [y for y in e if y != x]) > k]


def lam(n, e):
    return min(sum((a in s) != (b in s) for a, b in e) for k in range(1, n // 2 + 1) for s in map(set, itertools.combinations(range(n), k)))


def kap(n, e):
    return next((k for k in range(n - 1) for s in itertools.combinations(range(n), k) if comps(n, e, s) > 1), n - 1)


deg = lambda n, e: [len(x) for x in near(n, e).values()]  # noqa: E731
rule = lambda vs, ok: [(i, j) for i, j in pairs(len(vs)) if ok(vs[i], vs[j])]  # noqa: E731
subsets = lambda n: [frozenset(c) for k in range(n + 1) for c in itertools.combinations(range(n), k)]  # noqa: E731
path = lambda n: [(i, i + 1) for i in range(n - 1)]  # noqa: E731
ring = lambda n, *s: sorted({tuple(sorted((i, (i + d) % n))) for i in range(n) for d in s})  # noqa: E731
square = lambda n, e: [(i, j) for i, j in pairs(n) if dist(n, e)[i].get(j, 9) <= 2]  # noqa: E731
G = [(n, [p for i, p in enumerate(pairs(n)) if m >> i & 1]) for n in range(1, 6) for m in range(1 << C(n, 2))]

# ── Pieces by a rule ──
steps = lambda n, a, b: comps(n, rule(range(1, n + 1), lambda x, y: y - x in (a, b)))  # noqa: E731
for a, b in [(2, 3), (4, 6), (8, 12), (3, 5), (6, 9)]:
    g = math.gcd(a, b)
    assert all(steps(n, a, b) == g for n in range(a + b - g, a + b + 9)) and steps(a + b - g - 1, a, b) > g
D.assert_key("cse-1997-a-42", "ABCD"[[8, 4, 12, 25].index(steps(100, 8, 12))])
assert steps(60, 6, 15) == 3
for n in range(2, 7):
    S = subsets(n)
    assert comps(len(S), rule(S, lambda a, b: len(a ^ b) == 2)) == 2
    if n >= 4:
        assert comps(len(S), rule(S, lambda a, b: len(a & b) == 2)) == n + 2
D.must_contain(bank("cse-2000-b-6-b"), "2")
D.assert_key("cse-2006-cs-73", "B")
swap = lambda p, q: (lambda d: len(d) == 2 and d[1] == d[0] + 1)([i for i in range(len(p)) if p[i] != q[i]])  # noqa: E731
for n in (3, 4, 5):
    S = list(itertools.permutations(range(n)))
    e = rule(S, swap)
    assert comps(len(S), e) == 1 and set(deg(len(S), e)) == {n - 1}
D.assert_key("cse-2018-cs-43", 99 + 10)
assert comps(19, rule(range(2, 21), lambda a, b: math.gcd(a, b) > 1)) == 5
assert all(diam(2 ** n, rule(range(2 ** n), lambda a, b: bin(a ^ b).count("1") == 1)) == n for n in range(1, 6))

# ── Bounds ──
seen = {}
for n, e in G:
    seen.setdefault((n, comps(n, e)), set()).add(len(e))
    if n > 1 and min(deg(n, e)) >= (n - 1) / 2:
        assert comps(n, e) == 1
for (n, k), m in seen.items():
    assert min(m) == n - k and max(m) == C(n - k + 1, 2) == (n - k) * (n - k + 1) // 2
D.must_contain(bank("cse-1991-a-1-xv"), "(n-k)(n-k+1)")
D.assert_key("cse-1995-a-25", "B")
assert min(len(e) for n, e in G if n == 5 and comps(n, e) == 1 and len(bridges(n, e)) < len(e)) == 5
D.assert_key("cse-2022-cs-20", max(C(a, 2) + C(10 - a, 2) for a in range(1, 10)))
assert C(7, 2) + 1 == 22 and C(8, 2) - 22 == 6 and max(C(a, 2) + C(10 - a, 2) for a in range(2, 9)) == 29
assert [k for k in range(1, 21) if 20 - k <= 14 <= C(21 - k, 2)] == list(range(6, 16))

# ── Bridges and cut vertices ──
for n, e in G:
    k, b, cv, d = comps(n, e), bridges(n, e), cutv(n, e), deg(n, e)
    a = near(n, e)
    for u, v in e:
        oncycle = pieces(range(n), {**a, u: a[u] - {v}, v: a[v] - {u}}) == k
        assert ((u, v) not in b) == oncycle
    for v in range(n):
        assert k - 1 <= comps(n, e, (v,)) <= n - 1 or n == 1
    if all(x % 2 == 0 for x in d):
        assert not b
    if k == 1 and n >= 3 and b:
        assert cv
    if k == 1 and n >= 2:
        assert kap(n, e) <= lam(n, e) <= min(d) and 2 * len(e) >= n * lam(n, e)
        s = square(n, e)
        assert diam(n, s) == math.ceil(diam(n, e) / 2)
D.assert_key("cse-2003-cs-8", "C")
D.assert_key("cse-2015-2-cs-50", "B")
D.assert_key("cse-2021-1-cs-36", "A")
z = lambda t, names: [tuple(names.index(c) for c in x) for x in t.split()]  # noqa: E731
g15 = z("12 13 23 24 35 36 56 57", "1234567")
assert [v + 1 for v in cutv(7, g15)] == [2, 3, 5]
D.assert_key("cse-1999-a-15", "ABCD"[[0, 1, 2, 3].index(3)])
g53 = z("AB AD AE AF BC BD CF DE DF EF", "ABCDEF")
without = lambda t: comps(6, [x for x in g53 if x not in z(t, "ABCDEF")])  # noqa: E731
assert without("AB EF BD AE AD") == 1 and without("BD CF AB") == 2 and lam(6, g53) == 2 == min(deg(6, g53))
D.must_contain(bank("cse-1999-b-53-a"), "(ii)")
assert bank("cse-1999-b-53-b") == "2"
D.must_contain(bank("cse-1999-b-53-c"), "nk")
con = [e for n, e in G if n == 4 and comps(4, e) == 1]
for e, f in itertools.product(con, repeat=2):  # 2004
    if comps(4, [x for x in e if x in f]) > 1:
        u = sorted(set(e) | set(f))
        assert len(bridges(4, u)) < len(u)
D.assert_key("cse-2004-cs-81", "B")
assert len(bridges(7, path(7))) == 6 and len(cutv(7, path(7))) == 5 and not bridges(7, ring(7, 1)) and not cutv(7, ring(7, 1))
star = [(0, i) for i in range(1, 12)]
assert comps(15, star) == 4 and comps(15, star, (0,)) == 14
side = [(0, 1), (0, 2), (1, 3), (1, 4), (2, 3), (2, 4), (3, 4)]
cubic = side + [(a + 5, b + 5) for a, b in side] + [(0, 5)]
assert set(deg(10, cubic)) == {3} and bridges(10, cubic) == [(0, 5)]

# ── Strength and width ──
bow = [(0, 1), (0, 2), (1, 2), (0, 3), (0, 4), (3, 4)]
assert (kap(5, bow), lam(5, bow), min(deg(5, bow))) == (1, 2, 2) and cutv(5, bow) == [0] and not bridges(5, bow)
chords = ring(11, 1) + [(i, i + 5) for i in range(5)] + [(5, 10)]
assert len(set(chords)) == 17 and lam(11, chords) == 3
assert diam(8, path(8)) == 7 and diam(8, square(8, path(8))) == 4
for n in (5, 6, 7):
    for m in range(0, 1 << C(n, 2), {5: 1, 6: 5, 7: 1511}[n]):
        e = [p for i, p in enumerate(pairs(n)) if m >> i & 1]
        if 4 <= diam(n, e) < math.inf:
            assert diam(n, [p for p in pairs(n) if p not in e]) <= 2
k55 = pairs(5) + [(a + 5, b + 5) for a, b in pairs(5)] + [(0, 5)]
assert lam(10, k55) == 1 and min(deg(10, k55)) == 4

# ── Practice ──
A = lambda i: PR[f"nx-dm-08-03-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), steps(50, 6, 9))
D.assert_mcq(A(2), "ABCD"[[91, 92, 14, 105].index(C(14, 2) + 1)])
D.assert_nat(A(3), C(8, 2))
assert {comps(n, [y for y in e if y != x]) - comps(n, e) for n, e in G for x in e} == {0, 1}
D.assert_mcq(A(4), "C")
two = pairs(4) + [(a + 4, b + 4) for a, b in pairs(4)] + [(0, 8), (8, 9), (9, 4)]
assert len(bridges(10, two)) == 3
D.assert_nat(A(5), len(cutv(10, two)))
D.assert_msq(A(6), ["A", "C", "D"])
assert lam(13, ring(13, 1, 2)) == 4
D.assert_nat(A(7), len(ring(13, 1, 2)))
D.assert_mcq(A(8), "ABCD"[[2, 1, 3, 7].index(diam(8, [(i, 3 + j) for i in range(3) for j in range(5)]))])
S = list(itertools.permutations("abcd"))
D.assert_nat(A(9), comps(24, rule(S, lambda p, q: sum(x != y for x, y in zip(p, q)) == 3)))
D.assert_mcq(A(10), "ABCD"[[4, 9, 18, 5].index(diam(10, square(10, path(10))))])
print("l8_03 OK: pieces, bounds, cuts, diameters, 15 PYQ keys and 10 practice answers")
