#!/usr/bin/env python3
"""Chapter 4, Relations: every worked example, trick, folded example and shortcut is worked out here,
where it works and where it is said to fail."""
import itertools
import math
from fractions import Fraction

import _figs04 as F
from _lib04 import *
from _tricks import finish, proves
from rellib import (all_relations, antisymmetric, asymmetric, bell, classes, compose, count_brute, count_formulas, equivalence,
                    equivalence_closure, from_partition, inverse, irreflexive, power, props, reflexive, reflexive_closure,
                    set_partitions, stirling2, symmetric, symmetric_closure, transitive, transitive_closure)

Z = range(-12, 13)
N = range(1, 13)
closed = lambda R, A: transitive_closure(R, A)[0]
F.in_step()

# ── 1. Properties ────────────────────────────────────────────────────────────────────────────────


@proves()
def worked_examples_of_lesson_1():
    """The three open examples, the traps and the table of six properties."""
    assert having(*rel("11 12 21 33", "123")) == {"symmetric"}
    R = by(Z, lambda a, b: a * b >= 0)
    assert having(R, Z) == {"reflexive", "symmetric"} and (1, 0) in R and (0, -1) in R and (1, -1) not in R
    assert always(lambda R, A: not (symmetric(R) and transitive(R) and all(any((a, b) in R for b in A) for a in A)) or reflexive(R, A))
    assert always(lambda R, A: asymmetric(R) == (antisymmetric(R) and irreflexive(R, A)))
    seen = {(symmetric(R), antisymmetric(R)) for R in all_relations(range(3))}
    assert len(seen) == 4  # both, one, the other, neither


@proves("trick-rows", "cse-1998-a-38")
def rows_inside_rows():
    """Transitive is: for (a, b) in R, row b lies in row a; for columns it is column a inside column b."""
    row = lambda R, a: {y for x, y in R if x == a}
    col = lambda R, b: {x for x, y in R if y == b}
    assert always(lambda R, A: transitive(R) == all(row(R, b) <= row(R, a) for a, b in R))
    assert always(lambda R, A: transitive(R) == all(col(R, a) <= col(R, b) for a, b in R))
    assert not always(lambda R, A: transitive(R) == all(col(R, b) <= col(R, a) for a, b in R))
    assert not transitive(rel("12 21")[0]) and row(rel("12 21")[0], "2") == {"1"} and row(rel("12 21")[0], "1") == {"2"}
    R, A = rel("11 21 22 23 24 31 32 33 34")
    assert ("4", "4") not in R and ("1", "1") in R and transitive(R)
    assert row(R, "1") == {"1"} and row(R, "1") <= row(R, "2") and row(R, "1") <= row(R, "3")


def sets_of_loops(n):
    return [frozenset((a, a) for a in c) for k in range(n + 1) for c in itertools.combinations(range(n), k)]


@proves("trick-both", "cse-2009-cs-4")
def symmetric_and_antisymmetric():
    """Only loops are left; with asymmetric only the empty relation."""
    assert always(lambda R, A: (symmetric(R) and antisymmetric(R)) == all(a == b for a, b in R))
    assert always(lambda R, A: (symmetric(R) and asymmetric(R)) == (not R))
    four = sets_of_loops(4)
    assert len(four) == 16 and max(map(len, four)) == 4 and all(symmetric(R) and antisymmetric(R) for R in four)
    assert having(*rel("xy xz zx zy")) & {"symmetric", "antisymmetric"} == set()
    assert symmetric(rel("aa")[0]) and antisymmetric(rel("aa")[0])


@proves("ex-loops")
def loops_only():
    """{(1,1),(2,2)} on {1,2,3} and on {1,2}."""
    assert having(*rel(F.ONLY_LOOPS)) == {"symmetric", "antisymmetric", "transitive"}
    assert having(rel("11 22")[0], "12") == {"reflexive", "symmetric", "antisymmetric", "transitive"}


@proves("ex-one")
def one_arrow():
    """A single arrow."""
    assert having(*rel(F.ONE_ARROW)) == {"irreflexive", "antisymmetric", "asymmetric", "transitive"}


@proves("ex-remove")
def remove_one_pair():
    """Only (a,b) or (b,a) can go."""
    R, A = rel(F.ALMOST)
    assert not transitive(R) and closed(R, A) - R == {("a", "a"), ("b", "b")}
    assert {p for p in R if transitive(R - {p})} == {("a", "b"), ("b", "a")}
    assert R - {("b", "a")} == rel(F.ALMOST_FIXED)[0]


@proves("ex-turn")
def the_inverse_keeps_all():
    """All six properties, for every relation on up to 3 elements."""
    assert always(lambda R, A: props(R, A) == props(inverse(R), A))
    assert inverse(rel(F.TURNED)[0]) == rel(F.TURNED_BACK)[0] and having(*rel(F.TURNED)) == {"antisymmetric", "transitive"}


@proves("trick-put-same", "cse-2015-3-cs-41")
def two_rewrites():
    """p - s = q - r, and the special element 0."""
    P = list(itertools.product(range(1, 5), repeat=2))
    R = by(P, lambda x, y: x[0] - y[1] == x[1] - y[0])
    assert having(R, P) & {"reflexive", "symmetric"} == {"symmetric"} and ((1, 2), (1, 2)) not in R and ((1, 1), (1, 1)) in R
    assert not reflexive(by(Z, lambda a, b: a * b > 0), Z)
    assert [a for a in Z if not a * a > 0] == [0]


