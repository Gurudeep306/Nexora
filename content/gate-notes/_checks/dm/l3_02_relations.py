"""Checks for dm/03-sets-relations-functions/02-relations: every property, composition, closure and count of the lesson, the
PYQ keys and the practice answers, recomputed on all relations of small sets."""
import itertools
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402
import rellib as L  # noqa: E402

PR = D.practice(3)
F = frozenset
rel = lambda *p: F(p)  # noqa: E731
P = lambda R, A: [n for n, f in (("ref", L.reflexive), ("irr", L.irreflexive), ("sym", L.symmetric), ("anti", L.antisymmetric), ("asym", L.asymmetric), ("tr", L.transitive)) if f(R, A)]  # noqa: E731
where = lambda A, f: F((a, b) for a in A for b in A if f(a, b))  # noqa: E731
A3 = (1, 2, 3)
ALL3 = [F(r) for r in L.all_relations(A3)]
assert len(ALL3) == 512 and 2 ** 16 == 65536

# ── Properties ──
assert P(rel((1, 1), (1, 2), (2, 1), (2, 2), (3, 3), (3, 1)), A3) == ["ref"]
N = range(1, 25)
assert P(where(N, lambda a, b: b % a == 0), N) == ["ref", "anti", "tr"]
Z = [x for x in range(-6, 7) if x]
assert P(where(Z, lambda a, b: b % a == 0), Z) == ["ref", "tr"]
sq = list(itertools.product(range(7), repeat=2))
either, both = (lambda x, y: x[0] <= y[0] or x[1] <= y[1]), (lambda x, y: x[0] <= y[0] and x[1] <= y[1])
assert either((5, 5), (1, 6)) and either((1, 6), (2, 2)) and not either((5, 5), (2, 2))
assert L.transitive(where(sq[:25], both), sq[:25])
G = range(2, 30)
assert P(where(G, lambda a, b: math.gcd(a, b) > 1), G) == ["ref", "sym"]
assert P(rel((1, 2), (1, 3)), A3) == ["irr", "anti", "asym", "tr"]
assert P(F(), A3) == ["irr", "sym", "anti", "asym", "tr"]
for R in ALL3:
    p = P(R, A3)
    assert ("asym" in p) == ("anti" in p and "irr" in p)
    assert ("tr" in p) == (L.compose(R, R) <= R)
    assert L.compose(R, R) == F((a, c) for a in A3 for c in A3 if any((a, b) in R and (b, c) in R for b in A3))
    if "sym" in p and "tr" in p:
        assert all(((a, a) in R) == any(a in x for x in R) for a in A3)
        assert "irr" not in p or not R
    # Closures: the smallest relation above R with the property, found among all of them.
    for clo, f in ((L.reflexive_closure(R, A3), L.reflexive), (L.symmetric_closure(R), L.symmetric), (L.transitive_closure(R, A3)[0], L.transitive)):
        assert f(clo, A3) and R <= clo
    pw = [L.power(R, k, A3) for k in (1, 2, 3)]
    assert L.transitive_closure(R, A3)[0] == F().union(*pw)
random.seed(3)
for R in random.sample(ALL3, 60):
    for clo, f in ((L.symmetric_closure(R), L.symmetric), (L.transitive_closure(R, A3)[0], L.transitive), (L.equivalence_closure(R, A3), L.equivalence)):
        assert all(clo <= T for T in ALL3 if R <= T and f(T, A3))

# ── What survives (the table), on all pairs of relations of 3 elements that have the property ──
TABLE = {"ref": "yyyy", "sym": "yyyn", "anti": "ynyn", "tr": "ynyn"}
FN = {"ref": L.reflexive, "sym": L.symmetric, "anti": L.antisymmetric, "tr": L.transitive}
for name, row in TABLE.items():
    f, own = FN[name], [R for R in ALL3 if FN[name](R, A3)]
    some = own if len(own) < 200 else random.sample(own, 200)
    got = [all(f(R & S, A3) for R in some for S in some), all(f(R | S, A3) for R in some for S in some), all(f(L.inverse(R), A3) for R in own), all(f(L.compose(R, S), A3) for R in some for S in some)]
    assert "".join("ny"[x] for x in got) == row, (name, got)
A5 = range(1, 6)
R, S = rel((1, 2), (3, 4)), rel((2, 3), (4, 5))
assert L.transitive(R, A5) and L.transitive(S, A5) and L.compose(R, S) == rel((1, 3), (3, 5))
assert L.compose(rel((1, 2), (2, 1)), rel((2, 3), (3, 2))) == rel((1, 3))
assert L.compose(rel((1, 2), (3, 4)), rel((2, 3), (4, 1))) == rel((1, 3), (3, 1))

