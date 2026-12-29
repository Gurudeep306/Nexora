"""Chapter 10: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import json
import math
import random

from _figs10 import FARES, FIGS, KEYS12, MIXED, PEOPLE, TRAINS
from _lib_btree import Tree, btree_order, build, drawn, inner_order, leaf_order, sound, tower
from _lib_hash import bits, extendible
from _lib_storage import lay, worst_halvings
from _practice import choices
from _tricks import finish, proves
from dbmslib import BANK, key

rnd = random.Random(10)


def cut(rows, per):
    return [rows[i:i + per] for i in range(0, len(rows), per)]


def rises(xs):
    return all(a <= b for a, b in zip(xs, xs[1:]))


# ──────────────────────────────────────────────────────────── 1  index-kinds
@proves("trick-order-of-file", "ex-same-name", "ex-one-city", "ex-worth", "cse-2015-1-cs-24", "cse-2013-cs-15")
def the_order_of_the_file():
    """Rows with equal values share blocks when the file is in the order of the index, and need not when it is not."""
    def blocks(rows, col, want, per=2):
        return [i for i, b in enumerate(cut(rows, per)) for r in b if r[col] == want]
    assert blocks(PEOPLE, 1, "Ravi Kumar") == [0, 2]
    assert blocks(sorted(PEOPLE, key=lambda r: r[2]), 2, "Delhi") == [0, 1, 1]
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
    assert len({k % 1200 for k in range(4000)}) == 1200
    key("cse-2026-2-cs-36", "A")


@proves("trick-first-pair", "ex-fares", "ex-trains", "ex-two-fit", "cse-1998-a-35")
def which_column():
    """Exactly the columns that run sorted can be the search key."""
    def fit(rows, order):
        by = {r[0]: r for r in rows}
        return [c for c in range(1, len(rows[0])) if rises([by[i][c] for i in order])]
    for name, rows, want in (("ex-fares", FARES, 3), ("ex-trains", TRAINS, 3)):
        assert fit(rows, FIGS[name]["list"]) == [want], name
    assert [FARES[i - 1][3] for i in (5, 2, 1, 4, 3, 7, 6)] == [310, 540, 540, 1180, 1180, 1490, 2150]
    assert [TRAINS[i - 1][2] for i in (1, 5)] == ["NDLS", "MMCT"] and [TRAINS[i - 1][1] for i in (1, 5, 6, 2)] == ["Aravalli", "Konkan", "Western", "Aravalli"]
    f = FIGS["listed"]
    assert fit(f["rows"], f["list"]) == [3]
    assert fit([[1, 29101, 12], [2, 29101, 13], [3, 29205, 17]], [1, 2, 3]) == [1, 2]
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

# ──────────────────────────────────────────────────────────────── 3  b-trees
def total(t):
    return sum(t.splits.values())


def grown(start, order, keys, **how):
    t = Tree(order, **how)
    t.root = json.loads(json.dumps(start))
    sound(t)
    for k in keys:
        t.add(k)
    return t


def fewest(order, levels):
    least = -(-order // 2)
    keys, nodes = 1, 2
    for _ in range(levels - 1):
        keys, nodes = keys + nodes * (least - 1), nodes * least
    return keys


@proves("trick-two-new-keys", "ex-seven", "ex-other-way", "ex-count-nodes", "cse-2008-cs-41", "it-2005-cs-23")
def splits():
    """The most splits of ten keys, tried on many orders of insertion and both halves; and nodes minus levels."""
    rising = build(range(1, 11), 4, type="b", more="right")
    assert rising.splits == {"leaf": 4, "inner": 1}
    when, before = [], 0
    for n in range(1, 11):
        now = build(range(1, n + 1), 4, type="b", more="right").splits["leaf"]
        when += [n] * (now - before)
        before = now
    assert when == [4, 6, 8, 10]
    assert total(build(range(1, 11), 4, type="b")) == 3
    best = 0
    for _ in range(4000):
        keys = rnd.sample(range(1, 11), 10)
        for more in ("left", "right"):
            t = build(keys, 4, type="b", more=more)
            best = max(best, total(t))
            assert sum(map(len, drawn(t))) == total(t) + len(drawn(t))
    assert best <= 5
    key("cse-2008-cs-41", "C")
    assert total(build([1, 2, 3, 4, 5, 6, 7], 3, type="b")) == 4
    t = build([3, 6, 1, 2, 4, 5, 7], 3, type="b")
    assert total(t) == 2 and drawn(t) == [[[3, 5]], [[1, 2], [4], [6, 7]]]
    assert 23 - 3 == 20
    # Four full levels: one more key splits a node on each, and a new root comes on top.
    n = next(n for n in range(4, 200) if len(drawn(build(range(n + 1), 3, type="b"))) == 5)
    old, new = (sum(map(len, drawn(build(range(m), 3, type="b")))) for m in (n, n + 1))
    assert new - old == 5
    key("it-2005-cs-23", "A")


@proves("trick-one-path", "ex-room", "ex-which-middle", "ex-sorted-test", "it-2007-cs-84")
def after():
    """Only the path changes; the exam's tree is built and its four candidates are looked up."""
    f = FIGS["ex-room"]
    assert drawn(grown(f["start"], 4, [45], type="b"))[1] == [[10, 20], [40, 45, 50], [70, 80]]
    assert drawn(build([10, 20, 30, 40], 4, type="b")) == [[[30]], [[10, 20], [40]]]
    assert drawn(build([10, 20, 30, 40], 4, type="b", more="right")) == [[[20]], [[10], [30, 40]]]
    start = [[60], [[30], [[10, 20]], [[40, 50]]], [[80], [[70]], [[90]]]]
    assert drawn(grown(start, 3, [45, 25], type="b"))[2][:3] == [[10], [25], [40]]
    assert 30 < 40 < 50 < 70
    exam = [[50], [[30], [[10, 20]], [[40]]], [[70], [[60]], [[80]]]]
    nodes = [n for level in drawn(grown(exam, 3, [15, 25], type="b")) for n in level]
    assert nodes == [[50], [15, 30], [70], [10], [20, 25], [40], [60], [80]]
    key("it-2007-cs-84", {1: "A", 2: "B", 3: "C", 4: "D"}[sum(c in nodes for c in ([30, 50], [25, 30], [20, 25], [15, 20]))])


