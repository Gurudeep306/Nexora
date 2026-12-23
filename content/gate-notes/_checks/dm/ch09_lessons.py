"""Chapter 9: every trick (where it works and where it fails) and every example, worked out by listing."""
import math
import os
import sys
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import comb, factorial, gcd, isqrt

sys.path.insert(0, os.path.dirname(__file__))
import ch09_pyqs  # noqa: F401  the past questions of the chapter are proved there
from _lib09 import harmonic, least, nobody, onto, onto_sum, phi, regions, share, signed, struck, word
from _tricks import finish, proves


# ---- Lesson 1 ----
@proves("trick-middle-out", "trick-exactly", "ex-two-groups", "ex-fill", "ex-exactly", "ex-solve-all")
def groups():
    """The regions of every example, and P - 3T and P - 2T on all small groups; pairs that leave the middle out break it."""
    assert 100 - (150 - 67 + 10) == 7 and regions([60, 50, 40], [25, 22, 20], 10)["any"] == 93
    assert 30 - (18 + 12 - 5) == 5
    r = regions([30, 25, 20], [10, 8, 7], 3)
    assert r["only"] == [15, 11, 8] and (r["one"], r["two"], r["two_up"], 60 - r["any"]) == (34, 16, 19, 7)
    assert regions([30, 25, 20], [14, 9, 7], 5)["any"] == 50 == 75 - 30 + 5
    for ab, ac, bc, t in product(range(4), repeat=4):
        P = ab + ac + bc + 3 * t
        assert P - 3 * t == ab + ac + bc and P - 2 * t == ab + ac + bc + t
        if t:
            assert (ab + ac + bc) - 3 * t != ab + ac + bc


@proves("ex-overlap", "ex-overlap-three")
def ranges():
    """All ways to give 10 people their likes: 3 to 6 like both, and 4 or more like all three."""
    assert {a for a in range(11) if 7 - a >= 0 and 6 - a >= 0 and 13 - a <= 10} == set(range(3, 7))
    miss = [2, 3, 1]
    both = set()
    for x in combinations(range(10), miss[1]):
        for y in range(10):
            both.add(10 - len({0, 1} | set(x) | {y}))
    assert min(both) == 4 and max(both) == 7


@proves("trick-full-block", "trick-to-minus-to", "ex-lcm", "ex-none", "ex-blocks", "ex-range", "ex-floors", "ex-squares")
def divisors():
    """Every count by formula and by looking at each number."""
    for n, ds, want in [(1000, [4, 6], 333), (100, [4, 6], 33), (200, [3, 5], 93), (300, [3, 5], 140), (100, [3, 5], 47), (1000, [6, 10, 15], 266)]:
        assert signed(n, ds) == struck(n, ds) == want
    assert [x for x in range(1, 16) if x % 3 and x % 5].__len__() == 8 and [x for x in range(1, 6) if x % 3 and x % 5] == [1, 2, 4]
    assert sum(x % 3 == 0 or x % 5 == 0 for x in range(101, 301)) == 93
    assert 720 - struck(720, [2, 3, 5]) == F(720, 2) * F(2, 3) * F(4, 5) == 192
    assert round(100 * F(8, 30)) == 27 != 100 - struck(100, [2, 3, 5])
    assert len([x for x in range(20, 61) if x % 5 == 0]) == 60 // 5 - 19 // 5 == 9 != 60 // 5 - 20 // 5
    sq, cu = {x * x for x in range(1, 32)}, {x ** 3 for x in range(1, 11)}
    assert (len(sq), len(cu), sorted(sq & cu)) == (31, 10, [1, 64, 729]) and 1000 - len(sq | cu) == 962


