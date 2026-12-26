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


def lists(log):
    """The lists of the lessons: (undo, redo, nothing), by commit records and the last checkpoint."""
    line = max((i for i, r in enumerate(log) if r[0] == "checkpoint"), default=-1)
    undo, redo, none = [], [], []
    for t in started(log):
        end = next(((i, r[0]) for i, r in enumerate(log) if r[0] in ("commit", "abort") and r[1] == t), None)
        (none if end and end[0] < line else redo if end and end[1] == "commit" else undo).append(t)
    return undo, redo, none


def repairs(log):
    """The recipe of the lessons: [("undo", item, old value), ...] from the end back, then [("redo", item, new value), ...] forward."""
    line = max((i for i, r in enumerate(log) if r[0] == "checkpoint"), default=-1)
    undo, redo, _ = lists(log)
    return [("undo", r[2], r[3]) for r in reversed(log) if r[0] == "write" and r[1] in undo] + [("redo", r[2], r[4]) for i, r in enumerate(log) if i > line and r[0] == "write" and r[1] in redo]


def write_all(disk, todo):
    disk = dict(disk)
    for _, x, v in todo:
        disk[x] = v
    return disk


def oldest_needed(log):
    """The place (from 1) of the oldest record that the lists or a repair need."""
    line = max((i for i, r in enumerate(log) if r[0] == "checkpoint"), default=0)
    undo = lists(log)[0]
    return 1 + min([line] + [i for i, r in enumerate(log) if r[0] == "write" and r[1] in undo])


def wal(text, start, ahead=True):
    """A run with write-ahead logging, event by event: "page A" writes a page, "log" the tail of the log. Returns one state for each event:
    memory, disk, the whole log and how much of it is on the disk."""
    memory, disk, log, safe, out = dict(start), dict(start), [], 0, []
    for s in filter(None, (p.strip() for p in text.split(";"))):
        w = s.split()
        if s == "log":
            safe = len(log)
        elif w[0] == "page":
            mine = [i for i, r in enumerate(log) if r[0] == "write" and r[2] == w[1]]
            if ahead and mine and mine[-1] >= safe:
                safe = len(log)
            disk[w[1]] = memory[w[1]]
        else:
            r = parse(s)[0]
            log.append(r)
            if r[0] == "write":
                memory[r[2]] = r[4]
            if r[0] == "commit":
                safe = len(log)
        out.append(dict(memory=dict(memory), disk=dict(disk), log=list(log), safe=safe))
    return out


def after(state, start):
    """Who is committed on the disk, and the values that must be there after the restart."""
    log = state["log"][:state["safe"]]
    return ends(log), {**start, **right(log)}


if __name__ == "__main__" and "--json" in sys.argv:
    print(json.dumps([{"right": right(x), "disks": disks(x), "needs": needs(x)} for x in map(parse, json.load(sys.stdin))]))
