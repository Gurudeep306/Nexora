"""Checks for dm/05-algebraic-structures/03-subgroups-lagrange: every subgroup, coset, generator, PYQ key and practice answer."""
import itertools
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402
import grouplib as G  # noqa: E402

PR = D.practice(5)
bank = lambda q: str(D.bank()[q]["answer"])  # noqa: E731
Z = G.add
A4 = G.closure([(1, 2, 0, 3), (1, 0, 3, 2)])
SMALL = [Z(n) for n in range(1, 13)] + [G.S3, G.D4, G.KLEIN, A4, G.units(15), G.units(9), G.product(Z(2), Z(4))]
phi = lambda n: sum(math.gcd(k, n) == 1 for k in range(1, n + 1))  # noqa: E731
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]  # noqa: E731

# ── Subgroups ──
for g in SMALL:
    e, S = g.identity(), g.subgroups()
    for h in S:
        assert G.Op(h, g.t).group() and all(g(a, g.inverse(b)) in h for a in h for b in h)
        L = g.left_cosets(h)
        assert all(len(c) == len(h) for c in L) and all(c == d or not c & d for c in L for d in L) and len(L) * len(h) == len(g.e)
        assert all((g.left(a, h) == g.left(b, h)) == (g(g.inverse(a), b) in h) for a in g.e for b in g.e)
        if len(L) == 2 or g.commutative():
            assert all(g.left(a, h) == g.right(a, h) for a in g.e)
        assert sum(e in c for c in L) == 1
    for h, k in itertools.combinations(S, 2):
        assert h & k in S and ((h | k) in S) == (h <= k or k <= h) and math.gcd(len(h), len(k)) % len(h & k) == 0
    assert all(len({g(a, b) for a in h for b in k}) == len(h) * len(k) // len(h & k) for h in S for k in S)
    n = len(g.e)
    assert all(n % g.order(a) == 0 for a in g.e)
    if g.cyclic():
        assert sorted(len(h) for h in S) == divs(n) and len(g.generators()) == phi(n) and g.commutative()
        assert all(sum(g.order(a) == d for a in g.e) == phi(d) for d in divs(n))
D.must_contain(bank("cse-1995-b-69-a"), "subgroup")
D.must_contain(bank("cse-1995-b-69-b"), "No")
D.must_contain(bank("cse-1999-b-52-a"), "bijection")
D.must_contain(bank("cse-1999-b-52-b"), "aH")
D.must_contain(bank("cse-1999-b-52-c"), "|G| = k|H|")
U = G.units(15)
assert frozenset((1, 4, 11, 14)) in U.subgroups() and U(4, 11) == 14 and U(4, 14) == 11 and U(11, 14) == 4
R = range(-60, 61)
assert sorted({12 * x + 18 * y for x in range(-20, 21) for y in range(-20, 21) if abs(12 * x + 18 * y) <= 60}) == [v for v in R if v % 6 == 0]
turns = [h for h in G.S3.subgroups() if len(h) == 3][0]
flips = [a for a in G.S3.e if G.S3.order(a) == 2]
assert len(flips) == 3 and all(G.S3(a, b) in turns for a in flips for b in flips)
F = next(h for h in G.S3.subgroups() if len(h) == 2)
assert any(G.S3.left(a, F) != G.S3.right(a, F) for a in G.S3.e)


def equivalence(els, r):
    return all(r(a, a) for a in els) and all(r(b, a) for a in els for b in els if r(a, b)) and all(r(a, c) for a in els for b in els for c in els if r(a, b) and r(b, c))


conj = [equivalence(g.e, lambda a, b: any(a == g(g.inverse(x), b, x) for x in g.e)) for g in (G.S3, Z(3), G.D4)]
inv = [equivalence(g.e, lambda a, b: a == g.inverse(b)) for g in (G.S3, Z(3), G.D4)]
assert all(conj) and not all(inv) and not inv[1]
D.assert_key("cse-2019-cs-10", "B")

# ── Cyclic ──
assert Z(12).generators() == [1, 5, 7, 11] and Z(7).generators() == list(range(1, 7)) and Z(6).generated([2]) == {0, 2, 4} and G.units(7).order(3) == 6
t = G.table("a b c d", ["a b c d", "b a d c", "c d b a", "d c a b"])
assert t.group() and t.identity() == "a" and t.generators() == ["c", "d"]
D.assert_key("cse-2009-cs-22", "C")
assert [a for a in range(40) if Z(40).order(a) == 10] == [4, 12, 28, 36] and len(divs(40)) == 8 and phi(12) == 4
for m, n in itertools.product(range(1, 9), repeat=2):
    assert G.product(Z(m), Z(n)).cyclic() == (math.gcd(m, n) == 1)


def parts(n, top=None):
    top = top or n
    return 1 if n == 0 else sum(parts(n - k, k) for k in range(1, min(n, top) + 1))


def abelian(n):
    r, p = 1, 2
    while n > 1:
        k = 0
        while n % p == 0:
            n, k = n // p, k + 1
        r, p = r * (parts(k) if k else 1), p + 1
    return r


assert [abelian(n) for n in (4, 8, 36, 72)] == [2, 3, 4, 6] and len(G.group_types(4)) == 2
D.assert_key("cse-2007-cs-21", "ABCD"[[2, 3, 4, 5].index(abelian(4))])
assert G.units(9).order(2) == 6 and not U.cyclic() and [sorted(a for a in U.e if U.order(a) == k) for k in (4, 2)] == [[2, 7, 8, 13], [4, 11, 14]]

# ── Lagrange ──
assert len(A4.e) == 12 and not [h for h in A4.subgroups() if len(h) == 6] and max(len(h) for h in A4.subgroups() if len(h) < 12) == 4
top = lambda n: max(d for d in divs(n) if d < n)  # noqa: E731
D.assert_key("cse-2018-cs-19", top(84))
D.assert_key("cse-2020-cs-18", top(35))
D.assert_key("cse-2014-3-cs-3", next(d for d in divs(15) if 4 <= d < 15))
assert any(len(h) == 42 for h in [Z(84).generated([2])]) and len(Z(35).generated([5])) == 7
six = [Z(6), G.S3]
assert [g.cyclic() for g in six] == [True, False] and all(G.Op(h, g.t).cyclic() for g in six for h in g.subgroups() if 1 < len(h) < 6)
D.assert_key("cse-2021-1-cs-34", "B")
best = 0
for g in SMALL:
    e = g.identity()
    for x, y in itertools.product(g.e, repeat=2):
        if g(x, x) == g(y, y) == g(x, y, x, y) == g(y, x, y, x) == e:
            best = max(best, len(g.generated([x, y])))
D.assert_key("cse-2014-3-cs-50", best)
assert [len(Z(14).generated([14 // d])) if d > 1 else 1 for d in divs(14)] == [1, 2, 7, 14] and divs(17) == [1, 17]

# ── Normal subgroups and kernels ──
H12 = frozenset((0, 3, 6, 9))
assert Z(12).left_cosets(H12) == {H12, frozenset((1, 4, 7, 10)), frozenset((2, 5, 8, 11))}
assert {(a + b) % 12 for a in (1, 4, 7, 10) for b in (2, 5, 8, 11)} == set(H12)
assert [x for x in range(12) if 8 * x % 12 == 0] == [0, 3, 6, 9] and {8 * x % 12 for x in range(12)} == {0, 4, 8} and sum(8 * x % 12 == 4 for x in range(12)) == 4
assert len(G.S3.left_cosets(F)) == 3 and all(G.S3.left(a, turns) == G.S3.right(a, turns) for a in G.S3.e)
bits = lambda n: list(itertools.product((0, 1), repeat=n))  # noqa: E731
assert sum(sum(b) % 2 == 0 for b in bits(5)) == 16 and [sum(sum(b) == k for b in bits(5)) for k in range(6)] == [1, 5, 10, 10, 5, 1]
assert sum((x[0] + x[1] + x[2]) % 2 == 0 == (x[2] + x[3] + x[4] + x[5]) % 2 for x in bits(6)) == 16

hk = {G.S3(a, b) for a in (G.S3.identity(), flips[0]) for b in (G.S3.identity(), flips[1])}
assert len(hk) == 4
for g in (g for g in SMALL if g.commutative()):
    assert all(frozenset(g(a, b) for a in h for b in k) in g.subgroups() for h in g.subgroups() for k in g.subgroups())

# ── Practice ──
A = lambda i: PR[f"nx-dm-05-03-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), top(99))
D.assert_nat(A(2), phi(30))
assert Z(30).generators() == [1, 7, 11, 13, 17, 19, 23, 29]
sets = [{0, 6}, {0, 4, 8}, {0, 3, 6, 9}, {0, 4, 6, 8}]
D.assert_mcq(A(3), "".join(l for l, s in zip("ABCD", sets) if frozenset(s) not in Z(12).subgroups()))
D.assert_nat(A(4), len(divs(36)))
# x ↦ ax + b modulo 7 with a in {1, 2, 4}: 21 elements, not abelian
F21 = G.Op([(a, b) for a in (1, 2, 4) for b in range(7)], lambda p, q: (p[0] * q[0] % 7, (p[0] * q[1] + p[1]) % 7))
assert F21.group() and not F21.commutative() and {F21.order(a) for a in F21.e} == {1, 3, 7}
D.assert_msq(A(5), ["B", "D"])
U17 = G.units(17)
assert U17(16, 16) == 1
D.assert_nat(A(6), len(U17.left_cosets(frozenset((1, 16)))))
g26 = G.product(Z(2), Z(6))
D.assert_nat(A(7), sum(g26.order(a) == 6 for a in g26.e))
D.assert_nat(A(8), abelian(72))
g420 = Z(420)
H, K = g420.generated([28]), g420.generated([15])
assert len(H) == 15 and len(K) == 28 and len(H | K) == 42 and any(g420(a, b) not in H | K for a in H for b in K)
D.assert_mcq(A(9), "A")
D.assert_msq(A(10), [l for l, g in zip("ABCD", [G.product(Z(4), Z(9)), G.product(Z(4), Z(6)), G.units(6), G.units(8)]) if g.cyclic()])
print("l5_03 OK: subgroups, cyclic groups, Lagrange, 13 PYQ keys and 10 practice answers")
