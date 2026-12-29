"""Chapter 11: what the lessons and figures say, counted by running loops, sorts and joins (_lib_cost.py) and the rows of the train bookings."""
from _figs11 import BOOKING, FIGS, PASSENGER
from _lib_cost import all_trees, best_middle, block_loop, external_sort, index_loop, join_count, middle, one_plan, select_count, size_of, tuple_loop
from railway import rows

FIGS.check()
one = lambda b: [[0]] * b  # noqa: E731  a file of b blocks with one record in each
passes = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731  the runs after each pass
even_file = lambda t: [[0] * (t["n"] // t["b"])] * t["b"]  # noqa: E731


def join(a, b, on):
    return [{**x, **{k: v for k, v in y.items() if k not in x}} for x in a for y in b if x[on] == y[on] is not None]


# ── estimating-sizes ────────────────────────────────────────────────────────
a, na = select_count(1, 10, lambda x: x > 6)
b, nb = select_count(1, 5, lambda x: x == 2)
cells = sum(1 for x in range(1, 11) for y in range(1, 6) if x > 6 or y == 2)
assert (a, na, b, nb, cells) == (4, 10, 1, 5, 26) and 1000 * cells // 50 == 520
assert join_count(120, 60, 6, 4) == 1200 and 120 * 60 // max(6, 4) == 1200

# ── nested-loop-joins ───────────────────────────────────────────────────────
r, s = even_file(PASSENGER), even_file(BOOKING)
assert tuple_loop([[0] * 30] * 2, one(400)) == 2 + 60 * 400  # the loop itself, on a small part of passenger
assert (200 + 6000 * 400, block_loop(200, 400), block_loop(200, 400, 22)) == (2_400_200, 80_200, 4200)
assert index_loop(r, 4) == 24_200 and sum(map(len, r)) == 6000 and sum(map(len, s)) == 24_000
assert block_loop(200, 400, 202) == 600  # r fits into M - 2 frames: both are read once

# ── optimisation ────────────────────────────────────────────────────────────
B, P, T = rows("booking"), rows("passenger"), rows("train")
assert len(B) * len(T) == 78 and len(join(B, T, "train_no")) == len(join(B, P, "pid")) == 13
seat, delhi = [b for b in B if b["seat_no"] == "C1-12"], [t for t in T if t["from_code"] == "NDLS"]
late = [x["name"] for x in join(B, T, "train_no") if x["seat_no"] == "C1-12" and x["from_code"] == "NDLS"]
assert (len(seat), len(delhi), len(late)) == (3, 3, 2) and sorted(late) == sorted(x["name"] for x in join(seat, delhi, "train_no"))
assert len(join([p for p in P if p["name"] == "Asha Verma"], B, "pid")) == 3
on_train = [x["name"] for x in join(P, [b for b in B if b["train_no"] == 29101], "pid")]
assert len(on_train) == 4 and on_train.count("Ravi Kumar") == 2 and len({b["pid"] for b in B if b["train_no"] == 29101}) == 4
rows_, share = dict(P=100, B=1000, T=2), dict(BP=0.01, BT=0.05)
assert [size_of(tuple(p), rows_, share) for p in ("PB", "TB", "PT")] == [1000, 100, 200] and best_middle(rows_, share) == 100
assert len({size_of(t, rows_, share) for t in all_trees(rows_)}) == 1  # the final result is the same for every order
assert min(middle(t, rows_, share) for t in all_trees(rows_)) == 100
# The three tasks of the cost lab, and that the figure does not open on a solution
p, b = (PASSENGER["n"], PASSENGER["b"]), (BOOKING["n"], BOOKING["b"])
read = lambda values, push, outer, way, m: one_plan(p, b, (3, 4), values, push, outer, way, m)[0]  # noqa: E731
assert read(20, False, "s", "loop", 3) == 80_400 and read(20, False, "r", "loop", 22) == 4200 and read(20, True, "r", "loop", 22) == 600
assert read(100, True, "r", "index", 22) == 440 < min(read(100, push, outer, "loop", 22) for push in (True, False) for outer in "rs")
assert read(20, True, "s", "loop", 22) == read(20, False, "s", "loop", 22)  # a condition on the inner table of a loop saves no reading
trees = list(all_trees("ABCD"))
deep = [t for t in trees if all(isinstance(x[1], str) for x in (t, t[0], t[0][0]) if not isinstance(x, str))]
assert (len(trees), len(deep)) == (120, 24)
print("chapter 11: figures and open examples agree with what was counted")
