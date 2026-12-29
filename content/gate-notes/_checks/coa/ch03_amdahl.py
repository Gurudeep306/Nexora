"""Chapter 3, "Amdahl's law": every speedup from old time ÷ new time, every best number by trying all of them."""
from fractions import Fraction as F
from math import isqrt

from _practice import all_answered, answer, choices
from _tricks import finish, proves
from coalib import key, options


def faster(*pieces):
    """[(old length, times as fast), …] → speedup of the whole."""
    f = lambda v: F(str(v))
    return sum(f(a) for a, _ in pieces) / sum(f(a) / f(s) for a, s in pieces)


def on_cores(alone, shared, extra, n):
    return F(alone) + F(shared, n) + F(extra) * (n - 1)


def best(alone, shared, extra, most=400):
    return min(range(1, most), key=lambda n: on_cores(alone, shared, extra, n))


r2 = lambda v: round(float(v), 2)
assert r2(faster((40, 1), (60, 3))) == 1.67 and F(100, 40) == F("2.5")
assert faster((4, 1), (2, 2)) == F("1.2") and F(6, 4) == F("1.5")
assert on_cores(20, 160, 10, 4) == 90 and on_cores(20, 160, 10, 1) == 180
assert faster((50, 2), (50, 3)) == F("2.4")
assert 1.4 - 0.06 < faster((68, 1), (32, 10)) < 1.45  # the graphics chip of the first lines: about a third of the time


@proves("trick-hundred-old", "ex-disk", "ex-designs", "ex-needed", "it-2004-it-50", "it-2007-cs-36")
def one_part():
    """Shares of the time, and counts of operations weighted by their time."""
    assert r2(faster((20, 1), (80, 2))) == 1.67
    assert r2(faster((60, 1), (40, 4))) == 1.43 and r2(F(100, 60)) == 1.67
    old, x, y = 70 * 1 + 30 * 4, 70 * F("0.8") + 120, 70 * F("1.1") + 30 * 4 * F("0.75")
    assert (old, x, y) == (190, 176, 167)
    assert faster((20, 1), (80, 6)) == 3 and F(100, 20) == 5 and all(faster((20, 1), (80, s)) < 5 for s in (10, 1000, 10**9))
    given = options("it-2004-it-50")
    readings = [faster((fl * 2, 1.2), (fx * 1, 1.1)) for fl, fx in ((2, 3), (3, 2))]
    fits = [[k for k, t in given.items() if abs(float(t) - float(v)) < 0.0006] for v in readings]
    assert fits[1] == [] and round(float(readings[1]), 3) == 1.173 and len(fits[0]) == 1
    key("it-2004-it-50", fits[0][0])
    t = {"D": F(80) + 20 * 2, "D1": 80 * F("1.3") + 20 * 2 * F("0.7"), "D2": 80 * F("0.6") + 20 * 2 * F("1.1")}
    assert [t[d] for d in ("D", "D1", "D2")] == [120, 132, 92]
    order = " > ".join(sorted(t, key=t.get))
    key("it-2007-cs-36", next(k for k, v in options("it-2007-cs-36").items() if v == order))


@proves("trick-root", "ex-eight", "ex-best", "ex-share-back", "cse-2024-1-cs-45")
def many_cores():
    """The root against trying every number of cores."""
    for shared, extra in ((160, 10), (125, 5), (90, 10), (300, 3), (64, 1)):
        root = isqrt(shared // extra)
        assert root * root * extra == shared and best(7, shared, extra) == best(50, shared, extra) == root
    assert best(0, 70, 10) in (2, 3)  # no whole root: one of the two beside it
    assert F(100) / on_cores(20, 80, 0, 4) == F("2.5") and r2(F(100) / on_cores(20, 80, 0, 8)) == 3.33 and F(100, 20) == 5
    assert best(20, 125, 5) == 5 and on_cores(20, 125, 5, 5) == 65 and on_cores(20, 125, 5, 4) == F("66.25") and r2(on_cores(20, 125, 5, 6)) == 65.83
    p = F(80) / F("0.9")
    assert (100 - p) + p / 10 == 20 and round(float(p), 1) == 88.9 and F(100) / (100 - p) == 9
    key("cse-2024-1-cs-45", best(10, 90, 10))


answer("nx-coa-03-02-q01", float(faster((25, 1), (75, 5))))
answer("nx-coa-03-02-q02", 100 / 5)
x, y = faster((80, 1), (20, 10)), faster((50, 1), (50, 1.6))
answer("nx-coa-03-02-q03", choices(A=x > y, B=y > x, C=x == y, D=min(x, y) >= F("1.5"))[0])
answer("nx-coa-03-02-q04", r2(F(370, 130)))
answer("nx-coa-03-02-q05", next(n for n in range(1, 99) if 100 / on_cores(10, 90, 0, n) >= 5))
answer("nx-coa-03-02-q06", float(on_cores(12, 300, 3, best(12, 300, 3))))
all_answered("nx-coa-03-02-")
finish("03-performance/02-amdahls-law")