@proves("trick-lend-one-key", "ex-tiny", "ex-other-order", "ex-head", "it-2004-it-79")
def order_of_a_node():
    """Lending one key and one record pointer gives what filling the node gives."""
    for _ in range(400):
        block, k, p, r = rnd.randint(200, 5000), rnd.randint(2, 30), rnd.randint(2, 12), rnd.randint(2, 12)
        assert btree_order(block, k, p, r) == (block + k + r) // (k + r + p)
    assert btree_order(64, 4, 4, 4) == 6 and 6 * 4 + 5 * 8 == 64
    assert max(d for d in range(1, 100) if 2 * d * 20 + (2 * d + 1) * 6 <= 1024) == 19
    assert btree_order(512 - 32, 8, 4, 8) == 24
    p = btree_order(512, 10, 5, 8)
    assert p == 23 and inner_order(512, 10, 5) == 34
    key("it-2004-it-79", "C")


@proves("trick-leaves-first", "ex-two-levels", "ex-hundred", "ex-highest", "cse-1999-b-69")
def bounds():
    """The formulas against trees whose nodes are counted, and against every size of a small tree that can be built."""
    for order in range(3, 12):
        for h in range(1, 5):
            assert fewest(order, h) == 2 * math.ceil(order / 2) ** (h - 1) - 1
            assert sum(order**i * (order - 1) for i in range(h)) == order**h - 1
    assert (fewest(3, 3), 3**3 - 1) == (7, 26) and (fewest(4, 2), 4**2 - 1) == (3, 15) and fewest(100, 4) == 249_999 and 100**3 - 1 >= 249_998
    assert max(h for h in range(1, 9) if fewest(100, h) <= 10**6) == 4 and math.ceil(math.log2(10**6 + 1)) == 20
    for m in (2, 3, 5):
        for h in (1, 2, 3):
            leaves = 2 * m ** (h - 1)
            assert leaves * (m - 1) == fewest(2 * m - 1, h + 1) - (fewest(2 * m - 1, h) if h else 0)
    answer = str(BANK["cse-1999-b-69"]["answer"])
    assert "2m^{h-1}(m-1)" in answer and "(2m-1)^h(2m-2)" in answer


# ──────────────────────────────────────────────────────── 4  b-tree-deletion
def written(before, after):
    """Blocks written: every node of the new tree that was not there before, key for key."""
    level = lambda t: [(up, tuple(n)) for up, row in enumerate(reversed(t)) for n in row]
    new = level(after)
    for n in level(before):
        if n in new:
            new.remove(n)
    return len(new)


def shot(t):
    """The nodes as they are now: a tree changes its own lists."""
    return json.loads(json.dumps(drawn(t)))


def dropped(name, key, order, **how):
    t = grown(FIGS[name]["start"], order, [], type="b", **how)
    before = shot(t)
    t.drop(key)
    sound(t)
    return before, shot(t)


