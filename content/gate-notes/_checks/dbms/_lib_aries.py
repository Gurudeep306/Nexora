"""ARIES from its definition: which changes does the disk lack at the crash, and what must be there after the restart. The pages are followed in
memory and on the disk; the tables of the analysis are not used, so they can be checked against it.

    crash("start T1; T1 P1 5 8; flush P1; checkpoint; T1 P1 8 9")
Compared with rules/aries.ts by tests/database-recovery.test.js: python3 _lib_aries.py --json   (a list of runs on stdin)
"""
import json
import sys

from _lib_log import parse, right


def crash(text):
    """records: [(lsn, kind, t, page, value written)], disk: {page: (value, lsn of the change that it holds)}, losers, right values."""
    lines = [s.strip() for s in text.replace("\n", ";").split(";") if s.strip()]
    log = parse(";".join(s for s in lines if not s.startswith("flush")))
    first = {}
    for r in log:
        if r[0] == "write":
            first.setdefault(r[2], r[3])
    memory = {p: (v, 0) for p, v in first.items()}
    disk = dict(memory)
    records, writes, on = [], {}, []
    lsn = lambda: (len(records) + 1) * 10  # noqa: E731
    todo = iter(log)
    for s in lines:
        if s.startswith("flush"):
            p = s.split()[1]
            disk[p] = memory[p]
            continue
        r = next(todo)
        if r[0] == "write":
            _, t, p, old, new = r
            memory[p] = (new, lsn())
            writes[t].append((lsn(), p, old))
            records.append((lsn(), "update", t, p, new))
        elif r[0] == "abort":
            for _, p, old in reversed(writes[r[1]]):
                memory[p] = (old, lsn())
                records.append((lsn(), "clr", r[1], p, old))
            records.append((lsn(), "end", r[1], None, None))
            on.remove(r[1])
        else:
            records.append((lsn(), r[0], r[1] if len(r) > 1 else None, None, None))
            if r[0] == "start":
                writes[r[1]] = []
                on.append(r[1])
            elif r[0] == "commit":
                on.remove(r[1])
    lost = [r[0] for r in records if r[3] and r[0] > disk[r[3]][1]]
    # The losers' changes, the newest first.
    back = sorted((w[0] for t in on for w in writes[t]), reverse=True)
    dirty = {p: min(r[0] for r in records if r[3] == p and r[0] > disk[p][1]) for p in disk if any(r[3] == p and r[0] > disk[p][1] for r in records)}
    return dict(records=records, disk={p: list(v) for p, v in disk.items()}, losers=sorted(on), lost=lost, back=back, dirty=dirty, right=right(log))


if __name__ == "__main__" and "--json" in sys.argv:
    print(json.dumps([crash(x) for x in json.load(sys.stdin)]))
