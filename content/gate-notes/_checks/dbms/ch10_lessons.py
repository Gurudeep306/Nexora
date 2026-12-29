"""Chapter 10: what the lessons and figures say, worked out again (_lib_btree.py, _lib_hash.py, _lib_storage.py)."""
import json
import math

from _figs10 import BLOCK, ENTRY, FIGS, KEYS12, MIXED, RECORD, BOOKINGS, FILE, PEOPLE
from _lib_btree import Tree, btree_order, build, drawn, inner_order, leaf_order, sound, tower
from _lib_storage import lay, worst_halvings

FIGS.check()


def cut(rows, per):
    return [rows[i:i + per] for i in range(0, len(rows), per)]


# ── index-kinds ─────────────────────────────────────────────────────────────
assert lay(BOOKINGS, RECORD, BLOCK) == 200_000 and BLOCK // RECORD == 20
assert len(FILE) == 8 and sum(r[1] == 29205 for r in FILE) == 2 and [r[0] for r in PEOPLE if r[1] == "Ravi Kumar"] == [2, 6]
assert sorted(MIXED) == KEYS12 and 400 / 20 == 20 and BOOKINGS / 20 == 200_000
rice = {1: ("Rice", 60), 2: ("Oil", 140), 3: ("Salt", 20), 4: ("Dal", 90)}
names, prices = zip(*[rice[i] for i in (4, 2, 1, 3)])
assert list(names) == sorted(names) and prices[:3] == (90, 140, 60)


# ── index-sizes ─────────────────────────────────────────────────────────────
def stack(entries, fan):
    """Blocks of each level: the entries are really dealt out, block after block."""
    out = []
    while not out or out[-1] > 1:
        out.append(len(cut(range(entries), fan)))
        entries = out[-1]
    return out


