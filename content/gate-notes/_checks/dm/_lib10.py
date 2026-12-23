"""Chapter 10: strings, tilings, recurrences and power series, each by listing. Asked by tests/discrete-recurrences.test.js too.

    python3 content/gate-notes/_checks/dm/_lib10.py < jobs.json
"""
import json
import sys
from fractions import Fraction as F
from itertools import product


def words(n, abc, bad):
    """Words of length n without the piece bad."""
    return sum(bad not in "".join(w) for w in product(abc, repeat=n))


def tilings(n, sizes):
    """Lists of sizes with the sum n, the order counts."""
    return 1 if n == 0 else sum(tilings(n - s, sizes) for s in sizes if s <= n)


def linear(back, start, count):
    """a(n) = back[0] a(n-1) + back[1] a(n-2) + …"""
    a = list(start)
    while len(a) < count:
        a.append(sum(c * a[-1 - i] for i, c in enumerate(back)))
    return a[:count]


def first(c, extra, start, count, at=0):
    """a(n) = c a(n-1) + extra(n), the first value has the number at."""
    a = [start]
    while len(a) < count:
        a.append(c * a[-1] + extra(at + len(a)))
    return a


def halves(n, zero, one):
    """f(1) = 1, f(2n) = zero(f(n)), f(2n+1) = one(f(n))."""
    return 1 if n == 1 else (one if n % 2 else zero)(halves(n // 2, zero, one))


def circle(n):
    """Every second one leaves, by playing it."""
    left = list(range(1, n + 1))
    while len(left) > 1:
        left = left[2:] + left[:1]
    return left[0]


def times(a, b, count):
    return [sum(a[i] * b[k - i] for i in range(k + 1) if i < len(a) and k - i < len(b)) for k in range(count)]


def series(top, bottom, count):
    """The coefficients of top/bottom by long division."""
    out = []
    for n in range(count):
        t = top[n] if n < len(top) else 0
        out.append(F(t - sum(bottom[i] * out[n - i] for i in range(1, min(n, len(bottom) - 1) + 1)), bottom[0]))
    return out


def power(p, k):
    out = [1]
    for _ in range(k):
        out = times(out, p, len(out) + len(p) - 1)
    return out


def picks(sets, goal):
    """Ways to take one power from each set with the sum goal; a set is [from] (no end) or a list of powers."""
    if not sets:
        return int(goal == 0)
    head = range(sets[0][0], goal + 1) if len(sets[0]) == 1 else sets[0]
    return sum(picks(sets[1:], goal - x) for x in head if x <= goal)


ASK = {"words": words, "tilings": tilings, "linear": linear, "circle": circle, "picks": picks,
       "series": lambda top, bottom, count: [int(x) for x in series(top, bottom, count)]}
if __name__ == "__main__":
    print(json.dumps([ASK[j["ask"]](*j["with"]) for j in json.load(sys.stdin)]))