@proves("trick-or", "cse-2016-2-cs-26")
def or_and_and():
    """The or loses transitive, the and keeps it, equality or both even keeps it."""
    P = list(itertools.product(range(0, 5), repeat=2))
    R = by(P, lambda x, y: x[0] <= y[0] or x[1] <= y[1])
    assert reflexive(R, P) and ((2, 2), (3, 1)) in R and ((3, 1), (1, 1)) in R and ((2, 2), (1, 1)) not in R
    assert transitive(by(P, lambda x, y: x[0] <= y[0] and x[1] <= y[1]))
    assert transitive(by(Z, lambda a, b: a == b or a % 2 == b % 2 == 0))
    two = [R for R in all_relations(range(2))] + [R for R in all_relations(range(3))]
    trans = [R for R in two if transitive(R)]
    assert all(transitive(R & S) for R in trans[:180] for S in trans[:180])


@proves("ex-odd")
def parity():
    """x + y odd."""
    assert having(by(Z, lambda a, b: (a + b) % 2 == 1), Z) == {"irreflexive", "symmetric"}


divides = lambda a, b: a != 0 and b % a == 0


@proves("ex-minus")
def divides_with_signs():
    """Antisymmetric on the positive integers, not on the non-zero ones."""
    assert having(by(N, divides), N) == {"reflexive", "antisymmetric", "transitive"}
    W = [z for z in Z if z]
    assert having(by(W, divides), W) == {"reflexive", "transitive"} and divides(2, -2) and divides(-2, 2)


@proves("ex-share", "cse-1996-a-27", "cse-2015-2-cs-16")
def sharing():
    """Sets that meet, sets that do not, numbers with a common divisor."""
    S = [frozenset(x) for x in ("", "a", "b", "ab")]
    assert having(by(S, lambda x, y: bool(x & y)), S) == {"symmetric"}
    assert reflexive(by(S[1:], lambda x, y: bool(x & y)), S[1:])
    T = [frozenset(x) for x in ((1,), (2,), (1, 2))]
    R = by(T, lambda x, y: not x & y)
    assert having(R, T) & {"reflexive", "symmetric", "transitive"} == {"symmetric"} and (T[0], T[1]) in R and (T[0], T[0]) not in R
    assert equivalence(by([frozenset()], lambda x, y: not x & y), [frozenset()])
    M = range(1, 31)
    R = by(M, lambda a, b: a != b and math.gcd(a, b) > 1)
    assert having(R, M) & {"reflexive", "symmetric", "transitive"} == {"symmetric"} and (2, 6) in R and (6, 3) in R and (2, 3) not in R
    R = by(M, lambda a, b: math.gcd(a, b) > 1)
    assert [a for a in M if (a, a) not in R] == [1]


@proves("ex-both")
def both_coordinates():
    """and with ≤, and with <."""
    P = list(itertools.product(range(4), repeat=2))
    assert having(by(P, lambda x, y: x[0] <= y[0] and x[1] <= y[1]), P) == {"reflexive", "antisymmetric", "transitive"}
    assert having(by(P, lambda x, y: x[0] < y[0] and x[1] < y[1]), P) == {"irreflexive", "antisymmetric", "asymmetric", "transitive"}


@proves("cse-1994-a-2-3")
def not_equal():
    """Symmetric only; on one element it is empty."""
    assert having(by(N, lambda a, b: a != b), N) == {"irreflexive", "symmetric"}
    assert having(by([1], lambda a, b: a != b), [1]) == set(SIX) - {"reflexive"}


@proves("trick-empty", "ex-empty", "cse-2002-a-42", "cse-1995-a-19", "cse-1999-b-51-1", "cse-1999-b-51-2")
def the_empty_relation():
    """It has every property except reflexive, and all six on the empty set. Loops exactly for the elements in some pair."""
    for n in (1, 2, 3):
        assert having(frozenset(), range(n)) == set(SIX) - {"reflexive"}
    assert having(frozenset(), []) == set(SIX)
    one = rel("11 2")
    assert symmetric(one[0]) and transitive(one[0]) and not reflexive(*one) and reflexive(one[0], "1")
    assert equivalence(frozenset(itertools.product("12", repeat=2)), "12")
    assert always(lambda R, A: not (symmetric(R) and transitive(R)) or all(((a, a) in R) == any(a in p for p in R) for a in A))


@proves("ex-stairs")
def two_do_not_give_the_third():
    """≤ and “at most 1 apart”."""
    assert rel(F.STAIRS)[0] == by("123", lambda a, b: a <= b)
    assert having(*rel(F.STAIRS)) & {"reflexive", "symmetric", "transitive"} == {"reflexive", "transitive"}
    near = by(range(1, 4), lambda a, b: abs(a - b) <= 1)
    assert having(near, range(1, 4)) & {"reflexive", "symmetric", "transitive"} == {"reflexive", "symmetric"}


