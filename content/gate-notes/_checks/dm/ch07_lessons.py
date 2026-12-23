"""Chapter 7: every trick where it works and where it is said to fail, every worked and folded example, and the figure files."""
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import gcd, lcm

import _figs07
import ch07_pyqs as past
from _lib07 import A4, D4, HEIS, Q8, S3, U, Z, Op, Ring, Zring, abelian_count, divisors, factors, mod, partitions, phi, smallest_power, table, words_count
from _tricks import finish, proves

SOME = past.SOME
law = past.law
PLUS, TIMES = table(_figs07.PLUS), table(_figs07.TIMES)
three = list(product("abc", repeat=2))

# ── Lesson 1 ────────────────────────────────────────────────────────────────


@proves("trick-small-numbers", "ex-laws-minus", "ex-laws-first", "ex-laws-average")
def small_numbers():
    """1, 1, 1 or 1, 2, 3 (or 1, 1, 2) break each false law of the lesson; zeros do not."""
    f = lambda a, b: a + 2 * b
    assert (f(f(1, 1), 1), f(1, f(1, 1))) == (5, 7)
    g = lambda a, b: a * a + b * b
    assert g(g(0, 0), 1) == g(0, g(0, 1)) == 1 and law(g) == (False, True)
    assert law(lambda a, b: a - b) == (False, False) and (1 - 1) - 1 == -1 and 1 - (1 - 1) == 1
    assert law(lambda a, b: a) == (True, False)
    h = lambda a, b: F(a + b, 2)
    assert law(h) == (False, True) and (h(h(1, 1), 2), h(1, h(1, 2))) == (F(3, 2), F(5, 4))


@proves("trick-hidden-product")
def hidden_product():
    """x + y + cxy is associative for every c; 1 + c(x∘y) = (1 + cx)(1 + cy); x + 2y + xy is not. The open example is c = −1."""
    for c in range(-4, 5):
        f = lambda a, b, c=c: a + b + c * a * b
        assert law(f) == (True, True) and all(1 + c * f(a, b) == (1 + c * a) * (1 + c * b) for a in SOME for b in SOME)
    assert not law(lambda a, b: a + 2 * b + a * b)[0]
    f = lambda a, b: a + b - a * b
    assert all(f(f(x, y), z) == x + y + z - x * y - x * z - y * z + x * y * z == f(x, f(y, z)) for x, y, z in product(SOME, repeat=3))


@proves("ex-laws-spread")
def spread():
    """a + max(b, c) spreads always, max(a, b + c) fails at 1, 0, 0."""
    assert all(a + max(b, c) == max(a + b, a + c) for a, b, c in product(SOME, repeat=3))
    assert max(1, 0 + 0) == 1 and max(1, 0) + max(1, 0) == 2


