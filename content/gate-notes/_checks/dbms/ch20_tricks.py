"""Chapter 20: every trick where it works and where it is said to fail, and every folded example."""
import hashlib
import math

from _figs20 import FIGS, SMALL
from _lib_beyond import Lsm, near, nearest, walk
from _tricks import finish, proves
from ch20_lessons import LINES, STORES, day, hold, reach
from railway import rows


# ────────────────────────────────────────────────────────────────── 1  key-value
@proves("trick-main")
def main_question():
    """The main question of each job in the figure `fits`, and the shape that answers it; many questions: tables."""
    assert [g["answer"] for g in FIGS["fits"]["gaps"]] == ["tables", "keys and values", "documents", "graph", "vectors", "tables"]


@proves("ex-free", "ex-row", "ex-cache")
def limits():
    """A key is gone when its time is over; the average with a cache."""
    f = FIGS["ex-free"]
    assert (f["limit"], f["again"]) == (5, 6) and hold([(1, 0), (2, f["again"])], f["limit"]) == [True, True]
    f = FIGS["ex-row"]
    assert (f["limit"], f["again"], f["way"]) == (10, 3, "row") and hold([(1, 0), (2, 3)], 10) == [True, False]
    average = lambda hits: sum(1 + (0 if i < hits else 80) for i in range(100)) / 100  # noqa: E731
    assert (average(90), average(99)) == (9, 1.8)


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


# ────────────────────────────────────────────────────────────────── 2  document
@proves("trick-truth", "ex-price", "ex-profile", "ex-moves")
def truth():
    """Apart costs one write; read very often and changed hardly ever, a copy pays; the two days of the examples."""
    f, g = FIGS["ex-profile"], FIGS["ex-moves"]
    assert (f["reads"], f["changes"], f["way"]) == (40, 2, "apart") and day(40, 2, 3) == (46, 82)
    assert (g["reads"], g["changes"], g["way"]) == (40, 30, "inside") and day(40, 30, 3) == (130, 110) and day(40, 20, 3)[0] == day(40, 20, 3)[1]
    assert day(1_000_00, 1, 40)[0] < day(1_000_00, 1, 40)[1]
    fare = {(x["train_no"], x["class"]): x["amount"] for x in rows("fare")}
    assert fare[29101, "CC"] == 540
    paid = fare[29101, "CC"]
    fare[29101, "CC"] = 600
    assert paid == 540   # the copy keeps what was paid


@proves("trick-grows", "ex-half")
def grows():
    """At 200 bytes each, 16 MB hold some 80,000 bookings: a train that sells 1000 a day is full in 84 days. Three writes, stopped after one: two values."""
    assert math.ceil(16 * 1024 * 1024 / 200 / 1000) == 84 and max(sum(p["pnr"] == b["pnr"] for p in rows("payment")) for b in rows("booking")) == 2
    tickets = ["old"] * 3
    tickets[0] = "new"
    assert sorted(tickets) == ["new", "old", "old"]


# ────────────────────────────────────────────────────────────────── 3  graph-and-vector
@proves("trick-steps", "ex-adi", "ex-likes", "ex-blow")
def steps():
    """Rounds from ADI; Meera is one self-join away; 10 to the 6th rows; and with sums, the first way need not be the cheapest."""
    assert reach("ADI", LINES) == [["NDLS"], ["JP", "MMCT"], []] and max(w["trains"] for w in STORES["routes"]["ADI"]) == 2
    b = rows("booking")
    names = {p["pid"]: p["name"] for p in rows("passenger")}
    assert "Meera Nair" in {names[y["pid"]] for x in b for y in b if x["pid"] == 1 and y["pid"] != 1 and (x["train_no"], x["day"]) == (y["train_no"], y["day"])}
    count = 1
    for _ in range(6):
        count *= 10
    assert count == 1_000_000
    price = {("A", "B"): 10, ("A", "C"): 2, ("C", "B"): 3}
    assert price["A", "C"] + price["C", "B"] < price["A", "B"]


@proves("trick-equal", "ex-near", "ex-miss", "ex-recall")
def similar():
    """The three distances of the examples, the walk that is stuck after 4 of 12, and a number that is near but wrong."""
    f = FIGS["ex-near"]
    xy = [p["at"] for p in f["points"]]
    q = f["asks"][0]["at"]
    by = {p["name"]: round(math.dist(p["at"], q), 2) for p in f["points"]}
    assert q == [2, 7] and by["Seat is broken"] == 1 and by["Dirty coach"] == 2.44 and f["points"][nearest(xy, q)]["name"] == "Seat is broken"
    m = FIGS["ex-miss"]
    path, seen = walk(xy, near(xy, m["links"]), m["entry"], m["asks"][m["ask"]]["at"])
    assert (m["points"][path[-1]]["name"], seen, len(xy)) == ("Somebody in my seat", 4, 12)
    assert min((4106, 4108, 4200), key=lambda x: abs(x - 4107)) != 4107
    assert 1900 / (200 * 10) == 0.95


@proves("trick-give", "ex-session", "ex-wrong", "ex-sync")
def give():
    """Every shape of the figure `fits` is the wrong one for some job; the list of a train is spread over passengers; 1825 lost in a year."""
    gaps = FIGS["fits"]["gaps"]
    assert all(any(s in g["no"] for g in gaps) for s in gaps[0]["options"]) and all(set(g["no"]) == set(g["options"]) - {g["answer"]} for g in gaps)
    assert len({b["pid"] for b in rows("booking") if (b["train_no"], b["day"]) == (29205, "2027-01-16")}) == 3
    assert 365 * 50_000 // 10_000 == 1825


if __name__ == "__main__":
    finish("20-sql-or-nosql")
