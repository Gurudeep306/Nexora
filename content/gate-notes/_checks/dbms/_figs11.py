"""The figures of chapter 11 (what a query costs), and those that moved with their lessons to the extra chapters 16 and 17. Run `python3 content/gate-notes/_checks/dbms/_figs11.py` after a change."""
from _figs import Figures

FIGS = Figures("11")
add = FIGS.add


def task(name, title, ask, gaps, yes, lines=None, clue=None):
    """A question with gaps: (label, options, answer, {wrong option: what to say})."""
    add(name, "processing/choose", title, wide=True, ask=ask, **({"lines": lines} if lines else {}), **({"clue": clue} if clue else {}), yes=yes,
        gaps=[dict(key=f"g{i}", label=label, options=options, answer=answer, no=no) for i, (label, options, answer, no) in enumerate(gaps)])


# The query of the chapter: the courses in which student 1 has more than 80 marks.
JOIN = ["join", "course_id", "enrolled", "course"]
LATE = ["project", "title", ["select", "roll = 1 and marks > 80", JOIN]]
EARLY = ["project", "title", ["join", "course_id", ["select", "roll = 1 and marks > 80", "enrolled"], "course"]]
WAYS = {"σ roll = 1 ∧ marks > 80": "index scan: roll = 1, then marks > 80", "⋈ course_id": "index nested loop on course_id", "π title": "keep title"}
# A small railway for the cost examples: rows and blocks.
PASSENGER, BOOKING = dict(name="passenger", n=6000, b=200), dict(name="booking", n=24000, b=400)

# ── life-of-a-query ─────────────────────────────────────────────────────────
add("two-ways", "processing/tree", "One question, two ways to answer it", "The answer is the same. Compare the rows that have to be made.", wide=True, steps=[
    dict(title="Join first", why="Every row of enrolled is glued to its course. That makes {rows} rows, for a question about one student.", plan=LATE, now="⋈ course_id"),
    dict(title="Then throw away", why="Only {rows} of them are about student 1 with more than 80 marks. The others were made for nothing.", plan=LATE, now="σ roll = 1 ∧ marks > 80"),
    dict(title="Or throw away first", why="The condition reads only roll and marks, and both stand in enrolled. So it can work before the join: {rows} rows are left.", plan=EARLY, now="σ roll = 1 ∧ marks > 80"),
    dict(title="Now the join is small", why="It meets 2 rows in place of 12 and makes {rows}. The answer did not change, only the work.", plan=EARLY, now="⋈ course_id"),
])
add("life", "processing/life", "From text to rows", "Six steps. The person who asked sees only the first and the last.", wide=True,
    sql="SELECT title FROM enrolled JOIN course USING (course_id) WHERE roll = 1 AND marks > 80", written=LATE, better=EARLY, ways=WAYS)
SCAN = ["project", "roll, course_id", ["select", "marks > 90", "enrolled"]]
SORTED = ["project", "roll, course_id, marks", ["sort", "marks", ["select", "marks > 80", "enrolled"]]]
add("pull", "processing/pull", "Rows on demand", "Then choose the plan with a sort. When does its first row come?", wide=True, plans=[dict(name="without a sort", plan=SCAN), dict(name="with a sort", plan=SORTED)])
add("ex-first-row", "processing/pull", "How much is read for the first row?", plans=[dict(name="scan", plan=["project", "roll", ["select", "course_id = C3", "enrolled"]])])
add("ex-blocking", "processing/pull", "The same with a sort", plans=[dict(name="sort", plan=["project", "name", ["sort", "cgpa", ["select", "dept_id = CS", "student"]]])])
task("who", "Your turn: who notices it?", "Three things go wrong. Which part of the system finds each of them?", [
    ("SELECT title FORM course", ["parser", "catalog", "optimiser", "executor"], "parser", {"catalog": "Nothing was looked up yet: FORM is no word of the language at that place.", "optimiser": "It never gets this query.", "executor": "It never gets this query."}),
    ("There is no column titel", ["parser", "catalog", "optimiser", "executor"], "catalog", {"parser": "The grammar is fine: any name could stand there. Somebody has to look the name up.", "optimiser": "It works on a tree whose names are known to be right.", "executor": "Then half of the rows could be out before anybody notices. Names are checked before."}),
    ("100 / credits, and one course has 0 credits", ["parser", "catalog", "optimiser", "executor"], "executor", {"parser": "It sees the text, not the rows.", "catalog": "It knows the columns, not each value in them.", "optimiser": "It chooses the way. It does not compute the rows."}),
], "Yes. The text, then the names, and only at the very end the values.", clue="What must be known to see the mistake: the grammar, the names, or the rows?")

