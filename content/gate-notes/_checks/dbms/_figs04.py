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

# ── joins ───────────────────────────────────────────────────────────────────
CT = {"course": {"ask": "ρ[c(course, tid)](π[course_id, teacher_id](σ[course_id = 'C1' ∨ course_id = 'C2' ∨ course_id = 'C3' ∨ course_id = 'C6'](course)))"},
      "teacher": {"ask": "ρ[t(tid, name)](π[teacher_id, name](σ[dept_id = 'CS'](teacher)))"}}
add("join-walk", "algebra/rows", "Who teaches which course?", "Switch from all pairs to the pairs that fit.", wide=True, tables=CT, label="Operator",
    ask=ask(("× all pairs", "course × teacher"), ("⋈ only what fits", "course ⋈ teacher", "C6 has no teacher yet and Kabir has no course: both are gone.")))
NAMES = {"r": {"cols": "A B", "rows": [[1, 5], [2, 5], [2, 6]]}, "s": {"cols": "B C", "rows": [[5, "x"], [6, "y"]]}, "t": {"cols": "A B", "rows": [[2, 5], [1, 6]]}, "u": {"cols": "C D", "rows": [["x", 8], ["y", 9]]}}
add("join-names", "algebra/rows", "The names decide", "How many columns have the same name on both sides?", wide=True, tables=NAMES, label="Same names",
    ask=ask(("one: B", "r ⋈ s"), ("two: A and B", "r ⋈ t", "Both columns must agree, so this is r ∩ t."), ("none", "r ⋈ u", "Nothing to compare, so every pair fits: this is r × u.")))
GROUPS = {"R": {"cols": "A B", "rows": [[1, 10], [1, 30], [2, 20], [4, 50]]}, "S": {"cols": "A C", "rows": [[1, 20], [1, 40], [1, 60], [2, 10], [3, 70]]}}
add("join-groups", "algebra/rows", "Two rows meet three rows", "Then ask for B < C as well.", wide=True, tables=GROUPS, label="Expression", ask=ask(("R ⋈ S", "R ⋈ S", "The value 1 gives 2 · 3 = 6, the value 2 gives 1. The values 3 and 4 stand on one side only."), ("with B < C", "R ⋈[R.A = S.A ∧ R.B < S.C] S")))
add("join-x-two", "algebra/rows", "Two columns must agree", tables={"p": {"cols": "A B", "rows": [[1, 1], [1, 2], [2, 2]]}, "q": {"cols": "A B C", "rows": [[1, 2, 7], [2, 1, 8], [2, 2, 9]]}}, ask=ask(("p ⋈ q", "p ⋈ q")))
add("join-x-less", "algebra/rows", "A join without =", tables={"r": {"cols": "A", "rows": [[1], [3], [5]]}, "s": {"cols": "B", "rows": [[2], [4], [6]]}}, ask=ask(("A < B", "r ⋈[A < B] s")))
KEYS = lambda r, s: {"R": {"cols": "P* Q* X", "rows": r}, "S": {"cols": "P* Q* Y", "rows": s}}  # noqa: E731
add("join-half", "algebra/same", "Close Q, then join?", "Look at the second case.", wide=True, a="π[P](R ⋈ S)", b="π[P](R) ⋈ π[P](S)", names=["join first", "π first"],
    cases=[dict(name="same P and Q", tables=KEYS([[1, "a", 5], [2, "b", 6]], [[1, "a", 7]])), dict(name="same P, other Q", tables=KEYS([[1, "a", 5], [2, "b", 6]], [[1, "a", 7], [2, "c", 8]]))])
SN = {"student": {"of": "student", "cols": "roll name year", "keep": ["1", "2", "3", "4"]}, "took": {"ask": "ρ[k](π[roll, course_id](σ[roll < 4](enrolled)))"}}
add("join-x-early", "algebra/same", "Close early what nobody needs", a="π[name](student ⋈ took)", b="π[name](π[roll, name](student) ⋈ π[roll](took))", names=["π at the end", "π early"], cases=[dict(name="four students", tables=SN)],
    same="roll stayed open on both sides, so every row met the partners it had before.")
