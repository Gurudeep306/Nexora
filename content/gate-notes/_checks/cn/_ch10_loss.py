"""Lesson tcp-loss-and-timer: windows with one loss played event by event, statements broken by cases, timeouts with exact fractions, and holes found by looking at every byte."""
import heapq
from fractions import Fraction as F

from _ch10_segment import acks, receiver
from _practice import answer, choices
from _tricks import proves
from cnlib import options, pick


def window(n, lost=None, lost_ack=None, mss=1000):
    """n segments leave at once. (duplicates seen, 'fast' | 'timer' | None, ACKs in the order they reach the sender)"""
    take = receiver(1)
    seen = [take(1 + k * mss, mss) for k in range(n) if k + 1 != lost]
    if lost_ack:
        seen.pop(lost_ack - 1)
    top, dups, how = 1, 0, None
    for a in seen:
        if a > top:
            top = a
        else:
            dups += 1
            how = how or ("fast" if dups == 3 else None)
    if how is None and top < 1 + n * mss:
        how = "timer"
    return dups, how, seen


@proves("trick-behind", "ex-repair-ack", "ex-repair-last", "ex-repair-two")
def segments_behind_the_hole():
    """For every window and every lost segment: the duplicates are the segments behind it, and three of them decide."""
    for n in range(1, 13):
        for k in range(1, n + 1):
            dups, how, _ = window(n, lost=k)
            assert dups == n - k and how == ("fast" if n - k >= 3 else "timer")
    dups, how, seen = window(10, lost=4, mss=500)  # ex-repair
    assert (dups, how, seen[-1]) == (6, "fast", 1501) and acks(1, 500, [1, 2, 3, 5, 6, 7, 8, 9, 10, 4])[-1] == 5001
    assert window(6, lost_ack=2)[1] is None and 3001 in window(6, lost_ack=2)[2]
    assert window(6, lost_ack=6)[1] == "timer"
    assert window(6, lost=6)[:2] == (0, "timer")
    first = next(n for n in range(1, 20) if window(n, lost=1)[1] == "fast")
    fourth = next(n for n in range(4, 20) if window(n, lost=4)[1] == "fast")
    assert (first, fourth) == (4, 7) and window(6, lost=4)[1] == "timer"


def step(srtt, var, r):
    var = F(3, 4) * var + F(1, 4) * abs(srtt - r)
    srtt = F(7, 8) * srtt + F(1, 8) * r
    return srtt, var, srtt + 4 * var


def first(r):
    return F(r), F(r, 2), F(r) + 4 * F(r, 2)


@proves("trick-always", "cse-2015-1-cs-19", "it-2007-cs-13", "ex-claim-one", "ex-claim-flight", "ex-claim-gbn")
def one_case_breaks_always():
    """A case against each false statement; for the true ones, no case in a search over many."""
    one = all(receiver(m)(m, size) == m + 1 for m in (1, 500) for size in (1, 1000))
    free = {room - used for room in (4,) for used in range(5)}
    window_fixed = len(free) == 1
    values = [first(100)]
    for r in (120, 90, 400, 60, 100):
        values.append(step(values[-1][0], values[-1][1], r))
    timeout_ok = all(v[2] >= v[0] for v in values)
    flight_ok = all(min(cwnd, rwnd) <= rwnd for cwnd in range(1, 20) for rwnd in range(20))
    false = {name for name, ok in (("I", one), ("II", timeout_ok), ("III", window_fixed), ("IV", flight_ok)) if not ok}
    pick("cse-2015-1-cs-19", {k: set(t.replace(" only", "").replace(" and", "").split()) == false for k, t in options("cse-2015-1-cs-19").items()})
    fixed = len({v[2] for v in values}) == 1
    pick("it-2007-cs-13", {"A": False, "B": not fixed, "C": False, "D": False})
    assert min(v[2] for v in values[1:3]) < values[0][2]  # Q: it can shrink
    assert 0 in free  # R
    assert [size for size in range(1, 50) if receiver(7)(7, size) == 8] == [1]
    expected = 1
    for k in (1, 3, 4, 5):
        if k == expected:
            expected += 1
    go_back_n = list(range(expected, 6))
    here = {1, 3, 4, 5}
    tcp = [k for k in range(1, 6) if k not in here]
    assert (len(go_back_n), len(tcp)) == (4, 1)


