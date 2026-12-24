"""Chapter 5, lesson 1: slots, bands and codes. Every number of the text, the tricks, the examples and the questions."""
import random
from fractions import Fraction as F
from itertools import product

from _lib_mac import tdm_station_rate, walsh
from _tricks import proves
from cnlib import key

V = 200  # metres in a microsecond; rates are bits in a microsecond, so Mbps


def rate(hosts, bits, r, length):
    return tdm_station_rate(bits, r, F(length, V), hosts)


def share(bits, r, length):
    return F(bits, r) / (F(bits, r) + F(length, V))


assert rate(8, 200, 10, 1000) == 1 and share(200, 10, 1000) == F(4, 5)
assert rate(10, 1500, 100, 3000) == 5  # q01


@proves("trick-slot-share")
def fair_share():
    """The fair share times 1/(1 + a), for random buses; another guard time breaks it."""
    r = random.Random(1)
    for _ in range(500):
        n, bits, m, d = r.randint(1, 40), r.randint(50, 5000), r.randint(1, 1000), r.randint(10, 9000)
        a = F(d, V) / F(bits, m)
        assert rate(n, bits, m, d) == F(m, n) / (1 + a)
    assert F(200, 8 * (20 + 9)) != F(10, 8) / (1 + F(5, 20))  # a guard time of 9 µs in place of Tp


@proves("ex-slots-cable", "ex-slots-burst")
def longer_cable_and_longer_burst():
    """0.833 Mbps and 66.7%; 1.18 Mbps, and the wait of a host that has just missed its slot."""
    assert rate(8, 200, 10, 2000) == F(5, 6) and share(200, 10, 2000) == F(2, 3)
    assert rate(8, 800, 10, 1000) == F(800, 680) and round(float(F(800, 680)), 2) == 1.18
    assert 7 * 85 == 595 and 7 * 25 == 175


@proves("ex-slots-many")
def how_many_fit():
    """16 stations get half a megabit, 17 do not."""
    assert rate(16, 500, 10, 2000) >= F(1, 2) > rate(17, 500, 10, 2000)


@proves("it-2005-cs-75")
def tdm_question():
    """Ten stations; without the tail it would be fifteen."""
    n = max(n for n in range(1, 100) if rate(n, 100, 10, 1000) >= F(2, 3))
    assert {"A": 3, "B": 5, "C": 10, "D": 20}["C"] == n
    key("it-2005-cs-75", "C")
    assert max(n for n in range(1, 100) if F(100, n * 10) >= F(2, 3)) == 15


# q02: what raises the used share
base = share(1000, 10, 1000)
assert share(2000, 10, 1000) > base and share(1000, 10, 500) > base and share(1000, 100, 1000) < base


def finish_times(frames, tt=1):
    """(slots, bands): when each host has all its frames out; host i owns slot i."""
    n = len(frames)
    return [((k - 1) * n + i + 1) * tt if k else 0 for i, k in enumerate(frames)], [k * n * tt for k in frames]


@proves("trick-band-mean")
def mean_finish():
    """(N + 1)/2 against N; a host that just missed its slot ends at N."""
    for n in range(1, 30):
        s, b = finish_times([1] * n)
        assert F(sum(s), n) == F(n + 1, 2) and set(b) == {n}
        assert s[-1] == n  # its slot is the last one from now
    assert F(5, 2) == F(4 + 1, 2)


@proves("ex-bands-lone", "ex-bands-busy")
def lone_and_busy():
    """1 against 4 ms; 5 against 8 ms, and both ways end at 8."""
    assert [x[0] for x in finish_times([1, 0, 0, 0])] == [1, 4]
    s, b = finish_times([2, 2, 2, 2])
    assert (s[0], b[0], max(s), max(b)) == (5, 8, 8, 8)


@proves("ex-bands-guard")
def guards():
    """Nine gaps between ten channels."""
    assert 10 * 364 + 9 * 40 == 4000 and 10 * 360 + 10 * 40 == 4000


assert F(8000 * 5, 10) == 4000 and F(8000, 10) == 800  # ex-bands
s, b = finish_times([3, 0, 0, 0], F(8000, 8000))
assert b[0] - s[0] == 3  # q03

W = walsh(4)
A, B, C, D = [1, 1, 1, 1], [1, -1, 1, -1], [1, 1, -1, -1], [1, -1, -1, 1]
assert sorted(map(tuple, W)) == sorted(map(tuple, (A, B, C, D)))
dot = lambda x, y: sum(p * q for p, q in zip(x, y))
air = lambda *signed: [sum(s * p[i] for s, p in signed) for i in range(4)]
assert air((-1, A), (1, B), (1, C)) == [1, -1, -1, -3] and [dot([1, -1, -1, -3], p) for p in (A, B, C, D)] == [-4, 4, 4, 0]
assert [dot([-1, 1, -3, -1], p) for p in (A, B, C, D)] == [-4, -4, 4, 0] and air((-1, A), (-1, B), (1, C)) == [-1, 1, -3, -1]  # q04


@proves("trick-ortho")
def half_agree():
    """For all pairs of patterns of 2 to 6 chips: product 0 exactly when half agree."""
    for m in range(2, 7):
        for x in product((1, -1), repeat=m):
            for y in product((1, -1), repeat=m):
                assert (dot(x, y) == 0) == (2 * sum(p == q for p, q in zip(x, y)) == m)
    assert [i + 1 for i in range(4) if C[i] == D[i]] == [1, 3]


@proves("ex-codes-two", "ex-codes-silent", "ex-codes-late")
def decode():
    """Two senders, a silent one, and a pattern that comes one chip late."""
    assert air((1, A), (1, B)) == [2, 0, 2, 0] and dot([2, 0, 2, 0], B) == 4
    assert air((1, A), (-1, C)) == [0, 0, 2, 2] and dot([0, 0, 2, 2], B) == 0
    late = [D[-1], *D[:-1]]
    assert late == C and dot(late, C) == 4


p = [1, 1, -1, 1]  # q05
assert [dot(p, x) for x in ([1, -1, -1, -1], [1, 1, 1, 1], [-1, -1, 1, -1], [1, -1, -1, 1])] == [0, 2, -4, 2]
