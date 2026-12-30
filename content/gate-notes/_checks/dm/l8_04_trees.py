"""Checks for dm/08-graph-theory/04-trees: every property, count, code, PYQ key and practice answer."""
import collections
import itertools
import math
import pathlib
import sys
from fractions import Fraction as Fr

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402

PR = D.practice(8)
bank = lambda q: str(D.bank()[q]["answer"])  # noqa: E731
C = math.comb
pairs = lambda n: list(itertools.combinations(range(n), 2))  # noqa: E731
deg = lambda n, e: [sum(v in x for x in e) for v in range(n)]  # noqa: E731


def pieces(n, e):
    p = list(range(n))

    def top(v):
        while p[v] != v:
            v = p[v]
        return v
    for a, b in e:
        p[top(a)] = top(b)
    return len({top(v) for v in range(n)})


trees = lambda n, e: [t for t in itertools.combinations(e, n - 1) if pieces(n, t) == 1]  # noqa: E731
too = lambda n, e: len(e) - n + pieces(n, e)  # noqa: E731


def kirchhoff(n, e):
    d = deg(n, e)
    M = [[Fr(d[i] if i == j else -((min(i, j), max(i, j)) in e)) for j in range(1, n)] for i in range(1, n)]
    out = Fr(1)
    for c in range(n - 1):
        r = next((r for r in range(c, n - 1) if M[r][c]), None)
        if r is None:
            return 0
        if r != c:
            M[c], M[r], out = M[r], M[c], -out
        out *= M[c][c]
        for r in range(c + 1, n - 1):
            f = M[r][c] / M[c][c]
            M[r] = [x - f * y for x, y in zip(M[r], M[c])]
    return int(out)


def paths(n, e, u, v, seen=()):
    return 1 if u == v else sum(paths(n, e, x, v, (*seen, u)) for x in range(n) if x not in seen and x != u and (min(x, u), max(x, u)) in e)


# ── What a tree is ──
for n in range(1, 6):
    for m in range(1 << C(n, 2)):
        e = [p for i, p in enumerate(pairs(n)) if m >> i & 1]
        con, free, right = pieces(n, e) == 1, too(n, e) == 0, len(e) == n - 1
        tree = con and free
        assert tree == (con and right) == (free and right) and (len(e) == n - pieces(n, e)) == free
        assert tree == all(paths(n, e, a, b) == 1 for a, b in pairs(n))
        assert tree == (con and all(pieces(n, [y for y in e if y != x]) > 1 for x in e))
        assert tree == (free and all(too(n, e + [x]) == 1 for x in pairs(n) if x not in e)) or n < 2 or (free and not con)
        if tree and n > 1:
            c = collections.Counter(deg(n, e))
            assert c[1] == 2 + sum((d - 2) * k for d, k in c.items() if d > 2) and sum(deg(n, e)) == 2 * (n - 1)
            assert (c[1] == 2) == (max(c) <= 2)
        if con and len(e) == n:
            cyc = [x for x in e if pieces(n, [y for y in e if y != x]) == 1]
            assert len(trees(n, e)) == len(cyc) >= 3 and all(pieces(n, [y for y in e if y not in xx]) > 1 for xx in itertools.combinations(e, 2))
        assert kirchhoff(n, e) == len(trees(n, e))
assert bank("cse-1992-a-3-iii") == "$n-p$"
D.assert_key("cse-1993-ii-a-8-1", ["C", "D"])
D.assert_key("it-2004-it-5", "A")
D.assert_key("cse-2014-3-cs-51", "C")
D.assert_key("it-2007-cs-25", "C")
D.assert_key("cse-2017-1-cs-20", 2 * 9)
D.assert_key("cse-2010-cs-1", "C")
D.assert_key("it-2008-it-76", "B")
D.assert_key("it-2008-it-77", "A")  # n1 + n3 - 1 = 2 n1 - 3
assert 9 - 10 + 3 == 2 and 15 - 12 + 1 == 4 and 2 + 3 + 2 * 2 == 9 and 100 + 7 + 98 - 1 == 204

# ── Rooted ──
for h in range(0, 6):
    assert sum(i * 2 ** i for i in range(h + 1)) == (h - 1) * 2 ** (h + 1) + 2


def mean(h):
    d = [i for i in range(h + 1) for _ in range(2 ** i)]
    return Fr(sum(a + b for a, b in itertools.permutations(d, 2)), len(d) * (len(d) - 1))


assert mean(3) == Fr(68, 15) and mean(2) == Fr(20, 7)
D.assert_key("it-2007-cs-63", "ABCD"[[3, 4.26, 4.53, 5.26].index(round(float(mean(3)), 2))])