@proves("ex-laws-count")
def count_operations():
    """All tables counted for 2 elements in full, and the three exponents for 3."""
    for n in (2, 3):
        cells = list(product(range(n), repeat=2))
        if n == 2:
            ts = [dict(zip(cells, t)) for t in product(range(n), repeat=n * n)]
            assert len(ts) == n ** (n * n) and sum(t[0, 1] == t[1, 0] for t in ts) == n ** (n * (n + 1) // 2)
            assert sum(all(t[0, x] == x == t[x, 0] for x in range(n)) for t in ts) == n ** ((n - 1) ** 2)
    assert (3 ** 9, 3 ** 6, 3 ** 4) == (19683, 729, 81)
    free = sum(1 for t in product(range(3), repeat=4))
    sym = sum(1 for t in product(range(3), repeat=9) if t[1] == t[3] and t[2] == t[6] and t[5] == t[7])
    assert free == 81 and sym == 729


@proves("trick-solve-e")
def solve_e():
    """xy/3 has 3 with inverse 9/x; x + y − 3 has 3; x − e = x gives 0, wrong from the left."""
    pos = [F(1, 2), F(1), F(3), F(7, 5)]
    assert all(x * 3 / 3 == x and x * (9 / x) / 3 == 3 for x in pos)
    assert all(x + 3 - 3 == x for x in SOME) and all(x - 0 == x for x in SOME) and 0 - 1 != 1


@proves("trick-extreme-end", "ex-identity-lcm", "ex-identity-window")
def extreme_end():
    """max from 5 up: 5; on 0, 1, 2, …: 0; min the largest; lcm 1, gcd 6 on the divisors of 6; union and intersection."""
    assert Op(range(5, 20), max).e() == 5 and Op(range(20), max).e() == 0 and Op(range(20), min).e() == 19
    assert Op([1, 2, 3, 6], lcm).e() == 1 and Op([1, 2, 3, 6], gcd).e() == 6
    assert Op(range(8), lambda a, b: a | b).e() == 0 and Op(range(8), lambda a, b: a & b).e() == 7
    assert all(max(e, e - 1) != e - 1 for e in range(-50, 50))


@proves("ex-identity-left")
def one_sided():
    """x ∘ y = y: every element is a left identity, none a right one."""
    o = Op([1, 2, 3], lambda a, b: b)
    assert o.left() == [1, 2, 3] and o.right() == [] and o.associative()


@proves("ex-identity-undo")
def undo_integers():
    """x + y − xy = 0 has an integer y only for x = 0 and x = 2."""
    r = range(-60, 61)
    assert [x for x in r if any(x + y - x * y == 0 for y in r)] == [0, 2] and 2 + 2 - 4 == 0


@proves("trick-undo", "ex-ladder-even", "ex-ladder-ten", "ex-ladder-sets")
def ladder_names():
    """Joining, ∪, max and + from 0 are never undone; −1 is and 2 is not; the three folded sets and the four of the task."""
    r = range(-30, 31)
    assert any(-1 * y == 1 for y in r) and not any(2 * y == 1 for y in r)
    assert not any(1 + y == 0 for y in range(30)) and not any(max(1, y) == 0 for y in range(30))
    even = [x for x in r if x % 2 == 0]
    assert not any(all(x * e == x for x in even) for e in even)
    t = mod([2, 4, 6, 8], 10)
    assert t.group() and t.commutative() and t.e() == 6 and [t.inv(a) for a in (2, 4, 6, 8)] == [8, 4, 6, 2]
    assert Op(range(8), lambda a, b: a | b).name() == "monoid" and Op(range(8), lambda a, b: a ^ b).group()
    assert Op(range(5, 12), max).name() == "monoid" and Op(range(5, 12), max).e() == 5
    three_x = [x for x in r if x % 3 == 0]
    assert 1 not in three_x and 0 in three_x and all(-x in three_x for x in three_x)
    m = past.matrices(2, lambda m: True, 2)
    assert m.name() == "monoid" and not m.commutative()


@proves("trick-pointwise")
def pointwise():
    """Values of a commutative operation give a commutative one; composition is not commutative."""
    fs = list(product(range(3), repeat=2))
    assert Op(fs, lambda f, g: tuple((a + b) % 3 for a, b in zip(f, g))).commutative()
    ff = list(product(range(2), repeat=2))
    assert not Op(ff, lambda f, g: tuple(f[x] for x in g)).commutative()


@proves("ex-ladder-one-one")
def one_one():
    """On 3 points the one-one functions are the 6 bijections; n → n + 1 misses 0."""
    ones = [f for f in product(range(3), repeat=3) if len(set(f)) == 3]
    assert past.Op(ones, lambda f, g: tuple(f[x] for x in g)).group() and 0 not in {n + 1 for n in range(99)}


@proves("trick-filter", "trick-identity-row", "ex-tables-zero", "ex-tables-square", "ex-tables-pairs")
def tables():
    """The open example has one solution, nine pairs become three and then one; the three folded ones. A row that copies without its column: x ∘ y = y."""
    P, T = PLUS.f, TIMES.f
    first = [(x, y) for x, y in three if P(T("a", x), T("b", y)) == "c"]
    assert first == [("a", "a"), ("b", "b"), ("c", "c")] and [(x, y) for x, y in first if T(P(x, y), "a") == "b"] == [("a", "a")]
    assert TIMES.e() == "a" and PLUS.e() == "c"
    assert [(x, y) for x, y in three if P(x, x) == "b" and T(x, y) == "c"] == [("a", "c")]
    assert [(x, y) for x, y in three if P(x, y) == "c" and T(x, y) == "b"] == [("a", "b"), ("b", "a")]
    rows = [r.split() for r in _figs07.PLUS]
    text = open(f"{past.__file__[:past.__file__.index('_checks')]}dm/07-algebraic-structures/01-binary-operations.md", encoding="utf-8").read()
    for p, t in zip(_figs07.PLUS[1:], _figs07.TIMES[1:]):
        p, t = p.split(), t.split()
        assert f"| **{p[0]}** | {' | '.join(p[1:])} | | **{t[0]}** | {' | '.join(t[1:])} |" in text
    assert rows[0][1:] == ["a", "b", "c"]
    o = Op("abc", lambda a, b: b)
    assert o.left() and not o.right()


@proves("trick-own-powers", "ex-proof-square", "ex-proof-cancel", "ex-proof-idempotent", "trick-two-tables")
def from_associativity():
    """In every semigroup on 3 elements: powers of one element commute, the three folded claims hold, and one of the two tables refuses “ab = a gives a = b”."""
    for s in past.semigroups(3):
        f = s.f
        for a in s.els:
            aa = f(a, a)
            assert f(a, aa) == f(aa, a)
            for b in s.els:
                if f(a, b) == f(b, a):
                    assert f(f(a, b), f(a, b)) == f(aa, f(b, b))
        assert any(f(x, x) == x for x in s.els)
        if s.e() is not None:
            for a, b in product(s.els, repeat=2):
                if f(b, a) == s.e():
                    assert len({f(a, x) for x in s.els}) == 3
        assert not (s.left() and s.right()) or s.left() == s.right()
    first, second = Op(range(2), lambda a, b: a), Op(range(2), lambda a, b: b)
    assert first.f(0, 1) == 0 and all(o.f(x, x) == x for o in (first, second) for x in o.els) and 1 + 1 != 1
    assert 4 * 4 % 12 == 4 and [2 ** k % 12 for k in range(1, 7)] == [2, 4, 8, 4, 8, 4]


# ── Lesson 2 ────────────────────────────────────────────────────────────────


@proves("trick-no-inverse", "ex-gates-sign", "ex-gates-mod", "ex-gates-triangular", "ex-gates-moves", "ex-gates-symmetric")
def gates():
    """The open example with fractions, and every folded one."""
    q = [F(1, 2), F(-3), F(0), F(5, 3), F(-1, 4)]
    f = lambda a, b: a + b + a * b
    assert all(f(a, b) != -1 for a in q for b in q) and all(f(x, -x / (1 + x)) == 0 for x in q) and all(f(-1, y) == -1 for y in q)
    one = lambda s: Op(s, lambda a, b: a * b).name()
    assert [one(s) for s in ([1, -1], [0, 1], [0, 1, -1])] == ["group", "monoid", "monoid"]
    for n in range(2, 14):
        assert mod(range(1, n), n).group() == (len(divisors(n)) == 2)
    assert 2 * 3 % 6 == 0
    tri = past.matrices(2, lambda m: m[2] == 0 and m[0] * m[3])
    assert tri.group() and not tri.commutative()
    assert S3.group() and len(S3) == 6 and not S3.commutative()
    mul = lambda a, b: (a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3])
    assert mul((1, 1, 1, 0), (1, 0, 0, -1)) == (1, -1, 1, 0)


