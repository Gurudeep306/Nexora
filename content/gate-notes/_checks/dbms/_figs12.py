"""The figures of chapter 12. Run `python3 content/gate-notes/_checks/dbms/_figs12.py` after a change."""
from _figs import Figures

FIGS = Figures("12")
add = FIGS.add

# The two transactions of the whole chapter: T1 moves 1000 rupees from A to B, T2 adds 10% interest to both.
START = {"A": 5000, "B": 1000}
MOVE = ["r1(A)", "w1(A) = A - 1000", "r1(B)", "w1(B) = B + 1000"]
GROW = ["r2(A)", "w2(A) = A * 1.1", "r2(B)", "w2(B) = B * 1.1"]


def mix(order, one=MOVE, two=GROW):
    """'1122…' says who does the next step."""
    left = {"1": list(one), "2": list(two)}
    return "; ".join(left[c].pop(0) for c in order)


def plain(script):
    """The same schedule without values."""
    return " ".join(p.split("=")[0].strip() for p in script.split(";"))


def one(name, schedule):
    return [dict(name=name, schedule=schedule)]


GOOD, BAD = mix("11221122"), mix("11222211")

# ── 1 acid ──────────────────────────────────────────────────────────────────
add("fee", "story/tell", "The fee that stopped half-way", "The old way first: two separate changes, with nothing that ties them together.",
    nodes=[dict(id="asha", part="phone", name="Asha", at=[0, 0]), dict(id="bank", part="server", name="Bank", at=[1, 0]), dict(id="a", part="database", name="Account A", at=[2, 0]), dict(id="b", part="database", name="Account B", at=[2, 1])],
    links=[dict(a="asha", b="bank"), dict(a="bank", b="a"), dict(a="bank", b="b")],
    steps=[
        dict(title="Asha pays 1000 rupees", why="Her money is in account A, and the college has account B. One payment, she thinks.", notes=dict(a="5000", b="1000"), packets=[dict(id="p", at=["asha", "bank", 0.6], name="1000", tone="now")]),
        dict(title="The bank takes 1000 from A", why="For the bank it is two changes, and it can only make one after the other.", notes=dict(a="4000"), tones=dict(a="now"), packets=[dict(id="p", at="a", via=["bank"], name="− 1000", tone="now")]),
        dict(title="The power fails", why="It happens between the two changes. The second one was only an intention, and nobody has written it down.", tones=dict(bank="bad"), notes=dict(bank="off")),
        dict(title="The lights come back", why="The disks have kept what was written: A has lost 1000, and B has received nothing. Asha has paid, and the college says she has not.", tones=dict(a="bad", b="bad"), notes=dict(bank="on again"), result="1000 rupees are nowhere"),
        dict(title="What the bank needs", why="A way to say: these two changes belong together. Make both, or neither, and once you have said yes, never forget it.", tones=dict(a="done", b="done"), notes=dict(a="4000 or 5000", b="2000 or 1000")),
    ])
add("alone", "schedules/run", "One transfer, alone", "Watch the sum: it is wrong for a moment in the middle.", start=START, sum=True, about="T1 moves 1000 from A to B. It reads a value, works with its own copy, and writes the result back.", runs=[dict(name="The transfer", script="; ".join(MOVE + ["c1"]))])
add("acid", "schedules/acid", "Take one letter away", "Choose the letter that is missing. Which part of the system brings it back?", start=START, amount=1000)
add("ex-order", "schedules/run", "An order is cancelled", start={"Stock": 8, "Orders": 40}, about="T1 sells one book: one less in stock, one more order. Then the payment is refused.",
    runs=[dict(name="The refused order", script="r1(Stock); w1(Stock) = Stock - 1; r1(Orders); w1(Orders) = Orders + 1; a1")])
add("ex-report", "schedules/run", "A report in the middle", start={**START, "S": 0}, quiet=True, about="T1 moves 1000 from A to B. T2 writes the sum of both accounts into S.",
    runs=[dict(name="The report", script="r1(A); w1(A) = A - 1000; r2(A); r2(B); w2(S) = A + B; r1(B); w1(B) = B + 1000")])
