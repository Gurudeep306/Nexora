"""The figures of chapter 4, relational algebra. Run `python3 content/gate-notes/_checks/dbms/_figs04.py` after a change."""
from _figs import Figures

FIGS = Figures("04")
add = FIGS.add


def ask(*pairs, end=None):
    """(name on the button, expression) or (name, expression, last sentence)."""
    return [dict(name=p[0], expr=p[1], **({"end": p[2]} if len(p) > 2 else {})) for p in pairs]


PASSENGER = {"passenger": {"of": "passenger", "cols": "pid name city"}}
BOOKED = {"booking": {"of": "booking", "cols": "pnr pid train_no status"}}

# ── select-project ──────────────────────────────────────────────────────────
add("sel-walk", "algebra/rows", "Who lives in Delhi?", "Then ask the second question, about two columns at once.", wide=True, tables=PASSENGER, label="σ asks",
    ask=ask(("city = 'Delhi'", "σ[city = 'Delhi'](passenger)"), ("city = 'Delhi' ∧ pid > 4", "σ[city = 'Delhi' ∧ pid > 4](passenger)"), ("city = 'Jaipur' ∨ pid = 8", "σ[city = 'Jaipur' ∨ pid = 8](passenger)")))
add("sel-close", "algebra/rows", "Close the columns nobody asked for", "Try pid: why does no row melt there?", wide=True, tables=PASSENGER, label="π keeps",
    ask=ask(("name", "π[name](passenger)"), ("city", "π[city](passenger)"), ("name, city", "π[name, city](passenger)"), ("pid", "π[pid](passenger)", "The passenger number is a key, so no two rows can become equal.")))
add("sel-chain", "algebra/run", "A chain, from the inside out", "The number over a box says how many rows leave it.", wide=True, tables=BOOKED, label="Expression",
    ask=ask(("σ, then π", "π[pid](σ[status = 'CNF'](booking))"), ("Two σ, then π", "π[pid](σ[train_no = 29205](σ[status = 'CNF'](booking)))"), ("π inside π", "π[status](π[train_no, status](booking))")))
add("sel-swap", "algebra/swap", "σ first or π first?", "Let π keep only name, and ask about the city.", wide=True, tables=PASSENGER, table="passenger", cols=["name, city", "name", "pid, name"], conds=["city = 'Delhi'", "pid > 4"])
add("sel-x-copies", "algebra/rows", "How many different prices?", tables={"fare": {"of": "fare", "cols": "train_no amount"}}, ask=ask(("amount", "π[amount](fare)")))
add("sel-x-null", "algebra/rows", "Not from this number", tables={"passenger": {"of": "passenger", "cols": "pid phone"}}, ask=ask(("phone ≠ …", "σ[phone ≠ '90000 11001'](passenger)")))
add("sel-x-both", "algebra/run", "One row, one table", tables={"r": {"cols": "A* B C", "rows": [[1, 5, "x"], [2, 5, "y"], [3, 7, "x"], [4, 5, "x"], [5, 9, "y"]]}}, ask=ask(("the chain", "π[B, C](σ[A > 1 ∧ B < 9](r))")))
add("sel-x-minus", "algebra/same", "π and −", tables={}, a="π[A](r − s)", b="π[A](r) − π[A](s)", names=["π outside", "π inside"],
    cases=[dict(name="Same A, other B", tables={"r": {"cols": "A B", "rows": [[1, "x"], [2, "y"]]}, "s": {"cols": "A B", "rows": [[1, "z"]]}}), dict(name="Same rows", tables={"r": {"cols": "A B", "rows": [[1, "x"], [2, "y"]]}, "s": {"cols": "A B", "rows": [[1, "x"]]}})])
add("sel-x-or", "algebra/same", "∨ is a union", a="σ[city = 'Delhi' ∨ pid < 3](passenger)", b="σ[city = 'Delhi'](passenger) ∪ σ[pid < 3](passenger)", names=["one σ", "two σ"], same="A row passes ∨ when it passes the first test or the second: that is the union.", cases=[dict(name="passengers", tables={"passenger": {"of": "passenger", "cols": "pid city"}})])
del FIGS["sel-x-minus"]["tables"]
add("sel-fill", "algebra/fill", "Your turn: fill the chain", tables=BOOKED, ask="The numbers of all passengers with a confirmed seat on train 29101.", expr="π[{0}](σ[{1} {2} status = 'CNF'](booking))", clue="Which column does the answer show? Which rows may stay?", yes="Yes. Passengers 1, 2 and 5.",
    gaps=[dict(label="kept columns", options=["pid", "train_no", "pid, status"], right="pid"), dict(label="first test", options=["train_no = 29101", "train_no > 29101", "pid = 29101"], right="train_no = 29101"), dict(label="between the tests", options=["∧", "∨"], right="∧")])

