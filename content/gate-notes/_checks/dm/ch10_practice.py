"""Chapter 10: every practice question worked out by listing or by running the code."""
import os
import sys
from itertools import groupby, product
from math import comb

sys.path.insert(0, os.path.dirname(__file__))
from _bank import Practice
from _lib10 import first, halves, linear, picks, power, series, tilings, words

P = Practice("10-recurrences")
P.is_("01-q01", sum(max(len(list(g)) for _, g in groupby(w)) < 3 for w in product("01", repeat=7)))
a = [words(n, "01", "10") for n in range(1, 10)]
forms = {"A": lambda x, y: x + y, "B": lambda x, y: x + 1, "C": lambda x, y: 2 * x - 1, "D": lambda x, y: x + 2}
P.is_("01-q02", {l: all(f(a[i - 1], a[i - 2]) == a[i] for i in range(2, 9)) for l, f in forms.items()})
P.is_("01-q03", tilings(8, [1, 2, 5]))


def f(n):
    if n == 0:
        return 1
    r = 0
    for _ in range(n):
        r += f(n - 1)
    return r + 1


def t(n):
    return 1 if n <= 1 else 1 + t(n - 1) + t(n - 1) + t(n - 2)


P.is_("01-q04", f(5))
P.is_("01-q05", t(5))
known = {1, 2}
for n in range(4, 40):
    if n - 3 in known:
        known.add(n)
P.is_("01-q06", {l: int(o[2:-1]) in known for l, o in P.options("01-q06").items()})

P.is_("02-q01", first(1, lambda n: 2 * n, 5, 21)[-1])
row = first(4, lambda n: -3, 2, 8)
P.is_("02-q02", {l: [g(n) for n in range(8)] == row for l, g in {"A": lambda n: 3 * 4 ** n - 1, "B": lambda n: 3 * n + 2, "C": lambda n: 2 * 4 ** n - 3, "D": lambda n: 4 ** n + 1}.items()})
P.is_("02-q03", linear([4, -4], [1, 6], 6)[5])
r = lambda x, y: linear([1, 2], [x, y], 30)
N = range(30)
P.is_("02-q04", {"A": r(1, 2) == [2 ** n for n in N], "B": r(2, 1) == [2 ** n + (-1) ** n for n in N], "C": abs(r(1, -1)[-1]) > 2 ** 20, "D": r(0, 3) == [2 ** n - (-1) ** n for n in N]})
P.is_("02-q05", halves(100, lambda x: 3 * x + 1, lambda x: 3 * x + 1))
g = lambda n: halves(n, lambda x: x, lambda x: x + 1)
K = range(1, 12)
P.is_("02-q06", {"A": all(g(2 ** k) == 1 for k in K), "B": all(g(2 ** k - 1) == k for k in K), "C": all(g(2 ** k + 1) == 2 for k in K), "D": all(g(3 * 2 ** k) == k + 2 for k in K)})
left = lambda s: [s(n) - 3 * s(n - 1) + 2 * s(n - 2) for n in range(2, 10)]
want = [2 ** n for n in range(2, 10)]
fits = lambda shape: any(left(lambda n: C * shape(n) / 2) == want for C in range(-40, 41))
line = any(left(lambda n: C * n + D) == want for C in range(-9, 10) for D in range(-9, 10))
P.is_("02-q07", {"A": fits(lambda n: 2 ** n), "B": fits(lambda n: n * n * 2 ** n), "C": fits(lambda n: n * 2 ** n), "D": line})
P.is_("02-q08", first(2, lambda n: n, 0, 11)[-1])

sq = power([1, -1], 2)
P.is_("03-q01", {l: series(s, sq, 10) == [3 * n - 1 for n in range(10)] for l, s in {"A": [-1, 4], "B": [-1, 3], "C": [3, -1], "D": [-1, 2]}.items()})
P.is_("03-q02", {"A": series([1], [1, 2], 4) == [1, -2, 4, -8], "B": series([0, 0, 1], [1, -1], 5) == [0, 0, 1, 1, 1], "C": series([1], [1, 0, -1], 5) == [0, 1, 0, 1, 0], "D": series([1], power([1, -1], 3), 4) == [1, 3, 6, 10]})
P.is_("03-q03", picks([[1]] * 4, 9))
P.is_("03-q04", sum(sum(b) == 8 for b in product(range(5), repeat=3)))
s = linear([1, 2], [1, 3], 10)
P.is_("03-q05", {l: series(*x, 10) == s for l, x in {"A": ([1], [1, -1, -2]), "B": ([1, 3], [1, -1, -2]), "C": ([1, 2], [1, 1, 2]), "D": ([1, 2], [1, -1, -2])}.items()})
P.is_("03-q06", int(series([1, 1], [1, -2, -1], 5)[4]))
P.done()
