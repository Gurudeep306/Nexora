"""Lesson fast-recovery: a sender that reacts to timeouts and duplicates round by round, the saw summed up, and two flows followed exactly."""
import math
from fractions import Fraction as F

from _practice import answer, choices
from _tricks import proves
from cnlib import key


def run(n, threshold, losses=None, start=1, reno=True, again=1):
    """n windows. losses: {round: 'timeout' | 'dup3'}; `again` is the window with which slow start begins anew."""
    losses, w, out = losses or {}, start, []
    for r in range(1, n + 1):
        out.append(w)
        if r in losses:
            threshold = max(2, w // 2)
            w = threshold if reno and losses[r] == "dup3" else again
        else:
            w = min(2 * w, threshold) if w < threshold else w + 1
    return out


def after(w, n, kind="timeout", reno=True):
    return run(n + 1, w, {1: kind}, start=w, reno=reno)[1:]


@proves("trick-half-one", "cse-2024-2-cs-44", "cse-2014-1-cs-27", "cse-2012-cs-45", "ex-timeout-20", "ex-timeout-twice", "ex-timeout-ms")
def timeouts():
    """The round trips back to W, walked through, are ⌈log2(W/2)⌉ + W/2 for every even W."""
    for w in range(4, 400, 2):
        assert after(w, 400).index(w) == math.ceil(math.log2(w / 2)) + w // 2
    assert after(1000, 600).index(500) == 9 and after(1000, 600).index(1000) == 509
    key("cse-2024-2-cs-44", after(12, 3)[2])
    assert after(6, 3) == [1, 2, 3]
    trips = after(32 // 2, 20).index(16)
    key("cse-2014-1-cs-27", trips * 100)
    assert run(20, 16, {1: "dup3"}, start=16)[1:].index(16) == 8
    w = run(11, 8, {5: "timeout"}, start=2, again=2)
    assert w == [2, 4, 8, 9, 10, 2, 4, 5, 6, 7, 8]
    assert after(24, 5) == [1, 2, 4, 8, 12] and after(24, 30).index(24) == 16  # ex-timeout
    assert after(18, 6) == [1, 2, 4, 8, 9, 10]
    assert after(20, 8) == [1, 2, 4, 8, 10, 11, 12, 13]
    assert run(11, 16, {5: "timeout", 9: "timeout"}) == [1, 2, 4, 8, 16, 1, 2, 4, 8, 1, 2]
    assert after(32, 20).index(20) * 20 == 160


@proves("trick-bottom", "ex-dup-24", "ex-two-timeout", "ex-two-back")
def versions():
    """The bottom after a drop is 1 for a timeout and for Tahoe, W/2 only for Reno with duplicates; the lag is the slow start."""
    for w in range(8, 200, 2):
        assert after(w, 1, "timeout")[0] == after(w, 1, "dup3", reno=False)[0] == 1 and after(w, 1, "dup3")[0] == w // 2
        lag = after(w, 300, "dup3", reno=False).index(w) - after(w, 300, "dup3").index(w)
        assert lag == math.ceil(math.log2(w // 2))
    tahoe, reno = after(20, 5, "dup3", reno=False), after(20, 5, "dup3")
    assert tahoe == [1, 2, 4, 8, 10] and reno == [10, 11, 12, 13, 14] and (sum(tahoe), sum(reno)) == (25, 60)  # ex-two
    assert after(16, 2, "dup3") == [8, 9] and after(16, 2) == [1, 2]
    assert after(24, 5, "dup3") == [12, 13, 14, 15, 16]
    assert run(12, 8, {6: "timeout"})[6:] == run(12, 8, {6: "timeout"}, reno=False)[6:] == [1, 2, 4, 5, 6, 7]
    r, t = run(16, 8, {8: "dup3"}), run(16, 8, {8: "dup3"}, reno=False)
    assert r[7] == 12 and r.index(8, 8) + 1 == 11 and t.index(8, 8) + 1 == 14


def tooth(w):
    """Average window, rounds and segments of one tooth, from the trapezium under the line."""
    rounds = F(w, 2)
    area = sum((F(w, 2) + i + F(w, 2) + i + 1) / 2 for i in range(w // 2))
    return area / rounds, rounds, area


@proves("trick-three-quarters", "ex-tooth-12", "ex-tooth-40", "ex-tooth-loss")
def saw():
    """The area under one tooth, slice by slice, is 3W²/8; with one loss in it the speed is √(3/2p) per RTT."""
    for w in range(4, 200, 2):
        avg, rounds, seg = tooth(w)
        assert (avg, rounds, seg) == (F(3 * w, 4), F(w, 2), F(3 * w * w, 8))
        assert math.isclose(math.sqrt(1.5 * float(seg)), float(avg))
    assert round(math.sqrt(1.5), 2) == 1.22
    assert tooth(20) == (15, 10, 150) and 15 * 1000 * 8 / 0.1 == 1.2e6  # ex-tooth
    assert abs(1.22 * 8000 / (0.1 * math.sqrt(1 / 150)) / 1e6 - 1.2) < 0.01
    assert tooth(8) == (6, 4, 24) and tooth(12) == (9, 6, 54)
    assert tooth(40)[0] == 30 and tooth(40)[2] == 600 and 30 * 1250 * 8 / F(5, 100) == 6e6
    speed = 1.22 * 1500 * 8 / (0.1 * math.sqrt(1e-4))
    assert math.isclose(speed, 14.64e6) and round(speed / 1e9 * 100, 1) == 1.5


def share(total, a, b, losses):
    """Both add the same until the line is full, then both halve."""
    a, b, seen = F(a), F(b), []
    for _ in range(losses):
        add = (total - a - b) / 2
        a, b = a + add, b + add
        seen.append((a, b))
        a, b = a / 2, b / 2
        seen.append((a, b))
    return seen


@proves("trick-gap", "ex-fair-same", "ex-fair-late", "ex-fair-many")
def gaps():
    """The gap after k losses, from the full simulation, is the first gap over 2^k; a flow with half the RTT ends with more."""
    for a in range(0, 50, 7):
        for b in range(a, 100 - a, 9):
            for k in range(1, 9):
                x, y = share(100, a, b, k)[-1]
                assert y - x == F(b - a, 2 ** k)
    s = share(64, 8, 40, 3)
    assert s[0] == (16, 48) and s[1] == (8, 24) and s[-1][1] - s[-1][0] == 4  # ex-fair
    assert F(74 - 10, 2 ** 4) == 4
    assert share(60, 10, 10, 1) == [(30, 30), (15, 15)]
    s = share(80, 0, 64, 3)
    assert s[1] == (4, 36) and s[-1][1] - s[-1][0] == 8
    assert (F(50, 10), F(50, 10) * 9) == (5, 45)
    a = b = F(1)
    for _ in range(4000):
        a, b = (a / 2, b / 2) if a + b >= 100 else (a + 2, b + 1)
    assert a > b


answer("nx-cn-11-02-q01", after(40, 40).index(25))
answer("nx-cn-11-02-q02", run(13, 16, {7: "timeout"})[-1])
answer("nx-cn-11-02-q03", choices(A=after(20, 1, "dup3")[0] == 10, B=after(20, 1)[0] == 10, C=after(20, 1, "dup3", reno=False)[0] == 1, D=True))
answer("nx-cn-11-02-q04", after(32, 40, "dup3", reno=False).index(32) - after(32, 40, "dup3").index(32))
answer("nx-cn-11-02-q05", float(tooth(20)[0] * 8000 / F(8, 100) / 10 ** 6))
answer("nx-cn-11-02-q06", choices(A=False, B=False, C=math.isclose(1 / math.sqrt(0.25), 2), D=False)[0])
answer("nx-cn-11-02-q07", next(k for k in range(1, 20) if F(80, 2 ** k) < 6))
