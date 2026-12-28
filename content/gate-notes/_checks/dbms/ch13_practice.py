"""The answers of chapter 13's own practice questions, worked out from the words of each question."""
import itertools

from _lib_locks import circle, compatible, judge, legal, meet, parse, queue, rigorous, stuck, two_phase
from _lib_schedule import mixes, orders, recoverable
from _lib_schedule import parse as plain
from _lib_stamps import fates
from _lib_versions import passes, serial_like, snapshot_run, troubles
from _practice import BANK, all_answered, answer, choices


def data(m):
    return tuple(o for o in m if o[1] in "rwc")


def one(qid, holds):
    """The one option that holds."""
    good = choices(**holds)
    assert len(good) == 1, (qid, good)
    answer(qid, good[0])


# ── locks ───────────────────────────────────────────────────────────────────
assert queue("s1(A) x2(B) s3(A) s4(B)")[0] == ["4"]
answer("nx-dbms-13-01-q01", "B")
answer("nx-dbms-13-01-q02", len(queue("s1(A) s2(A) x3(A) s4(A) s5(A)")[0]))
each = lambda *ps: [m for m in mixes(*(tuple(parse(p)) for p in ps)) if legal(m)]  # noqa: E731
two = each("s1(A) r1(A) u1(A) x1(A) w1(A) u1(A)", "s2(A) r2(A) u2(A) x2(A) w2(A) u2(A)")
lost = [m for m in two if not orders(tuple(o for o in m if o[1] in "rw"))]
answer("nx-dbms-13-01-q03", choices(A=not compatible("X", "X"), B=not lost, C=bool(lost), D=stuck(parse("s1(A) r1(A) u1(A) x1(B) w1(B) u1(B)"), parse("s2(B) r2(B) u2(B) x2(A) w2(A) u2(A)"))))
cost = dict(A=1, B=1_000_000 // 50, C=1_000_000)
answer("nx-dbms-13-01-q04", min(cost, key=cost.get))
answer("nx-dbms-13-01-q05", choices(A=compatible("S", "S"), B=legal(parse("s1(A) w1(A)")), C=not queue("s1(A) x1(A)")[0], D=1_000_000 < 1))

# ── two-phase-locking ───────────────────────────────────────────────────────
p = parse("x1(A) w1(A) s1(B) r1(B) u1(A) s1(C) r1(C) u1(B) u1(C) c1")
first = next(i for i, o in enumerate(p) if o[1] == "u")
assert [o for o in p[first:] if o[1] in "sx"] == [("1", "s", "C")]
answer("nx-dbms-13-02-q01", "C")
p = parse("s1(A) r1(A) x1(B) r1(B) x1(C) u1(A) w1(B) w1(C) u1(B) u1(C) c1")
assert two_phase(list(p))
answer("nx-dbms-13-02-q02", max(i for i, o in enumerate(p, 1) if o[1] in "sx"))
four = dict(A="x1(A) w1(A) c1 u1(A)", B="s1(A) r1(A) x1(B) u1(A) w1(B) c1 u1(B)", C="s1(A) r1(A) u1(A) x1(B) w1(B) c1 u1(B)", D="s1(A) x1(B) r1(A) w1(B) u1(B) c1 u1(A)")
one("nx-dbms-13-02-q03", {k: judge(list(parse(v)))["strict"] and not judge(list(parse(v)))["rigorous"] for k, v in four.items()})
basic = parse("x1(A) w1(A) u1(A) s2(A) r2(A) c2 u2(A) c1")
assert legal(basic) and not recoverable(data(basic))
dead = stuck(rigorous("w1(A) w1(B) c1"), rigorous("w2(B) w2(A) c2"))
one("nx-dbms-13-02-q04", dict(A=False, B=not dead, C=True, D=False))
answer("nx-dbms-13-02-q05", choices(A=True, B=True, C=recoverable(data(basic)), D=True))
last = {1: 9, 2: 5, 3: 12, 4: 7}
answer("nx-dbms-13-02-q06", sorted(last, key=last.get).index(1) + 1)

# ── deadlocks ───────────────────────────────────────────────────────────────
g = {(1, 2), (2, 3), (3, 1), (4, 3), (5, 4)}
one("nx-dbms-13-03-q01", {k: bool(circle({e for e in g if t not in e})) for k, t in zip("ABCD", (1, 2, 3, 4))})
answer("nx-dbms-13-03-q02", len(queue("s1(A) s2(A) s3(A) x4(A) x5(A)")[1]))
assert [t for t, ts in ((1, 10), (2, 20), (4, 40)) if meet("wait-die", ts, 30) == "dies"] == [4]
answer("nx-dbms-13-03-q03", "A")
arrows = lambda rule: {(a, b) for a in range(5) for b in range(5) if a != b and meet(rule, a, b) == "waits"}  # noqa: E731
answer("nx-dbms-13-03-q04", choices(A=not circle(arrows("wait-die")) and not circle(arrows("wound-wait")), B=True, C=all(a < b for a, b in arrows("wound-wait")), D=not stuck(rigorous("w1(A) c1"), rigorous("w2(A) c2")) and meet("wait-die", 2, 1) == "dies"))
ps = [rigorous("w1(A) w1(B) w1(D) c1"), rigorous("w2(B) w2(C) c2"), rigorous("w3(C) w3(D) c3")]
assert not stuck(*ps) and dead
answer("nx-dbms-13-03-q05", "C")
safe = 0
for turn in itertools.product((1, -1), repeat=3):
    safe += not stuck(*(rigorous(" ".join(f"w{t}({x})" for x in items[::d]) + f" c{t}") for t, items, d in zip((1, 2, 3), ("AB", "BC", "AC"), turn)))
answer("nx-dbms-13-03-q06", safe)

# ── granularity ─────────────────────────────────────────────────────────────
answer("nx-dbms-13-04-q01", "B")
answer("nx-dbms-13-04-q02", choices(A=compatible("IX", "IX"), B=compatible("S", "IX"), C=compatible("SIX", "IS"), D=compatible("IS", "X")))
answer("nx-dbms-13-04-q03", 1 + 1 + 3 + 30)
one("nx-dbms-13-04-q04", dict(A=not compatible("IS", "IX"), B=not compatible("IS", "IX"), C=not compatible("S", "IX"), D=False))
answer("nx-dbms-13-04-q05", "C")

# ── timestamp-ordering ──────────────────────────────────────────────────────
s = plain("r1(X) w2(X) r3(Y) r1(Y) w2(Y) w3(X)")
assert {o[0] for o, f in zip(s, fates(s)) if f == "late"} == {"2"}
answer("nx-dbms-13-05-q01", "B")
s, ts = plain("r2(A) w2(A) r3(A) r1(A) w3(A)"), {"1": 10, "2": 20, "3": 30}
kept = [o for o, f in zip(s, fates(s, ts)) if f == "ok"]
answer("nx-dbms-13-05-q02", sum(max(ts[o[0]] for o in kept if o[1] == act) for act in "rw"))
answer("nx-dbms-13-05-q03", fates(plain("w2(A) w1(A) r3(B) w1(B) w4(A) w3(A)"), thomas=True).count("skip"))
all_first = [("1", "x", "A"), ("1", "x", "B"), *plain("w1(A) w1(B) c1"), ("1", "u", "A"), ("1", "u", "B")]
other = [("2", "x", "A"), ("2", "x", "B"), *plain("r2(B) w2(A) c2"), ("2", "u", "A"), ("2", "u", "B")]
runs = [data(m) for m in mixes(tuple(all_first), tuple(other)) if legal(m)]
early = plain("w1(A) r2(A) c2 c1")
assert set(fates(early)) == {"ok"} and not recoverable(early)
one("nx-dbms-13-05-q04", dict(A=not dead, B=recoverable(early), C=recoverable(early), D=not stuck(all_first, other) and all(map(recoverable, runs))))
again = plain("w2(A) r1(A)")
answer("nx-dbms-13-05-q05", choices(A=True, B=True, C=fates(again) == ["ok", "ok"], D=all(orders(tuple(o for o, f in zip(m, fates(m)) if f == "ok")) for m in mixes(plain("r1(A) w1(B)"), plain("w2(A) r2(B)")))))

# ── mvcc ────────────────────────────────────────────────────────────────────
s = plain("r1(B) w2(A) c2 r1(A) w3(A) r3(A) c3 r1(A)")
answer("nx-dbms-13-06-q01", sum({"0": 12, "2": 10, "3": 7}[u] for _, x, u in snapshot_run(s, dict(A=12, B=3))["seen"] if x == "A"))
together = plain("r1(Z) r2(Z) r3(Z) r4(Z) w1(A) w2(A) w2(B) w3(B) w4(C) c1 c2 c3 c4")
answer("nx-dbms-13-06-q02", 4 - len(snapshot_run(together, dict(A=0, B=0, C=0, Z=0))["lost"]))
sets = {"1": ("XY", "X"), "2": ("YZ", "Z"), "3": ("X", "Y"), "4": ("Z", "Z")}


def skewed(a, b):
    ops = [(t, "r", x) for t in (a, b) for x in sets[t][0]] + [(t, "w", x) for t in (a, b) for x in sets[t][1]] + [(a, "c", ""), (b, "c", "")]
    return not serial_like(tuple(ops), dict(X=0, Y=0, Z=0))


one("nx-dbms-13-06-q03", dict(A=skewed("1", "2"), B=skewed("1", "3"), C=skewed("2", "3"), D=skewed("2", "4")))
both = snapshot_run(plain("r1(A) r2(A) w1(A) w2(A) c1 c2"), dict(A=0))
answer("nx-dbms-13-06-q04", choices(A=True, B=not both["lost"], C=not skewed("1", "3"), D=snapshot_run(plain("w1(A) r2(A) c1 c2"), dict(A=0))["seen"] == [("2", "A", "0")]))
all_ = [dict(t=t, start=a, check=b, end=c, reads=r, writes=w) for t, a, b, c, r, w in (("A", 0, 5, 6, "A", "B"), ("B", 2, 8, 9, "BC", "C"), ("C", 3, 10, 11, "C", "A"), ("D", 7, 12, 13, "B", "D"))]
answer("nx-dbms-13-06-q05", [o["t"] for o in all_ if passes(all_, o)])
left, runs = 10, 0
while left:
    tries = [dict(t=i, start=0, check=1 + i, end=1.5 + i, reads="A", writes="A") for i in range(left)]
    runs += left
    left -= sum(passes(tries, o) for o in tries)
answer("nx-dbms-13-06-q06", runs)

# ── isolation-levels ────────────────────────────────────────────────────────
LADDER = ["dirty read", "non-repeatable read", "phantom"]  # each level stops one more
found = troubles(plain("r1(A) w2(B) c2 r1(B) w3(A) c3 r1(A) c1"))
answer("nx-dbms-13-07-q01", "ABCD"[max(LADDER.index(t) for t in found) + 1])
answer("nx-dbms-13-07-q02", len(troubles(plain("w1(A) r2(A) a1 r2(s1) w3(s1) c3 r2(s1) c2"))))
short = each("s1(A) r1(A) u1(A) x1(A) w1(A) c1 u1(A)", "s2(A) r2(A) u2(A) x2(A) w2(A) c2 u2(A)")
ranged = each("s1(A) r1(A) c1 u1(A)", "x2(B) w2(B) c2 u2(B)")
answer("nx-dbms-13-07-q03", choices(A=any(not orders(data(m)) for m in short), B="phantom" in troubles(plain("r1(s1) w2(s1) c2 r1(s1) c1")), C=all(m[0][0] == m[1][0] for m in ranged), D="dirty read" not in troubles(plain("w1(A) r2(A) c1 c2"))))
keys = [5, 9, 20, 31, 40]
answer("nx-dbms-13-07-q04", sum(1 for n in range(max(k for k in keys if k < 10) + 1, min(k for k in keys if k > 25)) if n not in keys))
rows = {i: "WAITING" if i < 5 else "CONFIRMED" for i in range(8)}
was = {i for i, v in rows.items() if v == "WAITING"}
rows[6] = "WAITING"
now = {i for i, v in rows.items() if v == "WAITING"}
one("nx-dbms-13-07-q05", dict(A=False, B=not was <= now, C=was != now and was <= now, D=False))

all_answered("nx-dbms-13-")
