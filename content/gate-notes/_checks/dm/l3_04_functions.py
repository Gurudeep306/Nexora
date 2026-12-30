"""Checks for dm/03-sets-relations-functions/04-functions: types, images, compositions, inverses, counts, PYQ keys and practice
answers, recomputed on all functions between small sets."""
import itertools
import math
import pathlib
import sys
from math import comb, factorial

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402
from rellib import stirling2  # noqa: E402

PR = D.practice(3)
F = frozenset
fun = lambda m, n: itertools.product(range(n), repeat=m)  # noqa: E731
one = lambda f: len(set(f)) == len(f)  # noqa: E731
onto = lambda f, n: set(f) == set(range(n))  # noqa: E731
P = lambda s: [F(c) for k in range(len(s) + 1) for c in itertools.combinations(sorted(s), k)]  # noqa: E731
img = lambda f, E: F(f[x] for x in E)  # noqa: E731
pre = lambda f, S: F(x for x in range(len(f)) if f[x] in S)  # noqa: E731

# ── Types ──
for m, n in itertools.product(range(1, 5), repeat=2):
    fs = list(fun(m, n))
    assert any(map(one, fs)) == (m <= n) and any(onto(f, n) for f in fs) == (m >= n)
    if m == n:
        assert all(one(f) == onto(f, n) for f in fs)
    pie = sum((-1) ** k * comb(n, k) * (n - k) ** m for k in range(n + 1))
    want = [n**m, factorial(n) // factorial(n - m) if m <= n else 0, factorial(n) if m == n else 0, pie, comb(n, m), comb(n + m - 1, m)]
    inc = lambda f, s: all(a + s <= b for a, b in zip(f, f[1:]))  # noqa: E731
    assert want == [len(fs), sum(map(one, fs)), sum(one(f) and onto(f, n) for f in fs), sum(onto(f, n) for f in fs), sum(inc(f, 1) for f in fs), sum(inc(f, 0) for f in fs)]
    assert pie == factorial(n) * (stirling2(m, n) if m >= n else 0)
    if n == 2:
        assert pie == 2**m - 2
c2 = [math.ceil(n / 2) for n in range(1, 41)]
assert c2[0] == c2[1] and set(c2) == set(range(1, 21))
# 2016: which inputs are forced together
par = {i: i for i in range(1, 400)}


def find(x):
    while par[x] != x:
        x = par[x]
    return x


for n in range(1, 390):
    par[find(n)] = find(n // 2 if n % 2 == 0 else n + 5)
groups = {F(k for k in range(1, 200) if find(k) == r) for r in {find(k) for k in range(1, 200)}}
assert groups == {F(range(5, 200, 5)), F(k for k in range(1, 200) if k % 5)}
assert len({find(k) for k in (1, 6, 3, 8, 4, 2)}) == 1 and all((n // 2 if n % 2 == 0 else (n + 5) // 2) < n for n in range(6, 99))

# ── Images ──
for m, n in ((3, 3), (3, 2), (2, 3)):
    for f in fun(m, n):
        A, B = P(range(m)), P(range(n))
        cap = [img(f, E & G) == img(f, E) & img(f, G) for E in A for G in A]
        dif = [img(f, E - G) == img(f, E) - img(f, G) for E in A for G in A]
        assert all(img(f, E | G) == img(f, E) | img(f, G) and img(f, E & G) <= img(f, E) & img(f, G) and img(f, E - G) >= img(f, E) - img(f, G) for E in A for G in A)
        assert all(cap) == all(dif) == one(f) == all(E == pre(f, img(f, E)) for E in A) and all(E <= pre(f, img(f, E)) for E in A)
        assert all(img(f, pre(f, S)) <= S for S in B) and all(img(f, pre(f, S)) == S for S in B) == onto(f, n)
        assert all(pre(f, S | T) == pre(f, S) | pre(f, T) and pre(f, S & T) == pre(f, S) & pre(f, T) and pre(f, S - T) == pre(f, S) - pre(f, T) for S in B for T in B)
sq = {x: x * x for x in range(-2, 3)}
assert ({sq[-1], sq[2]}, [x for x in sq if sq[x] in (1, 4)], [x for x in sq if sq[x] == 3]) == ({1, 4}, [-2, -1, 1, 2], [])
assert 6 + 7 - 10 == 3

# ── Composition ──
seen = set()
for a, b, c in itertools.product((1, 2, 3), repeat=3):
    for f in fun(a, b):
        for g in fun(b, c):
            h = tuple(g[x] for x in f)
            t = (one(f), onto(f, b), one(g), onto(g, c), one(h), onto(h, c))
            seen.add(t)
            assert not (t[0] and t[2]) or t[4]
            assert not (t[1] and t[3]) or t[5]
            assert (not t[4] or t[0]) and (not t[5] or t[3])
            assert not (t[4] and t[1]) or t[2]  # practice 5
assert any(t[4] and not t[2] for t in seen) and any(t[5] and not t[1] for t in seen)
assert any(t[3] and t[5] and not t[0] and not t[1] for t in seen)  # 2025
f2, g2 = (lambda x: x + 3), (lambda x: 2 * x)
assert all(g2(f2(x)) == 2 * x + 6 and f2(g2(x)) == 2 * x + 3 and (2 * x + 6) / 2 - 3 == x for x in range(-9, 9))
G = list(itertools.product(range(-6, 7), repeat=2))
undo = lambda f, g: all(g(*f(*p)) == p == f(*g(*p)) for p in G)  # noqa: E731
assert undo(lambda x, y: (x + 2 * y, x + y), lambda x, y: (2 * y - x, x - y))
for n in range(1, 6):
    inv = [f for f in fun(n, n) if all(f[f[i]] == i for i in range(n))]
    assert all(one(f) and onto(f, n) for f in inv) and all(any(f[i] == i for i in range(n)) for f in inv) == (n % 2 == 1)

# ── Counting ──
assert (4**3, sum(map(one, fun(3, 4))), sum(onto(f, 4) for f in fun(3, 4))) == (64, 24, 0) and (3**4, sum(map(one, fun(4, 3))), sum(onto(f, 3) for f in fun(4, 3))) == (81, 0, 36)
assert sum(one(f) and 0 in f for f in fun(3, 5)) == 36 == 3 * factorial(4) // factorial(2) and sum(onto(f, 3) for f in fun(5, 3)) == 150 == stirling2(5, 3) * 6
assert math.log2(math.log2(2 ** (2 ** (2**3)))) == 8
assert [(x, y) for x in range(1, 9) for y in range(1, 99) if y**x == 25] == [(1, 25), (2, 5)]

# ── PYQ keys ──
D.assert_key("cse-1993-ii-a-8-6", ["B"])
assert all(((x + y) + (x - y)) / 2 == x and ((x + y) - (x - y)) / 2 == y for x, y in G)
D.assert_key("cse-1996-a-26", "C")
assert [(x, y) for x in range(1, 99) for y in range(1, 99) if y**x == 97] == [(1, 97)]
D.assert_key("cse-1996-a-3", "A")
for m, n in ((5, 3), (4, 4), (4, 2)):
    F1 = [f for f in fun(n, m) if one(f)]
    assert len(F1) == factorial(m) // factorial(m - n) and sum(0 in f for f in F1) == n * factorial(m - 1) // factorial(m - n) and sum(list(f) == sorted(f) for f in F1) == comb(m, n)
D.assert_key("cse-1998-a-8", "C")
D.assert_key("cse-2001-a-28", "A")
h = {(a, b): (2 * a + 1) * 2**b - 1 for a in range(200) for b in range(9)}
assert len(set(h.values())) == len(h) and set(range(300)) <= set(h.values()) | {x for x in range(300) if (x + 1) % 512 == 0}
assert all(2 ** (n * n) > n**n for n in range(1, 30))
D.assert_key("cse-2003-cs-37", "A")
D.assert_key("cse-2005-cs-43", "B")
D.assert_key("it-2005-cs-31", "C")
assert (2 ** (2 * 3)) ** 4 == 2 ** (2 * 3 * 4)
D.assert_key("cse-2006-cs-2", "D")
D.assert_key("cse-2012-cs-37", "C")
D.assert_key("cse-2014-1-cs-50", 2**4)
D.assert_key("cse-2014-3-cs-2", "D")
D.assert_key("cse-2014-3-cs-49", "B")
D.assert_key("cse-2016-1-cs-28", len(groups))
D.assert_key("cse-2021-2-cs-11", ["B", "C"])
D.assert_key("cse-2024-1-cs-22", sum(n <= n * n <= 2 * n for n in range(1, 99)))
D.assert_key("cse-2025-1-cs-7", "D")

# ── Practice ──
Q = lambda i: PR[f"nx-dm-03-04-q{i:02d}"]  # noqa: E731
Z = range(-40, 41)
kinds = [(len({f(x) for x in Z}) == len(Z), set(range(-9, 10)) <= {f(x) for x in Z}) for f in (lambda x: x + 3, lambda x: 2 * x, lambda x: x // 2, lambda x: x * x)]
D.assert_mcq(Q(1), "ABCD"[kinds.index((True, False))])
D.assert_nat(Q(2), sum(map(one, fun(3, 5))))
D.assert_nat(Q(3), sum(onto(f, 3) for f in fun(6, 3)))
D.assert_msq(Q(4), ["A", "C", "D"])
D.assert_mcq(Q(5), "D")
D.assert_nat(Q(6), sum(list(f) == sorted(f) for f in fun(5, 4)))
D.assert_nat(Q(7), sum(all(f[f[i]] == i for i in range(4)) for f in fun(4, 4)))
opts = [lambda x, y: (x - y, 2 * y - x), lambda x, y: (2 * y - x, x - y), lambda x, y: (x + y, x + 2 * y), lambda x, y: ((x - y) / 2, (2 * y - x) / 2)]
D.assert_mcq(Q(8), "ABCD"[[undo(lambda x, y: (2 * x + y, x + y), g) for g in opts].index(True)])
D.assert_nat(Q(9), sum(not onto(f, 4) for f in fun(5, 4)))
rules = [one, lambda f: onto(f, 3), lambda f: onto([f[x] for x in f], 3), lambda f: all(f[x] == x for x in f)]
D.assert_msq(Q(10), [l for l, r in zip("ABCD", rules) if all(one(f) for f in fun(3, 3) if r(f))])
print("l3_04_functions: types, images, compositions, counts, PYQ keys and 10 practice answers recomputed")
