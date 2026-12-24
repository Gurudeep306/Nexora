"""Lesson congestion-control: the window ACK by ACK with exact fractions, round by round, and segments counted one by one."""
import math
from fractions import Fraction as F

from _practice import answer, choices
from _tricks import proves
from cnlib import key, options, pick


def acks(w, n, slow=True):
    """n ACKs of one round, exam convention: a slice is 1/w with the window at the start of the round."""
    step = F(1) if slow else F(1, w)
    for _ in range(n):
        w = w + step
    return w


def windows(n, threshold=10 ** 9, cap=10 ** 9, start=1):
    """The first n windows, each worked out from its ACKs: one by one, and no further than the threshold in slow start."""
    out = [min(start, cap)]
    while len(out) < n:
        w = out[-1]
        if w < threshold:
            new = w
            for _ in range(w):
                new = min(new + 1, threshold)
        else:
            new = acks(w, w, slow=False)
        out.append(int(min(new, cap)))
    return out


def round_of(k, threshold=10 ** 9):
    """Deals the segments out into rounds until segment k has left."""
    sent, r = 0, 0
    while sent < k:
        r += 1
        sent += windows(r, threshold)[-1]
    return r


@proves("trick-protects", "it-2008-it-68", "ex-narrow-app", "ex-narrow-net", "ex-narrow-names")
def two_brakes():
    """Each mechanism is held against the thing it changes: the receiver's buffer, or cwnd."""
    protects = {"zero window probe": "receiver", "Clark": "receiver", "advertised window": "receiver", "slow start": "network", "halving": "network", "fast retransmit": "network"}
    tcp, udp = {"receiver", "network"}, set()
    true = {n for n, ok in (("S1", tcp == {"receiver", "network"}), ("S2", "network" in udp), ("S3", protects["fast retransmit"] == "network"), ("S4", protects["slow start"] == "both")) if ok}
    pick("it-2008-it-68", {k: set(t.replace(",", "").replace(" and", "").replace(" only", "").split()) == true for k, t in options("it-2008-it-68").items()})
    assert min(20, 6) == 6 and min(10, 3) == 3 and min(4, 12) == min(4, 24) == 4
    assert [protects[m] for m in ("zero window probe", "slow start", "Clark", "halving")] == ["receiver", "network", "receiver", "network"]


@proves("trick-per", "cse-2018-cs-14", "cse-2008-cs-56", "it-2004-it-88", "ex-grow-two", "ex-grow-avoid", "ex-grow-delayed")
def per_ack_and_per_round():
    """A round of w ACKs doubles w in slow start and adds one in congestion avoidance, for every w."""
    assert all(acks(w, w) == 2 * w and acks(w, w, slow=False) == w + 1 for w in range(1, 200))
    w = 7
    truth = {"(i)": acks(w, 1) == w + 2, "(ii)": acks(w, 1) == 2 * w, "(iii)": acks(w, w) == w + 1, "(iv)": acks(w, w) == 2 * w}
    pick("cse-2018-cs-14", {k: {s for s in truth if s + " " in t.replace("Only", "") + " "} == {s for s, ok in truth.items() if ok} for k, t in options("cse-2018-cs-14").items()})
    first = windows(8)
    assert len({b - a for a, b in zip(first, first[1:])}) > 1 and {F(b, a) for a, b in zip(first, first[1:])} == {2}
    pick("cse-2008-cs-56", {k: "exponentially" in t for k, t in options("cse-2008-cs-56").items()})
    got = min(12000, acks(4000 // 2000, 2) * 2000)
    pick("it-2004-it-88", {k: int(t.split()[0]) == got for k, t in options("it-2004-it-88").items()})
    assert acks(3, 3) == 6 and acks(3, 3, slow=False) == 4  # ex-grow
    assert windows(3, start=2) == [2, 4, 8]
    assert acks(5, 2, slow=False) == F(54, 10) and acks(5, 5, slow=False) == 6
    assert acks(4, 4 // 2) == 6 and acks(6, 6 // 2) == 9


@proves("trick-turning", "cse-2020-cs-55", "cse-2026-2-cs-48", "ex-climb-exact", "ex-climb-cap", "ex-climb-kb", "ex-climb-time")
def turning_points():
    """Doublings plus differences give the same count of round trips as walking through the windows."""
    for th in range(2, 65):
        for target in range(th, th + 20):
            assert windows(60, th).index(target) == math.ceil(math.log2(th)) + target - th
    key("cse-2020-cs-55", min(50, 2 * windows(60 // 6 + 1, 32 // 2)[-1]))
    key("cse-2026-2-cs-48", windows(9, 16 // 2).index(16 // 2) + 1)
    w = windows(60 // 10 + 1, 10)
    assert [2 * x for x in w] == [2, 4, 8, 16, 20, 22, 24] and math.ceil(math.log2(10)) == 4  # ex-climb
    assert math.ceil(math.log2(8)) == 3 and math.ceil(math.log2(12)) == 4
    assert windows(12, 16).index(22) == 10
    assert windows(7, 12) == [1, 2, 4, 8, 12, 13, 14]
    capped = windows(8, 16, cap=10)
    assert (capped[4], capped[7]) == (10, 10) and max(capped) < 16
    assert [4 * x for x in windows(6, 8)[3:]] == [32, 36, 40]
    assert windows(40, 16).index(30) * 50 == 900 and F(4, 18) < F(1, 4)


@proves("trick-power", "cse-2026-1-cs-34", "ex-ladder-100", "ex-ladder-file", "ex-ladder-5000")
def powers_of_two():
    """The round found by dealing segments out, against the power of two below k; and the general start w."""
    for k in range(1, 1100):
        assert round_of(k) - 1 == int(math.log2(k))
    for w in (1, 2, 3, 10):
        first = 1
        for r, size in enumerate(windows(8, start=w), 1):
            assert first == w * (2 ** (r - 1) - 1) + 1
            first += size
    assert sum(windows(6)) == 2 ** 6 - 1
    t = round_of(2000, 10000) - 1
    pick("cse-2026-1-cs-34", {k: f"${t} " in o for k, o in options("cse-2026-1-cs-34").items()})
    assert (round_of(20), (round_of(20) - 1) * 40) == (5, 160)  # ex-ladder
    assert int(math.log2(700)) == 9
    assert round_of(100) == 7
    assert round_of(30) * 100 == 500
    assert (round_of(5000, 6000) - 1) * 2 == 24 and windows(13, 6000)[-1] == 4096


answer("nx-cn-10-01-q01", choices(A=min(24, 10) == 10, B=10 < 24, C=min(48, 10) > 10, D=False))
answer("nx-cn-10-01-q02", acks(5, 6))
answer("nx-cn-10-01-q03", choices(A=acks(9, 1) == 10, B=acks(9, 9) == 10, C=acks(9, 9, slow=False) == 10, D=acks(9, 9, slow=False) == 18))
answer("nx-cn-10-01-q04", windows(11, 24)[-1])
answer("nx-cn-10-01-q05", windows(30, 8).index(14) * 30)
answer("nx-cn-10-01-q06", round_of(300))
answer("nx-cn-10-01-q07", round_of(100, 16))
