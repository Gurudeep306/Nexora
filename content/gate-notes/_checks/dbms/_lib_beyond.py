"""Many machines, copies, files of an LSM tree, columns and cubes, worked out by trying every case.

Written apart from client/src/motion/database/rules/beyond.ts; tests/database-processing.test.js compares the two.
"""
import collections
import itertools
import json
import sys


def owner_on_ring(at, ring, size):
    """Walk clockwise, one position after another, until a machine stands there."""
    places = {p: name for name, p in ring.items()}
    while at % size not in places:
        at += 1
    return places[at % size]


def moved(before, after):
    return sum(a != b for a, b in zip(before, after))


def reads_see_writes(n, r, w):
    """Every set of r copies meets every set of w copies."""
    return all(set(a) & set(b) for a in itertools.combinations(range(n), r) for b in itertools.combinations(range(n), w))


def writes_meet(n, w):
    return reads_see_writes(n, w, w)


def quorum_survives(n, need):
    """The most copies that may be down so that `need` of them still answer, whichever they are."""
    return max(k for k in range(n + 1) if all(n - len(down) >= need for down in itertools.combinations(range(n), k)))


class Lsm:
    """Memory and files, with the plain truth beside it."""

    def __init__(self, size, files):
        self.size, self.limit = size, files
        self.memory, self.level0, self.level1, self.truth = {}, [], [], {}
        self.written = self.flushes = self.merges = 0

    def put(self, k, v):
        self.memory[k] = v
        self.truth[k] = v
        if len(self.memory) == self.size:
            self.level0.insert(0, dict(sorted(self.memory.items())))
            self.written += self.size
            self.memory = {}
            self.flushes += 1
            if len(self.level0) == self.limit:
                new = {}
                for f in reversed(self.level0 + self.level1):  # the oldest first, so newer entries win
                    new.update(f)
                new = {k: v for k, v in sorted(new.items()) if v != "×"}
                self.level0, self.level1 = [], [new]
                self.written += len(new)
                self.merges += 1

    def get(self, k):
        """(files opened, value). A key that was deleted or never written has no value."""
        if k in self.memory:
            return 0, self.memory[k]
        for i, f in enumerate(self.level0 + self.level1, 1):
            if k in f:
                return i, f[k]
        return len(self.level0 + self.level1), None

    def right(self, k):
        got, want = self.get(k)[1], self.truth.get(k)
        return (None if got == "×" else got) == (None if want == "×" else want)


def blocks_for(rows, widths, block):
    """Packs whole records into blocks, one after another."""
    size, used, blocks = sum(widths), 0, 1
    for _ in range(rows):
        if used + size > block:
            blocks, used = blocks + 1, 0
        used += size
    return blocks


def cube(facts, dims):
    """Every grouping of the dimensions, and all its rows."""
    out = {}
    for k in range(dims + 1):
        for keep in itertools.combinations(range(dims), k):
            sums = collections.Counter()
            for d, n in facts:
                sums[tuple(d[i] for i in keep)] += n
            out[keep] = dict(sums)
    return out


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        t = Lsm(c["size"], c["files"])
        for k, v in c["writes"]:
            t.put(k, v)
        facts = [(tuple(d), n) for d, n in c["facts"]]
        out.append({
            "ring": [owner_on_ring(a, c["ring"], 100) for a in c["keys"]],
            "fresh": reads_see_writes(*c["nrw"]), "oneWriter": writes_meet(c["nrw"][0], c["nrw"][2]), "readsSurvive": quorum_survives(c["nrw"][0], c["nrw"][1]),
            "finds": [t.get(k) for k in range(12)], "right": all(t.right(k) for k in range(12)), "written": t.written, "flushes": t.flushes, "merges": t.merges,
            "row": blocks_for(c["rows"], c["widths"], 256), "col": sum(blocks_for(c["rows"], [w], 256) for w in c["widths"]),
            "cube": sum(len(g) for g in cube(facts, 3).values()), "sums": {"|".join(k): v for k, v in cube(facts, 3)[(0, 2)].items()},
        })
    print(json.dumps(out))
