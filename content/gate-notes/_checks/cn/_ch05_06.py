"""Chapter 5, lesson 6: Wi-Fi. Who hears whom, every counter and every time of the text, the tricks and the questions."""
from fractions import Fraction as F

from _lib_cable import wifi
from _tricks import proves
from cnlib import key


def arrives(row, talks, reach=1):
    """Which talks arrive when all senders are on the air at once: the receiver hears one sender only, and is silent itself."""
    at = {h: i for i, h in enumerate(row)}
    near = lambda a, b: abs(at[a] - at[b]) <= reach
    return [near(r, s) and all(x != r and not near(r, x) for x, _ in talks if x != s) for s, r in talks]


hears = lambda row, a, b, reach=1: abs(row.index(a) - row.index(b)) <= reach

assert [h for h in "BCD" if not hears("ABCD", "A", h)] == ["C", "D"]  # ex-hidden
assert [arrives("ABCD", ["AB", x])[0] for x in ("CD", "DC")] == [False, True]


@proves("trick-receivers", "ex-hidden-far", "ex-hidden-other", "ex-hidden-range")
def receivers():
    """The two questions agree with a model of the air for every two talks in a row of six, at every range."""
    row = "ABCDEF"
    for reach in (1, 2, 3):
        talks = [(s, r) for s in row for r in row if s != r and hears(row, s, r, reach)]
        for s1, r1 in talks:
            for s2, r2 in talks:
                if len({s1, r1, s2, r2}) == 4:
                    both = not hears(row, r1, s2, reach) and not hears(row, r2, s1, reach)
                    assert both == all(arrives(row, [(s1, r1), (s2, r2)], reach))
    assert arrives("PQRST", ["PQ", "ST"]) == [True, True]
    assert arrives("ABCD", ["AB", "CD"]) == [False, True] and not hears("ABCD", "C", "A")
    assert arrives("ABCD", ["BA", "CD"]) == [True, True] and arrives("ABCD", ["BA", "CD"], 2) == [False, False]


AIR = {"sifs": 1, "slot": 2, "difs": 5, "ack": 3}
radio = lambda name, tt, *count: {"name": name, "ready": 0, "count": list(count), "tt": tt}


@proves("trick-subtract", "ex-wifi-freeze", "ex-wifi-same", "ex-wifi-rate")
def counters():
    """B starts DIFS + 3 slots after A's ACK; equal numbers collide; 35.1 Mbps."""
    a, b = sorted(wifi([radio("A", 10, 2), radio("B", 10, 5)], AIR), key=lambda e: e[1])
    assert b[1] - (a[1] + 10 + AIR["sifs"] + AIR["ack"]) == AIR["difs"] + 3 * AIR["slot"]
    log = wifi([radio("A", 8, 3, 2), radio("B", 8, 3, 6)], AIR)
    assert [e[2] for e in log].count("collision") == 2 and [e[0] for e in log if e[2] == "frame"] == ["A", "B"]
    log = [e for e in wifi([radio("A", 6, 2), radio("B", 6, 5), radio("C", 6, 3)], AIR) if e[2] == "frame"]
    assert [e[0] for e in log] == ["A", "C", "B"] and (5 - 2, 3 - 2) == (3, 1)
    per = 34 + F(15, 2) * 9 + F(12000, 60) + 16 + 24
    assert per == F(3415, 10) and round(float(12000 / per), 1) == 35.1


assert 34 + 3 * 9 + 200 + 16 + 24 == 301  # ex-wifi


def left(sequence, done, sifs):
    """Time from the end of frame number `done` to the end of the last one, with a SIFS before each."""
    return sum(sifs + t for t in sequence[done + 1:])


SEQ = [24, 24, 200, 24]
assert left(SEQ, 0, 16) == 296 and left(SEQ, 0, 16) - 16 - 24 == left(SEQ, 1, 16)  # ex-reserve


@proves("trick-remaining", "ex-reserve-short", "ex-reserve-collide", "ex-reserve-worth")
def reserve():
    """256 after the CTS; 6.6 units before each frame; 800 against 2000, and 1 in 25."""
    assert left(SEQ, 1, 16) == 256
    before = 2 * (F(2) + F(3, 10) + 1)  # RTS and CTS of 2 units, each with its way of 0.3 and a SIFS of 1
    assert before == F(66, 10) and before > 4 and 2 < 20
    assert 10 * 80 == 800 < 2000 and F(80, 2000) == F(1, 25)


@proves("cse-2016-2-cs-54")
def statements():
    """Channels 1, 6 and 11 are 25 MHz apart and 22 MHz wide; only II is false."""
    centre = lambda c: 2407 + 5 * c
    assert all(centre(b) - centre(a) >= 22 for a, b in ((1, 6), (6, 11)))
    key("cse-2016-2-cs-54", "B")


# ---- practice
assert [all(arrives("PQRST", t)) for t in (["PQ", "RS"], ["QP", "RS"], ["PQ", "ST"], ["QR", "ST"])] == [False, True, True, False]  # q01
assert sorted((7, 4, 9)) == [4, 7, 9] and 9 - 4 == 5  # q02
assert 50 + 6 * 20 + 600 + 10 + 40 == 820  # q03
assert left([30, 25, 500, 25], 1, 10) == 545 and left([30, 25, 500, 25], 0, 10) == 580  # q04
assert not hears(["A", "AP", "C"], "A", "C") and hears(["A", "AP", "C"], "AP", "C")  # q05
