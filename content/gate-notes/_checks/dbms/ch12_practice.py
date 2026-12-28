"""The answers of chapter 12's own practice questions, worked out from the words of each question."""
import itertools
import re

from _lib_run import run, serial_ends
from _lib_schedule import cascadeless, conflict, conflicts, fall, is_serial, mixes, orders, parse, reach, reads_from, recoverable, strict, view_orders
from _practice import BANK, all_answered, answer, choices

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

# ── anomalies ───────────────────────────────────────────────────────────────
text = "w1(X) r2(X) w2(Y) a1 c2"
assert reads_from(parse(text)) and not cascadeless(parse(text))
answer("nx-dbms-12-02-q01", "C")
one, two = ["r1(X)", "w1(X) = X + 20"], ["r2(X)", "w2(X) = X * 3"]
values = set()
for places in itertools.combinations(range(4), 2):
    a, b = iter(one), iter(two)
    values.add(run("; ".join(next(a) if i in places else next(b) for i in range(4)), {"X": 100})["X"])
assert values == {360, 320, 120, 300}
answer("nx-dbms-12-02-q02", len(values))
answer("nx-dbms-12-02-q03", choices(A=True, B=False, C=True, D=False))


def changes(order, rules, value):
    """How often a value is changed when the rules (over, up to, factor) run in this order."""
    n = 0
    for name in order:
        low, high, by = rules[name]
        if low < value <= high:
            value, n = value * by, n + 1
    return n


fees = {"1": (0, 1000, 1.2), "2": (1000, 10**9, 1.1)}
answer("nx-dbms-12-02-q04", sum(changes("12", fees, v) == 2 for v in (500, 850, 900, 1000, 1200)))
cuts = {"1": (0, 500, 0.9), "2": (500, 1000, 0.8), "3": (1000, 10**9, 0.7)}
good = [o for o, order in zip("ABCD", ("123", "321", "213", "132")) if all(changes(order, cuts, v) == 1 for v in range(5, 4000, 5))]
answer("nx-dbms-12-02-q05", good[0])
assert len(good) == 1

# ── conflicts ───────────────────────────────────────────────────────────────
answer("nx-dbms-12-03-q01", len(conflicts(parse("w1(X) r2(X) w2(Y) r1(Y) w1(Y) r3(X)"))))
answer("nx-dbms-12-03-q02", choices(**{k: bool(conflicts(parse(s))) for k, s in dict(A="r1(X) r2(X)", B="r1(X) w2(X)", C="w1(X) w2(Y)", D="w1(X) w2(X)").items()}))
near = reach(parse("r1(X) w2(Y) w1(X) r2(X) w1(Y)"))
good = [o["l"] for o in BANK["nx-dbms-12-03-q03"]["options"] if parse(o["t"].replace("_", "")) in near]
assert len(good) == 1
answer("nx-dbms-12-03-q03", good[0])
s, goal = parse("r2(X) r1(Y) w2(X) w1(Y)"), parse("r1(Y) w1(Y) r2(X) w2(X)")
far, seen, todo = 0, {s}, {s}
while goal not in todo:
    todo = {x[:i] + (x[i + 1], x[i]) + x[i + 2:] for x in todo for i in range(len(x) - 1) if x[i][0] != x[i + 1][0] and not conflict(x[i], x[i + 1])} - seen
    seen |= todo
    far += 1
answer("nx-dbms-12-03-q04", far)
answer("nx-dbms-12-03-q05", choices(A=True, B=False, C=True, D=False))

# ── conflict-serializability ────────────────────────────────────────────────
step = lambda t: parse(t.replace("_", ""))  # noqa: E731
good = [o["l"] for o in BANK["nx-dbms-12-04-q01"]["options"] if orders(step(o["t"]))]
assert len(good) == 1
answer("nx-dbms-12-04-q01", good[0])
s = parse("r1(X) w2(X) r3(X) w3(Y) r4(Y) w1(Z) r4(Z)")
answer("nx-dbms-12-04-q02", len({(s[i][0], s[j][0]) for i, j in conflicts(s)}))
fit = orders(parse("w1(X) r2(X) r3(X) w3(Y) r4(Y)"))
answer("nx-dbms-12-04-q03", [o["l"] for o in BANK["nx-dbms-12-04-q03"]["options"] if "".join(re.findall(r"\d", o["t"])) in fit])
answer("nx-dbms-12-04-q04", len(orders(parse("r1(X) w3(X) r2(Y) w3(Y) r4(Z)"))))
answer("nx-dbms-12-04-q05", sum(bool(orders(m)) for m in mixes(parse("r1(X) w1(Y)"), parse("r2(X) w2(Y)"))))