add("join-x-false", "algebra/run", "Cut in two, joined again", tables={"R": {"cols": "A B C", "rows": [[1, 5, "x"], [2, 5, "y"]]}}, tree=False, ask=ask(("again", "π[A, B](R) ⋈ π[B, C](R)")))
add("join-push", "algebra/push", "Ask before you join", "Compare the numbers over the boxes.", wide=True, tables={"student": {"of": "student", "cols": "roll name year"}, "enrolled": {"of": "enrolled", "cols": "roll course_id"}},
    before="σ[year = 2](student ⋈ enrolled)", after="σ[year = 2](student) ⋈ enrolled", move=["σ slides down to its column", "The test reads only year, and year stands in student. So it can be asked there."], end="The rows of the other years never enter the join.")
add("join-x-both", "algebra/push", "Two tests, two sides", tables={"r": {"cols": "A B", "rows": [[1, 5], [2, 5], [2, 6], [3, 5], [1, 6]]}, "s": {"cols": "B C", "rows": [[5, "x"], [5, "z"], [6, "y"]]}}, before="σ[A = 2 ∧ C = 'x'](r ⋈ s)", after="σ[A = 2](r) ⋈ σ[C = 'x'](s)", move=["Split at the ∧", "A stands in r and C stands in s. Each half goes to its own table."], end="Each side is smaller before the two meet.")
add("join-x-or", "algebra/same", "“Or” does not split", a="σ[A = 1 ∨ C = 'y'](r ⋈ s)", b="σ[A = 1](r) ⋈ σ[C = 'y'](s)", names=["σ outside", "σ inside"], cases=[dict(name="r and s", tables={k: NAMES[k] for k in "rs"})])

# ── join-sizes ──────────────────────────────────────────────────────────────
B2 = lambda *v: {"cols": "A B", "rows": [[i + 1, x] for i, x in enumerate(v)]}  # noqa: E731
C2 = lambda *v: {"cols": "B C", "rows": [[x, c] for x, c in zip(v, "xyzw")]}  # noqa: E731
add("size-same", "algebra/rows", "Two rows and three rows, three times", "The sizes stay the same. Only the values change.", wide=True, label="Rows of S",
    tables={"R": B2(5, 5), "s": C2(6, 7, 8), "t": C2(5, 6, 7), "u": C2(5, 5, 5)}, ask=ask(("no 5", "R ⋈ s"), ("one 5", "R ⋈ t"), ("only 5", "R ⋈ u")))
add("size-free", "algebra/size", "From nothing to every pair", "Change the numbers of rows.", wide=True, mode="free", m=3, n=4)
add("size-key", "algebra/size", "A value stands only once in R", "Make R larger. Does the join grow?", wide=True, mode="key", m=4, n=3)
add("size-foreign", "algebra/size", "Every value of S stands in R", "Make R larger, then S.", wide=True, mode="foreign", m=3, n=4)
add("size-x-none", "algebra/rows", "Nothing in common", tables={"r": {"cols": "A", "rows": [[1], [2]]}, "s": {"cols": "B", "rows": [[1], [2], [3]]}}, ask=ask(("r ⋈ s", "r ⋈ s")))
add("size-x-heap", "algebra/rows", "Put everything on the larger heap", tables={"R": B2(5, 5, 6), "S": C2(5, 5)}, ask=ask(("R ⋈ S", "R ⋈ S", "All rows of S sit on the heap with 2.")))
add("size-x-fk", "algebra/rows", "One partner for each row", tables={"took": {"cols": "roll* course*", "rows": [[1, "C1"], [1, "C2"], [3, "C1"], [3, "C4"]]}, "stud": {"cols": "roll* name", "rows": [[1, "Asha"], [2, "Ravi"], [3, "Nisha"]]}}, ask=ask(("took ⋈ stud", "took ⋈ stud")))
add("size-x-both", "algebra/rows", "A key on both sides", tables={"p": {"cols": "K* A", "rows": [[1, "a"], [2, "b"], [3, "c"]]}, "q": {"cols": "K* B", "rows": [[2, "x"], [3, "y"]]}}, ask=ask(("p ⋈ q", "p ⋈ q")))

# ── outer-joins ─────────────────────────────────────────────────────────────
add("outer-walk", "algebra/rows", "The course that got lost", "Compare the last row of the two answers.", wide=True, tables=CT, label="Operator",
    ask=ask(("⋈ join", "course ⋈ teacher", "C6 is a course, and the answer does not know it."), ("⟕ left outer", "course ⟕ teacher", "Now every course is there.")))