TWICE = mix("12121122", MOVE, [s.replace("1(", "2(") for s in MOVE])
add("joint", "schedules/run", "Two transfers at the same moment", "Watch what each one believes about A.", start=START, sum=True, about="Two owners of account A send 1000 each to B, at the same moment.", runs=[dict(name="At the same moment", script=TWICE), dict(name="One after the other", script=mix("11112222", MOVE, [s.replace("1(", "2(") for s in MOVE]))])
add("ex-seat", "schedules/run", "The last seat", start={"Seats": 1}, about="Two students book the last seat of a workshop. Each program first looks whether a seat is free.", runs=[dict(name="Two bookings", script="r1(Seats); r2(Seats); w1(Seats) = Seats - 1; w2(Seats) = Seats - 1; c1; c2")])
add("ex-lonely", "schedules/run", "A wrong program, alone", start=START, sum=True, about="T1 should move 1000. Its programmer has mistyped one number.", runs=[dict(name="The mistyped transfer", script="r1(A); w1(A) = A - 1000; r1(B); w1(B) = B + 100; c1")])
add("states", "schedules/states", "The life of a transaction", "Choose what happens to it. From which state is there no way back?", first="good")
add("ex-late", "schedules/states", "A crash after the last step", first="late")
add("ex-refused", "schedules/states", "The balance is too small", first="stop")

# ── 2 anomalies ─────────────────────────────────────────────────────────────
add("overlap", "schedules/overlap", "Why mix them at all?", "Add transactions, and compare the two times again.", n=3, cpu=2, disk=6)
add("right", "schedules/run", "Which results are right?", "Even the two runs that go one after the other do not agree. Both are right.", start=START, sum=True, quiet=True, about="T1 moves 1000 from A to B. T2 adds 10% interest to both accounts.",
    runs=[dict(name="T1, then T2", script=mix("11112222")), dict(name="T2, then T1", script=mix("22221111")), dict(name="Mixed", script=GOOD), dict(name="Mixed badly", script=BAD)])
LOST = "r1(A); r2(A); w1(A) = A - 1000; w2(A) = A * 1.1; c1; c2"
DIRTY = "r1(A); w1(A) = A - 1000; r2(A); w2(A) = A * 1.1; c2; a1"
AGAIN = "r1(A); r2(A); w2(A) = A * 1.1; c2; r1(A); c1"
add("which", "schedules/run", "Three troubles", "Choose one, and stop at the red step.", start={"A": 5000}, about="T1 and T2 both work on account A.", runs=[dict(name="Lost update", script=LOST), dict(name="Dirty read", script="r1(A); w1(A) = A - 1000; r2(A); a1; c2"), dict(name="Unrepeatable read", script=AGAIN)])
add("phantom", "schedules/phantom", "The fourth trouble: a phantom", "All rows that were counted stay as they are. Still the count changes.", dept="CS", roll="8")
add("spot", "schedules/spot", "Your turn: what went wrong?", start={"A": 5000}, script="r2(A); r1(A); w1(A) = A - 1000; c1; w2(A) = A * 1.1; c2", ask="T1 takes 1000 from A, T2 adds 10%. What is this?")
add("ex-mark", "schedules/run", "A mark that is taken back", start={"Mark": 64}, about="T1 corrects a mark and then cancels the correction. T2 reads the mark for a certificate.", runs=[dict(name="The certificate", script="r1(Mark); w1(Mark) = Mark + 20; r2(Mark); a1; c2")])
add("ex-price", "schedules/run", "A price changes while you look", start={"Price": 400}, about="T1 looks at a price, and looks again before it pays. T2 raises the price in between.", runs=[dict(name="Two looks", script="r1(Price); r2(Price); w2(Price) = Price + 50; c2; r1(Price); c1")])
add("ex-skew", "schedules/run", "A sum that never existed", start={**START, "S": 0}, about="T2 writes the sum of both accounts into S. A whole transfer runs between its two reads.",
    runs=[dict(name="The sum", script="r2(A); r1(A); w1(A) = A - 1000; r1(B); w1(B) = B + 1000; c1; r2(B); w2(S) = A + B; c2")])
