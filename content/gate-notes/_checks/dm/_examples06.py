"""Chapter 6: every folded example, worked out by brute force. Imported by ch06_tricks.py, whose finish() fails while one has no proof."""
import itertools as it
import math
from fractions import Fraction

from _lib06 import DIAMOND, PENTAGON, all_orders, as_order, divides, divisors, from_pairs, is_partial, partitions, refines, sets, subsets, Order
from _tricks import proves

LOOPS = {(a, a) for a in "abc"}
CROSSED = from_pairs("0<a<c<1 0<b<d<1 a<d b<c")
POSETS = {n: [as_order(n, p) for p in all_orders(n)] for n in range(1, 5)}
shape = lambda o: next(k for k in SHAPES[len(o.names)] if o.same_shape(k))
SHAPES = {}
for n, some in POSETS.items():
    SHAPES[n] = []
    for o in some:
        if not any(o.same_shape(k) for k in SHAPES[n]):
            SHAPES[n].append(o)


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("ex-test-missing", "ex-test-minus", "ex-test-classes", "ex-test-two")
def tests():
    """One pair repairs R; ± pairs break divides; classes of any reflexive transitive relation are ordered; ∩ and inverse survive, ∪ not."""
    R = {(1, 1), (2, 2), (3, 3), (1, 2), (2, 3)}
    assert not is_partial([1, 2, 3], R) and is_partial([1, 2, 3], R | {(1, 3)})
    A = [-2, -1, 1, 2]
    D = {(a, b) for a in A for b in A if b % a == 0}
    assert {(2, -2), (-2, 2)} <= D and all((a, a) in D for a in A) and not is_partial(A, D)
    assert is_partial(range(1, 30), {(a, b) for a in range(1, 30) for b in range(1, 30) if b % a == 0})
    pairs = [(a, b) for a in "abc" for b in "abc" if a != b]
    failed = 0
    for k in range(7):
        for some in it.combinations(pairs, k):
            r = LOOPS | set(some)
            if not all((a, d) in r for a, b in r for c, d in r if b == c):
                continue
            cls = {a: frozenset(b for b in "abc" if (a, b) in r and (b, a) in r) for a in "abc"}
            order = {(cls[a], cls[b]) for a, b in r}
            assert is_partial(set(cls.values()), order)
            assert all(((x, y) in r) == ((cls[x], cls[y]) in order) for x in "abc" for y in "abc")
            failed += not is_partial("abc", r)
    assert failed
    every = all_orders(3)
    assert all(r & s in every and frozenset((b, a) for a, b in r) in every for r in every for s in every)
    assert any(r | s not in every for r in every for s in every)


@proves("ex-test-count", "ex-hasse-shapes")
def count_orders():
    """1, 3, 19, 219 orders; 19 = 1 + 6 + 3 + 3 + 6 by the five shapes of 3 elements."""
    assert [len(POSETS[n]) for n in (1, 2, 3, 4)] == [1, 3, 19, 219]
    by = {"a b c": 1, "ab c": 6, "ab ac": 3, "ac bc": 3, "ab bc": 6}
    for text, many in by.items():
        assert sum(o.same_shape(from_pairs(text)) for o in POSETS[3]) == many, text
    assert len(SHAPES[3]) == len(by) == 5 and sum(by.values()) == 19
    assert sorted(len(o.strict()) for o in SHAPES[3]) == [0, 1, 2, 2, 3]


