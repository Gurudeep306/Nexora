"""Chapter 7, lesson 3: the clock, the time, the speedup and splitting a stage."""
from fractions import Fraction as F
from math import ceil

from _pipeline import clock, cycles, time_for
from _practice import answer, choices, near
from _tricks import proves
from coalib import key


def speedup(n, delays, latch=0, old=None):
    return F(n) * F(old or sum(delays)) / F(time_for(n, delays, latch))


def halve(delays, *at):
    return [y for i, x in enumerate(delays) for y in ([F(x) / 2] * 2 if i in at else [x])]


def gain(before, after, latch=0):
    return F(clock(before, latch)) / F(clock(after, latch)) - 1


def held(work, period):
    """Stalls when each instruction needs `time` in one stage and the clock is given: once by rounding, once in the engine."""
    want = sum(m * (ceil(F(str(t)) / period) - 1) for t, m in work)
    rows = [[1, 1, ceil(F(str(t)) / period), 1] for t, m in work for _ in range(m)]
    assert max(b for s in cycles(rows) for _, b in s.values()) == len(rows) + 3 + want
    return want


assert clock([120, 200, 150], 20) == 220 and round(1000 / 220, 2) == 4.55
assert time_for(500, [70, 90, 60, 80], 10) == 50300
assert F(sum([10, 12, 14, 8]), clock([10, 12, 14, 8], 2)) == F(11, 4)
assert gain([10, 6, 4], halve([10, 6, 4], 0)) == F(2, 3)


@proves("ex-mhz", "cse-2014-3-cs-9")
def the_slowest_decides():
    """The clock is the largest delay; making any other stage faster changes nothing."""
    assert clock([4, 2, 5, 3]) == 5
    d = [5, 6, 11, 8]
    for i in (0, 1, 3):
        assert clock([1 if j == i else x for j, x in enumerate(d)]) == clock(d)
    ps = dict(A=[1, 2, 2, 1], B=[1, 1.5, 1.5, 1.5], C=[.5, 1, 1, .6, 1], D=[.5, .5, 1, 1, 1.1])
    key("cse-2014-3-cs-9", min(ps, key=lambda p: clock(ps[p])))


@proves("trick-ratio", "ex-ratio", "cse-2016-2-cs-33")
def the_unit_cancels():
    """For every scale the new frequency is the same; with a latch it is not."""
    out = set()
    for unit in (1, 2, F(1, 7), 30):
        t3 = F(3) * unit
        t1, t2 = 2 * t3, 2 * t3 * F(4, 3)
        assert t1 == t2 * 3 / 4 and max(t1, t2, t3) == t2
        out.add(3 * clock([t1, t2, t3]) / clock(halve([t1, t2, t3], 1)))
    assert out == {4}
    key("cse-2016-2-cs-33", 4)
    assert gain([6, 8, 3], halve([6, 8, 3], 1), 1) != gain([12, 16, 6], halve([12, 16, 6], 1), 1)
    assert F(1, 2) / 2 == F(1, 4)  # ex-ratio: A is the clock of 0.5 ns, B is half of it


@proves("ex-fixed", "cse-2026-1-cs-50")
def a_given_clock_rounds_up():
    """Stalls = (cycles in EX - 1) for each instruction, and the engine agrees."""
    assert held([(4.4, 10)], 2) == 20
    key("cse-2026-1-cs-50", held([(1.8, 15), (1.5, 10), (2.5, 5), (1.7, 10), (1.7, 5), (2.8, 15), (3.2, 5), (0.9, 35)], 1))


