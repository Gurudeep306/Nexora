"""The answers of chapter 10's own practice questions, worked out from the words of each question."""
import math

from _lib_btree import Tree, btree_order, build, drawn, inner_order, leaf_order, sound, tower
from _lib_hash import extendible
from _lib_storage import lay, worst_halvings
from _practice import all_answered, answer, choices, near

P = "nx-dbms-10-"
# ── index-kinds ─────────────────────────────────────────────────────────────
answer(P + "01-q01", "A")
answer(P + "01-q02", 600 - math.ceil(600 / 40))
answer(P + "01-q03", choices(A=True, B=False, C=True, D=False))
answer(P + "01-q04", "C")
towns = {1: ("Pune", 7, 30), 2: ("Agra", 9, 10), 3: ("Kochi", 4, 20), 4: ("Delhi", 2, 40)}
fits = [c for c in range(3) if (col := [towns[i][c] for i in (4, 3, 1, 2)]) == sorted(col)]
assert len(fits) == 1
answer(P + "01-q05", "ABC"[fits[0]])
people = {1: (1, "Zoya"), 2: (3, "Omar"), 3: (2, "Asha"), 4: (1, "Kiran")}
answer(P + "01-q06", {"1432": "A", "4132": "B", "3421": "C", "4123": "D"}["".join(map(str, sorted(people, key=people.get)))])

# ── index-sizes ─────────────────────────────────────────────────────────────
def stack(entries, fan):
    out = [math.ceil(entries / fan)]
    while out[-1] > 1:
        out.append(math.ceil(out[-1] / fan))
    return out


