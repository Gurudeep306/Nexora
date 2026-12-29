"""Chapter 5: what the lessons and figures say, worked out from the definition of the calculus (_lib_rc.py)."""
import _lib_rc as rc
from _figs05 import FIGS
from _lib_ra import ask, of_figure
from ch05_tricks import RS, differ, endless, run, shown

FIGS.check()

# ── tuple-calculus ──────────────────────────────────────────────────────────
everybody = {"Asha Verma", "Ravi Kumar", "Meera Nair", "Zoya Sheikh"}
first = lambda *a: {r[0] for r in shown(*a)}  # noqa: E731
assert first("tup-walk") == {"Asha Verma", "Divya Rao", "Ravi Kumar"} and first("tup-walk", 1) == {"Ravi Kumar", "Meera Nair", "Imran Khan", "John Mathew", "Zoya Sheikh"} and first("tup-walk", 2) == {"Delhi", "Jaipur", "Mumbai", "Ahmedabad"}
assert sum(r[2] == "Delhi" for r in of_figure(FIGS["tup-walk"]["tables"])["passenger"][1]) == 3
assert first("tup-witness") == {"Asha Verma", "Meera Nair"} and first("tup-witness", 1) == everybody
rail = of_figure(FIGS["tup-lab"]["tables"])
assert [len(rc.answer(t, db=rail)) for t in FIGS["tup-lab"]["tries"]] == [1, 2, 4]
assert rc.answer("{ p.name | p ∈ passenger ∧ ∃b ∈ booking (b.train_no = 1) }", db=rail) == set()  # no booking on it: nobody
KS = {"r": "k c", "s": "k v"}
assert differ("{ p.c | p ∈ r ∧ ∃b ∈ s (b.k = p.k ∧ b.v = 1) }", "π[c](r ⋈ σ[v = 1](s))", KS) is None
last = FIGS["tup-four"]["steps"][-1]
four = [run(last[w].replace("…", ""), rail) for w in ("algebra", "tuple", "domain", "sql")]
assert four == [{("Asha Verma",), ("Ravi Kumar",)}] * 4
whole = of_figure({"passenger": {"of": "passenger", "cols": "pid name city"}, "booking": {"of": "booking", "cols": "pid train_no status"}})
assert [run(last[w], whole) for w in ("algebra", "tuple", "domain", "sql")] == [{("Asha Verma",), ("Ravi Kumar",), ("Divya Rao",)}] * 4  # tests/database-queries.test.js asks PostgreSQL
PB = {"passenger": "pid* name", "booking": "pid train_no status"}
right = "π[name](passenger ⋈ σ[status = 2](booking))"
assert differ(right, "select distinct name from passenger p, booking b where p.pid = b.pid and status = 2", PB) is None
assert differ(right, "{ p.name | p ∈ passenger ∧ ∃b ∈ booking (b.status = 2) }", PB)

# ── for-all ─────────────────────────────────────────────────────────────────
assert [all(r[1] >= 400 for r in of_figure(a["tables"])["fare"][1]) for a in FIGS["all-stop"]["ask"]] == [False, True, True]
staff = of_figure(FIGS["all-imply"]["tables"])
assert {r[0] for r in rc.answer("{ e.name | e ∈ emp ∧ ∀x ∈ emp (x.boss = e.name ⇒ x.sex = 'm') }", db=staff)} == {"Asha", "Omar", "Zoya", "Kiran"}
assert first("all-forms") == first("all-forms", 1) == {"Asha Verma", "Meera Nair", "Zoya Sheikh"} and shown("all-forms", 2) == set()
b = {"p": "pid*", "b": "pid status"}
assert differ("{ x | x ∈ p ∧ ¬∃y ∈ b (y.pid = x.pid ∧ y.status ≠ 2) }", "{ x | x ∈ p ∧ ∀y ∈ b (y.pid = x.pid ⇒ y.status = 2) }", b) is None
assert first("all-every") == {"Asha Verma", "Divya Rao"} and shown("all-every", 1) == set()
share = of_figure(FIGS["all-share"]["tables"])
passed = {(n, e) for n, e, m in share["result"][1] if m > 35}
part = lambda s, e="MS": [(n, x) in passed for t, n, x in share["entry"][1] if t == s and x in e]  # noqa: E731
assert [(sum(part(s)), len(part(s))) for s in "PQ"] == [(2, 3), (1, 4)] and (sum(part("P", "S")), len(part("P", "S"))) == (0, 1)

# ── safe-queries ────────────────────────────────────────────────────────────
assert first("dom-letters") == {"Asha Verma", "Ravi Kumar"} and len(shown("dom-letters", 1)) == 5
assert first("dom-tie") == {"Asha Verma", "Meera Nair"} and shown("dom-tie", 1) == {("Ravi Kumar", "CAN"), ("Ravi Kumar", "WL")}
for name, want in {"safe-grow": [True, False], "safe-column": [False, True, False], "safe-x-or": [True], "safe-x-every": [True]}.items():
    d = FIGS[name]
    assert [rc.grows(a["query"], db=of_figure(d["tables"])) for a in d["ask"]] == want, name
assert differ("{ ⟨u⟩ | ∃v, w (⟨u, v⟩ ∈ R ∧ ⟨w, v⟩ ∈ S) }", "π[P](R ⋈[R.Q = S.Y] S)", {"R": "P Q", "S": "X Y"}) is None
three = ["{ t | t ∈ r ∧ ¬(t ∈ s) }", "{ t | ¬(t ∈ r) ∧ ¬(t ∈ s) }", "{ t | ∃u ∈ r (t.A = u.A) ∧ ¬∃v ∈ s (t.A = v.A) }"]
one = {"r": "A", "s": "A"}
assert [endless(q, one, some=True) for q in three] == [False, True, False] and all(differ(three[k], "r − s", one) is None for k in (0, 2))
for name in ("safe-mirror", "tup-x-select", "tup-x-minus", "safe-x-join"):
    for a in FIGS[name]["ask"]:
        db = of_figure(FIGS[name]["tables"])
        assert ask(a["algebra"], db=db) == rc.answer(a["calculus"], db=db), (name, a["name"])
        assert differ(a["algebra"], a["calculus"], RS if name != "safe-x-join" else {"r": "A B", "s": "B C"}) is None, (name, a["name"])

# Every rule sheet formula stands in docs/gate/dbms/formulas/05.json and is one of the comparisons above or in ch05_tricks.py.
print("chapter 5: the lessons' own claims hold")
