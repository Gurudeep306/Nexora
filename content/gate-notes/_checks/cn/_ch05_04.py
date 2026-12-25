"""Chapter 5, lesson 4: CSMA/CD. Every number of the text, the tricks, the examples and the questions."""
from fractions import Fraction as F

from _lib_cable import walk
from _lib_mac import collision_heard, min_frame
from _tricks import proves
from cnlib import key

M = 10**6
bits = lambda mbps, metres, v=2 * 10**8, extra=0: min_frame(mbps * M, metres, v, extra)
RULE = {"listen": "one", "detect": True, "jam": 0, "gap": 0, "slot": 8}


def notices(tp, late, tt):
    """When A and B stop, on a cable walked tick by tick; A starts at 0 and B at `late`."""
    talks = walk([{"name": "A", "x": 0, "ready": 0, "tt": tt, "dice": [0] * 20}, {"name": "B", "x": tp, "ready": late, "tt": tt, "dice": [1] * 20}], RULE)
    return {n: next(b for m, a, b in talks if m == n) for n in "AB"}


# The rule itself: with a frame of 2 Tp ticks A notices every collision, and with two ticks less it misses the last one.
for tp in (3, 5, 8):
    for late in range(tp):
        assert notices(tp, late, 2 * tp)["A"] == late + tp == collision_heard(tp, late)
    assert notices(tp, tp - 1, 2 * tp - 2)["A"] == 2 * tp - 2 < collision_heard(tp, tp - 1)

assert bits(100, 800) == 800 and bits(10, 800) == 80 and F(800, 8) == 100  # ex-least, ex-least-slow


@proves("trick-per-hundred", "cse-2024-2-cs-45", "it-2008-it-65", "it-2005-cs-71", "cse-2003-cs-83")
def per_hundred():
    """Mbps times metres over 100 is 2 d R / v at 2e8, and over 125 at 2.5e8."""
    for r in (10, 100, 1000):
        for d in (100, 200, 500, 1000, 2500):
            assert bits(r, d) == F(r * d, 100) and bits(r, d, 25 * 10**7) == F(r * d, 125)
    key("cse-2024-2-cs-45", bits(100, 500))
    assert bits(1000, 200) == 2000 == 250 * 8
    key("it-2008-it-65", "B")
    assert bits(1000, 1000) == 10000
    key("it-2005-cs-71", "A")
    assert bits(10, 2000) == 200 == 25 * 8 and 25 not in (50, 100, 200)
    key("cse-2003-cs-83", "D")


@proves("trick-which-delay", "cse-2016-2-cs-53")
def which_delay():
    """40 µs one way at 20 Mbps: 1600 bits, 200 bytes."""
    assert 2 * 40 * 20 == 1600 == 200 * 8
    key("cse-2016-2-cs-53", 200)


@proves("ex-least-slow", "ex-least-fooled", "ex-least-ethernet")
def least():
    """10 bytes; A's 480 bits end at 4.8 µs and B's signal comes at 7.5; 51.2 µs is 512 bits, and a tenth at 100 Mbps."""
    assert bits(10, 800) == 80
    stop = notices(40, 35, 48)  # tenths of a µs
    assert F(480, 100) == F(48, 10) and stop == {"A": 48, "B": 40} and collision_heard(40, 35) == 75
    assert F(512, 10) == F(512, 10) and F(512, 10) * 10 == 64 * 8 and F(512, 100) == F(512, 10) / 10


# ---- the other unknowns: searched, not solved
@proves("trick-scale", "ex-unknown-rate", "ex-unknown-speed", "ex-unknown-scale", "cse-2015-3-cs-6", "cse-2013-cs-36")
def unknowns():
    """25.6 Mbps, 160 m/µs, one fifth; 20000 km/s and 2 km."""
    assert max(F(r, 10) for r in range(1, 2000) if bits(F(r, 10), 2000) <= 512) == F(256, 10)
    assert min(v for v in range(1, 400) if bits(100, 1200, v * M) <= 1500) == 160
    longest = lambda r, size: max(d for d in range(1, 20000) if bits(r, d) <= size)
    assert longest(10, 1000) == 5 * longest(100, 2000) and longest(100, 1000) == 10 * longest(1000, 1000)
    assert min(v for v in range(1000, 30001, 1000) if bits(100, 1000, v * 1000) <= 1250 * 8) == 20000
    key("cse-2015-3-cs-6", "D")
    assert longest(500, 10000) == 2000
    key("cse-2013-cs-36", "B")


assert max(d for d in range(1, 5000) if bits(100, d) <= 512) == 512  # ex-unknown

US = F(1, M)
assert bits(100, 800, extra=2 * US) == 1200 == 150 * 8  # ex-relay


@proves("trick-jam", "ex-relay-one", "ex-relay-room", "ex-relay-jam", "cse-2005-cs-74")
def repeaters():
    """90 bits; four repeaters need 490 and five 550 of 512; 432, and 464 + 48 = 512."""
    assert bits(10, 800, extra=US / 2) == 90
    assert [bits(10, 2500, extra=3 * k * US) for k in (4, 5)] == [490, 550]
    assert 40 * 10 + 32 == 432 and 40 * 10 + 64 == 464
    assert F(464, 10) * 10 == 464 and 464 + 48 == 512
    key("cse-2005-cs-74", "D")


@proves("trick-notice", "ex-station-same", "ex-station-early", "ex-station-quiet")
def station():
    """A notices at B's start plus Tp, unless its frame has ended; the cable is silent at 11."""
    assert notices(4, 3, 14) == {"A": 7, "B": 4} and 7 * 10 == 70  # ex-station
    assert notices(4, 1, 14) == {"A": 5, "B": 4}
    assert notices(4, 0, 14) == {"A": 4, "B": 4}
    assert notices(4, 3, 5)["A"] == 5 < 7
    assert (4 + 4, 7 + 4) == (8, 11)


@proves("cse-2016-2-cs-24", "it-2005-cs-27")
def statements():
    """Backoff halves the chance of an equal pick; a satellite at 10 Mbps would need frames of 5 million bits."""
    ties = [F(1, 2**n) for n in range(1, 11)]
    assert all(b < a for a, b in zip(ties, ties[1:]))
    key("cse-2016-2-cs-24", "D")
    assert bits(10, 75_000_000, 3 * 10**8) == 5_000_000
    key("it-2005-cs-27", "C")


# ---- practice
assert bits(50, 600, 25 * 10**7) == 240  # q01
assert [bits(r, d) <= size for r, d, size in ((10, 2500, 512), (100, 1000, 512), (1000, 100, 1500), (1000, 200, 1500))] == [True, False, True, False]  # q02
assert max(r for r in range(1, 100) if bits(r, 2000) <= bits(40, 1600) / 2) == 16  # q03
assert F(bits(100, 1000, extra=3 * US / 2), 8) == F(1625, 10)  # q04
assert notices(5, 4, 40)["A"] * 100 == 900  # q05
