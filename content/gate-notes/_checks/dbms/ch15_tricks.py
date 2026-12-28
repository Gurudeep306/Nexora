"""Chapter 15: every trick where it works and where it is said to fail, and every folded example."""
import hashlib
import itertools

from _figs15 import AMOUNT, CUBE, FIGS, RING, RING_KEYS, SMALL
from _lib_beyond import Lsm, blocks_for, cube, moved, owner_on_ring, quorum_survives, reads_see_writes, writes_meet
from _tricks import finish, proves
from ch15_lessons import rings


# ────────────────────────────────────────────────────────────────── 1  distributed
@proves("trick-stay", "ex-mod")
def stay():
    """One machine more: one key in m + 1 stays. Doubled: half of them stay. 10 to 17 from 4 to 5: nobody stays."""
    for m in range(2, 9):
        keys = range(m * (m + 1) * 20)
        assert sum(k % m == k % (m + 1) for k in keys) * (m + 1) == len(keys)
        assert sum(k % m == k % (2 * m) for k in range(40 * m)) == 20 * m
    f = FIGS["ex-mod"]
    assert moved([k % 4 for k in f["keys"]], [k % 5 for k in f["keys"]]) == 8 == len(f["keys"])
    assert [k for k in range(60) if k % 4 == k % 5] == [0, 1, 2, 3, 20, 21, 22, 23, 40, 41, 42, 43]


@proves("trick-neighbours", "ex-hot")
def neighbours():
    """A range is on one machine with ranges and everywhere with a hash; growing keys all go to the last range."""
    at = lambda k, ends: sum(k > e for e in ends)  # noqa: E731
    march = range(301, 332)
    assert len({at(k, [200, 400]) for k in march}) == 1 and len({k % 3 for k in march}) == 3
    f = FIGS["ex-hot"]
    assert f["ends"] == [40, 80] and {at(k, f["ends"]) for k in f["keys"]} == {2} and {k % 3 for k in f["keys"]} == {0, 1, 2}


@proves("ex-ring")
def ring():
    """M4 at 70 takes 62, and it takes it from M3."""
    places = {m["id"]: m["at"] for m in RING}
    old = {k: owner_on_ring(k, places, 100) for k in RING_KEYS}
    new = {k: owner_on_ring(k, {**places, "M4": 70}, 100) for k in RING_KEYS}
    assert {k: (old[k], new[k]) for k in RING_KEYS if old[k] != new[k]} == {62: ("M3", "M4")}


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


# ────────────────────────────────────────────────────────────────── 2  nosql
@proves("trick-main")
def main_question():
    """The main question of each program in the figure `fits`, and the shape that answers it; many questions: tables."""
    assert [g["answer"] for g in FIGS["fits"]["gaps"]] == ["keys and values", "graph", "tables"]


def day(shown, moves, orders):
    """Reads and writes of a day with the address inside, and apart."""
    return shown + moves * orders, 2 * shown + moves


@proves("trick-truth", "ex-price", "ex-profile", "ex-count")
def truth():
    """Apart costs one write; read very often and changed hardly ever, a copy pays; the day of the example turns round after 25 moves."""
    f = FIGS["ex-profile"]
    assert f["way"] == "apart" and f["orders"] == 3 and day(0, 1, 3) == (3, 1)
    assert day(1000, 5, 40) == (1200, 2005) and day(1_000_000, 1, 40)[0] < day(1_000_000, 1, 40)[1]
    assert max(x for x in range(100) if day(1000, x, 40)[0] < day(1000, x, 40)[1]) == 25
    price = dict(pen=20)
    bill = dict(price)
    price["pen"] = 25
    assert bill["pen"] == 20   # the copy keeps what was paid


@proves("ex-likes")
def likes():
    """Three lines from Asha to the cup."""
    assert rings("Asha", FIGS["ex-likes"]["edges"])["Cup"] == 3


# ────────────────────────────────────────────────────────────────── 3  lsm-and-columns
def filled(size, files, writes):
    t = Lsm(size, files)
    for k, v in writes:
        t.put(k, v)
    return t


@proves("trick-newest", "ex-tomb")
def newest():
    """The first hit is right for one key, a tombstone too; a range needs all places."""
    f = FIGS["ex-tomb"]
    t = filled(f["size"], f["files"], f["writes"])
    assert t.get(5) == (1, "×") and [sorted(x) for x in t.level0] == [[5, 8], [2, 5]] and t.truth[5] == "×"
    t = filled(2, 9, [(9, "a"), (1, "a"), (9, "×"), (4, "a")])
    assert t.get(9) == (1, "×") and t.right(9)
    assert set(t.level0[0]) != set(t.truth)   # the newest file alone does not hold the whole range


