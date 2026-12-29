"""The floating-point unit of lesson 05-05, a second engine: exact fractions instead of shifted bits.
Compared with client/src/motion/computer/rules/fpu.ts by tests/computer-fpu.test.js."""
import json
import sys
from fractions import Fraction as F


def nearest(v, digits):
    """The number with that many binary digits that is nearest to v; in the middle, the even one."""
    if v == 0:
        return F(0)
    unit = F(1)
    while abs(v) / unit >= 2**digits:
        unit *= 2
    while abs(v) / unit < 2 ** (digits - 1):
        unit /= 2
    return round(v / unit) * unit  # round() of a Fraction takes the even one in the middle


def value(s, e, m):
    return (-1) ** s * F(m, 8) * F(2) ** e


def add(a, b):
    return nearest(value(*a) + value(*b), 4)


def times(a, b):
    return nearest(value(*a) * value(*b), 4)


def rows_left(n):
    """Rows of a tree of carry-save adders, level by level: every full group of three becomes two."""
    out = [n]
    while n > 2:
        n = sum(2 if n - i >= 3 else n - i for i in range(0, n, 3))
        out.append(n)
    return out


def tree(m, q, n):
    """The rows after each level, added up: the sum never changes."""
    rows = [m << i if q >> i & 1 else 0 for i in range(n)]
    sums = [sum(rows)]
    while len(rows) > 2:
        new = []
        for i in range(0, len(rows), 3):
            g = rows[i:i + 3]
            new += g if len(g) < 3 else [g[0] ^ g[1] ^ g[2], sum((g[0] >> k & 1) + (g[1] >> k & 1) + (g[2] >> k & 1) >= 2 and 2 << k for k in range(2 * n))]
        rows = new
        sums.append(sum(rows))
    return sums


if __name__ == "__main__":
    pair = lambda v: [v.numerator, v.denominator]
    does = {"add": lambda a, b: pair(add(a, b)), "times": lambda a, b: pair(times(a, b)), "levels": rows_left, "tree": tree}
    print(json.dumps([does[k](*a) for k, a in json.load(sys.stdin)]))