@proves("trick-coprime-set")
def coprime_set():
    """All numbers without a common factor form a group for every n up to 40; {1, 3, 5} mod 8 does not."""
    assert all(mod([a for a in range(1, n) if gcd(a, n) == 1], n).group() for n in range(2, 41))
    assert not mod([1, 3, 5], 8).closed() and 3 * 5 % 8 == 7 and U(10).els == [1, 3, 7, 9]


@proves("trick-add-n", "trick-negative", "ex-inverse-none", "ex-inverse-count", "ex-inverse-all", "ex-inverse-euclid")
def inverses():
    """An inverse exists exactly for gcd 1; at most a steps; the negative; the five examples."""
    for n in range(2, 40):
        for a in range(1, n):
            has = [x for x in range(n) if a * x % n == 1]
            assert bool(has) == (gcd(a, n) == 1)
            if has:
                k = next(k for k in range(a) if (1 + k * n) % a == 0)
                assert (1 + k * n) // a % n == has[0] and -pow(n - a, -1, n) % n == has[0]
    assert 4 * 7 == 28 and 28 % 9 == 1 and 7 * 13 == 91 and [v for v in range(1, 92, 30) if v % 7 == 0] == [91]
    assert 13 - 15 == -2 and 2 * 8 % 15 == 1 and pow(13, -1, 15) == 7
    assert {6 * k % 15 for k in range(15)} == {0, 3, 6, 9, 12} and 5 * 8 == 40 and 40 % 13 == 1
    assert U(16).own() == [1, 7, 9, 15] and 33 % 16 == 65 % 16 == 1
    assert 60 == 3 * 17 + 9 and 2 * 60 - 7 * 17 == 1 and 17 * 53 % 60 == 1


