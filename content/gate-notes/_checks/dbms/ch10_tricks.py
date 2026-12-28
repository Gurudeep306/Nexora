"""Chapter 10: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import math
import random

from _figs10 import COURSES, FIGS, KEYS12, MIXED, ROWS, TEACHERS
from _lib_storage import lay, worst_halvings
from _tricks import finish, proves
from dbmslib import BANK, key

rnd = random.Random(10)


def cut(rows, per):
    return [rows[i:i + per] for i in range(0, len(rows), per)]


def rises(xs):
    return all(a <= b for a, b in zip(xs, xs[1:]))


# ──────────────────────────────────────────────────────────── 1  index-kinds
@proves("trick-order-of-file", "ex-grade", "ex-first-year", "ex-worth", "cse-2015-1-cs-24", "cse-2013-cs-15")
def the_order_of_the_file():
    """Rows with equal values share blocks when the file is in the order of the index, and need not when it is not."""
    def blocks(rows, col, want, per=2):
        return [i for i, b in enumerate(cut(rows, per)) for r in b if r[col] == want]
    assert blocks(ROWS, 4, 8.2) == [0, 1]
    assert set(blocks(sorted(ROWS, key=lambda r: r[3]), 3, 1)) == {0}
    for _ in range(200):
        rows = [rnd.randint(1, 9) for _ in range(60)]
        k = rows.count(5)
        near = {i for i, b in enumerate(cut(sorted(rows), 4)) if 5 in b}
        far = {i for i, b in enumerate(cut(rows, 4)) if 5 in b}
        assert math.ceil(k / 4) <= len(near) <= math.ceil(k / 4) + 1 and len(far) <= k
    assert 0.15 * 500 * 10 == 750 > 500
    key("cse-2015-1-cs-24", "C"), key("cse-2013-cs-15", "C")


@proves("trick-key-ordering", "cse-2008-cs-16")
def three_names():
    """The two questions give three names."""
    name = {(True, True): "primary", (True, False): "clustering"}
    options = {"A": (True, False), "B": (False, False), "C": (True, True), "D": (False, True)}  # (ordering, key)
    key("cse-2008-cs-16", next(o for o, x in options.items() if name.get(x) == "clustering"))


def sparse_find(blocks, k):
    """The block that a sparse index leads to, or None."""
    entry = max((b[0] for b in blocks if b[0] <= k), default=None)
    return next((b for b in blocks if b[0] == entry), None)


@proves("trick-can-be-sparse", "ex-not-there", "ex-lost", "ex-values", "cse-2026-2-cs-36")
def sparse():
    """A sparse index finds every key of a sorted file, and loses keys of other files. Buckets are not sorted either."""
    good, bad = cut(KEYS12, 3), cut(MIXED, 3)
    assert all(k in sparse_find(good, k) for k in KEYS12) and [b[0] for b in good] == [4, 18, 36]
    assert sparse_find(good, 30) == [18, 25, 31]
    assert bad == [[31, 4, 18], [50, 9, 36], [13, 42, 25]] and sparse_find(bad, 42) == [31, 4, 18]
    buckets = [[k for k in KEYS12 if k % 3 == r] for r in range(3)]
    assert any(k not in (sparse_find([b for b in buckets if b], k) or []) for k in KEYS12)
    assert len(set(range(8))) == 8
    key("cse-2026-2-cs-36", "A")


@proves("trick-first-pair", "ex-teachers", "ex-courses", "ex-two-fit", "cse-1998-a-35")
def which_column():
    """Exactly the columns that run sorted can be the search key."""
    def fit(rows, order):
        by = {r[0]: r for r in rows}
        return [c for c in range(1, len(rows[0])) if rises([by[i][c] for i in order])]
    for name, rows, want in (("ex-teachers", TEACHERS, 3), ("ex-courses", COURSES, 1)):
        assert fit(rows, FIGS[name]["list"]) == [want], name
    assert [TEACHERS[i - 1][3] for i in (4, 2, 5, 3, 1)] == [60000, 70000, 70000, 80000, 90000]
    assert [FIGS["ex-courses"]["cols"][c] for c in (2, 3)] == ["credits", "dept"] and [COURSES[i - 1][2] for i in (3, 4)] == [4, 3]
    f = FIGS["listed"]
    assert fit(f["rows"], f["list"]) == [3]
    assert fit([[1, 1, 6.5], [2, 1, 7.5], [3, 2, 8.0]], [1, 2, 3]) == [1, 2]
    people = [[1, 27, "Rama", "CON", "A"], [2, 22, "Abdul", "ENG", "A"], [3, 28, "Jeniffer", "DOC", "B"], [4, 32, "Maya", "SER", "D"], [5, 24, "Dev", "MUS", "C"]]
    assert all(str(r[1]) in BANK["cse-1998-a-35"]["text"] and r[3] in BANK["cse-1998-a-35"]["text"] for r in people)
    assert fit(people, [1, 3, 2, 5, 4]) == [3]
    key("cse-1998-a-35", "C")

# ──────────────────────────────────────────────────────────── 2  index-sizes
def stack(entries, fan):
    out = [math.ceil(entries / fan)]
    while out[-1] > 1:
        out.append(math.ceil(out[-1] / fan))
    return out


def of(name):
    """The levels of a `pour` figure."""
    f = FIGS[name]
    first = f["records"] if f["kind"] == "dense" else lay(f["records"], f["record"], f["block"])
    return stack(first, f["block"] // f["entry"])


@proves("trick-who-gets-entry", "trick-no-record-size", "ex-dense", "ex-million", "ex-backwards", "cse-2021-2-cs-21", "cse-2008-cs-70", "cse-1993-ii-b-14")
def entries_and_levels():
    """Dense counts records, sparse counts blocks; the three questions follow."""
    assert of("ex-dense") == [157, 5, 1] and of("ex-million") == [1000, 10, 1] and sum(of("ex-million")) == 1011
    assert max(n for n in range(16000, 17000) if len(stack(n, 128)) == 2) == 128**2 == 16384 and 16384 * 10 == 163_840
    assert 4096 // 19 == 215 and stack(150_000, 215)[0] == 698
    key("cse-2021-2-cs-21", 698)
    assert 16384 == 2**14 and 1024 // 16 == 64 and stack(16384, 64)[:2] == [256, 4] and lay(16384, 32, 1024) == 512
    key("cse-2008-cs-70", "C")
    data = lay(16 * 1024, 64, 512)
    assert data == 2048 and stack(data, 512 // 16) == [64, 2, 1]
    assert "67 blocks" in str(BANK["cse-1993-ii-b-14"]["answer"]) and "3 levels" in str(BANK["cse-1993-ii-b-14"]["answer"])


@proves("trick-last-access", "ex-one-search", "ex-same", "ex-top-in-memory", "cse-2023-cs-52")
def the_way():
    """Halving a level, or one block on each level."""
    assert worst_halvings(50) == 6
    f = FIGS["ex-one-search"]
    assert 27 in f["keys"] and 28 not in f["keys"] and len(stack(9, f["fan"])) + 1 == 3
    dense, sparse = stack(1_000_000, 100), stack(100_000, 100)
    assert (dense, sparse) == ([10_000, 100, 1], [1000, 10, 1]) and worst_halvings(10_000) == 14 and worst_halvings(1000) == 10
    blocks = lay(25_000, 100, 1024)
    index = stack(blocks, 1024 // 20)[0]
    assert (blocks, index) == (2500, 50)
    key("cse-2023-cs-52", worst_halvings(index))


finish("10-indexing")
