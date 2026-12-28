"""Locks from their definitions. Nothing here is a lock manager: a run is judged by looking at every moment of it, a deadlock by trying every
way to go on, a mode by the reads and writes that it allows. The figures use client/src/motion/database/rules/locks.ts;
tests/database-concurrency.test.js compares the two (`python3 _lib_locks.py --json`).

A run is a tuple of steps (transaction, action, item); s, x and u are lock-S, lock-X and unlock.
"""
import itertools
import json
import re
import sys

STEP = re.compile(r"([rwsxu])_?\{?(\d+)\}?\s*[(\[]\s*(\w+)\s*[)\]]|\b([ca])_?\{?(\d+)\}?", re.I)
FAR = 10**6


def parse(text):
    out = [(m[2] or m[5], (m[1] or m[4]).lower(), m[3] or "") for m in STEP.finditer(text)]
    assert out, f"no steps in {text!r}"
    return tuple(out)


def names(s):
    return sorted({o[0] for o in s}, key=int)


def program(s, t):
    return [o for o in s if o[0] == t]


def plain(s):
    """Only what touches the data, and the ends."""
    return tuple(o for o in s if o[1] in "rwca")


# ── modes ───────────────────────────────────────────────────────────────────
MODES = ("IS", "IX", "S", "SIX", "X")


def may(mode):
    """An object with two parts. For each use of a part: "now" when the mode is enough, "ask" when the part needs a lock of its own."""
    out = {}
    for part in (0, 1):
        if mode in ("S", "SIX", "X"):
            out["r", part] = "now"
        elif mode in ("IS", "IX"):
            out["r", part] = "ask"
        if mode == "X":
            out["w", part] = "now"
        elif mode in ("IX", "SIX"):
            out["w", part] = "ask"
    return out


def compatible(a, b):
    """Together, unless two uses can meet on one part and at least one side does not ask there."""
    for (act, part), how in may(a).items():
        for (act2, part2), how2 in may(b).items():
            if part == part2 and "w" in (act, act2) and "now" in (how, how2):
                return False
    return True


# ── a run with its locks ────────────────────────────────────────────────────
def legal(s):
    """At no moment two locks that do not go together, and no use without its lock."""
    held = {}
    for t, act, x in s:
        if act in "sx":
            held[t, x] = "X" if act == "x" else held.get((t, x), "S")
        elif act == "u":
            if (t, x) not in held:
                return False
            del held[t, x]
        elif act == "r" and (t, x) not in held or act == "w" and held.get((t, x)) != "X":
            return False
        for ((a, x1), m1), ((b, x2), m2) in itertools.combinations(held.items(), 2):
            if x1 == x2 and a != b and "X" in (m1, m2):
                return False
    return True


def covered(p):
    return legal(tuple(p))


def two_phase(p):
    """There is a place with every lock before it and every unlock behind it."""
    return covered(p) and any(all(o[1] != "u" for o in p[:k]) and all(o[1] not in "sx" for o in p[k:]) for k in range(len(p) + 1))


def kept(p, acts):
    """Every lock taken with one of these acts is still there at the commit."""
    end = next((i for i, o in enumerate(p) if o[1] in "ca"), len(p))
    return all(o[1] != "u" or not any(q[1] in acts and q[2] == o[2] for q in p[:i]) for i, o in enumerate(p[:end]))


def judge(p):
    first = next((i for i, o in enumerate(p) if o[1] in "rw"), len(p))
    two = two_phase(p)
    return dict(twoPhase=two, strict=two and kept(p, "x"), rigorous=two and kept(p, "sx"), conservative=two and all(o[1] not in "sx" for o in p[first:]))