SIDES = {"R": {"cols": "A B", "rows": [[1, 5], [2, 6], [2, 7]]}, "S": {"cols": "A C", "rows": [[2, 8], [3, 9]]}}
add("outer-sides", "algebra/rows", "Who is kept, and what is missing?", "Try all three.", wide=True, tables=SIDES, label="Keeps", ask=ask(("⟕ left", "R ⟕ S"), ("⟖ right", "R ⟖ S"), ("⟗ both", "R ⟗ S")))
add("outer-x-count", "algebra/rows", "Nobody on the left is lost", tables={"dept": {"cols": "dept*", "rows": [["CS"], ["EE"], ["CH"]]}, "stud": {"cols": "name* dept", "rows": [["Asha", "CS"], ["Ravi", "CS"], ["Nisha", "EE"]]}}, ask=ask(("dept ⟕ stud", "dept ⟕ stud")))
add("outer-x-null", "algebra/rows", "Two empty places never meet", tables={"r": {"cols": "A B", "rows": [[1, 5], [2, None]]}, "s": {"cols": "B C", "rows": [[5, "x"], [None, "y"]]}}, ask=ask(("r ⟗ s", "r ⟗ s")))
LOJ = {"r": {"cols": "A B", "rows": [[1, 3], [2, 7], [3, 4]]}, "s": {"cols": "B C", "rows": [[3, "x"], [7, "y"], [9, "z"]]}}
add("outer-filter", "algebra/run", "One test at three places", "Watch the rows with B = 7 and B = 4.", wide=True, tables=LOJ, label="Where is C = x asked?",
    ask=ask(("before", "r ⟕ σ[C = 'x'](s)", "Every row of r is still there."), ("in the join", "r ⟕[r.B = s.B ∧ s.C = 'x'] s", "The same: a failed test only means “no partner”."), ("after", "σ[C = 'x'](r ⟕ s)", "The padded rows fail, because NULL = x is not true.")))
add("outer-x-fk", "algebra/same", "Every row has its partner", a="r ⟕ s", b="r ⋈ s", names=["⟕", "⋈"], cases=[dict(name="a foreign key", tables={"r": {"cols": "A* B", "rows": [[1, 3], [2, 7]]}, "s": {"cols": "B* C", "rows": [[3, "x"], [7, "y"], [9, "z"]]}}), dict(name="one B is not there", tables={"r": {"cols": "A* B", "rows": [[1, 3], [2, 8]]}, "s": {"cols": "B* C", "rows": [[3, "x"], [7, "y"], [9, "z"]]}})],
    same="Nobody was left over, so nobody had to be padded.")
add("outer-x-lonely", "algebra/run", "Ask for the empty place", tables={"stud": {"cols": "roll* name", "rows": [[1, "Asha"], [7, "Ravi"], [8, "Zoya"]]}, "took": {"cols": "roll* course*", "rows": [[1, "C1"], [1, "C2"]]}}, tree=False, ask=ask(("nothing taken", "π[name](σ[course is null](stud ⟕ took))")))

# ── division ────────────────────────────────────────────────────────────────
ALL_CS = {"took": {"ask": "ρ[k(roll, course)](π[roll, course_id](enrolled))"}, "cs": {"ask": "ρ[k(course)](π[course_id](σ[dept_id = 'CS'](course)))"}, "ee": {"ask": "ρ[k(course)](π[course_id](σ[dept_id = 'EE'](course)))"}}
add("div-walk", "algebra/rows", "Who took every course on the list?", "Then divide by the shorter list.", wide=True, tables=ALL_CS, label="Course list of", ask=ask(("CS", "took ÷ cs"), ("EE", "took ÷ ee")))
add("div-times", "algebra/run", "Multiply, then divide", tables={"q": {"cols": "roll", "rows": [[1], [5]]}, "s": {"cols": "course", "rows": [["C1"], ["C2"], ["C3"]]}}, tree=False, wide=True, ask=ask(("back again", "(q × s) ÷ s", "The product paired everybody with everything. Dividing by s gives q back.")))
BRANDS = {"own": {"cols": "eid* bid*", "rows": [["e1", 1], ["e1", 2], ["e2", 1], ["e3", 1], ["e3", 2]]}, "brand": {"cols": "bid*", "rows": [[1], [2], [3]]}}
add("div-list", "algebra/run", "Which list do you divide by?", "Nobody owns brand 3. Try the other list.", wide=True, tables=BRANDS, tree=False, label="Divide by",
    ask=ask(("all brands", "own ÷ π[bid](brand)", "Nobody owns brand 3, so nobody owns all brands."), ("brands somebody owns", "own ÷ π[bid](own)", "This list forgot brand 3. e1 and e3 are called owners of everything, which is wrong.")))
