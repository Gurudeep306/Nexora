"""Chapter 9, cache: every number of the lessons, every trick, practice question and past question, worked out with _cache.py."""
import glob
import json
import os
import re
from itertools import product
from math import ceil, isclose

import _figs09
from _cache import Cache, fields, kinds, loop, misses, split, two
from _practice import all_answered, answer, choices, near
from _tricks import finish, proves
from coalib import BANK, ROOT, key, options, pick

K, M = 1024, 1024 * 1024
_figs09.check()


def pick_all(qid, holds):
    """pick() for questions with several right options: the bank separates the letters in more than one way."""
    assert set(holds) == set(options(qid)), qid
    assert [k for k, ok in holds.items() if ok] == re.findall("[A-D]", str(BANK[qid]["answer"])), qid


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

# ================================================================ 3 set associative
assert fields(32, 32 * K, 64, 4) == (19, 7, 6)
assert [fields(12, 8 * 16, 16, w)[1] for w in (1, 2, 4, 8)] == [3, 2, 1, 0]
assert 48 * K // 64 // 12 == 64
assert misses([0, 4, 0, 4, 0, 4], 4, 1) == 6 and misses([0, 4, 0, 4, 0, 4], 2, 2) == 2
assert 32 - 21 == 11 and 8 * K // 2 ** 11 == 4 and fields(32, 8 * K, 32, 4)[0] == 21


def ways_from_tag(bits, size, tag):
    return size // 2 ** (bits - tag)


def set_lines(block, sets, ways):
    """The lines where a block may stand, numbered set after set."""
    first = block % sets * ways
    return list(range(first, first + ways))


assert set_lines(27, 8, 2) == [6, 7]


@proves("trick-one-way", "cse-2001-b-57-b", "cse-2001-b-57-d", "cse-2012-cs-54", "cse-2014-2-cs-9", "cse-2016-2-cs-32", "it-2008-it-80",
        "cse-1995-a-50", "cse-2007-cs-10", "cse-2019-cs-1", "cse-2025-1-cs-26")