@proves("trick-bign", "ex-fifty", "ex-designs", "ex-back", "cse-2004-cs-69", "it-2005-cs-44", "cse-2021-1-cs-53", "cse-2023-cs-23", "cse-2025-2-cs-46")
def first_all_then_one_each():
    """(k + n - 1) T, the same as the engine counts."""
    for k in range(1, 7):
        for n in range(1, 20):
            assert max(b for s in cycles([[1] * k] * n) for _, b in s.values()) == time_for(n, [1] * k)
    assert time_for(50, [2, 1, 2, 1.5]) == 106
    a, b = [5] * 4, [4] * 6
    assert [time_for(n, d) for n in (1, 20) for d in (a, b)] == [20, 24, 115, 100]
    assert time_for(110, [3] * 5) == 342
    assert time_for(1000, [150, 120, 160, 140], 5) == 165495 and 1000 * 165 < 165495
    key("cse-2004-cs-69", "C")
    assert time_for(100, [3, 2, 4, 2, 3]) - time_for(100, [2] * 8) == 202
    key("it-2005-cs-44", "B")
    key("cse-2021-1-cs-53", time_for(100, [150, 120, 150, 160, 140], 5))
    key("cse-2023-cs-23", time_for(100, [10, 20, 14]))
    key("cse-2025-2-cs-46", time_for(1000, [180, 250, 150, 170, 250], 10) / 1000)


@proves("trick-longrun", "ex-ideal", "ex-own", "ex-lost", "it-2007-cs-6", "it-2008-it-40", "cse-2011-cs-41")
def the_long_run():
    """For growing n the speedup climbs to old / T and never passes it; with the sum as old time it never passes k."""
    import itertools
    for d in itertools.product((1, 2, 5), repeat=3):
        for latch in (0, 1):
            limit = F(sum(d), clock(d, latch))
            s = [speedup(n, d, latch) for n in (1, 10, 100, 10**6)]
            assert s == sorted(s) and s[-1] < limit <= 3 and limit - s[-1] < F(1, 10**4)
    assert round(float(speedup(10, [2] * 5)), 2) == 3.57
    assert F(8) / F(5, 4) == F(32, 5) and F(15, clock([2, 2, 9, 2], 1)) == F(3, 2)
    assert F(12, clock([3, 2, 5, 4, 6, 2])) == 2
    key("it-2007-cs-6", "B")
    assert round(10 / clock([2.5, 1.5, 2, 1.5, 2.5], .5), 2) == 3.33
    key("it-2008-it-40", "C")
    assert F(30, clock([5, 6, 11, 8], 1)) == F(5, 2)
    key("cse-2011-cs-41", "B")


@proves("trick-gain", "ex-wrong", "ex-twins", "ex-target", "cse-2016-1-cs-32", "cse-2017-1-cs-50")
def cut_the_slowest():
    """A cut helps only if every slowest stage is cut."""
    d = [8, 5, 4, 3]
    assert [gain(d, halve(d, i)) > 0 for i in range(4)] == [True, False, False, False]
    assert (len(d) * 8, 5 * 8) == (32, 40)
    assert gain([9, 9, 4], halve([9, 9, 4], 0)) == 0 and gain([9, 9, 4], halve([9, 9, 4], 0, 1)) == 1
    assert sum(ceil(F(x, 4)) for x in d) == 6 and F(8, 4) == 2
    g = gain([800, 500, 400, 300], [600, 350, 500, 400, 300])
    assert g == F(1, 3) and 1 - F(600, 800) == F(1, 4)
    key("cse-2016-1-cs-32", float(g) * 100)
    naive, efficient = time_for(20, [5, 4, 20, 10, 3], 2), time_for(20, [5, 4, 12, 8, 10, 3], 2)
    assert (naive, efficient) == (528, 350)
    key("cse-2017-1-cs-50", naive / efficient)


answer("nx-coa-07-03-q01", 1000 / clock([260, 310, 290, 340], 60))
answer("nx-coa-07-03-q02", held([(1.6, 40), (3.5, 30), (5.1, 20), (8, 10)], 2))
answer("nx-coa-07-03-q03", time_for(200, [12, 15, 10, 14, 11, 15], 5))
answer("nx-coa-07-03-q04", next(n for n in range(1, 99) if time_for(n, [4] * 8) < time_for(n, [6] * 4)))
answer("nx-coa-07-03-q05", float(F(1000, 125) / F(5, 2)))
near("nx-coa-07-03-q06", float(speedup(20, [30, 50, 40, 40])))
answer("nx-coa-07-03-q07", gain([900, 600, 500], [500, 450, 600, 500]) * 100)
e = [10, 10, 5]
both = halve(e, 0, 1)
answer("nx-coa-07-03-q08", choices(A=gain(e, halve(e, 0)) > 0, B=gain(e, both) == 1, C=gain(e, halve(e, 2)) > 0, D=time_for(1, both) == 25))
