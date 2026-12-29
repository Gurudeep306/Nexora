"""Chapter 17: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import math
import random

from _figs11 import FIGS
from _lib_cost import block_loop, external_sort, hash_join, merge_join
from _tricks import finish, proves
from college import rows
from dbmslib import BANK

rnd = random.Random(11)
one = lambda b: [[0]] * b  # noqa: E731  a file of b blocks with one record in each
runs = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731
file = lambda n, b: [[0] * (n // b)] * b  # noqa: E731  n rows in b full blocks
E, S, C = rows("enrolled"), rows("student"), rows("course")
marks = lambda test: [e for e in E if e["marks"] is not None and test(e["marks"])]  # noqa: E731


def said(qid, *parts):
    """The numbers used here stand in the question."""
    text = BANK[qid]["text"].replace(" ", "")
    for p in parts:
        assert p.replace(" ", "") in text, f"{qid}: {p} is not in the question"


# ────────────────────────────────────────────────────────────────── 3  external-sorting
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


# ────────────────────────────────────────────────────────────────── 5  sort-hash-joins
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
