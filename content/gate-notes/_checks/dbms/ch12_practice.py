"""The answers of chapter 12's own practice questions, worked out from the words of each question."""
from _lib_run import run, serial_ends
from _practice import all_answered, answer, choices

# ── acid ────────────────────────────────────────────────────────────────────
# One transaction, cut off after its first write and taken back.
ticket = run("r1(M); w1(M) = M - 800; a1", {"M": 5000, "T": 0})
assert ticket == {"M": 5000, "T": 0}
answer("nx-dbms-12-01-q01", "B")
answer("nx-dbms-12-01-q02", choices(A=True, B=False, C=False, D=True))

story = "r1(A); r2(A); w2(A) = A - 500; w1(A) = A - 300; c1; c2"
right = {s["A"] for s in serial_ends(story, {"A": 2000}).values()}
assert right == {1200}
answer("nx-dbms-12-01-q03", run(story, {"A": 2000})["A"] - 1200)
answer("nx-dbms-12-01-q04", choices(A=True, B=False, C=False, D=False))

ARROWS = {"active": ["partially committed", "failed"], "partially committed": ["committed", "failed"], "failed": ["aborted"], "committed": [], "aborted": []}
ways = lambda s: sum(map(ways, ARROWS[s])) if ARROWS[s] else 1  # noqa: E731
lines = ["active, partially committed, committed, aborted", "active, failed, committed", "active, partially committed, failed, aborted", "active, partially committed, active, committed"]
fits = [all(b in ARROWS[a] for a, b in zip(s, s[1:])) for s in (x.split(", ") for x in lines)]
answer("nx-dbms-12-01-q05", "ABCD"[fits.index(True)])
answer("nx-dbms-12-01-q06", ways("active"))

all_answered("nx-dbms-12-")
