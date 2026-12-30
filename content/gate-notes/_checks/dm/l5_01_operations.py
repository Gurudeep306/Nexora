"""Checks for dm/05-algebraic-structures/01-binary-operations: every law, counterexample, count, PYQ key and practice answer."""
import itertools
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402
import grouplib as G  # noqa: E402

PR = D.practice(5)
W = range(-6, 7)
P = range(1, 8)
assoc = lambda f, S: all(f(f(a, b), c) == f(a, f(b, c)) for a in S for b in S for c in S)  # noqa: E731
comm = lambda f, S: all(f(a, b) == f(b, a) for a in S for b in S)  # noqa: E731
ones = lambda f, S, T: [e for e in S if all(f(a, e) == a == f(e, a) for a in T)]  # noqa: E731
spreads = lambda f, g, S: all(f(a, g(b, c)) == g(f(a, b), f(a, c)) and f(g(b, c), a) == g(f(b, a), f(c, a)) for a in S for b in S for c in S)  # noqa: E731
bank = lambda q: str(D.bank()[q]["answer"])  # noqa: E731

# ── Laws ──
minus = lambda a, b: a - b  # noqa: E731
assert minus(minus(5, 3), 1) == 1 and minus(5, minus(3, 1)) == 3 and not comm(minus, W) and not ones(minus, W, W)
star = lambda a, b: a + b - a * b  # noqa: E731
assert assoc(star, W) and comm(star, W) and ones(star, W, W) == [0] and all(1 - star(a, b) == (1 - a) * (1 - b) for a in W for b in W)
assert [a for a in range(-50, 51) if any(star(a, b) == 0 for b in range(-50, 51))] == [0, 2] and star(2, 2) == 0
assert assoc(max, W) and ones(max, range(0, 9), range(0, 9)) == [0] and ones(max, range(1, 10), range(1, 10)) == [1] and not ones(max, W, range(-60, 60))
D.assert_key("cse-1997-a-16", "D")
ops3 = lambda n: itertools.product(range(n), repeat=n * n)  # noqa: E731
three = [[t[0:3], t[3:6], t[6:9]] for t in ops3(3)]
assert len(three) == 19683 and sum(all(t[a][b] == t[b][a] for a in range(3) for b in range(3)) for t in three) == 729 and sum(all(t[0][a] == a == t[a][0] for a in range(3)) for t in three) == 81
two = [[t[0:2], t[2:4]] for t in ops3(2)]
assert len(two) == 16 and sum(t[0][1] == t[1][0] for t in two) == 8
f1 = {"1": lambda x, y: x + y - 3, "2": max, "3": lambda x, y: x**y}
assert [k for k, f in f1.items() if ones(f, range(1, 9), range(1, 9))] == ["1", "2"]
D.assert_key("it-2006-cs-2", "A")
for n in (2, 3):  # at most one identity, whatever the table
    for t in (two if n == 2 else three):
        assert sum(all(t[e][a] == a == t[a][e] for a in range(n)) for e in range(n)) <= 1

# ── Brackets ──
sq = lambda a, b: a * a + b * b  # noqa: E731
assert comm(sq, W) and not assoc(sq, W)
D.assert_key("cse-2013-cs-1", "A")
for x, y in itertools.product(range(-3, 4), repeat=2):
    assert assoc(lambda a, b: x * a + y * b, W) == (x in (0, 1) and y in (0, 1))
lo, box_ = (lambda a, b: a + 2 * b), (lambda a, b: a * b)
D.assert_key("cse-2024-1-cs-42", [l for l, ok in zip("ABCD", [assoc(lo, P), assoc(box_, P), spreads(lo, box_, P), spreads(box_, lo, P)]) if ok])
assert 2 + 3 * 4 == 14 and (2 + 3) * (2 + 4) == 30
dist = lambda a, b: abs(a - b)  # noqa: E731
assert dist(dist(1, 2), 3) == 2 and dist(1, dist(2, 3)) == 0 and ones(dist, range(0, 9), range(0, 9)) == [0] and not ones(dist, W, W)
assert assoc(lambda a, b: a + b + a * b, W) and assoc(lambda a, b: a, W) and not assoc(dist, W)
avg = lambda a, b: (a + b) / 2  # noqa: E731
assert comm(avg, W) and not assoc(avg, W) and all(assoc(f, P) and comm(f, P) for f in (math.gcd, max, box_)) and not assoc(lambda a, b: a**b, range(1, 4))
tr = lambda a, b: 3 * a * b  # noqa: E731
assert assoc(tr, P) and spreads(tr, lambda a, b: a + b, P) and not ones(tr, P, P)
T = G.table("a b c", ["a b c", "b c a", "c a b"])
assert [(x, y) for x in "abc" for y in "abc" if T(T("b", x), y) == "a"] == [("a", "c"), ("b", "b"), ("c", "a")]
plus, mul = G.table("a b c", ["b a c", "a b c", "a c b"]), G.table("a b c", ["a b c", "b c a", "c c b"])
assert plus("a", "c") == "c" and plus("c", "a") == "a" and mul("c", "b") == "c" and mul("b", "c") == "a"
sols = [(x, y) for x in "abc" for y in "abc" if plus(mul("a", x), mul("a", y)) == "c" and plus(mul("b", x), mul("c", y)) == "c"]
D.assert_key("cse-2003-cs-38", "ABCD"[len(sols)])
assert plus.closed() and plus.identity() == "b" and all(plus.inverse(a) for a in "abc") and not plus.associative()
nand = G.Op([0, 1], lambda a, b: 1 - a * b)
assert nand(nand(0, 0), 1) == 0 and nand(0, nand(0, 1)) == 1 and nand.commutative()

