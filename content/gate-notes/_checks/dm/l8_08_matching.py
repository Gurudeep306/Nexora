"""Checks for dm/08-graph-theory/08-matching-covers: matchings, covers, sets, counts, PYQ keys and practice."""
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
Cy = lambda n: [tuple(sorted((i, (i + 1) % n))) for i in range(n)]  # noqa: E731
P = lambda n: [(i, i + 1) for i in range(n - 1)]  # noqa: E731
KB = lambda a, b: [(i, a + j) for i in range(a) for j in range(b)]  # noqa: E731


def matchings(e):
    """Sizes of all matchings: [how many with 0, 1, 2, … edges]."""
    @functools.lru_cache(None)
    def go(rest):
        if not rest:
            return (1,)
        a, b = rest[0]
        x, y = go(rest[1:]), go(tuple(f for f in rest[1:] if a not in f and b not in f))
        n = max(len(x), len(y) + 1)
        return tuple((x[i] if i < len(x) else 0) + (y[i - 1] if 0 < i <= len(y) else 0) for i in range(n))
    return go(tuple(e))


def allm(e):
    return [m for k in range(len(e) + 1) for m in itertools.combinations(e, k) if len({v for x in m for v in x}) == 2 * k]


nu = lambda e: len(matchings(e)) - 1  # noqa: E731
subs = lambda n: [set(s) for k in range(n + 1) for s in itertools.combinations(range(n), k)]  # noqa: E731
free = lambda s, e: not any(a in s and b in s for a, b in e)  # noqa: E731
covers = lambda s, e: all(a in s or b in s for a, b in e)  # noqa: E731


def numbers(n, e):
    S = subs(n)
    ind = [s for s in S if free(s, e)]
    maxi = [s for s in ind if not any(free(s | {v}, e) for v in set(range(n)) - s)]
    return max(map(len, ind)), min(len(s) for s in S if covers(s, e)), min(map(len, maxi)), len(ind)


def edgecover(n, e):
    return next(k for k in range(len(e) + 1) for x in itertools.combinations(e, k) if len({v for y in x for v in y}) == n)


# ── On all graphs with up to 5 vertices ──
for n in range(2, 6):
    for m in range(1 << C(n, 2)):
        e = [p for i, p in enumerate(pairs(n)) if m >> i & 1]
        al, tau, _, _ = numbers(n, e)
        M = allm(e)
        best = max(map(len, M))
        assert best == nu(e) and al + tau == n and best <= tau
        for s in subs(n):
            assert free(s, e) == covers(set(range(n)) - s, e)
            if covers(s, e) and len(s) == tau:
                assert all(v in s for v in range(n) if sum(v in x for x in e) >= tau + 1)
        for x in M:
            used = {v for y in x for v in y}
            if not any(a not in used and b not in used for a, b in e):
                assert 2 * len(x) >= best and tau <= 2 * len(x)
            grow = False  # an augmenting path?
            todo = [(v, (v,), 0) for v in range(n) if v not in used]
            while todo and not grow:
                v, seen, t = todo.pop()
                for y in e:
                    if v in y and (y in x) == bool(t):
                        u = y[0] + y[1] - v
                        if u not in seen:
                            grow |= not t and u not in used
                            todo.append((u, (*seen, u), 1 - t))
            assert grow == (len(x) < best)
        if n >= 2 and all(any(v in y for y in e) for v in range(n)):
            assert best + edgecover(n, e) == n
for a, b in ((2, 3), (3, 3), (3, 4)):  # König and Hall
    E = KB(a, b)
    for m in range(0, 1 << len(E), 1 if a * b < 10 else 7):
        e = [p for i, p in enumerate(E) if m >> i & 1]
        v = nu(e)
        assert v == numbers(a + b, e)[1]
        assert (v == a) == all(len({y for x, y in e if x in s}) >= len(s) for s in subs(a))
D.assert_key("cse-2005-cs-11", "A")
D.assert_key("cse-2004-cs-76", "A")
D.assert_key("cse-2026-1-cs-37", ["A"])

# ── Pairs ──


def maximal(n, e):
    out = set()
    for x in allm(e):
        used = {v for y in x for v in y}
        if not any(a not in used and b not in used for a, b in e):
            out.add(len(x))
    return out


assert maximal(7, P(7)) == {2, 3} and maximal(4, P(4)) == {1, 2} and nu(Cy(5)) == 2
assert matchings(P(4))[2] == 1 and nu(KB(1, 3)) == 1


def trees(n):
    for t in itertools.combinations(pairs(n), n - 1):
        p = list(range(n))
        for a, b in t:
            p = [p[a] if x == p[b] else x for x in p]
        if len(set(p)) == 1:
            yield t