# ── set-operations ──────────────────────────────────────────────────────────
TWO = {"a": {"ask": "π[pid, name](σ[train_no = 29101](booking ⋈ passenger))"}, "s": {"ask": "π[pid, name](σ[train_no = 29205](booking ⋈ passenger))"}}
TWO = {"aravalli": TWO["a"], "sabarmati": TWO["s"]}
add("set-walk", "algebra/rows", "Two passenger lists", "Then turn the difference round.", wide=True, tables=TWO, label="Operator",
    ask=ask(("∪", "aravalli ∪ sabarmati"), ("∩", "aravalli ∩ sabarmati"), ("−", "aravalli − sabarmati"), ("− turned round", "sabarmati − aravalli")))
add("set-twice", "algebra/run", "Take away what is only here", "Then the other way to the same rows.", wide=True, tables=TWO, label="Written with",
    ask=ask(("two −", "aravalli − (aravalli − sabarmati)", "That is ∩."), ("one join", "aravalli ⋈ sabarmati", "All columns are compared, so only rows that are in both can meet.")))
SOME = {"passenger": {"of": "passenger", "cols": "pid name", "keep": ["1", "2", "3", "6"]}}
S12 = "ρ[p1](passenger) ⋈[{}] ρ[p2](passenger)"
add("set-self", "algebra/rows", "A table meets its own copy", "Leave the second test out: who pairs with whom then?", wide=True, tables=SOME, label="Pairs with",
    ask=ask(("same name, other pid", S12.format("p1.name = p2.name ∧ p1.pid ≠ p2.pid")), ("same name only", S12.format("p1.name = p2.name"), "Every row has met itself, so every name is here."), ("same name, smaller pid", S12.format("p1.name = p2.name ∧ p1.pid < p2.pid"), "Each pair stands here once.")))
add("set-fingers", "algebra/atleast", "Cities with at least three passengers", "Change the number of copies.", wide=True, tables=PASSENGER, table="passenger", key="pid", by="city", one="city", many="passengers")
add("set-x-sym", "algebra/run", "In exactly one of the two", tables={"a": {"cols": "roll*", "rows": [[1], [2], [3], [5]]}, "b": {"cols": "roll*", "rows": [[3], [6]]}}, ask=ask(("exactly one", "(a − b) ∪ (b − a)")))
add("set-x-order", "algebra/same", "Does the order matter?", a="r − (s − t)", b="(r − s) − t", names=["right first", "left first"], cases=[dict(name="1 in all three", tables={n: {"cols": "A", "rows": v} for n, v in (("r", [[1], [2]]), ("s", [[1]]), ("t", [[1], [2]]))})])
add("set-x-pay", "algebra/rows", "Two trains, one price", tables={"fare": {"of": "fare", "cols": "train_no amount", "keep": ["29101-CC", "29102-CC", "29205-3A"]}}, ask=ask(("pairs", "ρ[a(t1, a1)](fare) ⋈[a1 = a2 ∧ t1 < t2] ρ[b(t2, a2)](fare)")))
add("set-x-once", "algebra/run", "Names that stand once", tables=SOME | {"twice": {"ask": "π[p1.name](" + S12.format("p1.name = p2.name ∧ p1.pid ≠ p2.pid") + ")"}}, tree=False, ask=ask(("once", "π[name](passenger) − ρ[twice(name)](twice)")))
TAKE = {"booking": {"of": "booking", "cols": "pnr train_no"}}
PAIR = "ρ[a](booking) ⋈[a.train_no = b.train_no ∧ a.pnr < b.pnr] ρ[b](booking)"
add("set-x-two", "algebra/atleast", "Trains with at least two bookings", tables=TAKE, table="booking", key="pnr", by="train_no", one="train", many="bookings", k=2, most=5)
add("set-x-exactly", "algebra/run", "At least two, but not three", tables={"two": {"ask": f"π[a.train_no]({PAIR})"},
    "three": {"ask": f"π[a.train_no]({PAIR} ⋈[b.train_no = c.train_no ∧ b.pnr < c.pnr] ρ[c](booking))"}}, ask=ask(("exactly two", "two − three")))