# ── Semigroups ──
semis = [G.Op("pq", dict(zip([(a, b) for a in "pq" for b in "pq"], t))) for t in itertools.product("pq", repeat=4)]
for s in semis:
    if s.associative() and s("p", "p") == "q":
        assert s("p", "q") == s("q", "p") and s("q", "q") == "q"
count = 0
for t in three:
    s = G.Op(range(3), {(a, b): t[a][b] for a in range(3) for b in range(3)})
    if all(t[a][b] != t[b][a] for a, b in ((0, 1), (0, 2), (1, 2))) and s.associative():
        count += 1
        assert all(s(a, a) == a and s(a, b, a) == a and s(a, b, c) == s(a, c) for a in range(3) for b in range(3) for c in range(3))
assert count
D.must_contain(bank("cse-1993-ii-c-28"), "associativity")
D.must_contain(bank("cse-1994-a-2-2"), "left projection")
D.must_contain(bank("cse-1998-b-64-a"), "a*a = a")
D.must_contain(bank("cse-1998-b-64-b"), "x = a")
D.must_contain(bank("cse-1998-b-64-c"), "a*b*c = a*c")
words = ["".join(w) for k in range(5) for w in itertools.product("01", repeat=k)]
assert not any(u + "01" == "" for u in words)
D.assert_key("cse-2003-cs-7", "A")
D.assert_key("cse-2025-1-cs-39", "B")
F3 = G.perms(itertools.product(range(3), repeat=3))
assert len(F3.e) == 27 and F3.kind() == 3 and sum(F3.inverse(f) is not None for f in F3.e) == 6 and sum(F3(f, f) == f for f in F3.e) == 10
for m in (F3, G.times(range(12), 12)):
    U = [a for a in m.e if m.inverse(a) is not None]
    assert G.Op(U, m.t).group() and all(m.inverse(m(a, b)) == m(m.inverse(b), m.inverse(a)) for a in U for b in U)

# ── Carried over ──
E6 = G.times([0, 2, 4], 6)
assert E6.kind() >= 3 and E6.identity() == 4
assert all(len(u + v) == len(u) + len(v) for u in words for v in words)
pm = lambda p, q: (p[0] + q[0], max(p[1], q[1]))  # noqa: E731
pairs = [(a, b) for a in range(-2, 3) for b in range(0, 3)]
assert assoc(pm, pairs) and comm(pm, pairs) and ones(pm, pairs, pairs) == [(0, 0)] and not ones(pm, [(a, b) for a in W for b in W], [(0, -50), (0, 3)])
assert all((a + b + 5) + 5 == (a + 5) + (b + 5) and 1 + (a + b + a * b) == (1 + a) * (1 + b) for a in W for b in W)
assert all(math.isclose(math.log2(x * y), math.log2(x) + math.log2(y)) for x in P for y in P)

# ── Practice ──
A = lambda i: PR[f"nx-dm-05-01-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), ones(lambda a, b: a + b + 7, range(-20, 21), range(-20, 21))[0])
R = [math.gcd, lo, lambda a, b: b, lambda a, b: a**b]
D.assert_mcq(A(2), "".join(l for l, f in zip("ABCD", R) if assoc(f, range(1, 5)) and not comm(f, range(1, 5))))
D.assert_nat(A(3), sum(t[0][1] == t[1][0] for t in two))
Sub = [frozenset(c) for k in range(4) for c in itertools.combinations((1, 2, 3), k)]
un, ca, di = (G.Op(Sub, f) for f in (lambda a, b: a | b, lambda a, b: a & b, lambda a, b: a - b))
D.assert_msq(A(4), [l for l, ok in zip("ABCD", [un.kind() >= 3, un.group(), ca.identity() == frozenset((1, 2, 3)), di.kind() >= 3]) if ok])
Z12 = G.times(range(12), 12)
assert [a for a in Z12.e if Z12.inverse(a) is not None] == [1, 5, 7, 11] and Z12(2, 6) == 0
D.assert_nat(A(5), 4)
D.assert_mcq(A(6), "D")
add = lambda a, b: a + b  # noqa: E731
D.assert_msq(A(7), [l for l, ok in zip("ABCD", [assoc(min, P), spreads(add, min, P), spreads(min, add, P), bool(ones(min, P, range(1, 60)))]) if ok])
name = lambda k: k if k < 4 else name(k - 3)  # noqa: E731
D.assert_nat(A(8), name(6))
Cyc = G.Op([1, 2, 3], lambda a, b: name(a + b))
assert Cyc.associative() and Cyc(1, 1) == 2 and Cyc(1, 2) == 3 and Cyc(1, 3) == 1 and Cyc(3, 3) == 3
D.assert_nat(A(9), sum(all(f[f[x]] == f[x] for x in range(4)) for f in itertools.product(range(4), repeat=4)))
assert "01" + "0101" == "0101" + "01"
D.assert_mcq(A(10), "B")
print("l5_01 OK: laws, brackets, semigroups, 12 PYQ keys and 10 practice answers")
