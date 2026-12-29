"""The answers of chapter 16's own practice questions, worked out from the words of each question."""
import itertools

from _lib_storage import faults, pool
from _practice import BANK, all_answered, answer, choices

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
the("nx-dbms-16-01-q01", lambda t: t == ", ".join(map(str, order)))
data = [2150, 1180, 540, 310]
waits = lambda seen: False  # noqa: E731  a sort knows its first row only at the end: a smaller one may follow
answer("nx-dbms-16-01-q02", choices(A=first_out(waits, data) == 4, B=first_out(lambda s: s[-1] > 1000, data) == 4, C=first_out(waits, data) == 4, D=first_out(lambda s: True, data) == 4))
r, partner = range(500), {i: i % 7 for i in range(500)}
joined = [(x, partner[x]) for x in r]
kept = [x for x in r if x < 40]
answer("nx-dbms-16-01-q03", (len(joined) + sum(x < 40 for x, _ in joined)) - (len(kept) + len([(x, partner[x]) for x in kept])))
the("nx-dbms-16-01-q04", lambda t: "algorithm" in t)  # what a tree of operators leaves open
found, read = 0, 0
while found < 3:
    read += 1
    found += read % 10 == 0
answer("nx-dbms-16-01-q05", read)

# ── buffer-manager ──────────────────────────────────────────────────────────
answer("nx-dbms-16-02-q01", faults("1 2 3 4 2 5 1 2 3".split(), 4, "LRU"))
answer("nx-dbms-16-02-q02", sum(pool(["read A", "change B", "change C", "read A", "read B"], 2)))
answer("nx-dbms-16-02-q03", choices(A=True, B=False, C=False, D=True))
answer("nx-dbms-16-02-q04", faults(list(range(30)) * 10, 29, "LRU"))
five = list(range(5)) * 6
answer("nx-dbms-16-02-q05", choices(A=faults(five, 5, "LRU") == 5, B=faults(five, 4, "LRU") == len(five), C=faults(five, 4, "FIFO") == len(five), D=faults(five, 4, "MRU") == len(five)))

all_answered("nx-dbms-16-")
