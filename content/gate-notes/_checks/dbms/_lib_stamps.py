"""Timestamp ordering from its definition: a schedule is let through when every pair in conflict stands in the order of the stamps. No read
or write stamps are kept here; each step is compared with everything that was let through before it. The figures use
client/src/motion/database/rules/stamps.ts; tests/database-concurrency.test.js compares the two."""
import json
import sys

from _lib_schedule import conflict, names, parse, run, serial


def fates(s, ts=None, thomas=False):
    """'ok', 'skip', 'late' or 'gone' for each step."""
    age = {t: (ts or {}).get(t, int(t)) for t in names(s)}
    through, out, dead = [], [], set()
    for o in s:
        if o[0] in dead:
            out.append("gone")
            continue
        younger = [q for q in through if age[q[0]] > age[o[0]] and conflict(q, o)]
        if not younger:
            through.append(o)
            out.append("ok")
        elif thomas and o[1] == "w" and all(q[1] == "w" for q in younger):
            out.append("skip")
        else:
            dead.add(o[0])
            out.append("late")
    return out


def by_age(s, ts=None):
    return sorted(names(s), key=lambda t: (ts or {}).get(t, int(t)))


def same_as_serial(s, ts=None, thomas=False):
    """Everybody came through: the reads and the last values are those of the serial run in the order of the stamps."""
    f = fates(s, ts, thomas)
    assert not {"late", "gone"} & set(f)
    kept = tuple(o for o, how in zip(s, f) if how != "skip")

    def seen(x):
        r, final = run(x)
        # A step is known by its transaction and item: the numbers inside a transaction change when a write is left out.
        return sorted((me[0], i, m and m[0]) for me, i, m in r), {i: m[0] for i, m in final.items()}
    return seen(kept) == seen(serial(s, by_age(s, ts)))


if __name__ == "__main__" and "--json" in sys.argv:
    json.dump([fates(parse(c["run"]), {k[1:]: v for k, v in c.get("ts", {}).items()}, c.get("thomas", False)) for c in json.load(sys.stdin)], sys.stdout)
