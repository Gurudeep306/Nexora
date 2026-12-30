"""Checks for dm/08-graph-theory/05-euler-hamilton: tours, tests, counts, PYQ keys and practice."""
import functools
import itertools
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402

PR = D.practice(8)
C, F = math.comb, math.factorial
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


deg = lambda n, e: [len(x) for x in near(n, e).values()]  # noqa: E731


def euler(n, e):
    a = near(n, e)
    if pieces([v for v in a if a[v]], a) > 1:
        return None
    odd = sum(d % 2 for d in deg(n, e))
    return {0: "circuit", 2: "trail"}.get(odd)


def draw(n, e):
    """Brute force: is there a walk through every edge once, and is it closed?"""
    e, out = [frozenset(x) for x in e], set()

    @functools.lru_cache(None)
    def go(v, s, used):
        if used == (1 << len(e)) - 1:
            return frozenset(["circuit" if v == s else "trail"])
        return frozenset().union(*[go(next(iter(x - {v})), s, used | 1 << i) for i, x in enumerate(e) if v in x and not used >> i & 1])
    for s in range(n):
        out |= go(s, s, 0)
    return out


def ham(n, e, count=False):
    a = near(n, e)

    def go(v, seen):
        if len(seen) == n:
            return int(0 in a[v]) if n > 2 else 0
        return sum(go(u, seen | {u}) for u in a[v] - seen) if count else int(any(go(u, seen | {u}) for u in a[v] - seen))
    return go(0, frozenset([0])) // (2 if count else 1)


def hampath(n, e):
    a = near(n, e)
    go = lambda v, seen: len(seen) == n or any(go(u, seen | {u}) for u in a[v] - seen)  # noqa: E731
    return any(go(v, frozenset([v])) for v in range(n))


K = pairs
KB = lambda a, b: [(i, a + j) for i in range(a) for j in range(b)]  # noqa: E731
Q = lambda n: [(a, b) for a, b in pairs(2 ** n) if bin(a ^ b).count("1") == 1]  # noqa: E731
W = lambda n: [(i, (i + 1) % n) for i in range(n)] + [(i, n) for i in range(n)]  # noqa: E731
CC = lambda n: [p for p in pairs(n) if (p[1] - p[0]) % n not in (1, n - 1)]  # noqa: E731
v10 = list(itertools.combinations(range(5), 2))
PET = [(i, j) for i, j in pairs(10) if not set(v10[i]) & set(v10[j])]

# ── Euler ──
for n in range(2, 6):
    for m in range(1, 1 << C(n, 2), 1 if n < 5 else 3):
        e = [p for i, p in enumerate(pairs(n)) if m >> i & 1]
        r = euler(n, e)
        assert draw(n, e) == ({r} if r else set()), (n, e)
assert [euler(n, K(n)) for n in range(2, 8)] == ["trail", "circuit", None, "circuit", None, "circuit"]
for a in range(1, 6):
    for b in range(a, 6):
        want = "circuit" if a % 2 == b % 2 == 0 else "trail" if (a, b) in ((1, 1), (1, 2)) or (2 in (a, b) and (a + b) % 2) else None
        assert euler(a + b, KB(a, b)) == want
assert [euler(2 ** n, Q(n)) for n in range(1, 5)] == ["trail", "circuit", None, "circuit"]
assert not any(euler(n + 1, W(n)) for n in range(3, 9)) and [euler(n, CC(n)) for n in range(5, 12)] == ["circuit", None] * 3 + ["circuit"]
two3 = [(0, 1), (1, 2), (0, 2), (3, 4), (4, 5), (3, 5)]
assert set(deg(6, two3)) == {2} and not euler(6, two3) and euler(25, CC(25)) == "circuit" and set(deg(25, CC(25))) == {22} and not euler(90, K(90))
D.assert_key("cse-2007-cs-23", "C")


def line(e):
    e = sorted(tuple(sorted(x)) for x in e)
    return len(e), [(i, j) for i, j in pairs(len(e)) if set(e[i]) & set(e[j])]


for n, e in ((5, K(5)), (6, KB(2, 4)), (5, [(0, 1), (1, 2), (0, 2), (0, 3), (3, 4), (0, 4)]), (4, K(4))):
    assert ham(*line(e)) and euler(*line(e)) == "circuit"

# ── Tours ──
tour = list("abcdeca")
assert {frozenset(x) for x in zip(tour, tour[1:])} == {frozenset(x) for x in "ab bc ca cd de ec".split()}
k6 = [p for p in K(6) if p not in [(0, 1), (2, 3), (4, 5)]]
assert euler(6, k6) == "circuit" and not any(euler(6, [p for p in K(6) if p not in x]) == "circuit" for r in (1, 2) for x in itertools.combinations(K(6), r))


def postman(rows, cols):
    vs = [(i, j) for i in range(rows) for j in range(cols)]
    e = [(a, b) for a, b in itertools.combinations(vs, 2) if abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1]
    odd = [v for v in vs if sum(v in x for x in e) % 2]

    def pair(o):
        return 0 if not o else min(abs(o[0][0] - u[0]) + abs(o[0][1] - u[1]) + pair([x for x in o[1:] if x != u]) for u in o[1:])
    return len(e), len(odd), len(e) + pair(odd)