# ── Composition examples ──
assert L.compose(rel((1, "a"), (2, "a"), (2, "b")), rel(("a", "x"), ("b", "x"), ("b", "y"))) == rel((1, "x"), (2, "x"), (2, "y"))
A4 = (1, 2, 3, 4)
path = rel((1, 2), (2, 3), (3, 4))
assert [L.power(path, k, A4) for k in (2, 3, 4)] == [rel((1, 3), (2, 4)), rel((1, 4)), F()]


def rings(*lens):
    out, base = set(), 0
    for n in lens:
        out |= {(base + i, base + (i + 1) % n) for i in range(n)}
        base += n
    return F(out), range(base)


def back(*lens):
    R, A = rings(*lens)
    return next(n for n in range(2, 99) if L.power(R, n, A) == R)


assert back(4, 6) == 13 and back(3, 5) == 16 and back(2, 3, 4) == 13
for R, S in random.sample(list(itertools.product(ALL3, ALL3)), 500):
    assert L.inverse(L.compose(R, S)) == L.compose(L.inverse(S), L.inverse(R))

# ── Closure examples ──
R = rel((1, 2), (2, 3))
assert [len(L.reflexive_closure(R, A3)), len(L.symmetric_closure(R)), len(L.transitive_closure(R, A3)[0])] == [5, 4, 3]
assert len(L.transitive_closure(rel((1, 2), (2, 3), (3, 1)), A3)[0]) == 9
R = rel((1, 3), (3, 2), (2, 4))
clo, stages = L.transitive_closure(R, A4)
ones = [F((i + 1, j + 1) for i in range(4) for j in range(4) if m[i][j]) for m in stages]
assert [ones[k + 1] - ones[k] for k in range(4)] == [F(), rel((3, 4)), rel((1, 2), (1, 4)), F()] and len(clo) == 6
R = rel((1, 2), (2, 3), (4, 5))
assert len(L.equivalence_closure(R, range(1, 7))) - len(R) == 11
R = rel((1, 2), (1, 3))
assert L.transitive(R, A3) and not L.transitive(L.symmetric_closure(R), A3)
w = rel((1, 3), (3, 2), (2, 5), (5, 4))
assert (1, 4) in L.transitive_closure(w, A5)[0]