@proves("trick-sudoku", "trick-follow-one", "ex-complete-three", "ex-complete-klein", "ex-complete-loop")
def complete():
    """One completion for each figure table; the loop passes the row rule and is not associative."""
    [g] = past.completions(_figs07.FOUR)
    assert " ".join(g.f("a", x) for x in "eabc") == "a c e b" and g.f("b", "b") == "c" and g.f("c", "c") == "e"
    [h] = past.completions(_figs07.THREE)
    assert h.f("a", "a") == "b" and h.order("a") == 3
    [k] = past.completions(_figs07.KLEIN)
    assert all(k.f(x, y) in "abc" for x, y in permutations("abc", 2)) and k.isomorphic(Z(2, 2)) and g.isomorphic(Z(4))
    [five] = past.completions(_figs07.FIVE)
    [task] = past.completions(_figs07.TASK)
    assert five.generators() and task.f("q", "p") == "r"
    loop = table(_figs07.LOOP5)
    assert all({loop.f(a, x) for x in loop.els} == {loop.f(x, a) for x in loop.els} == set(loop.els) for a in loop.els)
    assert loop.e() == "e" and loop.own() == loop.els and not loop.associative() and loop.f("a", loop.f("a", "b")) == "d" != loop.f(loop.f("a", "a"), "b")
    [c] = past.completions(["* e a b c", "e e a b c", "a a b c e", "b ? ? ? ?", "c ? ? ? ?"])
    assert c.f("c", "c") == "b"


def pairs_hold(g, ok):
    return all(ok(g.f, g.inv, a, b) for a in g.els for b in g.els)


@proves("trick-cancel-ends", "trick-test-groups", "ex-abelian-mirror", "ex-abelian-squares", "ex-abelian-ends", "ex-abelian-order", "ex-abelian-cubes")
def abelian():
    """(ab)² = a²b² and (ab)⁻¹ = a⁻¹b⁻¹ hold exactly in the abelian groups; cubes hold in a group of 27 that is not; the three test groups all agree with the cube claim."""
    for g in past.GROUPS.values():
        c = g.commutative()
        assert c == pairs_hold(g, lambda f, i, a, b: f(f(a, b), f(a, b)) == f(f(a, a), f(b, b))) == pairs_hold(g, lambda f, i, a, b: i(f(a, b)) == f(i(a), i(b)))
        assert pairs_hold(g, lambda f, i, a, b: i(f(a, b)) == f(i(b), i(a))) and (len(g.own()) < len(g) or c)
    assert all(g.commutative() == pairs_hold(g, lambda f, i, a, b: f(f(a, b), f(a, b)) == f(f(a, b), f(b, a))) for g in past.GROUPS.values())
    cube = lambda g: pairs_hold(g, lambda f, i, a, b: g.power(f(a, b), 3) == f(g.power(a, 3), g.power(b, 3)))
    assert cube(HEIS) and not HEIS.commutative() and len(HEIS) == 27
    assert all(g.commutative() or not cube(g) for g in (Z(4), Z(2, 2), S3)) and Z(4).own() != Z(4).els
    small = {4: [Z(4), Z(2, 2)], 5: [Z(5)], 9: [Z(9), Z(3, 3)]}
    assert all(abelian_count(n) == len(gs) for n, gs in small.items()) and not S3.commutative()
    assert any(S3.f(a, b) == S3.f(c, a) and b != c for a, b, c in product(S3.els, repeat=3))
    # every group table with 4 or 5 elements is commutative
    for n, names in ((4, "eabc"), (5, "eabcd")):
        rows = ["* " + " ".join(names), "e " + " ".join(names)] + [f"{x} {x} " + " ".join("?" * (n - 1)) for x in names[1:]]
        found = past.completions(rows)
        assert found and all(g.commutative() for g in found)


