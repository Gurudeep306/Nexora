"""Chapter 9, cache: every number of the lessons, every trick, practice question and past question, worked out with _cache.py."""
from itertools import product
from math import ceil, isclose

import _figs09
from _cache import Cache, fields, kinds, loop, misses, split, two
from _practice import all_answered, answer, choices, near
from _tricks import finish, proves
from coalib import BANK, key, options, pick

K, M = 1024, 1024 * 1024
_figs09.check()


def blocks(addresses, size):
    return [a // size for a in addresses]


def free(addresses, size, lines=10 ** 6):
    """Misses when a block may stand anywhere, LRU."""
    return misses(blocks(addresses, size), 1, lines)


# ================================================================ 1 why a cache
assert free([8, 9, 20, 10, 12], 4) == 3
assert free([8, 9, 20, 10, 21, 11, 12, 8], 4, 4) == 3
assert [64 // b * (40 + 5 * b) for b in (4, 8)] == [960, 640]


@proves("trick-locality", "cse-2001-a-7")
def same_or_neighbour():
    """The rest of a block helps only when neighbours are used: one word again and again gains nothing from larger blocks."""
    again, along = [6] * 20, list(range(20))
    assert free(again, 1) == free(again, 4) == 1
    assert free(along, 1) == 20 and free(along, 4) == 5
    ten = along * 10
    assert free(ten, 1) == 20 and free(ten, 4) == 5  # both habits: neighbours, and nine more rounds
    pick("cse-2001-a-7", {"A": False, "B": True, "C": False, "D": False})


@proves("trick-block-size", "cse-2014-2-cs-43", "ex-tag-words")
def follow_one_trip():
    """The penalty grows with the block for every program; the miss rate goes either way; the tag keeps its length."""
    penalty = [40 + 5 * b for b in (4, 8, 16)]
    assert penalty == sorted(penalty) and penalty[:2] == [60, 80]
    run, spread = list(range(64)), [0, 40, 80, 1, 41, 81, 2, 42]
    assert free(run, 8, 4) > free(run, 16, 2) and free(spread, 8, 4) < free(spread, 16, 2)
    small, large = fields(20, 1024, 16), fields(20, 1024, 32)
    assert small[0] == large[0] and small[0] * (1024 // 16) == 2 * large[0] * (1024 // 32)
    pick("cse-2014-2-cs-43", {"A": False, "B": small[0] < large[0], "C": small[0] > large[0], "D": penalty[0] < penalty[1]})


@proves("ex-same", "ex-stride", "ex-two-runs", "ex-walk", "ex-big-blocks")
def lists_of_reads():
    """The folded examples, one list each."""
    assert free([6] * 5, 4) == 1
    assert free(range(0, 24, 4), 4) == 6 and free(range(0, 12, 2), 4) == 3
    assert free([0, 32, 1, 33, 2, 34, 3, 35, 4, 36], 4, 4) == 4
    assert [free(range(16), b) / 16 for b in (4, 8)] == [0.25, 0.125]
    tables = [0, 40, 80, 1, 41, 81, 2, 42]
    assert free(tables, 16, 2) == 8 and free(tables, 8, 4) == 3


answer("nx-coa-09-01-q01", free([60, 64, 70, 90, 100, 63, 127], 32))
answer("nx-coa-09-01-q02", choices(A=True, B=False, C=True, D=False))
answer("nx-coa-09-01-q03", free([t + i for i in range(20) for t in (0, 100, 200)], 4, 8))
answer("nx-coa-09-01-q04", choices(A=True, B=True, C=False, D=False))
answer("nx-coa-09-01-q05", 256 // 16 * (60 + 16 * 3))

# ================================================================ the end
all_answered("nx-coa-09-")
finish("09-cache")
