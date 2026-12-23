"""Chapter 10: every past question of the chapter, its key derived again, and the trick on its page with the case where it fails."""
import os
import sys
from fractions import Fraction as F
from itertools import product
from math import ceil, comb, factorial, isqrt, sqrt

sys.path.insert(0, os.path.dirname(__file__))
from _bank import BANK, key, options, pick
from _lib10 import first, halves, linear, picks, power, series, tilings, words
from _tricks import proves


def fits(q, forms, row, start):
    """The options whose recurrence makes the listed row."""
    pick(q, {l: all(f(row, n) == row[n] for n in range(start, len(row))) for l, f in forms.items()})


@proves("cse-2016-1-cs-2", "cse-2015-1-cs-49", "cse-2008-cs-78")
def strings():
    """The options against the counts of all strings up to length 10, and the lengths where the tricks separate them."""
    no = [words(n, "01", "11") for n in range(11)]
    assert no == [words(n, "01", "00") for n in range(11)] and no[1:6] == [2, 3, 5, 8, 13]
    f = {"A": lambda a, n: a[n - 1] + 2 * a[n - 2], "B": lambda a, n: a[n - 1] + a[n - 2], "C": lambda a, n: 2 * a[n - 1] + a[n - 2], "D": lambda a, n: 2 * a[n - 1] + 2 * a[n - 2]}
    fits("cse-2016-1-cs-2", f, no, 3)
    assert [f[l](no, 3) for l in "ABCD"] == [7, 5, 8, 10]
    has = [2 ** n - x for n, x in enumerate(no)]
    g = {l: (lambda p, q: lambda a, n: p * a[n - 2] + q * a[n - 1] + 2 ** (n - 2))(p, q) for l, (p, q) in {"A": (1, 1), "B": (1, 2), "C": (2, 1), "D": (2, 2)}.items()}
    fits("cse-2015-1-cs-49", g, has, 3)
    assert has[1:5] == [0, 1, 3, 8] and [g[l](has, 4) for l in "ABCD"] == [8, 11, 9, 12] and g["A"](has, 3) == g["C"](has, 3) == 3
    h = {"A": lambda a, n: 2 * a[n - 1], "B": lambda a, n: a[n // 2] + 1, "C": lambda a, n: a[n // 2] + n, "D": lambda a, n: a[n - 1] + a[n - 2]}
    fits("cse-2008-cs-78", h, no, 3)
    assert h["B"](no, 2) == no[2] == 3 and words(3, "01", "111") == 7 and [words(n, "01", "111") for n in range(3)] == [1, 2, 4]


@proves("cse-2008-cs-79")
def fifth():
    """13 is not among the options 5, 7, 8 and 16, so all got the marks; 1, 1, 2, 3, 5 leads to option A."""
    assert words(5, "01", "00") == 13 and 13 not in [int(t) for t in options("cse-2008-cs-79").values()]
    assert BANK["cse-2008-cs-79"]["answer"] == "MTA" and linear([1, 1], [1, 1], 5)[-1] == 5 == int(options("cse-2008-cs-79")["A"])


@proves("cse-2014-1-cs-49")
def pennants():
    """89, by listing; the tenth Fibonacci number is 55."""
    assert tilings(10, [1, 2]) == 89 and linear([1, 1], [1, 1], 10)[-1] == 55
    lo, hi = map(float, BANK["cse-2014-1-cs-49"]["answer"].split(" to "))
    assert lo <= 89 <= hi


@proves("cse-1992-b-7-a", "cse-1992-b-7-b")
def loops():
    """The pseudo code run as printed for n = 1, 2, 3 with the first value cut to 2 or 3; F(n) = 3^(n!)."""
    def code(n, base, add=False):
        f1 = 1
        if n == 1:
            return base
        for _ in range(n):
            c = 0
            for _ in range(code(n - 1, base, add)):
                c += 1
            f1 = f1 + c if add else f1 * c
        return f1
    assert [code(n, 3) for n in (1, 2, 3)] == [3, 3 ** 2, 3 ** 6] and code(4, 2) == 2 ** 24 == (2 ** 6) ** 4
    assert all((3 ** factorial(n - 1)) ** n == 3 ** factorial(n) for n in range(2, 6))
    assert all(code(n, 3, True) == 1 + n * code(n - 1, 3, True) for n in range(2, 6))
    assert (3 ** 2 + 1) ** 3 + 1 not in [3 ** k for k in range(12)]


@proves("cse-2000-b-3", "cse-1996-b-57")
def inductions():
    """ceil(n/2) for 500 terms, n - 1 with max; f(n+3) = 2f(n+1) + f(n), and exactly every third one is even."""
    s, t = [0, 1, 1], [0, 1, 1]
    for n in range(3, 500):
        s.append(1 + min(s[-1], s[-2]))
        t.append(1 + max(t[-1], t[-2]))
    assert all(s[n] == ceil(n / 2) for n in range(1, 500)) and all(t[n] == n - 1 for n in range(2, 500)) and all(s[n] == 1 + s[n - 2] for n in range(3, 500))
    f = [0] + linear([1, 1], [1, 1], 300)
    assert all(f[n + 3] == 2 * f[n + 1] + f[n] for n in range(1, 290)) and all((f[n] % 2 == 0) == (n % 3 == 0) for n in range(1, 300))


@proves("cse-2016-1-cs-27", "cse-1998-a-58-a")
def unrolled():
    """198 * 10^4 term by term; 2^(n-1) + 1."""
    a = first(1, lambda n: 6 * n * n + 2 * n, 8, 99, at=1)
    assert a[-1] == 198 * 10 ** 4 and all(x == 2 * n * (n + 1) ** 2 for n, x in enumerate(a, 1))
    lo, hi = map(float, BANK["cse-2016-1-cs-27"]["answer"].split(" to "))
    assert lo <= 198 <= hi and first(1, lambda n: 6 * n * n + 2 * n, 10, 99, at=1)[-1] == a[-1] + 2
    x = first(2, lambda n: -1, 2, 30, at=1)
    assert x[:3] == [2, 3, 5] and all(v == 2 ** (n - 1) + 1 for n, v in enumerate(x, 1))


@proves("cse-2003-cs-35", "cse-2002-a-3")
def small_values():
    """The options at m = 1 to 6: A and B agree up to 3; the reprint with a minus under the root fits no option."""
    T = [0, 1]
    U = [0, 1]
    for n in range(1, 60):
        T.append(T[-1] + isqrt(n + 1))
        U.append(U[-1] + isqrt(n - 1))
    f = {"A": lambda m: F(m, 6) * (21 * m - 39) + 4, "B": lambda m: F(m, 6) * (4 * m * m - 3 * m + 5), "C": lambda m: m / 2 * (3 * m ** 2.5 - 11 * m + 20) - 5, "D": lambda m: F(m, 6) * (5 * m ** 3 - 34 * m * m + 137 * m - 104) + F(5, 6)}
    same = lambda g, V: all(abs(g(m) - V[m * m]) < 1e-9 for m in range(1, 7))
    pick("cse-2003-cs-35", {l: same(g, T) for l, g in f.items()})
    assert not any(same(g, U) for g in f.values()) and [T[1], T[4], T[9], T[16]] == [1, 5, 16, 38]
    assert [f["A"](m) for m in (1, 2, 3, 4)] == [1, 5, 16, 34]
    t = first(3, lambda k: 1, 1, 8)
    assert t[:3] == [1, 4, 13] and all(v == (3 ** (k + 1) - 1) // 2 for k, v in enumerate(t)) and [2 ** k for k in (0, 1, 2)] == [1, 2, 4]
    key("cse-2002-a-3", "B")


@proves("cse-2024-2-cs-5", "cse-2023-cs-5")
def roots():
    """2^n exactly; the Lucas numbers from option A, and what B, C and D give at n = 1."""
    assert linear([5, -6], [1, 2], 40) == [2 ** n for n in range(40)] and linear([5, -6], [1, 3], 40) == [3 ** n for n in range(40)]
    key("cse-2024-2-cs-5", "A")
    a, b, c = (1 + sqrt(5)) / 2, (1 - sqrt(5)) / 2, (1 - sqrt(5)) / 3
    L = [None] + linear([1, 1], [1, 3], 20)
    f = {"A": lambda n: a ** n + b ** n, "B": lambda n: a ** n - c ** n, "C": lambda n: a ** n + c ** n, "D": lambda n: a ** n - b ** n}
    pick("cse-2023-cs-5", {l: all(abs(g(n) - L[n]) < 1e-6 for n in range(1, 20)) for l, g in f.items()})
    assert [round(f[l](1), 2) for l in "BCD"] == [2.03, 1.21, round(sqrt(5), 2)] and abs(f["A"](2) - 3) < 1e-9


@proves("cse-2022-cs-41")
def binary():
    """A, B, C hold for n up to 12 and D fails at n = 2, though it holds at n = 1."""
    f = lambda n: halves(n, lambda x: 2 * x - 1, lambda x: 2 * x + 1)
    assert [f(n) for n in range(1, 10)] == [1, 1, 3, 1, 3, 5, 7, 1, 3] and [f(5 * 2 ** k) for k in range(4)] == [3, 5, 9, 17]
    N = range(1, 13)
    holds = {"A": all(f(2 ** n - 1) == 2 ** n - 1 for n in N), "B": all(f(2 ** n) == 1 for n in N), "C": all(f(5 * 2 ** n) == 2 ** (n + 1) + 1 for n in N), "D": all(f(2 ** n + 1) == 2 ** n + 1 for n in N)}
    assert BANK["cse-2022-cs-41"]["answer"] in (["A", "B", "C"], "A,B,C", "A;B;C") and [l for l, ok in holds.items() if ok] == ["A", "B", "C"]
    assert f(3) == 3 and f(5) == 3 != 5


@proves("cse-2022-cs-26", "cse-2018-cs-1", "cse-2005-cs-50", "cse-2017-2-cs-47")
def closed_forms():
    """Every option expanded to 12 terms by long division."""
    n = 12
    sq, sq2 = power([1, -1], 2), power([1, 0, -1], 2)
    ones = [1] * n
    want = [k + 1 if k % 2 else 1 for k in range(n)]
    tops = {"A": [0, 1, 0, 1], "B": [0, 3, 0, -1], "C": [0, 2], "D": [0, 1]}
    pick("cse-2022-cs-26", {l: [a + b for a, b in zip(series(t, sq2, n), ones)] == want for l, t in tops.items()})
    assert [series(tops[l], sq2, 4)[3] for l in "ABCD"] == [3, 5, 4, 2] and series([0, 1], sq2, 2)[1] == 1
    tops = {"A": [3], "B": [0, 3], "C": [2, -1], "D": [3, -1]}
    pick("cse-2018-cs-1", {l: series(t, sq, n) == [2 * k + 3 for k in range(n)] for l, t in tops.items()})
    assert series([3], sq, 2) == [3, 6]
    assert series([1], sq, n) == [k + 1 for k in range(n)] and series([0, 1], sq, n) == list(range(n))
    key("cse-2005-cs-50", "C")
    a = series([1, 1], power([1, -1], 3), n)
    assert a == [(k + 1) ** 2 for k in range(n)] and series([1], power([1, -1], 3), 4) == [1, 3, 6, 10]
    key("cse-2017-2-cs-47", int(a[3] - a[0]))


@proves("cse-2016-1-cs-26")
def twelve():
    """10 picks; with factors that stop at x^5 only 7."""
    key("cse-2016-1-cs-26", picks([[3]] * 3, 12))
    assert picks([[3]] * 3, 12) == comb(5, 2) == 10 and picks([[3, 4, 5]] * 3, 12) == 7


if __name__ == "__main__":
    print("21 past questions of chapter 10 worked out")
