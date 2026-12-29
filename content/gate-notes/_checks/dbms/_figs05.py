"""The figures of chapter 5, relational calculus. Run `python3 content/gate-notes/_checks/dbms/_figs05.py` after a change."""
from _figs import Figures

FIGS = Figures("05")
add = FIGS.add


def ask(*pairs):
    """(name on the button, query) or (name, query, last sentence)."""
    return [dict(name=p[0], query=p[1], **({"end": p[2]} if len(p) > 2 else {})) for p in pairs]


# A few rows of the train booking database, small enough to follow each of them.
PASSENGER = {"cols": "pid* name city", "rows": [[1, "Asha", "Delhi"], [2, "Ravi", "Pune"], [3, "Nisha", "Delhi"], [4, "Omar", "Surat"]]}
BOOKING = {"cols": "pid* train* fare", "rows": [[1, 12627, 940], [1, 12951, 610], [2, 12627, 480], [3, 12627, 1250]]}
RAIL = {"passenger": PASSENGER, "booking": BOOKING}
WALK = dict(wide=True, called="name")

# ── tuple-calculus ──────────────────────────────────────────────────────────
add("tup-walk", "calculus/walk", "Every row is a candidate", "Why does Delhi appear only once in the third query?", tables={"passenger": PASSENGER}, **WALK,
    ask=ask(("from Delhi", "{ p.name | p ∈ passenger ∧ p.city = 'Delhi' }"), ("not from Delhi", "{ p.name | p ∈ passenger ∧ ¬(p.city = 'Delhi') }"), ("cities", "{ p.city | p ∈ passenger }")))
add("tup-lab", "calculus/lab", "Your own query", "Change one of these, or write your own.", tables=RAIL, **WALK,
    tries=["{ p.name | p ∈ passenger ∧ ∃b ∈ booking (b.pid = p.pid ∧ b.fare > 900) }", "{ p.name | p in passenger and not exists b in booking (b.pid = p.pid and b.train = 12951) }", "{ b.train | b ∈ booking ∧ b.fare ≥ 600 }"])
add("tup-witness", "calculus/walk", "Looking for a witness", "Then forget the tie. Who comes in?", tables=RAIL, **WALK,
    ask=ask(("on train 12951", "{ p.name | p ∈ passenger ∧ ∃b ∈ booking (b.pid = p.pid ∧ b.train = 12951) }"), ("without the tie", "{ p.name | p ∈ passenger ∧ ∃b ∈ booking (b.train = 12951) }", "The formula says nothing about p any more. So everybody is in.")))
add("tup-four", "calculus/languages", "One question, four languages", "Follow one part through all four lines.", wide=True, tables=RAIL, steps=[
    dict(say=["What is shown", "The name comes first in every language: as π, in front of the bar, or behind SELECT."], algebra="π[name](…)", tuple="{ p.name | … }", domain="{ ⟨n⟩ | … }", sql="SELECT DISTINCT name …"),
    dict(say=["Where it comes from", "Two tables are needed. Tuple calculus takes one row of each, domain calculus one letter for each column."], algebra="π[name](… (passenger … booking))", tuple="{ p.name | p ∈ passenger ∧ ∃b ∈ booking (…) }", domain="{ ⟨n⟩ | ∃i, c, f (⟨i, n, c⟩ ∈ passenger ∧ ⟨…, …, f⟩ ∈ booking …) }", sql="SELECT DISTINCT name FROM passenger, booking WHERE …"),
    dict(say=["What ties them", "The same pid: by the natural join, by an equality, or because the letter i stands twice."], algebra="π[name](… (passenger ⋈ booking))", tuple="{ p.name | p ∈ passenger ∧ ∃b ∈ booking (b.pid = p.pid ∧ …) }", domain="{ ⟨n⟩ | ∃i, c, f (⟨i, n, c⟩ ∈ passenger ∧ ⟨i, …, f⟩ ∈ booking …) }", sql="SELECT DISTINCT name FROM passenger, booking WHERE passenger.pid = booking.pid AND …"),
    dict(say=["What is tested", "The two conditions are the same everywhere, and all four queries give the same names."], algebra="π[name](σ[train = 12627 ∧ fare > 900](passenger ⋈ booking))", tuple="{ p.name | p ∈ passenger ∧ ∃b ∈ booking (b.pid = p.pid ∧ b.train = 12627 ∧ b.fare > 900) }",
         domain="{ ⟨n⟩ | ∃i, c, f (⟨i, n, c⟩ ∈ passenger ∧ ⟨i, 12627, f⟩ ∈ booking ∧ f > 900) }", sql="SELECT DISTINCT name FROM passenger, booking WHERE passenger.pid = booking.pid AND train = 12627 AND fare > 900"),
])
add("tup-x-both", "calculus/walk", "Both tests on one row", tables={"r": {"cols": "A B", "rows": [[10, 5], [10, 20], [7, 20]]}}, ask=ask(("and", "{ t | t ∈ r ∧ (t.A = 10 ∧ t.B = 20) }"), ("or", "{ t | t ∈ r ∧ (t.A = 10 ∨ t.B = 20) }")))
SMALL = {"p": {"cols": "pid* name", "rows": [[1, "Asha"], [2, "Ravi"], [3, "Omar"]]}, "b": {"cols": "pid train", "rows": [[1, 12627], [1, 12951], [2, 12627]]}}
add("tup-x-none", "calculus/walk", "Nobody may be a witness", tables=SMALL, called="name", ask=ask(("no booking", "{ x.name | x ∈ p ∧ ¬∃y ∈ b (y.pid = x.pid) }"), ("not on 12951", "{ x.name | x ∈ p ∧ ¬∃y ∈ b (y.pid = x.pid ∧ y.train = 12951) }")))
ALG = {"r": {"cols": "A B", "rows": [[1, 5], [2, 6], [3, 5]]}, "s": {"cols": "A B", "rows": [[2, 6], [4, 7]]}}
add("tup-x-select", "calculus/mirror", "σ and π together", tables={"r": ALG["r"]}, ask=[dict(name="σ and π", algebra="π[A](σ[B = 5](r))", calculus="{ t.A | t ∈ r ∧ t.B = 5 }", why="σ stands behind the bar, π in front of it.")])
add("tup-x-minus", "calculus/mirror", "A minus becomes ¬", tables=ALG, ask=[dict(name="−", algebra="r − s", calculus="{ t | t ∈ r ∧ ¬(t ∈ s) }", why="In the first table and not in the second.")])