# ── estimating-sizes ────────────────────────────────────────────────────────
add("bars", "processing/bars", "Evenly spread, or not?", "1000 passengers from four cities.", wide=True, column="city", labels=["Agra", "Delhi", "Pune", "Surat"], counts=[610, 190, 120, 80], ask=0)
add("guess", "processing/tree", "The same join, before or after the filter", "The optimiser must know these numbers before anything has run.", wide=True, steps=[
    dict(title="Filter on the city", why="Before the join, {rows} passengers are left. But the optimiser may not run the filter to find that out.", plan=["join", "pid", ["select", "city = Delhi", "passenger"], "booking"], now="σ city = Delhi", result="kept: {rows} of 8"),
    dict(title="Filter on the status", why="Another first step leaves {rows} rows. Which one is better can only be said with numbers for both.", plan=["join", "pid", ["select", "status = WL", "booking"], "passenger"], now="σ status = WL", result="kept: {rows} of 13"),
])
A = dict(name="days", min=1, max=10, op=">", v=6)
B = dict(name="people", min=1, max=5, op="=", v=2)
add("share", "processing/share", "Two conditions paint a field", "1000 bookings: made 1 to 10 days before the train leaves, for 1 to 5 people.", wide=True, n=1000, a=A, b=B, how="or", goals=[
    dict(ask="Keep exactly 40 bookings.", why="Two columns of ten and one row of five: with AND, only the small crossing is left.", solution=dict(how="and", a="8"), least=40, most=40),
    dict(ask="Keep 800 bookings or more.", why="With OR, one wide condition is enough. The second one adds only what the first has missed.", solution=dict(how="or", a="2"), least=800, most=1000),
])
add("ex-interval", "processing/strip", "A length out of a length", n=600, column="price", min=200, max=800, v=350, step=50)
add("ex-and", "processing/share", "AND multiplies", n=960, a=dict(name="A", min=1, max=8, op="≤", v=3), b=dict(name="B", min=1, max=6, op="≥", v=5), how="and")
add("ex-not", "processing/share", "Everything but one value", n=1200, a=dict(name="A", min=1, max=6, op="≠", v=4), b=dict(name="B", min=1, max=10, op="≤", v=2), how="or")
add("match", "processing/match", "Equal values meet in rectangles", "Give the two tables different numbers of values.", wide=True, r="r", s="s", on="B", nr=120, ns=60, vr=6, vs=4)
add("ex-fk", "processing/match", "The other side is a key", r="booking", s="train", on="train_no", nr=60, ns=6, vr=6, vs=6)
add("ex-more-values", "processing/match", "Values without a partner", r="r", s="s", on="C", nr=80, ns=70, vr=4, vs=7)

# ── external-sorting ────────────────────────────────────────────────────────
add("sort", "processing/sort", "Eight blocks, three frames", "Then give it four frames: which pass disappears?", wide=True, blocks=[[41, 7], [28, 63], [12, 90], [55, 3], [77, 34], [9, 60], [88, 21], [46, 15]], m=[3, 4])
add("merge", "processing/merge", "Inside one merge", "Grey: in memory. Everything else is still on the disk.", wide=True, runs=[[3, 12, 28, 55], [7, 9, 41, 90]], per=2)
add("passes", "processing/passes", "Counting passes and blocks", "Take your own numbers.", wide=True, b=100, m=5, maxB=2000, maxM=60)
add("ex-fits", "processing/sort", "It fits", blocks=[[8, 5], [2, 9], [7, 1]], m=3)
add("ex-three-way", "processing/merge", "Three runs at once", runs=[[4, 9, 30], [6, 7, 25], [1, 18, 40]], per=1)
add("ex-one-more", "processing/passes", "A little more memory", b=240, m=16, maxB=480, maxM=40)