@proves("ex-asym")
def irreflexive_and_transitive():
    """Then asymmetric, for every relation on up to 3 elements."""
    assert always(lambda R, A: not (irreflexive(R, A) and transitive(R)) or asymmetric(R))


@proves("ex-block")
def four_pairs_on_four():
    """6 relations, by listing all relations with 4 pairs."""
    P = list(itertools.product(range(4), repeat=2))
    good = [R for R in map(frozenset, itertools.combinations(P, 4)) if symmetric(R) and transitive(R)]
    assert len([R for R in good if not reflexive(R, range(4))]) == 6 == math.comb(4, 2) and len(good) == 7


# ── 2. Composition, powers, closures ─────────────────────────────────────────────────────────────

pairs = lambda text: rel(text)[0]


@proves("ex-order-back", "trick-in-out")
def the_two_orders():
    """S ∘ R and R ∘ S; journeys counted at the middle."""
    R, S = pairs("12 23"), pairs("21 33")
    assert compose(R, S) == pairs("11 23") and compose(S, R) == pairs("22")
    journeys = lambda R, S: sum(1 for a, b in R for c, d in S if b == c)
    at_middle = lambda R, S: sum(sum(b == m for _, b in R) * sum(c == m for c, _ in S) for m in {b for _, b in R})
    assert journeys(R, S) == at_middle(R, S) == 2 == len(compose(R, S))
    R, S = pairs("1p 1q 2q 3r"), pairs("px qx qy")
    assert journeys(R, S) == at_middle(R, S) == 5 and len(compose(R, S)) == 4


@proves("ex-bool")
def two_ways_one_pair():
    """4 pairs from 5 journeys."""
    R, S = pairs("1p 1q 2q"), pairs("px qx qy")
    assert compose(R, S) == pairs("1x 1y 2x 2y")
    assert sum(1 for a, b in R for c, d in S if b == c) == 5


@proves("ex-aunt")
def aunt():
    """On a small family: s is a sister of p, p is a parent of c, q is a sister of c."""
    sister, parent = pairs("sp qc"), pairs("pc pq")
    assert ("s", "c") in compose(sister, parent) and compose(parent, sister) == {("p", "c")}


@proves("ex-symsym")
def composition_of_symmetric():
    """Symmetric exactly when the two orders agree."""
    assert compose(pairs("12 21"), pairs("23 32")) == pairs("13")
    sym = [R for R in all_relations(range(3)) if symmetric(R)]
    assert all(symmetric(compose(R, S)) == (compose(R, S) == compose(S, R)) for R in sym for S in sym)


@proves("ex-inverse")
def there_and_back():
    """R⁻¹ ∘ R is symmetric; reflexive when every start has an arrow; an equivalence for a function."""
    A, B = "123", "pqr"
    cells = list(itertools.product(A, B))
    for mask in range(2 ** 9):
        R = frozenset(c for i, c in enumerate(cells) if mask >> i & 1)
        E = compose(R, inverse(R))
        assert symmetric(E) and reflexive(E, A) == ({a for a, _ in R} == set(A))
        if all(sum(x == a for x, _ in R) == 1 for a in A):
            assert equivalence(E, A)
    E = compose(pairs("1p 2p 2q 3q"), inverse(pairs("1p 2p 2q 3q")))
    assert ("1", "2") in E and ("2", "3") in E and ("1", "3") not in E
    assert compose(pairs("1p 2p 2q 3r"), inverse(pairs("1p 2p 2q 3r"))) == pairs("11 12 21 22 33")


@proves("trick-one-row", "it-2004-it-4")
def one_row_of_2004():
    """From 1 only (1, 2); the options differ there."""
    R1 = frozenset((x, y) for x in (1, 3, 5, 7) for y in (2, 4, 6, 8) if (x + y) % 3 == 0)
    R2 = frozenset((x, y) for x in (2, 4, 6, 8) for y in (1, 2, 3, 4) if (x + y) % 2 == 0 and (x + y) % 3)
    assert {y for x, y in R1 if x == 1} == {2, 8} and {y for x, y in R2 if x in (2, 8)} == {2}
    rows = {"A": {2, 4}, "B": {2, 3}, "C": {2}, "D": set()}
    assert [l for l, r in rows.items() if r == {c for a, c in compose(R1, R2) if a == 1}] == ["C"]


def arrows(nxt):
    return frozenset(nxt.items())


@proves("trick-lcm", "cse-1998-b-62-b")
def tail_and_lcm():
    """m = the longest tail (at least 1), n − m = the lcm, for every function on 5 elements; with two arrows out it fails."""
    for v in itertools.product(range(5), repeat=5):
        on = set(range(5))
        for _ in range(5):
            on = {v[x] for x in on}
        lengths, tails = [], []
        for x in range(5):
            y, t = x, 0
            while y not in on:
                y, t = v[y], t + 1
            tails.append(t)
            z, c = v[y], 1
            while z != y:
                z, c = v[z], c + 1
            lengths.append(c)
        m = max(1, *tails)
        assert first_repeat(arrows(dict(enumerate(v))), range(5)) == (m, m + math.lcm(*lengths))
    R, A = rel("ab bc ca de ef fg gh hd")
    assert first_repeat(R, A) == (1, 16)
    R, A = rel(F.TWO_CYCLES)
    assert first_repeat(R, A) == (5, 6)