add("raise", "schedules/raise", "Who gets two raises?", "Watch the rows that stand near the limit.", limit=70000, low=1.2, high=1.1)
add("ex-double", "schedules/run", "Add, then double", start={"X": 100}, about="T1 adds 50 to X. T2 doubles X.", runs=[dict(name="T1, then T2", script="r1(X); w1(X) = X + 50; r2(X); w2(X) = X * 2"), dict(name="T2, then T1", script="r2(X); w2(X) = X * 2; r1(X); w1(X) = X + 50")])
add("ex-adds", "schedules/run", "Two that only add", start={"X": 100}, about="T1 adds 50 to X. T2 adds 20.", runs=[dict(name="T1, then T2", script="r1(X); w1(X) = X + 50; r2(X); w2(X) = X + 20"), dict(name="T2, then T1", script="r2(X); w2(X) = X + 20; r1(X); w1(X) = X + 50")])

# ── 3 conflicts ─────────────────────────────────────────────────────────────
add("notation", "schedules/notation", "One schedule, written twice", schedule="r1(A) w1(A) r2(A) c1 w2(A) c2", wide=True)
LUCK = "r1(X); r2(X); w1(X) = X * 2; w2(X) = X + 100"
add("luck", "schedules/run", "Right by luck", "The same schedule twice. Only the first value of X is different.", start={"X": 0}, about="T1 doubles X. T2 adds 100. Each reads before the other one writes.", runs=[dict(name="X starts at 0", script=LUCK), dict(name="X starts at 50", script=LUCK, start={"X": 50})])
add("pair", "schedules/pair", "May they change places?", "Try all pairs. For which ones is every number the same both ways?", first="w", second="r")
add("ex-reads", "schedules/pair", "Two readers", first="r", second="r")
add("ex-count", "schedules/list", "How many conflicts?", cases=one("", "r1(X) r2(X) w1(X) w2(X)"))
add("ex-three", "schedules/list", "Three transactions", cases=one("", "w1(X) r2(X) r3(X) w3(Y) r1(Y) w2(Z)"))
add("count", "schedules/ask", "Your turn: count them", schedule="r1(X) w2(X) r3(X) w1(Y) r2(Y)", what="conflicts", ask="How many pairs of steps conflict?")
add("walk", "schedules/walk", "Swap until it stands there", "Choose the second goal, and see where the way ends.", schedule="r1(A) w1(A) r2(A) r1(B) w2(A) w1(B)", to=["T1, T2", "T2, T1"])
add("ex-far", "schedules/walk", "Three items, no conflict", schedule="r1(X) r2(Y) w1(X) w2(Y)", to=["T2, T1"])
add("ex-blocked", "schedules/walk", "One write in the way", schedule="r1(X) w2(X) r1(Y)", to=["w2(X) r1(X) r1(Y)"])
add("ex-items", "schedules/walk", "Two long schedules", schedule="r2(A) w1(B) w2(A) r3(B) r1(A)", to=["w1(B) r3(B) r2(A) w2(A) r1(A)", "r2(A) w2(A) r3(B) w1(B) r1(A)"])