# ── nested-loop-joins ───────────────────────────────────────────────────────
R, S = dict(name="r", n=6, b=3), dict(name="s", n=20, b=5)
add("rows", "processing/nested", "The whole file again, for every row", "Every cell is one block that is read. Then put s outside.", wide=True, r=R, s=S, way="row", fixed=True)
add("blocks", "processing/nested", "Once for every block", "The same two files. Compare with once for every row.", wide=True, r=R, s=S, way="block")
add("loads", "processing/nested", "Several blocks at a time", "Five frames: three of them hold blocks of the outer table.", wide=True, r=dict(name="r", n=24, b=8), s=dict(name="s", n=20, b=5), way="load", m=5)
add("costs", "processing/costs", "Your own two tables", "Change rows and blocks. When does the order matter?", wide=True, r=PASSENGER, s=BOOKING, m=22)
add("ex-swap", "processing/nested", "Which one goes outside?", r=dict(name="r", n=4, b=4), s=dict(name="s", n=12, b=2), way="row", fixed=True)
add("ex-uneven", "processing/nested", "A load that is not full", r=dict(name="r", n=14, b=7), s=dict(name="s", n=8, b=4), way="load", m=4, fixed=True)
add("probe", "processing/probe", "One dive for each row", "Zoya has booked nothing. Is her row free of charge?", wide=True, outer="passenger", cols=["pid", "name"], rows=["1", "4", "6", "8"], inner="booking", on="pid")
add("cross", "processing/cross", "When is the index worth it?", "Pull the point along the line.", wide=True, outer=PASSENGER, inner=BOOKING, probe=4, m=22, max=1000, step=50)
add("ex-dive", "processing/probe", "Two bookings, two dives", outer="booking", cols=["pnr", "status"], rows=["4109", "4113"], inner="payment", on="pnr")
add("ex-turn", "processing/cross", "Where the index loses", outer=dict(name="r", n=4000, b=100), inner=dict(name="s", n=9000, b=300), probe=5, m=32, max=400, step=20)

# ── sort-hash-joins ─────────────────────────────────────────────────────────
add("fingers", "processing/fingers", "Two fingers", "Watch the value 4: it stands twice on one side.", wide=True, r="r", s="s", on="B", left=[1, 4, 4, 7, 9], right=[2, 4, 7, 8])
add("buckets", "processing/buckets", "Partners in the same bucket", "Change the number of buckets.", wide=True, r="r", s="s", left=[14, 3, 8, 21, 10, 5], right=[8, 27, 5, 16, 14, 9], parts=3, per=2)
add("parts", "processing/parts", "Counting a hash join", "Lower the frames until a second split is needed.", wide=True, r=PASSENGER, s=BOOKING, m=22)
add("race", "processing/race", "Three joins and their memory", "Move the frames. Which join is the lowest?", wide=True, r=PASSENGER, s=BOOKING, m=22, max=180)
add("ex-equal", "processing/fingers", "Equal values on both sides", r="r", s="s", on="B", left=[2, 5, 5], right=[5, 5, 5, 6])
add("ex-tiny", "processing/race", "A small table", r=dict(name="r", n=400, b=10), s=dict(name="s", n=9000, b=300), m=14, max=30)
add("ex-twice", "processing/parts", "Too few frames", r=dict(name="r", n=3000, b=100), s=dict(name="s", n=9000, b=300), m=8)

