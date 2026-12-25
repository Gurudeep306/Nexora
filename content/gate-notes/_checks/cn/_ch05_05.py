"""Chapter 5, lesson 5: backoff and efficiency. Every number of the text, the tricks, the examples and the questions."""
import math
from fractions import Fraction as F
from itertools import product

from _lib_mac import contention_slots, exactly_one, race, window
from _tricks import proves
from cnlib import key


def after(wins):
    """The race that follows after A has won this many in a row: A has a new frame, B still the old one."""
    a = b = 1
    for _ in range(wins):
        a, b = 1, b + 1
    return race(a, b)


assert race(1, 3) == (F(13, 16), F(2, 16), F(1, 16))  # ex-race
assert [window(k) for k in (1, 2, 5, 10, 12, 16)] == [2, 4, 32, 1024, 1024, 1024]


@proves("trick-race")
def without_a_grid():
    """1 − (m + 1) / 2n and 1/n, against counting, also when A has the larger window."""
    for i, j in product(range(1, 8), repeat=2):
        first, tie, last = race(i, j)
        m, n = 2**i, 2**j
        if m <= n:
            assert first == 1 - F(m + 1, 2 * n) and tie == F(1, n)
        else:
            assert first == 1 - race(j, i)[0] - tie


@proves("ex-race-first", "ex-race-wait", "ex-race-two")
def races():
    """1/4, 1/2, 1/4; 1587.2 and 793.6 µs; 11/16, 2/16, 3/16."""
    assert race(1, 1) == (F(1, 4), F(1, 2), F(1, 4))
    waits = [k * F(512, 10) for k in range(window(5))]
    assert max(waits) == F(15872, 10) and sum(waits) / 32 == F(7936, 10)
    assert race(2, 3) == (F(11, 16), F(2, 16), F(3, 16))


assert after(2)[0] == F(13, 16) and after(0)[0] == F(1, 4)  # ex-capture
assert all(after(k - 1)[0] == 1 - F(3, 2 ** (k + 1)) for k in range(1, 9))


@proves("trick-new-frame", "ex-capture-second", "ex-capture-tie", "ex-capture-row", "cse-2004-cs-54")
def capture():
    """5/8, 1/4, 1/8; after a tie 11/16; 65/128; counting for the host gives 3/8."""
    assert after(1) == (F(5, 8), F(1, 4), F(1, 8))
    key("cse-2004-cs-54", "B")
    assert race(1 + 1, 2 + 1)[0] == F(11, 16)
    assert after(1)[0] * after(2)[0] == F(65, 128) and round(65 / 128, 3) == 0.508
    assert race(2, 2)[0] == F(3, 8)  # trap-frame


def efficiency(tt, tp, slots=math.e):
    return tt / (tt + slots * 2 * tp + tp)


assert round(2 * math.e + 1, 2) == 6.44 and round(2 * math.e, 2) == 5.44 and round(2 * (math.e - 1), 2) == 3.44  # trap-books
assert round(efficiency(100, 10), 3) == 0.608  # ex-cost
n = 200
q = float(exactly_one([F(1, 6)] * 6))
assert abs(contention_slots(q, 20000) - 1 / q) < 0.05 and abs((1 - 1 / n) ** (n - 1) - 1 / math.e) < 0.001


@proves("trick-only-a", "ex-cost-long", "ex-cost-least", "ex-cost-given")
def costs():
    """0.886, 0.237 whatever the network, 65%; ten times both changes nothing."""
    assert round(efficiency(500, 10), 3) == 0.886 and round(6.44 * 0.02, 3) == 0.129
    for tp in (1, 7, 30):
        assert round(efficiency(2 * tp, tp), 3) == 0.237
    assert efficiency(65, 5, 3) == 0.65
    e = lambda bits, mbps, metres: round(efficiency(bits / mbps, metres / 200), 9)
    assert e(1000, 20, 1000) == e(1000, 10, 2000) == e(500, 10, 1000) and e(10000, 100, 1000) == e(1000, 10, 1000)


# ---- practice
assert race(2, 3)[0] == F(6875, 10000)  # q01
assert 3 * F(512, 10) == F(1536, 10) and race(3, 3)[1] == F(1, 8)  # q02
assert after(3)[2] == F(1, 32)  # q03
assert round(100 / (1 + 6.44 * 0.05), 1) == 75.6  # q04
assert round(6.44 * 2.5 / 0.25 * 100) == 6440 and round(1 / (1 + 6.44 * 2.5 / 64.4), 6) == 0.8 and 1 / (1 + 6.44 * 0.5) < 0.24  # q05