# ── 4 conflict-serializability ──────────────────────────────────────────────
add("undo", "schedules/walk", "From the mix to a serial order", schedule=plain(GOOD), to=["T1, T2"])
add("arrow", "schedules/graph", "Every conflict is a sentence", "The same two programs, mixed in two ways.", cases=[dict(name="Mixed", schedule=plain(GOOD)), dict(name="Mixed badly", schedule=plain(BAD))])
add("graph", "schedules/graph", "Does the graph close?", "The second schedule has the same steps. Only one of them stands elsewhere.", cases=[dict(name="First schedule", schedule="r1(X) w2(X) r2(Y) w3(Y) w3(Z) r1(Z)"), dict(name="Second schedule", schedule="r1(X) w2(X) r2(Y) w3(Y) r1(Z) w3(Z)")])
add("try", "schedules/ask", "Your turn: which order?", schedule="r2(X) r1(Y) w1(X) w3(Y) r3(X)", what="order", ask="To which serial order is this schedule equivalent?")
add("ex-one-item", "schedules/graph", "One item, two writers", cases=one("One item", "r1(X) r2(X) w1(X) w2(X)"))
add("ex-same-way", "schedules/graph", "Mixed, and still right", cases=one("Mixed and right", "r2(X) r1(Y) w2(X) r1(X) w1(Y) w1(X)"))
add("ex-triangle", "schedules/graph", "A circle of three", cases=one("Three in a circle", "r1(X) r2(Y) w2(X) r3(Z) w3(Y) w1(Z)"))
add("order", "schedules/order", "Read the order from the graph", "In the second schedule somebody has a choice.", cases=[dict(name="One order", schedule="r2(X) w3(X) r3(Y) w1(Y) w2(Z) r1(Z)"), dict(name="More than one", schedule="r2(X) w3(X) w2(Z) r1(Z)")])
add("ex-chain", "schedules/order", "A chain of three", cases=one("A chain", "w3(X) r1(X) w1(Y) r2(Y)"))
add("ex-free", "schedules/order", "One stands alone", cases=one("One stands alone", "r1(X) r3(Z) w2(X) w3(Z)"))
add("ex-four", "schedules/order", "Four transactions", cases=one("Four transactions", "w1(X) r2(X) r4(X) w2(Y) w4(Z) r3(Y) r3(Z)"))
add("mixes", "schedules/mixes", "All six mixes", "Which mixes have a circle?", programs=["r1(P) w1(Q)", "r2(Q) w2(P)"])
add("ex-apart", "schedules/mixes", "Nothing in common", programs=["r1(X) w1(X)", "r2(Y) w2(Y)"])
add("ex-writers", "schedules/mixes", "The same two items", programs=["w1(X) w1(Y)", "w2(X) w2(Y)"])
add("lab", "schedules/lab", "Your own schedule", "Type steps like r1(X) and w2(X), with at most 3 transactions and 14 steps.", tries=["r1(X) w2(X) w1(X)", "r1(X) r2(Y) w2(X) w3(Y)", "w1(X) r2(X) w2(Y) r3(Y) w3(Z) r1(Z)"])

# ── 5 counting-schedules ────────────────────────────────────────────────────
add("riffle", "schedules/mixes", "One step, three places", "T2 has one step. Where can it go?", programs=["r1(X) w1(X)", "w2(X)"])
add("ways-small", "schedules/ways", "A mix is a way", programs=["r1(X) w1(X)", "r2(X) w2(X)"], count="all")
add("ways-all", "schedules/ways", "Count the ways", programs=["r1(X) w1(X) r1(Y)", "r2(Y) w2(Y) w2(X)"], count="all")
add("ex-two-two", "schedules/ways", "Four and two", programs=["r1(X) w1(X) r1(Y) w1(Y)", "r2(X) w2(X)"], count="all")
add("ex-not-serial", "schedules/ways", "Four and three", programs=["r1(X) w1(X) r1(Y) w1(Y)", "r2(X) w2(X) r2(Z)"], count="all")
add("walls", "schedules/ways", "Conflicts are walls", "Which ways pass all marked fields on the same side?", programs=["r1(X) w1(X) r1(Y)", "r2(X) w2(X) r2(Z)"], count="serializable")
add("ex-late-item", "schedules/ways", "One conflict only", programs=["r1(Y) w1(X)", "r2(Z) w2(X)"], count="serializable")
add("ex-corner", "schedules/ways", "Last against first", programs=["r1(X) r1(Y) w1(Y)", "r2(Y) w2(Y) r2(Z)"], count="serializable")
add("ex-two-items", "schedules/ways", "Two shared items", programs=["r1(X) w1(X) r1(Y) w1(Y)", "r2(X) w2(X) r2(Y) w2(Y)"], count="serializable")