@proves("trick-move", "ex-timer-two", "ex-timer-old", "ex-karn-lost")
def a_part_of_the_way():
    """Moving an eighth of the way is the same as 7/8 and 1/8, for every pair; and the examples with fractions."""
    assert all(F(7, 8) * s + F(1, 8) * r == s + F(r - s, 8) for s in range(1, 300, 7) for r in range(1, 300, 11))
    assert all(F(3, 4) * v + F(1, 4) * d == v + F(d - v, 4) for v in range(0, 99, 5) for d in range(0, 99, 7))
    a = first(100)
    assert a[2] == 300 and step(a[0], a[1], 120) == (F(205, 2), F(85, 2), F(545, 2))  # ex-timer
    b = first(200)
    assert step(b[0], b[1], 240) == (205, 85, 545)
    e = F(40)
    for r in (30, 50):
        e = F(9, 10) * e + F(1, 10) * r
    assert e == F(401, 10) and 2 * e == F(802, 10)
    assert 270 - 150 == 120
    weights = [F(1, 8) * F(7, 8) ** k for k in range(200)]  # proof-fading
    assert abs(sum(weights) - 1) < F(1, 10 ** 6) and round(0.875 ** 5, 2) == 0.51


def holes(ack, blocks):
    """Every byte below the highest block that is not here, as ranges."""
    here = {x for a, b in blocks for x in range(a, b)}
    missing = [x for x in range(ack, max(b for _, b in blocks)) if x not in here]
    out = []
    for x in missing:
        if out and out[-1][1] == x:
            out[-1][1] = x + 1
        else:
            out.append([x, x + 1])
    return [tuple(h) for h in out]


def rounds(lost, sack):
    """Round trips until everything lost is repaired."""
    left, n = sorted(lost), 0
    while left:
        left = [] if sack else left[1:]
        n += 1
    return n


@proves("trick-gaps", "ex-sack-one", "ex-sack-room", "ex-holes-four")
def gaps_between_blocks():
    """Sorted borders in pairs give the same holes as looking at every byte."""
    for ack, blocks in ((2001, [(3001, 5001), (6001, 7001)]), (0, [(50, 60), (10, 20), (30, 45)]), (3000, [(7000, 8000), (4000, 6000)])):
        row = [ack] + [x for b in sorted(blocks) for x in b]
        assert holes(ack, blocks) == list(zip(row[0::2], row[1::2]))
    assert holes(2001, [(3001, 5001), (6001, 7001)]) == [(2001, 3001), (5001, 6001)]  # ex-sack
    assert acks(5001, 500, [1, 3, 4]) == [5501, 5501, 5501] and (5001 + 2 * 500, 5001 + 4 * 500) == (6001, 7001)
    assert [max(n for n in range(9) if 2 + 8 * n <= room) for room in (40, 40 - 12)] == [4, 3] and 2 + 8 * 4 == 34
    assert (rounds([2, 4, 7, 9], False) - rounds([2, 4, 7, 9], True)) * 100 == 300


def repeats(rto, count):
    """Times at which the repeats leave, from a queue of timer events."""
    out, q = [], [(rto, rto)]
    while len(out) < count:
        t, wait = heapq.heappop(q)
        out.append(t)
        heapq.heappush(q, (t + 2 * wait, 2 * wait))
    return out


answer("nx-cn-10-05-q01", window(12, lost=5)[0])
answer("nx-cn-10-05-q02", choices(A=False, B=window(3, lost=1)[1] == "fast", C=window(3, lost=1)[1] == "timer", D=False)[0])
answer("nx-cn-10-05-q03", choices(A=True, B=receiver(1)(1, 200) == 1 + 1000, C=True, D=False))
answer("nx-cn-10-05-q04", step(F(80), F(10), 96)[2])
answer("nx-cn-10-05-q05", repeats(400, 3)[-1])
answer("nx-cn-10-05-q06", sum(b - a for a, b in holes(3000, [(7000, 8000), (4000, 6000)])))
