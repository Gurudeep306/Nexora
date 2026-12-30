"""Checks for dm/04-posets-lattices/02-lattices: every join, meet, law, complement and count of the lesson, the PYQ keys and
the practice answers, recomputed."""
import itertools
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402
from orderlib import M3, N5, Poset, divides, divisors, refines, subsets  # noqa: E402

PR = D.practice(4)
fz = lambda *ss: [frozenset(map(int, s)) for s in ss]  # noqa: E731
inc = lambda sets: Poset(sets, lambda a, b: a <= b)  # noqa: E731
functions = lambda n, vals: Poset(itertools.product(vals, repeat=n), lambda f, g: all(x <= y for x, y in zip(f, g)))  # noqa: E731
ways = lambda *lens: Poset(["0", "1"] + [f"{w}{i}" for w, k in enumerate(lens) for i in range(k)],  # noqa: E731
                           [p for w, k in enumerate(lens) for c in [["0"] + [f"{w}{i}" for i in range(k)] + ["1"]] for p in zip(c, c[1:])])


def shapes(n):
    """All lattices with n elements, one for each shape."""
    found = {}
    pairs = list(itertools.combinations(range(n), 2))
    for k in range(len(pairs) + 1):
        for R in itertools.combinations(pairs, k):
            try:
                P = Poset(range(n), lambda a, b: a == b or (a, b) in R)
            except AssertionError:
                continue
            if P.is_lattice():
                found.setdefault(min(tuple(sorted((p[a], p[b]) for a, b in P.pairs())) for p in itertools.permutations(range(n))), P)
    return list(found.values())


# ── Join and meet ──
D60 = divisors(60)
assert all(D60.lub(a, b) == math.lcm(a, b) and D60.glb(a, b) == math.gcd(a, b) for a in D60.e for b in D60.e)
cube = subsets("abc")
assert all(cube.lub(a, b) == a | b and cube.glb(a, b) == a & b for a in cube.e for b in cube.e)
F2 = functions(2, (0, 1, 2))
assert all(F2.lub(f, g) == tuple(map(max, f, g)) and F2.glb(f, g) == tuple(map(min, f, g)) for f in F2.e for g in F2.e)
norm = lambda p: tuple(sorted("".join(sorted(b)) for b in p))  # noqa: E731


def parts(s):
    if not s:
        yield ()
        return
    for k in range(len(s)):
        for c in itertools.combinations(s[1:], k):
            rest = [x for x in s[1:] if x not in c]
            for p in parts(rest):
                yield norm([s[0] + "".join(c), *p])