@proves("trick-phi-power", "trick-phi-test", "ex-totient-prime", "ex-mesh", "ex-gcds", "ex-phi-third", "ex-phi-sum")
def totients():
    """phi by the share of each prime and by gcd for every n up to 400."""
    assert all(phi(n) == share(n) for n in range(1, 401))
    assert (phi(360), phi(27), phi(15), phi(4), phi(12), phi(36)) == (96, 18, 8, 2, 4, 12)
    assert phi(4) != (2 - 1) * (2 - 1) and phi(9) == 6 != 2
    assert [m for m in range(1, 13) if gcd(m, 12) == 1] == [1, 5, 7, 11] and [m for m in range(1, 13) if gcd(m, 12) == 3] == [3, 9]
    assert all(sum(gcd(m, n) == d for m in range(1, n + 1)) == phi(n // d) for n in range(1, 60) for d in range(1, n + 1) if n % d == 0)
    assert [n for n in range(1, 51) if 3 * phi(n) == n] == [6, 12, 18, 24, 36, 48]
    assert all(sum(m for m in range(1, n + 1) if gcd(m, n) == 1) * 2 == n * phi(n) for n in range(3, 100)) and 36 * 12 // 2 == 216


@proves("trick-onto-two", "trick-onto-one-more", "ex-onto-two", "ex-onto-sum", "ex-stirling", "ex-exact-image")
def surjections():
    """Every onto count by listing the functions."""
    for n in range(1, 7):
        for k in range(1, 5):
            assert onto(n, k) == onto_sum(n, k)
        assert onto(n, 2) == 2 ** n - 2
    assert (onto(6, 3), onto(4, 2), onto(5, 3), onto(5, 4), onto(5, 2)) == (540, 14, 150, 240, 30)
    assert all(onto(k + 1, k) == comb(k + 1, 2) * factorial(k) for k in range(1, 6)) and onto(4, 3) == 36
    assert onto(5, 3) != comb(5, 2) * factorial(3) and 3 * 2 * 1 * 3 != onto(4, 3)
    assert sum(len(set(f)) == 2 for f in product(range(4), repeat=5)) == 180


@proves("trick-n-over-e", "trick-equal-first", "ex-fixed", "ex-all-but-one", "ex-word-short", "ex-word", "ex-only-some")
def derangements():
    """The row 1, 0, 1, 2, 9, 44, 265, n!/e rounded, and the word counts by listing."""
    d = [nobody(n) for n in range(8)]
    assert d[:7] == [1, 0, 1, 2, 9, 44, 265] and all(d[n] == (n - 1) * (d[n - 1] + d[n - 2]) for n in range(2, 8))
    assert all(d[n] == round(factorial(n) / math.e) for n in range(1, 8))
    right = lambda n, r: sum(sum(p[i] == i for i in range(n)) == r for p in permutations(range(n)))
    assert (right(6, 2), right(4, 1), right(5, 4)) == (135, 8, 0)
    assert word("DATA") == 2 and word("LEVEL") == 4 and nobody(4) / 2 != word("DATA")
    assert sum(all(p[i] != i for i in range(3)) for p in permutations(range(5))) == 64 == 120 - 72 + 18 - 2


# ---- Lesson 2 ----
@proves("trick-worst-plus-one", "trick-ceil", "ex-months", "ex-one-kind", "ex-short-stock", "ex-each-kind", "ex-midpoint")
def worst_case():
    """The most that can still fail, over every hand that can be drawn."""
    three = lambda r: lambda c: max(c) >= r
    assert least([13] * 4, three(5)) == 17 and least([13] * 4, lambda c: min(c) >= 1) == 40
    assert least([3] * 6, three(2)) == 7 and least([8, 6, 4], lambda c: c[0] >= 2) == 12
    assert least([9, 2, 7], three(4)) == 9 != 3 * 3 + 1 and least([5, 8, 3], lambda c: min(c) >= 1) == 14
    for n, k in product(range(1, 9), range(1, 5)):
        fills = [c for c in product(range(n + 1), repeat=k) if sum(c) == n]
        assert min(map(max, fills)) == -(-n // k) and max(map(min, fills)) == n // k
    assert -(-100 // 12) == 9
    whole = lambda a, b: (a[0] + b[0]) % 2 == 0 and (a[1] + b[1]) % 2 == 0
    pts = list(product(range(3), repeat=2))
    assert all(any(whole(a, b) for a, b in combinations(s, 2)) for s in combinations(pts, 5))
    assert not any(whole(a, b) for a, b in combinations([(0, 0), (0, 1), (1, 0), (1, 1)], 2))


def forces(n, k, good):
    """Every choice of k numbers from 1 to n holds a good pair, and some choice of k - 1 does not."""
    pair = lambda s: any(good(a, b) for a, b in combinations(s, 2))
    return all(map(pair, combinations(range(1, n + 1), k))) and not all(map(pair, combinations(range(1, n + 1), k - 1)))


@proves("trick-name-boxes", "trick-breaker", "ex-pairs-sum", "ex-pairs-next", "ex-friends", "ex-pairs-divide", "ex-subset-sums")
def pairs():
    """Every claim over all choices of numbers; the friends over all graphs with up to 5 people."""
    assert forces(12, 7, lambda a, b: a + b == 13) and forces(10, 6, lambda a, b: gcd(a, b) == 1) and forces(10, 6, lambda a, b: b % a == 0)
    assert all(any((a - b) % 6 == 0 for a, b in combinations(s, 2)) for s in product(range(6), repeat=7) if s == tuple(sorted(s)))
    assert forces(10, 6, lambda a, b: a + b == 11)                       # the task: five numbers without a pair exist, six never
    # things from different boxes can still form a pair: with "at most 2 apart" the boxes {1, 2}, {3, 4}, {5, 6} promise 4, and 3 are enough
    assert forces(6, 3, lambda a, b: b - a <= 2) and not forces(6, 4, lambda a, b: b - a <= 2)
    for n in range(2, 6):
        E = list(combinations(range(n), 2))
        for on in product((0, 1), repeat=len(E)):
            deg = [sum(x for x, e in zip(on, E) if v in e) for v in range(n)]
            assert len(set(deg)) < n and not (0 in deg and n - 1 in deg)
    assert 2 ** 10 - 1 == 1023 > sum(range(90, 100)) == 945
    two = {}
    for k in range(1, 11):
        for s in combinations(range(90, 100), k):
            two.setdefault(sum(s), []).append(s)
    assert any(len(v) > 1 for v in two.values())


# ---- Lesson 3 ----
@proves("trick-average", "trick-small-k", "ex-odd-even", "ex-stairs", "ex-ends", "ex-turned", "ex-cubes")
def pictures():
    """All closed forms for n up to 60."""
    m = [x for x in range(100, 1000) if x % 7 == 0]
    assert (m[0], m[-1], len(m), sum(m)) == (105, 994, 128, 70336)
    for n in range(1, 61):
        N = range(1, n + 1)
        assert sum(range(1, 2 * n, 2)) == n * n and sum(2 * k for k in N) == n * (n + 1) == n * n + n and 2 * sum(N) == n * (n + 1)
        assert 6 * sum(k * k for k in N) == n * (n + 1) * (2 * n + 1) and 4 * sum(k ** 3 for k in N) == (n * (n + 1)) ** 2
    assert 5 + 8 + 11 + 14 + 17 == 55 and 1 + 4 + 9 != 3 * (1 + 9) / 2 and sum(k * k for k in range(1, 5)) == 30 and sum(k ** 3 for k in range(1, 11)) == 3025
    assert 2 * 2 * 3 // 2 == 6 != 5 and 1 * 2 // 2 == 1
    assert len(range(1, 100, 2)) == 50


@proves("trick-two-ends", "trick-gap-d", "ex-tele-squares", "ex-tele-product", "ex-tele-two", "ex-tele-factorials", "ex-tele-roots")
def telescopes():
    """Each sum by adding every term."""
    assert sum(F(1, x * (x + 1)) for x in range(5, 20)) == F(3, 20) and sum(F(1, x * (x + 1)) for x in range(1, 100)) == F(99, 100)
    for d in range(1, 5):
        for n in range(d, 12):
            assert sum(F(1, k * (k + d)) for k in range(1, n + 1)) == F(1, d) * (sum(F(1, k) for k in range(1, d + 1)) - sum(F(1, k) for k in range(n + 1, n + d + 1)))
    assert F(1, 3) + F(1, 15) + F(1, 35) == F(3, 7) and 3 + 5 + 7 + 9 == 24
    assert sum(F(2, k * (k + 2)) for k in range(1, 6)) == F(25, 21) == 1 + F(1, 2) - F(1, 6) - F(1, 7) != 1 - F(1, 7)
    for n in range(1, 10):
        p = F(1)
        for k in range(1, n + 1):
            p *= 1 + F(1, k)
        assert p == n + 1 and sum(k * factorial(k) for k in range(1, n + 1)) == factorial(n + 1) - 1
    assert abs(sum(1 / (math.sqrt(k) + math.sqrt(k + 1)) for k in range(1, 100)) - 9) < 1e-9


@proves("trick-swap", "trick-n-two", "ex-loop", "ex-second", "ex-powers", "ex-halves", "ex-steps-of-i")
def triangles():
    """The double sums by running the loops."""
    H = harmonic
    assert H(5) == F(137, 60) and sum(H(j) for j in range(1, 6)) == F(87, 10) and H(1) + H(2) + H(3) == F(13, 3) and H(1) + H(2) == F(5, 2)
    for n in range(1, 30):
        assert sum(H(j) for j in range(1, n + 1)) == (n + 1) * H(n) - n
        assert sum(1 for i in range(1, n + 1) for j in range(1, i + 1)) == n * (n + 1) // 2
        assert sum(sum(range(i + 1)) for i in range(1, n + 1)) == comb(n + 2, 3) == n * (n + 1) * (n + 2) // 6
        assert sum(k * 2 ** k for k in range(1, n + 1)) == (n - 1) * 2 ** (n + 1) + 2
        assert sum(sum(range(i, n + 1)) for i in range(1, n + 1)) == sum(k * k for k in range(1, n + 1))   # from i to n: term k counts k times
        assert H(n + 1) == H(n) + F(1, n + 1)
    assert 1 * H(2) - 2 == F(-1, 2) and sum(k * 2 ** k for k in range(1, 5)) == 98
    for k in range(1, 9):
        g = sum(F(1, i) for i in range(2 ** (k - 1), 2 ** k))
        assert F(1, 2) <= g <= 1
    x = 0.0
    for n in range(1, 12368):
        x += 1 / n
        assert (x > 10) == (n == 12367)
    assert sum(1 for i in range(1, 11) for j in range(i, 11, i)) == sum(10 // i for i in range(1, 11)) == 27


finish("09-inclusion-pigeonhole-sums")