# ── joins ───────────────────────────────────────────────────────────────────
TRIP = {"booking": {"of": "booking", "cols": "pnr pid", "keep": ["4101", "4103", "4104"]}, "passenger": {"of": "passenger", "cols": "pid name", "keep": ["1", "2", "8"]}}
add("join-walk", "algebra/rows", "Who holds which booking?", "Switch from all pairs to the pairs that fit.", wide=True, tables=TRIP, label="Operator",
    ask=ask(("× all pairs", "booking × passenger"), ("⋈ only what fits", "booking ⋈ passenger", "Zoya has no booking, so passenger 8 is gone.")))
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
SN = {"passenger": {"of": "passenger", "cols": "pid name city", "keep": ["1", "2", "3", "8"]}, "booking": {"of": "booking", "cols": "pnr pid", "keep": ["4101", "4102", "4104", "4105"]}}
add("join-x-early", "algebra/same", "Close early what nobody needs", a="π[name](passenger ⋈ booking)", b="π[name](π[pid, name](passenger) ⋈ π[pid](booking))", names=["π at the end", "π early"], cases=[dict(name="four passengers", tables=SN)],
    same="pid stayed open on both sides, so every row met the partners it had before.")
add("join-x-false", "algebra/run", "Cut in two, joined again", tables={"R": {"cols": "A B C", "rows": [[1, 5, "x"], [2, 5, "y"]]}}, tree=False, ask=ask(("again", "π[A, B](R) ⋈ π[B, C](R)")))
add("join-push", "algebra/push", "Ask before you join", "Compare the numbers over the boxes.", wide=True, tables={"passenger": {"of": "passenger", "cols": "pid name city"}, "booking": {"of": "booking", "cols": "pnr pid train_no"}},
    before="σ[city = 'Jaipur'](passenger ⋈ booking)", after="σ[city = 'Jaipur'](passenger) ⋈ booking", move=["σ slides down to its column", "The test reads only city, and city stands in passenger. So it can be asked there."], end="Passengers from other cities never enter the join.")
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
add("size-x-fk", "algebra/rows", "One partner for each row", tables={"booking": {"of": "booking", "cols": "pnr pid", "keep": ["4101", "4102", "4104", "4105"]}, "passenger": {"of": "passenger", "cols": "pid name", "keep": ["1", "2", "3", "8"]}}, ask=ask(("booking ⋈ passenger", "booking ⋈ passenger")))
add("size-x-both", "algebra/rows", "A key on both sides", tables={"p": {"cols": "K* A", "rows": [[1, "a"], [2, "b"], [3, "c"]]}, "q": {"cols": "K* B", "rows": [[2, "x"], [3, "y"]]}}, ask=ask(("p ⋈ q", "p ⋈ q")))

# ── outer-joins ─────────────────────────────────────────────────────────────
add("outer-walk", "algebra/rows", "The passenger who got lost", "Compare the last row of the two answers.", wide=True, tables={k: TRIP[k] for k in ("passenger", "booking")}, label="Operator",
    ask=ask(("⋈ join", "passenger ⋈ booking", "Zoya is a passenger, and the answer does not know it."), ("⟕ left outer", "passenger ⟕ booking", "Now every passenger is there.")))
SIDES = {"R": {"cols": "A B", "rows": [[1, 5], [2, 6], [2, 7]]}, "S": {"cols": "A C", "rows": [[2, 8], [3, 9]]}}
add("outer-sides", "algebra/rows", "Who is kept, and what is missing?", "Try all three.", wide=True, tables=SIDES, label="Keeps", ask=ask(("⟕ left", "R ⟕ S"), ("⟖ right", "R ⟖ S"), ("⟗ both", "R ⟗ S")))
add("outer-x-count", "algebra/rows", "Nobody on the left is lost", tables=(FEW := {"passenger": {"of": "passenger", "cols": "pid name", "keep": ["2", "6", "8"]}, "booking": {"of": "booking", "cols": "pnr pid", "keep": ["4104", "4111", "4113"]}}), ask=ask(("passenger ⟕ booking", "passenger ⟕ booking")))
add("outer-x-null", "algebra/rows", "Two empty places never meet", tables={"r": {"cols": "A B", "rows": [[1, 5], [2, None]]}, "s": {"cols": "B C", "rows": [[5, "x"], [None, "y"]]}}, ask=ask(("r ⟗ s", "r ⟗ s")))
LOJ = {"r": {"cols": "A B", "rows": [[1, 3], [2, 7], [3, 4]]}, "s": {"cols": "B C", "rows": [[3, "x"], [7, "y"], [9, "z"]]}}
add("outer-filter", "algebra/run", "One test at three places", "Watch the rows with B = 7 and B = 4.", wide=True, tables=LOJ, label="Where is C = x asked?",
    ask=ask(("before", "r ⟕ σ[C = 'x'](s)", "Every row of r is still there."), ("in the join", "r ⟕[r.B = s.B ∧ s.C = 'x'] s", "The same: a failed test only means “no partner”."), ("after", "σ[C = 'x'](r ⟕ s)", "The padded rows fail, because NULL = x is not true.")))
