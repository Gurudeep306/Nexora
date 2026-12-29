"""Chapter 19: every trick where it works and where it is said to fail, and every folded example."""
import itertools

from _figs19 import FIGS, RING, RING_KEYS
from _lib_beyond import failover, moved, owner_on_ring, quorum_survives, reads_see_writes, writes_meet
from _tricks import finish, proves
from ch19_lessons import ASHA, BOOKINGS, LIST, asked, lose


# ────────────────────────────────────────────────────────────────── 1  replication
@proves("trick-own", "ex-own", "ex-near", "ex-bytes")
def own():
    """The leader is never behind. A follower is right from its lag on, for the writer and for everybody else alike."""
    old = lambda at, lag: at < lag  # noqa: E731
    assert not old(0, 0)
    f = FIGS["ex-own"]
    assert (f["delays"], f["at"]) == ([30, 90], 50) and [old(50, x) for x in f["delays"]] == [False, True]
    f = FIGS["ex-near"]
    assert not any(old(f["at"], x) for x in f["delays"])
    assert not old(50, 20) and old(50 + 30, 100)   # ex-page: there, and then gone
    assert 10 * 60 * 2 / (10 - 2) == 150


@proves("trick-told", "ex-none", "ex-all")
def told():
    """Lost: told before the crash, arrival after it."""
    n = lose("ex-none", "none")
    assert (n["told"], n["has"][0], n["lost"]) == ([0, 1, 2], [0, 1], [2])
    a = lose("ex-all", "all")
    assert (a["told"], a["has"][0], a["lost"]) == ([0], [0, 1, 2], [])
    for crash in range(1, 200):
        f = failover([0, 40, 80, 120], [(True, 25)], "none", crash)
        assert f["lost"] == [i for i, at in enumerate([0, 40, 80, 120]) if at <= crash < at + 25]
    assert failover([40], [(True, 25)], "none", 50)["lost"] == [0]


@proves("trick-two-leaders", "ex-third")
def majority():
    """Two sides never both have more than half; of two machines, no side of a cut has. And 0.03% against 2.97%."""
    for n in range(1, 10):
        assert all((2 * a > n) + (2 * (n - a) > n) <= 1 for a in range(n + 1))
    assert not 2 * 1 > 2 and 2 * 2 > 3
    p = 0.01
    stop = lambda bad: sum(p ** sum(d) * (1 - p) ** (3 - sum(d)) for d in itertools.product((0, 1), repeat=3) if bad(sum(d)))  # noqa: E731
    assert round(stop(lambda k: k >= 2) * 100, 2) == 0.03 and round(stop(lambda k: k >= 1) * 100, 2) == 2.97


# ────────────────────────────────────────────────────────────────── 2  sharding
@proves("trick-stay", "ex-mod")
def stay():
    """One machine more: one key in m + 1 stays. Doubled: half of them stay. 4110 to 4117 from 4 to 5: nobody stays."""
    for m in range(2, 9):
        keys = range(m * (m + 1) * 20)
        assert sum(k % m == k % (m + 1) for k in keys) * (m + 1) == len(keys)
        assert sum(k % m == k % (2 * m) for k in range(40 * m)) == 20 * m
    f = FIGS["ex-mod"]
    assert moved([k % 4 for k in f["keys"]], [k % 5 for k in f["keys"]]) == 8 == len(f["keys"])
    assert [k for k in range(4100, 4140) if k % 4 == k % 5] == [4100, 4101, 4102, 4103, 4120, 4121, 4122, 4123]


@proves("ex-hot")
def hot():
    """Growing keys all go to the last range, and a hash spreads them."""
    f = FIGS["ex-hot"]
    assert f["ends"] == [4104, 4108] and {sum(k > e for e in f["ends"]) for k in f["keys"]} == {2} and {k % 3 for k in f["keys"]} == {0, 1, 2}


@proves("ex-ring")
def ring():
    """M4 at 70 takes 62, and it takes it from M3."""
    places = {m["id"]: m["at"] for m in RING}
    old = {k: owner_on_ring(k, places, 100) for k in RING_KEYS}
    new = {k: owner_on_ring(k, {**places, "M4": 70}, 100) for k in RING_KEYS}
    assert {k: (old[k], new[k]) for k in RING_KEYS if old[k] != new[k]} == {62: ("M3", "M4")}