add("div-x-more", "algebra/rows", "More than asked is fine", tables={"CR": {"cols": "st* co*", "rows": [["P", "A"], ["P", "B"], ["Q", "B"], ["R", "A"], ["R", "B"], ["R", "D"]]}, "t": {"cols": "co", "rows": [["A"], ["B"]]}}, ask=ask(("CR ÷ t", "CR ÷ t")))
add("div-x-pair", "algebra/rows", "The answer has two columns", tables={"r": {"cols": "a b c", "rows": [[1, 1, "x"], [1, 1, "y"], [1, 2, "x"], [2, 1, "y"]]}, "s": {"cols": "c", "rows": [["x"], ["y"]]}}, ask=ask(("r ÷ s", "r ÷ s")))
add("div-missing", "algebra/missing", "Look for the holes", "Follow one student with a hole.", wide=True, tables=ALL_CS, have="took", need="cs", ask="Who took every CS course?", end="This is took ÷ cs, made of ×, − and π.")
add("div-x-pre", "algebra/run", "Which courses are open to Nisha?", tables={"course": {"ask": "ρ[k(cno)](π[course_id](course))"}, "need": {"ask": "ρ[k(cno, pre)](prereq)"}, "done": {"ask": "ρ[k(pre)](π[course_id](σ[roll = 3](enrolled)))"}}, tree=False,
    ask=ask(("open", "course − π[cno](need ▷ done)", "C3 and C4 need nothing, so nothing is missing for them.")))
add("div-x-who", "algebra/run", "Who are the candidates?", tables={"emp": {"cols": "eid*", "rows": [["e1"], ["e2"], ["e4"]]}, "own": {"cols": "eid* bid*", "rows": [["e1", 1], ["e1", 2], ["e2", 1]]}, "brand": {"cols": "bid*", "rows": [[1], [2]]}}, tree=False, ask=ask(("holes", "π[eid]((emp × brand) − own)", "e4 owns nothing at all and is found as well.")))

# ── writing-queries ─────────────────────────────────────────────────────────
COLLEGE = {t: t for t in ("student", "enrolled", "course", "teacher", "department")}
add("write-lab", "algebra/lab", "Try your own expression", "Change one of these, or write your own.", wide=True, tables={"student": "student", "enrolled": "enrolled", "course": {"of": "course", "cols": "course_id title dept_id"}},
    tries=["project[name](select[year = 2](student))", "project[title](course join select[roll = 5](enrolled))", "project[roll](student) minus project[roll](enrolled)", "project[roll, course_id](enrolled) divide project[course_id](select[dept_id = 'CS'](course))"])
add("write-way", "algebra/way", "From the wanted column to the condition", "Try each question. Which tables are not on the way?", wide=True, tables=COLLEGE,
    at={"student": [0, 0], "enrolled": [0, 1.7], "course": [0, 3.4], "teacher": [1.5, 3.4], "department": [1.5, 0]},
    edges=[["student", "enrolled", "roll"], ["enrolled", "course", "course_id"], ["course", "teacher", "teacher_id"], ["student", "department", "dept_id"], ["teacher", "department", "dept_id"]],
    ask=[dict(want="student.name", where="course", test="title = Databases", name="Who takes Databases?", expr="π[name](student ⋈ π[roll](enrolled ⋈ σ[title = 'Databases'](course)))"),
         dict(want="teacher.name", where="enrolled", test="roll = 2", name="Who teaches roll 2?", expr="π[name](teacher ⋈ π[teacher_id](course ⋈ σ[roll = 2](enrolled)))"),
         dict(want="student.name", where="department", test="building = Block A", name="Who studies in Block A?", expr="π[name](student ⋈ π[dept_id](σ[building = 'Block A'](department)))")])