# ── Spanning trees ──
K = pairs
KB = lambda a, b: [(i, a + j) for i in range(a) for j in range(b)]  # noqa: E731
assert kirchhoff(8, [(0, 7)] + [(i, i + 1) for i in range(7)]) == 8
assert kirchhoff(7, [(0, 1), (1, 2), (0, 2), (0, 3), (3, 4), (4, 5), (5, 6), (0, 6)]) == 15
assert len(trees(4, [(0, 1), (1, 2), (2, 3), (0, 3), (0, 2)])) == 8 and 21 - 6 == 15
for T, T2 in itertools.product(trees(4, K(4)), repeat=2):
    for e in set(T) - set(T2):
        assert any(pieces(4, [x for x in T if x != e] + [f]) == 1 for f in T2)
glued = K(4) + [tuple(sorted((a + 3, b + 3))) for a, b in K(4)]
P1, P2 = [(0, 1), (1, 2), (2, 3)], [(1, 3), (0, 3), (0, 2)]
S1, S2 = [P + [(a + 3, b + 3) for a, b in P] for P in (P1, P2)]
assert sorted(S1 + S2) == sorted(glued) and pieces(7, S1) == pieces(7, S2) == 1 and len(glued) == 12
assert pieces(7, [x for x in glued if 3 not in x]) == 3  # vertex 3 alone and two sides
D.assert_key("cse-2008-cs-42", "D")
for n in range(4, 12):
    one = [(0, i) for i in range(2, n)] + [(1, 2)]
    two = [(1, i) for i in [0, *range(3, n)]] + [(2, 3)]
    assert pieces(n, one) == pieces(n, two) == 1 and len(one) == len(two) == n - 1 and not {tuple(sorted(x)) for x in one} & {tuple(sorted(x)) for x in two}
D.assert_key("cse-2026-2-cs-26", "C")

# ── Counting ──


def code(n, t):
    t, out = [set(x) for x in t], []
    while len(out) < n - 2:
        d = {v: sum(v in x for x in t) for v in range(1, n + 1)}
        leaf = min(v for v in d if d[v] == 1)
        x = next(x for x in t if leaf in x)
        out.append((x - {leaf}).pop())
        t.remove(x)
    return tuple(out)


for n in range(3, 7):
    T = [[(a + 1, b + 1) for a, b in t] for t in trees(n, K(n))]
    assert len(T) == n ** (n - 2) == len({code(n, t) for t in T}) and sum((1, 2) in t for t in T) == 2 * n ** (n - 3)
    for t in T[:: 7]:
        assert all(code(n, t).count(v) == sum(v in x for x in t) - 1 for v in range(1, n + 1))
    if n == 6:
        d1 = collections.Counter(sum(1 in x for x in t) for t in T)
    if n == 4:
        assert sorted(collections.Counter(max(sum(v in x for x in t) for v in range(1, 5)) for t in T).items()) == [(2, 12), (3, 4)]
D.assert_key("cse-2024-1-cs-24", 16)
assert d1[3] == 150 and kirchhoff(5, KB(2, 3)) == 12 and all(kirchhoff(a + b, KB(a, b)) == a ** (b - 1) * b ** (a - 1) for a in range(1, 5) for b in range(1, 5))


def directed(n, e, r):
    ins = [[a for a, b in e if b == v and a != v] for v in range(1, n + 1) if v != r]
    k = 0
    for ch in itertools.product(*ins):
        up = dict(zip([v for v in range(1, n + 1) if v != r], ch))
        ok = True
        for v in up:
            s = 0
            while v != r and s <= n:
                v, s = up[v], s + 1
            ok &= v == r
        k += ok
    return k


D.assert_key("cse-2022-cs-48", directed(5, [(i, j) for i in range(1, 6) for j in range(1, i + 1)], 5))
assert directed(4, [(i, j) for i in range(1, 5) for j in range(i + 1, 5)], 1) == 6

# ── Practice ──
A = lambda i: PR[f"nx-dm-08-04-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), 2 * 24)
bad = [(0, 1), (1, 2), (0, 2), (3, 4)]
assert min(deg(5, bad)) == 1 and pieces(5, bad) == 2 and len(bad) == 4
D.assert_mcq(A(2), "D")
D.assert_nat(A(3), 40 - 33)
D.assert_mcq(A(4), "ABCD"[[5, 7, 9, 11].index(2 + 3 + 2)])
D.assert_nat(A(5), kirchhoff(6, KB(2, 4)))
D.assert_msq(A(6), ["A", "B", "D"])
D.assert_nat(A(7), d1[1])
D.assert_mcq(A(8), "ABCD"[[2, 3, 4, 5].index([5, 2, 5, 5, 8, 2].count(5) + 1)])
D.assert_nat(A(9), kirchhoff(5, K(5)[1:]))
D.assert_mcq(A(10), "ABCD"[[120, 24, 720, 1296].index(directed(6, [(i, j) for i in range(1, 7) for j in range(1, i)], 6))])
print("l8_04 OK: trees, leaves, spanning trees, codes, 14 PYQ keys and 10 practice answers")