# ── for-all ─────────────────────────────────────────────────────────────────
FARES = lambda *m: {"r": {"cols": "id* fare", "rows": [[i + 1, x] for i, x in enumerate(m)]}}  # noqa: E731
add("all-stop", "calculus/all", "All pass, or nobody fails", "What is true when the table is empty?", wide=True, label="Table", ask=[
    dict(name="one fails", tables=FARES(700, 550, 300, 800), table="r", test="t.fare ≥ 400"), dict(name="all pass", tables=FARES(700, 550, 800), table="r", test="t.fare ≥ 400"), dict(name="no row", tables=FARES(), table="r", test="t.fare ≥ 400")])
STAFF = {"emp": {"cols": "name* sex boss", "rows": [["Asha", "f", "Ravi"], ["Ravi", "m", "Zoya"], ["Omar", "m", "Zoya"], ["Zoya", "f", None], ["Kiran", "m", "Ravi"]]}}
IMPLY = dict(tables=STAFF, outer="emp", inner="emp", called="name")
add("all-imply", "calculus/imply", "Rows outside the condition do not matter", "Choose Ravi, then Zoya, then Asha.", wide=True, **IMPLY, who=["Ravi", "Zoya", "Asha"], **{"if": "x.boss = e.name", "then": "x.sex = 'm'"},
    words=["boss is e?", "male?"], yes="Nobody directly below them is a woman.", no="Somebody directly below them is a woman.")
add("all-forms", "calculus/walk", "Three ways to write “only”", "The third one looks right. Who is left there?", tables=RAIL, **WALK, label="Written with",
    ask=ask(("∀ and ⇒", "{ p.name | p ∈ passenger ∧ ∀b ∈ booking (b.pid = p.pid ⇒ b.fare > 600) }", "All bookings of these passengers cost more than 600. Omar has none, and stays."), ("¬∃¬", "{ p.name | p ∈ passenger ∧ ¬∃b ∈ booking (b.pid = p.pid ∧ ¬(b.fare > 600)) }", "The same names: nobody here has a booking that fails."), ("∀ and ∧", "{ p.name | p ∈ passenger ∧ ∀b ∈ booking (b.pid = p.pid ∧ b.fare > 600) }", "Nobody. Now every booking in the table would have to be theirs.")))
EVERY = {"p": {"cols": "pid* name", "rows": [[1, "Asha"], [2, "Ravi"], [3, "Nisha"]]}, "train": {"cols": "no*", "rows": [[12627], [12951]]}, "b": {"cols": "pid* train*", "rows": [[1, 12627], [1, 12951], [2, 12627], [3, 12951]]}}
add("all-every", "calculus/walk", "On every train", "Then change the order of ∀ and ∃.", tables=EVERY, **WALK,
    ask=ask(("∀ then ∃", "{ x.name | x ∈ p ∧ ∀t ∈ train (∃y ∈ b (y.pid = x.pid ∧ y.train = t.no)) }", "For each train another row may be the witness."), ("∃ then ∀", "{ x.name | x ∈ p ∧ ∃y ∈ b (∀t ∈ train (y.pid = x.pid ∧ y.train = t.no)) }", "Nobody. One single row would have to name both trains.")))
