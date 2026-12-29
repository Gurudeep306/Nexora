"""The answers of chapter 16's own practice questions, worked out from the words of each question."""
import itertools

from _lib_cost import external_sort
from _practice import BANK, all_answered, answer, choices

one = lambda b: [[0]] * b  # noqa: E731
runs = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731
number = lambda x: int(x) if x == int(x) else float(x)  # noqa: E731


def the(qid, holds):
    """The one option for which holds(text) is true."""
    got = [o["l"] for o in BANK[qid]["options"] if holds(o["t"])]
    assert len(got) == 1, (qid, got)
    answer(qid, got[0])


def first_out(op, data):
    """How many rows an operator reads before its first row comes out."""
    seen = []
    for i, x in enumerate(data, 1):
        seen.append(x)
        if op(seen):
            return i
    return len(data)


# ── life-of-a-query ─────────────────────────────────────────────────────────
needs = {3: set(), 2: {3}, 4: {2, 3}, 1: {2, 3, 4}}  # what must be finished before a step
order = next(p for p in itertools.permutations(needs) if all(needs[x] <= set(p[:i]) for i, x in enumerate(p)))
the("nx-dbms-11-01-q01", lambda t: t == ", ".join(map(str, order)))
data = [9.1, 8.2, 7.5, 6.9]
waits = lambda seen: False  # noqa: E731  a sort knows its first row only at the end: a smaller one may follow
answer("nx-dbms-11-01-q02", choices(A=first_out(waits, data) == 4, B=first_out(lambda s: s[-1] > 8, data) == 4, C=first_out(waits, data) == 4, D=first_out(lambda s: True, data) == 4))
r, partner = range(500), {i: i % 7 for i in range(500)}
joined = [(x, partner[x]) for x in r]
kept = [x for x in r if x < 40]
answer("nx-dbms-11-01-q03", (len(joined) + sum(x < 40 for x, _ in joined)) - (len(kept) + len([(x, partner[x]) for x in kept])))
the("nx-dbms-11-01-q04", lambda t: "algorithm" in t)  # what a tree of operators leaves open: figure `life`, `ways`
found, read = 0, 0
while found < 3:
    read += 1
    found += read % 10 == 0
answer("nx-dbms-11-01-q05", read)

all_answered("nx-dbms-11-01-")
