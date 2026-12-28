"""Chapter 15: what the lessons and figures say, counted by placing keys, voting, asking copies, filling files and adding up cubes (_lib_beyond.py)."""
from _figs15 import AMOUNT, CUBE, FIGS, KEYS, LSM, RING, RING_KEYS, SALES, UP, WRITES
from _lib_beyond import Lsm, blocks_for, cube, moved, owner_on_ring, quorum_survives, reads_see_writes, writes_meet

FIGS.check()

# ── distributed ─────────────────────────────────────────────────────────────
by_range = lambda keys, ends: [sum(k > e for e in ends) for k in keys]  # noqa: E731
f = FIGS["place"]
assert moved(by_range(KEYS, f["ends"]), by_range(KEYS, f["more"])) == 2
assert moved([k % 3 for k in KEYS], [k % 4 for k in KEYS]) == 9
inside = [k for k in KEYS if f["range"][0] <= k <= f["range"][1]]
assert len(set(by_range(inside, f["ends"]))) == 1 and len({k % 3 for k in inside}) == 3  # a range: one machine, or everybody
assert sum(k % 3 != k % 4 for k in range(1, 13)) == 9 and [k for k in range(1, 13) if k % 3 == k % 4] == [1, 2, 12]
many = range(100_000)
assert abs(sum(k % 4 != k % 5 for k in many) / len(many) - 4 / 5) < 1e-3  # m / (m + 1)
ring = {m["id"]: m["at"] for m in RING}
before = [owner_on_ring(k, ring, 100) for k in RING_KEYS]
assert moved(before, [owner_on_ring(k, {**ring, "M4": 40}, 100) for k in RING_KEYS]) == 2
gone = [owner_on_ring(k, {k2: v for k2, v in ring.items() if k2 != "M2"}, 100) for k in RING_KEYS]
assert {(a, b) for a, b in zip(before, gone) if a != b} == {("M2", "M3")}
for n in range(1, 7):
    for a in range(1, n + 1):
        assert writes_meet(n, a) == (2 * a > n) and quorum_survives(n, a) == n - a
        assert all(reads_see_writes(n, r, a) == (r + a > n) for r in range(1, n + 1))
assert not reads_see_writes(5, 3, 2) and reads_see_writes(5, 4, 2)

# ── nosql ───────────────────────────────────────────────────────────────────
orders = FIGS["embed"]["orders"]
inside_doc, apart = dict(read=1, write=orders), dict(read=2, write=1)
assert (inside_doc, apart) == (dict(read=1, write=4), dict(read=2, write=1))


def rings(start, edges):
    """How many lines lead to each point, going one ring further at a time."""
    far, ring = {start: 0}, [start]
    while ring:
        ring = [y for x in ring for e in edges if x in e for y in e if y != x and y not in far and not far.update({y: far[x] + 1})]
    return far


assert rings("Asha", FIGS["hops"]["edges"])["Zoya"] == 3

# ── lsm-and-columns ─────────────────────────────────────────────────────────
u = FIGS["updates"]
home, end = {k // u["per"] for k in u["keys"]}, {i // u["per"] for i in range(len(u["keys"]))}
assert (len(home), len(end)) == (8, 2) and u["per"] - 1 == 3
t = Lsm(LSM["size"], LSM["files"])
for k, v in WRITES:
    t.put(k, v)
assert all(t.right(k) for k in range(12))
t = Lsm(3, 99)
for k in (4, 1, 6, 2, 4, 8, 9, 5):
    t.put(k, "v")
assert [sorted(x) for x in t.level0] == [[2, 4, 8], [1, 4, 6]] and sorted(t.memory) == [5, 9] and [t.get(k)[0] for k in (4, 6, 7)] == [1, 2, 2]
assert -(-len(SALES) // 4) == 2  # one column of eight sales, four values in a block
s = FIGS["scan"]
assert blocks_for(s["rows"], [s["width"]] * s["cols"], s["block"]) == 1961 and 3 * blocks_for(s["rows"], [s["width"]], s["block"]) == 294

# ── warehouses ──────────────────────────────────────────────────────────────
facts = [((c, m, i), v) for (i, c, m), v in AMOUNT.items()]
sums = cube(facts, 3)
assert len(sums) == 8 and sums[()] == {(): 960} and len(sums[(0, 1, 2)]) == 24
assert len({(UP[c], m, i) for (c, m, i), _ in facts}) == 12
sizes = [len(d["values"]) for d in CUBE["dims"]]
assert sum(map(len, sums.values())) == (sizes[0] + 1) * (sizes[1] + 1) * (sizes[2] + 1)
all_of = cube([((y, c, i), 1) for y in range(3) for c in range(4) for i in range(5)], 3)
assert sum(map(len, all_of.values())) == 120 and sum(len(all_of[tuple(range(k))]) for k in range(4)) == 76