assert postman(3, 3) == (12, 4, 16)
house = [(0, 1), (1, 2), (2, 3), (0, 3), (0, 2), (1, 3), (2, 4), (3, 4)]
assert euler(5, house) == "trail" and [v for v, d in enumerate(deg(5, house)) if d % 2] == [0, 1] and len(house) == 8
walk = "00 00 01 11 11 10 01 10 00".split()
r = "".join(v[0] for v in walk[:-1])
assert r == "00011101" and all(a[1] == b[0] for a, b in zip(walk, walk[1:])) and len({(r + r)[i:i + 3] for i in range(8)}) == 8

# ── Hamilton ──
for n in range(3, 7):
    for m in range(0, 1 << C(n, 2), 1 if n < 6 else 11):
        e = [p for i, p in enumerate(pairs(n)) if m >> i & 1]
        d, a = deg(n, e), near(n, e)
        h = ham(n, e)
        if all(d[u] + d[v] >= n for u, v in pairs(n) if v not in a[u]):
            assert h
        if h:
            assert min(d) >= 2 and all(pieces(set(range(n)) - set(s), a) <= len(s) for k in range(1, n) for s in itertools.combinations(range(n), k))
        elif n < 6 and hampath(n, e):
            assert all(pieces(set(range(n)) - set(s), a) <= len(s) + 1 for k in range(1, n) for s in itertools.combinations(range(n), k))
assert all(bool(ham(a + b, KB(a, b))) == (a == b >= 2) for a in range(1, 5) for b in range(a, 5))
assert not ham(10, PET) and hampath(10, PET)
assert all(pieces(set(range(10)) - set(s), near(10, PET)) <= len(s) for k in range(1, 10) for s in itertools.combinations(range(10), k))
bow = [(0, 1), (0, 2), (1, 2), (0, 3), (0, 4), (3, 4)]
assert euler(5, bow) and not ham(5, bow) and euler(5, K(5)) and ham(5, K(5)) and not euler(4, K(4)) and ham(4, K(4)) and not euler(4, KB(1, 3)) and not ham(4, KB(1, 3))
assert not ham(6, KB(2, 4)) and not hampath(6, KB(2, 4)) and euler(6, KB(2, 4)) == "circuit"
gray = lambda n: ["0", "1"] if n == 1 else ["0" + x for x in gray(n - 1)] + ["1" + x for x in gray(n - 1)[::-1]]  # noqa: E731
assert gray(3) == "000 001 011 010 110 111 101 100".split()
for n in range(2, 7):
    g = gray(n)
    assert len(set(g)) == 2 ** n and all(sum(x != y for x, y in zip(g[i - 1], g[i])) == 1 for i in range(2 ** n))

for n in range(2, 6):  # everybody plays everybody
    for m in range(1 << C(n, 2)):
        won = {p if m >> i & 1 else p[::-1] for i, p in enumerate(pairs(n))}
        row = []
        for y in range(n):
            i = next((i for i, x in enumerate(row) if (y, x) in won), len(row))
            row.insert(i, y)
        assert all(p in won for p in zip(row, row[1:]))

# ── Counting ──


def cyc(n, k):
    return sum(1 for s in itertools.combinations(range(n), k) for p in itertools.permutations(s[1:]) if p[0] < p[-1])


assert all(cyc(n, k) == C(n, k) * F(k - 1) // 2 for n in range(3, 8) for k in range(3, n + 1)) and ham(7, K(7), True) == 360
assert C(6, 4) * 3 == cyc(6, 4) == 45 and D.bank()["cse-2012-cs-38"]["answer"] == "MTA"
D.must_contain(str(D.bank()["cse-2019-cs-12"]["answer"]), "D")


def through(n):
    return sum(1 for p in itertools.permutations(range(1, n)) if p[0] < p[-1] and 1 in (p[0], p[-1]))


assert all(through(n) == F(n - 2) for n in range(4, 8)) and through(6) == 24 and ham(8, KB(4, 4), True) == 72 == F(4) * F(3) // 2
zig = [0, 1, 7, 2, 6, 3, 5, 4]
days = [[8, *[(x + d) % 8 for x in zig]] for d in range(4)]
used = [frozenset((w[i - 1], w[i])) for w in days for i in range(9)]
assert len(used) == len(set(used)) == C(9, 2)

# ── Practice ──
A = lambda i: PR[f"nx-dm-08-05-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), sum(d % 2 for d in deg(8, K(8))) // 2)
D.assert_mcq(A(2), "".join(l for l, g in zip("ABCD", [(6, K(6)), (10, KB(4, 6)), (10, PET), (8, Q(3))]) if euler(*g) == "circuit"))
D.assert_nat(A(3), ham(6, K(6), True))
D.assert_mcq(A(4), "".join(l for l, g in zip("ABCD", [(8, KB(4, 4)), (16, Q(4)), (9, KB(4, 5)), (6, CC(6))]) if not ham(*g)))
D.assert_nat(A(5), cyc(7, 5))
D.assert_msq(A(6), ["A", "B", "C"])
D.assert_nat(A(7), ham(5, K(5)[1:], True))
D.assert_mcq(A(8), "A")
assert postman(2, 4)[:2] == (10, 4)
D.assert_nat(A(9), postman(2, 4)[2])
assert min(deg(11, KB(5, 6))) == 5 and min(deg(11, KB(4, 7))) == 4 and min(deg(11, KB(3, 8))) == 3
D.assert_mcq(A(10), "ABCD"[[3, 4, 5, 6].index(math.ceil(11 / 2))])
print("l8_05 OK: tours, tests, counts, 3 PYQ keys and 10 practice answers")