# ── 6 view-serializability ──────────────────────────────────────────────────
BLIND = "r1(X) w2(X) w1(X) w3(X)"
add("blind-run", "schedules/run", "The last one covers all", "T2 and T3 write without reading first.", start={"X": 50}, about="T1 adds 5 to X. T2 and T3 set X to a new value without looking at the old one.", runs=[dict(name="The last write stays", script="r1(X); w2(X) = 60; w1(X) = X + 5; w3(X) = 90")])
add("sight", "schedules/sees", "What can be seen?", cases=one("What can be seen", "w1(X) r2(X) r1(Y) w2(Y)"))
add("same-view", "schedules/sees", "The same view?", "Compare the two columns of the table line by line.", cases=[dict(name="First schedule", schedule="r1(X) r2(Y) w1(X) w2(Y) r2(X)"), dict(name="Second schedule", schedule="w1(X) r2(X) w2(Y) r1(Y) w1(Y)")])
add("ex-initial", "schedules/sees", "Who reads the old value?", cases=one("The old value", "r1(X) w2(X)"))
add("ex-last", "schedules/sees", "Two last writers", cases=one("Two last writers", "w1(X) w2(X) w2(Y) w1(Y)"))
add("circle", "schedules/sees", "A circle that does no harm", "The second schedule has no third writer.", cases=[dict(name="With T3", schedule=BLIND), dict(name="Without T3", schedule="r1(X) w2(X) w1(X)")])
add("ex-no-blind", "schedules/sees", "Everybody reads first", cases=one("Everybody reads first", "r1(X) r2(X) w2(X) w1(X)"))
add("ex-covered", "schedules/sees", "Two items, one cover", cases=one("Two items", "r2(X) w1(X) w1(Y) w2(Y) w3(X) w3(Y)"))
add("ex-late-read", "schedules/sees", "A reader in between", cases=one("A reader in between", "r1(X) w2(X) r3(X) w1(X) w3(X)"))
add("kind", "schedules/which", "Your turn: which kind?", schedule="w2(X) r1(Y) w1(X) w2(Y) w3(X)", what="kind", ask="What kind of schedule is this?")

# ── 7 recoverability ────────────────────────────────────────────────────────
add("ghost", "schedules/run", "A value that never counted", "T2 has committed. T1 has not.", start={"A": 5000, "B": 1000}, about="T1 puts 1000 into A and then fails. T2 copies A into B.", runs=[dict(name="Commit too early", script="r1(A); w1(A) = A + 1000; r2(A); w2(B) = A; c2; a1"), dict(name="Wait for T1", script="r1(A); w1(A) = A + 1000; a1; r2(A); w2(B) = A; c2")])
add("before", "schedules/run", "Undo destroys a write", "An abort puts the old value back. Whose value is that?", start={"A": 5000}, about="T1 and T2 set A to a new value, without reading it.", runs=[dict(name="Write over it", script="w1(A) = 7000; w2(A) = 8000; c2; a1"), dict(name="Wait for T1", script="w1(A) = 7000; a1; w2(A) = 8000; c2")])
add("fall", "schedules/fall", "One falls, others follow", "Choose who fails.", schedule="r1(X) w1(X) r2(X) w2(Y) r3(Y) r3(Z)", fails=["T1", "T2", "T3"])
add("ex-overwritten", "schedules/fall", "Written over in time", schedule="w1(X) w2(X) r3(X)", fails=["T1", "T2"])
add("ex-only-read", "schedules/fall", "It only read", schedule="r1(X) r2(X) w2(X) w1(Y) r3(X)", fails=["T1"])
add("ex-long-chain", "schedules/fall", "A chain with a branch", schedule="w1(A) r2(A) w2(B) r3(B) w3(C) w4(D) r4(C)", fails=["T1", "T3"], wide=True)
add("gates", "schedules/gates", "Three gates", "The same two programs in four schedules.", cases=[
    dict(name="Reader first", schedule="w1(X) r2(X) w2(X) c2 c1"), dict(name="Writer first", schedule="w1(X) r2(X) w2(X) c1 c2"),
    dict(name="A dirty write", schedule="r2(X) w1(X) w2(X) c1 c2"), dict(name="After the commit", schedule="w1(X) c1 r2(X) w2(X) c2")])