def one_way():
    """The tag is the address less the bytes of one way, whatever the block; index and offset need the block."""
    for ways, block in product((1, 2, 4, 8), (16, 32, 64)):
        tag, index, offset = fields(32, 32 * K, block, ways)
        assert 2 ** (32 - tag) == 32 * K // ways and index + offset == 32 - tag
    assert fields(32, 32 * K, 16, 4)[1] != fields(32, 32 * K, 64, 4)[1]
    tag, _, offset = fields(32, 256 * K, 16, 4)
    assert BANK["cse-2001-b-57-b"]["answer"].startswith(f"{tag} bits") and BANK["cse-2001-b-57-d"]["answer"].startswith(f"{offset} bits")
    for qid, bits, size, block, ways in (("cse-2012-cs-54", 32, 256 * K, 32, 4),):
        pick(qid, {k: int(v) == fields(bits, size, block, ways)[0] for k, v in options(qid).items()})
    key("cse-2014-2-cs-9", fields(32, 16 * K, 8 * 4, 4)[0])
    assert 40 - (19 - 3) == 24 == fields(40, 512 * K, 64, 8)[0]
    key("cse-2016-2-cs-32", 24)
    pick("it-2008-it-80", {k: tuple(map(int, v.split(", "))) == fields(20, 8 * K, 128, 4) for k, v in options("it-2008-it-80").items()})
    pick("cse-1995-a-50", {k: tuple(map(int, v.split(", "))) == fields(32, 4 * K, 64, 4)[1:] for k, v in options("cse-1995-a-50").items()})
    pick("cse-2007-cs-10", {k: tuple(map(int, v.split(", "))) == fields(20, 128 * 64, 64, 4) for k, v in options("cse-2007-cs-10").items()})
    tag, index, _ = fields(32, 16 * K, 16, K)
    pick("cse-2019-cs-1", {k: v == f"{tag} bits and {index} bits" for k, v in options("cse-2019-cs-1").items()})
    assert fields(20, 16 * K, 16)[0] * (16 * K // 16) == 6 * 2 ** 10
    key("cse-2025-1-cs-26", "A")


@proves("trick-same-set", "ex-set-split", "cse-2020-cs-30", "it-2008-it-81")
def compare_the_middle():
    """Only the index bits decide; cutting the index at a digit instead gives another set."""
    assert split(0x4D2A6, 128, 32) == (0x4D, 21, 6) and split(0x5D2A6, 128, 32) == (0x5D, 21, 6)
    sets = 64 * K // 4 // 256
    a1, a2, a3, a4 = (split(a, sets, 256)[1] for a in (0x42C8A4, 0x546888, 0x6A289C, 0x5E4880))
    assert a1 == 0b001000 != 0xC8
    pick("cse-2020-cs-30", {"A": a1 != a4, "B": a2 == a3, "C": a3 == a4, "D": a1 == a3})
    tag, index, offset = fields(20, 8 * K, 128, 4)
    assert options("it-2008-it-81")["A"] == format(split(0x0C795, 2 ** index, 2 ** offset)[0], f"0{tag}b")
    key("it-2008-it-81", "A")


@proves("trick-log-ways", "ex-more-ways", "ex-add-ways", "ex-size", "cse-2017-1-cs-54", "cse-2018-cs-34", "cse-2021-2-cs-19", "cse-2026-1-cs-28")
def add_the_logarithm():
    """Same capacity: K ways add log2 K bits. Ways that make the cache larger leave the tag alone."""
    for L in range(5):
        assert fields(32, 2 ** 20, 64, 2 ** L)[0] == fields(32, 2 ** 20, 64)[0] + L
    assert [fields(28, 128 * K, 32, w)[0] for w in (1, 8)] == [11, 14]
    assert fields(32, 16 * K, 32)[0] == 18 == fields(32, 32 * K, 32, 2)[0] and fields(32, 16 * K, 32, 2)[0] == 19
    assert 8 * 2 ** (30 - 17) == 64 * K
    key("cse-2017-1-cs-54", 10 + 4)
    P, W, N, M_ = 32, 2, 15, 4
    tag = fields(P, 2 ** N, 2 ** (M_ + W), 8)[0]
    pick("cse-2018-cs-34", {"A": tag == P - N - 3, "B": tag == P - N + 3, "C": tag == P - N - M_ - W - 3, "D": tag == P - N - M_ - W + 3})
    assert ways_from_tag(32, 2 * K, 22) == 2
    key("cse-2021-2-cs-19", 2)
    m, n = fields(32, 2 ** 23, 128)[0], fields(32, 2 ** 23, 128, 8)[0]
    pick("cse-2026-1-cs-28", {"A": n == m + 3, "B": n == m - 3, "C": n == m + 8, "D": n == m - 8})


@proves("trick-small-numbers", "cse-1999-a-22", "cse-2013-cs-20")
def small_numbers():
    """4 sets of 2 lines and block 6 leave one option; block 0 leaves all of them."""
    def runs(j, v, k):
        return {"A": (j % v * k, j % v * k + k - 1), "B": (j % v, j % v + k - 1), "C": (j % k, j % k + v - 1), "D": (j % k * v, j % k * v + v - 1)}
    true = set_lines(6, 4, 2)
    assert true == [4, 5]
    pick("cse-2013-cs-20", {o: r == (true[0], true[-1]) for o, r in runs(6, 4, 2).items()})
    assert [o for o, r in runs(0, 2, 2).items() if r == (0, 1)] == ["A", "B", "C", "D"]
    c, m, k = 4, 8, 21  # 2c = 8 lines, 2 in a set
    s = set_lines(k, 2 * c // 2, 2)[0] // 2
    pick("cse-1999-a-22", {"A": k % m == s, "B": k % c == s, "C": k % (2 * c) == s, "D": k % (2 * c * m) == s})


@proves("ex-set-words", "ex-all", "ex-count-rivals", "ex-three", "ex-unchanged", "cse-2014-2-cs-44")
def sets_in_numbers():
    """The other folded examples; doubling the ways changes tag and index, never the offset or the bus."""
    assert fields(18, 2 * K, 32, 4) == (9, 4, 5)
    assert fields(24, 2 * K, 32, 64) == (19, 0, 5)
    assert len([b for b in range(4096) if b % 32 == 5]) == 128
    assert misses([1, 5, 9, 1, 5, 9], 4, 2) == 6 and misses([1, 5, 1, 5, 9, 9], 4, 2) == 3
    a, b = fields(20, 4 * K, 32, 2), fields(20, 4 * K, 32, 4)
    assert a[0] != b[0] and a[1] != b[1] and a[2] == b[2]
    pick("cse-2014-2-cs-44", {"A": a[0] == b[0], "B": a[1] == b[1], "C": 2 == 4, "D": a[2] == b[2]})


answer("nx-coa-09-03-q01", fields(34, 1 * M, 64, 8)[1])
_s = split(0x12C40, 64, 64)[1]
answer("nx-coa-09-03-q02", choices(**{k: split(a, 64, 64)[1] == _s for k, a in dict(A=0x22C7F, B=0x12C80, C=0x00C5A, D=0x13C40).items()}))
answer("nx-coa-09-03-q03", ways_from_tag(34, 128 * K, 20))
_a, _b = fields(32, 64 * K, 32, 2), fields(32, 64 * K, 32, 4)
answer("nx-coa-09-03-q04", choices(A=_b[0] == _a[0] + 1, B=_b[1] == _a[1] - 1, C=_b[2] == _a[2] - 1, D=True))
answer("nx-coa-09-03-q05", set_lines(100, 64 // 4, 4)[0])

# ================================================================ 4 replacement
R7 = [7, 0, 1, 7, 2, 7, 0, 3]
assert misses(R7, 1, 3) == 6 and misses(R7, 1, 3, "fifo") == 7
assert misses([1, 2, 3, 2, 1, 4, 5, 2], 1, 3) == 6 and Cache(1, 3).run([1, 2, 3, 2, 1, 4, 5, 2])[-1] is False and Cache(1, 4).run([1, 2, 3, 2, 1, 4, 5, 2])[-1]
assert kinds([0, 4, 8, 4] * 5, 4, 2).count("conflict") == 8 and misses([0, 4, 8, 4] * 5, 4, 2) == 11
assert 1 * 2 * 3 * 4 * 5 * 6 * 7 * 8 == 40320


def at_end(blocks_, sets, ways, policy="lru"):
    c = Cache(sets, ways, policy)
    c.run(blocks_)
    return c.held()


def from_back(blocks_, sets, ways):
    """The trick: the last different blocks of every set."""
    keep = {}
    for b in reversed(blocks_):
        here = keep.setdefault(b % sets, [])
        if b not in here and len(here) < ways:
            here.append(b)
    return sorted(b for s in keep.values() for b in s)


@proves("trick-from-back", "it-2004-it-48", "it-2005-cs-61", "it-2007-cs-37", "cse-2009-cs-29", "cse-2004-cs-65")
def read_from_the_end():
    """LRU and direct mapped: the last different blocks of each set are there. FIFO: not so."""
    assert from_back(R7, 1, 3) == at_end(R7, 1, 3) == [0, 3, 7]
    assert from_back(R7, 1, 3) != at_end([1, 2, 3, 1, 4], 1, 3, "fifo") and at_end([1, 2, 3, 1, 4], 1, 3, "fifo") == [2, 3, 4] != from_back([1, 2, 3, 1, 4], 1, 3)
    seq = [4, 3, 25, 8, 19, 6, 25, 8, 16, 35, 45, 22, 8, 3, 16, 25, 7]
    lines, cache = [], Cache(1, 8)
    for b in seq:
        if not cache.use(b):
            if cache.gone:
                lines[lines.index(cache.gone[0])] = b
            else:
                lines.append(b)
    assert cache.gone[0] == 6 and 6 not in from_back(seq, 1, 8) and 6 in from_back(seq[:-1], 1, 8)
    pick("it-2004-it-48", {k: int(v) == lines.index(7) for k, v in options("it-2004-it-48").items()})
    seq = [0, 5, 3, 9, 7, 0, 16, 55]
    assert at_end(seq, 4, 2) == from_back(seq, 4, 2)
    pick("it-2005-cs-61", {k: list(map(int, v.split())) == at_end(seq, 4, 2) for k, v in options("it-2005-cs-61").items()})
    seq = [3, 5, 2, 8, 0, 63, 9, 16, 20, 17, 25, 18, 30, 24, 2, 63, 5, 82, 17, 24]
    assert at_end(seq, 8, 1) == from_back(seq, 8, 1)
    pick("it-2007-cs-37", {k: int(v) not in at_end(seq, 8, 1) for k, v in options("it-2007-cs-37").items()})
    seq = [0, 255, 1, 4, 3, 8, 133, 159, 216, 129, 63, 8, 48, 32, 73, 92, 155]
    assert at_end(seq, 4, 4) == from_back(seq, 4, 4)
    pick("cse-2009-cs-29", {k: int(v) not in at_end(seq, 4, 4) for k, v in options("cse-2009-cs-29").items()})
    pick("cse-2004-cs-65", {k: int(v) == misses([8, 12, 0, 12, 8], 2, 2) for k, v in options("cse-2004-cs-65").items()})


@proves("ex-lru", "ex-in-sets", "ex-more-lines")
def lists_of_blocks():
    """The folded examples of the first section."""
    assert misses([4, 9, 4, 6, 9, 4], 1, 2) == 5
    assert misses([0, 2, 4, 0, 1, 6, 0], 2, 2) == 6
    belady = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
    assert [misses(belady, 1, w, "fifo") for w in (3, 4)] == [9, 10] and misses(belady, 1, 4) <= misses(belady, 1, 3)


@proves("trick-between", "ex-gap", "ex-round", "ex-ratio", "cse-2014-1-cs-44")
def different_ones_in_between():
    """LRU hits exactly when fewer than k different blocks came in between, on all lists of 7 out of 5 blocks; FIFO does not."""
    fifo_differs = False
    for seq in product(range(5), repeat=7):
        last = seq[-1]
        if last not in seq[:-1]:
            continue
        since = seq[len(seq) - 1 - seq[-2::-1].index(last):-1]
        assert Cache(1, 3).run(seq)[-1] == (len(set(since)) < 3)
        fifo_differs = fifo_differs or Cache(1, 3, "fifo").run(seq)[-1] != (len(set(since)) < 3)
    assert fifo_differs
    assert Cache(1, 3).run([9, 4, 4, 5, 4, 9])[-1]
    assert misses([1, 2, 3, 4] * 5, 1, 3) == 20 and misses([1, 2, 3, 4] * 5, 1, 4) == 4
    assert 40 / 5000 == 0.008
    loop3 = [0, 1, 2] * 10  # n = 3, two others in between: k = 2 others and the block itself need 3 places
    assert misses(loop3, 1, 3) == 3 and misses(loop3, 1, 2) == 30
    key("cse-2014-1-cs-44", "A")


@proves("trick-minus-first", "ex-only-conflict", "ex-only-capacity", "ex-cure", "cse-2017-1-cs-51")
def misses_minus_first():
    """If all blocks fit, conflict = misses - blocks; if not, the difference counts capacity misses too."""
    seq = [0, 128, 256, 128, 0, 128, 256, 128, 1, 129, 257, 129, 1, 129, 257, 129] * 10
    assert misses(seq, 128, 2) == 82 and kinds(seq, 128, 2).count("conflict") == 82 - len(set(seq))
    key("cse-2017-1-cs-51", 76)
    k = kinds([2, 10, 2, 10, 2], 8, 1)
    assert (k.count("first"), k.count("conflict")) == (2, 3)
    k = kinds([0, 1, 2, 3, 4] * 2, 1, 4)
    assert (k.count("first"), k.count("capacity"), k.count("conflict")) == (5, 5, 0)
    assert 100 + 20 + 400 == 520


answer("nx-coa-09-04-q01", misses([5, 1, 5, 9, 1, 2, 6, 5, 2, 9], 4, 2))
answer("nx-coa-09-04-q02", misses([3, 1, 4, 3, 5, 3, 1, 4], 1, 3, "fifo"))
assert misses([3, 1, 4, 3, 5, 3, 1, 4], 1, 3) == 6 and misses([5, 1, 5, 9, 1, 2, 6, 5, 2, 9], 4, 2, "fifo") == 6
answer("nx-coa-09-04-q03", min(w for w in range(1, 20) if misses(list(range(12)) * 100, 1, w) == 12))
answer("nx-coa-09-04-q04", kinds([0, 16, 3] * 8, 16, 1).count("conflict"))
answer("nx-coa-09-04-q05", choices(A=True, B=True, C=False, D=False))

# ================================================================ 5 writes
def bus(ops, sets, ways=1, write="back", allocate=None):
    """(blocks fetched, blocks written back, words written) for "R 3, W 7"."""
    c = Cache(sets, ways, "lru", write, allocate)
    for o in ops.split(", "):
        c.use(int(o[2:]), o[0])
    return c.fetched, c.back, c.words, sum(d for s in c.content for d in s.values())


def mixed(reads, hit, rh, rm, wh, wm):
    return reads * (hit * rh + (1 - hit) * rm) + (1 - reads) * (hit * wh + (1 - hit) * wm)


assert isclose(mixed(.7, .8, 2, 20, 3, 30), 6.44) and isclose(.7 * 5.6 + .3 * 8.4, 6.44)
assert bus("W 3, R 7", 4)[1] == 1


@proves("trick-dirty", "cse-2022-cs-14", "cse-2024-1-cs-43", "ex-clean", "ex-write-miss", "ex-count-bus")
def dirty_means_write_back():
    """Write through never writes back; write back does so on read and write misses, but not on every one."""
    lists = [", ".join(f"{k} {b}" for k, b in zip(ks, bs)) for ks in product("RW", repeat=4) for bs in product((0, 4, 1), repeat=4)]
    assert all(bus(l, 4, write="through")[1] == 0 for l in lists) and any(bus(l, 4)[1] for l in lists)
    read_evicts_dirty = bus("W 0, R 4", 4)[1] == 1
    write_hit_sends = bus("R 0, W 0", 4)[2] > 0
    sets_dirty = bus("R 0", 4)[3] == 0 and bus("R 0, W 0", 4)[3] == 1
    through_evicts = bus("W 0, W 4, R 0, R 4", 4, write="through")[1] > 0
    pick_all("cse-2022-cs-14", {"A": True, "B": not write_hit_sends, "C": through_evicts, "D": read_evicts_dirty})
    pick_all("cse-2024-1-cs-43", {"A": not read_evicts_dirty, "B": not through_evicts, "C": sets_dirty, "D": through_evicts})
    assert bus("R 0, R 4, R 0", 4)[:2] == (3, 0)
    assert bus("W 6", 4)[0] == 1 == bus("W 6, R 6", 4)[0] and bus("W 6", 4, write="through")[0] == 0 and bus("W 6, R 6", 4, write="through")[0] == 1
    ten = "W 1, W 1, W 1, W 2, W 2, W 1, W 2, W 1, W 2, W 2"
    f, b, w, d = bus(ten, 4)
    assert (f + b + d) * 8 == 32 and bus(ten, 4, write="through")[2] == 10
    assert min(n for n in range(100) if 2 * 8 < n) == 17


@proves("trick-two-averages", "cse-2014-3-cs-44", "ex-mix", "ex-through", "ex-dirty-share")
def reads_then_writes():
    """Two averages, weighed; the same as the sum over four kinds. Extra traffic has to be added before."""
    assert isclose(mixed(160 / 200, .9, 1, 5, 2, 10), 1.68) and isclose((160 * 1.4 + 40 * 2.8) / 200, 1.68)
    key("cse-2014-3-cs-44", 1.68)
    assert isclose(mixed(.5, .9, 1, 11, 1, 21), 2.5) and isclose(mixed(.8, .95, 1, 21, 20, 20), 5.6)
    assert isclose(2 + .04 * (50 + .3 * 50), 4.6)


answer("nx-coa-09-05-q01", choices(A=True, B=bus("W 0, W 4", 4)[1] == 1, C=bus("R 0, R 4", 4)[1] == 1, D=False))
answer("nx-coa-09-05-q02", bus("W 1, R 5, W 5, W 2, R 1, R 6, R 5", 4)[1])
answer("nx-coa-09-05-q03", "A")
answer("nx-coa-09-05-q04", round(mixed(.8, .9, 1, 11, 2, 22), 9))
answer("nx-coa-09-05-q05", round(3 + .05 * (80 + .25 * 80), 9))

# ================================================================ 6 hardware
def directory(bits, size, block, ways, extra=0):
    """Bits beside the data."""
    return size // block * (fields(bits, size, block, ways)[0] + extra)


def hit_time(bits, size, block, ways, per_bit, choose, read=0.0):
    """Read, compare one tag, choose the way (choose: time of the whole choice)."""
    return read + fields(bits, size, block, ways)[0] * per_bit + (choose if ways > 1 else 0)


assert directory(32, 64 * K, 32, 4, 4) == 45056 == 44 * K and 45056 / 8 / K == 5.5 and round(45056 / 8 / (64 * K), 2) == .09
assert isclose(hit_time(32, 16 * K, 32, 2, .1, .5, .8), 3.2) and isclose(hit_time(32, 16 * K, 32, 1, .1, .5, .8), 2.6)


@proves("trick-lines-entry", "ex-only-tags", "ex-valid-dirty", "ex-directory", "cse-2001-b-57-a", "cse-2001-b-57-c", "cse-2001-b-57-e",
        "cse-2008-cs-71", "cse-2011-cs-43", "cse-2012-cs-55", "cse-2023-cs-54")
def lines_times_entry():
    """K lines times bits is Kbits; bytes need a division by 8."""
    assert directory(24, 8 * K, 16, 1) == 5632
    assert directory(32, 16 * K, 64, 2, 2) == 5376
    assert directory(36, 128 * K, 32, 8, 5) == 108 * K and fields(36, 128 * K, 32, 8)[0] == 22
    tag, index, _ = fields(32, 256 * K, 16, 4)
    key("cse-2001-b-57-a", 2 ** index)
    assert BANK["cse-2001-b-57-c"]["answer"].startswith(f"4 comparators of {tag} bits")
    assert BANK["cse-2001-b-57-e"]["answer"].startswith(f"{directory(32, 256 * K, 16, 4) // 8 // K} KB")
    for qid, bits in (("cse-2008-cs-71", directory(32, 64 * K, 16, 2)), ("cse-2012-cs-55", directory(32, 256 * K, 32, 4, 4))):
        pick(qid, {k: v == f"{bits // K} Kbits" for k, v in options(qid).items()})
    bits = directory(32, 8 * K, 32, 1, 2)
    assert bits % 21 == 0 and [int(v.split()[0]) % 21 == 0 for v in options("cse-2011-cs-43").values()].count(True) == 1
    pick("cse-2011-cs-43", {k: v == f"{bits} bits" for k, v in options("cse-2011-cs-43").items()})
    key("cse-2023-cs-54", fields(32, 64 * K, 64, 8)[0])


@proves("trick-delay", "ex-direct-delay", "ex-four-delay", "ex-worth-it", "cse-2006-cs-74", "cse-2006-cs-75")
def compare_then_choose():
    """One more tag bit and the multiplexer; if the two overlapped, the longer one would count."""
    h1, h2 = hit_time(32, 32 * K, 32, 2, .1, .6), hit_time(32, 32 * K, 32, 1, .1, .6)
    for qid, h in (("cse-2006-cs-74", h1), ("cse-2006-cs-75", h2)):
        pick(qid, {k: isclose(float(v.split()[0]), h) for k, v in options(qid).items()})
    assert max(1.8, .6) != h1
    assert isclose(hit_time(32, 64 * K, 64, 1, .05, 0, 1), 1.8) and isclose(hit_time(32, 64 * K, 64, 4, .05, 2 * .4, 1), 2.7)
    assert isclose(2.6 + .05 * 40, 4.6) and isclose(3.2 + .03 * 40, 4.4) and 2.6 + .05 * 20 < 3.2 + .03 * 20


answer("nx-coa-09-06-q01", directory(30, 64 * K, 32, 4, 4) // K)
answer("nx-coa-09-06-q02", {(1, 26): "A", (64, 20): "B", (64, 26): "C", (26, 64): "D"}[(64, fields(32, 4 * K, 64, 64)[0])])
answer("nx-coa-09-06-q03", next(w for w in (1, 2, 4, 8, 16) if directory(32, 32 * K, 64, w, 1) == 10 * K))
answer("nx-coa-09-06-q04", round(hit_time(32, 64 * K, 64, 8, 1 / 20, .75), 9))
answer("nx-coa-09-06-q05", round(max(.6 + 1.4, 1.2) + .5, 9))

# ================================================================ 7 arrays
def walk(rows, cols, size, block, lines, by="rows", start=0, passes=1, ways=1):
    """Misses of a loop over a[rows][cols], run address by address."""
    return misses(blocks(loop(rows, cols, size, by, start) * passes, block), lines // ways, ways)


def variables(names, rounds, size, block, ways=1):
    """names: {name: address} in the order of the loop. For each round: {name: hit}."""
    c = Cache(size // block // ways, ways)
    return [{n: c.use(a // block) for n, a in names.items()} for _ in range(rounds)]


def missed(run):
    return sum(not hit for r in run for hit in r.values())


assert walk(1, 2000, 4, 32, 64) == 250 == walk(1, 2000, 4, 32, 2)
assert (walk(256, 256, 4, 64, 256), walk(256, 256, 4, 64, 256, "cols")) == (4096, 65536)
_v = variables(dict(P=0x1A40, Q=0x3A44, R=0x1A48, S=0x2B80), 10, K, 16)
assert missed(_v) == 22 and all(r == dict(P=True, Q=False, R=False, S=True) for r in _v[1:])
_v = variables(dict(P=0x1A40, R=0x1A48, Q=0x3A44), 5, K, 16)
assert all(r == dict(P=False, R=True, Q=False) for r in _v)


@proves("trick-hit-rate", "ex-back", "ex-twice", "ex-overlap", "cse-2002-b-58-a", "cse-2002-b-58-b", "cse-2008-cs-73", "cse-2007-cs-80", "cse-2007-cs-81")
def one_pass_or_two():
    """1 / elements in a block for new data in order; not for jumps, not for a second pass."""
    for size, block in ((8, 16), (4, 64), (1, 32)):
        n = 4096
        assert walk(1, n, size, block, 16) * block == n * size
    assert walk(64, 64, 8, 16, 16, "cols") == 4096 != 2048 and walk(1, 16, 4, 16, 4, passes=2) == 4
    back = [a // 16 for a in reversed(loop(1, 16, 4))]
    assert misses(back, 4, 1) == 4 and 28 / 32 == .875
    forty = list(range(4, 44))
    assert misses(forty * 2, 32, 1) == 56 and misses(forty * 2, 1, 32) == 80
    assert walk(1, 24, 4, 16, 4, passes=2) == 6 + 2 * 2
    # 2002: 2048 floats in 8 KB, blocks of 16
    assert [i for i in range(2048) if i * 4 // 16 % 512 == 0] == [0, 1, 2, 3] and BANK["cse-2002-b-58-a"]["answer"].startswith("None")
    assert misses([a // 16 for a in reversed(loop(1, 2048, 4))], 512, 1) == 512 == int(BANK["cse-2002-b-58-b"]["answer"])
    rate = 100 - 100 * walk(64, 1024, 8, 16, 4096, start=0xFF000000, ways=2) / (64 * 1024)
    pick("cse-2008-cs-73", {k: v == f"{rate:.0f}%" for k, v in options("cse-2008-cs-73").items()})
    twice = blocks(loop(50, 50, 1, start=0x1100) * 2, 64)
    pick("cse-2007-cs-80", {k: int(v) == misses(twice, 32, 1) for k, v in options("cse-2007-cs-80").items()})
    c, replaced = Cache(32, 1), set()
    for i, b in enumerate(twice):
        if not c.use(b) and i >= 2500:
            replaced.add(b % 32)
    assert sorted(replaced) == list(range(4, 12))
    pick("cse-2007-cs-81", {k: v == "line 4 to line 11" for k, v in options("cse-2007-cs-81").items()})


@proves("trick-column-fits", "ex-cols", "ex-cols-fit", "ex-swap", "cse-2006-cs-80", "cse-2006-cs-81")
def does_a_column_fit():
    """Fewer rows with a place than the matrix has: by columns all miss. Few rows: as good as by rows."""
    assert 16 * K // K == 16 < 256
    assert walk(16, 256, 4, 64, 256, "cols") == walk(16, 256, 4, 64, 256)
    assert (walk(4, 8, 4, 16, 2, "cols"), walk(4, 8, 4, 16, 2), walk(4, 8, 4, 16, 8, "cols")) == (32, 8, 8)
    assert walk(128, 128, 8, 64, 128 * 16, "cols") == walk(128, 128, 8, 64, 2 ** 20) and walk(128, 128, 8, 64, 64 * 16, "cols") == 128 * 128
    assert 512 * 512 // 8 == 32768 and 512 * 4 * K == 2 * M and 2 * M // (32 * K) == 64
    m1, m2 = walk(512, 512, 8, 128, 256), walk(512, 512, 8, 128, 256, "cols")
    pick("cse-2006-cs-80", {k: int(v) == m1 for k, v in options("cse-2006-cs-80").items()})
    assert m2 == 16 * m1 and options("cse-2006-cs-81")["B"] == "$1/16$"
    key("cse-2006-cs-81", "B")


@proves("trick-low-digits", "ex-friends", "ex-rivals", "ex-two-way", "cse-2008-cs-72", "cse-2022-cs-44", "cse-2026-2-cs-42")
def friends_and_rivals():
    """Same line and other tag: both always miss, unless the set has room for both."""
    x, y, z = 0x2F08, 0x6F08, 0xAF08
    assert missed(variables(dict(X=x, Y=0x2F0C), 5, K, 16)) == 1 and missed(variables(dict(X=x, Y=y), 5, K, 16)) == 10
    assert missed(variables(dict(X=x, Y=y, Z=z), 3, 2 * K, 16, 2)) == 9 and missed(variables(dict(X=x, Y=y), 3, 2 * K, 16, 2)) == 2
    at = lambda i, j: (0xFF000000 + (i * 1024 + j) * 8) // 16 % (64 * K // 16 // 2)
    pick("cse-2008-cs-72", {k: at(*map(int, re.findall(r"\[(\d+)\]", v))) == at(0, 0) for k, v in options("cse-2008-cs-72").items()})
    names = dict(P=0xA248, Q=0xC28A, R=0xCA8A, S=0xA262)
    run = variables(names, 10, 2 * K, 64)
    line = {n: a // 64 % 32 for n, a in names.items()}
    tag = {n: a // 64 // 32 for n, a in names.items()}
    rivals = lambda a: [b for b in names if line[a] == line[b] and tag[a] != tag[b]]
    c = Cache(32, 1)
    c.run(blocks(list(names.values()) * 10, 64))
    in_cache = {n for n, a in names.items() if a // 64 in c.held()}
    pick_all("cse-2022-cs-44", {"A": all(r["S"] for r in run), "B": not rivals("P"), "C": in_cache == {"R", "S"}, "D": rivals("R") == ["Q"] and not any(r["R"] for r in run)})
    run = variables(dict(P=0x845B32, Q=0x845B26, R=0x845B36, S=0x846B32), 10, 4 * K, 16)
    pick_all("cse-2026-2-cs-42", {"A": not any(r["P"] for r in run), "B": all(r["R"] for r in run), "C": not any(r["Q"] for r in run), "D": all(r["S"] for r in run[1:])})


answer("nx-coa-09-07-q01", walk(1, 1000, 4, 64, 1024, start=0x2020))
answer("nx-coa-09-07-q02", misses(list(range(36)) * 2, 32, 1))
answer("nx-coa-09-07-q03", walk(128, 128, 4, 32, 128) / walk(128, 128, 4, 32, 128, "cols"))
answer("nx-coa-09-07-q04", missed(variables(dict(X=0x1230, Y=0x1634, Z=0x123C), 5, K, 16)))
answer("nx-coa-09-07-q05", choices(**{k: (i * 64 + j) * 8 // 32 % 128 == 0 for k, (i, j) in dict(A=(0, 3), B=(4, 0), C=(8, 0), D=(8, 5)).items()}))

# ================================================================ 8 average time
def average(hit, t, extra):
    return t + (1 - hit) * extra


def needed(wish, t, penalty):
    """The smallest hit rate for an average of at most `wish`."""
    return 1 - (wish - t) / penalty


assert isclose(average(.98, 1, 100), 3) and isclose(average(.8, 5, 30), 11)
assert isclose(average(.9, 2, 60), 8) and (20 * 2 + 2 * 60) / 20 == 8
assert isclose(needed(average(.9, 5, 100), 8, 100), .93)


@proves("trick-look-first", "ex-extra", "ex-whole", "ex-first-word", "ex-cpi", "cse-2015-2-cs-24", "cse-2020-cs-21", "cse-1998-b-70")
def look_first():
    """Hit time + miss rate x extra time equals the weighed whole times; asking both at once gives less."""
    for h, t, whole in product((.5, .8, .99), (1, 5), (20, 50)):
        assert isclose(average(h, t, whole - t), h * t + (1 - h) * whole)
    assert .8 * 5 + .2 * (50 - 5) < average(.8, 5, 45)
    key("cse-2015-2-cs-24", round(average(.8, 5, 45)))
    key("cse-2020-cs-21", round(average(.94, 3, 20 + (256 // 8 - 1) * 5), 1))
    assert isclose(average(.95, 4, 80), 8) and isclose(average(.75, 10, 80), 30) and isclose(average(.9, 2, 30 + 7 * 4), 7.8)
    assert isclose(1 + 1 * .01 * 100 + .3 * .05 * 100, 3.5) and 2.5 / 3.5 > 2 / 3
    k, m = 4, 3
    for l in (3, 4, 8):  # the loop of k * m blocks fits
        assert misses(list(range(k * m)) * 100, l, k) == k * m
    assert misses(list(range(k * m)) * 100, 1, k) == 100 * k * m
    assert "0.99" in BANK["cse-1998-b-70"]["answer"] and "h = 0 " in BANK["cse-1998-b-70"]["answer"]


@proves("trick-budget", "ex-wish", "ex-slower", "ex-max-penalty", "cse-2022-cs-23")
def pay_with_misses():
    """d more for a hit costs d / penalty of the miss rate; with a fixed whole miss time it is another number."""
    assert isclose(needed(average(.8, 10, 100), 15, 100), .8 + 5 / 100)
    key("cse-2022-cs-23", round(needed(average(.8, 10, 100), 15, 100), 2))
    whole = 110
    assert not isclose(needed(average(.8, 10, whole - 10), 15, whole - 15), .85)
    assert isclose(needed(6, 2, 40), .9)
    assert .83 < needed(average(.75, 4, 60), 9, 60) < .84 and average(.83, 9, 60) > 19 >= average(.84, 9, 60)
    assert isclose((5 - 1) / .04, 100) and isclose((5 - 1) / .02, 200)


answer("nx-coa-09-08-q01", round(average(.9, 4, 64 - 4), 9))
answer("nx-coa-09-08-q02", round(average(.95, 2, 40 + 15 * 4), 9))
answer("nx-coa-09-08-q03", round(1.2 + .02 * 50 + .4 * .04 * 50, 9))
answer("nx-coa-09-08-q04", round(needed(average(.92, 3, 50), 5, 50), 9))
_now = average(.95, 2, 80)
answer("nx-coa-09-08-q05", max({"A": _now - average(.95, 1, 80), "B": _now - average(.975, 2, 80), "C": _now - average(.95, 2, 60), "D": _now - average(.96, 2, 80)}.items(), key=lambda x: x[1])[0])

# ================================================================ 9 two levels
def levels(m1, m2, t1, t2, t3):
    """Average time from local miss rates and times that are added on the way."""
    return t1 + m1 * (t2 + m2 * t3)


def served(h1, h2, t1, t2, t3):
    """The same from whole times of accesses that end at each level."""
    return h1 * t1 + (1 - h1) * h2 * t2 + (1 - h1) * (1 - h2) * t3


def move(block, bus, there, here):
    return -(-block // bus) * (there + here)


assert isclose(levels(.2, .25, 1, 5, 40), 4) and .2 * .25 == .05
assert isclose(10 + .2 * 100, 30) and isclose(levels(.1, .2, 1, 10, 100), 4)
assert isclose(levels(.05, .4, 2, 12, 150), 5.6) and isclose(2 + .05 * 150, 9.5)
assert isclose(served(.9, .8, 2, 12, 112), 5) and isclose(levels(.1, .2, 2, 10, 100), 5)


@proves("trick-inside-out", "ex-levels", "ex-one-gone", "ex-served", "it-2004-it-12", "cse-2017-2-cs-29", "cse-2017-2-cs-45", "cse-2025-1-cs-43", "cse-2025-2-cs-45")
def inside_out():
    """The bracket is the penalty of L1; whole times weighed by their shares give the same average."""
    for m1, m2, t1, t2, t3 in product((.05, .2), (.1, .5), (1, 2), (8, 12), (100, 150)):
        assert isclose(levels(m1, m2, t1, t2, t3), served(1 - m1, 1 - m2, t1, t1 + t2, t1 + t2 + t3))
    # "ignoring the search time": each access costs only the level where it ends
    pick("it-2004-it-12", {k: v == f"{served(.8, .9, 1, 10, 500):.1f} ns" for k, v in options("it-2004-it-12").items()})
    assert isclose(levels(.2, .1, 1, 10, 500), 13)
    m2 = (-16 + (16 ** 2 + 4 * 36) ** .5) / 72
    assert isclose(levels(2 * m2, m2, 1, 8, 18), 2)
    pick("cse-2017-2-cs-29", {k: v == f"{2 * m2:.3f} and {m2:.3f}" for k, v in options("cse-2017-2-cs-29").items()})
    assert isclose(levels(.111, .056, 1, 8, 18), 2, abs_tol=.002)
    bracket = 8 + .1 * 90
    assert isclose(bracket, 17) and isclose(.6 * .2 + .4 * .1, .16)
    key("cse-2017-2-cs-45", round(2 + .16 * bracket, 2))
    assert isclose(served(.95, .85, 10, 20, 200), 11.85) and BANK["cse-2025-1-cs-43"]["answer"] == "11.83 to 11.87"
    assert isclose(levels(.1, .2, 1, 10, 100), 4) and BANK["cse-2025-2-cs-45"]["answer"] == "4.0 to 4.0"


@proves("trick-thousand", "ex-mpki", "ex-global", "ex-stall", "cse-2017-1-cs-25")
def per_thousand():
    """Counts for 1000 instructions: accesses, misses of L1, misses of L2."""
    key("cse-2017-1-cs-25", round(7 / (1000 * 1.4 * .1), 2))
    assert isclose(30 / (1500 * .1), .2) and isclose(30 / 1500, .02)
    assert isclose(1250 * .08, 100) and isclose(100 * .15, 15)
    assert isclose(1200 * .25, 300) and isclose(30 / 1200, .025) and isclose(.25 * .1, .025)
    assert (40 * 10 + 5 * 200) / 1000 == 1.4


@proves("trick-pieces", "ex-up", "ex-both-ways", "ex-three-tags", "it-2006-cs-43", "cse-2010-cs-48", "cse-2010-cs-49")
def pieces():
    """The block of the level that receives, in pieces of the bus; tags are cut for each cache."""
    up, down = move(4, 4, 20, 2), move(16, 4, 200, 20)
    pick("cse-2010-cs-48", {k: v == f"{up} nanoseconds" for k, v in options("cse-2010-cs-48").items()})
    pick("cse-2010-cs-49", {k: v == f"{down + up} nanoseconds" for k, v in options("cse-2010-cs-49").items()})
    assert down == 880 and move(8, 2, 80, 10) == 360 and move(4, 4, 10, 1) == 11
    assert move(8, 4, 15, 2) == 34 and move(16, 8, 120, 12) == 264 and move(4, 4, 12, 1) == 13

    def tags(bits, words, block, k):  # lines, tag bits; addresses count words
        return words // block, fields(bits, words, block, k)[0]
    assert tags(26, 2 * K, 4, 1) == (512, 15) and tags(26, 32 * K, 8, 4) == (4 * K, 13)
    got = [tags(30, 4 * K, 4, 1), tags(30, 4 * K, 4, 2), tags(30, 64 * K, 16, 4)]
    want = ", ".join(f"{a // K}K x {b}-bit" for a, b in got)
    pick("it-2006-cs-43", {k: v == want for k, v in options("it-2006-cs-43").items()})


@proves("trick-there-or-new", "ex-same-size", "ex-fewer-ways", "ex-exclusive", "cse-2008-cs-35", "cse-2021-2-cs-27")
def inclusion():
    """Inclusion holds in every run if L1 drops what L2 drops, with fewer ways too; without that it breaks."""
    def holds(seq, l1, l2, tell):
        return all(set(a) <= set(b) for _, a, b, _ in two(seq, l1, l2, tell))
    seqs = list(product(range(5), repeat=5))
    assert all(holds(s, (1, 2), (4, 1), True) for s in seqs)
    assert not holds([1, 2, 1, 3, 1, 4, 1, 5, 1], (1, 2), (1, 4), False)  # larger is not enough
    assert not holds([1, 2, 1, 3], (1, 2), (1, 2), False)
    assert [x[0] for x in two([0, 4, 0, 4], (1, 2), (4, 1), True)] == ["memory"] * 4
    pick("cse-2008-cs-35", {k: v == "IV only" for k, v in options("cse-2008-cs-35").items()})
    s1, s2 = True, False  # write through leaves no dirty line; "must" names a habit, and the pairs are swapped
    pick("cse-2021-2-cs-27", {"A": s1 and not s2, "B": s2 and not s1, "C": s1 and s2, "D": not s1 and not s2})
    assert 64 + 512 == 576


answer("nx-coa-09-09-q01", round(levels(.05, .25, 2, 8, 200), 9))
answer("nx-coa-09-09-q02", round(levels(.75 * .02 + .25 * .1, .2, 1, 10, 100), 9))
answer("nx-coa-09-09-q03", round(6 / (1600 * .05), 9))
answer("nx-coa-09-09-q04", round((30 * 12 + 30 * .2 * 150) / 1000, 9))
answer("nx-coa-09-09-q05", move(32, 8, 100, 10) + move(8, 4, 10, 2))
_run = [x[0] for x in two([1, 2, 1, 3, 1, 4, 1], (1, 2), (1, 3), True)]
answer("nx-coa-09-09-q07", _run.count("memory"))
assert [x[0] for x in two([1, 2, 1, 3, 1, 4, 1], (1, 2), (1, 3), False)].count("memory") == 4
answer("nx-coa-09-09-q06", choices(A=True, B=False, C=True, D=False))

# ================================================================ the ledger of formulas
_texts = {os.path.basename(f)[3:-3]: open(f, encoding="utf-8").read() for f in glob.glob(os.path.join(ROOT, "content/gate-notes/coa/09-cache/*.md"))}
_ledger = json.load(open(os.path.join(ROOT, "docs/gate/coa/formulas/09.json"), encoding="utf-8"))
assert len({f["id"] for f in _ledger}) == len(_ledger)
for f in _ledger:
    assert re.search(r"^:+machine\{#%s " % f["derive"], _texts[f["lesson"]], re.M), f["id"]
    assert re.search(r"^:+example\{#%s " % f["example"], _texts[f["lesson"]], re.M), f["id"]

# ================================================================ the end
all_answered("nx-coa-09-")
finish("09-cache")
