"""Checks for dm/08-graph-theory/07-colouring: chromatic numbers, bounds, greedy, edges, PYQ keys and practice."""
import itertools
import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402

PR = D.practice(8)
C = math.comb
pairs = lambda n: list(itertools.combinations(range(n), 2))  # noqa: E731


def near(n, e):
    a = [set() for _ in range(n)]
    for u, v in e:
        a[u].add(v)
        a[v].add(u)
    return a


def paint(n, e, k):
    a, c = near(n, e), [None] * n
    left = set(range(n))

    def go():
        if not left:
            return True
        v = max(left, key=lambda v: (len({c[u] for u in a[v]} - {None}), len(a[v])))
        left.discard(v)
        top = max((x for x in c if x is not None), default=-1)
        for x in range(min(k, top + 2)):
            if all(c[u] != x for u in a[v]):
                c[v] = x
                if go():
                    return True
        c[v] = None
        left.add(v)
        return False
    return go()


chi = lambda n, e: next(k for k in range(1, n + 1) if paint(n, e, k))  # noqa: E731


def line(e):
    e = list(e)
    return len(e), [(i, j) for i, j in pairs(len(e)) if set(e[i]) & set(e[j])]


index = lambda e: chi(*line(e))  # noqa: E731
comp = lambda n, e: [p for p in pairs(n) if p not in {tuple(sorted(x)) for x in e}]  # noqa: E731


def largest(n, e, clique=False):
    a = near(n, comp(n, e) if clique else e)
    return next(k for k in range(n, 0, -1) for s in itertools.combinations(range(n), k) if all(v not in a[u] for u, v in itertools.combinations(s, 2)))


def greedy(n, e, order):
    a, c = near(n, e), {}
    for v in order:
        c[v] = next(x for x in range(1, n + 1) if all(c.get(u) != x for u in a[v]))
    assert all(c[u] != c[v] for u, v in e)
    return max(c.values())


count = lambda n, e, k: sum(all(c[u] != c[v] for u, v in e) for c in itertools.product(range(k), repeat=n))  # noqa: E731
Cy = lambda n: [tuple(sorted((i, (i + 1) % n))) for i in range(n)]  # noqa: E731
W = lambda n: Cy(n) + [(i, n) for i in range(n)]  # noqa: E731
KB = lambda a, b: [(i, a + j) for i in range(a) for j in range(b)]  # noqa: E731
Q = lambda n: [(a, b) for a, b in pairs(2 ** n) if bin(a ^ b).count("1") == 1]  # noqa: E731
path = lambda n: [(i, i + 1) for i in range(n - 1)]  # noqa: E731
v10 = list(itertools.combinations(range(5), 2))
PET = [(i, j) for i, j in pairs(10) if not set(v10[i]) & set(v10[j])]