add("all-share", "calculus/share", "More than 35 percent", "Move the limit.", wide=True, table="entry", by="school", test="∃b ∈ result (b.no = x.no ∧ b.exam = x.exam ∧ b.marks > 35)", over=35, words=["passed", "all"],
    tables={"entry": {"cols": "school no* exam*", "rows": [["P", 1, "M"], ["P", 1, "S"], ["P", 2, "M"], ["Q", 3, "M"], ["Q", 4, "M"], ["Q", 4, "S"], ["Q", 5, "S"]]}, "result": {"cols": "no* exam* marks", "rows": [[1, "M", 60], [1, "S", 20], [2, "M", 50], [3, "M", 80], [4, "M", 10], [4, "S", 30], [5, "S", 35]]}},
    end="The entries of all exams stand in one set. No exam is looked at alone.")
add("all-x-not", "calculus/walk", "Not all of them", tables={"p": SMALL["p"], "b": {"cols": "pid fare", "rows": [[1, 940], [1, 610], [2, 480]]}}, called="name", ask=ask(("¬∀", "{ x.name | x ∈ p ∧ ¬∀y ∈ b (y.pid = x.pid ⇒ y.fare > 600) }", "“Not all” needs a counterexample. Without a row there is none, so Omar is not in.")))
add("all-x-outside", "calculus/all", "A quantifier over a small table", ask=[dict(name="two rows", tables=FARES(500, 700), table="r", test="t.fare < 600")])
add("all-x-boss", "calculus/imply", "Another “then”", **IMPLY, who=["Zoya", "Ravi"], **{"if": "x.boss = e.name", "then": "x.sex = 'f'"}, words=["boss is e?", "female?"], yes="Nobody directly below them is a man.", no="Somebody directly below them is a man.")
add("all-x-division", "algebra/rows", "The same with ÷", tables={"b": EVERY["b"], "t": {"cols": "train*", "rows": [[12627], [12951]]}}, ask=[dict(name="÷", expr="b ÷ t")])
add("all-x-two", "algebra/rows", "Counting with γ", tables={"b": {"cols": "pid train", "rows": [[1, 12627], [1, 12951], [2, 12627]]}}, ask=[dict(name="γ", expr="γ[pid; count(*) → n](b)")])
add("all-x-limit", "calculus/share", "Exactly at the limit", table="e", by="school", test="x.marks > 35", over=50, words=["passed", "all"], tables={"e": {"cols": "school marks", "rows": [["P", 80], ["P", 20], ["Q", 40], ["Q", 36], ["Q", 35]]}}, end="Half is not more than half.")

# ── domain-and-safety ───────────────────────────────────────────────────────
add("dom-letters", "calculus/letters", "One letter for each column", "Which column gets the letter c?", wide=True, tables={"passenger": PASSENGER}, label="Shown",
    ask=ask(("names from Delhi", "{ ⟨n⟩ | ∃i (⟨i, n, 'Delhi'⟩ ∈ passenger) }"), ("name and city", "{ ⟨c, n⟩ | ∃i (⟨i, n, c⟩ ∈ passenger) }")))
ONE = {"r": {"cols": "A", "rows": [[1], [2]]}, "s": {"cols": "A", "rows": [[2], [5]]}}
add("safe-grow", "calculus/grows", "The world gets larger", "Which answers do not notice the new values?", wide=True, tables=ONE, more=[7, 8, 9], label="Query", ask=[
    dict(name="not in r", query="{ t | ¬(t ∈ r) }", safe="Each new value is one more answer. With all numbers the answer would never end."),
    dict(name="in s, not in r", query="{ t | t ∈ s ∧ ¬(t ∈ r) }", safe="t has to be a row of s first. The ¬ only takes away from a finite list.")])
add("dom-tie", "calculus/letters", "One letter in two places", "What if the letter stood in other columns?", wide=True, tables=RAIL, ask=ask(("on 12627", "{ ⟨n⟩ | ∃i, c, f (⟨i, n, c⟩ ∈ passenger ∧ ⟨i, 12627, f⟩ ∈ booking) }"), ("over 900", "{ ⟨n, f⟩ | ∃i, c, t (⟨i, n, c⟩ ∈ passenger ∧ ⟨i, t, f⟩ ∈ booking ∧ f > 900) }")))
add("safe-column", "calculus/grows", "Is every column tied?", "Look at the column D of the answer.", wide=True, tables={"emp": {"cols": "N D", "rows": [["Asha", 1], ["Omar", 3]]}, "dept": {"cols": "D", "rows": [[1], [2]]}}, more=[7, 8], label="D is tied by", ask=[
    dict(name="=", query="{ t | ∃u ∈ emp (t.N = u.N ∧ ∃v ∈ dept (t.D = v.D)) }", safe="N comes from a row of emp and D from a row of dept. Both lists end."),
    dict(name="≠", query="{ t | ∃u ∈ emp (t.N = u.N ∧ ∃v ∈ dept (t.D ≠ v.D)) }", safe="N is tied by =, but D only by ≠. Every new value is different from 1, so it comes in."),
    dict(name="= and ≠", query="{ t | ∃u ∈ emp (t.N = u.N ∧ t.D = u.D ∧ ¬∃v ∈ dept (t.D = v.D)) }", safe="Both columns come from a row of emp. The ¬ behind it only takes away.")])