P4 = Poset(sorted(set(parts("abcd"))), refines)
assert len(P4.e) == 15 and P4.is_lattice()
assert all(P4.glb(p, r) == norm(set(a) & set(b) for a in p for b in r if set(a) & set(b)) for p in P4.e for r in P4.e)
D.must_contain(str(D.bank()["cse-1992-b-14-b"]["answer"]), "lattice")
assert divisors(24).is_lattice() and divisors(24).e == [1, 2, 3, 4, 6, 8, 12, 24]
assert divides([1, 2, 3, 6]).is_lattice() and not divides([1, 2, 3]).is_lattice()
G = divides([1, 2, 3, 12, 18, 36])
assert G.upper((2, 3)) == [12, 18, 36] and not G.is_lattice() and divisors(36).is_lattice()
base = fz("1", "2", "123", "124", "1234")
extra = [frozenset(c) for k in range(5) for c in itertools.combinations((1, 2, 3, 4), k) if frozenset(c) not in base]
good = [set(c) for k in range(4) for c in itertools.combinations(extra, k) if inc(base + list(c)).is_lattice()]
assert set(fz("", "12")) in good and set.intersection(*good) == set(fz("", "12"))
F4 = functions(4, (0, 1))
assert len(F4.pairs()) == 81 == 3 ** 4 and F4.boolean() and len(F4.e) == 16
D.assert_key("cse-2025-2-cs-32", ["B", "C"])
lattices = {n: shapes(n) for n in range(1, 6)}
assert [len(lattices[n]) for n in range(1, 6)] == [1, 1, 1, 2, 5]
for L in sum(lattices.values(), []) + [divisors(12), cube, P4]:
    J, M = {(a, b): L.lub(a, b) for a in L.e for b in L.e}, {(a, b): L.glb(a, b) for a in L.e for b in L.e}
    for a, b in J:
        assert J[a, a] == a == M[a, a] and J[a, b] == J[b, a] and J[a, M[a, b]] == a == M[a, J[a, b]]
        assert L.le(a, b) == (J[a, b] == b) == (M[a, b] == a)
        assert all(J[J[a, b], c] == J[a, J[b, c]] and M[M[a, b], c] == M[a, M[b, c]] for c in L.e)
    assert L.lub() == L.least() and L.glb() == L.greatest()
    if len(L.e) <= 8:
        assert all(L.lub(*t) is not None and L.glb(*t) is not None for t in L.subsets())
    for a in L.e:
        if len(L.complements(a)) > 1:
            assert not L.distributive()
    # The two spoiling shapes: five elements closed under join and meet.
    spoiled = any(all(J[a, b] in t and M[a, b] in t for a in t for b in t) and not Poset(t, L.le).distributive() for t in itertools.combinations(L.e, 5) if len(L.e) <= 8)
    if len(L.e) <= 8:
        assert L.distributive() == (not spoiled)
D.must_contain(str(D.bank()["cse-1994-a-2-9"]["answer"]), "diamond")
D.must_contain(str(D.bank()["cse-2002-b-52-b"]["answer"]), "Diamond")
assert subsets("ab").covers() == {(frozenset(), frozenset("a")), (frozenset(), frozenset("b")), (frozenset("a"), frozenset("ab")), (frozenset("b"), frozenset("ab"))}
D.assert_key("cse-1999-a-28", ["A", "C"])
S04 = fz("12", "123", "135", "124", "12345")
adds = {"A": fz("1"), "B": fz("1", "23"), "C": fz("1", "13"), "D": fz("1", "13", "1234", "1235")}
assert not inc(S04).is_lattice() and inc(S04 + adds["A"]).is_lattice()
D.assert_key("cse-2004-cs-73", "A")
dia = {"i": Poset("0ab1", ["0a", "0b", "a1", "b1"]), "ii": Poset("abcdt", ["ca", "cb", "da", "db", "at", "bt"]),
       "iii": Poset("0cdab1", ["0c", "0d", "ca", "cb", "da", "db", "a1", "b1"]), "iv": N5}
assert [k for k, P in dia.items() if P.is_lattice()] == ["i", "iv"]
D.assert_key("it-2008-it-28", "A")
assert Poset("abcde", ["ab", "bc", "ce", "ad", "de"]).is_lattice()
D.assert_key("cse-2017-2-cs-21", 0)

