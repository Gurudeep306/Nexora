"""Chapter 4: what the lessons and figures say, worked out from the definitions of the operators (_lib_ra.py)."""
from _figs04 import FIGS
from _lib_ra import ask, differ, of_figure, one

FIGS.check()
d = FIGS["sel-fill"]
RIGHT = [g["right"] for g in d["gaps"]]

# ── select-project ──────────────────────────────────────────────────────────
assert len(ask("π[name](σ[year = 2](student))")) == 3
r = dict(r=("A B C", [(1, 5, "x"), (2, 5, "y"), (3, 7, "x"), (4, 5, "x"), (5, 9, "y")]))
assert ask("π[B](σ[C = 'x'](r))", **r) == {(5,), (7,)} and len(ask("σ[C = 'x'](r)", **r)) == 3
assert one("π[{}](σ[{} {} cgpa > 8](student))".format(*RIGHT), **{k: (" ".join(c), v) for k, (c, v) in of_figure(d["tables"]).items()}) == {"Nisha", "Divya"}
for a, b in (("σ[A = 1](σ[B = 1](r))", "σ[A = 1 ∧ B = 1](r)"), ("π[A](π[A, B](r))", "π[A](r)"), ("π[A, B](σ[A > 1](r))", "σ[A > 1](π[A, B](r))"), ("σ[A > 1](r ∪ s)", "σ[A > 1](r) ∪ σ[A > 1](s)")):
    assert differ(a, b, {"r": "A B C", "s": "A B C"}) is None, (a, b)
print("chapter 4: figures and open examples agree with the definitions")