def queue(requests):
    """Requests in their order, nobody gives anything back. Who waits, and for whom: a request gets in when it goes with all that is held by
    others and with all that wait before it, and a transaction that waits asks for nothing more."""
    held, line, waits = [], [], set()
    for t, act, x in parse(requests):
        if any(q[0] == t for q in line):
            continue
        mode = act.upper()
        front = [q for q in held if q[2] == x and q[0] != t]
        if not any(q[0] == t and q[2] == x for q in held):
            front += [q for q in line if q[2] == x]
        block = {q[0] for q in front if "X" in (q[1], mode)}
        if block:
            line.append((t, mode, x))
            waits |= {(t, b) for b in block}
        else:
            held.append((t, mode, x))
    return sorted({q[0] for q in line}), waits


def rigorous(program):
    """The program with a lock before each first use, X when it will write, and all of them given back after its end."""
    p, out, seen = parse(program), [], set()
    for t, act, x in p:
        if x and x not in seen:
            seen.add(x)
            out.append((t, "x" if any(q == (t, "w", x) for q in p) else "s", x))
        out.append((t, act, x))
    return out + [(p[0][0], "u", x) for x in sorted(seen)]


def stuck(*programs):
    """Can some order of the locks of these programs lead to a state from which they cannot all finish?"""
    ps = {p[0][0]: p for p in programs}
    order = sorted(ps)
    seen, todo = set(), [tuple(0 for _ in order)]
    while todo:
        pos = todo.pop()
        if pos in seen:
            continue
        seen.add(pos)
        if not can_finish(ps, dict(zip(order, pos))):
            return True
        for i, t in enumerate(order):
            if pos[i] < len(ps[t]) and may_go(ps, dict(zip(order, pos)), t):
                todo.append(pos[:i] + (pos[i] + 1,) + pos[i + 1:])
    return False


def may_go(ps, at, t):
    """Is the next step of t possible now?"""
    _, act, x = ps[t][at[t]]
    if act not in "sx":
        return True
    held = {}
    for u in ps:
        for _, a, y in ps[u][:at[u]]:
            if a in "sx":
                held[u, y] = "X" if a == "x" else held.get((u, y), "S")
            elif a == "u":
                held.pop((u, y), None)
    return not any(y == x and u != t and "X" in (m, act.upper()) for (u, y), m in held.items())


def can_finish(programs, at):
    """Is there any order in which all can run to their end from here? at[t] steps of t are done."""
    order = sorted(programs)

    def locks(pos):
        held = {}
        for t, n in zip(order, pos):
            for _, act, x in programs[t][:n]:
                if act in "sx":
                    held[t, x] = "X" if act == "x" else held.get((t, x), "S")
                elif act == "u":
                    held.pop((t, x), None)
        return held
    seen, todo = set(), [tuple(at[t] for t in order)]
    while todo:
        pos = todo.pop()
        if pos in seen:
            continue
        seen.add(pos)
        if all(n == len(programs[t]) for t, n in zip(order, pos)):
            return True
        held = locks(pos)
        for i, t in enumerate(order):
            if pos[i] == len(programs[t]):
                continue
            _, act, x = programs[t][pos[i]]
            if act in "sx" and any(y == x and u != t and ("X" in (m, act.upper())) for (u, y), m in held.items()):
                continue
            todo.append(pos[:i] + (pos[i] + 1,) + pos[i + 1:])
    return False


def circle(waits):
    """Does somebody wait for themselves in the end? waits: pairs (who, for whom)."""
    reach = set(waits)
    while True:
        more = {(a, d) for a, b in reach for c, d in reach if b == c} - reach
        if not more:
            return sorted({a for a, b in reach if a == b})
        reach |= more


def meet(rule, asks, holds):
    """Wait-die: only the older one may wait. Wound-wait: only the younger one may wait. The younger one is always the one that goes."""
    older = asks < holds
    if older == (rule == "wait-die"):
        return "waits"
    return "wounds" if older else "dies"


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for c in json.load(sys.stdin):
        if "mode" in c:
            out.append(compatible(*c["mode"]))
        elif "programs" in c:
            out.append(can_finish({t: parse(p) for t, p in c["programs"].items()}, c["at"]))
        else:
            s = parse(c["run"])
            out.append(dict(legal=legal(s), judge={f"T{t}": judge(program(s, t)) for t in names(s)}))
    json.dump(out, sys.stdout)