# ── counting-schedules ──────────────────────────────────────────────────────
length = lambda t, n: tuple((t, "r", "X") for _ in range(n))  # noqa: E731
right = lambda a, b: sum(bool(orders(m)) for m in mixes(parse(a), parse(b)))  # noqa: E731
answer("nx-dbms-12-05-q01", len(list(mixes(length("1", 2), length("2", 5)))))
answer("nx-dbms-12-05-q02", sum(not is_serial(m) for m in mixes(length("1", 1), length("2", 2), length("3", 2))))
answer("nx-dbms-12-05-q03", right("r1(X) w1(X) r1(Z)", "r2(X) w2(X)"))
answer("nx-dbms-12-05-q04", right("r1(A) w1(A) r1(B) w1(B)", "r2(C) r2(B) w2(B)"))
assert not orders(parse("r1(X) w2(X) w1(X) r2(X)"))
answer("nx-dbms-12-05-q05", choices(A=True, B=False, C=False, D=True))

# ── view-serializability ────────────────────────────────────────────────────
fit = view_orders(parse("w1(X) r2(X) w2(X) r3(X)"))
answer("nx-dbms-12-06-q01", next(o["l"] for o in BANK["nx-dbms-12-06-q01"]["options"] if "".join(re.findall(r"\d", o["t"])) in fit))
s = parse("r1(X) w2(X) w3(X) w4(X)")
answer("nx-dbms-12-06-q02", len(view_orders(s)))
assert len(orders(s)) == 1
s = parse("r1(X) w2(X) w1(X)")
assert not orders(s) and not view_orders(s)
answer("nx-dbms-12-06-q03", "D")
assert view_orders(parse("r1(X) w2(X) w1(X) w3(X)")) and not orders(parse("r1(X) w2(X) w1(X) w3(X)"))
answer("nx-dbms-12-06-q04", choices(A=True, B=False, C=True, D=True))  # A, C and D: proved on random schedules in ch12_tricks.py
answer("nx-dbms-12-06-q05", sum(bool(view_orders((*m, ("3", "w", "X")))) for m in mixes(parse("r1(X) w1(X)"), parse("w2(X)"))))

# ── recoverability ──────────────────────────────────────────────────────────
answer("nx-dbms-12-07-q01", len(fall(parse("w1(A) r2(A) w2(B) w3(B) r4(B) r5(A)"), "1")))
gone = fall(parse("w1(X) r2(X) w2(Y) r3(Y) w3(Z) r4(Z) r5(X)"), "2")
answer("nx-dbms-12-07-q02", choices(**{o["l"]: re.findall(r"\d", o["t"])[0] in gone for o in BANK["nx-dbms-12-07-q02"]["options"]}))
s = parse("r1(X) w1(X) r2(X) w2(Y) c1 c2")
answer("nx-dbms-12-07-q03", "A" if strict(s) else "B" if cascadeless(s) else "C" if recoverable(s) else "D")
s = parse("w1(X) r2(X) c2 w1(Y) c1")
assert orders(s) and not recoverable(s)
s = parse("r1(X) r2(Y) w2(X) c2 w1(Y) c1")
assert strict(s) and not orders(s)
answer("nx-dbms-12-07-q04", choices(A=False, B=True, C=True, D=False))
s = parse("w1(X) r2(X) r3(X) w4(Y)")
answer("nx-dbms-12-07-q05", sum(recoverable((*s, *((t, "c", "") for t in o))) for o in itertools.permutations("1234")))

all_answered("nx-dbms-12-")
