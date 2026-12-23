"""Chapter 9: every practice question worked out by listing."""
import os
import sys
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import gcd

sys.path.insert(0, os.path.dirname(__file__))
from _bank import Practice
from _lib09 import least, nobody, onto, phi, regions, struck, word
from ch09_lessons import forces

P = Practice("09-inclusion-pigeonhole-sums")
[t] = [t for t in range(11) if 36 + 45 + 30 - 14 - 12 - 10 + t == 77]
assert regions([36, 45, 30], [14, 10, 12], t)["any"] == 77
P.is_("01-q01", t)
r = regions([20, 15, 12], [6, 5, 4], 2)
assert r["one"] == 23
P.is_("01-q02", {"A": r["two"] == 9, "B": r["two_up"] == 11, "C": r["only"][0] == 11, "D": r["one"] == 25})
P.is_("01-q03", 600 - struck(600, [2, 3, 7]))
n = range(1, 1001)
P.is_("01-q04", {"A": struck(1000, [9, 12]) == 167, "B": sum(x % 4 == 0 and x % 6 > 0 for x in n) == 167, "C": struck(1000, [3, 9]) == 333, "D": struck(1000, [8, 12]) == 198})
P.is_("01-q05", phi(2100))
P.is_("01-q06", onto(7, 2))
P.is_("01-q07", sum(any(p[i] == i for i in range(5)) for p in permutations(range(5))))
P.is_("01-q08", word("BANANA"))

P.is_("02-q01", least([10, 10, 10, 2, 1], lambda c: max(c) >= 4))
red = least([12, 7, 5], lambda c: c[0] >= 3)
P.is_("02-q02", {l: int(t) == red for l, t in P.options("02-q02").items()})
P.is_("02-q03", len({(a % 4, b % 6) for a in range(12) for b in range(12)}) + 1)
run = lambda s: any(sum(s[i:j]) % 8 == 0 for i in range(len(s)) for j in range(i + 1, len(s) + 1))
import random
rnd = random.Random(9)
rows = [[rnd.randrange(1, 40) for _ in range(8)] for _ in range(20000)] + [[1, 2, 3, 4, 5, 6, 7, 9], list(range(8))]
P.is_("02-q04", {"A": all(map(run, rows)), "B": all(len({x % 8 for x in s}) < 8 for s in rows), "C": all(any(x % 8 == 0 for x in s) for s in rows), "D": all(sum(s) % 8 == 0 for s in rows)})


def most(good, n=20):
    """The largest set of numbers from 1 to n without a good pair (one bit per number)."""
    bad = [sum(1 << b - 1 for b in range(1, n + 1) if b != a and good(min(a, b), max(a, b))) for a in range(1, n + 1)]
    def go(left):
        if not left:
            return 0
        i = left.bit_length() - 1
        rest = left & ~(1 << i)
        return max(1 + go(rest & ~bad[i]), go(rest) if rest & bad[i] else 0)
    return go((1 << n) - 1)


assert most(lambda a, b: a + b == 13, 12) == 6 and forces(12, 7, lambda a, b: a + b == 13)
goals = {"A": lambda a, b: a + b == 21, "B": lambda a, b: b - a == 1, "C": lambda a, b: b % a == 0, "D": lambda a, b: a + b == 20}
P.is_("02-q05", {l: most(g) < 11 for l, g in goals.items()})
P.is_("02-q06", most(lambda a, b: b - a == 4) + 1)

P.is_("03-q01", sum(x for x in range(1, 101) if x % 3))
P.is_("03-q02", sum(x ** 3 for x in range(11, 21)))
P.is_("03-q03", float(sum(F(1, k * (k + 3)) for k in range(1, 98, 3))))
x = F(1)
for k in range(2, 11):
    x *= 1 - F(1, k * k)
P.is_("03-q04", float(x))
P.is_("03-q05", sum(k * k for j in range(1, 11) for k in range(1, j + 1)))
P.is_("03-q06", sum(1 for i in range(1, 9) for j in range(1, i + 1) for k in range(1, j + 1)))
P.done()