# ── Families ──
for n in range(3, 10):
    assert chi(n, Cy(n)) == n - 2 * (n // 2) + 2 and chi(n + 1, W(n)) == 3 + n % 2 and (n > 7 or chi(n, pairs(n)) == n)
D.assert_key("cse-2002-a-4", "D")
assert [chi(7, pairs(7)), chi(9, Cy(9)), chi(6, W(5)), chi(11, KB(3, 8))] == [7, 3, 4, 2] and chi(10, PET) == 3
for n in range(1, 5):
    assert chi(2 ** n, Q(n)) == 2
D.assert_key("it-2006-cs-25", "C")
king = [(8 * a + b, 8 * c + d) for a in range(8) for b in range(8) for c in range(8) for d in range(8) if (a, b) < (c, d) and max(abs(a - c), abs(b - d)) == 1]
col = lambda s: (s // 8 % 2) * 2 + s % 2  # noqa: E731
assert all(col(a) != col(b) for a, b in king) and all((a, b) in king for a, b in itertools.combinations((0, 1, 8, 9), 2))
c7 = comp(7, Cy(7))
assert chi(7, c7) == 4 and largest(7, c7, True) == 3
k6 = pairs(6)
assert chi(6, k6) == 6 and chi(6, k6[1:]) == 5 and chi(11, pairs(5) + [(a + 5, b + 5) for a, b in pairs(5)] + [(i, 10) for i in range(1, 10)]) == 6
fig = {i["name"]: i for i in json.loads((D.CONTENT / "machines" / "dm-08-colour.json").read_text())["items"]}


def drawn(name):
    g = fig[name]
    v = g["names"].split()
    return len(v), [tuple(sorted(v.index(c) for c in e)) for e in g["edges"].split()]


D.assert_key("cse-2004-cs-77", "ABCD"[chi(*drawn("2004")) - 2])
D.assert_key("cse-2018-cs-18", chi(*drawn("2018")))
D.assert_key("cse-2024-2-cs-50", chi(*drawn("2024")))
grid = [(3 * a + b, 3 * c + d) for a in range(3) for b in range(3) for c in range(3) for d in range(3) if (a, b) < (c, d) and abs(a - c) + abs(b - d) == 1]
assert chi(9, grid) == 2
D.assert_key("it-2008-it-3", "ABCD"[chi(9, grid + [(0, 8)]) - 2])

# ── Bounds, on every graph with up to 5 vertices ──
for n in range(1, 6):
    for m in range(1 << C(n, 2)):
        e = [p for i, p in enumerate(pairs(n)) if m >> i & 1]
        a, k = near(n, e), chi(n, e)
        d = [len(x) for x in a]
        al, om = largest(n, e), largest(n, e, True)
        assert max(om, math.ceil(n / al)) <= k <= max(d) + 1 and len(e) >= k * (k - 1) / 2 and sum(x >= k - 1 for x in d) >= k
        assert k * chi(n, comp(n, e)) >= n
        odd = any(all(w[(i + 1) % L] in a[w[i]] for i in range(L)) for L in (3, 5) if L <= n for w in itertools.permutations(range(n), L))
        assert (k <= 2) == (not odd)
        if n < 5 or m % 17 == 0:
            g = {greedy(n, e, o) for o in itertools.permutations(range(n))}
            assert min(g) == k and max(g) <= max(d) + 1
            con = len(e) and all(any(v in x for x in e) for v in range(n)) and n <= 3
            assert not con or k <= max(d) or len(e) == C(n, 2)
D.assert_key("cse-2009-cs-2", "A")
D.assert_key("cse-2023-cs-45", ["A", "B"])
D.assert_key("cse-2024-1-cs-41", ["B", "C"])
D.assert_key("cse-2026-1-cs-45", ["B", "C"])
D.assert_key("cse-2016-2-cs-3", chi(4, pairs(4)))
assert largest(10, PET) == 4
D.assert_key("cse-2022-cs-40", ["A", "B", "C"])
assert largest(4, pairs(4)) == 1 < 4 / 3
D.assert_key("cse-2008-cs-23", "C")
assert max(k for k in range(1, 30) if k * (k - 1) // 2 <= 20) == 6
for n in range(3, 7):
    for k in range(1, 5):
        assert count(n, Cy(n), k) == (k - 1) ** n + (-1) ** n * (k - 1) and count(n, path(n), k) == k * (k - 1) ** (n - 1) and count(n, pairs(n), k) == (math.perm(k, n) if k >= n else 0)
assert [count(5, Cy(5), 3), count(4, Cy(4), 3), count(5, Cy(5), 2), count(4, Cy(4), 2)] == [30, 18, 0, 2]
parts = [0] * 6 + [1] * 5 + [2] * 5
g16 = [(i, j) for i, j in pairs(16) if parts[i] != parts[j]]
assert chi(16, g16) == 3 and chi(16, comp(16, g16)) == 6

# ── Greedy ──
assert greedy(4, path(4), [0, 1, 2, 3]) == 2 and greedy(4, path(4), [0, 3, 1, 2]) == 3
crown = lambda n: [(i, n + j) for i in range(n) for j in range(n) if i != j]  # noqa: E731
turn = lambda n: [x for i in range(n) for x in (i, n + i)]  # noqa: E731
assert all(greedy(2 * n, crown(n), turn(n)) == n and chi(2 * n, crown(n)) == 2 for n in range(2, 8))
assert greedy(6, Cy(6), [0, 1, 2, 3, 4, 5]) == 2 and greedy(6, Cy(6), [0, 3, 2, 5, 4, 1]) == 3 and chi(8, pairs(8)) == 8
assert 50 - math.ceil(50 / 4) == 37

# ── Edges ──
assert [index(pairs(n)) for n in range(3, 7)] == [3, 3, 5, 5]
for n in range(3, 12):
    m = n if n % 2 else n - 1
    c = {(i, j): (i + j) % m if j < m else 2 * i % m for i, j in pairs(n)}
    assert all(c[x] != c[y] for x, y in itertools.combinations(c, 2) if set(x) & set(y)) and len(set(c.values())) == m
assert all(index(KB(a, b)) == max(a, b) for a in range(1, 4) for b in range(a, 5)) and index(PET) == 4 and index(Cy(5)) == 3
r7 = sorted({tuple(sorted((i, (i + d) % 7))) for i in range(7) for d in (1, 2)})
assert len(r7) == 14 > 4 * 3 and index(r7) == 5
g20 = KB(3, 4) + [(i, 7) for i in range(7)]
c20 = {(i, 3 + j): (i + j) % 4 for i in range(3) for j in range(4)} | {(3 + j, 7): (j + 3) % 4 for j in range(4)} | {(i, 7): 4 + i for i in range(3)}
assert set(c20) == set(g20) and all(c20[x] != c20[y] for x, y in itertools.combinations(c20, 2) if set(x) & set(y))
D.assert_key("cse-2020-cs-52", len(set(c20.values())))
w5 = {(i, "h"): i for i in range(5)} | {(i, (i + 1) % 5): (i + 3) % 5 for i in range(5)}
assert all(w5[x] != w5[y] for x, y in itertools.combinations(w5, 2) if set(x) & set(y))

# ── Practice ──
A = lambda i: PR[f"nx-dm-08-07-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), chi(8, W(7)))
D.assert_mcq(A(2), "ABCD"[[2, 3, 4, 7].index(chi(7, comp(7, KB(3, 4))))])
D.assert_nat(A(3), 9)
D.assert_mcq(A(4), "".join(l for l, g in zip("ABCD", [(10, PET), (32, Q(5)), (7, W(6)), (7, c7)]) if paint(*g, 2)))
D.assert_nat(A(5), count(4, path(4), 3))
j = Cy(5) + [(i, x) for i in range(5) for x in (5, 6)] + [(5, 6)]
assert chi(7, j) == 5 and largest(7, j, True) == 4
D.assert_msq(A(6), ["A", "C", "D"])
D.assert_nat(A(7), greedy(10, crown(5), turn(5)))
D.assert_mcq(A(8), "ABCD"[[10, 12, 17, 13].index(12 + 1)])
D.assert_nat(A(9), 8)
D.assert_mcq(A(10), "A")
print("l8_07 OK: families, bounds, greedy, edges, 14 PYQ keys and 10 practice answers")
