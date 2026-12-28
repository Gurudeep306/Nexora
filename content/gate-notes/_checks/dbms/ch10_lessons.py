"""Chapter 10: what the lessons and figures say, worked out again (_lib_btree.py, _lib_hash.py, _lib_storage.py)."""
import json
import math

from _figs10 import BLOCK, ENTRY, FIGS, KEYS12, MIXED, RECORD, ROWS, STUDENTS
from _lib_btree import Tree, btree_order, build, drawn, inner_order, leaf_order, sound
from _lib_storage import lay, worst_halvings

FIGS.check()


def cut(rows, per):
    return [rows[i:i + per] for i in range(0, len(rows), per)]


# ── index-kinds ─────────────────────────────────────────────────────────────
assert lay(STUDENTS, RECORD, BLOCK) == 1000 and BLOCK // RECORD == 20
assert sum(r[1] == "Ravi" for r in ROWS) == 2
assert sorted(MIXED) == KEYS12 and 400 / 20 == 20 and STUDENTS / 20 == 1000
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


assert BLOCK // ENTRY == 256 and stack(1000, 256) == [4, 1] and stack(STUDENTS, 256) == [79, 1]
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