add("write-x-top", "algebra/run", "Somebody with more than 90", tables={"stud": SOME["student"], "took": {"cols": "roll* cid* marks", "rows": [[1, "C1", 88], [1, "C3", 91], [2, "C1", 64], [3, "C4", 95]]}}, tree=False, ask=ask(("over 90", "π[name](stud ⋈ σ[marks > 90](took))")))
add("write-x-extra", "algebra/rows", "A name too many", tables={"course": {"cols": "cid* dept tid", "rows": [["C1", "CS", "T1"], ["C7", "ME", "T1"]]}, "teach": {"cols": "tid* dept", "rows": [["T1", "CS"]]}}, ask=ask(("course ⋈ teach", "course ⋈ teach")))
add("write-x-three", "algebra/run", "Three tables that share everything", tables={"visits": {"cols": "who hotel", "rows": [["Asha", "h1"], ["Ravi", "h2"]]}, "serves": {"cols": "hotel snack", "rows": [["h1", "dosa"], ["h2", "idli"]]}, "likes": {"cols": "who snack", "rows": [["Asha", "dosa"], ["Ravi", "dosa"]]}}, tree=False,
    ask=ask(("happy", "π[who](visits ⋈ serves ⋈ likes)", "Ravi goes to h2, which has no dosa.")))
REG = {"stud": {"cols": "roll*", "rows": [[1], [2], [3], [4]]}, "took": {"cols": "roll* course*", "rows": [[1, "C1"], [1, "C2"], [2, "C1"], [3, "C2"]]}}
add("write-not", "algebra/run", "Who has not taken C1?", "Who is wrongly in, and who is wrongly out?", wide=True, tables=REG, tree=False, label="Written with",
    ask=ask(("σ and ≠", "π[roll](σ[course ≠ 'C1'](took))", "1 took C1 as well and is wrongly in. 4 took nothing and is wrongly out."), ("a minus", "π[roll](stud) − π[roll](σ[course = 'C1'](took))", "Right: everybody, without those who took C1.")))
add("write-x-only", "algebra/run", "Only CS courses", tables={"took": {"cols": "roll* dept*", "rows": [[1, "CS"], [3, "CS"], [3, "EE"], [6, "EE"]]}}, tree=False, ask=ask(("only CS", "π[roll](took) − π[roll](σ[dept ≠ 'CS'](took))")))
add("write-x-never", "algebra/rows", "No row in the other table", tables={"stud": REG["stud"], "took": REG["took"]}, ask=ask(("stud ▷ took", "stud ▷ took")))
add("write-both", "algebra/run", "Who has taken C1 and C2?", "Why is the first answer empty?", wide=True, tables=REG, tree=False, label="Written with",
    ask=ask(("one σ", "π[roll](σ[course = 'C1' ∧ course = 'C2'](took))", "No single row can be C1 and C2."), ("two answers and ∩", "π[roll](σ[course = 'C1'](took)) ∩ π[roll](σ[course = 'C2'](took))")))
RAVI = {"took": {"cols": "roll* name course*", "rows": [[1, "Asha", "C1"], [1, "Asha", "C2"], [2, "Ravi", "C1"], [7, "Ravi", "C2"]]}}
add("write-x-names", "algebra/run", "Two people, one name", tables=RAVI, tree=False, ask=ask(("by name", "π[name](σ[course = 'C1'](took)) ∩ π[name](σ[course = 'C2'](took))", "Ravi is in, and no Ravi took both: these are roll 2 and roll 7.")))
add("write-x-offers", "algebra/run", "An offer after every interview", tables={"interview": {"cols": "firm* roll*", "rows": [["A", 1], ["B", 1], ["A", 2], ["B", 2]]}, "offer": {"cols": "firm* roll*", "rows": [["A", 1], ["B", 1], ["A", 2]]}}, tree=False, ask=ask(("every", "π[roll](interview) − π[roll](interview − offer)")))