add("class", "schedules/which", "Your turn: which class?", schedule="r1(X) w1(X) r2(Y) w2(X) c1 c2", what="class", ask="Which class is the narrowest that fits?")
add("ex-no-reader", "schedules/gates", "Nobody reads from anybody", cases=one("Nobody reads", "r1(X) w2(Y) w1(X) c2 c1"))
add("ex-circle-strict", "schedules/gates", "Strict with a circle", cases=one("Strict with a circle", "r1(X) r2(Y) w2(X) c2 w1(Y) c1"))
add("ex-order-only", "schedules/gates", "In order, and not recoverable", cases=one("In order, too early", "w1(X) r2(X) c2 w1(Y) c1"))
add("late", "schedules/fall", "Too late", "T2 was quicker than T1. Can it still be saved?", schedule="r1(X) w1(X) r2(X) w2(Y) c2", fails=["T1"])
add("ex-in-time", "schedules/fall", "Still in time", schedule="w1(X) r2(X) w2(Y)", fails=["T1"])
add("ex-second-hand", "schedules/fall", "Second hand", schedule="w1(X) r2(X) w2(Y) r3(Y) c3", fails=["T1"])
add("check", "schedules/check", "Your own schedule at the gates", "Type steps like w1(X), r2(X), c1 and a2, with at most 3 transactions.", tries=["w1(X) r2(X) c1 c2", "w1(X) w2(X) c1 c2", "w1(X) r2(X) c2 c1"])

# ── the whole chapter in one scene ──────────────────────────────────────────
add("act-half", "schedules/acid", "A transfer is cut off", start=START, amount=1000, first="A")
add("act-bad", "schedules/run", "Two at the same time", start=START, sum=True, quiet=True, about="T1 moves 1000 from A to B. T2 adds 10% interest to both. The sum should become 6600.", runs=[dict(name="Mixed badly", script=BAD)])
add("act-circle", "schedules/graph", "The graph finds it", cases=one("The graph finds it", plain(BAD)))
add("act-good", "schedules/run", "A better mix", start=START, sum=True, quiet=True, about="The same two programs. T2 stays behind T1 on both accounts.", runs=[dict(name="A better mix", script=GOOD)])
add("act-order", "schedules/graph", "One order fits", cases=one("One order fits", plain(GOOD)))
add("act-fall", "schedules/fall", "T1 fails", schedule=plain(GOOD), fails=["T1"])
add("act-gates", "schedules/gates", "When to commit", cases=one("When to commit", "r1(A) w1(A) r2(A) w2(A) r1(B) w1(B) c1 r2(B) w2(B) c2"))
FIGS.scene("whole", "One transfer, one day of interest", ["act-half", "act-bad", "act-circle", "act-good", "act-order", "act-fall", "act-gates"], "Play it once from the start. Then open single acts and change them in their lessons.")