add("outer-x-fk", "algebra/same", "Every row has its partner", a="r ⟕ s", b="r ⋈ s", names=["⟕", "⋈"], cases=[dict(name="a foreign key", tables={"r": {"cols": "A* B", "rows": [[1, 3], [2, 7]]}, "s": {"cols": "B* C", "rows": [[3, "x"], [7, "y"], [9, "z"]]}}), dict(name="one B is not there", tables={"r": {"cols": "A* B", "rows": [[1, 3], [2, 8]]}, "s": {"cols": "B* C", "rows": [[3, "x"], [7, "y"], [9, "z"]]}})],
    same="Nobody was left over, so nobody had to be padded.")
add("outer-x-lonely", "algebra/run", "Ask for the empty place", tables={"passenger": {"of": "passenger", "cols": "pid name", "keep": ["1", "2", "8"]}, "booking": {"of": "booking", "cols": "pnr pid", "keep": ["4101", "4102", "4104"]}}, tree=False, ask=ask(("nothing booked", "π[name](σ[pnr is null](passenger ⟕ booking))")))

# ── division ────────────────────────────────────────────────────────────────
WENT = {"went": {"ask": "π[pid, train_no](booking)"}, "delhi": {"ask": "π[train_no](σ[from_code = 'NDLS'](train))"}, "jaipur": {"ask": "π[train_no](σ[to_code = 'JP'](train))"}}
add("div-walk", "algebra/rows", "Who has booked every train from Delhi?", "Then divide by the shorter list.", wide=True, tables=WENT, label="Trains", ask=ask(("from Delhi", "went ÷ delhi"), ("to Jaipur", "went ÷ jaipur")))
add("div-times", "algebra/run", "Multiply, then divide", tables={"q": {"cols": "pid", "rows": [[1], [5]]}, "s": WENT["delhi"]}, tree=False, wide=True, ask=ask(("back again", "(q × s) ÷ s", "The product paired everybody with everything. Dividing by s gives q back.")))
BRANDS = {"own": {"cols": "eid* bid*", "rows": [["e1", 1], ["e1", 2], ["e2", 1], ["e3", 1], ["e3", 2]]}, "brand": {"cols": "bid*", "rows": [[1], [2], [3]]}}
add("div-list", "algebra/run", "Which list do you divide by?", "Nobody owns brand 3. Try the other list.", wide=True, tables=BRANDS, tree=False, label="Divide by",
    ask=ask(("all brands", "own ÷ π[bid](brand)", "Nobody owns brand 3, so nobody owns all brands."), ("brands somebody owns", "own ÷ π[bid](own)", "This list forgot brand 3. e1 and e3 are called owners of everything, which is wrong.")))
add("div-x-more", "algebra/rows", "More than asked is fine", tables={"CR": {"cols": "st* co*", "rows": [["P", "A"], ["P", "B"], ["Q", "B"], ["R", "A"], ["R", "B"], ["R", "D"]]}, "t": {"cols": "co", "rows": [["A"], ["B"]]}}, ask=ask(("CR ÷ t", "CR ÷ t")))
add("div-x-pair", "algebra/rows", "The answer has two columns", tables={"r": {"cols": "a b c", "rows": [[1, 1, "x"], [1, 1, "y"], [1, 2, "x"], [2, 1, "y"]]}, "s": {"cols": "c", "rows": [["x"], ["y"]]}}, ask=ask(("r ÷ s", "r ÷ s")))
add("div-missing", "algebra/missing", "Look for the holes", "Follow one passenger with a hole.", wide=True, tables={k: WENT[k] for k in ("went", "delhi")}, have="went", need="delhi", ask="Who has booked every train from Delhi?", end="This is went ÷ delhi, made of ×, − and π.")
add("div-x-pre", "algebra/run", "Which courses are open to Nisha?", tables={"course": {"ask": "ρ[k(cno)](π[course_id](course))"}, "need": {"ask": "ρ[k(cno, pre)](prereq)"}, "done": {"ask": "ρ[k(pre)](π[course_id](σ[roll = 3](enrolled)))"}}, tree=False,
    ask=ask(("open", "course − π[cno](need ▷ done)", "C3 and C4 need nothing, so nothing is missing for them.")))
