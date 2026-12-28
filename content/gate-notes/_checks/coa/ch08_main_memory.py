"""Chapter 8, main memory: every number of the lessons, every trick, practice question and past question, worked out with _memory.py."""
from fractions import Fraction
from math import ceil

from _memory import average, awake, banks_met, block_hits, chips as rows_of_chips, decoders, lines, read_block, refresh, stores, stretches, walk
from _practice import all_answered, answer, choices, near
from _tricks import finish, proves
from coalib import key, options, pick

K, M, G = 1024, 1024 ** 2, 1024 ** 3


def span(pattern):
    """The stretches of addresses of a pattern, highest line first; x and ? are free."""
    return [tuple(s) for s in stretches(awake(pattern))]


def chips(*sizes):
    """(chips in a row, rows, chips in all)."""
    wide, deep = rows_of_chips(*sizes)
    return wide, deep, wide * deep


def block(words, banks, ask, work, send):
    """Round after round: nothing of the next one before the last word has left."""
    return ask + ceil(words / banks) * work + words * send


# ================================================================ 1 cells

@proves("ex-cost", "ex-spread", "ex-power")
def numbers_of_the_cells():
    """Transistors and refresh times of the first lesson; of the four kinds, only those that store charge behind an insulator live without power."""
    assert 6 * 16 * G * 8 > 800 * 10 ** 9
    assert 256 * K * 8 == 2_097_152 and 6 * 256 * K * 8 == 12_582_912
    busy, share, _ = refresh(8192, 100, 8)
    assert busy == 819_200 and float(share) == 0.1024
    assert refresh(2048, 60, 8)[0] == 122_880
    _, share, gap = refresh(8192, 50, 64)
    assert float(gap) == 7812.5 and float(share) == 0.0064
    assert 16 * M // 4096 == 4096 and round(100 - 100 * float(refresh(4096, 200, 4)[1]), 2) == 79.52
    needs_power = {"cache": True, "main memory": True, "SSD": False}
    assert [k for k, v in needs_power.items() if not v] == ["SSD"]


@proves("trick-stores", "cse-2002-a-13", "ex-statements")
def place_or_contents():
    """What can be written and read back later is a memory; an operation code is written into one."""
    store = {}
    for place in ("cache", "register", "tlb"):
        store[place] = "opcode"
    assert set(store.values()) == {"opcode"} and "opcode" not in store
    pick("cse-2002-a-13", {"A": False, "B": False, "C": True, "D": False})


@proves("trick-rows", "cse-2010-cs-7", "cse-2018-cs-23", "ex-chips", "ex-left")
def rows_only():
    """All chips open the same row, so chips and width drop out of the time."""
    for n in (1, 8, 32):
        row_open = {(row, chip) for row in range(16) for chip in range(n)}
        assert len({row for row, _ in row_open}) == 16
    assert chips(4 * M, 8, M, 1)[2] == 32
    pick("cse-2010-cs-7", {o: v == 100 * K for o, v in dict(A=100, B=100 * K, C=100 * M, D=3200 * M).items()})
    key("cse-2018-cs-23", 100 - 100 * float(refresh(2 ** 14, 50, 2)[1]))
    assert 1024 * 50 == refresh(1024, 50, 1)[0]


@proves("it-2005-cs-9")
def refreshes_in_a_millisecond():
    """100 refreshes of 100 ns in a million ns."""
    pick("it-2005-cs-9", {o: v == 100 * 100 * 100 / 10 ** 6 for o, v in dict(A=10, B=6.4, C=1, D=0.64).items()})


