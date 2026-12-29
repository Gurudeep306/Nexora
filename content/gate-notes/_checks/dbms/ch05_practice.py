"""The answers of chapter 5's own practice questions, worked out from the words of each question."""
import itertools

import _lib_rc as rc
from _practice import all_answered, answer, choices
from ch05_tricks import RS, differ, endless, in_sql, run

# ── tuple-calculus ──────────────────────────────────────────────────────────
PB = {"passenger": "pid* name", "booking": "pid train status"}
want = "select distinct name from passenger, booking where passenger.pid = booking.pid and status = 1"
q = {"A": "{ p.name | p ∈ passenger ∧ ∃b ∈ booking (b.status = 1) }", "B": "{ p.name | p ∈ passenger ∧ ∃b ∈ booking (b.pid = p.pid ∧ b.status = 1) }",
     "D": "{ p.name | p ∈ passenger ∧ ¬∃b ∈ booking (b.pid = p.pid ∧ b.status ≠ 1) }"}
assert "name" not in PB["booking"].split()  # C asks a row of booking for it
answer("nx-dbms-05-01-q01", "".join(o for o, x in q.items() if differ(x, want, PB) is None))
answer("nx-dbms-05-01-q02", choices(**{o: differ(a, b, RS, n=400) is None for o, (a, b) in {
    "A": ("{ t | t ∈ r ∧ t ∈ s }", "r ∩ s"), "B": ("{ t | t ∈ r ∧ (t.A = 1 ∨ t.B = 2) }", "σ[A = 1](r) ∪ σ[B = 2](r)"),
    "C": ("{ t.A | t ∈ r ∧ t ∈ s }", "π[A](r) ∩ π[A](s)"), "D": ("{ t | t ∈ r ∧ ¬∃u ∈ s (u.A = t.A) }", "r − s")}.items()}))
one = {"r": ("A B", [(1, 2)]), "s": ("A B", [(1, 3)])}
assert run("{ t.A | t ∈ r ∧ t ∈ s }", one) == set() and run("π[A](r) ∩ π[A](s)", one) == {(1,)}
SPC = {"S": "sid* sname", "P": "pid* color", "C": "sid pid"}
whole = lambda d: {c[0] for c in d["C"][1]} <= {s[0] for s in d["S"][1]} and {c[1] for c in d["C"][1]} <= {p[0] for p in d["P"][1]}  # noqa: E731
want = "select distinct C.sid from S, C, P where S.sid = C.sid and C.pid = P.pid and P.color = 1"
q = {"A": "π[sid](C ⋈ σ[color = 1](P))", "B": "{ c.sid | c ∈ C ∧ ∃p ∈ P (p.pid = c.pid ∧ p.color = 1) }",
     "C": "{ s.sid | s ∈ S ∧ ∃c ∈ C (∃p ∈ P (c.sid = s.sid ∧ p.color = 1)) }", "D": "select distinct C.sid from C, P where C.pid = P.pid and P.color = 1"}
answer("nx-dbms-05-01-q03", "".join(o for o, x in q.items() if differ(x, want, SPC, only=whole, n=1500) is not None))
db = {"passenger": ("pid name", [(1, "Asha"), (2, "Ravi"), (3, "Asha")]), "booking": ("pid train", [(1, 7), (1, 8), (3, 7), (2, 8)])}
answer("nx-dbms-05-01-q04", len(in_sql("select name from passenger p, booking b where p.pid = b.pid", db)) - len(run("{ p.name | p ∈ passenger ∧ ∃b ∈ booking (b.pid = p.pid) }", db)))
answer("nx-dbms-05-01-q05", len(rc.answer("{ x.id | x ∈ emp ∧ ∃y ∈ emp (y.sal > x.sal) ∧ ∃z ∈ emp (z.sal < x.sal) }", emp=("id sal", [(1, 40), (2, 70), (3, 70), (4, 55), (5, 90)]))))

# ── for-all ─────────────────────────────────────────────────────────────────
say = {"A": lambda r, o: all(x <= 5 for x in r), "B": lambda r, o: any(x <= 5 for x in r), "C": lambda r, o: not any(x > 5 for x in r), "D": lambda r, o: any(x > 5 for x in o)}
sets = [(r, [x for x in (3, 5, 6, 9) if x not in r]) for k in range(5) for r in itertools.combinations((3, 5, 6, 9), k)]
answer("nx-dbms-05-02-q01", "".join(o for o, f in say.items() if all(f(r, other) == (not all(x > 5 for x in r)) for r, other in sets)))
q = "{ a.author | a ∈ book ∧ ∀b ∈ book (b.author ≠ a.author ∨ b.price > 2) }"
want = {"A": "having max(price) > 2", "B": "having max(price) <= 2", "C": "having min(price) > 2", "D": "having max(price) = (select max(price) from book)"}
answer("nx-dbms-05-02-q02", "".join(o for o, h in want.items() if differ(q, f"select author from book group by author {h}", {"book": "id* author price"}) is None))
ok = dict.fromkeys("ABCD", True)
for T, Y in itertools.product(range(3), repeat=2):
    for bits in range(1 << (T * Y)):
        P = lambda t, y: bits >> (t * Y + y) & 1  # noqa: E731
        ae, ea = all(any(P(t, y) for y in range(Y)) for t in range(T)), any(all(P(t, y) for t in range(T)) for y in range(Y))
        ok["A"] &= T > 0 or ae
        ok["B"] &= Y > 0 or not ea
        ok["C"] &= ae or not ea
        ok["D"] &= ea or not ae