# ── optimisation ────────────────────────────────────────────────────────────
SEAT, FROM = "seat_no = C1-12", "from_code = NDLS"
JOINED = ["join", "train_no", "booking", "train"]
W1 = ["project", "name", ["select", f"{SEAT} and {FROM}", JOINED]]
W2 = ["project", "name", ["select", FROM, ["join", "train_no", ["select", SEAT, "booking"], "train"]]]
W3 = ["project", "name", ["join", "train_no", ["select", SEAT, "booking"], ["select", FROM, "train"]]]
W4 = ["project", "name", ["join", "train_no", ["project", "train_no", ["select", SEAT, "booking"]], ["project", "train_no, name", ["select", FROM, "train"]]]]
add("product", "processing/tree", "A product is never needed here", "The lines are as thick as the number of rows.", wide=True, steps=[
    dict(title="Everything with everything", why="13 bookings and 6 trains give {rows} pairs. Nearly all of them say nothing.", plan=["project", "name", ["product", "booking", "train"]], now="×"),
    dict(title="Only pairs that belong together", why="The same two tables, joined on train_no: {rows} rows. A product followed by its condition is a join, so take the join at once.", plan=["project", "name", JOINED], now="⋈ train_no"),
])
LOW = ["join", "pid", ["select", "name = Asha Verma", "passenger"], "booking"]
add("lower", "processing/tree", "One floor lower, the same answer", "Compare the thickness of the line below the top.", steps=[
    dict(title="The condition on top", why="All {rows} rows of the join are made. Then the condition looks for Asha Verma.", plan=["project", "train_no", ["select", "name = Asha Verma", ["join", "pid", "passenger", "booking"]]], now="⋈ pid"),
    dict(title="The condition below", why="name is a column of passenger. So look for her there first: {rows} row is left for the join.", plan=["project", "train_no", LOW], now="σ name = Asha Verma"),
    dict(title="The same trains come out", why="{rows} rows, exactly those that came out before.", plan=["project", "train_no", LOW], now="π train_no"),
])
add("rewrite", "processing/tree", "The tree gets lighter", "Names of the trains from New Delhi in which seat C1-12 is booked.", wide=True, steps=[
    dict(title="As it stands", why="Join first: {rows} rows go up, and the condition above throws most of them away.", plan=W1, now="⋈ train_no"),
    dict(title="Cut the condition in two", why="seat_no is a column of booking, so this half goes down on that side. {rows} rows pass.", plan=W2, now=f"σ {SEAT}"),
    dict(title="The other half goes the other way", why="from_code is a column of train, so this half goes down there: {rows} trains are left.", plan=W3, now=f"σ {FROM}"),
    dict(title="Now the join is small", why="It makes {rows} rows, and no condition is left above it. Every row that it makes is needed.", plan=W3, now="⋈ train_no"),
    dict(title="Carry only what is used", why="Above, only name is wanted, and train_no for the join. Narrow rows mean more rows in a block. The number of rows stays the same.", plan=W4, now="π train_no, name", result="as many rows, but narrower ones"),
])
add("ex-both-sides", "processing/tree", "One condition for each side", steps=[
    dict(title="Above the join", why="{rows} rows are made first.", plan=["select", "city = Mumbai and status = CNF", ["join", "pid", "passenger", "booking"]], now="⋈ pid"),
    dict(title="One for each side", why="city stands in passenger and status in booking. The join now makes {rows} rows.", plan=["join", "pid", ["select", "city = Mumbai", "passenger"], ["select", "status = CNF", "booking"]], now="⋈ pid"),
])
NARROW = ["project", "name", ["join", "pid", ["project", "pid, name", "passenger"], ["select", "train_no = 29101", "booking"]]]
add("ex-too-narrow", "processing/tree", "A projection that takes too much", steps=[
    dict(title="Right: keep the join column", why="pid is not wanted in the answer, but the join above needs it.", plan=NARROW, now="π pid, name"),
    dict(title="Too early: only at the top", why="The last step drops pid, after its last use. {rows} rows come out. Ravi Kumar stands there twice: these are two people.", plan=NARROW, now="π name"),
])
add("lab", "processing/lab", "Make the cheapest plan", "The question: which bookings belong to passengers from one city? Start with the frames.", wide=True,
    r=PASSENGER, s=BOOKING, on="pid", column="city", value="Delhi", probe=dict(r=3, s=4), values=20, m=3)
JG = dict(rows=dict(P=100, B=1000, T=2), share=dict(BP=0.01, BT=0.05), names=dict(P="passenger", B="booking", T="train"))

add("orders", "processing/orders", "The best tree, from small to large", "P: 100 passengers. B: 1000 bookings. T: the 2 trains that are left of 20.", wide=True, **JG)
add("ex-chain", "processing/orders", "A chain of three", rows=dict(A=10, B=100, C=1000), share=dict(AB=0.01, BC=0.01))
add("ex-four", "processing/orders", "Four tables", rows=dict(A=100, B=10, C=50, D=200), share=dict(AB=0.1, BC=0.02, CD=0.005))
add("trees", "processing/trees", "How many trees are there?", "Raise the number of tables one by one.", wide=True, max=7)
if __name__ == "__main__":
    FIGS.write()
