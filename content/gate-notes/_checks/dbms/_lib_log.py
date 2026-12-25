"""Recovery from its definition. Nothing here runs undo or redo in the way of the lessons: a log is right when, from every disk that the crash
may have left, only the work of committed transactions remains. The lists follow from the disks too: a transaction needs a redo when some
possible disk lacks its work, an undo when some possible disk holds work that must go.

A log is written as in the figures: "start T1; T1 A 1000 500; commit T1; checkpoint". Compared with rules/log.ts by tests/database-recovery.test.js:
    python3 _lib_log.py --json   (a list of logs on stdin)
"""
import itertools
import json
import sys


def parse(text):
    """[("start", "T1"), ("write", "T1", "A", 1000, 500), ("checkpoint",)]"""
    out = []
    for s in filter(None, (p.strip() for p in text.replace("\n", ";").split(";"))):
        w = s.split()
        out.append(("checkpoint",) if w[0] == "checkpoint" else tuple(w) if w[0] in ("start", "commit", "abort") else ("write", w[0], w[1], int(w[2]), int(w[3])))
    return out


def ends(log, how="commit"):
    return [r[1] for r in log if r[0] == how]


def started(log):
    return [r[1] for r in log if r[0] == "start"]


def initial(log):
    first = {}
    for r in log:
        if r[0] == "write":
            first.setdefault(r[2], r[3])
    return first


def right(log):
    """The values that must be there after a restart: the committed transactions' writes, in the order of the log, and nothing else."""
    values, done = initial(log), set(ends(log))
    for r in log:
        if r[0] == "write" and r[1] in done:
            values[r[2]] = r[4]
    return values


def versions(log):
    """For each item every value that its page has had in memory since the last checkpoint (which wrote all pages out), with who wrote it."""
    now = {x: (v, None) for x, v in initial(log).items()}
    seen = {x: [p] for x, p in now.items()}
    undo = {}
    for r in log:
        if r[0] == "write":
            undo.setdefault(r[1], {}).setdefault(r[2], now[r[2]])
            now[r[2]] = (r[4], r[1])
            seen[r[2]].append(now[r[2]])
        elif r[0] == "abort":
            for x, was in undo.get(r[1], {}).items():
                now[x] = was
                seen[x].append(was)
        elif r[0] == "checkpoint":
            seen = {x: [p] for x, p in now.items()}
    return seen


def disks(log):
    """Every disk that the crash can leave when pages may go out at any time (steal) and need not go out at a commit (no-force)."""
    seen = versions(log)
    xs = sorted(seen)
    return [dict(zip(xs, (p[0] for p in c))) for c in itertools.product(*(dict.fromkeys(seen[x]) for x in xs))]


def needs(log):
    """{transaction: "undo" | "redo" | "none"} from the possible disks alone; a transaction without a write is left out."""
    seen, done, out = versions(log), set(ends(log)), {}
    after = {x: [] for x in seen}
    for r in log:
        if r[0] == "write":
            after[r[2]].append(r[1])
    for t in started(log):
        mine = {r[2] for r in log if r[0] == "write" and r[1] == t}
        if not mine:
            continue
        if t in done:
            # Its work is missing on some disk: a version from before its last write is still possible.
            older = any(any(p[1] != t and p[1] not in after[x][len(after[x]) - 1 - after[x][::-1].index(t):] for p in seen[x]) for x in mine)
            out[t] = "redo" if older else "none"
        else:
            out[t] = "undo" if any(p[1] == t for x in mine for p in seen[x]) else "none"
    return out


if __name__ == "__main__" and "--json" in sys.argv:
    print(json.dumps([{"right": right(x), "disks": disks(x), "needs": needs(x)} for x in map(parse, json.load(sys.stdin))]))