@proves()
def worked_tail():
    """A chain of 3 arrows into a 4-cycle, and a 6-cycle: 3 and 15. The first figure too."""
    nxt = {0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 3, **{10 + i: 10 + (i + 1) % 6 for i in range(6)}}
    assert first_repeat(arrows(nxt), list(nxt)) == (3, 15)
    assert power(pairs("12"), 0, "12") == pairs("11 22")


@proves("trick-acyclic", "ex-chain")
def the_powers_die_out():
    """No cycle: empty after the longest path. A loop is in every power."""
    def longest(R, A):
        far = lambda a: max([0] + [1 + far(b) for x, b in R if x == a])
        return max(map(far, A))

    for R in all_relations(range(3)):
        A = range(3)
        if any(a == b for a, b in closed(R, A)):
            assert all(power(R, k, A) for k in range(1, 8))
        else:
            k = longest(R, A)
            assert not power(R, k + 1, A) and (k == 0 or power(R, k, A))
    P = powers(*rel(F.CHAIN), 5)
    assert P[2] == pairs("ac bd") and P[3] == pairs("ad") and not P[4] and not P[5]
    P = powers(*rel(F.ORDER4), 4)
    assert P[3] and not P[4]


@proves("ex-perm")
def permutation():
    """The identity comes first at 6."""
    R, A = rel("12 21 34 45 53")
    P = powers(R, A, 7)
    assert [k for k in range(1, 8) if P[k] == P[0]] == [6] and P[7] == R and P[5] == inverse(R)


@proves("ex-less")
def square_inside():
    """Transitive is R² ⊆ R; reflexive too gives equality."""
    R, A = rel(F.ORDER4)
    assert compose(R, R) == pairs("13 14 24") and compose(R, R) < R
    assert always(lambda R, A: transitive(R) == (compose(R, R) <= R))
    assert always(lambda R, A: not (transitive(R) and reflexive(R, A)) or compose(R, R) == R)


@proves("ex-branch")
def shared_element():
    """Back at a after every number of steps except 1; 8 pairs, then all 9."""
    R, A = rel(F.TWO_CYCLES)
    P = powers(R, A, 12)
    assert [k for k in range(1, 13) if ("a", "a") not in P[k]] == [1]
    assert len(P[4]) == 8 and all(len(p) == 9 for p in P[5:])


@proves()
def worked_closures():
    """6, 10 and 16 pairs."""
    R, A = rel("12 23 34")
    assert closed(R, A) == by(A, lambda a, b: a < b) and len(closed(R, A)) == 6
    assert closed(reflexive_closure(R, A), A) == by(A, lambda a, b: a <= b) and len(equivalence_closure(R, A)) == 16


@proves("trick-reach", "cse-2004-cs-24")
def reachable():
    """The closure is whom you reach; y = x + 1 closes to y > x."""
    assert always(lambda R, A: closed(R, A) == {(a, b) for a in A for b in reach(R, a)})
    A = range(9)
    R = by(A, lambda x, y: y == x + 1)
    assert closed(R, A) == by(A, lambda x, y: y > x)
    full = closed(reflexive_closure(R, A), A)
    assert full == by(A, lambda x, y: y >= x) and (0, 0) in full and (0, 1) in full
    assert {l for l, ok in dict(A=lambda x, y: y > x, B=lambda x, y: y >= x, C=lambda x, y: y < x, D=lambda x, y: y <= x).items() if ok(0, 0) and ok(0, 1)} == {"B"}


@proves("trick-pieces", "cse-2002-b-52-a")
def pieces_become_squares():
    """Σk² over the pieces, for every relation on up to 3 elements."""
    assert always(lambda R, A: len(equivalence_closure(R, A)) == sum(len(p) ** 2 for p in pieces(R, A)))
    R, A = rel("12 21 3")
    E = equivalence_closure(R, A)
    assert pieces(R, A) == [["1", "2"], ["3"]] and len(E) == 5 and E - R == pairs("11 22 33") and irreflexive(R, A)
    assert len(closed(*rel("12 23"))) == 3 and len(equivalence_closure(*rel("12 23"))) == 9


@proves("ex-sym")
def ways_back():
    """One pair."""
    R, _ = rel("11 12 23 32")
    assert symmetric_closure(R) - R == pairs("21")


@proves("ex-cycle")
def cycle_closes():
    """All nine."""
    assert len(closed(*rel(F.CYCLE))) == 9


@proves("ex-when")
def order_of_closures():
    """Shortcuts last. For every relation on up to 3 elements the order loops, ways back, shortcuts is right."""
    R, A = rel(F.MEET)
    late = symmetric_closure(closed(R, A))
    assert late - R == pairs("ba bc") and not transitive(late) and ("a", "c") not in late
    assert always(lambda R, A: equivalence(closed(symmetric_closure(reflexive_closure(R, A)), A), A))


@proves("ex-pieces")
def three_pieces():
    """14 pairs, 11 of them new."""
    R, A = rel(F.JOINED)
    E = equivalence_closure(R, A)
    assert pieces(R, A) == [["1", "2", "3"], ["4", "5"], ["6"]] and len(E) == 14 and len(E - R) == 11