answer("nx-dbms-05-02-q03", choices(**ok))
S = {"sale": "shop month amount"}
got = "select shop from sale where amount > 1 group by shop having count(*) >= 2"  # the set inside the bars, counted for one shop
says = {"A": "select distinct shop from sale where amount > 1 group by shop, month having count(*) >= 2", "B": "select shop from (select * from sale where amount > 1) group by shop having count(*) >= 2",
        "C": "select shop from sale where amount > 1 group by shop having count(distinct month) >= 2", "D": "select shop from sale group by shop having sum(amount) > 2"}
answer("nx-dbms-05-02-q04", "".join(o for o, x in says.items() if differ(got, x, S, n=500, most=6) is None))
answer("nx-dbms-05-02-q05", len(rc.answer("{ p | p ∈ passenger ∧ ∀b ∈ booking (b.pid = p.pid ⇒ b.fare > 600) }",
    passenger=("pid", [(i,) for i in range(1, 6)]), booking=("pid fare", [(1, 900), (1, 300), (2, 700), (3, 800), (3, 650), (4, 200)]))))

# ── safe-queries ────────────────────────────────────────────────────────────
AB = {"A": "k m", "B": "m n"}
q = "{ ⟨x, z⟩ | ∃y (⟨y, x⟩ ∈ A ∧ ⟨z, y⟩ ∈ B) }"
answer("nx-dbms-05-03-q01", "".join(o for o, e in {"A": "π[A.m, B.n](A ⋈[A.k = B.m] B)", "B": "π[A.k, B.m](A ⋈[A.m = B.n] B)", "C": "π[A.m, B.m](A ⋈[A.k = B.n] B)", "D": "π[A.m, B.m](A ⋈[A.m = B.m] B)"}.items() if differ(q, e, AB) is None))
one = {"r": "A", "s": "A"}
answer("nx-dbms-05-03-q02", choices(**{o: not endless(x, one, some=True) for o, x in {
    "A": "{ t | t ∈ r ∧ ∀u ∈ s (u.A ≠ t.A) }", "B": "{ t | ∀u ∈ s (u.A ≠ t.A) }", "C": "{ t | ∃u ∈ r (t.A = u.A) ∨ ∃v ∈ s (t.A = v.A) }"}.items()}, D=False))
low = "{ t | ∃u ∈ r (t.A < u.A) }"  # smaller values without end: here the world grows downwards
assert len(rc.answer(low, outside=(-1, -2, -3), r=("A", [(1,)]))) == 3 and len(rc.answer(low, outside=tuple(range(-9, 0)), r=("A", [(1,)]))) == 9
answer("nx-dbms-05-03-q03", "".join(o for o, x in {
    "A": "{ ⟨x⟩ | ∃y (⟨x, y⟩ ∈ R ∧ y > 2) }", "B": "{ ⟨x⟩ | ∃y (⟨y, x⟩ ∈ R) ∧ ¬∃z (⟨x, z⟩ ∈ R) }", "C": "{ ⟨x, y⟩ | ⟨x, 1⟩ ∈ R ∧ ⟨1, y⟩ ∈ R }", "D": "{ ⟨x, y⟩ | ∃z (⟨x, z⟩ ∈ R ∧ ¬(⟨z, y⟩ ∈ R)) }"}.items() if endless(x, {"R": "a b"}, some=True)))
# A and C are Codd's theorem (ch05_tricks.py, the_same_power); B fails for a query that grows; D: a formula with k atoms sees paths of at most k arrows.
answer("nx-dbms-05-03-q04", choices(A=True, B=not endless("{ t | ¬(t ∈ r) }", one, some=True), C=True, D=False))
R = {"R": ("a b", [(1, 2), (2, 2), (2, 3), (3, 1), (4, 2)])}
answer("nx-dbms-05-03-q05", len(run("{ ⟨x, y⟩ | ∃z (⟨x, z⟩ ∈ R ∧ ⟨z, y⟩ ∈ R) ∧ ¬(⟨x, y⟩ ∈ R) }", R)))
answer("nx-dbms-05-03-q06", len(rc.answer("{ ⟨p, y⟩ | ∃c (⟨p, c⟩ ∈ R ∧ ⟨c, y⟩ ∈ S) }", R=("P Q", [(1, 5), (2, 5), (3, 6), (4, 7)]), S=("X Y", [(5, 1), (5, 2), (7, 3), (8, 4)]))))

all_answered("nx-dbms-05-")