add("div-x-who", "algebra/run", "Who are the candidates?", tables={"emp": {"cols": "eid*", "rows": [["e1"], ["e2"], ["e4"]]}, "own": {"cols": "eid* bid*", "rows": [["e1", 1], ["e1", 2], ["e2", 1]]}, "brand": {"cols": "bid*", "rows": [[1], [2]]}}, tree=False, ask=ask(("holes", "π[eid]((emp × brand) − own)", "e4 owns nothing at all and is found as well.")))

# ── writing-queries ─────────────────────────────────────────────────────────
RAIL = {"passenger": {"of": "passenger", "cols": "pid name city"}, "booking": {"of": "booking", "cols": "pnr pid train_no status"}, "train": {"of": "train", "cols": "train_no name from_code"}}
BUILD = {"passenger": RAIL["passenger"], "booking": {"of": "booking", "cols": "pid train_no status"}}
TESTS = [["", "nothing"], ["σ[city = 'Delhi']({})", "σ from Delhi"], ["σ[train_no = 29101]({})", "σ train 29101"], ["σ[status = 'CNF']({})", "σ confirmed"]]
add("write-build", "algebra/build", "Build it from the inside out", "Which part cannot work before another one?", wide=True, tables=BUILD,
    parts=[dict(key="t", label="Table", options=[["passenger", "passenger"], ["booking", "booking"]]), dict(key="a", label="then ask", options=TESTS[1:2] + TESTS[:1] + TESTS[2:]),
           dict(key="j", label="then join", options=[["", "nothing"], ["({}) ⋈ booking", "⋈ booking"], ["({}) ⋈ passenger", "⋈ passenger"]]), dict(key="b", label="then ask", options=TESTS),
           dict(key="p", label="then keep", options=[["", "all columns"], ["π[name]({})", "π name"], ["π[pid]({})", "π pid"]]), dict(key="m", label="at the end", options=[["", "nothing"], ["π[pid](passenger) − ({})", "all pid − this"]])],
    goals=[dict(ask="The names of the passengers from Delhi.", expr="π[name](σ[city = 'Delhi'](passenger))", **{"with": {"t": "passenger", "a": TESTS[1][0], "p": "π[name]({})"}}, why="Both facts stand in one table, so σ and π are enough."),
           dict(ask="The names of those with a confirmed seat on train 29101.", expr="π[name](σ[status = 'CNF' ∧ train_no = 29101](booking) ⋈ passenger)", **{"with": {"t": "booking", "a": TESTS[2][0], "j": "({}) ⋈ passenger", "b": TESTS[3][0], "p": "π[name]({})"}}, why="The tests are in booking and the name is in passenger. pid ties the two."),
           dict(ask="The numbers of all passengers without a confirmed seat.", expr="π[pid](passenger) − π[pid](σ[status = 'CNF'](booking))", **{"with": {"t": "booking", "a": TESTS[3][0], "p": "π[pid]({})", "m": "π[pid](passenger) − ({})"}}, why="“Without” is a minus: first find those who have one, then take them away. Ravi Kumar (6) is only waiting, and Zoya booked nothing.")])
add("write-lab", "algebra/lab", "Write your own expression", "Change one of these, or write your own.", wide=True, tables=RAIL,
    tries=["project[name](select[city = 'Jaipur'](passenger))", "project[name](train join project[train_no](select[pid = 1](booking)))", "project[pid](passenger) minus project[pid](booking)", "project[pid, train_no](booking) divide project[train_no](select[from_code = 'NDLS'](train))"],
    goals=[dict(ask="The numbers of all bookings on the waiting list (WL).", expr="π[pnr](σ[status = 'WL'](booking))", why="One table, one test, one column."),
           dict(ask="The names of the passengers who have cancelled (CAN).", expr="π[name](passenger ⋈ π[pid](σ[status = 'CAN'](booking)))", why="The name stands one join away, along pid."),
           dict(ask="The train_no of all trains that passenger 1 has not booked.", expr="π[train_no](train) − π[train_no](σ[pid = 1](booking))", why="“Not” is a minus: all trains, without those of passenger 1.")])