assert all((matchings(t) + (0,) * 4)[3] <= 1 for t in trees(6))
for n in range(1, 6):
    assert matchings(pairs(2 * n))[n] == math.prod(range(1, 2 * n, 2)) == F(2 * n) // (2 ** n * F(n)) and (n > 4 or matchings(KB(n, n))[n] == F(n))
D.assert_key("cse-2003-cs-36", "ABCD"[[15, 24, 30, 60].index(matchings(pairs(6))[3])])
assert matchings(pairs(8))[4] == 105 and matchings(pairs(6))[2] == 45
M = [1, 1]
for n in range(2, 13):
    M.append(M[-1] + M[-2])
    assert sum(matchings(P(n))) == M[n] and (n < 3 or sum(matchings(Cy(n))) == M[n] + M[n - 2])
D.assert_key("cse-2026-1-cs-47", M[8])
assert matchings(P(8)) == (1, 7, 15, 10, 1) and sum(matchings(Cy(6))) == 18
grid = lambda r, c: [(a * c + b, x * c + y) for a in range(r) for b in range(c) for x in range(r) for y in range(c) if (a, b) < (x, y) and abs(a - x) + abs(b - y) == 1]  # noqa: E731
assert matchings(grid(2, 6))[6] == 13 and [matchings(grid(2, k))[k] for k in range(1, 6)] == [1, 2, 3, 5, 8]
corner = [(a, b) for a in range(8) for b in range(8) if (a, b) not in ((0, 0), (7, 7))]
assert sorted(sum((a + b) % 2 == k for a, b in corner) for k in (0, 1)) == [30, 32]

# ── Sets ──
v10 = list(itertools.combinations(range(5), 2))
PET = [(i, j) for i, j in pairs(10) if not set(v10[i]) & set(v10[j])]
assert numbers(10, PET)[:2] == (4, 6) and 6 * 3 - 15 == 3
for n in range(3, 13):
    a, t, s, k = numbers(n, P(n))
    assert (a, s) == (math.ceil(n / 2), math.ceil(n / 3)) and (n < 4 or numbers(n, Cy(n))[::2] == (n // 2, math.ceil(n / 3)))
D.assert_key("it-2008-it-4", "ABCD"[[5, 4, 3, 2].index(numbers(9, P(9))[2])])
assert numbers(12, P(12))[::2] == (6, 4) and numbers(5, P(5))[3] == 13 and numbers(3, pairs(3))[1] == 2
busy = Cy(5) + [(i, 5) for i in range(3)] + [(5, 6 + i) for i in range(4)]
assert sum(5 in x for x in busy) == 7 and numbers(10, busy)[1] == 4
assert numbers(12, Cy(12))[:2] == (6, 6) and numbers(7, pairs(7))[:2] == (1, 6)

# ── Two sides ──
assert [(nu(e), numbers(n, e)[1]) for n, e in ((5, Cy(5)), (6, Cy(6)), (4, pairs(4)))] == [(2, 3), (3, 3), (2, 3)]
mat = [(r - 1, 4 + c - 1) for r, c in ((1, 1), (1, 2), (1, 3), (2, 1), (3, 1), (4, 1), (3, 4))]
assert nu(mat) == 3 == numbers(8, mat)[1]
work = [(0, 4), (0, 5), (1, 4), (1, 5), (2, 4), (2, 5), (3, 5), (3, 6), (3, 7)]
assert nu(work) == 3

# ── Practice ──
A = lambda i: PR[f"nx-dm-08-08-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), matchings(KB(5, 5))[5])
D.assert_mcq(A(2), "ABCD"[[4, 5, 6, 3].index(numbers(9, Cy(9))[1])])
D.assert_nat(A(3), sum(matchings(P(7))))
D.assert_mcq(A(4), "".join(l for l, e in zip("ABCD", [KB(1, 5), Cy(6), P(6), KB(2, 4)]) if nu(e) == 1))
q4 = [(a, b) for a, b in pairs(16) if bin(a ^ b).count("1") == 1]
even = {v for v in range(16) if bin(v).count("1") % 2 == 0}
assert free(even, q4) and all((v, v + 1) in q4 for v in range(0, 16, 2))
D.assert_nat(A(5), len(even))
D.assert_msq(A(6), ["A", "B", "C"])
D.assert_nat(A(7), numbers(10, Cy(10))[2])
three = {frozenset((i, 12 + (i + d) % 12)) for i in range(12) for d in (0, 1, 3)}
assert len(three) == 36
D.assert_mcq(A(8), "D")
D.assert_nat(A(9), 14 - 5)
cross = [(0, 5 + j) for j in range(3, 7)] + [(1, 5 + j) for j in range(3, 7)] + [(i, 5 + j) for i in range(2, 5) for j in range(3)]
assert nu(cross) == 5
D.assert_mcq(A(10), "C")
print("l8_08 OK: matchings, covers, sets, counts, 6 PYQ keys and 10 practice answers")
