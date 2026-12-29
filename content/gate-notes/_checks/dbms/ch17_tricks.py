"""Chapter 17: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import json
import math
import os
import random

from _figs17 import FIGS
from _lib_cost import block_loop, external_sort, hash_join, merge_join
from _tricks import finish, proves

rnd = random.Random(11)
one = lambda b: [[0]] * b  # noqa: E731  a file of b blocks with one record in each
runs = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731
with open(os.path.join(os.path.dirname(__file__), "postgres.json"), encoding="utf-8") as f:
    BIG = json.load(f)["big"]
LAB = {x["cols"]: x["plans"] for x in BIG["lab"]["indexes"]}
PLAN = {x["name"]: x["plan"] for x in BIG["explain"]}


# ────────────────────────────────────────────────────────────────── 1  reading-explain
@proves("trick-gap", "ex-counted", "ex-turn")
def first_gap():
    """Below the first wrong guess all guesses are right; with right guesses another plan is chosen and reads less."""
    for name in ("holiday", "february"):
        old, new = PLAN[name], PLAN[name + ", new statistics"]
        scan, inner = old["kids"]
        assert scan["rows"] >= 10 * scan["guess"] and inner["rows"] == inner["guess"] == 1 and old["node"] == "Nested Loop"
        assert new["node"] == "Hash Join" and all(k["rows"] == k["guess"] for k in new["kids"]) and new["pages"] * 9 < old["pages"]
    assert LAB[""][0]["rows"] == LAB[""][0]["guess"]  # every guess right, and still 153 pages for 4 rows
    assert PLAN["february, new statistics"]["pages"] == 179 + 50 == 229 and 50 < 12179 / 229 < 60
    assert max(n for n in range(100) if 3 * n < 50) == 16


@proves("trick-thrown", "ex-seq", "ex-merge", "ex-cost")
def thrown():
    """Nearly all rows removed: the index helps; on a table of one page nothing can."""
    p = LAB[""][0]
    assert (p["rows"], p["removed"], p["pages"]) == (4, 23996, 153) and LAB["pid"][0]["pages"] == 6 and 24000 / 4 == 6000
    assert 153 + 24000 * 0.0125 == 453 == p["cost"]
    merge = next(j["plan"] for j in BIG["joins"] if j["name"] == "mergejoin")
    index, sort = merge["kids"]
    assert (merge["pages"], index["pages"], sort["pages"], sort["kids"][0]["pages"]) == (221, 68, 153, 153)


@proves("trick-one", "ex-skew")
def one_row():
    """A guess of 1 where thousands come; one column alone is counted well."""
    p = PLAN["february"]["kids"]
    assert (p[0]["guess"], p[0]["rows"], p[1]["loops"]) == (1, 4000, 4000)
    assert sum(FIGS["ex-skew"]["counts"]) == 24000 and FIGS["ex-skew"]["counts"][1] == 572


# ────────────────────────────────────────────────────────────────── 4  choosing-indexes
def stretch(entries, hit):
    """Entries from the first hit to the last one in the order of the index."""
    at = [i for i, e in enumerate(sorted(entries)) if hit(e)]
    return at[-1] - at[0] + 1


@proves("trick-prefix", "ex-gap", "ex-range")
def prefix():
    """Known from the left: one stretch with hits only. Otherwise the stretch holds strangers."""
    pairs = [(t, d) for t in range(20) for d in range(30) for _ in range(40)]
    turned = [(d, t) for t, d in pairs]
    assert stretch(pairs, lambda e: e == (4, 10)) == 40 and stretch(pairs, lambda e: e[1] == 10) > 10 * sum(e[1] == 10 for e in pairs)
    assert stretch(pairs, lambda e: e[0] == 4 and 10 <= e[1] < 20) == 400
    assert sum(10 <= d < 20 for d, _ in turned) == 8000
    assert LAB["train_no, day"][1]["pages"] == 45 > 2 * 20 and LAB["day"][1]["pages"] == 5 and LAB["train_no, day"][2]["pages"] == 3


@proves("trick-hits", "ex-many")
def hits():
    """800 scattered hits lie on all 153 pages; 4 hits on 4."""
    p = LAB["day"][2]["kids"][0]
    assert p["heap"] == 153 and p["kids"][0]["rows"] == 800 and p["rows"] == 40 and LAB["day"][2]["pages"] == 156 == 153 + 3
    assert LAB["pid"][0]["heap"] == 4 and LAB["day, train_no"][1]["pages"] == 5  # covered: 800 hits, 5 pages


@proves("trick-share", "ex-even", "ex-hot", "ex-wrong")
def share():
    """A copy pays for a number made of thousands of rows, not where an index finds the few at once."""
    few, many = BIG["copy"]
    pays = lambda c, r, w: r * (c["count"] - c["read"]) > w * c["write"]  # noqa: E731
    assert not any(pays(few, r, 1) for r in range(2000)) and next(r for r in range(99) if pays(many, r, 100)) == 2
    assert 1000 / 20 == 50 and 30 * 50 == 1500 and 2 * 5 == 10


# ────────────────────────────────────────────────────────────────── 2  external-sorting
@proves("trick-divide", "ex-fits", "ex-no-write")
def divide():
    """The numbers after each division are the runs after each pass; dividing by M every time can lose a pass."""
    for _ in range(200):
        b, m = rnd.randint(1, 400), rnd.randint(3, 25)
        n = [math.ceil(b / m)]
        while n[-1] > 1:
            n.append(math.ceil(n[-1] / (m - 1)))
        assert n == runs(b, m)
    assert runs(90, 4) == [23, 8, 3, 1]
    assert runs(500, 11) == [46, 5, 1] and external_sort(one(500), 11)[1] - 500 == 2500
    assert external_sort(FIGS["ex-fits"]["blocks"], 3)[1] == 6


@proves("trick-two-passes", "ex-three-way", "ex-one-more", "ex-backwards")
def two_passes():
    """Two passes reach exactly M(M − 1) blocks, three reach M(M − 1)²."""
    for m in range(3, 9):
        for p, most in ((2, m * (m - 1)), (3, m * (m - 1) ** 2)):
            assert len(runs(most, m)) == p and len(runs(most + 1, m)) == p + 1
    assert 31 * 30 == 930
    assert next(m for m in range(3, 40) if len(runs(900, m)) == 2) == 31 and 30 * 29 == 870
    assert min(m for m in range(3, 9) if len(runs(3 * m, m)) == 2) == 4
    assert [runs(240, m) for m in (16, 17, 60, 15)] == [[15, 1], [15, 1], [4, 1], [16, 2, 1]]
    assert [external_sort(one(240), m)[1] for m in (16, 17, 60, 15)] == [960, 960, 960, 1440]


# ────────────────────────────────────────────────────────────────── 3  sort-hash-joins
@proves("trick-three", "ex-tiny", "ex-twice", "ex-frames")
def three_times():
    """3(b_r + b_s) while the smaller table has at most (M − 1)(M − 2) blocks and does not fit as a whole."""
    for m in range(3, 25):
        for b in range(1, (m - 1) * (m - 2) + 9):
            got = hash_join(b, 700, m) / (b + 700)
            assert got == 1 if b <= m - 2 else got == 3 if b <= (m - 1) * (m - 2) else got > 3
    assert 200 <= 21 * 20 and hash_join(200, 400, 22) == 1800
    assert hash_join(10, 300, 14) == block_loop(10, 300, 14) == 310 < merge_join(10, 300, 14)
    assert hash_join(100, 300, 8) == 2000 and (math.ceil(100 / 7), math.ceil(15 / 7)) == (15, 3)
    assert {next(m for m in range(3, 99) if hash_join(200, big, m) == 3 * (200 + big)) for big in (200, 400, 9000)} == {16}


@proves("trick-sorted", "ex-equal", "ex-one-sorted")
def sorted_already():
    """Each sorted table strikes its own term."""
    assert merge_join(200, 400, 22, True, True) == 600 and merge_join(200, 400, 22) == 3000
    assert merge_join(200, 400, 22, s_sorted=True) == 1400 < hash_join(200, 400, 22) == 1800
    by_name = sorted([(3, "a"), (1, "b"), (2, "c")], key=lambda t: t[1])
    assert [t[0] for t in by_name] != sorted(t[0] for t in by_name)  # an order by another column is no order here
    d = FIGS["ex-equal"]
    assert sum(x == y for x in d["left"] for y in d["right"]) == 6


if __name__ == "__main__":
    finish("17-slow-queries")
