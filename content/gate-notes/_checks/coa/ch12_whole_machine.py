"""Chapter 12, "The whole machine": every number of the lessons and of their questions."""
from fractions import Fraction as F
from itertools import product
from math import log2

from _practice import answer
from _tricks import proves, finish
from _whole import cost, cycles, trips, whole_run

first, away, second = whole_run()
assert (first + away + second, first + second - 500, cost(trips(False, True, False))) == (8_004_513, 13, 201)
assert cost(trips(False, True, True)) == cost(trips(True, True, False)) == 101
assert trips(False, False, False).count("table") == 2


@proves("trick-trips", "ex-hit")
def count_the_trips():
    """The time only depends on how many trips there are; each level of the table is one more."""
    for tlb, cache in product((True, False), repeat=2):
        assert cost(trips(tlb, True, cache)) == 1 + 100 * ((not tlb) + (not cache))
    assert cost(["table"] * 2 + ["block"]) == 301


@proves("ex-never")
def three_cases_never_happen():
    """5 of the 8 combinations are possible."""
    assert sum(trips(*c) is not None for c in product((True, False), repeat=3)) == 5


@proves("ex-average")
def one_fault_in_a_million():
    """The average access of 8 ns doubles with one page fault in a million."""
    usual = 1 + 100 * (F(2, 100) + F(5, 100))
    assert usual == 8 and usual / 8_000_000 == F(1, 10**6)


@proves("trick-clock", "ex-misses", "ex-clock")
def memory_keeps_its_nanoseconds():
    """Twice the clock: work halves, waiting stays; with a penalty fixed in cycles both halve."""
    m = dict(ns=100, data=.3, codeMiss=.02, dataMiss=.02)
    slow, fast = cycles(clock=1, **m), cycles(clock=2, **m) / 2
    assert round(slow, 9) == 3.6 and round(fast, 9) == 3.1 and round(slow / fast, 2) == 1.16
    assert round(slow - 1 + .5, 9) == round(fast, 9)
    fixed = cycles(clock=2, **{**m, "ns": 50}) / 2
    assert round(slow / fixed, 9) == 2


@proves("ex-goal")
def the_miss_rate_for_a_goal():
    """0.5% keeps the CPI at 1.5."""
    m = F(1, 2) / (F(125, 100) * 80)
    assert m == F(5, 1000) and round(cycles(1, 80, .25, float(m), float(m)), 9) == 1.5


assert round(cycles(1, 100, .3, .01, .02, .2, .25, 2, .12), 9) == 2.82


@proves("trick-unit", "ex-spare")
def turns_belong_to_the_disk():
    """One sector of 100 at 6000 turns a minute: 100 µs, whatever the clock of the processor."""
    assert F(60, 6000) / 100 * 10**6 == 100


@proves("ex-built", "ex-both")
def the_part_gives_the_cut():
    """4 chips need 2 lines; the page number comes from the virtual address, the tag from the real one."""
    assert log2(64 // 16) == 2
    assert 32 - log2(4096) == 20 and 28 - log2(16 * 1024) == 14


finish("12-revision/01-whole-machine")

answer("nx-coa-12-01-q01", 2 + 3 * 60)
truth = {"A": trips(True, False, False) is not None, "B": trips(False, False, False).count("table") == 2, "C": "disk" in trips(False, False, False), "D": trips(False, False, True) is not None}
answer("nx-coa-12-01-q02", [k for k, v in truth.items() if v])
answer("nx-coa-12-01-q03", round(cycles(1, 50, .4, .01, .05), 9))
answer("nx-coa-12-01-q04", {5: "A", 7: "B", 8: "C", 10: "D"}[4 / 2 + 6])
assert F(100, 2000) == F(5, 100)
answer("nx-coa-12-01-q05", "B")
answer("nx-coa-12-01-q06", int(30 - 6 - log2(32 * 1024 / (2 * 64))))
