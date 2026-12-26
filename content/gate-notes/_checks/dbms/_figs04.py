"""The figures of chapter 4, relational algebra. Run `python3 content/gate-notes/_checks/dbms/_figs04.py` after a change."""
from _figs import Figures

FIGS = Figures("04")
add = FIGS.add


def ask(*pairs, end=None):
    """(name on the button, expression) or (name, expression, last sentence)."""
    return [dict(name=p[0], expr=p[1], **({"end": p[2]} if len(p) > 2 else {})) for p in pairs]


STUDENT = {"student": {"of": "student", "cols": "roll name year cgpa"}}

# ── select-project ──────────────────────────────────────────────────────────
add("sel-walk", "algebra/rows", "Who is in the second year?", "Then ask the second question, about two columns at once.", wide=True, tables=STUDENT, label="σ asks",
    ask=ask(("year = 2", "σ[year = 2](student)"), ("cgpa > 8 ∧ year = 2", "σ[cgpa > 8 ∧ year = 2](student)"), ("cgpa > 9 ∨ year = 1", "σ[cgpa > 9 ∨ year = 1](student)")))
add("sel-close", "algebra/rows", "Close the columns nobody asked for", "Try roll: why does no row melt there?", wide=True, tables=STUDENT, label="π keeps",
    ask=ask(("name", "π[name](student)"), ("year", "π[year](student)"), ("year, cgpa", "π[year, cgpa](student)"), ("roll", "π[roll](student)", "The roll number is a key, so no two rows can become equal.")))
add("sel-chain", "algebra/run", "A chain, from the inside out", "The number over a box says how many rows leave it.", wide=True, tables={"student": "student"}, label="Expression",
    ask=ask(("σ, then π", "π[dept_id, year](σ[cgpa > 7](student))"), ("Two σ, then π", "π[name](σ[year = 3](σ[cgpa > 7](student)))"), ("π inside π", "π[year](π[dept_id, year](student))")))
add("sel-swap", "algebra/swap", "σ first or π first?", "Let π keep only name, and ask about cgpa.", wide=True, tables=STUDENT, table="student", cols=["name, year", "name", "name, cgpa"], conds=["year = 2", "cgpa > 8"])
add("sel-x-copies", "algebra/rows", "How many salaries?", tables={"teacher": {"of": "teacher", "cols": "name salary"}}, ask=ask(("salary", "π[salary](teacher)")))
add("sel-x-null", "algebra/rows", "Not in CS", tables={"student": {"of": "student", "cols": "name dept_id"}}, ask=ask(("dept_id ≠ 'CS'", "σ[dept_id ≠ 'CS'](student)")))
add("sel-x-both", "algebra/run", "One row, one table", tables={"r": {"cols": "A* B C", "rows": [[1, 5, "x"], [2, 5, "y"], [3, 7, "x"], [4, 5, "x"], [5, 9, "y"]]}}, ask=ask(("the chain", "π[B, C](σ[A > 1 ∧ B < 9](r))")))
add("sel-x-minus", "algebra/same", "π and −", tables={}, a="π[A](r − s)", b="π[A](r) − π[A](s)", names=["π outside", "π inside"],
    cases=[dict(name="Same A, other B", tables={"r": {"cols": "A B", "rows": [[1, "x"], [2, "y"]]}, "s": {"cols": "A B", "rows": [[1, "z"]]}}), dict(name="Same rows", tables={"r": {"cols": "A B", "rows": [[1, "x"], [2, "y"]]}, "s": {"cols": "A B", "rows": [[1, "x"]]}})])
add("sel-x-or", "algebra/same", "∨ is a union", a="σ[year = 1 ∨ cgpa > 9](student)", b="σ[year = 1](student) ∪ σ[cgpa > 9](student)", names=["one σ", "two σ"], same="A row passes ∨ when it passes the first test or the second: that is the union.", cases=[dict(name="students", tables={"student": {"of": "student", "cols": "roll year cgpa"}})])
del FIGS["sel-x-minus"]["tables"]
add("sel-fill", "algebra/fill", "Your turn: fill the chain", tables=STUDENT, ask="The names of all students in year 3 with a cgpa over 8.", expr="π[{0}](σ[{1} {2} cgpa > 8](student))", clue="Which column does the answer show? Which rows may stay?", yes="Yes. Nisha and Divya.",
    gaps=[dict(label="kept columns", options=["name", "year", "name, cgpa"], right="name"), dict(label="first test", options=["year = 3", "year > 3", "name = 3"], right="year = 3"), dict(label="between the tests", options=["∧", "∨"], right="∧")])