@proves("trick-rewrites", "ex-lsm")
def rewrites():
    """4 keys in 2 files and a merge: 8 entries. With a key twice the merge writes fewer: 9 for the six changes."""
    assert filled(2, 2, [(k, "v") for k in (1, 2, 3, 4)]).written == 8
    assert filled(2, 2, [(k, "v") for k in (1, 2, 1, 4)]).written == 4 + 3
    t = filled(SMALL["size"], SMALL["files"], SMALL["writes"])
    assert (t.written, t.flushes, len(SMALL["writes"])) == (9, 3, 6) and 9 / 6 == 1.5


@proves("ex-bloom")
def bloom():
    """20 files with one wrong alarm in 100: 0.2 on average. A real filter never misses a key it holds."""
    assert 20 * 1 / 100 == 0.2
    spots = lambda k: {int.from_bytes(hashlib.md5(f"{k}/{i}".encode()).digest()[:4], "big") % 1000 for i in range(7)}  # noqa: E731
    bits = set().union(*(spots(k) for k in range(100)))
    assert all(spots(k) <= bits for k in range(100))
    assert 0 < sum(spots(k) <= bits for k in range(1000, 21_000)) / 20_000 < 0.02   # 10 bits and 7 places for a key: near 1 of 100


@proves("trick-share", "ex-scan", "ex-point")
def share():
    """3 of 20 columns are 15% of the blocks; 8 of 10 save little; for 50 complete rows the row store wins."""
    rows, cols = blocks_for(100_000, [8] * 20, 8192), 3 * blocks_for(100_000, [8], 8192)
    assert (rows, cols) == (1961, 294) and round(cols / rows, 2) == 0.15 == 3 / 20
    f = FIGS["ex-scan"]
    assert blocks_for(f["rows"], [f["width"]] * f["cols"], f["block"]) == 1600 and blocks_for(f["rows"], [f["width"]], f["block"]) == 157 and f["want"] * 157 == 1256
    wanted = range(0, 50 * 2000, 2000)   # 50 rows far apart
    assert len({r // 51 for r in wanted}) == 50 and len({(c, r // 1024) for r in wanted for c in range(20)}) == 1000


@proves("trick-sort", "ex-runs")
def sort():
    """After sorting there is one pair for each value in the first column, and not in a later one."""
    pairs = lambda v: len(list(itertools.groupby(v)))  # noqa: E731
    assert (pairs(FIGS["runs"]["values"]), pairs(sorted(FIGS["runs"]["values"]))) == (7, 2) and len(FIGS["runs"]["values"]) == 12
    assert (pairs(FIGS["ex-runs"]["values"]), pairs(sorted(FIGS["ex-runs"]["values"]))) == (4, 3)
    both = sorted(itertools.product("ABC", "XY", range(4)))
    assert pairs(x[0] for x in both) == 3 and pairs(x[1] for x in both) == 6 > 2


# ────────────────────────────────────────────────────────────────── 4  warehouses
FACTS = [((c, m, i), v) for (i, c, m), v in AMOUNT.items()]


@proves("trick-dimension", "ex-slice", "ex-dice")
def one_dimension():
    """12 numbers in the slice, 8 in the dice; without the item column, one value and all values give other numbers."""
    lamp = {d[:2]: v for d, v in FACTS if d[2] == CUBE["slice"]}
    d = CUBE["dice"]
    assert len(lamp) == 12 and sum(c in d["rows"] and m in d["cols"] and i in d["slabs"] for (c, m, i), _ in FACTS) == 8
    rolled = cube(FACTS, 3)[(0, 1)]
    assert set(rolled) == set(lamp) and all(rolled[k] > lamp[k] for k in lamp)


@proves("trick-plus-one", "ex-cube")
def plus_one():
    """The product of (v + 1) for a full CUBE, the sum of products for ROLLUP, and fewer rows when combinations are missing."""
    full = lambda *n: cube([(d, 1) for d in itertools.product(*map(range, n))], len(n))  # noqa: E731
    count = lambda c: sum(map(len, c.values()))  # noqa: E731
    path = lambda c, n: sum(len(c[tuple(range(k))]) for k in range(n + 1))  # noqa: E731
    assert (count(full(3, 4, 5)), path(full(3, 4, 5), 3)) == (120, 76) and 3 * 4 * 5 + 3 * 4 + 3 + 1 == 76
    assert count(full(2, 2, 3)) == 36 and len(full(2, 2, 3)[(0, 1, 2)]) == 12
    assert count(cube([((0, 0), 1), ((1, 1), 1)], 2)) == 7 < 9


@proves("ex-average")
def average():
    """18 from the sums, 15 from the two averages."""
    agra, kanpur = [10, 10], [20] * 8
    assert sum(agra + kanpur) / 10 == 18 and (10 + 20) / 2 == 15


if __name__ == "__main__":
    finish("15-beyond-relational")
