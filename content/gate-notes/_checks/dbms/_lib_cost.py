"""Query processing, counted by running it: loops are really looped, runs are really merged, trees are really tried.

Written apart from client/src/motion/database/rules/cost.ts, which has the formulas. tests/database-processing.test.js compares the two:
`python3 _lib_cost.py --json` reads cases from stdin. Nothing here may use a formula where it can count.
"""
import heapq
import itertools
import json
import sys


class Disk:
    """Counts the blocks that are read and written."""

    def __init__(self):
        self.reads = self.writes = 0

    @property
    def total(self):
        return self.reads + self.writes


def blocks_of(rows, per):
    return [rows[i:i + per] for i in range(0, len(rows), per)]


def tuple_loop(outer_blocks, inner_blocks):
    """One frame for each table. The inner table is read from its first block for every row of the outer one."""
    d = Disk()
    for block in outer_blocks:
        d.reads += 1
        for _row in block:
            for _inner in inner_blocks:
                d.reads += 1
    return d.total


def block_loop(outer_b, inner_b, m=3):
    """M - 2 frames are filled with blocks of the outer table, then the inner table runs past once."""
    d, at = Disk(), 0
    while at < outer_b:
        take = min(m - 2, outer_b - at)
        d.reads += take
        at += take
        for _ in range(inner_b):
            d.reads += 1
    return d.total


def index_loop(outer_blocks, probe):
    d = Disk()
    for block in outer_blocks:
        d.reads += 1
        for _row in block:
            d.reads += probe
    return d.total


def external_sort(blocks, m):
    """Really sorts lists of records with M frames. Returns the number of runs after each pass, the blocks moved, and the sorted records."""
    d, per = Disk(), max(map(len, blocks))
    runs = []
    for i in range(0, len(blocks), m):
        load = blocks[i:i + m]
        d.reads += len(load)
        run = blocks_of(sorted(x for b in load for x in b), per)
        d.writes += len(run)
        runs.append(run)
    counts = [len(runs)]
    while len(runs) > 1:
        nxt = []
        for i in range(0, len(runs), m - 1):  # one frame is for the output
            group = runs[i:i + m - 1]
            d.reads += sum(map(len, group))
            run = blocks_of(list(heapq.merge(*[[x for b in r for x in b] for r in group])), per)
            d.writes += len(run)
            nxt.append(run)
        runs = nxt
        counts.append(len(runs))
    return counts, d.total, [x for b in runs[0] for x in b]


def merge_join(rb, sb, m, r_sorted=False, s_sorted=False):
    """Blocks only: a file of b blocks with one record in each."""
    cost = 0
    for b, done in ((rb, r_sorted), (sb, s_sorted)):
        if not done:
            cost += external_sort([[i * 7919 % 10007] for i in range(b)], m)[1]
    return cost + rb + sb


def hash_join(rb, sb, m):
    """Splits both files into M - 1 even parts until a part of the smaller one fits in M - 2 frames; then builds and probes.
    Even parts whose last blocks are counted as full, as the books do."""
    levels, part = 0, min(rb, sb)
    while part > m - 2:
        part = -(-part // (m - 1))
        levels += 1
    d = Disk()
    for _ in range(levels):
        d.reads += rb + sb
        d.writes += rb + sb
    d.reads += rb + sb
    return d.total


def one_plan(r, s, probe, values, push, outer, way, m):
    """sigma(r) join s, by running it on blocks. r and s are (rows, blocks), probe = (dive into r, dive into s).
    The condition is on r and keeps the rows whose number divides by `values`. Returns blocks read and rows made by the join."""
    d = Disk()
    per = r[0] // r[1]
    passes = [i for i in range(r[0]) if i % values == 0] if push else list(range(r[0]))
    if outer == "r":
        waiting = blocks_of(passes, per)
        d.reads += r[1]
        if way == "index":
            d.reads += sum(probe[1] for _ in passes)
        else:
            for _load in blocks_of(waiting, m - 2):
                d.reads += s[1]
    else:
        d.reads += s[1]
        if way == "index":
            d.reads += sum(probe[0] for _ in range(s[0]))
        else:
            for _load in blocks_of(range(s[1]), m - 2):
                d.reads += r[1]
    keep = set(passes)
    return d.reads, sum(1 for i in range(s[0]) if i % r[0] in keep)


def select_count(lo, hi, test):
    """How many whole numbers from lo to hi pass."""
    return sum(1 for x in range(lo, hi + 1) if test(x)), hi - lo + 1


def even(n, values):
    """n rows, spread evenly over the values."""
    return [i % values for i in range(n)]


def join_count(nr, ns, vr, vs):
    """Rows of a join on evenly spread columns whose smaller set of values lies inside the larger. Exact when V divides n."""
    return sum(1 for a in even(nr, vr) for b in even(ns, vs) if a == b)


def all_trees(names):
    """Every join tree over these tables, left and right told apart."""
    names = tuple(names)
    if len(names) == 1:
        yield names[0]
        return
    for k in range(1, len(names)):
        for left in itertools.combinations(names, k):
            right = tuple(n for n in names if n not in left)
            for a in all_trees(left):
                for b in all_trees(right):
                    yield (a, b)


def tables_in(t):
    return [t] if isinstance(t, str) else tables_in(t[0]) + tables_in(t[1])


def size_of(t, rows, share):
    names, n = tables_in(t), 1
    for x in names:
        n *= rows[x]
    for a, b in itertools.combinations(sorted(names), 2):
        n *= share.get(a + b, 1)
    return round(n, 6)


def middle(t, rows, share, root=True):
    """Rows of all joins below the last one."""
    if isinstance(t, str):
        return 0
    return (0 if root else size_of(t, rows, share)) + middle(t[0], rows, share, False) + middle(t[1], rows, share, False)


def best_middle(rows, share):
    return min(middle(t, rows, share) for t in all_trees(rows))


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        if "plan" in c:
            out.append(one_plan(*c["plan"]))
            continue
        r, s, m = c["r"], c["s"], c["m"]
        rb, sb = [[0] * r["per"]] * r["b"], [[0] * s["per"]] * s["b"]
        counts, moved, got = external_sort(c["file"], m)
        out.append({
            "tuple": tuple_loop(rb, sb), "block": block_loop(r["b"], s["b"], m), "index": index_loop(rb, c["probe"]),
            "runs": counts, "sort": moved, "sorted": got, "merge": merge_join(r["b"], s["b"], m), "hash": hash_join(r["b"], s["b"], m),
            "join": join_count(c["nr"], c["ns"], c["vr"], c["vs"]), "best": best_middle(c["rows"], c["share"]), "trees": sum(1 for _ in all_trees(c["rows"])),
        })
    print(json.dumps(out))
