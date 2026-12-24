"""Chapter 4, lesson 7: polling and the token ring. Every number of the text, the tricks, the examples and the questions."""
from fractions import Fraction as F

from _lib_mac import token_cycle, token_use
from _tricks import proves
from cnlib import key


def round_of_polls(ask, frames):
    """(time, time with data) of one round; frames holds the frame time of each station, 0 for a silent one."""
    t = data = 0
    for f in frames:
        t, data = t + ask + f, data + f
    return t, data


def share(ask, frames):
    t, data = round_of_polls(ask, frames)
    return F(data, t)


@proves("trick-turn", "ex-poll-long", "ex-poll-silent", "ex-poll-bound", "it-2007-cs-64")
def polling():
    """8 and 8.89 Mbps, 0.571, 100 µs; 100/11 Mbps, for any number of stations."""
    for n in (3, 10, 20):
        assert share(250, [1000] * n) * 10 == 8 == F(10000, 1250)
        assert share(80, [800] * n) * 10 == F(100, 11)
    key("it-2007-cs-64", "B")
    assert F(8, 20) == F(4, 10)
    assert round(float(share(250, [2000] * 3) * 10), 2) == 8.89
    assert round(float(share(250, [1000, 0, 0])), 3) == 0.571
    assert max(a for a in range(1, 500) if share(a, [900]) >= F(9, 10)) == 100


def ring(metres, mbps, stations, bits, v=200):
    """Latency in µs, by sending one bit round: along each piece of cable, then through the station."""
    t = F(0)
    for _ in range(stations):
        t += F(metres, stations) / v + F(bits, mbps)
    return t


assert ring(1000, 4, 20, 1) == 10 and ring(1000, 4, 20, 1) * 4 == 40  # ex-latency


@proves("trick-bit-length", "ex-bits-fast", "ex-bits-token", "ex-bits-stations", "cse-2007-cs-66")
def bits():
    """50, 12.5 and 20 m; 100 bits; 22 of 24 bits, 100 m short; 50 stations."""
    length = lambda mbps, v=200: F(v, mbps)
    assert (length(4), length(16), length(10)) == (50, F(25, 2), 20)
    key("cse-2007-cs-66", "C")
    assert ring(1000, 16, 20, 1) * 16 == 100 and 1000 / length(16) == 80
    assert ring(1000, 4, 2, 1) * 4 == 22 and ring(1100, 4, 2, 1) * 4 == 24 and ring(1000, 4, 2, 2) * 4 == 24
    assert next(n for n in range(1, 200) if ring(2000, 10, n, 2) == 2 * F(2000, 200)) == 50


RULES = ("early", "single", "delayed")
assert [round(float(token_use(10, 4, 6, r)), 3) for r in RULES] == [0.870, 0.606, 0.377]  # ex-token


@proves("trick-hold", "ex-token-early", "ex-token-one", "ex-token-alone", "it-2007-cs-74", "it-2007-cs-75", "it-2004-it-82")
def token():
    """0.8, 0.444, 7.14 Mbps; 0.857 or 0.545, 0.961, 5 Mbps."""
    for n, tt, tp in ((10, 4, 6), (8, 2, 4), (15, 5, 3), (3, 7, 7)):
        for rule, hold in zip(RULES, (tt, max(tt, tp), tt + tp)):
            assert token_cycle(n, tt, tp, rule) == n * (hold + F(tp, n))
            assert token_use(n, tt, tp, rule) == F(tt) / (hold + F(tp, n))
        assert (token_use(n, tt, tp, "early") == token_use(n, tt, tp, "single")) == (tt >= tp)
    assert token_use(8, 2, 4, "early") == F(8, 10) and round(float(token_use(8, 2, 4, "single")), 3) == 0.444
    assert round(float(token_use(10, 3, 5, "early")), 3) == 0.857 and round(float(token_use(10, 3, 5, "single")), 3) == 0.545
    key("it-2007-cs-74", "C")
    assert int(token_use(15, 5, 3, "early") * 1000) == 961
    key("it-2007-cs-75", "D")
    alone = lambda frame_bits, mbps, latency: F(frame_bits) / (F(frame_bits, mbps) + latency + latency)
    assert round(float(alone(5000, 10, 100)), 2) == 7.14 and alone(8000, 10, 400) == 5
    key("it-2004-it-82", "C")


def slowest(holds, latency):
    """The token leaves the monitor and every station keeps it as long as it may."""
    t = F(0)
    for h in holds:
        t += h + F(latency, len(holds))
    return t


assert slowest([5] * 20, F(3000, 200)) == 115  # ex-lost


@proves("trick-slowest", "ex-lost-monitor", "ex-lost-hold", "ex-lost-frame", "cse-2014-1-cs-26")
def lost():
    """22 and 26 ms; 10 µs; 12013 µs; 30, or 28 when the monitor holds nothing."""
    assert slowest([4] * 5, 2) == 22 and slowest([4] * 6, 2) == 26
    assert max(h for h in range(1, 100) if slowest([h] * 8, 20) <= 100) == 10
    assert slowest([F(4000, 4)] * 12, ring(2000, 4, 12, 1)) == 12013
    assert slowest([2] * 10, 10) == 30 and slowest([2] * 9 + [0], 10) == 28
    key("cse-2014-1-cs-26", 28)
    key("cse-2014-1-cs-26", 30)


# ---- practice
assert round(float(share(100, [800, 800, 0, 0, 0]) * 10), 2) == 7.62  # q01
assert ring(1600, 16, 32, 2) == 12  # q02
assert round(float(token_use(20, 5, 2, "delayed")), 3) == 0.704  # q03
base = token_use(10, 4, 6, "early")
assert [token_use(*x, "early") > base for x in ((10, 8, 6), (10, 4, 9), (10, 2, 6), (20, 4, 6))] == [True, False, False, True]  # q04
assert slowest([6] * 15, 20) == 110  # q05