@proves("ex-pass")
def passes():
    """Two passes with 3 new pairs each."""
    R, _ = rel(F.PATH5)
    new = []
    while compose(R, R) - R:
        new.append(len(compose(R, R) - R))
        R = R | compose(R, R)
    assert new == [3, 3]


# ── 3. Equivalence relations ─────────────────────────────────────────────────────────────────────

same = lambda A, f: by(A, lambda a, b: f(a) == f(b))


@proves()
def worked_examples_of_lesson_3():
    """Fractions, subsets by size, 5 + 3 + 2, modulo 4 and 6, dense; classes never overlap."""
    P = list(itertools.product(range(1, 7), repeat=2))
    assert by(P, lambda x, y: x[0] * y[1] == x[1] * y[0]) == same(P, lambda x: Fraction(*x))
    sizes = [len([s for s in itertools.product((0, 1), repeat=4) if sum(s) == k]) for k in range(5)]
    assert sizes == [1, 4, 6, 4, 1] and sum(sizes) == 16
    E = from_partition([range(5), range(5, 8), range(8, 10)])
    assert len(E) == 38 and len({frozenset(p) for p in E if p[0] != p[1]}) == 14
    A = range(24)
    R, S = same(A, lambda x: x % 4), same(A, lambda x: x % 6)
    assert len(classes(R & S, A)) == 12 and R & S == same(A, lambda x: x % 12)
    assert len(classes(equivalence_closure(R | S, A), A)) == 2
    assert (0, 4) in R and (4, 10) in S and (0, 10) not in R | S
    assert always(lambda R, A: not reflexive(R, A) or dense(R, A))
    D, A = rel("11 22 33 12 23")
    assert dense(D, A) and not transitive(D)
    assert always(lambda R, A: not equivalence(R, A) or all((a, b) in R or not ({x for x in A if (a, x) in R} & {x for x in A if (b, x) in R}) for a in A for b in A))