# ── reading-queries ─────────────────────────────────────────────────────────
AGES = {"emp": {"cols": "id* age", "rows": [["e1", 30], ["e2", 25], ["e3", 41], ["e4", 25]]}}
WORK = {"emp": {"cols": "id* age", "rows": [["e1", 50], ["e2", 40], ["e3", 45]]}, "dep": {"cols": "name* of age", "rows": [["Ila", "e1", 20], ["Dev", "e1", 14], ["Om", "e2", 12], ["Rani", "e2", 63], ["Tara", "e3", 47]]}}
add("read-some", "algebra/partners", "What does the join leave?", "Who has no partner at all?", wide=True, tables=AGES, outer="emp", inner="emp", test="i.age < o.age", keep="some", words=["younger", "not younger"], called="id",
    open=["Pairs with somebody younger", "The join puts each employee beside everybody who is younger. π then keeps the employee, however many partners there are."], end="One partner is enough to be here. Only those with the smallest age have none.")
add("read-parts", "algebra/run", "The second half names the losers", "Read the right side of the minus first.", wide=True, tables=AGES, tree=False,
    ask=ask(("all minus losers", "π[id](emp) − π[emp.id](emp ⋈[emp.age > b.age] ρ[b](emp))", "Everybody without those who have somebody younger: the youngest are left.")))
add("read-none", "algebra/partners", "Who never loses?", "There are two at the end. Why?", wide=True, tables=AGES, outer="emp", inner="emp", test="i.age < o.age", keep="none", words=["younger", "not younger"], called="id",
    open=["One person younger, and you go", "Each employee is held against all others. Whoever has somebody younger is taken away by the minus."], end="Nobody is younger than e2 and e4. A tie at the bottom leaves both.")
add("read-x-second", "algebra/run", "The second largest", tables={"s": {"cols": "pay", "rows": [[90], [80], [70]]}}, tree=False,
    ask=ask(("second", "π[a.pay](ρ[a](s) ⋈[a.pay < b.pay] ρ[b](s)) − π[a.pay](ρ[a](s) ⋈[a.pay < b.pay] ρ[b](s) ⋈[b.pay < c.pay] ρ[c](s))", "Beaten by one, but not by two in a row.")))
add("read-x-self", "algebra/rows", "Everybody meets themselves", tables={"e": {"cols": "id age", "rows": [["e1", 30], ["e2", 25]]}}, ask=ask(("≥", "ρ[a](e) ⋈[a.age ≥ b.age] ρ[b](e)")))
add("read-own", "algebra/partners", "Older than all of their own", "Rani is old. Whom does she spoil?", wide=True, tables=WORK, outer="emp", inner="dep", link="o.id = i.of", test="i.age ≥ o.age", keep="none", words=["as old or older", "younger"], called="id",
    open=["Each employee with their own dependents", "The join has id = of, so only their own stand beside them. One who is as old or older is a counterexample."], end="e1 is older than all of their dependents. That is what the minus says: no counterexample.")
add("read-x-some", "algebra/partners", "Without the minus: some", tables={"emp": WORK["emp"], "dep": {"cols": "of age", "rows": [[x[1], x[2]] for x in WORK["dep"]["rows"]]}}, outer="emp", inner="dep", link="o.id = i.of", test="i.age ≥ o.age", keep="some", words=["as old or older", "younger"], called="id",
    open=["Now one is enough to stay", "The same join, but no minus around it."], end="e2 and e3 have a dependent who is as old or older.")
add("read-x-girls", "algebra/missing", "A hole in the row of a course", tables={"took": {"cols": "course girl", "rows": [["c1", "f1"], ["c1", "f2"], ["c2", "f1"], ["c3", "f2"]]}, "girls": {"cols": "girl", "rows": [["f1"], ["f2"]]}}, have="took", need="girls", ask="Which course lacks a girl?", end="Step 5 is the answer of the question: c2 and c3.")

# ── extended-algebra ────────────────────────────────────────────────────────
PAY = {"teacher": {"of": "teacher", "cols": "teacher_id name dept_id salary"}}
ADJ = {"adj": {"cols": "x y", "rows": [["a", "b"], ["b", "a"], ["b", "c"], ["c", "c"]]}}
FIRMS = {"dept": {"cols": "did* title", "rows": [["CS", "Computing"], ["EE", "Electrical"], ["CE", "Civil"]]}, "stud": {"cols": "roll* did", "rows": [[1, "CS"], [2, "CS"], [3, "EE"]]}}
add("ext-piles", "algebra/rows", "One row for each pile", "How many rows will the answer have?", tables=PAY, ask=ask(("by dept_id", "γ[dept_id; count(*) → n, max(salary) → top](teacher)")))
add("ext-bag", "algebra/run", "Does π change the sum?", "Two teachers earn 70000. Watch them.", tables={"teacher": {"of": "teacher", "cols": "teacher_id salary"}}, tree=False,
    ask=ask(("sum of all salaries", "γ[; sum(salary) → total](teacher)"), ("π first", "γ[; sum(salary) → total](π[salary](teacher))", "One 70000 was lost in the π, so the sum is too small.")))