answer(P + "02-q01", stack(80_000, 2048 // 32)[0])
answer(P + "02-q02", sum(stack(9000, 50)))
first = lambda key=12, block=1200, record=100, dense=False: stack(100_000 if dense else lay(100_000, record, block), block // (key + 8))[0]
assert 1200 // 100 == 12
answer(P + "02-q03", choices(A=first(key=6) < first(), B=first(block=2400) < first(), C=first(record=60) < first(), D=first(dense=True) < first()))
answer(P + "02-q04", worst_halvings(stack(lay(40_000, 250, 1000), 1000 // 20)[0]) + 1)
answer(P + "02-q05", {3: "A", 4: "B", 7: "C", 21: "D"}[len(stack(10**6, 100)) + 1])

# ── b-trees ─────────────────────────────────────────────────────────────────
def fewest(order, levels):
    least = -(-order // 2)
    keys, nodes = 1, 2
    for _ in range(levels - 1):
        keys, nodes = keys + nodes * (least - 1), nodes * least
    return keys


answer(P + "03-q01", sum(build(range(10, 100, 10), 3, type="b").splits.values()))
t = Tree(3, type="b")
for k in (10, 20, 30, 40, 50, 60, 70):
    t.add(k)
assert len(drawn(t)) == 3
answer(P + "03-q02", {4: "A", 5: "B", 6: "C", 7: "D"}[2 * 3 + 1])
t = Tree(3, type="b")
t.root = [[40], [[10, 30]], [[50, 70]]]
t.add(60).add(20)
assert drawn(t)[:2] == [[[40]], [[20], [60]]]
answer(P + "03-q03", "C")
answer(P + "03-q04", btree_order(2048, 16, 8, 8))
answer(P + "03-q05", fewest(7, 4))
answer(P + "03-q06", choices(**{o: fewest(5, h) <= 100 <= 5**h - 1 for o, h in zip("ABCD", (2, 3, 4, 5))}))

# ── b-tree-deletion ─────────────────────────────────────────────────────────
def shrunk(start, order, k):
    t = Tree(order, type="b")
    t.root = start
    return drawn(t.drop(k))


answer(P + "04-q01", {40: "A", 50: "B", 70: "C", 30: "D"}[shrunk([[50], [[20, 30, 40]], [[60, 70]]], 5, 60)[0][0][0]])
answer(P + "04-q02", -(-12 // 2) - 1)
merged = shrunk([[30, 60], [[10, 20]], [[40, 50]], [[70, 80]]], 5, 10)
assert merged == [[[60]], [[20, 30, 40, 50], [70, 80]]]
answer(P + "04-q03", choices(A=30 in merged[1][0], B=len(merged[0][0]) == 1, C=len(merged) < 2, D=True))
t, most = Tree(3, type="b"), 0
for k in range(1, 16):
    before, s = {tuple(n) for level in drawn(t) for n in level}, sum(t.splits.values())
    t.add(k)
    if sum(t.splits.values()) - s == 3:
        most = len({tuple(n) for level in drawn(t) for n in level} - before)
answer(P + "04-q04", most)
old = {(30, 60), (10, 20), (40, 50), (70, 80)}
answer(P + "04-q05", 3 + len({tuple(n) for level in merged for n in level} - old))

# ── bplus-trees ─────────────────────────────────────────────────────────────
answer(P + "05-q01", inner_order(2048, 14, 6))
base = dict(block=2048, key=14, ptr=6, rec=10)
order = lambda **new: (lambda s: inner_order(s["block"], s["key"], s["ptr"]))({**base, **new})
same = [o for o, new in dict(A=dict(key=20), B=dict(block=4096), C=dict(rec=20), D=dict(ptr=4)).items() if order(**new) == order()]
answer(P + "05-q02", same[0])
assert len(same) == 1
answer(P + "05-q03", leaf_order(1200, 14, 6, 10))
t = build(range(10, 110, 10), 4, leaf=3)
levels = drawn(t)
assert len(levels) == 3
in_leaves = {k for n in levels[-1] for k in n}
answer(P + "05-q04", choices(A=in_leaves == set(range(10, 110, 10)), B=bool(in_leaves & {k for level in levels[:-1] for n in level for k in n}), C=False, D=True))
assert inner_order(4096, 8, 8) > btree_order(4096, 8, 8, 8)
answer(P + "05-q05", "A")
answer(P + "05-q06", Tree(9, leaf=63).least([[]]))
t = Tree(6, leaf=4)
answer(P + "05-q07", choices(A=2 >= t.least([[], []]), B=1 >= t.least([[], []]), C=2 >= t.least([[]]), D=1 >= t.least([[]])))

# ── bplus-search ────────────────────────────────────────────────────────────
answer(P + "06-q01", len(tower(2_000_000, 100, 100)) + 1)
answer(P + "06-q02", {200: "C", 2: "B", 200**3: "D"}[(200**3 * 50) // (200**2 * 50)])
t = build(range(400), 5, leaf=4)
i = drawn(t)
assert len(i[-1]) - sum(len(n) for level in i[:-1] for n in level) == 1
answer(P + "06-q03", 149 + 1)
row, seen = [list(range(s, s + 20)) for s in range(0, 400, 20)], 0
for leaf in row[3:]:
    seen += 1
    if leaf[-1] > 60 + 89:
        break
answer(P + "06-q04", 4 + seen - 1)
answer(P + "06-q05", choices(A=False, B=True, C=True, D=True))

# ── bplus-insertion ─────────────────────────────────────────────────────────
def grown(start, order, leaf, k, **how):
    t = Tree(order, leaf=leaf, **how)
    t.root = start
    return drawn(t.add(k))


d = grown([[20, 40, 60], [[5, 10, 15]], [[20, 30]], [[40, 50]], [[60, 70, 80]]], 4, 3, 90)
answer(P + "07-q01", {60: "A", 80: "B", 40: "C"}[d[0][0][0]])
d = grown([[80], [[20, 40], [[10, 15]], [[30, 35]], [[40, 45]]], [[90], [[80, 85]], [[90, 95]]]], 3, 2, 32)
assert d == [[[35, 80]], [[20], [40], [90]], [[10, 15], [30, 32], [35], [40, 45], [80, 85], [90, 95]]]
answer(P + "07-q02", choices(A=any(35 in n for n in d[2]), B=any(35 in n for n in d[1]), C=35 in d[0][0], D=False))
answer(P + "07-q03", build(range(1, 21), 5, leaf=4).splits["leaf"])
answer(P + "07-q04", {(50,): "A", (60,): "B", (70,): "C", (50, 70): "D"}[tuple(grown([[50], [[10, 20, 30]], [[50, 60, 70, 80]]], 5, 4, 90, lend=True)[0][0])])
answer(P + "07-q05", len(drawn(build(range(1, 901), 10, leaf=9, lend=True))[-1]))

# ── bplus-deletion ──────────────────────────────────────────────────────────
def fewer(start, k, order=4, leaf=3):
    t = Tree(order, leaf=leaf)
    t.root = start
    return t.drop(k)


t = fewer([[30], [[10, 20]], [[30, 40, 50]]], 30)
stays = sound(t) and drawn(t)[0] == [[30]]
answer(P + "08-q01", choices(A=stays, B=len(drawn(t)) == 2 and 30 not in drawn(t)[-1][1], C=not stays, D=35 in drawn(t.add(35))[-1][1]))
answer(P + "08-q02", {(15, 40): "A", (20, 40): "B", (40,): "C", (10, 40): "D"}[tuple(drawn(fewer([[20, 40], [[5, 10, 15]], [[20, 30]], [[40, 50]]], 30))[0][0])])
thin = lambda k: drawn(fewer([[50], [[30], [[10, 20]], [[30, 40]]], [[70], [[50, 60]], [[70, 80]]]], k))
answer(P + "08-q03", sum(map(len, thin(80))))
assert thin(80)[0] == [[30, 50]]
answer(P + "08-q04", "A")
answer(P + "08-q05", (4 + 1) + 3)

# ── hash-indexes ────────────────────────────────────────────────────────────
answer(P + "09-q01", choices(A=True, B=False, C=True, D=False))
answer(P + "09-q02", math.ceil(400_000 / 1000 / 100))
answer(P + "09-q03", 2**6 // 2**4)
answer(P + "09-q04", "A" if 3 < 5 else "B")
answer(P + "09-q05", 2 ** extendible([6, 2, 10, 14], 2)[0])

all_answered(P)