@proves("trick-even-factors", "trick-parity", "ex-own-odd", "ex-own-product", "ex-own-units", "ex-own-cubes")
def own_inverse():
    """2 to the number of even factors; parity; the counts of the lesson."""
    for ns in [(10, 12, 15), (2, 3, 4), (2, 4, 6), (3, 5), (2, 2, 2), (9, 7)]:
        g = Z(*ns)
        assert sum(all(2 * x % n == 0 for x, n in zip(a, ns)) for a in g.els) == 2 ** sum(n % 2 == 0 for n in ns)
    assert len(Z(7).own()) == 1 and len(Z(2, 4, 6).own()) == 8
    assert U(8).own() == U(8).els == [1, 3, 5, 7] and U(12).own() == U(12).els and all(g.isomorphic(Z(2, 2)) for g in (U(8), U(12)))
    assert all((len(g) - len(g.own())) % 2 == 0 for g in past.GROUPS.values()) and 4 not in Z(2, 2).orders()
    assert sum(3 * a % 3 == 0 == 3 * b % 9 for a, b in Z(3, 9).els) == 9
    assert all(sum(k * x % n == 0 for x in range(n)) == gcd(k, n) for n in range(1, 20) for k in range(1, 9))


# ── Lesson 3 ────────────────────────────────────────────────────────────────