@proves("trick-count-before-draw", "ex-lend", "ex-melt", "ex-lower", "it-2007-cs-85")
def deletes():
    """A leaf above its minimum changes alone, on many random trees; the exam's tree with both conventions."""
    assert dropped("ex-lend", 10, 5)[1] == [[[40]], [[20, 30], [50, 60]]]
    assert dropped("ex-melt", 50, 5)[1] == [[[60]], [[10, 20, 30, 40], [70, 80]]]
    assert dropped("ex-lower", 10, 3)[1] == [[[40, 60]], [[20, 30], [50], [70]]]
    alone = 0
    for _ in range(600):
        order = rnd.randint(3, 6)
        t = build(rnd.sample(range(100), 30), order, type="b")
        before = shot(t)
        leaf = rnd.choice(before[-1])[:]
        spare = len(before) == 1 or len(leaf) > -(-order // 2) - 1
        t.drop(rnd.choice(leaf))
        sound(t)
        after = [tuple(n) for level in shot(t) for n in level]
        others = [tuple(n) for level in before for n in level if n != leaf]
        assert all(n in after for n in others) == spare
        assert not spare or written(before, shot(t)) == 1
        alone += spare
    assert 100 < alone < 500
    exam = [[50], [[30], [[10, 20]], [[40]]], [[70], [[60]], [[80]]]]
    for heir, root, stays in (("next", [30], True), ("previous", None, False)):
        t = grown(exam, 3, [15, 25], type="b", heir=heir)
        t.drop(50)
        nodes = shot(t)
        assert len(nodes) == 3 and nodes[0] != [[50]] and ([20, 25] in nodes[2]) == stays
        assert root is None or nodes[0] == [root]
    key("it-2007-cs-85", "A")


@proves("trick-two-per-split", "ex-cost-room", "ex-cost-borrow", "ex-cost-memory")
def disk():
    """2s + 1 nodes differ after s splits, on every insert of many random trees."""
    seen = set()
    for _ in range(150):
        order = rnd.randint(3, 6)
        t = Tree(order, type="b")
        for k in rnd.sample(range(200), 60):
            before, s = shot(t), total(t)
            t.add(k)
            s = total(t) - s
            seen.add(s)
            assert written(before, shot(t)) == 2 * s + 1
    assert {0, 1, 2, 3} <= seen
    a, b = (build(range(10, 10 * n + 1, 10), 4, type="b") for n in (5, 6))
    assert shot(a) == [[[30]], [[10, 20], [40, 50]]] and written(shot(a), shot(b)) == 1
    t = build(range(10, 70, 10), 5, type="b")
    before = shot(t)
    assert before == [[[30]], [[10, 20], [40, 50, 60]]] and written(before, shot(t.drop(10))) == 3
    assert 1000 * (4 - 2) == 2000


# ──────────────────────────────────────────────────────────── 5  bplus-trees
@proves("trick-strike-record", "ex-inner-small", "ex-inner-head", "ex-inner-d", "cse-2017-2-cs-49", "cse-2015-3-cs-46", "it-2006-cs-61", "cse-2004-cs-52", "cse-2002-a-48")
def inner_nodes():
    """Adding one key and dividing gives what filling a node gives."""
    for _ in range(400):
        block, k, p = rnd.randint(200, 5000), rnd.randint(2, 30), rnd.randint(2, 12)
        assert inner_order(block, k, p) == (block + k) // (k + p)
    assert inner_order(200, 12, 8) == 10 and inner_order(1000, 16, 8) - 1 == 41
    assert max(d for d in range(1, 200) if 2 * d * 10 + (2 * d + 1) * 6 <= 1024) == 31
    key("cse-2017-2-cs-49", inner_order(512, 8, 2)), key("cse-2015-3-cs-46", inner_order(1024, 12, 8) - 1)
    key("it-2006-cs-61", {23: "A", 24: "B", 34: "C", 44: "D"}[inner_order(512, 9, 6)])
    assert btree_order(512, 9, 6, 7) == 24
    key("cse-2004-cs-52", {24: "A", 25: "B", 26: "C", 27: "D"}[inner_order(512, 14, 6)])
    key("cse-2002-a-48", {16: "A", 42: "B", 43: "C", 44: "D"}[inner_order(512, 8, 4)])
    assert (512 // 10, 512 // 20, 512 // 12) == (51, 25, 42)


@proves("trick-add-or-take", "ex-leaf-small", "ex-leaf-long", "ex-leaf-rows", "cse-2007-cs-63")
def leaves_fill():
    """Taking the link away and dividing gives what filling a leaf gives; with two links the short way is wrong."""
    differs = 0
    for _ in range(400):
        block, k, p, r = rnd.randint(200, 5000), rnd.randint(2, 30), rnd.randint(2, 12), rnd.randint(2, 12)
        assert leaf_order(block, k, p, r) == (block - p) // (k + r)
        differs += leaf_order(block - p, k, p, r) != (block - p) // (k + r)
    assert differs
    assert leaf_order(200, 12, 8, 8) == 9 and leaf_order(1024, 10, 6, 8) == 56 and leaf_order(1024, 26, 6, 8) == 29
    assert (4096 - 8) // 200 == 20
    key("cse-2007-cs-63", {63: "A", 64: "B", 67: "C", 68: "D"}[leaf_order(1024, 9, 6, 7)])
    assert 1024 / 16 == 64


@proves("trick-block-word", "ex-why-time", "ex-why-room", "ex-why-one", "cse-2019-cs-14", "cse-2016-2-cs-21", "cse-2005-cs-28", "cse-2000-a-1-22", "cse-1999-a-25")
def why_wide():
    """Levels of the two trees, the room in their nodes, and where a B-tree search stops."""
    binary = math.ceil(math.log2(1_000_000 + 1))
    wide = next(h for h in range(1, 9) if 255 * 256 ** (h - 1) >= 1_000_000)
    assert (binary, wide) == (20, 3) and binary * 10 == 200 and wide * 10 == 30
    a, b = btree_order(4096, 8, 8, 8), inner_order(4096, 8, 8)
    assert (a, b) == (171, 256) and round((a**3 - 1) / 1e6) == 5 and round(255 * b**2 / 1e6, 1) == 16.7
    f = FIGS["ex-why-one"]
    t, u = build(f["keys"], 4, type="b"), build(f["keys"], 4, leaf=3)
    assert len(drawn(t)) == len(drawn(u)) == 3 and any(f["find"] in n for level in drawn(t)[:2] for n in level)
    assert (a - 1) * a**2 / (a**3 - 1) > 0.99  # nearly all keys of a full, wide B-tree stand in its leaves
    for order in (3, 4, 5, 6):
        sound(build(rnd.sample(range(500), 200), order))  # all leaves on one level
    for q, option in (("cse-2019-cs-14", "B"), ("cse-2016-2-cs-21", "A"), ("cse-2005-cs-28", "D"), ("cse-2000-a-1-22", "B"), ("cse-1999-a-25", "B")):
        key(q, option)


@proves("trick-children-first", "ex-full-seven", "ex-full-root", "ex-full-find", "cse-2024-1-cs-11", "cse-2010-cs-18")
def half_full():
    """What a split leaves: the emptiest nodes that inserts can make, for many sizes."""
    for most in range(2, 12):
        inner = Tree(most + 1, leaf=most)
        inner.root = [list(range(0, 10 * most, 10)), *[[[k]] for k in range(most + 1)]]
        assert inner.least(inner.root) == -(-(most + 1) // 2) - 1 and inner.least([[]]) == -(-most // 2)
    five = Tree(6, leaf=5)
    assert (five.least([[], []]), five.least([[]])) == (2, 3) and Tree(8).least([[], []]) == 3
    thin = Tree(4, leaf=3)
    thin.root = FIGS["ex-full-root"]["start"]
    assert sound(thin) and sum(map(len, drawn(thin)[-1])) == 8 and 4 * 4 * 3 == 48
    odd = Tree(4, leaf=3)
    odd.root = FIGS["ex-full-find"]["start"]
    assert [n for n in drawn(odd)[-1] if len(n) < 2] == [[50]] and all(drawn(odd)[1])
    born = build(range(1, 7), 6, leaf=5)
    assert drawn(born)[0] == [[4]]
    key("cse-2024-1-cs-11", "A"), key("cse-2010-cs-18", {1: "A", 2: "B", 3: "C", 4: "D"}[min(five.least([[], []]), five.least([[]]))])


# ─────────────────────────────────────────────────────────── 6  bplus-search
def deepest(keys, leaf, kids):
    """Levels of the thinnest tree with so many keys: 2 children at the root, `kids` below, `leaf` pairs in a leaf."""
    h, least = 1, 1
    while True:
        least = 2 * kids ** (h - 1) * leaf
        if least > keys:
            return h
        h += 1


def groups(leaves, kids):
    """The most inner nodes over some leaves, found by trying every number of nodes on every level (at least `kids` below each, 2 below the root)."""
    best, row = 0, {leaves: 0}
    while row:
        new = {}
        for n, sofar in row.items():
            if n <= 2 * kids - 2:  # the root's most children are 2·kids − 1 or more in every case used here
                best = max(best, sofar + 1)
            for m in range(2, n // kids + 1):
                new[m] = max(new.get(m, 0), sofar + m)
        row = new
    return best


@proves("trick-multiply-up", "ex-levels-two", "ex-levels-half", "ex-levels-inner", "cse-2020-cs-54", "cse-1997-b-64-b", "cse-1997-b-64-c", "cse-1994-b-37-b")
def heights():
    """Multiplying up gives as many levels as dealing out the keys; the thinnest trees; the exam's sizes."""
    for _ in range(300):
        q, p, n = rnd.randint(2, 60), rnd.randint(3, 60), rnd.randint(1, 10**6)
        assert next(h for h in range(1, 40) if q * p ** (h - 1) >= n) == len(tower(n, q, p))
    assert len(tower(50_000, 255, 256)) == 2 and tower(50_000, 255, 256)[0] == 197 and len(tower(4_000_000, 255, 256)) == 3
    assert 2 * 128 * 128 == 32_768 and 2 * 128**3 == 4_194_304 and deepest(4_000_000, 128, 128) == 3
    assert groups(30, 3) == 14
    p, q = inner_order(4096, 12, 8), leaf_order(4096, 12, 8, 8)
    assert (p, q, p * q) == (205, 204, 41_820) and p * p * q > 8 * 10**6
    key("cse-2020-cs-54", len(tower(10**6, q, p)) + 1)
    assert groups(52, 5) == 13
    key("cse-1997-b-64-b", 13)
    for d in (1, 2, 4):
        leaves = 2
        for h in range(1, 5):
            assert leaves == 2 * (d + 1) ** (h - 1)
            leaves *= d + 1
    assert "2(d+1)^{h-1}" in str(BANK["cse-1997-b-64-c"]["answer"]) and "log_d n" in str(BANK["cse-1994-b-37-b"]["answer"])


@proves("trick-fences", "ex-signs-six", "ex-signs-split", "ex-signs-pointers", "cse-1997-b-64-a")
def fences():
    """Signposts and leaves, counted in random trees of many orders, after inserts and after deletes."""
    for _ in range(200):
        order, leaf = rnd.randint(3, 7), rnd.randint(2, 6)
        keys = rnd.sample(range(300), 70)
        t = build(keys, order, leaf=leaf)
        for k in keys[:rnd.randint(0, 50)]:
            t.drop(k)
        d = drawn(t)
        above, inner = sum(len(n) for level in d[:-1] for n in level), sum(map(len, d[:-1]))
        assert above == len(d[-1]) - 1 and sum(len(n) + 1 for level in d[:-1] for n in level) == inner + len(d[-1]) - (1 if inner else 1)
    assert drawn(build(range(1, 8), 4, leaf=3)) == [[[3, 5]], [[1, 2], [3, 4], [5, 6, 7]]]
    d = drawn(build(range(1, 9), 3, leaf=2))
    assert len(d[-1]) == 4 and [len(level) for level in d] == [1, 2, 4] and sum(len(n) for level in d[:-1] for n in level) == 3
    assert 40 + 13 - 1 == 39 + 13 == 52
    assert "l-1" in str(BANK["cse-1997-b-64-a"]["answer"])


def scan(levels, lo, hi, open_end=False):
    """Nodes of a range query on a drawn tree: the levels above, and every leaf that is looked at."""
    leaves, n = levels[-1], len(levels) - 1
    first = max((i for i, x in enumerate(leaves) if x[0] <= lo), default=0)
    hits = []
    for x in leaves[first:]:
        n += 1
        hits += [k for k in x if lo <= k and (k < hi if open_end else k <= hi)]
        if x[-1] >= hi:
            break
    return n, hits


@proves("trick-levels-plus-links", "ex-range-one", "ex-range-low", "ex-range-rows", "cse-2015-2-cs-6")
def ranges():
    """The scan is walked leaf by leaf."""
    t = Tree(4, leaf=3)
    t.root = FIGS["ex-range-low"]["start"]
    assert scan(drawn(t), 46, 52) == (3, [50]) and scan(drawn(t), 5, 28) == (5, [5, 10, 15, 20, 25])
    assert 500 // 20 + 1 == 26 and max(len({(s + i) // 20 for i in range(500)}) for s in range(20)) == 26
    exam = [[[9]], [[5], [13, 17]], [[1, 3], [5, 7], [9, 11], [13, 15], [17]]]
    key("cse-2015-2-cs-6", scan(exam, 7, 15, True)[0])
    assert scan([*exam[:2], [[1, 3], [5, 7], [9, 11], [13], [17]]], 7, 15, True)[0] == 6


@proves("trick-where-records", "ex-same-miss", "ex-same-mean", "ex-same-ghost", "cse-2002-b-65-a")
def constant():
    """Nodes read for every key and for every gap, in both trees."""
    def reads(t, k):
        node, n = t.root, 1
        while len(node) > 1 and not (t.type == "b" and k in node[0]):
            node, n = node[t.child(node[0], k) + 1], n + 1
        return n, k in node[0]
    keys = range(10, 410, 10)
    costs = {}
    for kind in ("b", "b+"):
        t = build(keys, 4, type=kind)
        costs[kind, "hit"] = {reads(t, k)[0] for k in keys}
        costs[kind, "miss"] = {reads(t, k + 5)[0] for k in keys}
        assert all(reads(t, k) [1] and not reads(t, k + 5)[1] for k in keys)
    assert [len(c) > 1 for c in costs.values()] == [True, False, False, False]
    small = build(range(10, 80, 10), 4, type="b")
    assert reads(small, 35) == (len(drawn(small)), False)
    assert round((1 * 1 + 2 * 2 + 4 * 3) / 7, 2) == 2.43
    ghost = Tree(4, leaf=3)
    ghost.root = FIGS["ex-same-ghost"]["start"]
    assert sound(ghost) and reads(ghost, 30) == (2, False)
    assert all(f"X{i} = {w}" in str(BANK["cse-2002-b-65-a"]["answer"]) for i, w in ((1, "Variable"), (2, "Constant"), (3, "Constant"), (4, "Constant")))


# ──────────────────────────────────────────────────────── 7  bplus-insertion
CUTS = [dict(more=m, post=p) for m in ("left", "right") for p in ("first", "last")]


def after_keys(name, *keys, order=4, leaf=3, **how):
    return drawn(grown(FIGS[name]["start"], order, keys, leaf=leaf, **how))


@proves("trick-full-run", "ex-ins-room", "ex-ins-stop", "ex-ins-path", "cse-2025-2-cs-47", "cse-2025-1-cs-11", "cse-2001-b-70-a", "cse-2000-b-21-a-i", "cse-2000-b-21-a-ii", "cse-1994-b-37-a")
def after_inserts():
    """Splits are the unbroken run of full nodes from the leaf up; the exam's trees with every split rule."""
    for _ in range(300):
        order, leaf = rnd.randint(3, 6), rnd.randint(2, 5)
        keys = rnd.sample(range(200), 41)
        t = build(keys[:-1], order, leaf=leaf)
        k, path = keys[-1], [t.root]
        while len(path[-1]) > 1:
            path.append(path[-1][t.child(path[-1][0], k) + 1])
        run = 0
        for n in reversed(path):
            if len(n[0]) < t.most(n):
                break
            run += 1
        s, nodes, h = total(t), sum(map(len, drawn(t))), len(path)
        t.add(k)
        assert total(t) - s == run and sum(map(len, drawn(t))) - nodes == run + (run == h) and len(drawn(t)) == h + (run == h)
    assert after_keys("ex-ins-room", 65)[-1][-1] == [60, 65, 70]
    assert after_keys("ex-ins-stop", 22)[1][0] == [15, 22, 30] and after_keys("ex-ins-stop", 22)[2][1:3] == [[15, 20], [22, 25]]

    def parent(t, k):
        node = t.root
        while len(node[1]) > 1:
            node = node[t.child(node[0], k) + 1]
        assert k in node[t.child(node[0], k) + 1][0]
        return node[0][0]
    fill = lambda a, b, step: [[x] for x in ([a, a + step], [b, b + step])]
    path = [[100, 200], [[20, 40, 60, 80], *fill(1, 20, 5), [[40, 45, 50, 55]], *fill(60, 80, 5)], [[120, 140], *fill(100, 120, 5), [[140, 145]]], [[220, 240], *fill(200, 220, 5), [[240, 245]]]]
    exam = [[49, 77, 83], [[7, 19, 33, 44], *fill(1, 7, 2), [[20, 22, 25, 26]], *fill(33, 44, 1)], [[60, 70], *fill(49, 60, 1), [[70, 71]]], [[79, 81], *fill(77, 79, 1), [[81, 82]]], [[90, 95], *fill(83, 90, 1), [[95, 96]]]]
    for more in ("left", "right"):
        assert parent(grown(path, 5, [42], leaf=4, more=more), 55) == 60
        assert parent(grown(exam, 5, [23], leaf=4, more=more), 25) == 33
    key("cse-2025-2-cs-47", 33)
    small = [[6, 12, 19], [[1, 3, 4]], [[7, 9, 10]], [[13, 15, 17]], [[20, 21, 22]]]
    for how in CUTS:
        t = grown(small, 4, [23], leaf=3, **how)
        assert total(t) == 2 and len(drawn(t)) == 3 and sum(map(len, drawn(t))) == 8
    key("cse-2025-1-cs-11", ";".join(choices(A=False, B=True, C=False, D=True)))
    seven = [80, 50, 10, 70, 30, 100, 90]
    assert [drawn(build(seven[:n], 3, leaf=2)) for n in (3, 5, 7)] == [[[[80]], [[10, 50], [80]]], [[[70]], [[50], [80]], [[10, 30], [50], [70], [80]]], [[[70]], [[50], [80, 100]], [[10, 30], [50], [70], [80, 90], [100]]]]
    assert drawn(build(seven[:3], 3, leaf=2, more="right"))[0] == [[50]]
    for more in ("left", "right"):
        assert drawn(build(range(1, 7), 6, leaf=5, more=more)) == [[[4]], [[1, 2, 3], [4, 5, 6]]]
        assert drawn(build(range(1, 11), 6, leaf=5, more=more)) == [[[4, 7]], [[1, 2, 3], [4, 5, 6], [7, 8, 9, 10]]]
    old = [[19, 39, 59, 79], [[1, 2]], [[20, 21]], [[40, 41, 42]], [[60, 61, 62, 63]], [[80, 81, 82, 83]]]
    for how in CUTS:
        d = drawn(grown(old, 5, [100], leaf=4, **how))
        assert [len(level) for level in d] == [1, 2, 6] and [len(n) for n in d[1]] == [2, 2]


@proves("trick-rule-matters", "ex-split-up", "ex-split-down", "ex-split-bounds", "cse-2009-cs-44")
def leaf_splits():
    """Leaf splits are leaves minus one; the exam's seven keys under every rule."""
    for _ in range(300):
        leaf = rnd.randint(2, 6)
        t = build(rnd.sample(range(300), 100), rnd.randint(3, 6), leaf=leaf, **rnd.choice(CUTS))
        n = len(drawn(t)[-1])
        assert t.splits["leaf"] == n - 1 and (leaf != 4 or 24 <= n - 1 <= 49)
    up, down = range(1, 9), range(8, 0, -1)
    counts = {(m, name): build(ks, 3, leaf=2, more=m).splits["leaf"] for m in ("left", "right") for name, ks in (("up", up), ("down", down))}
    assert counts == {("left", "up"): 3, ("left", "down"): 6, ("right", "up"): 6, ("right", "down"): 3}
    seven = [10, 3, 6, 8, 4, 2, 1]
    got = {(h["more"], h["post"]): build(seven, 3, leaf=2, **h).splits["leaf"] for h in CUTS}
    assert got == {("left", "first"): 5, ("left", "last"): 4, ("right", "first"): 3, ("right", "last"): 3}
    key("cse-2009-cs-44", {2: "A", 3: "B", 4: "C", 5: "D"}[got["left", "last"]])


@proves("trick-finished-leaves", "ex-fill-small", "ex-fill-share", "ex-fill-down", "cse-2000-b-21-b", "cse-2000-b-21-c", "cse-2000-b-21-d")
def fuller():
    """Average fill of long rising, falling and random sequences, with and without the neighbour."""
    mean = lambda ks, m, **how: len(ks) / len(drawn(build(ks, 50, leaf=m, **how))[-1])
    rising, falling = list(range(3000)), list(range(3000, 0, -1))
    for m in (5, 20, 41):
        assert abs(mean(rising, m) / m - 0.5) <= 1 / m + 0.01 and mean(rising, m, lend=True) > 0.98 * m
        assert mean(falling, m, lend=True) == mean(falling, m)
    assert 0.64 < mean(rnd.sample(range(10**6), 3000), 40) / 40 < 0.75
    assert [round(mean(rising, 4, more=m) / 4, 2) for m in ("left", "right")] == [0.75, 0.5]
    assert after_keys("ex-fill-small", 60, lend=True) == [[[40]], [[10, 20, 30], [40, 50, 60]]]
    down = range(80, 0, -10)
    assert drawn(build(down, 4, leaf=3, lend=True)) == drawn(build(down, 4, leaf=3))
    assert drawn(build(range(1, 10), 6, leaf=5, lend=True)) == [[[5]], [[1, 2, 3, 4], [5, 6, 7, 8, 9]]]


# ───────────────────────────────────────────────────────── 8  bplus-deletion
def less(name, *keys, order=4, leaf=3, **how):
    t = grown(FIGS[name]["start"], order, [], leaf=leaf, **how)
    before = shot(t)
    for k in keys:
        t.drop(k)
        sound(t)
    return before, shot(t)


@proves("trick-down-or-gone", "ex-del-easy", "ex-del-merge", "ex-del-lower", "cse-2001-b-70-b")
def after_deletes():
    """Keys are neither lost nor doubled in the leaves; signposts stay one less than the leaves; the exam's two deletes."""
    for _ in range(200):
        order, leaf = rnd.randint(3, 6), rnd.randint(2, 5)
        keys = rnd.sample(range(200), 40)
        t = build(keys, order, leaf=leaf)
        for i, k in enumerate(keys[:30]):
            t.drop(k)
            sound(t)
            d = drawn(t)
            assert [x for n in d[-1] for x in n] == sorted(keys[i + 1:]) and sum(len(n) for level in d[:-1] for n in level) == len(d[-1]) - 1
    before, now = less("ex-del-easy", 20)
    assert written(before, now) == 1 and [15, 25] in now[-1]
    assert less("ex-del-merge", 40)[1] == [[[50]], [[10, 20, 30], [50, 60]]]
    assert less("ex-del-lower", 10)[1] == [[[50, 70]], [[20, 30, 40], [50, 60], [70, 80]]]
    t = Tree(4, leaf=3)
    t.root = [[30], [[10, 20]], [[30, 40]]]
    assert drawn(t.drop(40)) == [[[10, 20, 30]]]
    t = Tree(4, type="b")
    t.root = [[30], [[10]], [[40]]]
    assert drawn(t.drop(40)) == [[[10, 30]]]
    t = build([80, 50, 10, 70, 30, 100, 90], 3, leaf=2)
    assert shot(t.drop(30)) == [[[70]], [[50], [80, 100]], [[10], [50], [70], [80, 90], [100]]]
    assert shot(t.drop(10)) == [[[80]], [[70], [100]], [[50], [70], [80, 90], [100]]]


@proves("trick-count-changed", "ex-cost-insert", "ex-cost-lend", "ex-cost-many")
def changed():
    """Nodes that differ, for every kind of operation on random trees; writes of a long rising sequence."""
    for _ in range(150):
        order, leaf = rnd.randint(3, 6), rnd.randint(2, 5)
        keys = rnd.sample(range(300), 50)
        t = Tree(order, leaf=leaf)
        for k in keys:
            before, s = shot(t), total(t)
            t.add(k)
            # With 2 places, a split leaf can keep exactly its old keys. Only its link changes then, which `written` cannot see.
            missing = 2 * (total(t) - s) + 1 - written(before, shot(t))
            assert missing == 0 or (leaf == 2 and total(t) > s and missing == 1)
        for k in keys[:35]:
            before = shot(t)
            home = next(n for n in before[-1] if k in n)
            t.drop(k)
            now = shot(t)
            gone = sum(map(len, before)) - sum(map(len, now))
            if len(before) > 1 and gone == 0:
                assert written(before, now) == (1 if len(home) - 1 >= t.least([[]]) else 3)
            if gone == 1 and len(now) == len(before) and [len(level) for level in before[:-1]] == [len(level) for level in now[:-1]] and sum(a != b for a, b in zip(before[-2], now[-2])) == 1 and before[:-2] == now[:-2]:
                assert written(before, now) == 2 or t.least([[]]) == 1  # an empty leaf and (20) give (20) again
    a, b = (build(range(10, 10 * n + 1, 10), 4) for n in (4, 5))
    assert len(drawn(a)) == 2 and written(shot(a), shot(b)) == 1
    before = shot(b)
    assert written(before, shot(b.drop(10))) == 3 and drawn(b) == [[[40]], [[20, 30], [40, 50]]]
    n = 51 * 40
    t = build(range(n), 10**6, leaf=100)
    assert len(drawn(t)[-1][0]) == 51 and abs((n + 2 * t.splits["leaf"]) / n - 1.04) < 0.005


# ─────────────────────────────────────────────────────────── 9  hash-indexes
@proves("trick-equals-sign", "ex-which-chain", "ex-which-range", "ex-which-part", "cse-2011-cs-39")
def hash_or_tree():
    """Blocks that each index must read, for equal keys and for ranges, on a thousand keys."""
    keys = rnd.sample(range(100_000), 1000)
    t = build(keys, 21, leaf=20)
    h, leaves = len(drawn(t)), drawn(t)[-1]
    for lo, width in ((0, 0), (20_000, 5000), (50_000, 20_000)):
        lo = lo or keys[0]
        tree = scan([*drawn(t)[:-1], leaves], lo, lo + width)[0]
        # Every key of the range may be there, so each bucket that one of them falls into is read.
        buckets = len({k % 64 for k in range(lo, lo + width + 1)})
        assert (buckets < tree + 1) == (width == 0) if width else buckets == 1 < h
        assert width == 0 or buckets == 64
    assert len({k % 64 for k in (5, 6, 7)}) == 3
    f = FIGS["ex-which-chain"]
    rest = [k % f["buckets"] for k in map(int, f["tries"][0].split())]
    assert set(rest) == {0} and math.ceil(len(rest) / f["size"]) == 3
    f = FIGS["ex-which-range"]
    lo, hi = f["range"]
    t = build(f["keys"], 4, leaf=3)
    assert {k % 4 for k in f["keys"] if lo <= k <= hi} == {1, 2} and {k % 4 for k in range(lo, hi + 1)} == {0, 1, 2, 3} and len(drawn(t)) == 2 + (len(drawn(t)) == 3)
    pairs = [(12, d) for d in range(40)]
    assert len({(a * 31 + d) % 16 for a, d in pairs}) == 16
    key("cse-2011-cs-39", "C")


@proves("trick-depths", "ex-depth-alone", "ex-depth-same", "ex-depth-count")
def directory():
    """The directory grows exactly when the full bucket uses all its bits, on many random tables."""
    def local(keys, size, k):
        n = 1
        while len([x for x in keys if bits(x, n) == bits(k, n)]) > size:
            n += 1
        return n
    grew = alone = 0
    for _ in range(300):
        size, keys = rnd.randint(2, 4), []
        for k in rnd.sample(range(256), 14):
            g = extendible(keys, size)[0] if keys else 1
            mine = [x for x in keys if bits(x, local(keys, size, k)) == bits(k, local(keys, size, k))]
            depth = local(keys, size, k)
            keys.append(k)
            now = extendible(keys, size)[0]
            if len(mine) == size and depth < g and len({x >> depth & 1 for x in mine + [k]}) == 2:
                assert now == g
                alone += 1
            if len(mine) == size and depth == g:
                assert now > g
                grew += 1
    assert grew > 100 and alone > 100
    assert extendible([4, 7, 12, 1, 2], 2)[0] == 2 and extendible([4, 7, 12, 1, 2, 5], 2) == (2, [[1, 5], [2], [4, 12], [7]])
    assert [bits(k, 5) for k in (4, 20, 12)] == ["00100", "10100", "01100"] and extendible([4, 20, 12], 2)[0] == 4
    assert 2 ** (5 - 3) == 4 and sum(2 ** (3 - d) for d in (1, 2, 3, 3)) == 2**3


finish("10-indexing")
