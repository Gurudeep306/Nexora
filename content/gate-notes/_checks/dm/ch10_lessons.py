"""Chapter 10: every trick (where it works and where it fails) and every example, worked out by listing."""
import os
import sys
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import comb, factorial

sys.path.insert(0, os.path.dirname(__file__))
import ch10_pyqs  # noqa: F401  the past questions of the chapter are proved there
from _lib10 import circle, first, halves, linear, picks, power, series, tilings, words
from _tricks import finish, proves


# ---- Lesson 1 ----
@proves("trick-try-length", "trick-complement", "ex-three-ones", "ex-three-letters", "ex-holding", "ex-even-a", "ex-matched")
def strings():
    """Every rule against the list of all strings."""
    no = [words(n, "01", "11") for n in range(10)]
    assert no == linear([1, 1], [1, 2], 10) and no[8] == 55 and no[1] + 2 * 2 != no[3] and 3 + 2 * 2 == 7
    assert [words(n, "01", "111") for n in range(9)] == linear([1, 1, 1], [1, 2, 4], 9) and words(4, "01", "111") == 13
    assert [words(n, "abc", "aa") for n in range(8)] == linear([2, 2], [1, 3], 8) and words(3, "abc", "aa") == 22
    assert [words(n, "abcd", "aa") for n in range(6)] == linear([3, 3], [1, 4], 6) and words(3, "abcd", "aa") == 57
    has = [2 ** n - x for n, x in enumerate(no)]
    assert has[4] == 8 and all(has[n] == has[n - 1] + has[n - 2] + 2 ** (n - 2) for n in range(2, 10)) and has[4] != has[3] + has[2]
    even = [sum(w.count("a") % 2 == 0 for w in product("abc", repeat=n)) for n in range(8)]
    assert even[:5] == [1, 2, 5, 14, 41] and all(even[n] == even[n - 1] + 3 ** (n - 1) == (3 ** n + 1) // 2 for n in range(1, 8))
    assert words(5, "01", "101") == 21


@proves("trick-empty-one", "trick-fib-shift", "ex-tiles-all", "ex-tiles-three", "ex-dominoes", "ex-two-wide")
def tiles():
    """Tilings by listing, the floors by filling every cell."""
    assert [tilings(n, [1, 2, 3]) for n in range(8)] == [1, 1, 2, 4, 7, 13, 24, 44]
    assert [tilings(n, [2, 3]) for n in range(7)] == [1, 0, 1, 1, 1, 2, 2]
    f = [0] + linear([1, 1], [1, 1], 12)
    assert all(tilings(n, [1, 2]) == f[n + 1] for n in range(12)) and tilings(4, [1, 2]) == 5 != f[4] == 3
    assert all(tilings(n, range(1, n + 1)) == 2 ** (n - 1) for n in range(1, 11)) and tilings(4, [1, 2, 3, 4]) == 8
    assert [tilings(n, [1, 3]) for n in range(7)] == [1, 1, 1, 2, 3, 4, 6]

    def floor(free, square):
        if not free:
            return 1
        r, c = min(free, key=lambda x: (x[1], x[0]))
        shapes = [{(r, c), (r + 1, c)}, {(r, c), (r, c + 1)}] + ([{(r, c), (r + 1, c), (r, c + 1), (r + 1, c + 1)}] if square else [])
        return sum(floor(free - s, square) for s in shapes if s <= free)
    grid = lambda n: frozenset(product(range(2), range(n)))
    assert [floor(grid(n), False) for n in range(1, 6)] == [1, 2, 3, 5, 8]
    assert [floor(grid(n), True) for n in range(7)] == [1, 1, 3, 5, 11, 21, 43]


@proves("trick-one-pass", "trick-table", "ex-hanoi", "ex-calls", "ex-history")
def programs():
    """Each program is run and its prints, calls or moves are counted."""
    out = []

    def p(n):
        if n > 0:
            p(n - 1)
            out.append(n)
            p(n - 1)
    p(5)
    assert len(out) == 31

    def power_loop(n, x):
        r = 1
        for _ in range(n):
            r *= x
        return r
    assert power_loop(5, 3) == 3 ** 5
    f = [1, 1, 1]
    for n in range(3, 6):
        f.append(f[n - 1] + f[n - 3])
    assert f[3:] == [2, 3, 4]
    moves, pegs = [0], {"A": [3, 2, 1], "B": [], "C": []}

    def hanoi(n, a, b, c):
        if n:
            hanoi(n - 1, a, c, b)
            d = pegs[a].pop()
            assert not pegs[c] or pegs[c][-1] > d
            pegs[c].append(d)
            moves[0] += 1
            hanoi(n - 1, b, a, c)
    hanoi(3, "A", "B", "C")
    assert moves[0] == 7 and pegs["C"] == [3, 2, 1]
    calls = [0]

    def g(n):
        calls[0] += 1
        return n if n < 2 else g(n - 1) + g(n - 2)
    assert g(4) == 3 and calls[0] == 9
    h = []
    for n in range(12):
        h.append(1 + sum(h))
    assert h == [2 ** n for n in range(12)]
    # f(i) in the loop: the terms differ
    assert sum(h[:4]) != 4 * h[3]


@proves("trick-jump", "trick-small-row", "ex-reach", "ex-least", "ex-fib-five", "ex-bound", "ex-horses")
def induction():
    """The claims for 200 terms, and the places where a proof breaks."""
    f = [0] + linear([1, 1], [1, 1], 200)
    assert all((f[n] % 3 == 0) == (n % 4 == 0) and (f[n] % 5 == 0) == (n % 5 == 0) and f[n] < 2 ** n for n in range(1, 200))
    assert all(f[n + 4] == 3 * f[n + 1] + 2 * f[n] and f[n + 3] == 2 * f[n + 1] + f[n] for n in range(1, 190))
    assert all((f[n + 5] - 3 * f[n]) % 5 == 0 for n in range(1, 190)) and f[3] % 2 == 0 != f[4] % 2
    known = {1}
    for n in range(3, 40):
        if n - 2 in known:
            known.add(n)
    assert known == set(range(1, 40, 2))
    s = [None, 1, 1, 1]
    for n in range(4, 200):
        s.append(1 + min(s[-3:]))
    assert all(s[n] == -(-n // 3) for n in range(1, 200)) and all(s[n] == 1 + s[n - 3] for n in range(4, 200))
    assert [1 + comb(n, 2) + comb(n, 4) for n in range(2, 7)] == [2, 4, 8, 16, 31]
    assert not {1} & {2} and {1, 2} & {2, 3}


# ---- Lesson 2 ----
@proves("trick-fixed-point", "trick-option-values", "ex-unroll-times", "ex-shift", "ex-factor-n", "ex-steps")
def unrolling():
    """Each closed form against 20 terms."""
    assert first(1, lambda n: 3 * n * n - n, 1, 11)[-1] == 1101
    for c, d, a0 in product((-2, 2, 3, 5), range(-4, 5), range(-3, 4)):
        p = F(d, 1 - c)
        assert all(x == (a0 - p) * c ** n + p for n, x in enumerate(first(c, lambda n: d, a0, 12)))
    assert first(1, lambda n: 4, 7, 6) == [7 + 4 * n for n in range(6)]
    assert first(3, lambda n: -4, 5, 9) == [3 * 3 ** n + 2 for n in range(9)] and first(2, lambda n: 3, 1, 5)[-1] == 61 == 16 + 3 * 15
    assert first(3, lambda n: 1, 1, 3) == [1, 4, 13] == [(3 ** (k + 1) - 1) // 2 for k in range(3)]
    a = [1]
    for n in range(1, 10):
        a.append(2 * n * a[-1])
        assert a[n] == 2 ** n * factorial(n)
    assert a[4] == 384 and sum(i.bit_length() - 1 for i in range(1, 17)) == 38


@proves("trick-sum-product", "trick-largest-root", "ex-from-roots", "ex-roots-double", "ex-growth", "ex-weight-zero", "ex-third-order")
def characteristic():
    """Each closed form against 20 terms; for all small roots, sum and product give the rule."""
    assert linear([1, 6], [3, 4], 20) == [2 * 3 ** n + (-2) ** n for n in range(20)] and linear([1, 6], [3, 4], 3)[2] == 22
    for r, s in product(range(-4, 5), repeat=2):
        for A, B in ((1, 1), (2, -1)):
            row = [A * r ** n + B * s ** n for n in range(8)]
            assert linear([r + s, -r * s], row[:2], 8) == row
    assert (3 + 4, 3 * 4) == (7, 12) and (4 - 1, 4 * -1) == (3, -4)
    assert not any(r + s == 1 and r * s == -1 for r in range(-9, 10) for s in range(-9, 10))
    assert linear([6, -9], [2, 9], 20) == [(n + 2) * 3 ** n for n in range(20)]
    g = linear([1, 6], [1, 1], 30)
    assert all(5 * x == 3 * 3 ** n + 2 * (-2) ** n for n, x in enumerate(g)) and abs(g[-1] / g[-2] - 3) < 1e-3
    assert linear([7, -12], [1, 3], 20) == [3 ** n for n in range(20)]
    assert linear([6, -11, 6], [3, 6, 14], 12) == [1 + 2 ** n + 3 ** n for n in range(12)] and 1 + 32 + 243 == 276


@proves("trick-read-digits", "trick-test-shapes", "ex-digits-ones", "ex-josephus", "ex-levels", "ex-base-three")
def halving():
    """Digits against the rules for n up to 600; the circle is played."""
    J = lambda n: halves(n, lambda x: 2 * x - 1, lambda x: 2 * x + 1)
    assert all(halves(n, lambda x: x + 1, lambda x: x + 1) == len(bin(n)) - 2 for n in range(1, 600)) and len(bin(1000)) - 2 == 10
    assert all(J(n) == circle(n) == 2 * (n - 2 ** (n.bit_length() - 1)) + 1 for n in range(1, 600)) and J(9) == 3 and [J(1), J(2), J(5)] == [1, 1, 3]
    assert J(2 + 1) == 3 and J(4 + 1) == 3 != 5
    assert all(halves(n, lambda x: x, lambda x: x + 1) == bin(n).count("1") for n in range(1, 600)) and bin(53) == "0b110101"
    T = [1]
    for k in range(1, 10):
        T.append(2 * T[-1] + 3)
    assert T[4] == 61 and all(t == 4 * 2 ** k - 3 for k, t in enumerate(T))
    assert all(halves(n, lambda x: 3 * x, lambda x: 3 * x + 1) == int(bin(n)[2:], 3) for n in range(1, 600)) and int("1101", 3) == 37


@proves("trick-clash", "trick-two-checks", "ex-forced-linear", "ex-forced-constant", "ex-forced-clash", "ex-double-clash")
def forced():
    """Each solution against 20 terms, and the guess that cannot work."""
    N = range(20)
    assert first(3, lambda n: 2 ** n, 1, 20) == [3 ** (n + 1) - 2 ** (n + 1) for n in N]
    assert first(3, lambda n: 4 * n, 2, 20) == [5 * 3 ** n - 2 * n - 3 for n in N]
    a, b, c = [3, 6], [0, 1], None
    for n in range(2, 20):
        a.append(5 * a[-1] - 6 * a[-2] + 2)
        b.append(4 * b[-1] - 4 * b[-2] + 2 ** n)
    assert a == [2 ** n + 3 ** n + 1 for n in N] and 2 * b[4] == 2 * 128 and all(2 * x == n * n * 2 ** n for n, x in enumerate(b))
    assert first(2, lambda n: 2 ** n, 3, 20) == [(n + 3) * 2 ** n for n in N]
    assert all(C * 2 ** n - 2 * C * 2 ** (n - 1) == 0 for C in range(-5, 6) for n in range(1, 6))
    assert first(1, lambda n: 5, 4, 20) == [4 + 5 * n for n in N]


# ---- Lesson 3 ----
@proves("trick-first-terms", "trick-space-out", "ex-moves", "ex-finite", "ex-binomials", "ex-moves-sign", "ex-moves-square")
def rows():
    """Every closed form by long division."""
    sq = power([1, -1], 2)
    n = 12
    assert series([3, 1], sq, n) == [4 * k + 3 for k in range(n)] and series([0, 1], sq, n) == list(range(n))
    assert all(series([1], power([1, -1], k), 2) == [1, k] for k in range(1, 7))
    assert series([1], power([1, 0, -1], 2), 5) == [1, 0, 2, 0, 3] and series([0, 1], [1, 0, -1], 4) == [0, 1, 0, 1]
    assert series([0, 0, 1], [1, 0, -1], 7) == [0, 0, 1, 0, 1, 0, 1]
    assert series([1, 0, 0, 0, 0, -1], [1, -1], n) == [1] * 5 + [0] * 7
    assert power([1, 1], 5) == [1, 5, 10, 10, 5, 1]
    assert series([1], [1, 0, -1], 6) == [1, 0, 1, 0, 1, 0]
    assert series([0, 1, 1], power([1, -1], 3), n) == [k * k for k in range(n)]


@proves("trick-shifted-rows", "trick-mirror", "ex-product", "ex-over", "ex-stops", "ex-coins", "ex-cut-off")
def coefficients():
    """Every coefficient by listing the picks."""
    for k in range(1, 6):
        assert series([1], power([1, -1], k), 10) == [comb(n + k - 1, k - 1) for n in range(10)] == [picks([[0]] * k, n) for n in range(10)]
    assert picks([[2]] * 3, 10) == 15 == comb(6, 2)
    assert series([1, 2], power([1, -1], 3), 3)[2] == 12 and series([1], power([1, -1], 3), 5) == [1, 3, 6, 10, 15]
    assert series([1, 2], power([1, -1], 2), 12) == [3 * n + 1 for n in range(12)]
    assert series([2, 3], power([1, -1], 2), 12) == [5 * n + 2 for n in range(12)]
    die = power([1] * 6, 3)
    assert die == die[::-1] and die[10] == die[5] == 21 == comb(12, 2) - 3 * comb(6, 2)
    assert power([1, 1, 1], 3)[3] == 7 == comb(5, 2) - 3
    assert sum(a + 2 * b + 3 * c == 5 for a in range(6) for b in range(3) for c in range(2)) == 5


@proves("trick-read-bottom", "trick-cover", "ex-split", "ex-whole-two", "ex-read-rule", "ex-triangle-numbers")
def solved():
    """The rule, the fraction and the formula give the same row, for all small rules."""
    for p, q, a0, a1 in product(range(-3, 4), range(-3, 4), range(-2, 3), range(-2, 3)):
        assert series([a0, a1 - p * a0], [1, -p, -q], 10) == linear([p, q], [a0, a1], 10)
    assert first(2, lambda n: 3, 1, 10) == [4 * 2 ** n - 3 for n in range(10)] == series([1, 2], [1, -3, 2], 10)
    assert series([1], [1, -5, 6], 10) == [3 * 3 ** n - 2 * 2 ** n for n in range(10)]
    for a, b, u, v in product(range(-3, 4), range(-3, 4), range(-2, 3), range(-2, 3)):
        if a and b and a != b:
            A, B = (u + F(v, a)) / (1 - F(b, a)), (u + F(v, b)) / (1 - F(a, b))
            assert series([u, v], [1, -a - b, a * b], 8) == [A * a ** n + B * b ** n for n in range(8)]
    assert linear([5, -6], [1, 4], 12) == [2 * 3 ** n - 2 ** n for n in range(12)]
    assert series([1], [1, -3, -10], 5) == [1, 3, 19, 87, 451] and (5 - 2, 5 * -2) == (3, -10)
    assert series([0, 1], power([1, -1], 3), 12) == [n * (n + 1) // 2 for n in range(12)] == first(1, lambda n: n, 0, 12)


finish("10-recurrences")