add("write-way", "algebra/way", "From the wanted column to the condition", "Try each question. Which tables are not on the way?", wide=True, tables={t: t for t in ("passenger", "booking", "train", "payment", "fare")},
    at={"passenger": [0, 0], "booking": [0, 1.7], "train": [0, 3.4], "payment": [1.5, 1.7], "fare": [1.5, 3.4]},
    edges=[["passenger", "booking", "pid"], ["booking", "train", "train_no"], ["booking", "payment", "pnr"], ["train", "fare", "train_no"]],
    ask=[dict(want="passenger.name", where="train", test="name = Konkan Superfast", name="Who booked the Konkan?", expr="π[name](passenger ⋈ π[pid](booking ⋈ σ[name = 'Konkan Superfast'](train)))"),
         dict(want="train.name", where="booking", test="pid = 3", name="Which trains has 3?", expr="π[name](train ⋈ π[train_no](σ[pid = 3](booking)))"),
         dict(want="passenger.name", where="payment", test="method = Cash", name="Who paid in cash?", expr="π[name](passenger ⋈ π[pid](booking ⋈ σ[method = 'Cash'](payment)))")])
add("write-x-top", "algebra/run", "Somebody on the waiting list", tables={"passenger": {"of": "passenger", "cols": "pid name", "keep": ["1", "5", "6", "8"]}, "booking": {"of": "booking", "cols": "pnr pid status", "keep": ["4101", "4108", "4109", "4111"]}}, tree=False, ask=ask(("waiting", "π[name](passenger ⋈ σ[status = 'WL'](booking))")))
add("write-x-extra", "algebra/rows", "A name too many", tables={"course": {"cols": "cid* dept tid", "rows": [["C1", "CS", "T1"], ["C7", "ME", "T1"]]}, "teach": {"cols": "tid* dept", "rows": [["T1", "CS"]]}}, ask=ask(("course ⋈ teach", "course ⋈ teach")))
add("write-x-three", "algebra/run", "Three tables that share everything", tables={"visits": {"cols": "who hotel", "rows": [["Asha", "h1"], ["Ravi", "h2"]]}, "serves": {"cols": "hotel snack", "rows": [["h1", "dosa"], ["h2", "idli"]]}, "likes": {"cols": "who snack", "rows": [["Asha", "dosa"], ["Ravi", "dosa"]]}}, tree=False,
    ask=ask(("happy", "π[who](visits ⋈ serves ⋈ likes)", "Ravi goes to h2, which has no dosa.")))
REG = {"passenger": {"of": "passenger", "cols": "pid", "keep": ["1", "2", "3", "8"]}, "went": {"cols": "pid* train_no*", "rows": [[1, 29101], [1, 29205], [2, 29101], [3, 29205]]}}
add("write-not", "algebra/run", "Who has not booked 29101?", "Who is wrongly in, and who is wrongly out?", wide=True, tables=REG, tree=False, label="Written with",
    ask=ask(("σ and ≠", "π[pid](σ[train_no ≠ 29101](went))", "1 booked 29101 as well and is wrongly in. 8 booked nothing and is wrongly out."), ("a minus", "π[pid](passenger) − π[pid](σ[train_no = 29101](went))", "Right: everybody, without those who booked 29101.")))
add("write-x-only", "algebra/run", "Only by UPI", tables={"paid": {"ask": "π[pid, method](σ[pid = 1 ∨ pid = 2 ∨ pid = 5](booking ⋈ payment))"}}, tree=False, ask=ask(("only UPI", "π[pid](paid) − π[pid](σ[method ≠ 'UPI'](paid))")))
add("write-x-never", "algebra/rows", "No row in the other table", tables=REG, ask=ask(("passenger ▷ went", "passenger ▷ went")))
add("write-both", "algebra/run", "Who has booked 29101 and 29205?", "Why is the first answer empty?", wide=True, tables=REG, tree=False, label="Written with",
    ask=ask(("one σ", "π[pid](σ[train_no = 29101 ∧ train_no = 29205](went))", "No single row can hold two train numbers."), ("two answers and ∩", "π[pid](σ[train_no = 29101](went)) ∩ π[pid](σ[train_no = 29205](went))")))
add("write-x-names", "algebra/run", "Two people, one name", tables={"open": {"ask": "π[pid, name, status](σ[status ≠ 'CNF'](booking ⋈ passenger))"}}, tree=False, ask=ask(("by name", "π[name](σ[status = 'CAN'](open)) ∩ π[name](σ[status = 'WL'](open))", "Ravi Kumar is in, and these are two people: number 2 and number 6.")))
add("write-x-offers", "algebra/run", "An offer after every interview", tables={"interview": {"cols": "firm* roll*", "rows": [["A", 1], ["B", 1], ["A", 2], ["B", 2]]}, "offer": {"cols": "firm* roll*", "rows": [["A", 1], ["B", 1], ["A", 2]]}}, tree=False, ask=ask(("every", "π[roll](interview) − π[roll](interview − offer)")))

