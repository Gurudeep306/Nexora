"""Chapter 4: what the lessons and figures say, worked out from the definitions of the operators (_lib_ra.py)."""
from _figs04 import FIGS
import random

from _lib_ra import ask, differ, of_figure, one, tables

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
# ── set-operations ──────────────────────────────────────────────────────────
r = dict(r=("A", [(1,), (2,), (3,), (5,)]), s=("A", [(3,), (6,)]))
assert one("r − s", **r) == {1, 2, 5} and one("r − (r − s)", **r) == one("r ∩ s", **r) == {3}
two = of_figure(FIGS["set-walk"]["tables"])
assert [len(ask(x["expr"], db=two)) for x in FIGS["set-walk"]["ask"]] == [5, 1, 3, 1]
db = of_figure(FIGS["set-self"]["tables"])
assert set(db["student"][1]) == {(1, "Asha"), (2, "Ravi"), (3, "Nisha"), (7, "Ravi")} and [len(ask(x["expr"], db=db)) for x in FIGS["set-self"]["ask"]] == [2, 6, 1]
assert one("π[a.roll](σ[a.roll = b.roll ∧ a.course_id < b.course_id](ρ[a](enrolled) × ρ[b](enrolled)))") == {1, 2, 3, 5}

# ── joins ───────────────────────────────────────────────────────────────────
db = of_figure(FIGS["join-groups"]["tables"])
assert db["R"][1] == [(1, 10), (1, 30), (2, 20), (4, 50)] and db["S"][1] == [(1, 20), (1, 40), (1, 60), (2, 10), (3, 70)]
assert len(ask("R ⋈ S", db=db)) == 7 and len(ask("σ[B < C](R ⋈ S)", db=db)) == len(ask(FIGS["join-groups"]["ask"][1]["expr"], db=db)) == 5
half = dict(R=("P Q X", [(1, "a", 5)]), S=("P Q Y", [(1, "b", 7)]))
assert not ask("π[P](R ⋈ S)", **half) and one("π[P](R) ⋈ π[P](S)", **half) == {1}
assert differ("σ[pay > 1 ∧ city = 2 ∧ emp.did = dept.did](emp × dept)", "σ[pay > 1](emp) ⋈[emp.did = dept.did] σ[city = 2](dept)", {"emp": "eid did pay", "dept": "did city"}) is None
assert FIGS["join-push"]["before"].startswith("σ[year = 2]") and len(ask("σ[year = 2](student)")) == 3

# ── join-sizes ──────────────────────────────────────────────────────────────
assert [len(ask(x["expr"], db=of_figure(FIGS["size-same"]["tables"]))) for x in FIGS["size-same"]["ask"]] == [0, 2, 6]
wide = dict(R=("A B C", [(i, i, i % 7) for i in range(500)]), S=("B D", [(i, i) for i in range(80)]))
assert len({b: (a, c) for a, b, c in wide["R"][1]}) == 500 and len(ask("R ⋈ S", **wide)) == 80  # B is a key of R, and 80 is reached

# ── outer-joins ─────────────────────────────────────────────────────────────
db = of_figure(FIGS["outer-sides"]["tables"])
assert ask("R ⟗ S", db=db) == {(2, 6, 8), (2, 7, 8), (1, 5, None), (3, None, 9)}
db = of_figure(FIGS["outer-filter"]["tables"])
assert db["r"][1] == [(1, 3), (2, 7), (3, 4)] and db["s"][1] == [(3, "x"), (7, "y"), (9, "z")]
assert [len(ask(x["expr"], db=db)) for x in FIGS["outer-filter"]["ask"]] == [3, 3, 1]

# ── division ────────────────────────────────────────────────────────────────
db = of_figure(FIGS["div-list"]["tables"])
assert not ask("own ÷ brand", db=db) and one("own ÷ π[bid](own)", db=db) == {"e1", "e3"}
db = of_figure(FIGS["div-missing"]["tables"])
gaps = ask("(π[roll](took) × cs) − took", db=db)
assert len(ask("π[roll](took) × cs", db=db)) == 18 and len(gaps) == 9 and sorted(sum(g[0] == r for g in gaps) for r in (2, 3, 4, 6)) == [1, 2, 3, 3]
assert one("took ÷ cs", db=db) == {1, 5} and one(FIGS["div-times"]["ask"][0]["expr"], db=of_figure(FIGS["div-times"]["tables"])) == {1, 5}

# ── writing-queries ─────────────────────────────────────────────────────────
three = {"student": "roll* name dept", "enrolled": "roll cid", "course": "cid* title dept"}
for db in (tables(random.Random(i), three) for i in range(300)):
    want = {(n,) for r_, n, _ in db["student"][1] if any((r_, c) in db["enrolled"][1] for c, t, _ in db["course"][1] if t == 1)}
    assert ask("π[name](student ⋈ π[roll](enrolled ⋈ σ[title = 1](course)))", db=db) == want
assert differ("π[name](student ⋈ π[roll](enrolled ⋈ σ[title = 1](course)))", "π[name](student ⋈ enrolled ⋈ σ[title = 1](course))", three)
assert [len(ask(x["expr"])) for x in FIGS["write-way"]["ask"]] == [4, 1, 3]
db = of_figure(FIGS["write-not"]["tables"])
assert [one(x["expr"], db=db) for x in FIGS["write-not"]["ask"]] == [{1, 3}, {3, 4}] and [one(x["expr"], db=db) for x in FIGS["write-both"]["ask"]] == [set(), {1}]
for db in (tables(random.Random(i), {"I": "firm roll", "O": "firm roll"}) for i in range(300)):
    want = {(r_,) for _, r_ in db["I"][1] if all((f, r_) in db["O"][1] for f, x in db["I"][1] if x == r_)}
    assert ask("π[roll](I) − π[roll](I − O)", db=db) == want

# ── reading-queries ─────────────────────────────────────────────────────────
db = of_figure(FIGS["read-some"]["tables"])
assert one("π[id](emp ⋈[age > age1] ρ[b(id1, age1)](emp))", db=db) == {"e1", "e3"} and one(FIGS["read-parts"]["ask"][0]["expr"], db=db) == {"e2", "e4"}
db = of_figure(FIGS["read-own"]["tables"])
assert one("π[id](emp ⋈[emp.id = dep.of ∧ emp.age ≤ dep.age] dep)", db=db) == {"e2", "e3"}
marks = dict(boys=("b m", [("b1", 50), ("b2", 70)]), girls=("g mark", [("g1", 60), ("g2", 80)]))
assert one("π[g](girls) − π[g](girls ⋈[mark ≤ m] boys)", **marks) == {"g2"}

# ── extended-algebra ────────────────────────────────────────────────────────
assert [one(x["expr"]) for x in FIGS["ext-bag"]["ask"]] == [{370000}, {300000}]
means = {d: m for d, m in ask("γ[dept_id; avg(salary) → mean](teacher)")}
assert round(means["CS"], 2) == 76666.67 and means["EE"] == 80000 and means["ME"] == 60000
assert [{x[0] for x in ask(x["expr"])} for x in FIGS["ext-having"]["ask"]] == [{"CS"}, {"CS"}, {"CS", "EE"}]
assert differ("π[A](σ[C = 1](r × s))", "π[A](σ[C = 1](r ⋈ s))", {"r": "A B", "s": "B C"})

print("chapter 4: figures and open examples agree with the definitions")
