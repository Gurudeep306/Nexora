"""The figures of chapter 5, relational calculus. Run `python3 content/gate-notes/_checks/dbms/_figs05.py` after a change."""
from _figs import Figures

FIGS = Figures("05")
add = FIGS.add


def ask(*pairs):
    """(name on the button, query) or (name, query, last sentence)."""
    return [dict(name=p[0], query=p[1], **({"end": p[2]} if len(p) > 2 else {})) for p in pairs]


STUD = {"cols": "roll* name dept", "rows": [[1, "Asha", "CS"], [2, "Ravi", "CS"], [3, "Nisha", "EE"], [4, "Omar", "ME"]]}
TOOK = {"cols": "roll* course* marks", "rows": [[1, "C1", 92], [1, "C2", 75], [2, "C1", 68], [3, "C1", 95]]}
SCHOOL = {"stud": STUD, "took": TOOK}

# ── tuple-calculus ──────────────────────────────────────────────────────────
add("tup-walk", "calculus/walk", "Every row is a candidate", "Which queries need a second variable?", wide=True, tables={"stud": STUD}, called="name",
    ask=ask(("CS", "{ s.name | s ∈ stud ∧ s.dept = 'CS' }"), ("not CS", "{ s.name | s ∈ stud ∧ ¬(s.dept = 'CS') }"), ("departments", "{ s.dept | s ∈ stud }")))
add("tup-witness", "calculus/walk", "Looking for a witness", "Then forget the tie: who comes in?", wide=True, tables=SCHOOL, called="name",
    ask=ask(("with C1", "{ s.name | s ∈ stud ∧ ∃e ∈ took (e.roll = s.roll ∧ e.course = 'C1') }"), ("without the tie", "{ s.name | s ∈ stud ∧ ∃e ∈ took (e.course = 'C1') }", "The formula says nothing about s any more, so everybody is in."), ("without any course", "{ s.name | s ∈ stud ∧ ¬∃e ∈ took (e.roll = s.roll) }")))
add("tup-lab", "calculus/lab", "Your own query", "Change one of these, or write your own.", wide=True, tables=SCHOOL, called="name",
    tries=["{ s.name | s ∈ stud ∧ ∃e ∈ took (e.roll = s.roll ∧ e.marks > 90) }", "{ s.name | s in stud and not exists e in took (e.roll = s.roll and e.course = 'C2') }", "{ e.course | e ∈ took ∧ e.marks ≥ 70 }"])
add("tup-four", "calculus/languages", "Names of students with more than 90 in C1", "Follow one part through all four lines.", wide=True, tables=SCHOOL, steps=[
    dict(say=["What is shown", "The name comes first in every language: as π, in front of the bar, or behind SELECT."], algebra="π[name](…)", tuple="{ s.name | … }", domain="{ ⟨n⟩ | … }", sql="SELECT DISTINCT name …"),
    dict(say=["Where it comes from", "Two tables are needed. Tuple calculus names one row of each, domain calculus one letter for each column."], algebra="π[name](… (stud … took))", tuple="{ s.name | s ∈ stud ∧ ∃e ∈ took (…) }", domain="{ ⟨n⟩ | ∃r, d, m (⟨r, n, d⟩ ∈ stud ∧ ⟨…, …, m⟩ ∈ took …) }", sql="SELECT DISTINCT name FROM stud, took WHERE …"),
    dict(say=["What ties them", "The same roll number: by the natural join, by an equality, or by using the letter r twice."], algebra="π[name](… (stud ⋈ took))", tuple="{ s.name | s ∈ stud ∧ ∃e ∈ took (e.roll = s.roll ∧ …) }", domain="{ ⟨n⟩ | ∃r, d, m (⟨r, n, d⟩ ∈ stud ∧ ⟨r, …, m⟩ ∈ took …) }", sql="SELECT DISTINCT name FROM stud, took WHERE stud.roll = took.roll AND …"),
    dict(say=["What is tested", "The two conditions are the same everywhere. All four are run on these rows and give the same answer."], algebra="π[name](σ[course = 'C1' ∧ marks > 90](stud ⋈ took))", tuple="{ s.name | s ∈ stud ∧ ∃e ∈ took (e.roll = s.roll ∧ e.course = 'C1' ∧ e.marks > 90) }",
         domain="{ ⟨n⟩ | ∃r, d, m (⟨r, n, d⟩ ∈ stud ∧ ⟨r, 'C1', m⟩ ∈ took ∧ m > 90) }", sql="SELECT DISTINCT name FROM stud, took WHERE stud.roll = took.roll AND course = 'C1' AND marks > 90"),
])

