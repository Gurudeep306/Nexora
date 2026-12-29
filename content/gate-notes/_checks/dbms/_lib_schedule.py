"""Schedules from their definitions. Nothing here draws a precedence graph: a schedule is conflict serializable when changing neighbours
that do not conflict reaches a serial one, and view serializable when the marks that its reads see are those of some serial run.
The figures use client/src/motion/database/rules/schedule.ts; tests/database-schedule.test.js compares the two
(`python3 _lib_schedule.py --json` reads schedules and answers them).

A schedule is a tuple of steps (transaction, action, item): ("1", "r", "X"), ("1", "c", "").
"""
import itertools
import json
import re
import sys

STEP = re.compile(r"([rw])_?\{?(\d+)\}?\s*[(\[]\s*(\w+)\s*[)\]]|\b([ca])_?\{?(\d+)\}?", re.I)


def parse(text):
    """'r1(X) w2(X) c1' as steps; reads the notation of the past questions too."""
    out = [(m[2] or m[5], (m[1] or m[4]).lower(), m[3] or "") for m in STEP.finditer(text.replace("\\,", " "))]
    assert out, f"no steps in {text!r}"
    return tuple(out)


def write(s):
    return " ".join(f"{a}{t}({x})" if x else f"{a}{t}" for t, a, x in s)


def names(s):
    return sorted({t for t, _, _ in s}, key=int)


def program(s, t):
    return tuple(o for o in s if o[0] == t)


def serial(s, order):
    return sum((program(s, t) for t in order), ())


def is_serial(s):
    return len(list(itertools.groupby(o[0] for o in s))) == len(names(s))


def conflict(a, b):
    """Changing the two may change what is read or what is left behind. Worked out with marks, not with a rule."""
    if a[0] == b[0] or not a[2] or not b[2]:
        return False

    def effect(first, second):
        store, seen = {}, {}
        for t, act, x in (first, second):
            if act == "w":
                store[x] = t
            else:
                seen[t] = store.get(x, "old")
        return store, seen

    return effect(a, b) != effect(b, a)


def conflicts(s):
    return [(i, j) for i, j in itertools.combinations(range(len(s)), 2) if conflict(s[i], s[j])]


def reach(s):
    """Every schedule that changing neighbours without a conflict leads to."""
    seen, todo = {s}, [s]
    while todo:
        now = todo.pop()
        for i in range(len(now) - 1):
            a, b = now[i], now[i + 1]
            if a[0] != b[0] and not conflict(a, b):
                other = now[:i] + (b, a) + now[i + 2:]
                if other not in seen:
                    seen.add(other)
                    todo.append(other)
    return seen


def orders(s):
    """The serial orders that swaps reach."""
    return sorted("".join(k for k, _ in itertools.groupby(o[0] for o in x)) for x in reach(s) if is_serial(x))


def run(s):
    """What each read sees and what is left in the end. Every write leaves its own mark; an abort takes the marks of its transaction away."""
    marks, count, seen = [], {}, []
    for n, (t, act, x) in enumerate(s):
        count[t] = count.get(t, 0) + 1
        me = (t, count[t])
        if act == "w":
            marks.append((x, me, n))
        elif act == "r":
            last = [m for y, m, _ in marks if y == x]
            seen.append((me, x, last[-1] if last else None))
        elif act == "a":
            marks = [m for m in marks if m[1][0] != t]
    final = {}
    for x, me, _ in marks:
        final[x] = me
    return seen, final


def view_orders(s):
    def same(o):
        (a, fa), (b, fb) = run(s), run(serial(s, o))
        return sorted(a) == sorted(b) and fa == fb
    return ["".join(o) for o in itertools.permutations(names(s)) if same(o)]


def at(s, t, act):
    """When t commits or aborts; far away when the schedule does not show it."""
    return next((i for i, o in enumerate(s) if o[0] == t and o[1] == act), 10**6)


def reads_from(s):
    """(place of the read, reader, writer) for reads of another transaction's value."""
    places = [i for i, o in enumerate(s) if o[1] == "r"]
    return [(i, me[0], m[0]) for i, (me, _, m) in zip(places, run(s)[0]) if m and m[0] != me[0]]


def recoverable(s):
    """Whoever commits has read only from transactions that committed before."""
    return all(at(s, r, "c") == 10**6 or at(s, w, "c") < at(s, r, "c") for _, r, w in reads_from(s))


def cascadeless(s):
    """Only values of transactions that have committed are read."""
    return all(at(s, w, "c") < i for i, _, w in reads_from(s))


def strict(s):
    """Between a write and the end of its transaction nobody else touches the item."""
    for i, (t, act, x) in enumerate(s):
        if act == "w":
            stop = min(at(s, t, "c"), at(s, t, "a"))
            if any(o[2] == x and o[0] != t for o in s[i + 1:stop]):
                return False
    return True


def fall(s, t):
    """Who has to go when t fails at the end: whoever saw a value that depends on it."""
    out = {t}
    while True:
        more = {r for _, r, w in reads_from(s) if w in out} - out
        if not more:
            return sorted(out - {t}, key=int)
        out |= more


def mixes(*programs):
    """Every way to mix the programs, by choosing the places of each."""
    n = sum(map(len, programs))

    def fill(places, left):
        if not left:
            yield {}
            return
        for mine in itertools.combinations(places, len(left[0])):
            for rest in fill([p for p in places if p not in mine], left[1:]):
                yield {**dict(zip(mine, left[0])), **rest}

    for f in fill(list(range(n)), list(programs)):
        yield tuple(f[i] for i in range(n))


if __name__ == "__main__" and "--json" in sys.argv:
    out = []
    for text in json.load(sys.stdin):
        s = parse(text)
        out.append({
            "write": write(s), "conflicts": conflicts(s), "orders": orders(s), "view": view_orders(s), "recoverable": recoverable(s), "cascadeless": cascadeless(s), "strict": strict(s),
            "fall": {t: fall(s, t) for t in names(s)},
        })
    print(json.dumps(out))
