"""Lesson sequence-wraparound: laps and field lengths with whole numbers, and old numbers met by a new connection found by search."""
from fractions import Fraction as F

from _practice import answer, choices, near
from _tricks import proves
from cnlib import key, options


def lap(bits, rate, size=1):
    """Seconds until 2^bits numbers are used, each for `size` bytes."""
    return F(2 ** bits * size * 8, rate)


def need(rate, life):
    """The fewest bits, found by trying all."""
    return next(n for n in range(1, 80) if lap(n, rate) >= life)


@proves("trick-34", "cse-2018-cs-25", "ex-lap-slow", "ex-lap-fast", "ex-lap-packets")
def thirty_four_seconds():
    """34.4 s over the speed in Gbps is the exact lap, for many speeds."""
    for mbps in (10, 100, 200, 500, 1000, 2500, 10000):
        assert abs(float(lap(32, mbps * 10 ** 6)) / (34.36 / (mbps / 1000)) - 1) < 0.001
    assert (1234 + 2 ** 32) % 2 ** 32 == 1234
    key("cse-2018-cs-25", round(float(lap(32, 10 ** 9))))
    assert round(float(lap(32, 2 * 10 ** 8)), 1) == 171.8 and 2 ** 32 * 8 == 34359738368  # ex-lap
    assert round(float(lap(32, 10 ** 8)), 1) == 343.6 and lap(32, 10 ** 8) > 120
    assert round(float(lap(32, 10 ** 10)), 3) == 3.436 and int(60 / lap(32, 10 ** 10)) == 17
    assert round(float(lap(16, 10 ** 8, 1000)), 2) == 5.24 and 65536 * 8000 == 524288000


@proves("trick-billion", "cse-2022-cs-50", "cse-2023-cs-40", "ex-bits-slow", "ex-bits-fast", "ex-bits-speed")
def bits_by_billions():
    """30 bits for the billion plus the bits for x: never too few, and too many only just above a power of two."""
    for tenth in range(11, 640):
        x = F(tenth, 10)
        count = x * 10 ** 9
        guess = 30 + next(k for k in range(10) if 2 ** k >= x)
        exact = next(n for n in range(1, 60) if 2 ** n >= count)
        assert guess >= exact
        if guess != exact:
            below = 2 ** (guess - 31)
            assert below < x < below * F(2 ** 30, 10 ** 9)
    assert next(n for n in range(60) if 2 ** n >= 8200000000) == 33
    assert 33 == 30 + 3
    key("cse-2022-cs-50", need(10 ** 9, 60))
    assert need(10 ** 8, 120) == 31
    safe = [k for k, t in options("cse-2023-cs-40").items() if lap(int(t.split()[0].strip("$")), 10 ** 8) >= 120]
    key("cse-2023-cs-40", ", ".join(safe))
    assert need(4 * 10 ** 8, 100) == 33 and round(float(lap(33, 4 * 10 ** 8)), 1) == 171.8 and round(float(lap(32, 4 * 10 ** 8)), 1) == 85.9  # ex-bits
    assert need(10 ** 8, 30) == 29 and need(10 ** 10, 120) == 38 == 32 + 6
    top = F(8 * 2 ** 32, 120)
    assert round(float(top) / 1e6, 1) == 286.3 and lap(32, top) == 120


def meets(clock, rate, life, crash, back, zero):
    """Does the new connection use a number while an old segment with it can still be alive? Every number is tried."""
    start = 0 if zero else clock * back
    for x in range(0, rate * crash + 1, 50):
        sent = F(x, rate)
        again = back + F(x - start, rate)
        if again >= back and again <= sent + life:
            return True
    return False


@proves("trick-one-per-life", "cse-2009-cs-47", "ex-first-clock", "ex-first-lap", "ex-first-fast")
def numbers_from_a_clock():
    """The slowest rate is one number per lifetime; a start from the clock is safe while the connection is slower than the clock."""
    rate = F(1, 64)
    key("cse-2009-cs-47", min((abs(F(t.split("/")[0]) - rate), k) for k, t in options("cse-2009-cs-47").items())[1])
    assert round(1 / 120, 4) == 0.0083  # ex-first
    assert meets(1000, 500, 64, 30, 40, True)
    assert all(not meets(1000, r, 64, 30, 40, False) for r in (100, 500, 1000))
    assert meets(1000, 2000, 64, 30, 40, False) and 40000 // 2000 + 64 == 84
    assert 40 * 1000 == 40000 and 30 * 500 == 15000 and 30 * 2000 == 60000
    assert round(2 ** 32 / 1000 / 86400, 1) == 49.7 and 2 ** 32 // 1000 == 4294967


near("nx-cn-10-07-q01", float(lap(32, 5 * 10 ** 8)))
near("nx-cn-10-07-q02", float(lap(24, 32 * 10 ** 6)))
answer("nx-cn-10-07-q03", need(25 * 10 ** 8, 40))
answer("nx-cn-10-07-q04", choices(A=lap(32, 10 ** 9) < 60, B=lap(33, 10 ** 9) >= 60, C=False, D=True))
near("nx-cn-10-07-q05", 2 ** 32 * 4e-6 / 3600)
