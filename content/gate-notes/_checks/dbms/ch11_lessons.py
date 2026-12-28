"""Chapter 11: what the lessons and figures say, counted by running loops, sorts and joins (_lib_cost.py) and the college's rows."""
from _figs11 import ENROLLED, FIGS, STUDENT
from _lib_cost import all_trees, best_middle, block_loop, external_sort, hash_join, index_loop, join_count, merge_join, middle, select_count, size_of, tuple_loop
from college import rows

FIGS.check()
one = lambda b: [[0]] * b  # noqa: E731  a file of b blocks with one record in each
passes = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731  the runs after each pass
even_file = lambda t: [[0] * (t["n"] // t["b"])] * t["b"]  # noqa: E731


def join(a, b, on):
    return [{**x, **{k: v for k, v in y.items() if k not in x}} for x in a for y in b if x[on] == y[on] is not None]


# ── life-of-a-query ─────────────────────────────────────────────────────────
E, S, C = rows("enrolled"), rows("student"), rows("course")
asha = [e for e in E if e["roll"] == 1 and e["marks"] > 80]
assert len(join(E, C, "course_id")) == len(E) == 12 and len(asha) == 2 == len(join(asha, C, "course_id"))

# ── estimating-sizes ────────────────────────────────────────────────────────
a, na = select_count(1, 10, lambda x: x > 6)
b, nb = select_count(1, 5, lambda x: x == 2)
cells = sum(1 for x in range(1, 11) for y in range(1, 6) if x > 6 or y == 2)
assert (a, na, b, nb, cells) == (4, 10, 1, 5, 26) and 1000 * cells // 50 == 520
assert join_count(120, 60, 6, 4) == 1200 and 120 * 60 // max(6, 4) == 1200

# ── external-sorting ────────────────────────────────────────────────────────
assert passes(100, 5) == [20, 5, 2, 1] and external_sort(one(100), 5)[1] == 800
f = FIGS["sort"]
counts, _, done = external_sort(f["blocks"], 3)
assert done == sorted(x for block in f["blocks"] for x in block) and len(counts) > len(external_sort(f["blocks"], 4)[0])

# ── nested-loop-joins ───────────────────────────────────────────────────────
r, s = even_file(STUDENT), even_file(ENROLLED)
assert tuple_loop([[0] * 30] * 2, one(400)) == 2 + 60 * 400  # the loop itself, on a small part of student
assert (200 + 6000 * 400, block_loop(200, 400), block_loop(200, 400, 22)) == (2_400_200, 80_200, 4200)
assert index_loop(r, 4) == 24_200 and sum(map(len, r)) == 6000 and sum(map(len, s)) == 24_000
assert block_loop(200, 400, 202) == 600  # r fits into M - 2 frames: both are read once

# ── sort-hash-joins ─────────────────────────────────────────────────────────
assert (block_loop(200, 400, 22), merge_join(200, 400, 22), hash_join(200, 400, 22)) == (4200, 3000, 1800)
assert merge_join(200, 400, 22, True, True) == 600 and len(passes(200, 22)) == len(passes(400, 22)) == 2 and passes(200, 22)[0] == 10 and passes(400, 22)[0] == 19
f = FIGS["fingers"]
assert sum(x == y for x in f["left"] for y in f["right"]) == 3
# Any hash function keeps equal values together, and x < y can lie in two buckets.
f = FIGS["buckets"]
pairs = {(x, y) for x in f["left"] for y in f["right"] if x == y}
assert pairs == {(x, y) for i in range(3) for x in f["left"] for y in f["right"] if x % 3 == y % 3 == i and x == y} and any(x < y and x % 3 != y % 3 for x in f["left"] for y in f["right"])

# ── optimisation ────────────────────────────────────────────────────────────
assert len(C) * len(E) == 72 and len(join(C, E, "course_id")) == 12
good = [e for e in E if e["marks"] is not None and e["marks"] > 85]
cs = [c for c in C if c["dept_id"] == "CS"]
late = [x["title"] for x in join(C, E, "course_id") if x["marks"] is not None and x["marks"] > 85 and x["dept_id"] == "CS"]
assert (len(good), len(cs)) == (5, 3) and sorted(late) == sorted(x["title"] for x in join(cs, good, "course_id")) and len(late) == 5
rows_, share = dict(S=100, E=1000, C=2), dict(ES=0.01, CE=0.05)
assert [size_of(tuple(p), rows_, share) for p in ("SE", "CE", "SC")] == [1000, 100, 200] and best_middle(rows_, share) == 100
assert len({size_of(t, rows_, share) for t in all_trees(rows_)}) == 1  # the final result is the same for every order
assert min(middle(t, rows_, share) for t in all_trees(rows_)) == 100
trees = list(all_trees("ABCD"))
deep = [t for t in trees if all(isinstance(x[1], str) for x in (t, t[0], t[0][0]) if not isinstance(x, str))]
assert (len(trees), len(deep)) == (120, 24)
print("chapter 11: figures and open examples agree with what was counted")
