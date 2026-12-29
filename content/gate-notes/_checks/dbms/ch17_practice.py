"""The answers of chapter 17's own practice questions, worked out from the words of each question."""

from _lib_cost import external_sort, hash_join, merge_join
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


# ── external-sorting ────────────────────────────────────────────────────────
answer("nx-dbms-11-03-q01", runs(130, 12)[0])
answer("nx-dbms-11-03-q02", external_sort(one(300), 7)[1])
answer("nx-dbms-11-03-q03", max(b for b in range(11, 200) if len(runs(b, 11)) <= 2))
answer("nx-dbms-11-03-q04", choices(
    A=all(runs(b, m)[0] >= b / m for b in range(1, 60) for m in range(3, 12)),
    B=all(len(runs(m * m, m)) > 2 and len(runs(m * (m - 1), m)) == 2 for m in range(3, 12)),  # M runs need more than M frames
    C=len(runs(1000, 80)) * 2 <= len(runs(1000, 40)),
    D=all(len(runs(b, m)) == 1 for m in range(3, 12) for b in range(1, m + 1))))
assert len(runs(500, 20)) == 3
answer("nx-dbms-11-03-q05", next(m for m in range(20, 60) if len(runs(500, m)) == 2) - 20)

# ── sort-hash-joins ─────────────────────────────────────────────────────────
answer("nx-dbms-11-05-q01", hash_join(150, 500, 32))
answer("nx-dbms-11-05-q02", merge_join(90, 500, 11, s_sorted=True))
x, y = [1, 4, 4, 7, 9], [2, 4, 7, 8]
less = {(a, b) for a in x for b in y if a < b}
in_buckets = {(a, b) for a, b in less if a % 3 == b % 3}
merged = [a for a in sorted(x) for b in sorted(y) if a == b]
answer("nx-dbms-11-05-q03", choices(
    A=False,  # hash_join() never asks for an order: its cost has no such argument
    B=merged == sorted(merged),
    C=in_buckets == less,
    D=merge_join(200, 400, 22, True, True) == 200 + 400))
equal = {(a, b) for a in x for b in y if a == b}
loops = {(a, b) for a in x for b in y if a < b}
answer("nx-dbms-11-05-q04", next(k for k, got in dict(A=in_buckets, B=equal, C=loops, D=equal).items() if got == less))
answer("nx-dbms-11-05-q05", next(m for m in range(3, 99) if hash_join(90, 700, m) == 3 * 790))

all_answered("nx-dbms-11-03-")
all_answered("nx-dbms-11-05-")