add("ext-reach", "algebra/reach", "How far does an expression see?", "Add joins until everything is reached. Then think of a longer chain.", wide=True, edges=[["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"], ["a", "f"]],
    at={"a": [0, 0], "b": [1, 0], "c": [2, 0], "d": [2, 1], "e": [1, 1], "f": [0, 1]}, **{"from": "a"}, what="An arrow is one row of the table Adj. Which places can be reached? One σ sees only the arrows that leave a.")
add("ext-x-pairs", "algebra/rows", "There and back in two steps", tables=ADJ, ask=ask(("a cycle of two", "ρ[p](adj) ⋈[p.y = q.x ∧ p.x = q.y] ρ[q](adj)")))
add("ext-x-most", "algebra/run", "The highest salary, without max", tables={"t": {"cols": "tid* pay", "rows": [["T1", 90], ["T2", 70], ["T3", 80]]}}, tree=False,
    ask=ask(("max without γ", "π[pay](t) − π[a.pay](ρ[a](t) ⋈[a.pay < b.pay] ρ[b](t))", "Comparing is enough for a maximum. A sum would need all rows at once.")))
SMALL = {"stud": {"cols": "roll* name did", "rows": [[1, "Asha", "CS"], [2, "Ravi", "CS"], [3, "Nisha", "EE"]]}, "dept": {"cols": "id* block", "rows": [["CS", "A"], ["EE", "B"]]}}
add("ext-sql", "algebra/sql", "From three clauses to a tree", "Which clause works last?", wide=True, tables=SMALL,
    ask=[{"name": "students in block A", "select": "name", "from": ["stud", "dept"], "where": "did = id ∧ block = 'A'"}, {"name": "departments with a student", "select": "block", "from": ["stud", "dept"], "where": "did = id"}])
add("ext-x-forgot", "algebra/run", "The forgotten condition", tables=SMALL, tree=False, ask=ask(("no join condition", "π[name](σ[block = 'A'](stud × dept))", "Nisha is here, although her department is in block B.")))
add("ext-x-natural", "algebra/same", "A product or a natural join?", a="σ[r.A = s.A](r × s)", b="r ⋈ s", names=["σ over ×", "natural join"], same="Here A is the only common name, and both ask the same.", differ="The natural join also compares B, and nobody asked for that.",
    cases=[{"name": "only A in common", "tables": {"r": {"cols": "A B", "rows": [[1, 5], [2, 6]]}, "s": {"cols": "A C", "rows": [[1, 7], [2, 8]]}}}, {"name": "A and B in common", "tables": {"r": {"cols": "A B", "rows": [[1, 5], [2, 6]]}, "s": {"cols": "A B", "rows": [[1, 5], [2, 9]]}}}])
add("ext-having", "algebra/run", "A test on the row, a test on the pile", "Which σ sees rows, and which sees piles?", wide=True, tables=PAY,
    ask=ask(("at least 2 teachers", "σ[n ≥ 2](γ[dept_id; count(*) → n](teacher))"), ("at least 2 over 65000", "σ[n ≥ 2](γ[dept_id; count(*) → n](σ[salary > 65000](teacher)))"), ("average over 70000", "σ[mean > 70000](γ[dept_id; avg(salary) → mean](teacher))")))
add("ext-x-null", "algebra/run", "Three rows, two marks", tables={"took": {"cols": "roll* marks", "rows": [[1, 80], [2, None], [3, 60]]}}, tree=False, ask=ask(("three counts", "γ[; count(*) → rows, count(marks) → known, avg(marks) → mean](took)")))
add("ext-x-zero", "algebra/run", "The department with nobody", tables=FIRMS, tree=False, ask=ask(("count(roll)", "γ[did; count(roll) → n](dept ⟕ stud)"), ("count(*)", "γ[did; count(*) → n](dept ⟕ stud)", "The padded row of CE is counted as a student.")))

if __name__ == "__main__":
    FIGS.write()
