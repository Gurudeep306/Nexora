"""Chapter 5: every practice question, worked out by listing the functions."""
from fractions import Fraction
from itertools import combinations, product
from math import comb

from _bank import Practice
from _examples05 import ALL_F, funs, groups, halve_or_add, img, one, onto, pre, subsets, trip

P = Practice("05-functions")
Z = range(-60, 61)

P.is_("01-q01", {l: one([f(x) for x in Z]) for l, f in {"A": lambda x: 3 * x - 2, "B": lambda x: x * x + x, "C": lambda x: x**3, "D": lambda x: abs(x) + x}.items()})
inverse = {"A": lambda u, v: (Fraction(u - v, 3), Fraction(u + 2 * v, 3)), "B": lambda u, v: (Fraction(u + v, 3), Fraction(u - 2 * v, 3)),
           "C": lambda u, v: (u + v, u - 2 * v), "D": lambda u, v: (Fraction(u + v, 3), Fraction(2 * v - u, 3))}
P.is_("01-q02", {l: all(g(2 * x + y, x - y) == (x, y) for x, y in product(range(-9, 10), repeat=2)) for l, g in inverse.items()})
one_exists, onto_exists = (lambda m, n: m <= n), (lambda m, n: m >= n)
assert all(any(map(one, funs(m, n))) == one_exists(m, n) and any(onto(f, n) for f in funs(m, n)) == onto_exists(m, n) for m, n in product(range(1, 5), repeat=2))
P.is_("01-q03", {"A": one_exists(16, 2**4), "B": onto_exists(4, 16), "C": onto_exists(2**4, 16), "D": one_exists(2**4, 4)})
P.is_("01-q04", sum(one_exists(4, k) and onto_exists(2**4, k) for k in range(1, 100)))
P.is_("01-q05", groups(halve_or_add(7), 400, 60))
P.is_("01-q06", sum(all(f[f[x]] == x for x in range(4)) for f in funs(4, 4)))

T = [(f, g, b, c) for a, b, c in product((1, 2, 3), repeat=3) for f in funs(a, b) for g in funs(b, c) if one(trip(f, g))]
P.is_("02-q01", {"A": all(one(f) for f, *_ in T), "B": all(one(g) for _, g, *_ in T), "C": all(len(f) <= c for f, g, b, c in T), "D": all(one(g) for f, g, b, c in T if onto(f, b))})
T = [(f, g) for f in funs(5, 3) for g in funs(3, 3) if onto(trip(f, g), 3)]
P.is_("02-q02", {"A": all(one(g) and onto(g, 3) and onto(f, 3) for f, g in T), "B": all(onto(g, 3) for f, g in T) and any(not onto(f, 3) for f, g in T),
                 "C": all(one(f) for f, g in T), "D": all(one(g) for f, g in T) and any(not onto(g, 3) for f, g in T)})


def always(rule, back=False, only=lambda f: True):
    return all(rule(f, X, Y) for f, n in ALL_F if only(f) for X in subsets(n if back else len(f)) for Y in subsets(n if back else len(f)))


s = (always(lambda f, X, Y: img(f, X | Y) == img(f, X) | img(f, Y)), always(lambda f, X, Y: img(f, X - Y) == img(f, X) - img(f, Y)),
     always(lambda f, X, Y: pre(f, X - Y) == pre(f, X) - pre(f, Y), back=True))
P.is_("02-q03", {"A": s == (True, False, False), "B": s == (True, False, True), "C": s == (False, True, True), "D": all(s)})
P.is_("02-q04", len(pre([x % 6 for x in range(20)], {0, 1, 5})))
P.is_("02-q05", {"A": always(lambda f, X, Y: img(f, X & Y) == img(f, X) & img(f, Y), only=one), "B": always(lambda f, X, Y: pre(f, img(f, X)) == X, only=one),
                 "C": always(lambda f, X, Y: img(f, pre(f, X)) == X, back=True, only=one), "D": always(lambda f, X, Y: len(img(f, X)) == len(X), only=one)})

P.is_("03-q01", sum(f[0] == f[1] for f in funs(4, 3)))
P.is_("03-q02", sum(any(y + 1 in (2, 4) for y in f) for f in funs(3, 4)))
P.is_("03-q03", sum(all(a < b for a, b in zip(w, w[1:])) for w in funs(4, 10)))
assert comb(10, 4) == len(list(combinations(range(10), 4))) == 210
P.is_("03-q04", sum(one(f) and f[0] < f[1] for f in funs(4, 6)))
P.is_("03-q05", sum(onto(f, 3) for f in funs(5, 3)))
log2F = len(subsets(3))                                                         # F: functions from P(3) to {0, 1}, 2^8 of them; N = 2^|F|
assert 2**log2F == 256
P.is_("03-q06", log2F)
P.done()
