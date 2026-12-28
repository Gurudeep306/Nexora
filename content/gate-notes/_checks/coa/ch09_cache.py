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

# ================================================================ 2 direct mapped
assert fields(32, 16 * K, 64) == (18, 8, 6)
assert [b for b in (6, 14, 20, 30) if b % 8 == 22 % 8] == [6, 14, 30]
assert split(0x2F4C, 2 * K // 16, 16) == (5, 116, 12)


def largest(addr, line, bits, blocks_=None):
    """The largest direct mapped cache (bytes) that puts addr in this line, over every block size or the given ones."""
    return max(2 ** (o + i) for o in range(bits) for i in range(1, bits - o + 1)
               if (blocks_ is None or 2 ** o in blocks_) and split(addr, 2 ** i, 2 ** o)[1] == line)


@proves("trick-tag", "cse-2021-1-cs-22", "cse-2005-cs-67", "cse-2017-2-cs-53", "cse-2025-2-cs-29")
def memory_over_cache():
    """Direct mapped: the tag is log2(memory / cache) for every size of a block; with ways it is longer."""
    for size, block in product((13, 14, 18), (4, 5, 7)):
        assert fields(32, 2 ** size, 2 ** block)[0] == 32 - size
        assert fields(32, 2 ** size, 2 ** block, 4)[0] == 32 - size + 2
    key("cse-2021-1-cs-22", fields(32, 32 * K, 64)[0])
    tag, index, _ = fields(32, 32 * K, 32)
    assert options("cse-2005-cs-67")["A"] == f"{index}, {tag}"
    key("cse-2005-cs-67", "A")
    key("cse-2017-2-cs-53", fields(32, 512 * 32, 32)[0])
    assert (2 ** (4 + 12) // K, 2 ** 12 // K) == (64, 4) and options("cse-2025-2-cs-29")["A"] == "64 KB and 4 KB"
    key("cse-2025-2-cs-29", "A")


@proves("trick-hex", "ex-hex", "ex-next", "cse-2015-3-cs-14")
def cut_the_digits():
    """Whole digits: the parts of the hex number are the fields. With an offset of 5 bits they are not."""
    assert fields(16, 4 * K, 16) == (4, 8, 4) and split(0x3A7C, 256, 16) == (0x3, 0xA7, 0xC) and 0xA7 == 167
    assert fields(12, 512, 32) == (3, 4, 5) and split(0x5DF, 16, 32) == (2, 14, 31) and split(0x5E0, 16, 32) == (2, 15, 0)
    tag, line, _ = split(0xE201F, 2 ** 12, 16)
    assert options("cse-2015-3-cs-14")["A"] == f"{tag:X}, {line:X}"
    key("cse-2015-3-cs-14", "A")


@proves("trick-zeros", "ex-largest", "cse-2026-2-cs-46")
def zeros_above_the_line():
    """All zeros above the line number may belong to the index; a pattern that fits twice needs a comparison."""
    assert largest(0x1D680, 26, 18, [64]) == 4 * K and split(0x1D680, 32, 64)[1] == split(0x1D680, 64, 64)[1] == 26
    assert largest(0x1D680, 26, 18) > 4 * K  # with the block unknown, 11010 fits in a second place
    key("cse-2026-2-cs-46", largest(0xA2C28, 176, 20) // K)
    assert {o for o in range(12) for i in (8,) if split(0xA2C28, 2 ** i, 2 ** o)[1] == 176} == {6}


@proves("ex-words", "ex-place", "ex-memory")
def sizes_and_places():
    """Words as the unit, one division, and the size of memory."""
    assert fields(24, 8 * K, 16) == (11, 9, 4)
    assert divmod(13, 4) == (3, 1)
    assert fields(22, 64 * K, 64)[0] == 6 and 2 ** 22 == 4 * M


answer("nx-coa-09-02-q01", fields(34, 256 * K, 128)[0])
answer("nx-coa-09-02-q02", split(0x4B6D, 2 * K // 32, 32)[1])
_a, _b = fields(32, 64 * K, 16), fields(32, 64 * K, 64)
answer("nx-coa-09-02-q03", choices(A=_b[2] == _a[2] + 2, B=_b[1] == _a[1] - 2, C=_b[0] == _a[0] - 2, D=_b[0] * 1024 < _a[0] * 4096))
answer("nx-coa-09-02-q04", choices(**{k: b % 16 == 37 % 16 for k, b in dict(A=5, B=21, C=42, D=101).items()}))
answer("nx-coa-09-02-q05", largest(0x90598, 44, 20, [32]) // K)

# ================================================================ the end
all_answered("nx-coa-09-")
finish("09-cache")
