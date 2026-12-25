"""Lesson traffic-shaping: a bucket run in tiny exact steps, against the formulas for the burst, the whole time and any interval."""
from fractions import Fraction as F

from _practice import answer, choices
from _tricks import proves
from cnlib import key, options, pick


def token(c, rho, m, data, start=None, size=None, n=100):
    """(seconds at the peak, seconds until the data is sent), in n steps for each second: each step sends what line and tokens allow."""
    level, left, t, peak, dt = F(c if start is None else start), F(data), F(0), F(0), F(1, n)
    size = F(c if size is None else size)
    full = True
    while left > 0 and (level or rho):
        have = level + rho * dt
        out = min(m * dt, have, left)
        full = full and out == m * dt
        peak += dt if full else 0
        t += dt * (out / (m * dt) if out == left and out < rho * dt else 1)
        level, left = min(size, have - out), left - out
    return peak, t


def near(a, b, tol=F(3, 100)):
    return abs(a - b) <= tol


def most(c, rho, m, t, n=100):
    """What leaves within t seconds when there is always more to send."""
    level, out = F(c), F(0)
    for _ in range(int(t * n)):
        level += F(rho, n)
        now = min(F(m, n), level)
        level, out = level - now, out + now
    return out


@proves("trick-minus", "cse-2008-cs-58", "ex-burst-small", "ex-burst-units", "ex-burst-size")
def bursts():
    """The run stays at the peak for C/(M − ρ) seconds, for a range of buckets."""
    for c, rho, m in [(16, 2, 10), (12, 2, 8), (6, 1, 4), (6, 4, 8), (8, 6, 10), (10, 5, 25), (3, 0, 4), (80, 2, 10)]:
        assert near(token(c, rho, m, F(c * m, m - rho) + 1)[0], F(c, m - rho))
        assert near(token(c, rho, m, F(c * m, m - rho), start=F(c, 2))[0], F(c, 2 * (m - rho)))
    s = F(16, 10 - 2)
    pick("cse-2008-cs-58", {k: F(t.split()[0]) == s for k, t in options("cse-2008-cs-58").items()})
    assert F(10, 25 - 5) == F(1, 2) and 25 * F(1, 2) == F(25, 2) == 10 + 5 * F(1, 2)  # ex-burst
    assert F(6, 4 - 1) == 2
    assert F(6, 8 - 4) == F(3, 2) and F(6, 8) == F(3, 4)
    assert F(1 * 8, 10 - 6) == 2
    c = F(4, 10) * (30 - 10)
    assert c == 8 and near(token(c, 10, 30, 40)[0], F(4, 10))
    assert F(80, 10 - 2) == 10 and 80 - 5 * 8 == 40  # fig-tank


@proves("trick-pays", "cse-2016-1-cs-54", "ex-output-inside", "ex-most-one", "ex-output-long", "ex-output-half")
def whole_time():
    """(D − C)/ρ or D/M against the run; and min(Mt, C + ρt) against the most a greedy sender gets out."""
    for c, rho, m, d in [(1, 10, 20, 12), (3, 2, 5, 11), (2, 4, 12, 13), (4, 1, 5, 4), (2, 1, 5, 6), (1, 2, 6, 9), (5, 2, 22, 20)]:
        inside = d <= F(c * m, m - rho)
        assert near(token(c, rho, m, d)[1], F(d, m) if inside else F(d - c, rho))
        for t in range(1, 6):
            assert near(most(c, rho, m, t), min(m * t, c + rho * t), F(m, 100))
    key("cse-2016-1-cs-54", float(F(12 - 1, 10)))
    assert F(13 - 2, 4) == F(11, 4) and F(1, 4) * 12 == 3 and F(1, 4) + F(10, 4) == F(11, 4)  # ex-output
    assert F(9 - 1, 2) == 4
    assert near(token(4, 1, 5, 4)[1], F(8, 10)) and F(4, 4) * 5 == 5
    assert min(5 * 1, 6 + 2 * 1) == 5 and min(5 * 4, 6 + 2 * 4) == 14
    assert F(6 - 2, 1) == 4 and 4 - F(2, 4) == F(7, 2)
    assert near(token(4, 2, 6, 9, start=1)[1], 4) and near(token(4, 2, 6, 9)[1], F(5, 2))


def leaky(arrivals, size, rate):
    """Packets one by one: [seconds in which each leaves], how many are lost. A packet may leave in the second in which it comes."""
    queue, gone, lost = 0, [], 0
    for second, count in enumerate(arrivals + [0] * 60, 1):
        fit = min(count, size - queue)
        lost, queue = lost + count - fit, queue + fit
        for _ in range(min(rate, queue)):
            gone.append(second)
            queue -= 1
    return gone, lost


def tokens(arrivals, size, rate):
    have, wait, gone = size, 0, []
    for second, count in enumerate(arrivals + [0] * 60, 1):
        wait += count
        while have and wait:
            gone.append(second)
            have, wait = have - 1, wait - 1
        have = min(size, have + rate)
    return gone


@proves("trick-inside", "ex-compare-even", "ex-compare-pause", "ex-compare-row")
def two_buckets():
    """Packet by packet: the leaky bucket never beats its rate and can lose data, the token bucket loses none and never sends more than C + ρt."""
    for a in ([8, 0, 0, 4, 4, 0], [0, 0, 7, 0, 0, 0], [3, 9, 1, 0, 0, 6]):
        for size in (2, 4, 6):
            for rate in (1, 2):
                l, lost = leaky(a, size, rate)
                k = tokens(a, size, rate)
                assert max(l.count(s) for s in l) <= rate and len(l) + lost == sum(a) and len(k) == sum(a)
                assert all(sum(1 for s in k if x <= s <= y) <= size + rate * (y - x) for x in range(1, 20) for y in range(x, 20))
    assert leaky([5], 4, 1) == ([1, 2, 3, 4], 1) and tokens([5], 4, 1) == [1, 1, 1, 1, 2]  # ex-compare
    assert leaky([2] * 4, 4, 2) == (tokens([2] * 4, 4, 2), 0)
    l, lost = leaky([0, 0, 7], 5, 1)
    assert (l.count(3), lost, tokens([0, 0, 7], 5, 1).count(3)) == (1, 2, 5)
    assert near(token(8, 2, 6, 40)[0], 2)


answer("nx-cn-11-03-q01", float(F(2 * 8, 40 - 8)))
answer("nx-cn-11-03-q02", int(F(2, 10) * (50 - 10) / 8))
answer("nx-cn-11-03-q03", float(F(20 - 5, 2)))
answer("nx-cn-11-03-q04", int(min(10, F(250 * 8, 1000) + 2)))
answer("nx-cn-11-03-q05", choices(A=max(leaky([9], 9, 2)[0].count(s) for s in range(1, 9)) <= 2, B=tokens([0, 5], 5, 1).count(2) == 5, C=len(tokens([0, 9], 4, 1)) < 9, D=leaky([0, 0, 5], 5, 1)[0].count(3) > 1))
answer("nx-cn-11-03-q06", int(F(14 - 10, 2)))