answer("nx-coa-08-01-q01", choices(A=True, B=False, C=False, D=True))
answer("nx-coa-08-01-q02", 32 * 64 * 6)
near("nx-coa-08-01-q03", 100 - 100 * float(refresh(2 ** 13, 125, 16)[1]))
near("nx-coa-08-01-q04", float(refresh(4096, 1, 32)[2]) / 1000)
assert chips(2 * G // 8, 64, 256 * M, 8)[2] == 8
answer("nx-coa-08-01-q05", "B" if round(refresh(2 ** 14, 40, 64)[0] / 1e6, 3) == 0.655 else "?")


# ================================================================ 2 chips

@proves("ex-byte", "ex-pins", "ex-back", "ex-grid", "ex-tree", "ex-round")
def lines_chips_decoders():
    """Lines, chips and decoders of the second lesson."""
    assert lines(64 * K) == 16 and 64 * K * 32 // 8 == 256 * K == 2 ** 18
    assert lines(256 * K) == 18 and lines(256 * K * 4) == 20
    assert lines(16 * M) == 24 and lines(16 * M) // 2 == 12
    assert 2 ** 34 * 4 == 64 * G
    assert chips(64 * K, 16, 16 * K, 8)[:3] == (2, 4, 8) and lines(16 * K) == 14
    assert chips(M, 8, 512 * K, 4)[:3] == (2, 2, 4)
    assert decoders(64, 8) == 8 + 1 and decoders(64, 4) == 16 + 4 + 1 and decoders(16, 4) == 4 + 1
    assert chips(48 * K, 12, 16 * K, 8)[2] == 6 and ceil(48 * 12 / (16 * 8)) == 5


@proves("trick-exponent", "cse-1995-a-27", "cse-2016-1-cs-9")
def exponents():
    """The lines are the exponent of the size minus that of what one address names."""
    for size in range(10, 40):
        for unit in range(0, 5):
            assert lines(2 ** size // 2 ** unit) == size - unit
    assert lines(8 * G // 8) == 30
    pick("cse-1995-a-27", {o: v == (lines(4 * K), 16) for o, v in dict(A=(10, 16), B=(11, 8), C=(12, 16), D=(12, 12)).items()})
    key("cse-2016-1-cs-9", lines(4 * G // 2))


@proves("trick-bits", "cse-2009-cs-7")
def bits_by_bits():
    """Bits by bits is the same as rows times width when nothing is left over, and too little when something is."""
    for deep in range(1, 9):
        for wide in (1, 2, 4, 8):
            assert chips(deep * 16, wide * 4, 16, 4)[2] == deep * 16 * wide * 4 // 64
    assert chips(512 * K, 8, 64 * K, 1)[:3] == (8, 8, 64)
    pick("cse-2009-cs-7", {o: v == chips(256 * K, 8, 32 * K, 1)[2] for o, v in dict(A=8, B=32, C=64, D=128).items()})


@proves("cse-2013-cs-46")
def sixteen_rows():
    """Sixteen rows through decoders with four outputs."""
    assert chips(16 * K, 16, K, 8)[1] == 16
    pick("cse-2013-cs-46", {o: v == decoders(16, 4) for o, v in dict(A=4, B=5, C=6, D=7).items()})


answer("nx-coa-08-02-q01", "C" if lines(2 * M) == 21 else "?")
answer("nx-coa-08-02-q02", lines(64 * G // 8))
answer("nx-coa-08-02-q03", chips(256 * K, 32, 64 * K, 4)[2])
answer("nx-coa-08-02-q04", decoders(32, 4))
answer("nx-coa-08-02-q05", "A" if (lines(128 * K), lines(M) - lines(128 * K)) == (17, 3) else "?")


# ================================================================ 3 decoding

@proves("ex-output", "ex-twice", "ex-low", "ex-end")
def ranges_of_the_lesson():
    """The ranges, tried address by address."""
    assert span("0110" + "x" * 12) == [(0x6000, 0x6FFF)]
    assert span("1?0" + "x" * 13) == [(0x8000, 0x9FFF), (0xC000, 0xDFFF)]
    assert span("xxx01xx") == [(4 + 16 * i, 7 + 16 * i) for i in range(8)]
    assert span("101" + "x" * 13) == [(0xA000, 0xBFFF)] and 5 * 8 * K == 0xA000
    assert span("110" + "x" * 13) == [(0xC000, 0xDFFF)]
    assert 0x2000 == 8 * K and 0x4000 == 16 * K and 0x400 == K and 0x1000 == 4 * K and 0x10000 == 64 * K
    assert {a >> 13 for a in range(0x2000, 0x6000)} == {0b001, 0b010} and {a >> 14 for a in range(0x4000, 0x8000)} == {0b01}
    assert 0x8000 + 0x8000 - 1 == 0xFFFF and 0xFFF0 >> 12 == 0xF


@proves("trick-digits", "cse-2019-cs-2", "ex-middle")
def digits():
    """With the fixed lines on top there is one stretch, and it is read off digit by digit."""
    assert span("10101" + "x" * 11) == [(0xA800, 0xAFFF)]
    for n in range(4, 13):
        assert len(span("1" * (16 - n) + "x" * n)) == 1
    assert len(span("x1" + "x" * 14)) == 2
    low, high = span("11001" + "x" * 11)[0]
    pick("cse-2019-cs-2", {o: v == (low, high) for o, v in dict(A=(0xC800, 0xCFFF), B=(0xCA00, 0xCAFF), C=(0xC800, 0xC8FF), D=(0xDA00, 0xDFFF)).items()})


@proves("trick-size", "cse-1992-b-6-a", "ex-sizes", "ex-aligned")
def sizes():
    """A chip at a multiple of its size keeps its first bits from its first place to its last one."""
    for size in (K, 4 * K, 16 * K):
        for at in range(0, 64 * K, K):
            same = len({a // size for a in (at, at + size - 1)}) == 1
            assert same == (at % size == 0)
    # 1992: EPROM, RAM, EERAM and devices in 1 MB, each at a multiple of its size, none over another.
    chosen = [(0x00000, 256 * K), (0x40000, 256 * K), (0x80000, K), (0xA0000, 16)]
    assert all(a % s == 0 for a, s in chosen) and all(a + s <= b for (a, s), (b, _) in zip(chosen, chosen[1:])) and 0xA0000 + 16 <= M
    assert 0x40000 + 256 * K - 1 == 0x7FFFF and 0x80000 + K - 1 == 0x803FF


@proves("cse-2023-cs-32")
def starting_places():
    """The first address of each block when IA4 and IA3 choose it."""
    starts = [min(a for a in range(64) if (a >> 3) & 3 == k) for k in range(4)]
    pick("cse-2023-cs-32", {"A": starts == [0, 1, 2, 3], "B": starts == [0, 1024, 2048, 3072], "C": starts == [0, 8, 16, 24], "D": starts == [0] * 4})


answer("nx-coa-08-03-q01", "B" if span("0111" + "x" * 12) == [(0x7000, 0x7FFF)] else "?")
answer("nx-coa-08-03-q02", 2 ** (16 - lines(2 * K) - 3))
answer("nx-coa-08-03-q03", (356 >> 4) & 3)
assert 356 // 256 == 1
answer("nx-coa-08-03-q04", "D" if 0x10000 + 32 * K - 1 == 0x17FFF else "?")
answer("nx-coa-08-03-q05", "C" if next(a for a in range(0x3000, 64 * K, 0x1000) if a % (16 * K) == 0) == 0x4000 else "?")


# ================================================================ 4 banks

@proves("ex-stride", "ex-column", "ex-stream")
def banks_of_the_lesson():
    """Places, steps and times of the fourth lesson."""
    assert divmod(77, 8) == (9, 5) and 6 >> 2 == 1 and {w >> 2 for w in range(4, 8)} == {1}
    assert banks_met(6, 16) == 8 and {(6 * i) % 16 for i in range(16)} == set(range(0, 16, 2))
    assert banks_met(64, 16) == 1 and banks_met(65, 16) == 16
    assert read_block(8, 8, 1, 6, 1) == block(8, 8, 1, 6, 1) == 15
    assert read_block(8, 8, 1, 4, 1) == 13 and read_block(8, 1, 1, 4, 1) == 41 and round(32 / 130 * 1000) == 246
    assert 40 + 128 / 2 == 104 and 4 * (60 + 3 * 10) == 360 and 16 * 60 == 960
    assert 4 * 5 + 40 == 60 and 4 * 45 == 180  # four machines, one machine


@proves("trick-low", "cse-1991-a-1-ii", "ex-high")
def low_spreads():
    """Neighbours change the last bits every time and the first ones rarely."""
    assert all((w + 1) % 4 != w % 4 for w in range(15))
    assert sum(w >> 2 != (w + 1) >> 2 for w in range(15)) == 3
    assert {w % 8 for w in (0, 8, 16)} == {0}


@proves("trick-once", "cse-2006-cs-41", "it-2006-cs-42", "cse-2019-cs-45", "ex-rounds")
def once_round_word():
    """Address once, banks once in a round, bus for every word: the same as ticking it through when one round is enough."""
    for ask in (0, 1, 3):
        for work in (3, 7):
            for n in (1, 4, 8):
                assert read_block(n, n, ask, work, 1) == block(n, n, ask, work, 1)
    assert block(4, 4, 2, 5, 1) == 11
    t = ceil(64 / (24 * 2)) * (24 / 2 + 80)
    pick("cse-2006-cs-41", {o: v == t for o, v in dict(A=92, B=104, C=172, D=184).items()})
    pick("it-2006-cs-42", {o: v == 32 + 64 for o, v in dict(A=32, B=64, C=96, D=128).items()})
    key("cse-2019-cs-45", 8 * 4 * 60 / block(8, 8, 1, 3, 1))


@proves("cse-2014-2-cs-55", "ex-store")
def stores_in_a_row():
    """Stores counted one by one: more banks than the bus can feed do not help."""
    key("cse-2014-2-cs-55", stores(10 ** 6, 8, 100, 500))
    assert stores(10 ** 6, 6, 100, 500) == 10 ** 4 > stores(10 ** 6, 5, 100, 500)
    assert stores(4000, 4, 10, 30) == 400 and stores(4000, 8, 10, 30) == 400 and stores(4000, 2, 10, 30) == 200


answer("nx-coa-08-04-q01", "A" if divmod(100, 16) == (6, 4) else "?")
answer("nx-coa-08-04-q02", choices(**{o: banks_met(k, 12) == 12 for o, k in dict(A=3, B=5, C=8, D=13).items()}))
answer("nx-coa-08-04-q03", block(16, 8, 2, 10, 1))
answer("nx-coa-08-04-q04", 4 * 8 * 50 // block(4, 4, 1, 5, 1))
answer("nx-coa-08-04-q05", stores(1600, 4, 20, 140))


# ================================================================ 5 hierarchy
F = Fraction
f = lambda v: F(str(v))

@proves("ex-walk", "ex-column", "ex-once", "ex-needed")
def averages_of_the_lesson():
    """Hits of the two walks and the averages of the fifth lesson."""
    assert [block_hits(walk(4, 8, True), b) for b in (4, 8)] == [24, 28] and block_hits(walk(4, 8, False), 4) == 0
    assert average([(10, f(0.9)), (100, 1)], True) == 20 and average([(10, f(0.9)), (100, 1)], False) == 19
    assert average([(20, f(0.8)), (120, 1)], False) == 40 and average([(20, f(0.8)), (120, 1)], True) == 44
    assert average([(1, f(0.9)), (10, f(0.8)), (100, 1)], True) == 4
    assert average([(10, f(0.95)), (100, 1)], True) == 15


@proves("trick-again", "cse-1995-a-6", "ex-choose")
def again_or_beside():
    """A block helps the walk to the neighbour, not a step that is larger than the block."""
    assert block_hits(list(range(32)), 4) == 24 and block_hits(list(range(0, 128, 4)), 4) == 0
    pick("cse-1995-a-6", {"A": False, "B": False, "C": False, "D": True})


@proves("trick-thousand", "cse-1993-ii-b-11", "ex-three")
def a_thousand():
    """Counting requests gives the same average as the formula."""
    for h in (50, 80, 90, 95):
        n = 1000
        counted = F(h * 10 * 7 + (n - h * 10) * (7 + 60), n)
        assert counted == average([(7, F(h, 100)), (60, 1)], True)
    assert F(950 * 2 + 50 * 82, 1000) == 6
    t = 0.99 * 1 + 0.00998 * (1000 + 1) + 0.00002 * (100_000 + 1000 + 1)
    assert abs(t - 13) < 0.001


@proves("cse-1992-b-5-a", "cse-1996-b-75")
def old_questions():
    """Reads and writes mixed; the smallest cache that works at all."""
    assert f(0.8) * (f(0.9) * 50 + f(0.1) * 500) + f(0.2) * 500 == 176 and f(0.8) * (f(0.9) * 50 + f(0.1) * 550) + 100 == 180
    L1, L2 = {8: f(0.8), 16: f(0.9), 64: f(0.95)}, {4: f(0.98), 16: f(0.99), 64: f(0.995)}
    time = {(a, b): average([(50, L1[a]), (200, L2[b]), (5000, 1)], True) for a in L1 for b in L2}
    assert min((k for k in time if time[k] < 100), key=lambda k: (k[0], k[1])) == (8, 64) and time[8, 64] == 95 and time[16, 4] == 80


answer("nx-coa-08-05-q01", "B")
answer("nx-coa-08-05-q02", average([(4, f(0.95)), (80, 1)], True))
answer("nx-coa-08-05-q03", average([(5, f(0.9)), (65, 1)], False))
answer("nx-coa-08-05-q04", average([(2, f(0.8)), (15, f(0.9)), (150, 1)], True))
answer("nx-coa-08-05-q05", next(h for h in range(100) if average([(5, F(h, 100)), (200, 1)], True) == 25))

all_answered("nx-coa-08-")
finish("08-main-memory")