@proves("trick-coprime", "trick-square-test", "ex-generators-eight", "ex-generators-table", "ex-generators-nine", "ex-generators-none", "ex-generators-order")
def generators():
    """Orders n ÷ gcd, φ(n) generators, φ(d) elements of order d, and all tables of the lesson."""
    for n in range(2, 31):
        g = Z(n)
        assert all(g.order(a) == n // gcd(a, n) for a in g.els) and len(g.generators()) == phi(n)
        assert all(g.orders().count(d) == phi(d) for d in divisors(n))
    assert Z(20).order(8) == 5 and Z(20).generators() == [1, 3, 7, 9, 11, 13, 17, 19] and phi(60) == 16 and Z(12).order(8) == 3
    assert U(7).order(2) == 3
    for g in (Z(4), Z(2, 2), U(5), U(8), table(_figs07.CYC4)):
        assert g.generators() == [x for x in g.els if g.f(x, x) != g.e()]
    assert Z(6).f(2, 2) != 0 and Z(6).order(2) == 3
    c = table(_figs07.CYC4)
    assert c.group() and c.e() == "r" and c.generators() == ["q", "s"] and (c.f("p", "p"), c.f("q", "q"), c.f("s", "s")) == ("r", "p", "p")
    assert U(9).generators() == [2, 5] and [pow(2, k, 9) for k in range(1, 7)] == [2, 4, 8, 7, 5, 1] and U(8).generators() == []
    assert [a for a in range(24) if Z(24).order(a) == 8] == [3, 9, 15, 21]


@proves("trick-split-exponents", "trick-compare-orders", "ex-groups-six", "ex-groups-split", "ex-groups-units", "ex-groups-eight", "ex-groups-largest")
def groups_of_an_order():
    """The counts, and an isomorphism found or refused for every pair of the lesson."""
    assert [len(partitions(k)) for k in range(1, 6)] == [1, 2, 3, 5, 7]
    assert [abelian_count(n) for n in (36, 16, 72, 8, 30, 4)] == [4, 5, 6, 3, 1, 2]
    of36 = [Z(4, 9), Z(4, 3, 3), Z(2, 2, 9), Z(2, 2, 3, 3)]
    assert len({tuple(g.orders()) for g in of36}) == 4
    of8 = [Z(8), Z(2, 4), Z(2, 2, 2), D4, Q8]
    assert not any(a.isomorphic(b) for a, b in combinations(of8, 2))
    assert HEIS.orders() == Z(3, 3, 3).orders() == [1] + [3] * 26 and not HEIS.commutative() and Z(3, 3, 3).commutative()
    assert 6 in Z(6).orders() and 6 not in S3.orders()
    assert Z(6).isomorphic(Z(2, 3)) and all(bool(Z(m, n).generators()) == (gcd(m, n) == 1) for m in range(2, 7) for n in range(2, 7))
    assert U(8).isomorphic(Z(2, 2)) and U(5).isomorphic(Z(4)) and [pow(2, k, 5) for k in range(1, 5)] == [2, 4, 3, 1]
    assert (D4.orders().count(4), Q8.orders().count(4)) == (2, 6) and not D4.commutative() and not Q8.commutative()
    assert max(Z(4, 6).orders()) == 12


@proves("trick-sort-letters", "trick-two-flips", "ex-words-sort", "ex-words-square", "ex-words-collapse", "ex-words-turn")
def words():
    """Every maximum is counted by building the group from its rules."""
    assert words_count(["aaa", "bb", "abAB"], "ab") == 6 and words_count(["aaaa", "bb", "baBa"], "ab") == 8
    assert words_count(["aa", "bb"], "ab", cap=300) is None
    assert [words_count(["xx", "yy", "xy" * m]) for m in (3, 4, 5)] == [6, 8, 10] and words_count(["xx", "yyy", "xyxyxy"]) == 12
    assert words_count(["aaaa", "aaaaaa"], "a") == 2
    g = Z(3, 2)
    a, b = (1, 0), (0, 1)
    word = lambda g, w, m: __import__("functools").reduce(g.f, [m[c] for c in w])
    assert word(g, "babab", dict(a=a, b=b)) == word(g, "aab", dict(a=a, b=b)) == word(g, "aabbb", dict(a=a, b=b))
    r = next(x for x in D4.els if D4.order(x) == 4)
    f = next(x for x in D4.els if D4.order(x) == 2 and D4.f(x, r) == D4.f(D4.inv(r), x))
    assert word(D4, "baab", dict(a=r, b=f)) == D4.power(r, 2)


# ── Lesson 4 ────────────────────────────────────────────────────────────────


@proves("trick-smallest-prime", "trick-prime-order", "ex-sizes-prime", "ex-sizes-limit", "ex-sizes-cyclic", "ex-sizes-converse", "ex-sizes-coprime")
def sizes():
    """Sizes divide; the largest proper divisor; the subgroups of Z24; A4 has none of 6."""
    assert all(len(g) % len(h) == 0 for g in (*past.GROUPS.values(), Z(24)) for h in g.subgroups())
    for n in range(2, 200):
        assert divisors(n)[-2] == n // min(factors(n))
    assert divisors(45)[-2] == 15 and divisors(91)[-2] == 13 and divisors(17) == [1, 17]
    assert [d for d in divisors(30) if 11 <= d < 30] == [15]
    assert all(len(Z(p).generators()) == p - 1 for p in (2, 3, 5, 7, 11, 13, 17)) and not Z(2, 2).generators() and not S3.generators()
    assert [d for d in divisors(15) if d < 15] == [1, 3, 5]
    assert sorted(map(len, Z(24).subgroups())) == [1, 2, 3, 4, 6, 8, 12, 24]
    assert 6 not in {len(h) for h in A4.subgroups()} and A4.orders().count(3) == 8
    assert all(A4.f(A4.f(x, x), A4.f(x, x)) == x for x in A4.els if A4.order(x) == 3) and gcd(4, 9) == 1


@proves("trick-same-coset", "trick-index", "ex-cosets-pairs", "ex-cosets-remainders", "ex-cosets-sides")
def cosets():
    """a⁻¹b ∈ H says “same left coset” in every group, ba⁻¹ says it for right ones, and they differ in S3."""
    for g in (Z(12), S3, D4, Q8):
        for h in g.subgroups():
            for a, b in product(g.els, repeat=2):
                same = lambda left: any(a in c and b in c for c in g.cosets(h, left))
                assert same(True) == (g.f(g.inv(a), b) in h) and same(False) == (g.f(b, g.inv(a)) in h)
    h = Z(12).span([4])
    assert h == {0, 4, 8} and len(Z(12).cosets(h)) == 4 and {3, 7, 11} in Z(12).cosets(h) and 9 - 5 in h and 7 - 5 not in h
    assert sorted(map(sorted, Z(10).cosets({0, 5}))) == [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]]
    assert len({x % 5 for x in range(-50, 50)}) == 5 and 60 // 12 == 5
    two = [h for h in S3.subgroups() if len(h) == 2]
    turn = [h for h in S3.subgroups() if len(h) == 3]
    assert all(S3.cosets(h) != S3.cosets(h, False) for h in two) and all(S3.cosets(h) == S3.cosets(h, False) for h in turn)
    assert all(g.cosets(h) == g.cosets(h, False) for g in (S3, D4, Q8, A4) for h in g.subgroups() if 2 * len(h) == len(g))