# The schedule lab: two bookings on one train. S: free seats, B: booked seats.
BOOK = ["r1(S); w1(S) = S - 2; r1(B); w1(B) = B + 2", "r2(S); w2(S) = S - 3; r2(B); w2(B) = B + 3"]
IN_TURN = "r1(S) w1(S) r1(B) w1(B) r2(S) w2(S) r2(B) w2(B)"
OTHER_TURN = "r2(S) w2(S) r2(B) w2(B) r1(S) w1(S) r1(B) w1(B)"
BEHIND = "r1(S) w1(S) r2(S) w2(S) r1(B) w1(B) r2(B) w2(B)"
CROSSED = "r1(S) w1(S) r2(S) w2(S) r2(B) w2(B) r1(B) w1(B)"
TURNS = [dict(name="T1, then T2", schedule=IN_TURN), dict(name="T2, then T1", schedule=OTHER_TURN)]
BOOKING = "A train has 10 free seats. T1 books 2 of them, T2 books 3. S counts the free seats, B the booked ones."
add("move", "schedules/reorder", "Lab: mix two bookings", "Move the steps, and watch the values in the last table.", wide=True, start={"S": 10, "B": 0}, about=BOOKING, programs=BOOK, tries=TURNS, goals=[
    dict(ask="Lose an update: one booking must vanish from a counter.", want="lost update", schedule="r1(S) r2(S) w1(S) w2(S) r1(B) w1(B) r2(B) w2(B)", why="Both read the same number, so the second write knows nothing of the first one. That booking is gone from the counter."),
    dict(ask="Make a dirty read: read a value whose writer is still running.", want="dirty read", schedule=BEHIND, why="The writer still had work to do. If it fails now, the reader has worked with a number that never counted."),
    dict(ask="Mix the two so that both counters end right.", want="mixed, right values", schedule=BEHIND, why="On each counter, one booking has read and written before the other one reads. So the end is that of a serial run."),
])
add("move-graph", "schedules/reorder", "Lab: move a step, move an arrow", "Every move draws the graph again.", wide=True, graph=True, start={"S": 10, "B": 0}, about=BOOKING, programs=BOOK, tries=TURNS, goals=[
    dict(ask="Mix the steps without making a circle.", want="mixed, no circle", schedule=BEHIND, why="The same transaction is first on S and on B. All arrows point one way, so there is a serial order."),
    dict(ask="Now close a circle.", want="circle", schedule="r1(S) r2(S) w1(S) w2(S) r1(B) w1(B) r2(B) w2(B)", why="One conflict says T1 before T2, another one says T2 before T1. No serial order can keep both."),
    dict(ask="Make a circle whose values are right all the same.", want="circle, right values", schedule=CROSSED, why="T1 is first on one counter and T2 on the other. Adding works in any order, so the numbers are right. The graph does not know what is computed, so it refuses this mix to be safe."),
])
add("move-commit", "schedules/reorder", "Lab: when may they commit?", "Now the commits are steps too. The last step names the class.", wide=True, classes=True, start={"S": 10}, about="A train has 10 free seats. T1 books 2 of them, T2 books 3. S counts the free seats.",
    programs=["r1(S); w1(S) = S - 2; c1", "r2(S); w2(S) = S - 3; c2"], tries=[dict(name="T1, then T2", schedule="r1(S) w1(S) c1 r2(S) w2(S) c2"), dict(name="T2, then T1", schedule="r2(S) w2(S) c2 r1(S) w1(S) c1")], goals=[
    dict(ask="Make a schedule that is not recoverable.", want="not recoverable", schedule="r1(S) w1(S) r2(S) w2(S) c2 c1", why="The reader committed before the writer. If the writer fails now, the reader cannot be taken back any more."),
    dict(ask="Repair it with one move: recoverable, but not cascadeless.", want="recoverable, not cascadeless", schedule="r1(S) w1(S) r2(S) w2(S) c1 c2", why="The writer commits first now. The reader still used the value too early, so an abort would have taken it along."),
    dict(ask="Now cascadeless, but not strict.", want="cascadeless, not strict", schedule="r1(S) r2(S) w1(S) w2(S) c1 c2", why="Nobody reads a value that is not committed, but one writes over it. An undo would now destroy the newer value."),
    dict(ask="Mix the two so that the schedule is strict.", want="strict, mixed", schedule="r1(S) r2(S) w1(S) c1 w2(S) c2", why="Undo is easy now. Yet look at the table: one booking is lost. Strict protects the undo. It does not promise right values."),
])

if __name__ == "__main__":
    FIGS.write()