add("safe-mirror", "calculus/mirror", "Each operator has its formula", "Go through all five.", wide=True, tables=ALG, ask=[
    dict(name="σ", algebra="σ[B = 5](r)", calculus="{ t | t ∈ r ∧ t.B = 5 }", why="A condition is one more part behind ∧."),
    dict(name="π", algebra="π[A](r)", calculus="{ t.A | t ∈ r }", why="Only the wanted column stands in front of the bar."),
    dict(name="∪", algebra="r ∪ s", calculus="{ t | t ∈ r ∨ t ∈ s }", why="In one or in the other: ∨."),
    dict(name="−", algebra="r − s", calculus="{ t | t ∈ r ∧ ¬(t ∈ s) }", why="In the first and not in the second. t ∈ r keeps the answer finite."),
    dict(name="⋈", algebra="π[r.A](r ⋈[r.B = s.B] s)", calculus="{ t.A | t ∈ r ∧ ∃u ∈ s (u.B = t.B) }", why="A partner is a witness: ∃.")])
RING = [["a", "t"], ["t", "d"], ["d", "a"]]
add("dom-x-back", "calculus/letters", "The letter in the other column", tables={"R": {"cols": "P Q", "rows": [[1, 2], [3, 4]]}, "S": {"cols": "X Y", "rows": [[2, 9], [8, 4]]}}, ask=ask(("v second and first", "{ ⟨u⟩ | ∃v, w (⟨u, v⟩ ∈ R ∧ ⟨v, w⟩ ∈ S) }"), ("v second twice", "{ ⟨u⟩ | ∃v, w (⟨u, v⟩ ∈ R ∧ ⟨w, v⟩ ∈ S) }")))
add("dom-x-same", "calculus/letters", "One letter twice in one table", tables={"R": {"cols": "P Q", "rows": [[1, 1], [1, 2], [3, 3]]}}, ask=ask(("equal", "{ ⟨u⟩ | ⟨u, u⟩ ∈ R }")))
add("safe-x-or", "calculus/grows", "An “or” with one loose side", tables=ONE, more=[7, 8], ask=[dict(name="or", query="{ t | t ∈ r ∨ ¬(t ∈ s) }", safe="The left side ties t, the right side does not. One loose side is enough.")])
add("safe-x-every", "calculus/grows", "All values above", tables={"r": ONE["r"]}, more=[7, 8], ask=[dict(name="above", query="{ t | ∀u ∈ r (t.A > u.A) }", safe="Every larger number is in the answer. A comparison with < or > ties nothing.")])
add("safe-x-ring", "calculus/ring", "Who can say what?", nodes=[dict(id="a", name="algebra", at=[0, 0]), dict(id="t", name="tuple", at=[1.2, 0]), dict(id="d", name="domain", at=[0, 1.3]), dict(id="x", name="paths", at=[1.2, 1.3])], steps=[
    dict(title="Three languages", why="Calculus stands here for its safe queries only. Can one say something that another cannot?", edges=[], now=["a", "t", "d"]),
    dict(title="Algebra into tuple calculus", why="Every operator has a formula, and each result keeps the answer finite.", edges=RING[:1], now=["t"]),
    dict(title="Tuple into domain calculus", why="One row variable becomes one letter for each of its columns.", edges=RING[:2], now=["d"]),
    dict(title="Domain calculus into algebra", why="∧ becomes a join, ∨ a union, ∃ a projection, and ¬ a difference from a finite list. That list exists because the query is safe.", edges=RING, now=["a"]),
    dict(title="What none of them can say", why="“Everything that can be reached” has no fixed number of steps. No arrow leads there. It needs recursion.", edges=RING, out=["x"])])
add("safe-x-join", "calculus/mirror", "Which operator is it?", tables={"r": ALG["r"], "s": {"cols": "B C", "rows": [[5, 8], [7, 9]]}}, ask=[dict(name="▷", algebra="r ▷ s", calculus="{ t | t ∈ r ∧ ¬∃u ∈ s (u.B = t.B) }", why="No partner: no witness.")])

if __name__ == "__main__":
    FIGS.write()