# ── Counts ──
def table(n):
    p = n * (n - 1) // 2
    return [2 ** (n * n), 2 ** (n * n - n), 2 ** (n * n - n), 2 ** (n * (n + 1) // 2), 2**n * 3**p, 3**p, 2**p, 3**p, 2**n]


for n in (1, 2, 3):
    A = range(n)
    every = [F(r) for r in L.all_relations(A)]
    has = lambda *f: sum(all(g(R, A) for g in f) for R in every)  # noqa: E731, B023
    assert table(n) == [len(every), has(L.reflexive), has(L.irreflexive), has(L.symmetric), has(L.antisymmetric), has(L.asymmetric), has(L.reflexive, L.symmetric), has(L.reflexive, L.antisymmetric), has(L.symmetric, L.antisymmetric)]
    assert has(L.transitive) == [2, 13, 171][n - 1]
assert table(2)[:6] == [16, 4, 4, 8, 12, 3]


def transitive_4():
    """All relations on 4 elements as 16-bit numbers."""
    count = 0
    for m in range(1 << 16):
        r = [m >> 4 * i & 15 for i in range(4)]
        count += all(not r[i] >> j & 1 or r[j] & ~r[i] == 0 for i in range(4) for j in range(4))
    return count


assert transitive_4() == 3994
assert (2**12, 2**16 - 2**12) == (4096, 61440) and table(4)[3] / table(4)[0] == 1 / 64
assert sum(1 for R in ALL3 if not L.reflexive(R, A3) and not L.irreflexive(R, A3)) == 384
assert table(5)[3] - table(5)[6] == 31744

# ── PYQ keys ──
neq = where(range(6), lambda a, b: a != b)
assert P(neq, range(6)) == ["irr", "sym"]
st = [R for R in ALL3 if L.symmetric(R, A3) and L.transitive(R, A3)]
assert any(L.reflexive(R, A3) for R in st) and any(not L.reflexive(R, A3) for R in st)
D.assert_key("cse-1995-a-19", "D")
sets = [F(c) for k in range(4) for c in itertools.combinations(range(3), k)]
dis = where(sets, lambda a, b: not a & b)
assert P(dis, sets) == ["sym"]
D.assert_key("cse-1996-a-27", "B")
R = rel((1, 1), (2, 1), (2, 2), (2, 3), (2, 4), (3, 1), (3, 2), (3, 3), (3, 4))
assert P(R, A4) == ["tr"]
D.assert_key("cse-1998-a-38", "B")
D.assert_key("cse-1999-a-2", "C")
D.assert_key("cse-2002-a-42", "D")
S = rel((1, 2), (2, 1))
assert L.irreflexive(S, A3) and L.equivalence_closure(S, A3) == S | {(1, 1), (2, 2), (3, 3)}
A9 = range(9)
nxt = where(A9, lambda x, y: y == x + 1)
assert L.reflexive_closure(L.transitive_closure(nxt, A9)[0], A9) == where(A9, lambda x, y: y >= x)
D.assert_key("cse-2004-cs-24", "B")
R1 = F((x, y) for x in (1, 3, 5, 7) for y in (2, 4, 6, 8) if (x + y) % 3 == 0)
R2 = F((x, y) for x in (2, 4, 6, 8) for y in A4 if (x + y) % 2 == 0 and (x + y) % 3)
assert L.compose(R1, R2) == rel((1, 2), (3, 2), (3, 4), (5, 4), (7, 2)) and [y for y in (2, 4, 6, 8) if (1, y) in R1 and (y, 2) in R2] == [2, 8]
D.assert_key("it-2004-it-4", "C")
p = P(rel(("x", "y"), ("x", "z"), ("z", "x"), ("z", "y")), "xyz")
assert "sym" not in p and "anti" not in p
D.assert_key("cse-2009-cs-4", "D")
assert table(5)[1] == 2**20
D.assert_key("cse-2010-cs-3", "C")
subs = [F(c) for k in range(6) for c in itertools.combinations(range(1, 6), k)]
less = lambda u, v: min(u ^ v) in u  # noqa: E731
assert all(less(u, F()) for u in subs if u) and all(less(F(range(1, 6)), v) for v in subs if len(v) < 5)
D.assert_key("cse-2014-2-cs-50", "A")
assert P(where(N, lambda a, b: a != b and math.gcd(a, b) > 1), N) == ["irr", "sym"]
D.assert_key("cse-2015-2-cs-16", "D")
pq = list(itertools.product(range(1, 5), repeat=2))
cr = where(pq, lambda x, y: x[0] - y[1] == x[1] - y[0])
assert L.symmetric(cr, pq) and not L.reflexive(cr, pq)
D.assert_key("cse-2015-3-cs-41", "C")
assert all(either(x, x) for x in sq)
D.assert_key("cse-2016-2-cs-26", "B")
D.assert_key("cse-2020-cs-17", 2**6 / 2**9)

# ── Practice ──
Q = lambda i: PR[f"nx-dm-03-02-q{i:02d}"]  # noqa: E731
p = P(rel((1, 1), (2, 2), (1, 2)), A3)
D.assert_mcq(Q(1), "ABCD"[["ref" in p, "irr" in p, "anti" in p and "tr" in p, "sym" in p].index(True)])
D.assert_nat(Q(2), table(3)[8])
D.assert_nat(Q(3), len(L.transitive_closure(rel((1, 2), (2, 3), (3, 4), (4, 2)), A4)[0]))
D.assert_msq(Q(4), [l for l, x in zip("ABCD", TABLE["tr"]) if x == "y"])
W = range(-5, 6)
p = P(where(W, lambda a, b: (a + b) % 2), W)
assert p == ["irr", "sym"]
D.assert_mcq(Q(5), "B")
D.assert_nat(Q(6), table(4)[4] - table(4)[7])
D.assert_nat(Q(7), back(2, 3, 4))
order = {"A": lambda R: L.symmetric_closure(L.transitive_closure(L.reflexive_closure(R, A3), A3)[0]), "B": lambda R: L.transitive_closure(L.symmetric_closure(R), A3)[0],
         "C": lambda R: L.reflexive_closure(L.transitive_closure(R, A3)[0], A3), "D": lambda R: L.transitive_closure(L.symmetric_closure(L.reflexive_closure(R, A3)), A3)[0]}
right = [l for l, f in order.items() if all(f(R) == L.equivalence_closure(R, A3) and L.equivalence(f(R), A3) for R in ALL3)]
assert right == ["D"]
D.assert_mcq(Q(8), "D")
T = range(1, 11)
R, S = where(T, lambda a, b: b == a + 2), where(T, lambda a, b: b == 2 * a)
assert len(L.compose(S, R)) == 4 and len(R) == 8
D.assert_nat(Q(9), len(L.compose(R, S)))
st = [R for R in st if R]
pts = lambda R: sorted({x for p in R for x in p})  # noqa: E731
D.assert_msq(Q(10), [l for l, ok in zip("ABCD", [all(L.reflexive(R, A3) for R in st), all(any(a == b for a, b in R) for R in st), all(L.equivalence(R, pts(R)) for R in st), all(L.antisymmetric(R, A3) for R in st)]) if ok])
print("l3_02_relations: properties, closures, counts, PYQ keys and 10 practice answers recomputed")