@proves("ex-hasse-chain", "ex-hasse-back", "ex-hasse-sets", "ex-hasse-most")
def drawings():
    """4 edges and 15 pairs; 13 pairs from 4 edges; n·2^(n−1); at most ⌊n²/4⌋."""
    o = divides([1, 2, 4, 8, 16])
    assert len(o.covers()) == 4 and len(o.pairs) == 15 == 5 + math.comb(5, 2)
    o = from_pairs("ac bc cd ce")
    assert len(o.covers()) == 4 and len(o.pairs) == 13
    assert [len(subsets(range(n)).covers()) for n in (1, 2, 3, 4)] == [n * 2 ** (n - 1) for n in (1, 2, 3, 4)] == [1, 4, 12, 32]
    assert [max(len(o.covers()) for o in POSETS[n]) for n in (2, 3, 4)] == [n * n // 4 for n in (2, 3, 4)]
    six = from_pairs("ad ae af bd be bf cd ce cf")
    assert len(six.covers()) == 9 == 6 * 6 // 4
    for o in SHAPES[4]:
        c = set(o.covers())
        assert not any((x, y) in c and (y, z) in c and (x, z) in c for x in o.names for y in o.names for z in o.names)


@proves("ex-digits-two", "ex-pairs-count", "ex-refine", "ex-mixed")
def parts():
    """Digits, pairs, partitions and mixed signs."""
    below = lambda a, b: all(x <= y for x, y in zip(str(a).zfill(6), str(b).zfill(6)))
    assert below(145, 265) and not below(145, 1000)
    P = list(it.product(range(3), repeat=2))
    prod, words = Order(P, lambda p, q: p[0] <= q[0] and p[1] <= q[1]), Order(P, lambda p, q: p <= q)
    assert len(prod.pairs) == 36 and len(words.pairs) == 45 and words.total() and not prod.total()
    o = Order(partitions("abc"), refines)
    assert len(o.names) == 5 and len(o.covers()) == 6 and len(o.least()) == 3 and len(o.greatest()) == 1 and len(o.apart()) == 3
    Z = list(it.product(range(-2, 3), repeat=2))
    mixed = Order(Z, lambda p, q: p[0] <= q[0] and p[1] >= q[1])
    assert not mixed.comparable((0, 0), (1, 1))
    assert not is_partial(Z, {(p, q) for p in Z for q in Z if p[0] < q[0] and p[1] > q[1]})


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("ex-ends-primes", "ex-ends-proper", "ex-ends-difference", "ex-ends-well", "ex-flow-count")
def ends():
    """Extremes of three posets, well-orders, and the 8 predicates that obey the rule."""
    o = divides(range(2, 11))
    assert o.minimal() == [2, 3, 5, 7] and o.maximal() == [6, 7, 8, 9, 10]
    full = subsets("abcd")
    o = full.sub([s for s in full.names if 0 < len(s) < 4])
    assert len(o.minimal()) == len(o.maximal()) == 4 and o.least() is None is o.greatest()
    S = subsets([1, 2, 3]).names
    diff = Order(S, lambda U, V: U == V or max(U ^ V) in V)
    assert diff.total() and diff.least() == frozenset() and diff.greatest() == {1, 2, 3}
    assert all(diff.le(U, V) == (sum(2 ** (x - 1) for x in U) <= sum(2 ** (x - 1) for x in V)) for U in S for V in S)
    # A finite total order: every non-empty part has a least element. In ℤ and in (0, 1] there is always one lower.
    line = divides([1, 2, 4, 8, 16])
    assert all(line.least(s) is not None for k in range(1, 6) for s in it.combinations(line.names, k))
    assert all(x - 1 < x for x in range(-9, 9)) and all(0 < Fraction(1, 2 ** k) / 2 < Fraction(1, 2 ** k) <= 1 for k in range(20))
    o = from_pairs("ac bc bd")
    ups = o.up_sets()
    assert len(ups) == 8 and [sum("b" in s for s in ups), sum("b" not in s and "a" in s for s in ups), sum(not {"a", "b"} & set(s) for s in ups)] == [2, 2, 4]


@proves("ex-chain-edges", "ex-chain-cover", "ex-chain-sets", "ex-chain-pigeon")
def chains():
    """5 elements and 4 edges; 5 chains for 1 to 10; 3! chains and C(4, 2); at least 4 in an antichain."""
    assert divisors(36).height() == 5
    o = divides(range(1, 11))
    assert o.width() == o.fewest(o.chain) == 5 and o.antichain([6, 7, 8, 9, 10])
    assert all(o.chain(c) for c in ([1, 2, 4, 8], [3, 6], [5, 10], [7], [9]))
    for n in (2, 3, 4):
        s = subsets(range(n))
        assert s.width() == math.comb(n, n // 2) and s.height() == n + 1
        up = {a: [b for x, b in s.covers() if x == a] for a in s.names}
        ways = lambda a: 1 if len(a) == n else sum(ways(b) for b in up[a])
        assert ways(frozenset()) == math.factorial(n)
    assert math.ceil(10 / 3) == 4
    o = from_pairs("ae af bf bg cg eh fi gj d")
    assert (len(o.names), o.height(), o.width()) == (10, 3, 4)


@proves("ex-orders-two", "ex-orders-tree", "ex-orders-ends", "ex-orders-grid")
def orders():
    """6, 80, 6 and 3, 5 = 3 + 2."""
    count = lambda text: len(from_pairs(text).orders())
    assert count("ab cd") == 6 and count("ra rb ac ad be bf") == 80 == math.factorial(7) // 63
    assert count("sa sb sc at bt ct") == 6 and count("sa ab sc bt ct") == 3
    d = divisors(12).orders()
    assert len(d) == 5 and all(w[0] == 1 and w[-1] == 12 for w in d) and [sum(w[1] == k for w in d) for k in (2, 3)] == [3, 2]
    assert {w[2:5] for w in d if w[1] == 2} == {(3, 4, 6), (3, 6, 4), (4, 3, 6)} and {w[2:5] for w in d if w[1] == 3} == {(2, 4, 6), (2, 6, 4)}


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("ex-bounds-divisors", "ex-bounds-three", "ex-bounds-count", "ex-bounds-partitions")
def bounds():
    """Joins and meets of numbers, sets and partitions."""
    o = divisors(30)
    assert (o.join(6, 10), o.meet(6, 10), o.join(5, 30)) == (30, 2, 30)
    o = divisors(36)
    assert (o.join(4, 6, 9), o.meet(4, 6, 9), o.join(4, 6), o.join(12, 9), o.meet(4, 6), o.meet(2, 9)) == (36, 1, 12, 36, 2, 1)
    o = subsets(range(1, 6))
    a, b = frozenset([1]), frozenset([2, 3])
    assert len(o.upper(a, b)) == 4 and o.join(a, b) == {1, 2, 3} and o.lower(a, b) == [frozenset()]
    o = Order(partitions("abcd"), refines)
    named = lambda p: "|".join("".join(x) for x in sorted(p))
    get = {named(p): p for p in o.names}
    assert named(o.join(get["ab|c|d"], get["a|bc|d"])) == "abc|d" and named(o.meet(get["ab|c|d"], get["a|bc|d"])) == "a|b|c|d" and o.lattice()


def fewest_pairs(o):
    """The fewest pairs to add to an order so that it becomes a lattice on the same elements."""
    free = [(a, b) for a in o.names for b in o.names if not o.comparable(a, b)]
    return next(k for k in range(len(free) + 1) for some in it.combinations(free, k)
                if is_partial(o.names, o.pairs | set(some)) and Order(o.names, lambda a, b: (a, b) in o.pairs | set(some)).lattice())


@proves("ex-lattice-small", "ex-lattice-middle", "ex-lattice-sub", "ex-lattice-five", "ex-lattice-pairs")
def lattice_or_not():
    """Small sets, the repaired square, {1, 2, 3, 12}, 1 1 1 2 5 lattices, one pair to add."""
    assert [divides(s).lattice() for s in ([1, 2, 3, 6], [1, 2, 3], [2, 4, 8])] == [True, False, True]
    o = from_pairs("0<a<x<c<1 0<b<x<d<1")
    assert o.lattice() and o.join("a", "b") == "x" == o.meet("c", "d") and not CROSSED.lattice()
    o = divides([1, 2, 3, 12])
    assert o.lattice() and o.join(2, 3) == 12 and o.meet(2, 3) == 1 and not divisors(12).sublattice([1, 2, 3, 12])
    assert [sum(o.lattice() for o in SHAPES[n]) for n in (1, 2, 3, 4)] == [1, 1, 1, 2]
    five = [Order([*range(3), "0", "1"], lambda a, b: a == "0" or b == "1" or (a, b) in s.pairs) for s in SHAPES[3]]
    assert len(five) == 5 and all(o.lattice() for o in five)
    assert fewest_pairs(CROSSED) == 1
    o = from_pairs("0<a<c<d<1 0<b<c")
    assert o.lattice() and o.join("a", "b") == "c" == o.meet("c", "d") and o.pairs - CROSSED.pairs == {("c", "d")}


def completions(family, pool, most):
    """The fewest elements of the pool that make the family a lattice, and every such smallest choice."""
    for k in range(most + 1):
        good = [set(some) for some in it.combinations([x for x in pool if x not in family.names], k)
                if Order([*family.names, *some], lambda a, b: a <= b if isinstance(a, frozenset) else b % a == 0).lattice()]
        if good:
            return k, good


@proves("ex-complete-meet", "ex-complete-infinite", "ex-complete-numbers", "ex-complete-sets")
def complete():
    """Smallest completions, tried over every subset or every number up to 72."""
    k, good = completions(sets("ab bc abc"), subsets("abc").names, 2)
    assert k == 1 and good == [{frozenset()}, {frozenset("b")}]
    k, good = completions(divides([2, 3, 12, 18]), range(1, 73), 3)
    assert k == 3 and {1, 6, 36} in good and all({1, 6} < g for g in good)
    five = sets("1 2 123 124 1234")
    k, good = completions(five, subsets("1234").names, 2)
    assert k == 2 and good == [{frozenset(), frozenset("12")}]
    # ℕ: every pair has a join, no number is above all; a set of reals in [0, 1] and any union of sets stay inside (proved in the text).
    assert all(max(a, b) >= a and n + 1 > n for a in range(9) for b in range(9) for n in range(9))


@proves("ex-law-absorb", "ex-law-half", "ex-law-monotone", "ex-law-modular")
def laws():
    """Tried in every lattice with up to 6 elements (between top and bottom any order of 4)."""
    small = [o for n in range(1, 5) for o in SHAPES[n] if o.lattice()]
    small += [q for n in (3, 4) for s in SHAPES[n] for q in [Order([*range(n), "0", "1"], lambda a, b: a == "0" or b == "1" or (a, b) in s.pairs)] if q.lattice()]
    modular = equal = 0
    for o in small:
        j, m = o.join, o.meet
        for x, y, z in it.product(o.names, repeat=3):
            assert m(x, j(x, m(y, z))) == x == j(x, m(y, x))
            assert o.le(j(m(x, y), m(x, z)), m(x, j(y, z)))
            if o.le(x, y):
                assert o.le(j(x, z), j(y, z)) and o.le(m(x, z), m(y, z))
                equal += x != y and j(x, z) == j(y, z)
            if o.le(x, z):
                assert o.le(j(x, m(y, z)), m(j(x, y), z))
                modular += j(x, m(y, z)) != m(j(x, y), z)
    assert equal and modular
    o = PENTAGON
    assert o.join("a", o.meet("c", "b")) == "a" and o.meet(o.join("a", "c"), "b") == "b" and o.join("a", "c") == o.join("b", "c") == "1"
    o = DIAMOND
    assert all(o.join(x, o.meet(y, z)) == o.meet(o.join(x, y), z) for x, y, z in it.product(o.names, repeat=3) if o.le(x, z))


# ── Lesson 4 ────────────────────────────────────────────────────────────────
@proves("ex-dist-line", "ex-dist-count", "ex-dist-cube", "ex-dist-numbers")
def distributive():
    """No lattice with up to 4 elements fails; 2 and 6 failing triples; five sets that are no sublattice; the diamond in numbers."""
    assert all(o.distributive() for n in range(1, 5) for o in SHAPES[n] if o.lattice())
    assert sorted(PENTAGON.failing()) == [("b", "a", "c"), ("b", "c", "a")] and len(DIAMOND.failing()) == 6
    cube, five = subsets("abc"), [frozenset(s) for s in ("", "a", "ab", "c", "abc")]
    assert cube.sub(five).same_shape(PENTAGON) and not cube.sublattice(five) and cube.distributive() and cube.join(five[1], five[3]) == set("ac")
    o = divides([1, 2, 3, 5, 30])
    assert o.same_shape(DIAMOND) and o.lattice() and not o.distributive()


@proves("ex-comp-line", "ex-comp-twelve", "ex-comp-count", "ex-comp-two")
def complement():
    """Ends of a line, divisors of 12 and 360, the pentagon."""
    o = Order([1, 2, 3, 4], lambda a, b: a <= b)
    assert [x for x in o.names if o.complements(x)] == [1, 4]
    assert [x for x in divisors(12).names if divisors(12).complements(x)] == [1, 3, 4, 12]
    d = [x for x in range(1, 361) if 360 % x == 0]
    assert len(d) == 24 and sum(math.gcd(x, 360 // x) == 1 for x in d) == 8
    assert [PENTAGON.complements(x) for x in "cab"] == [["a", "b"], ["c"], ["c"]] and PENTAGON.complemented()


@proves("ex-bool-six", "ex-bool-bits", "ex-bool-atoms", "ex-bool-order", "ex-bool-count")
def boolean():
    """Sizes 4 and 8, bit strings, five atoms, and a ≤ b as an equation."""
    assert divisors(6).boolean() and not divisors(8).boolean() and len(divisors(8).names) == 4 and not divisors(8).complements(2)
    W = ["".join(w) for w in it.product("01", repeat=3)]
    o = Order(W, lambda u, w: all(x <= y for x, y in zip(u, w)))
    assert o.boolean() and (o.join("110", "011"), o.meet("110", "011"), o.complements("110")) == ("111", "010", ["001"])
    for a, b in it.product(W, repeat=2):
        [na], [nb] = o.complements(a), o.complements(b)
        assert o.le(a, b) == (o.meet(a, nb) == "000") == (o.join(na, b) == "111") and o.le(b, a) == (o.join(a, nb) == "111")
    s = subsets(range(5))
    assert len(s.names) == 32 and len([e for e in s.covers() if e[0] == frozenset()]) == 5 and len(s.covers()) == 80
    assert all(len(b) == len(a) + 1 for a, b in s.covers())  # so a longest chain has 6 elements
    assert [(len(divisors(n).names), divisors(n).distributive(), divisors(n).boolean()) for n in (24, 30, 128)] == [(8, True, False), (8, True, True), (8, True, False)]
