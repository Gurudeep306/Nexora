"""The answers of chapter 15's own practice questions, worked out from the words of each question."""
import itertools

from _lib_beyond import Lsm, blocks_for, cube, moved, owner_on_ring, quorum_survives, reads_see_writes
from _practice import BANK, all_answered, answer, choices
from ch15_lessons import rings


def the(qid, holds):
    """The one option for which holds(text) is true."""
    got = [o["l"] for o in BANK[qid]["options"] if holds(o["t"])]
    assert len(got) == 1, (qid, got)
    answer(qid, got[0])


def filled(size, files, writes):
    t = Lsm(size, files)
    for k in writes:
        t.put(k, "v")
    return t


def pairs(values):
    return len(list(itertools.groupby(values)))


# ── distributed ─────────────────────────────────────────────────────────────
keys = range(1, 21)
answer("nx-dbms-15-01-q01", moved([k % 4 for k in keys], [k % 5 for k in keys]))
answer("nx-dbms-15-01-q02", sum(owner_on_ring(k, dict(M1=10, M2=40), 100) == "M1" for k in (3, 22, 35, 48, 60, 71, 88)))
# Every world that B cannot tell from its own: the others' votes, and whether the coordinator had decided. Both ends occur.
ends = {"commit" if vote and decided else "abort" for vote in (True, False) for decided in (True, False)}
assert ends == {"commit", "abort"}
the("nx-dbms-15-01-q03", lambda t: "ask until it hears" in t)
answer("nx-dbms-15-01-q04", sum(1 for _ in itertools.product(range(6), ("question", "vote", "decision", "done"))))
r = min(r for r in range(1, 8) if reads_see_writes(7, r, 3))
answer("nx-dbms-15-01-q05", min(quorum_survives(7, r), quorum_survives(7, 3)))
answer("nx-dbms-15-01-q06", choices(
    A={k % 3 for k in range(35, 61)} == {0, 1, 2},
    B=reads_see_writes(4, 2, 2),
    C=True,   # the cut: figure `cut`, both of its ways are played there
    D=all([True, True, False])))

# ── nosql ───────────────────────────────────────────────────────────────────
the("nx-dbms-15-02-q01", lambda t: t == "A key-value store")   # one key, a closed value: rule-store
answer("nx-dbms-15-02-q02", sum((6, 10, 4)) - len((6, 10, 4)))
answer("nx-dbms-15-02-q03", choices(A=True, B=False, C=True, D=True))   # what each store knows: figures `shapes` and `embed`
the("nx-dbms-15-02-q04", lambda t: t == "Tables with transactions")
far = rings("A", ["AB", "AC", "BD", "CD", "DE", "EF", "FG"])
answer("nx-dbms-15-02-q05", sum(0 < d <= 3 for d in far.values()))

# ── lsm-and-columns ─────────────────────────────────────────────────────────
answer("nx-dbms-15-03-q01", filled(2, 99, (3, 7, 5, 3, 8, 1, 6)).get(7)[0])
answer("nx-dbms-15-03-q02", filled(2, 4, (1, 2, 3, 1, 4, 5, 2, 6)).written)
answer("nx-dbms-15-03-q03", blocks_for(60_000, [8] * 12, 4096) - 2 * blocks_for(60_000, [8], 4096))
column = [5, 2, 2, 5, 9, 9, 2, 5, 5, 9]
answer("nx-dbms-15-03-q04", pairs(column) - pairs(sorted(column)))
t = filled(2, 99, (5, 2))
before = t.written + len(t.memory)
t.put(5, "×")
answer("nx-dbms-15-03-q05", choices(
    A=blocks_for(5000, [8], 512) < blocks_for(5000, [8] * 20, 512),
    B=10 < 1,   # ten places against one block
    C=t.written + len(t.memory) == before + 1,
    D=False))   # a filter's bits are set by every key of its file: see ex-bloom in ch15_tricks.py

# ── warehouses ──────────────────────────────────────────────────────────────
the("nx-dbms-15-04-q01", lambda t: t == "Roll up")
grid = lambda *sizes: cube([(d, 1) for d in itertools.product(*map(range, sizes))], len(sizes))  # noqa: E731
answer("nx-dbms-15-04-q02", sum(map(len, grid(6, 12, 9).values())))
answer("nx-dbms-15-04-q03", sum(len(grid(3, 4, 2)[tuple(range(k))]) for k in range(4)))
star, snowflake = 3, 3 + 1   # joins to get from a sale to the state: the same dimensions, and one of them cut again
answer("nx-dbms-15-04-q04", choices(A=True, B=True, C=True, D=snowflake < star))
sales = [40] * 30 + [80] * 10
answer("nx-dbms-15-04-q05", sum(sales) // len(sales))

all_answered(tuple(f"nx-dbms-15-0{n}-q0" for n in (1, 2, 3, 4)))   # q11 to q55 of 15-03 are the timed tests: ch15_timed_tests.py