@proves("trick-finite-closed", "trick-union", "ex-subgroup-odd", "ex-subgroup-union", "ex-subgroup-meet", "ex-subgroup-flips")
def subgroup_test():
    """Closed subsets of a finite group are subgroups; unions; meets; the solutions of x² = e."""
    for g in (Z(8), S3, Z(2, 4)):
        for bits in range(1, 2 ** len(g)):
            h = [a for k, a in enumerate(g.els) if bits >> k & 1]
            assert Op(h, g.f).closed() == g.is_subgroup(h)
    assert -1 not in range(99) and U(9).is_subgroup([1, 4, 7])
    assert Z(12).is_subgroup({0, 6} | {0, 3, 6, 9}) and (2 + 3) % 2 and (2 + 3) % 3
    assert not Z(8).is_subgroup([0, 1, 3, 5, 7]) and Z(8).is_subgroup([0, 2, 4, 6])
    assert not Z(12).is_subgroup([0, 4, 8, 6]) and Z(12).span([4, 6]) == {0, 2, 4, 6, 8, 10} and Z(12).span([9]) == {0, 3, 6, 9}
    g = Z(36)
    by = {len(h): h for h in g.subgroups()}
    assert len(by[12] & by[18]) == 6 == gcd(12, 18) and by[12] & by[18] == set(range(0, 36, 6))
    assert len(S3.own()) == 4 and not S3.is_subgroup(S3.own()) and all(x.is_subgroup(x.own()) for x in (Z(8), Z(2, 4), Z(6), U(15)))
    det = past.det2
    m = past.matrices(2, det)
    assert m.is_subgroup([x for x in m.els if det(x) == 1])


@proves("trick-put-equal", "trick-same-value", "ex-relation-abelian", "ex-relation-squares", "ex-relation-commute", "ex-relation-moves")
def relations():
    """The three tests over all elements of several groups, and the class counts."""
    for g in (Z(6), S3, D4, Q8):
        for h in g.subgroups():
            assert past.relation(g, lambda a, b: g.f(g.inv(a), b) in h) == (True,) * 3
        for value in (lambda a: g.f(a, a), g.order):
            assert past.relation(g, lambda a, b: value(a) == value(b)) == (True,) * 3
    assert past.relation(S3, lambda a, b: S3.f(a, b) == S3.f(b, a)) == (True, True, False)
    assert Z(3).f(1, 1) != 0 and not past.relation(Z(3), lambda a, b: a == Z(3).inv(b))[0]
    assert len(Z(6).classes()) == 6 and sorted(map(len, D4.classes())) == [1, 1, 2, 2, 2] and sorted(map(len, S3.classes())) == [1, 2, 3]
    squares = {}
    for a in S3.els:
        squares.setdefault(S3.f(a, a), []).append(a)
    assert sorted(map(len, squares.values())) == [1, 1, 4]
    assert all(len(g) % len(c) == 0 for g in (D4, S3, Q8, A4) for c in g.classes())


# ── Lesson 5 ────────────────────────────────────────────────────────────────