# ── set-operations ──────────────────────────────────────────────────────────
TWO = {"databases": {"ask": "π[roll, name](σ[course_id = 'C1'](student ⋈ enrolled))"}, "circuits": {"ask": "π[roll, name](σ[course_id = 'C4'](student ⋈ enrolled))"}}
add("set-walk", "algebra/rows", "Two class lists", "Then turn the difference round.", wide=True, tables=TWO, label="Operator",
    ask=ask(("∪", "databases ∪ circuits"), ("∩", "databases ∩ circuits"), ("−", "databases − circuits"), ("− turned round", "circuits − databases")))
add("set-twice", "algebra/run", "Take away what is only here", "Then the other way to the same rows.", wide=True, tables=TWO, label="Written with",
    ask=ask(("two −", "databases − (databases − circuits)", "That is ∩."), ("one join", "databases ⋈ circuits", "All columns are compared, so only rows that are in both can meet.")))
SOME = {"student": {"of": "student", "cols": "roll name", "keep": ["1", "2", "3", "7"]}}
S12 = "ρ[s1](student) ⋈[{}] ρ[s2](student)"
add("set-self", "algebra/rows", "A table meets its own copy", "Leave the second test out: who pairs with whom then?", wide=True, tables=SOME, label="Pairs with",
    ask=ask(("same name, other roll", S12.format("s1.name = s2.name ∧ s1.roll ≠ s2.roll")), ("same name only", S12.format("s1.name = s2.name"), "Every row has met itself, so every name is here."), ("same name, smaller roll", S12.format("s1.name = s2.name ∧ s1.roll < s2.roll"), "Each pair stands here once.")))
add("set-fingers", "algebra/atleast", "Departments with at least three students", "Change the number of copies.", wide=True, tables={"student": {"of": "student", "cols": "roll name dept_id"}}, table="student", key="roll", by="dept_id", one="department", many="students")
add("set-x-sym", "algebra/run", "In exactly one of the two", tables={"a": {"cols": "roll*", "rows": [[1], [2], [3], [5]]}, "b": {"cols": "roll*", "rows": [[3], [6]]}}, ask=ask(("exactly one", "(a − b) ∪ (b − a)")))
add("set-x-order", "algebra/same", "Does the order matter?", a="r − (s − t)", b="(r − s) − t", names=["right first", "left first"], cases=[dict(name="1 in all three", tables={n: {"cols": "A", "rows": v} for n, v in (("r", [[1], [2]]), ("s", [[1]]), ("t", [[1], [2]]))})])
add("set-x-pay", "algebra/rows", "The same pay in the same department", wide=False, tables={"teacher": {"of": "teacher", "cols": "name salary", "keep": ["T1", "T2", "T5"]}}, ask=ask(("pairs", "ρ[a](teacher) ⋈[a.salary = b.salary ∧ a.name < b.name] ρ[b](teacher)")))
add("set-x-once", "algebra/run", "Names that stand once", tables=SOME, tree=False, ask=ask(("once", "π[name](student) − π[s1.name](ρ[s1](student) ⋈[s1.name = s2.name ∧ s1.roll ≠ s2.roll] ρ[s2](student))")))
TAKE = {"enrolled": {"of": "enrolled", "cols": "roll course_id"}}
add("set-x-two", "algebra/atleast", "Courses with at least two students", tables=TAKE, table="enrolled", key="roll", by="course_id", one="course", many="students", k=2, most=5)
add("set-x-exactly", "algebra/run", "At least two, but not three", tables={"two": {"ask": "π[a.course_id](ρ[a](enrolled) ⋈[a.course_id = b.course_id ∧ a.roll < b.roll] ρ[b](enrolled))"},
    "three": {"ask": "π[a.course_id](ρ[a](enrolled) ⋈[a.course_id = b.course_id ∧ a.roll < b.roll] ρ[b](enrolled) ⋈[b.course_id = c.course_id ∧ b.roll < c.roll] ρ[c](enrolled))"}}, ask=ask(("exactly two", "two − three")))

if __name__ == "__main__":
    FIGS.write()
