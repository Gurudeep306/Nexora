"""Validation, snapshots and isolation levels from their definitions. The figures use client/src/motion/database/rules/versions.ts;
tests/database-concurrency.test.js compares the two (`python3 _lib_versions.py --json`)."""
import json
import sys

from _lib_locks import parse


def passes(all_, me):
    """all_: transactions as dict(t, start, check, end, reads, writes). `me` passes when its reads saw every write of all that passed before it."""
    for o in earlier(all_, me):
        too_late = o["end"] > me["start"] and set(o["writes"]) & set(me["reads"])  # written while me was reading: me may have missed it
        still = o["end"] > me["check"]  # its writes are not even finished
        if too_late or still:
            return False
    return True


def earlier(all_, me):
    return [o for o in all_ if o["check"] < me["check"] and passes(all_, o)]


def snapshot_run(s, start):
    """What each read sees ("0" for the first value, or the transaction whose write it is), who commits, and who wrote each item last."""
    begin = {t: next(i for i, o in enumerate(s) if o[0] == t) for t, _, _ in s}
    commits, seen, lost = [], [], []
    for i, (t, act, x) in enumerate(s):
        if act == "r":
            own = any(o == (t, "w", x) for o in s[:i])
            good = [u for u, at, wrote in commits if at < begin[t] and x in wrote]
            seen.append((t, x, t if own else good[-1] if good else "0"))
        elif act == "c":
            wrote = {o[2] for o in s[:i] if o[0] == t and o[1] == "w"}
            if any(at > begin[t] and wrote & w for _, at, w in commits):
                lost.append(t)
            else:
                commits.append((t, i, wrote))
    last = {x: next((u for u, _, w in reversed(commits) if x in w), "0") for x in start}
    return dict(seen=seen, lost=lost, last=last)


def serial_like(s, start):
    """Is there a serial order of those that committed with the same reads and the same last writers?"""
    import itertools
    got = snapshot_run(s, start)
    ok = [t for t in sorted({o[0] for o in s}) if (t, "c", "") in s and t not in got["lost"]]
    want = sorted(x for x in got["seen"] if x[0] in ok)
    for order in itertools.permutations(ok):
        now, seen = {x: "0" for x in start}, []
        for t in order:
            for u, act, x in s:
                if u == t and act == "r":
                    seen.append((t, x, now[x]))
                elif u == t and act == "w":
                    now[x] = t
        if sorted(seen) == want and now == got["last"]:
            return True
    return False


def troubles(s):
    """The three troubles of the standard, from what each read saw."""
    out, seen = set(), {}
    store = []
    for i, (t, act, x) in enumerate(s):
        if act == "w":
            store.append((x, t, i))
        elif act == "a":
            store = [m for m in store if m[1] != t]
        elif act == "r":
            m = next((m for m in reversed(store) if m[0] == x), None)
            rows = x[0].islower()
            if m and m[1] != t and ("%s" % m[1], "c", "") not in s[:i] and not rows:
                out.add("dirty read")
            before = seen.setdefault((t, x), [])
            if any(b != m for b in before) and not (m and m[1] == t):
                out.add("phantom" if rows else "non-repeatable read")
            before.append(m)
    return sorted(out)


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        if "all" in c:
            out.append([passes(c["all"], me) for me in sorted(c["all"], key=lambda o: o["check"])])
        elif "start" in c:
            s = parse(c["run"])
            out.append(dict(snapshot_run(s, c["start"]), serial=serial_like(s, c["start"])))
        else:
            out.append(troubles(parse(c["run"])))
    json.dump(out, sys.stdout)