# ── reading-queries ─────────────────────────────────────────────────────────
PRICE = {"fare": {"of": "fare", "cols": "train_no amount", "keep": ["29101-CC", "29102-CC", "29205-3A", "29417-3A"]}}
WORK = {"emp": {"cols": "id* age", "rows": [["e1", 50], ["e2", 40], ["e3", 45]]}, "dep": {"cols": "name* of age", "rows": [["Ila", "e1", 20], ["Dev", "e1", 14], ["Om", "e2", 12], ["Rani", "e2", 63], ["Tara", "e3", 47]]}}
add("read-some", "algebra/partners", "What does the join leave?", "Who has no partner at all?", wide=True, tables=PRICE, outer="fare", inner="fare", test="i.amount < o.amount", keep="some", words=["cheaper", "not cheaper"], called="train_no",
    open=["Pairs with a cheaper train", "The join puts each train beside every train that is cheaper. π then keeps the train, however many partners there are."], end="One partner is enough to be here. Only the trains with the lowest price have none.")
add("read-parts", "algebra/run", "The second half names the losers", "Read the right side of the minus first.", wide=True, tables=PRICE, tree=False,
    ask=ask(("all minus losers", "π[train_no](fare) − π[fare.train_no](fare ⋈[fare.amount > b.amount] ρ[b](fare))", "All trains without those that have a cheaper one: the cheapest are left.")))
add("read-none", "algebra/partners", "Who never loses?", "There are two at the end. Why?", wide=True, tables=PRICE, outer="fare", inner="fare", test="i.amount < o.amount", keep="none", words=["cheaper", "not cheaper"], called="train_no",
    open=["One cheaper train, and you go", "Each train is held against all others. Whichever has a cheaper one is taken away by the minus."], end="Nothing is cheaper than 29101 and 29102. A tie at the bottom leaves both.")
add("read-x-second", "algebra/run", "The second largest", tables={"s": {"cols": "pay", "rows": [[90], [80], [70]]}}, tree=False,
    ask=ask(("second", "π[a.pay](ρ[a](s) ⋈[a.pay < b.pay] ρ[b](s)) − π[a.pay](ρ[a](s) ⋈[a.pay < b.pay] ρ[b](s) ⋈[b.pay < c.pay] ρ[c](s))", "Beaten by one, but not by two in a row.")))
add("read-x-self", "algebra/rows", "Everybody meets themselves", tables={"e": {"cols": "id age", "rows": [["e1", 30], ["e2", 25]]}}, ask=ask(("≥", "ρ[a](e) ⋈[a.age ≥ b.age] ρ[b](e)")))
add("read-own", "algebra/partners", "Older than all of their own", "Rani is old. Whom does she spoil?", wide=True, tables=WORK, outer="emp", inner="dep", link="o.id = i.of", test="i.age ≥ o.age", keep="none", words=["as old or older", "younger"], called="id",
    open=["Each employee with their own dependents", "The join has id = of, so only their own stand beside them. One who is as old or older is a counterexample."], end="e1 is older than all of their dependents. That is what the minus says: no counterexample.")
add("read-x-some", "algebra/partners", "Without the minus: some", tables={"emp": WORK["emp"], "dep": {"cols": "of age", "rows": [[x[1], x[2]] for x in WORK["dep"]["rows"]]}}, outer="emp", inner="dep", link="o.id = i.of", test="i.age ≥ o.age", keep="some", words=["as old or older", "younger"], called="id",
    open=["Now one is enough to stay", "The same join, but no minus around it."], end="e2 and e3 have a dependent who is as old or older.")
add("read-x-girls", "algebra/missing", "A hole in the row of a course", tables={"took": {"cols": "course girl", "rows": [["c1", "f1"], ["c1", "f2"], ["c2", "f1"], ["c3", "f2"]]}, "girls": {"cols": "girl", "rows": [["f1"], ["f2"]]}}, have="took", need="girls", ask="Which course lacks a girl?", end="Step 5 is the answer of the question: c2 and c3.")

