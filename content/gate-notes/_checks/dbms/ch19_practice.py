"""The answers of chapter 19's own practice questions, worked out from the words of each question."""
import itertools

from _lib_beyond import failover, moved, owner_on_ring, quorum_survives, reads_see_writes
from _practice import BANK, all_answered, answer, choices, near


def the(qid, holds):
    """The one option for which holds(text) is true."""
    got = [o["l"] for o in BANK[qid]["options"] if holds(o["t"])]
    assert len(got) == 1, (qid, got)
    answer(qid, got[0])


# ── replication ─────────────────────────────────────────────────────────────
lag = dict(leader=0, one=40, two=150)
answer("nx-dbms-19-01-q01", sum(at < lag[who] for at, who in ((30, "one"), (100, "one"), (100, "two"), (160, "two"), (10, "leader"))))
missing, seconds = 20 * 60 * 3, 0
while missing > 0:
    missing, seconds = missing + 3 - 15, seconds + 1
answer("nx-dbms-19-01-q02", seconds)
answer("nx-dbms-19-01-q03", len(failover([0, 10, 20, 30, 40, 50], [(True, 35)], "none", 60)["lost"]))
answer("nx-dbms-19-01-q04", 4 + sorted(2 * x for x in (2, 9, 20))[1])
late = failover([0], [(True, 10)], "one", 15)
answer("nx-dbms-19-01-q05", choices(
    A=False,   # every follower repeats every change: figure `log`
    B=False,   # figure `wipe`
    C=all(not (2 * a > n and 2 * (n - a) > n) for n in range(1, 9) for a in range(n + 1)),
    D=late["told"] == [] and late["has"] == [[0]]))

# ── sharding ────────────────────────────────────────────────────────────────
pids = range(1, 21)
answer("nx-dbms-19-02-q01", moved([k % 4 for k in pids], [k % 5 for k in pids]))
answer("nx-dbms-19-02-q02", sum(owner_on_ring(k, dict(M1=10, M2=40), 100) == "M1" for k in (3, 22, 35, 48, 60, 71, 88)))
per = [0] * 8
for i in range(900 * 8):
    per[i % 8] += 1
near("nx-dbms-19-02-q03", per[0] / 8 + 100)
tests = dict(day=(False, True, False), status=(False, False, False), pid=(True, True, True), pnr=(False, True, True))   # in the question, many values, new rows spread
the("nx-dbms-19-02-q04", lambda t: all(tests[t]))
places = dict(M1=20, M2=55, M3=85)
old = [owner_on_ring(k, places, 100) for k in range(100)]
new = [owner_on_ring(k, {**places, "M4": 70}, 100) for k in range(100)]
answer("nx-dbms-19-02-q05", choices(
    A=True, B={d % 3 for d in range(10, 20)} == {0, 1, 2},
    C=len({a for a, b in zip(old, new) if a != b}) == 3, D=False))

# ── consistency ─────────────────────────────────────────────────────────────
# Every world that B cannot tell from its own: the others' votes, and whether the coordinator had decided. Both ends occur.
ends = {"commit" if vote and decided else "abort" for vote in (True, False) for decided in (True, False)}
assert ends == {"commit", "abort"}
the("nx-dbms-19-03-q01", lambda t: "ask until it hears" in t)
answer("nx-dbms-19-03-q02", sum(1 for _ in itertools.product(range(6), ("question", "vote", "decision", "done"))))
r = min(r for r in range(1, 8) if reads_see_writes(7, r, 3))
answer("nx-dbms-19-03-q03", min(quorum_survives(7, r), quorum_survives(7, 3)))
answer("nx-dbms-19-03-q04", choices(
    A=True,   # rule-commit: the promise holds until the end is known
    B=reads_see_writes(4, 2, 2),
    C=True,   # the cut: figure `cut`, both of its ways are played there
    D=all([True, True, False])))
answer("nx-dbms-19-03-q05", sum(side for side in (3, 2 + 2) if side >= 4))

all_answered("nx-dbms-19-")
