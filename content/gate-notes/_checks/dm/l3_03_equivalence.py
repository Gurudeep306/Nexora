"""Checks for dm/03-sets-relations-functions/03-equivalence-relations: classes, combinations, counts, PYQ keys and practice
answers, recomputed on all partitions of small sets."""
import itertools
import math
import pathlib
import sys
from collections import Counter
from math import comb

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402
import rellib as L  # noqa: E402

PR = D.practice(3)
F = frozenset
where = lambda A, f: F((a, b) for a in A for b in A if f(a, b))  # noqa: E731
eq = lambda A, f: L.equivalence(where(A, f), A)  # noqa: E731
sizes = lambda A, f: [len(c) for c in L.classes(where(A, f), A)]  # noqa: E731
EQ = lambda n: [L.from_partition(p) for p in L.set_partitions(range(1, n + 1))]  # noqa: E731

# ── Which are equivalence relations ──
Z = range(-9, 10)
nz = [x for x in Z if x]
assert eq(Z, lambda a, b: (a - b) % 5 == 0) and eq(Z, lambda a, b: (a + b) % 2 == 0) and eq(nz, lambda a, b: a * b > 0)
assert not eq(Z, lambda a, b: (a + b) % 2) and not L.transitive(where(Z, lambda a, b: a * b >= 0), Z) and not eq(range(9), lambda a, b: abs(a - b) <= 2)
A3 = (1, 2, 3)
ALL3 = [F(r) for r in L.all_relations(A3)]
circ = lambda R: all((c, a) in R for a, b in R for b2, c in R if b == b2)  # noqa: E731
for R in ALL3:
    ref, sym, tr = L.reflexive(R, A3), L.symmetric(R, A3), L.transitive(R, A3)
    if ref and tr:
        assert L.equivalence(F(p for p in R if p[::-1] in R), A3)
    if ref and circ(R):
        assert L.equivalence(R, A3)
assert circ(F()) and not L.reflexive(F(), A3)
# Equivalence relations and partitions correspond, and any 'same value' is one.
assert sorted(map(sorted, (R for R in ALL3 if L.equivalence(R, A3)))) == sorted(map(sorted, EQ(3)))
assert all(eq(A3, lambda a, b, f=f: f[a - 1] == f[b - 1]) for f in itertools.product(A3, repeat=3))

# ── Classes ──
T = range(1, 15)
c = L.classes(where(T, lambda a, b: (a - b) % 4 == 0), T)
assert [3, 7, 11] in c and len(c) == 4 and sum(len(x) ** 2 for x in c) == 50
assert 2**2 + 3**2 == 13 and 16 + 1 + 1 == 18 and 3**2 + 1 == 10
fs = list(itertools.product(range(3), repeat=4))
k = Counter(f[:2] for f in fs)
assert len(k) == 9 and set(k.values()) == {9}
sq = lambda a, b: math.isqrt(a * b) ** 2 == a * b  # noqa: E731
V = range(1, 21)
c = L.classes(where(V, sq), V)
assert eq(V, sq) and [2, 8, 18] in c and [5, 20] in c
W = (1, 2, 3, 4, 5, 6, 8, 9)
assert [len(x) for x in L.classes(where(W, sq), W)] == [3, 2, 1, 1, 1]
assert sorted({len(R) for R in EQ(4)}) == [4, 6, 8, 10, 16]
for n in range(1, 7):
    assert min(map(len, EQ(n))) == n and max(map(len, EQ(n))) == n * n

facts = F([(1, 4), (6, 2), (4, 7), (2, 3)])
c = L.classes(L.equivalence_closure(facts, range(1, 9)), range(1, 9))
assert sorted(map(len, c)) == [1, 1, 3, 3] and sum(len(x) ** 2 for x in c) == 20
assert where(Z, lambda a, b: (a - b) % 6 == 0) <= where(Z, lambda a, b: (a - b) % 3 == 0)

# ── Two at once ──
for R, S in itertools.product(EQ(4), repeat=2):
    A = range(1, 5)
    assert L.equivalence(R & S, A)
    t = L.transitive_closure(R | S, A)[0]
    assert L.equivalence(t, A) and all(t <= E for E in EQ(4) if R | S <= E)
R, S = L.from_partition([[1, 2], [3]]), L.from_partition([[1], [2, 3]])
assert not L.transitive(R | S, A3)
M = range(48)
R, S = where(M, lambda a, b: (a - b) % 4 == 0), where(M, lambda a, b: (a - b) % 6 == 0)
assert R & S == where(M, lambda a, b: (a - b) % 12 == 0) and L.transitive_closure(R | S, M)[0] == where(M, lambda a, b: (a - b) % 2 == 0)
assert (0, 4) in R and (4, 10) in S and (0, 10) not in R | S
assert all(x % 3 == (x + 6) % 3 for x in M) and 1 % 4 != 7 % 4
# Largest and smallest number of classes of an intersection, on 10 elements with 3 rows and 4 columns.
cells = list(itertools.product(range(3), range(4)))
ok = [s for k in range(1, 11) for s in itertools.combinations(cells, k) if len({r for r, _ in s}) == 3 and len({c for _, c in s}) == 4]
assert min(map(len, ok)) == 4 and max(map(len, ok)) == 10
for f in itertools.product(range(3), repeat=4):  # F([x]) = f(x)
    cl = {F(y for y in range(4) if f[y] == f[x]) for x in range(4)}
    val = {K: {f[x] for x in K} for K in cl}
    assert all(len(v) == 1 for v in val.values()) and len({min(v) for v in val.values()}) == len(cl) == len(set(f))