@proves("trick-fermat", "trick-minus-one", "ex-powers-digit", "ex-powers-short", "ex-powers-squares", "ex-powers-tail", "ex-powers-smallest")
def large_powers():
    """Fermat for every prime below 40, φ(n) for every n below 40, and every number of the lesson."""
    for n in range(2, 40):
        for a in range(1, n):
            if gcd(a, n) == 1:
                assert pow(a, phi(n), n) == 1 and phi(n) % smallest_power(a, n) == 0
            else:
                assert smallest_power(a, n) is None
    assert [pow(5, k, 7) for k in range(1, 7)] == [5, 4, 6, 2, 3, 1] and pow(5, 123, 7) == 6 == 125 % 7 and 123 == 20 * 6 + 3
    assert 2 ** 11 % 12 == 8 and pow(13, 99, 17) == pow(13, 3, 17)
    assert 25 % 13 == 12 and pow(5, 2027, 13) == 8 and 2027 % 4 == 3 and {pow(2, k, 7) for k in range(9)} == {1, 2, 4}
    assert pow(7, 222, 10) == 9 and [pow(7, k, 10) for k in range(1, 5)] == [7, 9, 3, 1] and phi(10) == 4
    assert pow(2, 50, 7) == 4 and 50 == 16 * 3 + 2 == 8 * 6 + 2
    assert [pow(3, 2 ** k, 100) for k in range(6)] == [3, 9, 81, 61, 21, 41] and (3 * 81 % 100, 43 * 61 % 100, 23 * 41 % 100) == (43, 23, 43) and pow(3, 45, 100) == 43
    assert pow(2, 50, 12) == 4 and all(pow(2, k, 12) == (4 if k % 2 == 0 else 8) for k in range(2, 30))
    assert smallest_power(2, 17) == 8 and 2 ** 4 % 17 == 16 and pow(2, 1000, 13) == 3


@proves("trick-prime-field", "trick-subfield", "ex-fields-even", "ex-fields-five", "ex-fields-root", "ex-fields-finite", "ex-fields-subsets")
def rings():
    """Zn is a field exactly for prime n; a field of 4 elements; the finite ring examples in full."""
    for n in range(2, 14):
        prime = len(divisors(n)) == 2
        assert Zring(n).name() == ("field" if prime else "commutative ring")
        assert sorted(Zring(n).zero_divisors()) == [a for a in range(1, n) if gcd(a, n) > 1]
    # 0, 1, w, w + 1 as bits, with w·w = w + 1
    def times(a, b):
        x = (a if b & 1 else 0) ^ (a << 1 if b & 2 else 0)
        return x ^ 7 if x & 4 else x
    four = Ring(range(4), lambda a, b: a ^ b, times)
    assert four.name() == "field" and Zring(4).name() == "commutative ring"
    # even numbers mod 8: a ring without 1, as the even integers are
    even = Ring([0, 2, 4, 6], lambda a, b: (a + b) % 8, lambda a, b: a * b % 8)
    assert even.is_ring() and even.times.e() is None and not any(2 * e == 2 for e in range(-20, 21, 2))
    assert {(a, b) for a in range(1, 5) for b in range(1, 5) if a * b % 5 == 1} == {(1, 1), (2, 3), (3, 2), (4, 4)}
    for d in (2, 3):
        for a, b in product([F(1), F(-2, 3), F(0), F(7, 2)], repeat=2):
            if a or b:
                n = a * a - d * b * b
                assert n != 0 and (a * a / n - d * b * b / n, (-a * b + a * b) / n) == (1, 0)
    assert not any(2 * a == 1 for a in range(-20, 21))
    # sums, products and inverses: 1/2 is k/2^m, 1/3 is not
    assert F(1, 2).denominator == 2 and not any(F(1, 3) == F(k, 2 ** m) for m in range(8) for k in range(2 ** m + 1))
    assert all(r.name() != "integral domain" for r in [Zring(n) for n in range(2, 14)] + [four])
    for n in (2, 3):
        s = Ring(range(2 ** n), lambda a, b: a ^ b, lambda a, b: a & b)
        assert s.name() == "commutative ring" and s.times.e() == 2 ** n - 1 and all(s.times.f(a, a) == a and s.plus.f(a, a) == 0 for a in s.plus.els)


if __name__ == "__main__":
    _figs07.fresh()
    finish("07-algebraic-structures")