# ── Divisors in space ──
primes = lambda n: {p: next(e for e in range(9, 0, -1) if n % p ** e == 0) for p in range(2, n + 1) if n % p == 0 and all(p % d for d in range(2, p))}  # noqa: E731
for n in range(1, 61):
    L, f = divisors(n), primes(n)
    assert L.is_lattice() and L.distributive() and len(L.e) == math.prod(e + 1 for e in f.values()) and L.height() == sum(f.values()) + 1
    free = all(e == 1 for e in f.values())
    assert L.boolean() == free
    if free:
        assert all(L.complements(a) == [n // a] for a in L.e)
    # The proof's rule: a partner exists exactly when no exponent lies strictly between.
    assert [a for a in L.e if L.complements(a)] == [a for a in L.e if math.gcd(a, n // a) == 1]

# ── The distributive law ──
bad = M3.bad_triples()
assert len(bad) == 6 and {frozenset(t) for t in bad} == {frozenset("abc")} and len(N5.bad_triples()) == 2
D.assert_key("cse-2015-1-cs-34", "D")
D.assert_key("cse-2005-cs-9", "B")
assert M3.is_lattice() and not M3.distributive() and M3.lub("a", M3.glb("b", "c")) == "a" and M3.glb(M3.lub("a", "b"), M3.lub("a", "c")) == "1"
assert N5.lub("a", N5.glb("b", "c")) == "a" and N5.glb(N5.lub("a", "b"), N5.lub("a", "c")) == "c"
assert all(Poset(range(n), lambda a, b: a <= b).distributive() for n in range(1, 7)) and Poset([1, 2, 4], lambda a, b: a <= b).complements(2) == []
hid = Poset("0pqrs1", ["0p", "pq", "q1", "0r", "rs", "s1"])
assert hid.lub("p", hid.glb("r", "q")) == "p" and hid.glb(hid.lub("p", "r"), hid.lub("p", "q")) == "q"

# ── Complements ──
H97 = Poset("febgdca", ["fe", "eb", "ba", "fg", "ga", "fd", "dc", "ca"])
assert sorted(H97.complements("e")) == ["c", "d", "g"]
D.assert_key("cse-1997-a-18", "B")
assert divisors(42).complements(6) == [7] and divisors(42).boolean() and len(divisors(42).e) == 8
assert [a for a in D60.e if D60.complements(a)] == [1, 3, 4, 5, 12, 15, 20, 60] and [a for a in D60.e if not D60.complements(a)] == [2, 6, 10, 30]
W = ways(1, 2, 3)
assert W.is_lattice() and len(W.complements("00")) == 5 and all(len(W.complements(f"2{i}")) == 3 for i in range(3))
sort = lambda L: (L.distributive(), all(L.complements(x) for x in L.e), L.boolean())  # noqa: E731
assert [sort(L) for L in (M3, N5, divisors(18), subsets("abcd"))] == [(False, True, False), (False, True, False), (True, False, False), (True, True, True)]
assert divisors(18).complements(3) == [] and not divisors(8).boolean() and len(divisors(24).e) == 8 and not divisors(24).boolean()

# ── Practice ──
A = lambda i: PR[f"nx-dm-04-02-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), math.gcd(math.lcm(12, 18), 60))
D.assert_mcq(A(2), "".join(l for l, s in zip("ABCD", ([1, 2, 4, 6], [1, 2, 3, 12, 18, 36], [1, 2, 3, 6, 12], [2, 3, 6, 12])) if divides(s).is_lattice()))
D.assert_nat(A(3), sum(bool(divisors(36).complements(x)) for x in divisors(36).e))
D.assert_msq(A(4), [l for l, n in zip("ABCD", (105, 24, 27, 26)) if divisors(n).boolean()])
D.assert_mcq(A(5), "B")
D.assert_nat(A(6), len(ways(1, 1, 1, 1).bad_triples()))
claims = [lambda L, a, b, c: L.glb(a, L.lub(a, b)) == a, lambda L, a, b, c: L.le(L.glb(a, b), L.lub(a, b)),
          lambda L, a, b, c: L.glb(a, L.lub(b, c)) == L.lub(L.glb(a, b), L.glb(a, c)), lambda L, a, b, c: L.lub(a, b) != b or L.glb(a, b) == a]
D.assert_msq(A(7), [l for l, f in zip("ABCD", claims) if all(f(L, *t) for L in sum(lattices.values(), []) for t in itertools.product(L.e, repeat=3))])
S8 = fz("1", "2", "3", "123")
more = [x for x in fz("", "12", "13", "23")]
D.assert_nat(A(8), min(k for k in range(5) for c in itertools.combinations(more, k) if inc(S8 + list(c)).is_lattice()))
F3 = functions(3, (0, 1, 2))
D.assert_nat(A(9), sum(bool(F3.complements(f)) for f in F3.e))
assert sort(N5) == (False, True, False)
D.assert_mcq(A(10), "D")
print("l4_02 OK: joins, meets, laws, shapes, complements, 11 PYQ keys and 10 practice answers")
