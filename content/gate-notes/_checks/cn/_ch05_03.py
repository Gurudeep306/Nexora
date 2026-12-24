"""Chapter 5, lesson 3: carrier sense. Every number of the text, the tricks, the examples and the questions."""
from fractions import Fraction as F
from itertools import product

from _lib_cable import walk
from _tricks import proves
from cnlib import key

RULE = {"listen": "one", "detect": False, "jam": 0, "gap": 0, "slot": 1}
host = lambda name, x, ready, tt, *dice: {"name": name, "x": x, "ready": ready, "tt": tt, "dice": list(dice)}


def overlap(talks, xs):
    """Do two frames ever overlap at some host other than their senders?"""
    for i, (n, a, b) in enumerate(talks):
        for m, c, d in talks[i + 1:]:
            for x in xs.values():
                p, q = abs(x - xs[n]), abs(x - xs[m])
                if max(a + p, c + q) < min(b + p, d + q):
                    return True
    return False


def run(hosts, **rule):
    talks = walk(hosts, {**RULE, **rule})
    return talks, overlap(talks, {h["name"]: h["x"] for h in hosts})


# The vulnerable time: B at distance d starts by mistake exactly while the first bit is on its way, for any frame length.
for d in (1, 5, 10):
    for tt in (12, 40):
        assert [t for t in range(30) if run([host("A", 0, 0, tt), host("B", d, t, tt)])[1]] == list(range(d))
assert F(600, 200) == 3 and F(1800, 200) == 9 and F(5000, 100) == 50  # ex-front, q01


@proves("trick-look-at-a")
def look_at_a():
    """a = 27 for the satellite; two near hosts have their own, smaller a."""
    assert F(270, 10) == 27
    near, far = F(200, 200), F(1000, 200)
    assert near < far


@proves("ex-front-near", "ex-front-after", "ex-front-share")
def front():
    """1 µs for the neighbour, 5 µs for the end; 4.2 is after 3; 5% and 500%."""
    assert run([host("A", 0, 0, 100), host("B", 10, 6, 100)])[1]  # tenths of a µs: 200 m is 10
    assert not run([host("A", 0, 0, 100), host("B", 30, 42, 100)])[1]
    assert F(1000, 200) == 5 and F(1000, 10) == 100 and F(5, 100) == F(5, 100) and F(5, 1) == 5


# q02: a = d R / (v L)
a = lambda d, r, bits: F(d, 200) * F(r, bits)
assert min(a(2000, 10, 1000), a(1000, 20, 1000), a(1000, 10, 500)) > a(1000, 10, 1000)


def slot(n, p):
    """(empty, good, collision) in one slot, over all patterns."""
    out = [F(0)] * 3
    for s in product((0, 1), repeat=n):
        x = F(1)
        for v in s:
            x *= p if v else 1 - p
        out[min(2, sum(s))] += x
    return out


assert slot(3, F(1, 4))[1] == F(27, 64) and round(27 / 64, 3) == 0.422 and slot(3, F(1))[1] == 0  # ex-persist
assert slot(4, F(1, 5)) == [F(4096, 10**4), F(4096, 10**4), F(1808, 10**4)]  # q03


@proves("trick-waiting")
def keep_np_below_one():
    """The best p for n waiting hosts is 1/n, and a small p with few hosts leaves the slot empty."""
    for n in range(2, 15):
        assert max((F(i, 100 * n) for i in range(1, 100 * n)), key=lambda p: slot(min(n, 6), p)[1] if n <= 6 else n * p * (1 - p) ** (n - 1)) == F(1, n)
    assert slot(1, F(1, 10))[0] == F(9, 10)


@proves("ex-persist-one", "ex-persist-non", "ex-persist-p")
def persistence():
    """Both start at 10 and collide; random times keep them apart; 2/3."""
    talks, bad = run([host("B", 0, 2, 6), host("A", 2, 0, 8), host("C", 4, 6, 6)])
    assert talks == [["A", 0, 8], ["B", 10, 16], ["C", 10, 16]] and bad
    talks, bad = run([host("B", 0, 3, 6, 3), host("A", 2, 0, 8), host("C", 4, 5, 6, 4, 4)], listen="non", slot=4)
    assert talks[:2] == [["A", 0, 8], ["B", 15, 21]] and talks[2][1] > 21 and not bad
    empty, good, clash = slot(2, F(1, 2))
    assert (empty, good, clash) == (F(1, 4), F(1, 2), F(1, 4)) and good / (good + clash) == F(2, 3)


def collides(d, v, begin, listen, tt):
    """P starts at 0; Q listens from begin for listen units and starts unless P's signal is there at some moment."""
    first, last = F(d, v), F(d, v) + tt
    heard = first <= begin + listen and last > begin
    return not heard and begin + listen < last  # both frames are then on the way at once


@proves("trick-last-moment", "cse-2018-cs-55")
def two_moments():
    """50 m; the frame length changes nothing; a frame that has passed is not heard."""
    assert max(d for d in range(1, 200) if not collides(d, 10, 0, 5, 20)) == 50
    key("cse-2018-cs-55", 50)
    for s in range(6):
        assert max(d for d in range(1, 200) if not collides(d, 10, s, 5, 20)) == 10 * (s + 5)
    assert collides(80, 10, 0, 5, 20) and collides(80, 10, 0, 5, 2000)
    assert not collides(10, 10, 9, 5, 2)  # the last bit passed Q at 3, long before it listens


@proves("ex-sense-far", "ex-sense-late", "ex-sense-never")
def sensing():
    """60 m is too far; 70 m is fine when Q begins at 3; whatever the listening time, a start of Q in the 8 units collides."""
    assert collides(60, 10, 0, 5, 20) and not collides(70, 10, 3, 5, 20) and not collides(80, 10, 3, 5, 20) and collides(81, 10, 3, 5, 20)
    for w in range(1, 200):
        assert collides(80, 10, 4 - w, w, 20)


assert max(d for d in range(1, 900) if not collides(d, 25, 2, 4, 50)) == 150  # ex-sense
assert max(d for d in range(1, 900) if not collides(d, 15, 4, 8, 50)) == 180  # q04
assert [collides(90, 10, *x) for x in ((0, 5, 20), (0, 5, 10), (0, 10, 20), (0, 5, 40), (3, 5, 20))] == [True, True, False, True, True]  # q05
