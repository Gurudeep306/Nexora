"""The answers of chapter 20's own practice questions, worked out from the words of each question."""
from _lib_beyond import Lsm, near, nearest, walk
from _practice import BANK, all_answered, answer, choices
from ch20_lessons import STORES, day, reach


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


# ── key-value ───────────────────────────────────────────────────────────────
the("nx-dbms-20-01-q01", lambda t: t == "A key-value store")   # one key, a closed value, a time limit: rule-key
answer("nx-dbms-20-01-q02", sum([2] * 95 + [2 + 120] * 5) // 100)
answer("nx-dbms-20-01-q03", filled(2, 99, (3, 7, 5, 3, 8, 1, 6)).get(7)[0])
answer("nx-dbms-20-01-q04", filled(2, 4, (1, 2, 3, 1, 4, 5, 2, 6)).written)
t = filled(2, 99, (5, 2, 7, 8))
before = t.written + len(t.memory)
t.put(5, "×")
answer("nx-dbms-20-01-q05", choices(
    A=False,   # the value is closed for the store: figure `shapes`
    B=t.written + len(t.memory) == before + 1,
    C=t.get(99)[0] == len(t.level0),
    D=False))   # a filter's bits are set by every key of its file: ex-bloom in ch20_tricks.py

# ── document ────────────────────────────────────────────────────────────────
answer("nx-dbms-20-02-q01", sum((6, 10, 4)) - len((6, 10, 4)))
answer("nx-dbms-20-02-q02", min(c for c in range(1000) if day(600, c, 4)[1] < day(600, c, 4)[0]))
answer("nx-dbms-20-02-q03", choices(A=True, B=STORES["phone"][2].get("rows") != 1, C=True, D=True))   # B: PostgreSQL took the misspelled document
the("nx-dbms-20-02-q04", lambda t: t == "Its bookings")   # the only list without an end
the("nx-dbms-20-02-q05", lambda t: t == "Tables with transactions")

# ── graph-and-vector ────────────────────────────────────────────────────────
both = [(a, b) for p in ("AB", "AC", "BD", "CD", "DE", "EF", "FG") for a, b in (p, p[::-1])]
answer("nx-dbms-20-03-q01", sum(map(len, reach("A", both)[:3])))
rounds = reach("P", [("P", "Q"), ("Q", "R"), ("R", "P"), ("R", "S")])
answer("nx-dbms-20-03-q02", rounds.index([]) + 1)
answer("nx-dbms-20-03-q03", 500_000 * 384 * 4 // 1_000_000)
the("nx-dbms-20-03-q04", lambda t: t == "A recursive query")
pts = [(0, 0), (0, 1), (1, 0), (9, 9), (9, 8), (8, 9)]
answer("nx-dbms-20-03-q05", choices(
    A=walk(pts, near(pts, 2), 0, (9, 9))[0][-1] != nearest(pts, (9, 9)),
    B=False, C=True, D=False))   # figures `similar` and `shapes`, ex-session

all_answered("nx-dbms-20-")
