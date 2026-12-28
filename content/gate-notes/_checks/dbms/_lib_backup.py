"""Restores from their definition: a set of copies is enough when together they hold every change up to the youngest of them; the cheapest one is
found by trying all sets. A copy holds the changes of a stretch of time: a full one from the beginning, a differential one since the last full
one, an incremental one since the copy before it. Compared with rules/backup.ts by tests/database-recovery.test.js (--json).
"""
import itertools
import json
import sys


def covers(copies):
    """[(from, to)]: the stretch of changes in each copy."""
    out = []
    for i, c in enumerate(copies):
        before = [d for d in copies[:i]]
        full = [d["at"] for d in before if d["kind"] == "full"]
        out.append((-1, c["at"]) if c["kind"] == "full" else (max(full), c["at"]) if c["kind"] == "diff" else (before[-1]["at"], c["at"]))
    return out


def restore(copies, want, log=None):
    """(hours of the loaded copies, last moment that is reached): the latest state that copies give, with the fewest of them, then the log."""
    copies = sorted(copies, key=lambda c: c["at"])
    spans = [s for s in covers(copies) if s[1] <= want]
    best = None
    for n in range(1, len(spans) + 1):
        for some in itertools.combinations(spans, n):
            reach = -1
            for a, b in some:
                if a <= reach:
                    reach = max(reach, b)
                else:
                    break
            else:
                if best is None or reach > best[1]:
                    best = ([b for _, b in some], reach)
    if best is None:
        return None
    return best[0], max(best[1], min(want, log if log is not None else best[1]))


if __name__ == "__main__" and "--json" in sys.argv:
    print(json.dumps([restore(**c) for c in json.load(sys.stdin)]))
