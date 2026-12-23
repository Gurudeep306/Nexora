"""Chapter 6: every trick and every past question's trick, where it works and where it is said to fail."""
import itertools as it
import math

from _examples06 import CROSSED, POSETS, SHAPES, completions, fewest_pairs
from _lib06 import DIAMOND, PENTAGON, Order, divides, divisors, from_pairs, is_partial, partitions, refines, sets, subsets
from _tricks import finish, proves

FACTORS = lambda n: next(([p] + FACTORS(n // p) for p in range(2, n + 1) if n % p == 0), [])
SQUARE = from_pairs("0<a<1 0<b<1")
transitive = lambda r: all((a, d) in r for a, b in r for c, d in r if b == c)
LATTICES = [o for some in SHAPES.values() for o in some if o.lattice()]
LATTICES += [q for n in (3, 4) for s in SHAPES[n] for q in [Order([*range(n), "0", "1"], lambda a, b: a == "0" or b == "1" or (a, b) in s.pairs)] if q.lattice()]


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("trick-loops-first", "cse-2006-cs-4", "cse-1993-ii-a-8-5")
def loops_first():
    """One missing loop refutes; |a − b| ≤ 1 has all loops and is no order; strict signs lose the loops, ≤ and ≥ keep them."""
    A = range(1, 6)
    near = {(a, b) for a in A for b in A if abs(a - b) <= 1}
    assert all((a, a) in near for a in A) and {(1, 2), (2, 3)} <= near and (1, 3) not in near and not is_partial(A, near)
    P = list(it.product(range(3), repeat=2))
    assert not any(p[0] + 1 <= p[0] for p in P) and not any(p[0] < p[0] and p[1] > p[1] for p in P)
    assert is_partial(P, {(p, q) for p in P for q in P if p[0] <= q[0] and p[1] >= q[1]})
    less = {(a, b) for a in A for b in A if a < b}
    assert not any((a, a) in less for a in A) and not any((b, a) in less for a, b in less)


@proves("trick-circle")
def circle():
    """No order on 4 elements has a circle; aa bb cc ab bc has none either and is no order."""
    names = range(4)
    for o in POSETS[4]:
        assert not any(all(o.lt(c[i], c[(i + 1) % k]) for i in range(k)) for k in (2, 3, 4) for c in it.permutations(names, k))
    assert not is_partial("abc", {tuple(p) for p in "aa bb cc ab bc".split()})


@proves("trick-prime-step", "cse-2002-b-52-b")
def prime_step():
    """a(b+1) + b(a+1) for pᵃqᵇ; 2 to 12 in {2, 3, 12}; n·2ⁿ⁻¹ for subsets, and a line of 2 edges without {a}."""
    for a, b in it.product(range(4), repeat=2):
        o = divisors(2 ** a * 3 ** b)
        assert len(o.covers()) == a * (b + 1) + b * (a + 1) and all(len(FACTORS(y // x)) == 1 for x, y in o.covers())
    assert len(divisors(12).covers()) == 7 and (2, 12) in divides([2, 3, 12]).covers()
    assert [(len(subsets(range(n)).names), len(subsets(range(n)).covers())) for n in (1, 2, 3, 4)] == [(2 ** n, n * 2 ** (n - 1)) for n in (1, 2, 3, 4)]
    o = sets("∅ b ab")
    assert o.total() and len(o.covers()) == 2


def keep(o, x, line):
    kept = []
    for y in line:
        if o.lt(x, y) and not any(o.lt(k, y) for k in kept):
            kept.append(y)
    return kept


@proves("trick-keep-smallest", "cse-1996-a-2")
def keep_smallest():
    """Keeping new multiples gives the edges, in every order of 4 and for sets of numbers; largest first goes wrong. 4 edges, 9 pairs."""
    for o in [*SHAPES[4], divides([2, 4, 5, 10, 12, 20, 25]), divides(range(1, 25))]:
        line = sorted(o.names, key=lambda y: len(o.lower(y)))
        assert {(x, y) for x in o.names for y in keep(o, x, line)} == set(o.covers())
    o = divides([2, 4, 6, 8, 12])
    assert keep(o, 2, o.names) == [4, 6] and 12 in keep(o, 2, [12, 8, 6, 4])
    o = divides([2, 3, 6, 12, 24])
    assert o.covers() == [(2, 6), (3, 6), (6, 12), (12, 24)] and len(o.strict()) == 9


@proves("trick-one-bad-place", "it-2007-cs-23")
def one_bad_place():
    """101, 22 fail at the first place, 22, 101 at the last; the dictionary order ignores a later place."""
    bad = lambda a, b: [i for i, (x, y) in enumerate(zip(str(a).zfill(4), str(b).zfill(4))) if x > y]
    assert bad(2413, 1999) == [0] and bad(101, 22) == [1] and bad(22, 101) == [2, 3] and bad(145, 265) == [] == bad(0, 153)
    assert (1, 2) < (2, 0) and 2 > 0


@proves("cse-1997-b-58-b")
def classes():
    """≤ on the classes is an order for each reflexive transitive relation on 3 elements; without transitivity it need not be."""
    names, loops = "abc", {(a, a) for a in "abc"}

    def on_classes(r):
        E = {(a, b) for a, b in r if (b, a) in r}
        cls = {a: frozenset(b for b in names if (a, b) in E) for a in names}
        return cls, {(cls[a], cls[b]) for a, b in r}

    free = [(a, b) for a in names for b in names if a != b]
    for k in range(7):
        for some in it.combinations(free, k):
            r = loops | set(some)
            if transitive(r):
                cls, order = on_classes(r)
                assert is_partial(set(cls.values()), order)
                assert all((x, y) in r for a, b in r for x in cls[a] for y in cls[b])
    cls, order = on_classes(loops | {("a", "b"), ("b", "c")})
    assert len(set(cls.values())) == 3 and not is_partial(set(cls.values()), order) and (cls["a"], cls["c"]) not in order


@proves("cse-2007-cs-26", "cse-1998-b-63-c")
def four_partitions():
    """The ends are ends for every partition; the middle two cross; ab|c|d and abc|d make a line; Π1 and Π4 alone have no ends."""
    part = lambda text: tuple(sorted(tuple(b) for b in text.split("|")))
    fine, coarse = part("a|b|c|d"), part("abcd")
    assert all(refines(fine, p) and refines(p, coarse) for p in partitions("abcd"))
    assert not refines(part("ab|cd"), part("abc|d")) and not refines(part("abc|d"), part("ab|cd")) and refines(part("ab|c|d"), part("abc|d"))
    o = Order([part("ab|cd"), part("abc|d")], refines)
    assert o.least() is None is o.greatest()


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("trick-one-minimal")
def one_minimal():
    """True in every order with up to 4 elements. In ℤ with one loose element, only the loose one is minimal."""
    for some in SHAPES.values():
        for o in some:
            assert (len(o.minimal()) == 1) == (o.least() is not None) and (len(o.maximal()) == 1) == (o.greatest() is not None)
    # ℤ ∪ {x}: each integer n has n − 1 below it, and x compares with no integer, so x is minimal and not least.
    window = Order([*range(-5, 5), "x"], lambda a, b: a == b or ("x" not in (a, b) and a <= b))
    assert window.minimal() == [-5, "x"]  # −5 only because the window ends there
    assert divides([2, 3, 4, 9]).minimal() == [2, 3]


@proves("trick-flow", "cse-2003-cs-31")
def flow():
    """An option is possible exactly when it keeps the forced values; with c only maximal, D has nothing to check."""
    for o in SHAPES[4]:
        ups = o.up_sets()
        for t, f in it.permutations(o.names, 2):
            fits = [s for s in ups if t in s and f not in s]
            forced_t, forced_f = set(o.upper(t)), set(o.lower(f))
            assert bool(fits) == (not forced_t & forced_f)
            for x in o.names if fits else []:
                assert all(x in s for s in fits) == (x in forced_t) and all(x not in s for s in fits) == (x in forced_f)
    o = from_pairs("ac b")
    assert "c" in o.maximal() and o.greatest() is None and o.upper("a", "b") == []


@proves("cse-2014-2-cs-50")
def extreme_sets():
    """Smallest or largest element decides: ∅ and S are the ends. Without a minimum two sets need not compare."""
    for n in range(1, 5):
        S = subsets(range(n)).names
        for first in (min, max):
            o = Order(S, lambda U, V: U == V or first(U ^ V) in U)
            assert o.total() and o.least() == set(range(n)) and o.greatest() == frozenset()
    # All integers against ∅: the difference is ℤ, and n − 1 is always smaller than n.
    assert all(n - 1 < n for n in range(-50, 50))


@proves("trick-chain-primes")
def chain_primes():
    """Height of the divisors of n = prime factors + 1; {2, 3, 12} has height 2."""
    for n in range(2, 61):
        assert divisors(n).height() == len(FACTORS(n)) + 1
    assert len(FACTORS(72)) + 1 == 6 and divisors(72).chain([1, 2, 4, 8, 24, 72]) and divides([2, 3, 12]).height() == 2 and len(FACTORS(12)) + 1 == 4


@proves("trick-match-cover", "cse-1991-a-1-xiv")
def levels_and_covers():
    """Height = fewest antichains and width = fewest chains, in every order up to 4; levels are antichains; 1 to 10 gives 5 and 5."""
    differ = False
    for o in [o for some in SHAPES.values() for o in some]:
        assert o.height() == o.fewest(o.antichain) and o.width() == o.fewest(o.chain)
        level = {x: o.sub(o.lower(x)).height() for x in o.names}
        assert all(level[a] < level[b] for a, b in o.strict()) and max(level.values()) == o.height()
        differ |= o.height() != o.width()
    assert differ
    o = divides(range(1, 11))
    assert o.antichain([6, 7, 8, 9, 10]) and o.fewest(o.chain) == 5


@proves("it-2005-cs-32")
def nested_sets():
    """At most n + 1 nested sets; at most 2ⁿ⁻¹ sets that meet in pairs."""
    for n in (1, 2, 3, 4):
        S = subsets(range(n))
        assert S.height() == n + 1
        assert len([s for s in S.names if 0 in s]) == 2 ** (n - 1)
        if n < 4:
            every = [f for k in range(len(S.names) + 1) for f in it.combinations(S.names, k) if all(a & b for a, b in it.combinations(f, 2)) and frozenset() not in f]
            assert max(map(len, every)) == 2 ** (n - 1)


def forest_formula(o):
    return math.factorial(len(o.names)) / math.prod(len(o.upper(x)) for x in o.names)


@proves("trick-forest", "cse-2024-2-cs-24")
def forest():
    """n! over the sizes is right for every order in which no element covers two; else it can fail."""
    for some in SHAPES.values():
        for o in some:
            if all(sum(b == x for _, b in o.covers()) <= 1 for x in o.names):
                assert forest_formula(o) == len(o.orders())
    v = from_pairs("ac bc")
    assert forest_formula(v) == 1.5 and len(v.orders()) == 2
    o = from_pairs("ab ac cd")
    assert forest_formula(o) == 3 == math.factorial(4) / (4 * 2) == len(o.orders())
    o = from_pairs("12 32 34")
    w = o.orders()
    assert o.minimal() == ["1", "3"] and [sum(x[0] == s for x in w) for s in "13"] == [2, 3] and forest_formula(o) == 4 == 24 / (2 * 3)


@proves("trick-pieces")
def pieces():
    """Counts of separate pieces are multiplied by C(k+m, k)."""
    for p, q in it.product(SHAPES[2] + SHAPES[3], SHAPES[2]):
        k, m = len(p.names), len(q.names)
        both = Order([("p", x) for x in p.names] + [("q", x) for x in q.names], lambda a, b: a[0] == b[0] and (p if a[0] == "p" else q).le(a[1], b[1]))
        assert len(both.orders()) == len(p.orders()) * len(q.orders()) * math.comb(k + m, k)
    count = lambda t: len(from_pairs(t).orders())
    assert count("ab cd") == 6 and count("ab cd bd") == 3 and count("a<b<c d<e<f") == 20


@proves("cse-1997-a-41")
def middle_is_free():
    """n! with free middles; half of it with one more pair."""
    for n in (2, 3, 4):
        text = " ".join(f"x{c} {c}y" for c in "abcd"[:n])
        assert len(from_pairs(text).orders()) == math.factorial(n) and len(from_pairs(text + " ab").orders()) == math.factorial(n) // 2


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("trick-lcm", "cse-1992-b-14-b")
def lcm_gcd():
    """If the lcm (gcd) is in the set, it is the join (meet): tried on every set of divisors of 24. 12 instead of 6; none."""
    D = [1, 2, 3, 4, 6, 8, 12, 24]
    for k in range(2, 9):
        for s in it.combinations(D, k):
            o = divides(s)
            for a, b in it.combinations(s, 2):
                assert math.lcm(a, b) not in s or o.join(a, b) == math.lcm(a, b)
                assert math.gcd(a, b) not in s or o.meet(a, b) == math.gcd(a, b)
    assert divides([1, 2, 3, 12]).join(2, 3) == 12 and divides([1, 2, 3]).join(2, 3) is None
    assert divisors(60).join(12, 10) == 60 and divisors(60).meet(12, 10) == 2
    assert all(math.lcm(a, b) in D and math.gcd(a, b) in D for a in D for b in D) and math.lcm(4, 6) == 12
    assert all(math.gcd(1, x) != 24 for x in D)


@proves("trick-comparable")
def comparable():
    """a ≤ b gives join b and meet a in every order; a pair that does not compare never joins in one of the two."""
    for some in SHAPES.values():
        for o in some:
            for a, b in it.product(o.names, repeat=2):
                if o.le(a, b):
                    assert o.join(a, b) == b and o.meet(a, b) == a
                elif not o.le(b, a):
                    assert o.join(a, b) not in (a, b) and o.meet(a, b) not in (a, b)
    assert divisors(24).join(4, 12) == 12


@proves("trick-crossed", "it-2008-it-28", "cse-2017-2-cs-21")
def crossed():
    """A crossed square with nothing between has no join; a middle element repairs it; the four drawings; 0 pairs against 1."""
    for o in SHAPES[4] + [CROSSED]:
        for a, b in o.apart():
            for c, d in o.apart():
                if all(o.lt(x, y) for x in (a, b) for y in (c, d)) and not any(all(o.lt(x, m) for x in (a, b)) and all(o.lt(m, y) for y in (c, d)) for m in o.names):
                    assert o.join(a, b) is None and o.meet(c, d) is None
    assert from_pairs("ac ad bc bd").join("a", "b") is None
    o = from_pairs("0<a<x<c<1 0<b<x<d<1")
    assert o.lattice() and o.join("a", "b") == "x" == o.meet("c", "d")
    two = from_pairs("0<a<1 0<b<1 i<a i<b")
    assert two.minimal() == ["0", "i"] and not two.lattice() and SQUARE.lattice() and PENTAGON.lattice()
    o = from_pairs("a<b<c<e a<d<e")
    assert o.apart() == [("b", "d"), ("c", "d")] and all((o.join(*p), o.meet(*p)) == ("e", "a") for p in o.apart())
    assert fewest_pairs(CROSSED) == 1


@proves("trick-top-meets", "cse-2004-cs-73")
def top_and_meets():
    """Finite, a top and all meets: a lattice, in every order up to 4 and every family of subsets of a 3-element set. {1, 3} for closure."""
    some = [o for k in SHAPES.values() for o in k]
    S = subsets("abc").names
    some += [Order(f, lambda a, b: a <= b) for k in range(1, 9) for f in it.combinations(S, k)]
    for o in some:
        if o.greatest() is not None and all(o.meet(a, b) is not None for a, b in it.combinations(o.names, 2)):
            assert o.lattice()
            assert all(o.join(a, b) == o.meet(*o.upper(a, b)) for a, b in it.combinations(o.names, 2))
    for k in range(1, 9):
        for f in it.combinations(S, k):
            if frozenset("abc") in f and all(a & b in f for a in f for b in f):
                assert Order(f, lambda a, b: a <= b).lattice()
    # a, b under c1 > c2 > …: cut off after k steps, a ∨ b is the last c, so it moves down with every step and has no limit in the set.
    for k in (2, 3, 4):
        o = Order(["0", "a", "b", *range(k)], lambda x, y: x == y or x == "0" or (x in ("a", "b") and isinstance(y, int)) or (isinstance(x, int) and isinstance(y, int) and x >= y))
        assert o.join("a", "b") == k - 1 and o.greatest() == 0 and o.meet("a", "b") == "0"
    k, good = completions(sets("12 123 135 124 12345"), subsets("12345").names, 1)
    assert {frozenset("1")} in good and frozenset("123") & frozenset("135") == set("13")


@proves("cse-1994-a-2-9")
def few_elements():
    """1, 1, 1, 2 lattices; with 5 every arrangement between two ends works, with 6 one fails."""
    ends = lambda s, n: Order([*range(n), "0", "1"], lambda a, b: a == "0" or b == "1" or (a, b) in s.pairs)
    assert [sum(o.lattice() for o in SHAPES[n]) for n in (1, 2, 3, 4)] == [1, 1, 1, 2]
    assert all(ends(s, n).lattice() for n in (1, 2, 3) for s in SHAPES[n])
    bad = [s for s in SHAPES[4] if not ends(s, 4).lattice()]
    assert len(bad) == 1 and ends(bad[0], 4).same_shape(CROSSED)


@proves("cse-1999-a-28")
def forced_or_not():
    """A line of three is a lattice and no Boolean algebra; a square is one."""
    o = divides([1, 2, 4])
    assert o.lattice() and not o.boolean() and SQUARE.boolean()


@proves("trick-add")
def ends_then_squares():
    """∅ and one top for {a}, {b}; {a, b} only when unions must stay inside."""
    k, good = completions(sets("a b"), subsets("abc").names, 2)
    assert k == 2 and {frozenset(), frozenset("ab")} in good and {frozenset(), frozenset("abc")} in good and all(frozenset() in g for g in good)
    o = sets("∅ a b abc")
    assert o.lattice() and frozenset("ab") not in o.names and sets("∅ a b ab abc").lattice()
    k, good = completions(sets("a b abc"), subsets("abc").names, 1)
    assert k == 1 and good == [{frozenset()}]


@proves("trick-dual")
def dual():
    """The dual of a lattice is one, with join and meet swapped; in 0 < a < b, c < 1 the top is a join of smaller ones, 0 no such meet."""
    for o in LATTICES:
        d = o.dual()
        assert d.lattice() and all(d.join(a, b) == o.meet(a, b) for a in o.names for b in o.names)
        assert all(o.join(x, o.meet(x, y)) == x == o.meet(x, o.join(x, y)) for x in o.names for y in o.names)
    o = from_pairs("0<a<b<1 a<c<1")
    assert o.lattice() and o.join("b", "c") == "1" and not any(o.meet(x, y) == "0" for x in o.names for y in o.names if "0" not in (x, y))


@proves("trick-two-lattices")
def two_lattices():
    """The diamond breaks the distributive law at a, b, c (a against 0) and never with x = 0."""
    o = DIAMOND
    left, right = lambda x, y, z: o.meet(x, o.join(y, z)), lambda x, y, z: o.join(o.meet(x, y), o.meet(x, z))
    assert (left("a", "b", "c"), right("a", "b", "c")) == ("a", "0") and all(left("0", y, z) == right("0", y, z) for y in o.names for z in o.names)
    assert PENTAGON.failing()


# ── Lesson 4 ────────────────────────────────────────────────────────────────
@proves("trick-same-results", "cse-2005-cs-9", "cse-2015-1-cs-34")
def same_results():
    """Twins exist exactly when the law fails, in every lattice with up to 6 elements; one agreeing result is not enough; 6 and 2 failures."""
    for o in LATTICES:
        assert bool(o.twins()) == (not o.distributive())
        assert o.distributive() or any(o.sublattice(s) and o.sub(s).same_shape(k) for s in it.combinations(o.names, 5) for k in (PENTAGON, DIAMOND))
        assert not o.distributive() or all(len(o.complements(x)) <= 1 for x in o.names)
    s = subsets("ab")
    a, b, ab = frozenset("a"), frozenset("b"), frozenset("ab")
    assert s.join(a, b) == s.join(a, ab) and s.distributive()
    assert (DIAMOND.join("a", "b"), DIAMOND.meet("a", "b")) == (DIAMOND.join("a", "c"), DIAMOND.meet("a", "c")) and SQUARE.boolean()
    law = lambda o: sum(o.join(x, o.meet(y, z)) != o.meet(o.join(x, y), o.join(x, z)) for x, y, z in it.product(o.names, repeat=3))
    assert law(DIAMOND) == 6 and law(PENTAGON) == 2
    for x, y, z in it.product(DIAMOND.names, repeat=3):
        if any(DIAMOND.comparable(p, q) for p, q in ((x, y), (y, z), (x, z))):
            assert DIAMOND.join(x, DIAMOND.meet(y, z)) == DIAMOND.meet(DIAMOND.join(x, y), DIAMOND.join(x, z))


@proves("trick-dist-sight")
def at_sight():
    """Lines, all subsets, all divisors, and every sublattice of them; {1, 2, 3, 5, 30} is the diamond."""
    assert all(divisors(n).distributive() for n in range(1, 73)) and all(subsets(range(n)).distributive() for n in range(4))
    assert all(o.distributive() for o in LATTICES if o.total())
    s = subsets("abc")
    for k in range(1, 9):
        for part in it.combinations(s.names, k):
            assert not s.sublattice(part) or s.sub(part).distributive()
    assert divides([1, 2, 3, 5, 30]).same_shape(DIAMOND)


@proves("trick-skip-comparable", "cse-1997-a-18")
def skip_comparable():
    """No complement ever compares, except top with bottom; three lines; an edge from e to c leaves only g."""
    for o in LATTICES:
        for x in o.names:
            if x not in (o.least(), o.greatest()):
                assert not any(o.comparable(x, y) for y in o.complements(x))
        assert o.greatest() in o.complements(o.least()) and (not o.total() or all(not o.complements(x) for x in o.names if x not in (o.least(), o.greatest())))
    o = from_pairs("f<e<b<a f<g<a f<d<c<a")
    assert [x for x in o.names if not o.comparable(x, "e")] == ["c", "d", "g"] == o.complements("e")
    o = from_pairs("f<e<b<a f<g<a f<d<c<a e<c")
    assert o.lattice() and o.join("e", "d") == "c" and o.complements("e") == ["g"]


@proves("trick-gcd-one", "trick-square", "trick-power-two")
def divisors_of_n():
    """d has the complement n/d or none; Boolean exactly without a square factor, and then a power of 2 in size."""
    for n in range(1, 101):
        o = divisors(n)
        for d in o.names:
            assert o.complements(d) == ([n // d] if math.gcd(d, n // d) == 1 else [])
        square = any(n % (k * k) == 0 for k in range(2, 11))
        assert o.boolean() == (not square) and (not o.boolean() or math.log2(len(o.names)).is_integer())
    o = divides([1, 2, 3, 5, 30])
    assert o.complements(2) == [3, 5]
    assert divides([1, 4, 9, 36]).boolean() and divisors(70).boolean() and not divisors(45).boolean()
    assert len(divisors(24).names) == 8 and not divisors(24).complements(2) and len(divisors(12).names) == 6
    assert all(math.log2(len(o.names)).is_integer() for o in LATTICES if o.boolean())


@proves("cse-2025-2-cs-32")
def functions():
    """At every x: the order of subsets. At some x: not transitive."""
    F = list(it.product((0, 1), repeat=3))
    assert Order(F, lambda f, g: all(a <= b for a, b in zip(f, g))).same_shape(subsets("abc"))
    some = lambda f, g: any(a <= b for a, b in zip(f, g))
    assert some((1, 1), (1, 0)) and some((1, 0), (0, 0)) and not some((1, 1), (0, 0))


finish("06-posets-lattices")