@proves("trick-same", "cse-2000-a-2-5", "cse-2026-2-cs-16")
def the_same_something():
    """Kernels of functions are equivalences, and every equivalence is one; the shared digit is not."""
    A = range(4)
    kernels = {same(A, lambda x: v[x]) for v in itertools.product(range(4), repeat=4)}
    assert kernels == set(equivalences(A)) and len(kernels) == 15
    assert by(Z, lambda a, b: (a + b) % 2 == 0) == same(Z, lambda a: a % 2) and len(classes(same(Z, lambda a: a % 2), Z)) == 2
    W = [z for z in Z if z]
    assert by(W, lambda a, b: a * b > 0) == same(W, lambda a: a > 0)
    digit = lambda a, b: bool(set(str(a)) & set(str(b)))
    assert digit(12, 23) and digit(23, 34) and not digit(12, 34)
    core = lambda n: next(n // (k * k) for k in range(n, 0, -1) if n % (k * k) == 0)
    square = lambda a, b: math.isqrt(a * b) ** 2 == a * b
    T = range(1, 11)
    assert by(T, square) == same(T, core) and square(1, 4)
    assert square(1, 0) and square(0, 2) and not square(1, 2)
    odd = by(Z, lambda a, b: (a + b) % 2 == 1)
    assert irreflexive(odd, Z)


@proves("trick-edge", "cse-2001-a-2")
def two_steps_too_far():
    """|a − b| ≤ 2 on the naturals and on {1, 2, 3}; the four relations of 2001."""
    near = lambda a, b: abs(a - b) <= 2
    assert near(1, 3) and near(3, 5) and not near(1, 5)
    assert equivalence(by(range(1, 4), near), range(1, 4))
    Q = [Fraction(p, q) for p in (-3, -2, -1, 1, 2, 3) for q in (1, 2, 3)]
    Q = sorted(set(Q))
    good = [equivalence(by(A, r), A) for A, r in ((Z, lambda a, b: (a + b) % 2 == 0), (Z, lambda a, b: (a + b) % 2 == 1), (Q, lambda a, b: a * b > 0), (range(9), near))]
    assert good == [True, False, True, False]


@proves("ex-negative", "cse-1992-b-15-b")
def remainders():
    """−1 is in [2] modulo 3 and in [4] modulo 5."""
    assert -1 % 3 == 2 and [x for x in range(-4, 6) if x % 3 == 2] == [-4, -1, 2, 5]
    for n, k in ((3, 3), (5, 5)):
        R = by(Z, lambda a, b: (a - b) % n == 0)
        assert equivalence(R, Z) and len(classes(R, Z)) == k and R == same(Z, lambda a: a % n)
    assert -1 % 5 == 4


@proves("ex-hidden")
def disguise():
    """x + 2y and x − y modulo 3."""
    assert by(Z, lambda x, y: (x + 2 * y) % 3 == 0) == same(Z, lambda x: x % 3)


@proves("ex-squares")
def squares():
    """Two classes."""
    R = by(Z, lambda x, y: (x * x - y * y) % 3 == 0)
    assert equivalence(R, Z) and len(classes(R, Z)) == 2 and {x for x in Z if (0, x) in R} == {x for x in Z if x % 3 == 0}


@proves("ex-both-rules")
def two_conditions():
    """Modulo 6."""
    R = by(Z, lambda x, y: (x + y) % 2 == 0 and (x - y) % 3 == 0)
    assert R == same(Z, lambda x: x % 6) and len(classes(R, Z)) == 6


@proves("trick-outputs", "cse-1996-b-56")
def count_the_outputs():
    """Classes = outputs used; functions with equal f(3)."""
    for v in itertools.product(range(3), repeat=4):
        assert len(classes(same(range(4), lambda x: v[x]), range(4))) == len(set(v))
    for fs, size in ((list(itertools.product(range(3), repeat=3)), 9), (list(itertools.permutations(range(3))), 2)):
        cs = classes(same(fs, lambda f: f[2]), fs)
        assert len(cs) == 3 and {len(c) for c in cs} == {size}


@proves("trick-choice")
def well_defined():
    """x mod 2 on classes modulo 4 is well-defined, x mod 3 is not."""
    ok = lambda n, g: all(g(x) == g(x + n) for x in Z)
    assert ok(4, lambda x: x % 2) and not ok(4, lambda x: x % 3) and (0 % 3, 4 % 3) == (0, 1)


@proves("ex-remainder-box", "ex-extreme", "cse-2023-cs-39")
def boxes_and_outputs():
    """F is always one-to-one, and onto exactly when f is."""
    B = range(3)
    for f in functions(range(4), B):
        boxes = {frozenset(x for x in f if f[x] == b) for b in f.values()}
        F_ = {box: {f[x] for x in box} for box in boxes}
        assert all(len(v) == 1 for v in F_.values())
        out = [min(v) for v in F_.values()]
        assert len(set(out)) == len(out) and (set(out) == set(B)) == (set(f.values()) == set(B))
        assert (len(boxes) == 1) == (len(set(f.values())) == 1) and (len(boxes) == 4) == (len(set(f.values())) == 4)
    assert classes(same(range(1, 7), lambda x: x % 2), range(1, 7)) == [[1, 3, 5], [2, 4, 6]]


@proves("ex-cycle-classes", "cse-1997-b-58-a")
def both_ways():
    """R ∩ R⁻¹ for every preorder on up to 3 elements; the or fails."""
    assert always(lambda R, A: not (reflexive(R, A) and transitive(R)) or equivalence(R & inverse(R), A))
    assert not always(lambda R, A: not (reflexive(R, A) and transitive(R)) or equivalence(R | inverse(R), A))
    R, A = rel("ab bc ca cd de ed")
    R = closed(reflexive_closure(R, A), A)
    assert classes(R & inverse(R), A) == [["a", "b", "c"], ["d", "e"]]


@proves("ex-divides")
def divide_each_other():
    """{n, −n}."""
    W = [z for z in Z if z]
    R = by(W, divides)
    assert all(sorted(c) == sorted({c[0], -c[0]}) and len(c) == 2 for c in classes(R & inverse(R), W))


sizes_of = lambda n: {tuple(sorted(map(len, p), reverse=True)) for p in set_partitions(range(n))}
total = lambda s: sum(k * k for k in s)


@proves("trick-parity")
def parity_of_the_pairs():
    """Same parity as n; 12 pairs on 4 elements do not exist."""
    assert all(total(s) % 2 == n % 2 for n in range(1, 9) for s in sizes_of(n))
    assert 12 not in {total(s) for s in sizes_of(4)} and 10 not in {total(s) for s in sizes_of(5)} and total((3, 1, 1)) == 11


@proves("trick-equal", "ex-extremes")
def equal_blocks():
    """Fewest with equal blocks, most with one large block."""
    for n in range(1, 10):
        for k in range(1, n + 1):
            all_ = [total(s) for s in sizes_of(n) if len(s) == k]
            q, r = divmod(n, k)
            assert min(all_) == r * (q + 1) ** 2 + (k - r) * q * q and max(all_) == (n - k + 1) ** 2 + k - 1
        assert (min(map(total, sizes_of(n))), max(map(total, sizes_of(n)))) == (n, n * n)
    ten = [total(s) for s in ((a, b, 10 - a - b) for a in range(1, 9) for b in range(1, 10 - a))]
    assert (min(ten), max(ten)) == (34, 66)
    assert {total(s) for s in sizes_of(5) if len(s) == 2} == {13, 17}


@proves("ex-two-one", "cse-1998-b-63-a", "cse-1998-b-63-b")
def listed_pairs():
    """5 pairs; 10 pairs with 4 loops and 3 lines."""
    assert from_partition(["12", "3"]) == pairs("11 12 21 22 33")
    E = from_partition(["abc", "d"])
    assert E == pairs("aa ab ac ba bb bc ca cb cc dd") and len({frozenset(p) for p in E if p[0] != p[1]}) == 3


@proves("ex-eleven")
def eleven():
    """Only 3 + 1 + 1."""
    assert {s: total(s) for s in ((4, 1), (3, 2), (3, 1, 1), (2, 2, 1))} == {(4, 1): 17, (3, 2): 13, (3, 1, 1): 11, (2, 2, 1): 9}
    assert [s for s in sizes_of(5) if total(s) == 11] == [(3, 1, 1)]


@proves("cse-2007-cs-2", "cse-1998-a-6")
def largest_and_smallest():
    """n² and n, by listing."""
    for n in range(1, 6):
        ns = [len(E) for E in equivalences(range(n))]
        assert (max(ns), min(ns)) == (n * n, n)
    assert [f(2) for f in (lambda n: n, lambda n: n * n, lambda n: 1, lambda n: n + 1)].count(4) == 1


@proves("trick-inherit", "cse-2005-cs-42", "cse-1998-a-7", "ex-nested")
def union_and_intersection():
    """All pairs of equivalences on 4 elements; each single property survives ∩."""
    E = equivalences(range(4))
    assert all(equivalence(R & S, range(4)) for R in E for S in E)
    good = [(R, S) for R in E for S in E if equivalence(R | S, range(4))]
    assert len(good) < len(E) ** 2 and all((R, S) in good for R in E for S in E if R <= S)
    rels = list(all_relations(range(3)))[::3]
    for p in (symmetric, transitive, circular):
        some = [R for R in rels if p(R)]
        assert all(p(R & S) for R in some for S in some)
    R, S = from_partition(["12", "3"]), from_partition(["1", "23"])
    assert ("1", "2") in R | S and ("2", "3") in R | S and ("1", "3") not in R | S
    R, S = from_partition(["ab", "cd", "e"]), from_partition(["abcd", "e"])
    assert R | S == S and equivalence(R | S, "abcde")


@proves("trick-common", "ex-cut")
def pieces_of_two_partitions():
    """The non-empty cuts are the classes."""
    P = [[frozenset(b) for b in p] for p in set_partitions(range(4))]
    for p in P:
        for q in P:
            cut = {a & b for a in p for b in q if a & b}
            assert cut == {frozenset(c) for c in classes(from_partition(p) & from_partition(q), range(4))}
    for a, b, n in ((4, 6, 12), (2, 3, 6)):
        assert len(classes(same(range(24), lambda x: x % a) & same(range(24), lambda x: x % b), range(24))) == n
    assert len(classes(from_partition(["abc", "def"]) & from_partition(["ad", "be", "cf"]), "abcdef")) == 6


@proves("ex-melt")
def melting():
    """{a,b,c,d}, {e,f}: 20 pairs."""
    E = equivalence_closure(from_partition(["ab", "cd", "e", "f"]) | from_partition(["bc", "a", "d", "ef"]), "abcdef")
    assert classes(E, "abcdef") == [list("abcd"), list("ef")] and len(E) == 20


some = lambda R, A: all(any((a, b) in R for b in A) for a in A)


@proves("trick-feed", "trick-lone", "cse-2021-1-cs-43", "ex-lone-c")
def circular_relations():
    """The four options of 2021 on every relation with up to 3 elements, and what changes with “everyone is related to someone”."""
    gives = lambda *given: always(lambda R, A: not all(g(R, A) for g in given) or equivalence(R, A))
    sym, tra = (lambda R, A: symmetric(R)), (lambda R, A: transitive(R))
    assert [gives(reflexive, sym), gives(circular, sym), gives(reflexive, circular), gives(tra, circular)] == [False, False, True, False]
    assert always(lambda R, A: not (reflexive(R, A) and circular(R)) or symmetric(R))
    assert circular(frozenset()) and symmetric(frozenset())
    assert gives(circular, sym, some)
    R, A = rel(F.ALL_OF_TWO)
    assert symmetric(R) and transitive(R) and circular(R) and not reflexive(R, A)


@proves("ex-ring")
def ring():
    """Circular only."""
    R, _ = rel(F.THREE_ROUND)
    assert circular(R) and not symmetric(R) and not transitive(R)


@proves("ex-euclid")
def euclid():
    """Reflexive and Euclidean is an equivalence."""
    assert always(lambda R, A: not (reflexive(R, A) and euclidean(R)) or equivalence(R, A))


# ── 4. Counting ──────────────────────────────────────────────────────────────────────────────────

for n in (1, 2, 3):
    assert count_formulas(n) == count_brute(n)
three = count_formulas(3)
assert [three[k] for k in ("all", "reflexive", "irreflexive", "symmetric", "antisymmetric", "asymmetric")] == [512, 64, 64, 64, 216, 27]
on = lambda n: list(all_relations(range(n)))
symmetric_on = lambda n: [frozenset(p for c in take for p in c) for cells in [[{(a, b), (b, a)} for a in range(n) for b in range(a, n)]] for k in range(len(cells) + 1) for take in itertools.combinations(cells, k)]


@proves()
def worked_counts():
    """64 on four elements, by listing the symmetric ones; 52 on five; transitive 13 and 171."""
    four = symmetric_on(4)
    assert len(four) == 2 ** 10 and sum(reflexive(R, range(4)) for R in four) == 64
    parts = [math.comb(4, k) * bell(k) for k in range(5)]
    assert parts == [1, 4, 12, 20, 15] and sum(parts) == 52 == len(equivalences(range(5)))
    assert [sum(transitive(R) for R in on(n)) for n in (2, 3)] == [13, 171]
    row = [15]
    for x in (5, 7, 10, 15):
        row.append(row[-1] + x)
    assert row == [15, 20, 27, 37, 52]


@proves("trick-cell-chance", "cse-2020-cs-17")
def chances():
    """⅛ for reflexive on 3 elements; inside the symmetric ones a mirrored pair is antisymmetric with chance ½."""
    R3 = on(3)
    assert Fraction(sum(reflexive(R, range(3)) for R in R3), 512) == Fraction(1, 8)
    R2 = on(2)
    assert Fraction(sum(symmetric(R) for R in R2), 16) == Fraction(1, 2) and Fraction(sum(antisymmetric(R) for R in R2), 16) == Fraction(3, 4)
    S = [R for R in R3 if symmetric(R)]
    assert Fraction(sum(reflexive(R, range(3)) for R in S), len(S)) == Fraction(1, 8)
    assert Fraction(sum(antisymmetric(R) for R in S), len(S)) == Fraction(1, 2) ** 3


@proves("trick-neither", "ex-neither")
def neither():
    """0 on two elements for symmetric and antisymmetric, 384 on three for the diagonal."""
    assert sum(not symmetric(R) and not antisymmetric(R) for R in on(2)) == 0 == 16 - 8 - 12 + 4
    assert sum(symmetric(R) and antisymmetric(R) for R in on(3)) == 2 ** 3
    assert not any(reflexive(R, range(3)) and irreflexive(R, range(3)) for R in on(3))
    assert sum(not reflexive(R, range(3)) and not irreflexive(R, range(3)) for R in on(3)) == 384 == 6 * 64


@proves("ex-between", "cse-2002-b-51-a", "cse-1999-a-2")
def between_two_sets():
    """2^{mn}, listed for small m and n; n = 1 and n = 2 separate the options of 1999."""
    subsets = lambda k: sum(1 for r in range(k + 1) for _ in itertools.combinations(range(k), r))
    assert subsets(12) == 4096 and all(subsets(m * n) == 2 ** (m * n) for m in range(4) for n in range(4))
    assert [len(on(n)) for n in (1, 2)] == [2, 16] and [1 ** 2, 2 ** 2] == [1, 4] and 2 ** 1 == 2 ** (1 ** 2)
    assert len(functions(range(3), range(3))) == 3 ** 3


@proves("cse-2010-cs-3")
def free_cells_of_five():
    """25 − 5 = 20; symmetric 15."""
    assert count_formulas(5)["reflexive"] == 2 ** 20 and count_formulas(5)["symmetric"] == 2 ** 15


@proves("ex-two")
def symmetric_on_two():
    """8 of 16."""
    assert sum(map(symmetric, on(2))) == 8


@proves("ex-anti", "ex-both-kinds")
def antisymmetric_on_three():
    """216, 27, 8."""
    assert sum(map(antisymmetric, on(3))) == 216
    assert sum(antisymmetric(R) and reflexive(R, range(3)) for R in on(3)) == 27 and sum(antisymmetric(R) and symmetric(R) for R in on(3)) == 8


@proves("ex-contain")
def symmetric_with_a_pair():
    """512 of 1024."""
    assert sum((0, 1) in R for R in symmetric_on(4)) == 512


@proves("trick-bell", "cse-1997-a-43")
def bell_numbers():
    """1, 2, 5, 15, 52, 203, by listing and by the triangle; by sizes 1 + 4 + 3 + 6 + 1."""
    want = [1, 2, 5, 15, 52, 203]
    assert [len(equivalences(range(n))) for n in range(1, 7)] == want == [bell(n) for n in range(1, 7)]
    row, ends = [1], [1]
    for _ in range(5):
        new = [row[-1]]
        for x in row:
            new.append(new[-1] + x)
        row = new
        ends.append(row[-1])
    assert ends == want and stirling2(4, 2) == 7
    by_size = {}
    for p in set_partitions(range(4)):
        k = tuple(sorted(map(len, p), reverse=True))
        by_size[k] = by_size.get(k, 0) + 1
    assert by_size == {(4,): 1, (3, 1): 4, (2, 2): 3, (2, 1, 1): 6, (1, 1, 1, 1): 1}
    assert len(functions(range(4), range(2))) == 16


@proves("trick-glue", "ex-glue", "ex-apart")
def glue_and_subtract():
    """B(n−1), B(n) − B(n−1), B(n−2) for a chain."""
    for n in (3, 4, 5, 6):
        E = equivalences(range(n))
        assert sum((0, 1) in R for R in E) == bell(n - 1) and sum((0, 1) not in R for R in E) == bell(n) - bell(n - 1)
        chain = [R for R in E if (0, 1) in R and (1, 2) in R]
        assert len(chain) == bell(n - 2) and all((0, 2) in R for R in chain)
    assert (bell(3), bell(4) - bell(3)) == (5, 10)


@proves("ex-by-blocks", "ex-half")
def two_classes():
    """2^{n−1} − 1."""
    for n in range(1, 8):
        assert sum(len(p) == 2 for p in set_partitions(range(n))) == 2 ** (n - 1) - 1


@proves("ex-teams")
def three_pairs():
    """15 partitions of six into pairs, 12 pairs each."""
    P = [p for p in set_partitions(range(6)) if sorted(map(len, p)) == [2, 2, 2]]
    assert len(P) == 15 == math.factorial(6) // (2 ** 3 * 6) and {len(from_partition(p)) for p in P} == {12}


finish("04-relations")