# ── for-all ─────────────────────────────────────────────────────────────────
MARKS = lambda *m: {"r": {"cols": "id* marks", "rows": [[i + 1, x] for i, x in enumerate(m)]}}  # noqa: E731
add("all-stop", "calculus/all", "All pass, or nobody fails", "What is true when the table is empty?", wide=True, label="Table", ask=[
    dict(name="one fails", tables=MARKS(70, 55, 30, 80), table="r", test="t.marks ≥ 40"), dict(name="all pass", tables=MARKS(70, 55, 80), table="r", test="t.marks ≥ 40"), dict(name="no row", tables=MARKS(), table="r", test="t.marks ≥ 40")])
STAFF = {"emp": {"cols": "name* sex boss", "rows": [["Asha", "f", "Ravi"], ["Ravi", "m", "Zoya"], ["Omar", "m", "Zoya"], ["Zoya", "f", None], ["Kiran", "m", "Ravi"]]}}
add("all-imply", "calculus/imply", "Rows outside the condition do not matter", "Choose Ravi, Zoya and then Asha.", wide=True, tables=STAFF, outer="emp", inner="emp", who=["Ravi", "Zoya", "Asha"], **{"if": "x.boss = e.name", "then": "x.sex = 'm'"},
    words=["boss is e?", "male?"], called="name", yes="Nobody below them is a woman.", no="Somebody below them is a woman.")
add("all-every", "calculus/walk", "Every CS course", "Whom does one missing course throw out?", wide=True, called="name",
    tables={"stud": {"cols": "roll* name", "rows": [[1, "Asha"], [2, "Ravi"], [3, "Nisha"]]}, "cs": {"cols": "course*", "rows": [["C1"], ["C2"]]}, "took": {"cols": "roll* course*", "rows": [[1, "C1"], [1, "C2"], [2, "C1"], [3, "C2"]]}},
    ask=ask(("every course", "{ s.name | s ∈ stud ∧ ∀c ∈ cs (∃e ∈ took (e.roll = s.roll ∧ e.course = c.course)) }"), ("one row for all", "{ s.name | s ∈ stud ∧ ∃e ∈ took (∀c ∈ cs (e.roll = s.roll ∧ e.course = c.course)) }", "Nobody. The order was changed: now a single row would have to hold both courses.")))
add("all-share", "calculus/share", "More than 35 percent", "Move the limit.", wide=True, table="entry", by="school", test="∃b ∈ result (b.no = x.no ∧ b.exam = x.exam ∧ b.marks > 35)", over=35, words=["passed", "all"],
    tables={"entry": {"cols": "school no* exam*", "rows": [["P", 1, "M"], ["P", 1, "S"], ["P", 2, "M"], ["Q", 3, "M"], ["Q", 4, "M"], ["Q", 4, "S"], ["Q", 5, "S"]]}, "result": {"cols": "no* exam* marks", "rows": [[1, "M", 60], [1, "S", 20], [2, "M", 50], [3, "M", 80], [4, "M", 10], [4, "S", 30], [5, "S", 35]]}},
    end="The entries of all exams stand in one set. No exam is looked at alone.")

