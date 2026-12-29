"""Chapter 17: what the lessons and figures say, counted by running loops, sorts and joins (_lib_cost.py) and the college's rows."""
from _figs11 import FIGS
from _lib_cost import block_loop, external_sort, hash_join, merge_join

FIGS.check()
one = lambda b: [[0]] * b  # noqa: E731  a file of b blocks with one record in each
passes = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731  the runs after each pass
even_file = lambda t: [[0] * (t["n"] // t["b"])] * t["b"]  # noqa: E731


def join(a, b, on):
    return [{**x, **{k: v for k, v in y.items() if k not in x}} for x in a for y in b if x[on] == y[on] is not None]


# ── external-sorting ────────────────────────────────────────────────────────
assert passes(100, 5) == [20, 5, 2, 1] and external_sort(one(100), 5)[1] == 800
f = FIGS["sort"]
counts, _, done = external_sort(f["blocks"], 3)
assert done == sorted(x for block in f["blocks"] for x in block) and len(counts) > len(external_sort(f["blocks"], 4)[0])

# ── sort-hash-joins ─────────────────────────────────────────────────────────
assert (block_loop(200, 400, 22), merge_join(200, 400, 22), hash_join(200, 400, 22)) == (4200, 3000, 1800)
assert merge_join(200, 400, 22, True, True) == 600 and len(passes(200, 22)) == len(passes(400, 22)) == 2 and passes(200, 22)[0] == 10 and passes(400, 22)[0] == 19
f = FIGS["fingers"]
assert sum(x == y for x in f["left"] for y in f["right"]) == 3
# Any hash function keeps equal values together, and x < y can lie in two buckets.
f = FIGS["buckets"]
pairs = {(x, y) for x in f["left"] for y in f["right"] if x == y}
assert pairs == {(x, y) for i in range(3) for x in f["left"] for y in f["right"] if x % 3 == y % 3 == i and x == y} and any(x < y and x % 3 != y % 3 for x in f["left"] for y in f["right"])

print("chapter 17: figures and open examples agree with what was counted")