@proves("trick-inside", "ex-asha", "ex-list")
def inside():
    """The key in the query: one machine. Not in it: all. With ranges, a range of the key needs only a few."""
    assert FIGS["ex-asha"]["key"] == "train_no" and [len(x) for x in asked("train_no", ASHA)] == [3, 3]
    assert FIGS["ex-list"]["key"] == "day" and [len(x) for x in asked("day", LIST)] == [1, 1]
    at = lambda k: sum(k > e for e in (4104, 4108))  # noqa: E731
    assert len({at(k) for k in (4105, 4106, 4107)}) == 1


@proves("trick-key", "ex-slow")
def key():
    """status has 3 values, so a fourth machine is empty; one very large train makes one machine hot. 50 machines are late in 39.5%."""
    assert len({b["status"] for b in BOOKINGS}) == 3
    trains = [29417] * 50 + [29101 + i for i in range(50)]
    load = [sum(t % 5 == m for t in trains) for m in range(5)]
    assert max(load) >= 50 > 2 * min(load)
    assert round(100 * (1 - 0.99 ** 50), 1) == 39.5
    assert (600 / 3 + 100, 600 / 6 + 100) == (300, 200)   # ex-load


# ────────────────────────────────────────────────────────────────── 3  consistency
def two_phase(votes, dies=None, told=0):
    """Runs the protocol. Returns the last log line of each machine, the coordinator's, and the messages sent.
    dies: 'decided' = the coordinator is gone after its log line and after telling `told` machines."""
    sent, logs = 0, []
    for v in votes:
        sent += 2                      # question, vote
        logs.append("ready" if v else "abort")
    end = "commit" if all(votes) else "abort"
    for i, line in enumerate(logs):
        if dies == "decided" and i >= told:
            break
        if line == "ready":
            sent += 2                  # decision, done
            logs[i] = end
    return logs, end, sent


@proves("trick-last-line", "ex-no", "ex-late", "ex-knows")
def last_line():
    """What stands last in the log tells what a machine may do; one no aborts all; whoever has heard the end can tell it."""
    assert two_phase([True, False])[0] == ["abort", "abort"]
    logs, end, _ = two_phase([True, True], dies="decided", told=1)
    assert logs == ["commit", "ready"] and end == "commit" and {x for x in logs if x != "ready"} == {end}   # A knows, B asks A
    ways = {two_phase([True, other])[1] for other in (True, False)}   # B has “ready” in both, and the end differs
    assert ways == {"commit", "abort"}
    nothing = {two_phase([other, False])[1] for other in (True, False)}   # without B's yes there is no commit
    assert nothing == {"abort"}


@proves("trick-four")
def four():
    """4n messages for a commit; a machine that votes no is not told, so there are fewer."""
    assert all(two_phase([True] * n)[2] == 4 * n for n in range(1, 9)) and two_phase([True] * 5)[2] == 20
    assert two_phase([True, True, False])[2] == 10 < 12


@proves("trick-worse")
def worse():
    """The figure `cut`: answering sells one seat twice, refusing sells it once, after the cut."""
    for answers, sold in ((True, 2), (False, 1)):
        left, booked = dict(Delhi=1, Mumbai=1), 0
        for city in left:                     # while the cable is cut
            if answers and left[city] > 0:
                left[city], booked = left[city] - 1, booked + 1
        booked += not answers                 # one more try with a whole cable
        assert booked == sold


@proves("trick-overlap", "ex-one-one", "ex-two-two", "ex-cheapest")
def overlap():
    """r + w - n is the least overlap, found by trying all groups; the three choices of the examples."""
    for n in range(1, 7):
        for r, w in itertools.product(range(1, n + 1), repeat=2):
            least = min(len(set(a) & set(b)) for a in itertools.combinations(range(n), r) for b in itertools.combinations(range(n), w))
            assert least == max(0, r + w - n)
    assert not reads_see_writes(3, 1, 1) and quorum_survives(3, 1) == 2
    assert reads_see_writes(3, 2, 2) and writes_meet(3, 2) and quorum_survives(3, 2) == 1
    good = [(r, w) for r, w in itertools.product(range(1, 6), repeat=2) if reads_see_writes(5, r, w) and quorum_survives(5, w) >= 1]
    assert min(good) == (2, 4) and reads_see_writes(5, 1, 5) and quorum_survives(5, 5) == 0



if __name__ == "__main__":
    finish("19-many-machines")