# ── domain-calculus ─────────────────────────────────────────────────────────
add("dom-tie", "calculus/letters", "One letter in two places", "Which columns get the same letter?", wide=True, tables=SCHOOL, ask=ask(("names in C1", "{ ⟨n⟩ | ∃r, d, m (⟨r, n, d⟩ ∈ stud ∧ ⟨r, 'C1', m⟩ ∈ took) }"), ("over 90", "{ ⟨n, m⟩ | ∃r, d, c (⟨r, n, d⟩ ∈ stud ∧ ⟨r, c, m⟩ ∈ took ∧ m > 90) }")))

# ── safety-and-power ────────────────────────────────────────────────────────
ONE = {"r": {"cols": "A", "rows": [[1], [2]]}, "s": {"cols": "A", "rows": [[2], [5]]}}
add("safe-grow", "calculus/grows", "The world gets larger", "Which answers do not notice the new values?", wide=True, tables=ONE, more=[7, 8, 9], label="Query", ask=[
    dict(name="not in r", query="{ t | ¬(t ∈ r) }", safe="Each new value is one more answer. With all numbers the answer would never end."),
    dict(name="in s, not in r", query="{ t | t ∈ s ∧ ¬(t ∈ r) }", safe="t has to be a row of s first. The ¬ only takes away from a finite list."),
    dict(name="A ≠ 1", query="{ t | ∃u ∈ r (t.A ≠ u.A) }", safe="t is tied to r only by ≠. Every new value is different from 1, so it comes in.")])
ALG = {"r": {"cols": "A B", "rows": [[1, 5], [2, 6], [3, 5]]}, "s": {"cols": "A B", "rows": [[2, 6], [4, 7]]}}
add("safe-mirror", "calculus/mirror", "Each operator has its formula", "Go through all five.", wide=True, tables=ALG, ask=[
    dict(name="σ", algebra="σ[B = 5](r)", calculus="{ t | t ∈ r ∧ t.B = 5 }", why="A condition is one more part behind ∧."),
    dict(name="π", algebra="π[A](r)", calculus="{ t.A | t ∈ r }", why="Only the wanted column stands in front of the bar."),
    dict(name="∪", algebra="r ∪ s", calculus="{ t | t ∈ r ∨ t ∈ s }", why="In one or in the other: ∨."),
    dict(name="−", algebra="r − s", calculus="{ t | t ∈ r ∧ ¬(t ∈ s) }", why="In the first and not in the second. t ∈ r keeps the answer finite."),
    dict(name="⋈", algebra="π[r.A](r ⋈[r.B = s.B] s)", calculus="{ t.A | t ∈ r ∧ ∃u ∈ s (u.B = t.B) }", why="A partner is a witness: ∃.")])
add("safe-ring", "calculus/ring", "Who can say what?", "What stands outside the ring?", wide=True, nodes=[dict(id="a", name="algebra", at=[0, 0]), dict(id="t", name="safe tuple", at=[1.4, 0]), dict(id="d", name="safe domain", at=[0, 1.3]), dict(id="x", name="reachable", at=[1.4, 1.3])], steps=[
    dict(title="Three languages", why="Each was made for itself. Can one say something that another cannot?", edges=[], now=["a", "t", "d"]),
    dict(title="Algebra into tuple calculus", why="Every operator has a formula, and each result keeps the answer finite.", edges=[["a", "t"]], now=["t"]),
    dict(title="Tuple into domain calculus", why="One row variable becomes one letter for each of its columns.", edges=[["a", "t"], ["t", "d"]], now=["d"]),
    dict(title="Domain calculus into algebra", why="∧ becomes a join, ∨ a union, ∃ a projection, and ¬ a difference from a finite list. That list exists because the query is safe.", edges=[["a", "t"], ["t", "d"], ["d", "a"]], now=["a"]),
    dict(title="What none of them can say", why="“Everything that can be reached” has no fixed number of steps. No arrow leads there. It needs recursion.", edges=[["a", "t"], ["t", "d"], ["d", "a"]], out=["x"])])

if __name__ == "__main__":
    FIGS.write()