# ── extended-algebra ────────────────────────────────────────────────────────
PAY = {"payment": {"of": "payment", "cols": "pay_id method amount"}}
ADJ = {"adj": {"cols": "x y", "rows": [["a", "b"], ["b", "a"], ["b", "c"], ["c", "c"]]}}
add("ext-piles", "algebra/rows", "One row for each pile", "How many rows will the answer have?", tables=PAY, ask=ask(("by method", "γ[method; count(*) → n, max(amount) → top](payment)")))
add("ext-bag", "algebra/run", "Does π change the sum?", "540 and 1180 stand twice. Watch them.", tables={"payment": {"of": "payment", "cols": "pay_id amount", "keep": ["1", "2", "3", "4", "5"]}}, tree=False,
    ask=ask(("sum of all payments", "γ[; sum(amount) → total](payment)"), ("π first", "γ[; sum(amount) → total](π[amount](payment))", "One 540 and one 1180 were lost in the π, so the sum is too small.")))
add("ext-reach", "algebra/reach", "How far does an expression see?", "Add joins until everything is reached. Then think of a longer chain.", wide=True, edges=[["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"], ["a", "f"]],
    at={"a": [0, 0], "b": [1, 0], "c": [2, 0], "d": [2, 1], "e": [1, 1], "f": [0, 1]}, **{"from": "a"}, what="An arrow is one row of the table Adj. Which places can be reached? One σ sees only the arrows that leave a.")
add("ext-x-pairs", "algebra/rows", "There and back in two steps", tables=ADJ, ask=ask(("a cycle of two", "ρ[p](adj) ⋈[p.y = q.x ∧ p.x = q.y] ρ[q](adj)")))
add("ext-x-most", "algebra/run", "The highest salary, without max", tables={"t": {"cols": "tid* pay", "rows": [["T1", 90], ["T2", 70], ["T3", 80]]}}, tree=False,
    ask=ask(("max without γ", "π[pay](t) − π[a.pay](ρ[a](t) ⋈[a.pay < b.pay] ρ[b](t))", "Comparing is enough for a maximum. A sum would need all rows at once.")))
LEAVE = {"train": {"of": "train", "cols": "train_no name from_code", "keep": ["29101", "29205", "29311"]}, "station": {"of": "station", "cols": "code city", "keep": ["NDLS", "MMCT"]}}
add("ext-sql", "algebra/sql", "From three clauses to a tree", "Which clause works last?", wide=True, tables=LEAVE,
    ask=[{"name": "trains from Delhi", "select": "name", "from": ["train", "station"], "where": "from_code = code ∧ city = 'Delhi'"}, {"name": "cities with a departure", "select": "city", "from": ["train", "station"], "where": "from_code = code"}])
add("ext-x-forgot", "algebra/run", "The forgotten condition", tables=LEAVE | {"train": LEAVE["train"] | {"cols": "train_no from_code"}}, tree=False, ask=ask(("no join condition", "π[train_no](σ[city = 'Delhi'](train × station))", "29311 is here, although it leaves from Mumbai.")))
add("ext-x-natural", "algebra/same", "A product or a natural join?", a="σ[r.A = s.A](r × s)", b="r ⋈ s", names=["σ over ×", "natural join"], same="Here A is the only common name, and both ask the same.", differ="The natural join also compares B, and nobody asked for that.",
    cases=[{"name": "only A in common", "tables": {"r": {"cols": "A B", "rows": [[1, 5], [2, 6]]}, "s": {"cols": "A C", "rows": [[1, 7], [2, 8]]}}}, {"name": "A and B in common", "tables": {"r": {"cols": "A B", "rows": [[1, 5], [2, 6]]}, "s": {"cols": "A B", "rows": [[1, 5], [2, 9]]}}}])
add("ext-having", "algebra/run", "A test on the row, a test on the pile", "Which σ sees rows, and which sees piles?", wide=True, tables=PAY,
    ask=ask(("at least 3 payments", "σ[n ≥ 3](γ[method; count(*) → n](payment))"), ("at least 2 over 1000", "σ[n ≥ 2](γ[method; count(*) → n](σ[amount > 1000](payment)))"), ("average over 700", "σ[mean > 700](γ[method; avg(amount) → mean](payment))")))
add("ext-x-null", "algebra/run", "Three rows, two marks", tables={"took": {"cols": "roll* marks", "rows": [[1, 80], [2, None], [3, 60]]}}, tree=False, ask=ask(("three counts", "γ[; count(*) → rows, count(marks) → known, avg(marks) → mean](took)")))
add("ext-x-zero", "algebra/run", "The passenger with no booking", tables=FEW, tree=False, ask=ask(("count(pnr)", "γ[pid; count(pnr) → n](passenger ⟕ booking)"), ("count(*)", "γ[pid; count(*) → n](passenger ⟕ booking)", "The padded row of passenger 8 is counted as a booking.")))

if __name__ == "__main__":
    FIGS.write()