# ── Counts ──
assert [L.bell(n) for n in range(1, 7)] == [1, 2, 5, 15, 52, 203] == [sum(1 for _ in L.set_partitions(range(n))) for n in range(1, 7)]
assert [L.stirling2(4, k) for k in range(1, 5)] == [1, 7, 6, 1] and [L.stirling2(5, k) for k in range(1, 6)] == [1, 15, 25, 10, 1]
assert all(L.stirling2(n, k) == L.stirling2(n - 1, k - 1) + k * L.stirling2(n - 1, k) for n in range(3, 9) for k in range(2, n))
assert all(L.bell(n + 1) == sum(comb(n, i) * (L.bell(i) if i else 1) for i in range(n + 1)) for n in range(1, 8))
shape = lambda n, s: sum(1 for p in L.set_partitions(range(n)) if sorted(map(len, p)) == sorted(s))  # noqa: E731
assert [shape(4, s) for s in ([4], [3, 1], [2, 2], [2, 1, 1], [1] * 4)] == [1, 4, 3, 6, 1]
assert shape(5, [2, 2, 1]) == 15 and sum((1, 2) not in R for R in EQ(5)) == 37
six = [p for p in L.set_partitions(range(6)) if sum(len(b) ** 2 for b in p) == 14]
assert len(six) == 60 and {tuple(sorted(map(len, p))) for p in six} == {(1, 2, 3)}

# ── PYQ keys ──
assert len(set(x % 5 for x in Z)) == 5
g = Counter(f[2] for f in itertools.product(range(3), repeat=3))
assert len(g) == 3 and set(g.values()) == {9}
assert L.bell(4) == 15
D.assert_key("cse-1997-a-43", "A")
D.assert_key("cse-1998-a-6", "B")
D.assert_key("cse-1998-a-7", "C")
assert len(L.from_partition(["abc", "d"])) == 10
assert len(sizes(Z, lambda a, b: (a + b) % 2 == 0)) == 2
D.assert_key("cse-2000-a-2-5", "C")
D.assert_key("cse-2001-a-2", "B")
D.assert_key("cse-2005-cs-42", "C")
D.assert_key("cse-2007-cs-2", "B")
have = {"A": lambda R: L.reflexive(R, A3) and L.symmetric(R, A3), "B": lambda R: circ(R) and L.symmetric(R, A3), "C": lambda R: L.reflexive(R, A3) and circ(R), "D": lambda R: L.transitive(R, A3) and circ(R)}
assert [l for l, f in have.items() if all(L.equivalence(R, A3) for R in ALL3 if f(R))] == ["C"]
ten = range(1, 11)
R = where(ten, sq)
assert L.equivalence(R, ten) and not L.antisymmetric(R, ten)
for q, k in (("cse-2021-1-cs-43", ["C"]), ("cse-2023-cs-39", ["B", "C", "D"]), ("cse-2026-2-cs-16", ["A", "B", "C"])):
    D.assert_key(q, k)

# ── Practice ──
Q = lambda i: PR[f"nx-dm-03-03-q{i:02d}"]  # noqa: E731
D.assert_mcq(Q(1), "ABCD"[[eq(Z, f) for f in (lambda a, b: a <= b, lambda a, b: a * a == b * b, lambda a, b: abs(a - b) <= 1, lambda a, b: a * b > 0)].index(True)])
D.assert_nat(Q(2), 9 + 4 + 4)
D.assert_nat(Q(3), sum((x - 10) % 4 == 0 for x in range(1, 31)))
D.assert_msq(Q(4), ["A", "C", "D"])
D.assert_mcq(Q(5), "ABCD"[[5 + d == 2 + c for c, d in ((2, 5), (7, 3), (10, 4), (9, 6))].index(True)])
D.assert_nat(Q(6), sum(len(p) == 3 for p in L.set_partitions(range(5))))
D.assert_nat(Q(7), sum((1, 2) in R and (1, 3) not in R for R in EQ(5)))
D.assert_mcq(Q(8), "ABCD"[[x in {len(R) for R in EQ(4)} for x in (6, 8, 12, 10)].index(False)])
D.assert_nat(Q(9), len({F(f) for f in fs}))
eu = [R for R in ALL3 if L.reflexive(R, A3) and all((b, c) in R for a, b in R for a2, c in R if a == a2)]
D.assert_msq(Q(10), [l for l, x in zip("ABCD", [all(L.symmetric(R, A3) for R in eu), all(L.transitive(R, A3) for R in eu), all(L.antisymmetric(R, A3) for R in eu), all(len(R) == 9 for R in eu)]) if x])
print("l3_03_equivalence: classes, combinations, counts, PYQ keys and 10 practice answers recomputed")
