"""Chapter 5: the rules, the worked examples and the numbers in the figures of the three lessons."""
from fractions import Fraction
from itertools import product
from math import comb, factorial, perm

import _figs05
from _examples05 import ALL_F, SMALL, funs, groups, halve_or_add, img, one, onto, onto_sum, pre, subsets, trip

_figs05.FIGS.check("05-functions")

# 1. One-one, onto, inverse
assert (-1)**2 == 1**2 and all(x * x != 3 for x in range(-9, 10)) and len({x * x for x in range(100)}) == 100
assert all((lambda y: Fraction(y + 3) / (y - 2))(Fraction(2 * x + 3, x - 1)) == x for x in range(-50, 50) if x != 1)
assert Fraction(2 * 2 + 3, 2 - 1) == 7 and Fraction(7 + 3, 7 - 2) == 2 and all(2 * x + 3 != 2 * (x - 1) for x in range(-50, 50))
assert [k for k in range(1, 20) if 3 <= k <= 2**3] == [3, 4, 5, 6, 7, 8]
assert all(one(f) == onto(f, n) for n in range(1, 6) for f in funs(n, n))
assert groups(lambda top: [t for n in range(1, top - 3) for t in ((n, n + 2), (n, n + 3))], 100, 50) == 1
assert [groups(halve_or_add(k), 40 * k, 3 * k) for k in (3, 5, 7, 9)] == [2, 2, 3, 3]
for n in range(1, 7):
    swaps = [f for f in funs(n, n) if all(f[f[x]] == x for x in range(n))]
    assert all(one(f) and onto(f, n) for f in swaps) and all(any(f[x] == x for x in range(n)) for f in swaps) == (n % 2 == 1)
h = {(a, b): (2 * a + 1) * 2**b - 1 for a in range(300) for b in range(10)}
assert len(set(h.values())) == len(h) and set(range(500)) <= set(h.values()) and h[1, 3] == 23 and h[0, 3] == 7 and h[6, 0] == 12

# 2. Composition and images
assert all(onto(g, c) for f, g, b, c in SMALL if onto(trip(f, g), c)) and all(one(f) for f, g, b, c in SMALL if one(trip(f, g)))
assert any(onto(trip(f, g), c) and not onto(f, b) for f, g, b, c in SMALL) and any(one(trip(f, g)) and not one(g) for f, g, b, c in SMALL)
g_, f_ = {1: "a", 2: "b"}, {"a": "x", "b": "y", "c": "y"}
assert {f_[g_[k]] for k in g_} == set(f_.values()) and set(g_.values()) != set(f_)
sq = {x: x * x for x in range(-2, 3)}
E, F = {-2, 0}, {0, 2}
assert {sq[x] for x in E & F} == {0} and {sq[x] for x in E} & {sq[x] for x in F} == {0, 4}
for f, n in ALL_F:
    S, T = subsets(len(f)), subsets(n)
    assert all(img(f, X | Y) == img(f, X) | img(f, Y) and img(f, X & Y) <= img(f, X) & img(f, Y) for X in S for Y in S)
    assert all(img(f, X & Y) == img(f, X) & img(f, Y) for X in S for Y in S) == one(f)
    assert all(pre(f, X | Y) == pre(f, X) | pre(f, Y) and pre(f, X & Y) == pre(f, X) & pre(f, Y) and pre(f, X - Y) == pre(f, X) - pre(f, Y) for X in T for Y in T)

# 3. Counting: every formula against the list
for m, n in product(range(1, 6), range(1, 5)):
    F_ = funs(m, n)
    assert len(F_) == n**m and sum(map(one, F_)) == perm(n, m)
    assert sum(all(a < b for a, b in zip(f, f[1:])) for f in F_) == comb(n, m) == perm(n, m) // factorial(m)
    assert sum(onto(f, n) for f in F_) == onto_sum(m, n)
    if n == 2:
        assert onto_sum(m, n) == 2**m - 2
    if n == 3:
        assert onto_sum(m, n) == 3**m - 3 * 2**m + 3
    if m == n + 1:
        assert onto_sum(m, n) == comb(n + 1, 2) * factorial(n)
assert (3**4, 4**3, 5 * 4 * 3, comb(5, 3), 2**5 - 2, 3**8) == (81, 64, 60, 10, 30, 6561)
assert [2**3, onto_sum(3, 2), perm(2, 3), 3**2, perm(3, 2)] == [8, 6, 0, 9, 6]  # the task
print("chapter 5: rules and worked examples hold")