assert BLOCK // ENTRY == 256 and stack(200_000, 256) == [782, 4, 1] and stack(BOOKINGS, 256) == [15625, 62, 1]
f = FIGS["levels"]
assert len(f["keys"]) == 18 and stack(9, f["fan"]) == [3, 1]
assert lay(60000, 100, 1024) == 6000 and stack(6000, 1024 // 16) == [94, 2, 1] and 94 + 2 + 1 == 97
assert lay(30000, 128, 1024) == 3750 and worst_halvings(3750) == 12 and stack(3750, 64)[0] == 59 and worst_halvings(59) + 1 == 7
a = FIGS["ask-blocks"]
d = a["data"]
right = sum(stack(lay(d["records"], d["record"], d["block"]), d["block"] // d["entry"]))
assert d["block"] // d["record"] == 8 and d["block"] // d["entry"] == 40 and right == 39 and "39" in a["options"]


# ── b-trees ─────────────────────────────────────────────────────────────────
def b(order, keys, **how):
    return build(keys, order, type="b", **how)


def grown(start, order, keys, **how):
    """A tree that is written down, and keys that go in."""
    t = Tree(order, **how)
    t.root = json.loads(json.dumps(start))
    sound(t)
    for k in keys:
        t.add(k)
    return t


t = b(3, range(1, 8))
assert t.splits == {"leaf": 3, "inner": 1} and len(drawn(t)) == 3
f = FIGS["b-after"]
t = grown(f["start"], 3, [45, 25], type="b")
assert drawn(t)[:2] == [[[30, 60]], [[20], [45], [80]]]
assert btree_order(1024, 12, 6, 8) == 40 and 40 * 6 + 39 * 20 == 1020
for name in ("b-search", "b-remove"):
    grown(FIGS[name]["start"], 4, [], type="b")


def fewest(order, levels):
    """Keys of the thinnest B-tree: its nodes counted level by level."""
    least = -(-order // 2)
    keys, nodes = 1, 2
    for _ in range(levels - 1):
        keys, nodes = keys + nodes * (least - 1), nodes * least
    return keys


def most(order, levels):
    return sum(order**i * (order - 1) for i in range(levels))


assert (fewest(5, 3), most(5, 3)) == (17, 124)

# ── b-tree-deletion ─────────────────────────────────────────────────────────
def without(start, order, *keys, **how):
    t = grown(start, order, [], type="b", **how)
    for k in keys:
        t.drop(k)
        sound(t)
    return drawn(t)


f = FIGS["b-remove"]
assert f["start"][1][0] == [20] and f["tries"] == ["10"]
assert without(FIGS["b-lower"]["start"], 3, 70) == [[[20, 40]], [[10], [30], [50, 60]]]
start = [[40], [[10, 20, 30]], [[50, 60, 70]]]
assert without(start, 5, 40) == [[[50]], [[10, 20, 30], [60, 70]]] and without(start, 5, 40, heir="previous")[0] == [[30]]
for name in ("b-delete",):
    for tries in FIGS[name]["tries"]:
        without(FIGS[name]["start"], 5, *map(int, tries.split()))
# The task under the lab can be solved: an insert that writes 5 blocks, then deletes that make the tree lower.
t = b(3, range(1, 7))
s = sum(t.splits.values())
t.add(7)
assert 2 * (sum(t.splits.values()) - s) + 1 == 5 and len(drawn(t)) == 3
assert len(drawn(t.drop(7).drop(5))) == 2

# ── bplus-trees ─────────────────────────────────────────────────────────────
assert inner_order(BLOCK, 8, 8) == 256 and leaf_order(BLOCK, 8, 8, 8) == 255
assert 2**20 > 1_000_000 > 2**19 and 256 * 255 == 65_280 < 1_000_000 < 256**2 * 255 == 16_711_680
full = Tree(4, leaf=3)
full.root = FIGS["full"]["start"]
sound(full)
assert drawn(full)[0] == [[45]] and 45 in drawn(full)[-1][3]
keys = [k for n in drawn(full)[-1] for k in n]
f = FIGS["bp-chain"]
assert [k for k in keys if f["from"] <= k <= f["to"]] == [15, 20, 25, 30, 40] and keys == sorted(keys)
assert -(-256 // 2) == 128 and -(-255 // 2) == 128

# ── bplus-search ────────────────────────────────────────────────────────────
assert tower(BOOKINGS, 255, 256) == [15687, 62, 1] and 256 * 255 == 65_280 and 256**3 * 255 > 4 * 10**9
assert tower(20_000, 255, 256) == [79, 1]
assert all(35 not in n for n in drawn(full)[-1]) and FIGS["bp-miss"]["find"] == 35
assert -(-1000 // 255) == 4 and 1000 % 255 != 0

# ── bplus-insertion ─────────────────────────────────────────────────────────
assert drawn(build([10, 20, 30, 40], 4, leaf=3)) == [[[30]], [[10, 20], [30, 40]]]
t = grown(FIGS["bp-move"]["start"], 4, [100], leaf=3)
assert drawn(t)[:2] == [[[70]], [[30, 50], [90]]]
assert drawn(build([5, 10, 15, 20, 25], 4, leaf=3)) == [[[15]], [[5, 10], [15, 20, 25]]]
assert build(range(1, 11), 4, leaf=3).splits["leaf"] == 4 and drawn(build(range(1, 11), 4, leaf=3))[-1][0] == [1, 2]
assert [len(drawn(build(range(1000), 50, leaf=10, lend=x))[-1]) for x in (False, True)] == [166, 100]

# ── bplus-deletion ──────────────────────────────────────────────────────────
def rest(name, *keys):
    t = grown(FIGS[name]["start"], 4, [], leaf=3)
    for k in keys:
        t.drop(k)
        sound(t)
    return drawn(t)


assert rest("bp-ghost", 45)[0] == [[45]] and [50, 55] in rest("bp-ghost", 45)[-1]
assert rest("bp-lend", 40)[1][0] == [15, 25] and rest("bp-lend", 40)[-1][1:3] == [[15, 20], [25, 30]]
assert rest("remove", 70)[-1][-2:] == [[45, 50], [55, 60]] and rest("remove", 70)[1][1] == [55]
heights = [len(rest("remove", *map(int, tries.split()))) for tries in FIGS["remove"]["tries"]]
assert 2 in heights and 3 in heights, heights

# ── hash-indexes ────────────────────────────────────────────────────────────
from _lib_hash import extendible  # noqa: E402

assert tower(BOOKINGS, 255, 256) == [15687, 62, 1]
assert {k % 4 for k in (4, 8, 12)} == {0}
assert extendible([4, 12, 2, 7, 1], 2) == (2, [[1, 7], [2], [4, 12]])
assert extendible([4, 12, 7, 1, 8], 2) == (3, [[1, 7], [4, 12], [8]]) and 2 ** (3 - 1) == 4
