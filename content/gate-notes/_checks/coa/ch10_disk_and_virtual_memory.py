"""Chapter 10, disk and virtual memory: every number of the lessons, every trick, practice question and past question, worked out with _disk.py."""
from fractions import Fraction as F
from math import ceil, log2, pi

from _disk import colours, file_time, levels_for, number_of, page_bits, place_of, tour, turn, wait_for, with_tlb
from _practice import all_answered, answer, choices
from _tricks import finish, proves
from coalib import key, pick

K, M, G = 1024, 1024 ** 2, 1024 ** 3
f = lambda v: F(str(v))
power = lambda n: (n & (n - 1) == 0 and n.bit_length() - 1) or None


def read(rpm, sectors):
    """One sector passes under the head, in ms."""
    return turn(rpm) / sectors


def one(rpm, seek, sectors):
    """One random sector, in ms."""
    return file_time(1, rpm, seek, sectors, True)


# ================================================================ 1 geometry

@proves("trick-powers", "ex-faces", "ex-cylinders", "cse-2007-cs-11", "cse-2024-1-cs-44")
def capacities():
    """Products of powers of two add exponents; with other numbers only multiplying helps."""
    assert 4 * 512 * 128 * K == 256 * M and power(4 * 512 * 128) == 18
    assert 8 * 1024 * 256 * 512 == G and power(G // (8 * 256 * 512)) == 10
    assert (3 * 2 - 2) * 200 * 50 * 512 == 20_480_000 and power(200) is None
    assert 32 * G // (16 * 2048 * 512) == 2048
    assert 16 * 128 * 256 * 512 == 256 * M and power(16 * 128 * 256) == 19
    pick("cse-2007-cs-11", {"A": True, "B": False, "C": False, "D": False})
    key("cse-2024-1-cs-44", 512 * G // (32 * 4096 * K))


@proves("trick-inner", "ex-density", "ex-steal", "it-2005-cs-81-1", "it-2004-it-51")
def the_inner_track():
    """With constant angular velocity all tracks hold what the inner one holds; with equal density they grow with the radius."""
    radii = [F(k, 2) for k in range(1, 9)]
    linear, angular = sum(10 * r / radii[0] for r in radii), 10 * len(radii)
    assert (linear, angular) == (360, 80)
    pick("it-2005-cs-81-1", {"A": False, "B": False, "C": False, "D": True})
    assert sum(20 * r for r in range(1, 6)) == 300 and 5 * 20 == 100
    words = F(22, 7) * 7 * 2000 * F(3000, 60) / 32
    assert words == 68_750 and words * f(0.8) / 10 ** 6 == f(0.055)
    share = pi * 10 * 1400 * 70 / 64 * 1e-6 * 100
    best = min({"A": 0.5, "B": 1, "C": 5, "D": 10}.items(), key=lambda x: abs(x[1] - share))[0]
    pick("it-2004-it-51", {o: o == best for o in "ABCD"})


@proves("trick-clock", "ex-carry", "ex-back", "ex-last", "cse-2009-cs-51", "cse-2009-cs-52", "cse-2013-cs-29")
def numbers_of_sectors():
    """There and back again, and the last sector of a file."""
    every = [(c, h, s) for c in range(3) for h in range(4) for s in range(10)]
    assert [number_of(*x, 4, 10) for x in every] == list(range(len(every)))
    assert number_of(2, 1, 7, 4, 10) == 97
    assert place_of(number_of(7, 9, 49, 10, 50) + 1, 10, 50) == [8, 0, 0]
    assert place_of(2613, 10, 50) == [5, 2, 13]
    first = number_of(100, 2, 10, 8, 64)
    assert first == 51_338 and first + 1200 - 1 == 52_537 and place_of(52_537, 8, 64)[0] == 102
    n = number_of(400, 16, 29, 20, 63)
    pick("cse-2009-cs-51", {o: v == n for o, v in dict(A=505035, B=505036, C=505037, D=505038).items()})
    where = place_of(1039, 20, 63)
    pick("cse-2009-cs-52", {o: v == where for o, v in dict(A=[0, 15, 31], B=[0, 16, 30], C=[0, 16, 31], D=[0, 17, 31]).items()})
    last = place_of(number_of(1200, 9, 40, 16, 64) + 42797 * 2 - 1, 16, 64)[0]
    pick("cse-2013-cs-29", {o: v == last for o, v in dict(A=1281, B=1282, C=1283, D=1284).items()})
    assert (85594 - 1) // 1024 + 1200 == 1283


answer("nx-coa-10-01-q01", 8 * 2 * 512 * 128 * 4 * K // G)
answer("nx-coa-10-01-q02", sum(ceil(log2(v)) for v in (10, 1000, 200)))
answer("nx-coa-10-01-q03", sum(15 * r // 2 for r in range(2, 13, 2)))
answer("nx-coa-10-01-q04", number_of(12, 3, 25, 6, 40))
answer("nx-coa-10-01-q05", {(3, 10, 20): "A", (10, 3, 19): "B", (10, 3, 20): "C", (83, 0, 20): "D"}[tuple(place_of(5000, 8, 60))])
answer("nx-coa-10-01-q06", place_of(number_of(50, 0, 0, 16, 32) + 2 * M // K - 1, 16, 32)[0])


# ================================================================ 2 time

@proves("trick-half", "ex-fast", "ex-rate", "ex-steps", "cse-2011-cs-44", "cse-2015-2-cs-49", "it-2007-cs-44")
def one_access():
    """Half a turn is the average over all places; and the four pairs that come again and again."""
    n = 1000
    assert abs(sum(F(i, n) for i in range(n)) / n - F(1, 2)) <= F(1, n)
    assert [(turn(r), turn(r) / 2) for r in (6000, 7500, 12000, 15000)] == [(10, 5), (8, 4), (5, F(5, 2)), (4, 2)]
    assert one(12000, 4, 250) == f(6.52) and one(6000, 8, 200) == f(13.05)
    assert one(15000, 3, 400) == f(5.01)
    assert 5 + turn(7500) / 2 + F(4000 * 1000, 10 ** 8) + f(0.2) == f(9.24)
    assert one(6000, 200 * 0.05, 100) == f(15.1)
    libraries = 100 * (10 + turn(6000) / 2) / 1000
    pick("cse-2011-cs-44", {o: f(v) == libraries for o, v in dict(A=0.5, B=1.5, C=1.25, D=1.0).items()})
    wait = turn(15000) / 2
    key("cse-2015-2-cs-49", 2 * wait + wait + 11 * F(512 * 1000, 50 * 10 ** 6))
    tracks = F(500, 2) * 1 + turn(600) / 2 + turn(600) / 100 / 2
    pick("it-2007-cs-44", {o: f(v) == tracks for o, v in dict(A=300.5, B=255.5, C=255, D=300).items()})


@proves("ex-exact", "it-2005-cs-81-2")
def the_place_is_known():
    """The wait counted sector by sector; sectors are numbered from 1, so sector k starts at k - 1."""
    wait = wait_for(3000, 10, 3, 9 - 1, 6)
    assert wait == 4 and 6 + wait + read(3000, 10) == 12
    seek = F(35, 10)  # 3.5 cm at 10 m/s, in ms
    wait = wait_for(6000, 20, 5, 4 - 1, float(seek))
    total = seek + wait + 2 * read(6000, 20)
    pick("it-2005-cs-81-2", {o: f(v) == total for o, v in dict(A=13.5, B=10, C=9.5, D=20).items()})


@proves("trick-each", "ex-row", "ex-tour", "ex-next", "cse-2024-2-cs-43", "cse-2026-1-cs-49")
def whole_files():
    """What is paid once and what every time."""
    assert file_time(1000, 7500, 4, 400, True) == 8020 and file_time(1000, 7500, 4, 400, False) == 28
    assert file_time(2000, 6000, 6, 500, True) == 22_040
    assert file_time(800, 7500, 4, 400, False) == 24
    assert tour(10, [25, 5, 15]) == 45 and 45 * f(0.5) + 12 * (5 + read(6000, 100)) == f(83.7)
    assert (6 + 5 + 10) + 2 * (1 + 5 + 10) == 53 and 6 + 5 + 10 + 2 * (1 + 10) == 43
    # Ten random sectors on one track: the arm moves once.
    assert 8 + 10 * (turn(6000) / 2) < 10 * (8 + turn(6000) / 2)
    key("cse-2024-2-cs-43", file_time(3000, 6000, 5, 500, True) / 1000)
    assert 5 + 5 + 3000 * read(6000, 500) == 70
    key("cse-2026-1-cs-49", tour(0, [5, 12, 7]) + 30 * (turn(15000) / 2 + read(15000, 400)))


answer("nx-coa-10-02-q01", float(one(10000, 4, 300)))
answer("nx-coa-10-02-q02", {6000: "A", 7500: "B", 10000: "C", 15000: "D"}[next(r for r in range(1000, 20000, 100) if 6 + turn(r) / 2 == 10)])
answer("nx-coa-10-02-q03", float(2 + wait_for(6000, 20, 10, 3 - 1, 2) + read(6000, 20)))
answer("nx-coa-10-02-q04", float(file_time(500, 12000, 3, 125, True) / 1000))
answer("nx-coa-10-02-q05", float(file_time(500, 12000, 3, 125, False)))
answer("nx-coa-10-02-q06", float(tour(50, [80, 20, 60]) * f(0.2) + 15 * (turn(7500) / 2 + read(7500, 200))))


# ================================================================ 3 virtual memory

@proves("trick-page", "ex-flat", "ex-levels", "ex-tlb", "cse-2013-cs-52")
def pages_and_tables():
    """The page size found by trying, against the one line of the trick."""
    for bits, levels, e in ((46, 3, 2), (32, 2, 2), (39, 3, 3), (48, 4, 3), (30, 2, 3)):
        assert page_bits(bits, levels, 1 << e) == F(bits + levels * e, levels + 1)
    assert page_bits(33, 2, 4) is None and F(33 + 4, 3).denominator > 1
    assert (1 << 32) // (4 * K) * 4 == 4 * M
    assert levels_for(48, 4 * K, 8) == 4
    assert with_tlb(5, 0.9, 100, 2) == 125
    page = (1 << page_bits(46, 3, 4)) // K
    pick("cse-2013-cs-52", {o: v == page for o, v in dict(A=2, B=4, C=8, D=16).items()})


@proves("trick-way", "ex-safe", "ex-ways", "ex-names", "cse-2013-cs-53")
def colours_of_pages():
    """Sets tried over all virtual pages, against one way divided by one page; the block size does not matter."""
    for block in (32, 64, 128):
        for cache, ways, page, want in ((512, 4, 8, 16), (64, 2, 4, 8), (32, 8, 4, 1), (32, 4, 4, 2), (64, 4, 4, 4), (1024, 16, 8, 8)):
            assert colours(cache * K, ways, block, page * K) == want == max(1, cache // ways // page)
    assert min(w for w in (1, 2, 4, 8, 16) if colours(32 * K, w, 64, 4 * K) == 1) == 8
    assert [p for p in range(44, 48) if p % 4 == 18 % 4] == [46]
    n = colours(M, 16, 64, 8 * K)
    pick("cse-2013-cs-53", {o: v == n for o, v in dict(A=2, B=4, C=8, D=16).items()})


answer("nx-coa-10-03-q01", (1 << page_bits(39, 3, 8)) // K)
answer("nx-coa-10-03-q02", (1 << 36) // (8 * K) * 4 // M)
answer("nx-coa-10-03-q03", with_tlb(2, 0.95, 60, 3))
answer("nx-coa-10-03-q04", colours(256 * K, 2, 64, 16 * K))
answer("nx-coa-10-03-q05", min(w for w in (1, 2, 4, 8, 16, 32) if colours(64 * K, w, 64, 4 * K) == 1))
half = colours(256 * K, 4, 64, 16 * K) * 2 == colours(256 * K, 2, 64, 16 * K) == 8
answer("nx-coa-10-03-q06", choices(A=True, B=True, C=False, D=half))

all_answered("nx-coa-10-")
finish("10-storage-and-virtual-memory")
