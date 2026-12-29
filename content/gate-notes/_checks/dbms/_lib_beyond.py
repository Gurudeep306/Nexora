"""Many machines, copies, a leader that dies, files of an LSM tree and near points, worked out by trying every case.

Written apart from client/src/motion/database/rules/beyond.ts; tests/database-processing.test.js compares the two.
"""
import collections
import itertools
import json
import math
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


def failover(commits, copies, waits, crash):
    """Plays the messages one after another. copies: (up, ms one way). Returns the bookings that were told, what each copy has, the new leader, and what is lost."""
    has = [[] for _ in copies]
    told, answers = [], collections.Counter()
    need = dict(none=0, one=1, all=len(copies))[waits]
    events = [(at, 0, "commit", i, None) for i, at in enumerate(commits)]
    while events:
        events.sort(key=lambda e: e[:2])
        at, _, what, i, c = events.pop(0)
        if at > crash:
            break
        if what == "commit":
            if need == 0:
                told.append(i)
            events += [(at + away, 1, "arrives", i, k) for k, (up, away) in enumerate(copies) if up]
        elif what == "arrives":
            has[c].append(i)
            events.append((at + copies[c][1], 2, "answer", i, c))
        else:
            answers[i] += 1
            if answers[i] == need:
                told.append(i)
    leader = max(range(len(copies)), key=lambda k: (len(has[k]), -k))
    return dict(told=sorted(told), has=has, next=leader, lost=sorted(set(told) - set(has[leader])))


def nearest(ps, q):
    return sorted(range(len(ps)), key=lambda i: (math.dist(ps[i], q), i))[0]


def near(ps, k):
    """Links between points where one is among the k nearest of the other."""
    first = [sorted((j for j in range(len(ps)) if j != i), key=lambda j: (math.dist(ps[i], ps[j]), j))[:k] for i in range(len(ps))]
    return [[j for j in range(len(ps)) if j != i and (j in first[i] or i in first[j])] for i in range(len(ps))]


def walk(ps, links, entry, q):
    """The points stood on, and how many were compared with q."""
    path, seen = [entry], {entry}
    while True:
        here = path[-1]
        seen |= set(links[here])
        best = min([here, *links[here]], key=lambda j: math.dist(ps[j], q))
        if best == here:
            return path, len(seen)
        path.append(best)


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        t = Lsm(c["size"], c["files"])
        for k, v in c["writes"]:
            t.put(k, v)
        out.append({
            "ring": [owner_on_ring(a, c["ring"], 100) for a in c["keys"]],
            "fresh": reads_see_writes(*c["nrw"]), "oneWriter": writes_meet(c["nrw"][0], c["nrw"][2]), "readsSurvive": quorum_survives(c["nrw"][0], c["nrw"][1]),
            "finds": [t.get(k) for k in range(12)], "right": all(t.right(k) for k in range(12)), "written": t.written, "flushes": t.flushes, "merges": t.merges,
            "failover": failover(*c["failover"]), "nearest": nearest(c["points"], c["q"]), "near": near(c["points"], 2), "walk": walk(c["points"], near(c["points"], 2), 0, c["q"]),
        })
    print(json.dumps(out))
