"""The answers of chapter 4's own practice questions, worked out from the words of each question."""
from _lib_ra import ask, differ
from _practice import all_answered, answer, choices

# ── select-project ──────────────────────────────────────────────────────────
answer("nx-dbms-04-01-q01", len(ask("π[Q, S](σ[P < 6 ∧ S ≥ 4](r))", r=("P Q S", [(1, "a", 4), (2, "b", 4), (3, "a", 6), (4, "a", 4), (5, "b", 2), (6, "a", 6)]))))
answer("nx-dbms-04-01-q02", 6 * 8 - max(6, 8))  # both ends are reached: ch04_tricks.py, key_or_values
R = {"r": "A* B C"}
answer("nx-dbms-04-01-q03", choices(
    A=all(len(ask("π[A, B](r)", r=("A B C", t))) == len(t) for t in ([(1, 1, 1), (2, 1, 1)], [(1, 1, 1)])), B=differ("σ[B = 1](r)", "r", R, only=lambda db: db["r"][1] and all(x[1] == 1 for x in db["r"][1]), n=20) is not None,
    C=True, D=differ("σ[B = 1](r) ∪ σ[B ≠ 1](r)", "r", R) is None))
long, r = "π[A](σ[B = 1](π[A, B](σ[C = 2](r))))", {"r": "A B C"}
assert differ(long, "π[A](σ[B = 1 ∧ C = 2](r))", r) is None and differ(long, "π[A](σ[B = 1 ∨ C = 2](r))", r)
answer("nx-dbms-04-01-q04", "B")
RS = {"r": "A B", "s": "A B"}
answer("nx-dbms-04-01-q05", choices(**{o: differ(a, b, RS) is None for o, (a, b) in {
    "A": ("π[A](r ∪ s)", "π[A](r) ∪ π[A](s)"), "B": ("π[A](r − s)", "π[A](r) − π[A](s)"), "C": ("σ[A = 1](r − s)", "σ[A = 1](r) − σ[A = 1](s)"), "D": ("σ[A = 1 ∨ B = 1](r)", "σ[A = 1](r) ∪ σ[B = 1](r)")}.items()}))

# ── set-operations ──────────────────────────────────────────────────────────
r, s = set(range(40)), set(range(25, 50))
assert (len(r), len(s), len(r | s)) == (40, 25, 50)
answer("nx-dbms-04-02-q01", len(r - (r - s)))
answer("nx-dbms-04-02-q02", choices(**{o: differ(e, "r ∩ s", RS) is None for o, e in {"A": "s − (s − r)", "B": "(r ∪ s) − (r − s)", "C": "(r ∪ s) − ((r − s) ∪ (s − r))", "D": "r − (s − r)"}.items()}))
answer("nx-dbms-04-02-q03", len(ask("ρ[e1](e) ⋈[e1.name = e2.name ∧ e1.regno ≠ e2.regno] ρ[e2](e)", e=("regno name", list(enumerate(["Asha"] * 3 + ["Ravi"] * 2 + ["Nisha"]))))))
answer("nx-dbms-04-02-q04", 4 - 1)  # why k copies are needed: ch04_tricks.py, fingers
LOOSE = "π[p1.city](σ[p1.city = p2.city ∧ p2.city = p3.city ∧ p1.pid ≠ p2.pid ∧ p2.pid ≠ p3.pid](ρ[p1](P) × ρ[p2](P) × ρ[p3](P)))"
assert {c: (c,) in ask(LOOSE, P=("pid city", [(i, n) for i, n in enumerate("abbccc")])) for c in "abc"} == {"a": False, "b": True, "c": True}
answer("nx-dbms-04-02-q05", "B")

all_answered("nx-dbms-04-")
