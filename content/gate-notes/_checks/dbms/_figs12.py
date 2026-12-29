"""The figures of chapter 12. Run `python3 content/gate-notes/_checks/dbms/_figs12.py` after a change."""
from _figs import Figures

FIGS = Figures("12")
add = FIGS.add

# The two transactions of the whole chapter work on the two fares of train 29417: A is the 2A fare, B the 3A fare.
# T1 takes 100 rupees off both, T2 raises both by 10%.
START = {"A": 2150, "B": 1490}
OFF = ["r1(A)", "w1(A) = A - 100", "r1(B)", "w1(B) = B - 100"]
RISE = ["r2(A)", "w2(A) = A * 1.1", "r2(B)", "w2(B) = B * 1.1"]


def mix(order, one=OFF, two=RISE):
    """'1122…' says who does the next step."""
    left = {"1": list(one), "2": list(two)}
    return "; ".join(left[c].pop(0) for c in order)


def plain(script):
    """The same schedule without values."""
    return " ".join(p.split("=")[0].strip() for p in script.split(";"))


def one(name, schedule):
    return [dict(name=name, schedule=schedule)]


GOOD, BAD = mix("11221122"), mix("11222211")

# ── the rows of the train bookings that the first two lessons change ────────
def ticket(pnr, seat, who):
    """A confirmed booking: 0 is CNF, 1 is CAN."""
    return dict(table="booking", row=str(pnr), name=f"Ticket {pnr}", words=["CNF", "CAN"], states=[dict(status="CNF", seat_no=seat), dict(status="CAN", seat_no=None)],
                sql="UPDATE booking SET status = 'CAN', seat_no = NULL WHERE\u00a0…", did=f"cancels ticket {pnr}", why=f"{who} gives seat {seat} back. The row of the booking stays, with status CAN.")


def new_booking(pnr, pid, train, day, who, status="CNF", seat="B1-9"):
    """A booking that is not there yet: 0 is no row, 1 the new row."""
    return dict(table="booking", row=str(pnr), name=f"Booking {pnr}", words=["no", "yes"], states=[None, dict(pnr=pnr, pid=pid, train_no=train, day=day, seat_no=seat if status == "CNF" else None, status=status)],
                sql="INSERT INTO booking VALUES (…)", did=f"adds booking {pnr}", why=f"A new row for {who}.")


def seats(row):
    return dict(table="run", row=row, col="seats_left", name="seats_left", sql="UPDATE run SET seats_left = {v} WHERE\u00a0…")


JAN15, JAN21 = "29101-15Jan", "29417-21Jan"
SEATS = lambda row: dict(table="run", cols=["train_no", "day", "seats_left"], rows=[row])  # noqa: E731
TICKETS = lambda *pnr: dict(table="booking", cols=["pnr", "seat_no", "status"], rows=[str(p) for p in pnr])  # noqa: E731
REFUND = dict(table="payment", row="14", name="Refund", words=["none", "540"], states=[None, dict(pay_id=14, pnr=4101, amount=-540, method="UPI")], sql="INSERT INTO payment VALUES (14, 4101, -540, 'UPI')", did="pays 540 back", why="Money that goes back is a payment below zero.")
PAID = dict(table="payment", cols=["pay_id", "pnr", "amount"], rows=["1", "14"])
FULL = dict(name="Free seats + tickets", expr="S - T + 2", want=2)

# ── 1 acid ──────────────────────────────────────────────────────────────────
CANCEL = "w1(T) = 1; r1(S); w1(S) = S + 1; w1(P) = 1"
add("fee", "schedules/sessions", "The refund that never came", "The old way first: separate statements, with nothing that ties them together.",
    about="Asha cancels ticket 4101 for train 29101 on 15 January. Three rows have to change, and each statement is saved for itself.", who={"T1": "Asha cancels"}, start={"T": 0, "S": 0, "P": 0},
    places={"T": ticket(4101, "C1-12", "Asha"), "S": seats(JAN15), "P": REFUND}, show=[TICKETS(4101), SEATS(JAN15), PAID], runs=[dict(name="Without a transaction", script="w1(T) = 1; r1(S); w1(S) = S + 1")],
    cut=dict(title="The power fails", why="The next statement was INSERT INTO payment. It was only an intention, and it is written down nowhere.", result="540 rupees are missing", need=["What the database needs", "A way to say: these statements belong together. Make all of them, or none. And once you have said yes, never forget it."]))
add("alone", "schedules/sessions", "One cancellation, alone", "Watch the rule under the rows: it is broken for a moment in the middle.", start={"T": 0, "S": 0}, who={"T1": "Asha cancels"}, rule=FULL,
    about="Train 29101 has two seats in our small database. So free seats and confirmed tickets always make 2.", places={"T": ticket(4101, "C1-12", "Asha"), "S": seats(JAN15)}, show=[TICKETS(4101, 4104), SEATS(JAN15)], runs=[dict(name="The cancellation", script="w1(T) = 1; r1(S); w1(S) = S + 1; c1")])
add("acid", "schedules/letters", "Take one letter away", "Choose the letter that is missing. Which part of the system brings it back?", first="A")
add("ex-order", "schedules/sessions", "A card is refused", start={"S": 2, "N": 0}, who={"T1": "Zoya books"}, about="Zoya books seat B1-9 on train 29417. Then her card is refused.",
    places={"S": seats(JAN21), "N": new_booking(4114, 8, 29417, "2027-01-21", "Zoya")}, show=[SEATS(JAN21), dict(table="booking", cols=["pnr", "pid", "status"], rows=["4110", "4114"])], runs=[dict(name="The refused card", script="r1(S); w1(S) = S - 1; w1(N) = 1; a1")])
add("ex-report", "schedules/sessions", "A report in the middle", wide=True, start={"S": 0, "T": 0}, who={"T1": "Asha cancels", "T2": "a report"}, about="T2 counts free seats and tickets while T1 is at work.",
    places={"S": seats(JAN15), "T": {**ticket(4101, "C1-12", "Asha"), "col": "status"}}, show=[SEATS(JAN15), TICKETS(4101, 4104)], quiet=True, runs=[dict(name="The report", script="w1(T) = 1; r2(S); r2(T); r1(S); w1(S) = S + 1; c1; c2", end=["The report counts one seat", "T2 has seen 0 free seats and one ticket. The rows are right now, but the report has gone out with 1 seat instead of 2."])])
TWICE = "r1(S); r2(S); w1(T) = 1; w1(S) = S + 1; c1; w2(U) = 1; w2(S) = S + 1; c2"
TWO = dict(start={"S": 0, "T": 0, "U": 0}, who={"T1": "Asha", "T2": "Ravi"}, places={"S": seats(JAN15), "T": ticket(4101, "C1-12", "Asha"), "U": ticket(4104, "C1-13", "Ravi")}, show=[SEATS(JAN15), TICKETS(4101, 4104)], rule=dict(name="Free seats + tickets", expr="S - T - U + 2", want=2))
add("joint", "schedules/sessions", "Two cancel at the same moment", "Watch which number each program works with.", wide=True, about="Asha and Ravi both cancel for the same train. Each program reads the free seats first.", **TWO,
    runs=[dict(name="At the same moment", script=TWICE), dict(name="One after the other", script="r1(S); w1(T) = 1; w1(S) = S + 1; c1; r2(S); w2(U) = 1; w2(S) = S + 1; c2")])
add("ex-seat", "schedules/sessions", "The last seat", wide=True, start={"S": 1}, who={"T1": "Zoya", "T2": "Imran"}, about="Train 29101 has one free seat on 16 January. Each program first looks whether a seat is free.", places={"S": seats("29101-16Jan")}, show=[SEATS("29101-16Jan")], quiet=True,
    runs=[dict(name="Two bookings", script="r1(S); r2(S); w1(S) = S - 1; c1; w2(S) = S - 1; c2", end=["Two were told yes", "The number 0 looks right. But one after the other, the second program reads 0 and says no."])])
add("ex-lonely", "schedules/sessions", "A wrong program, alone", start={"T": 0, "S": 0}, who={"T1": "Asha cancels"}, rule=FULL, about="The program should give one seat back. Its programmer has typed 2.", places={"T": ticket(4101, "C1-12", "Asha"), "S": seats(JAN15)}, show=[TICKETS(4101, 4104), SEATS(JAN15)],
    runs=[dict(name="The mistyped program", script="w1(T) = 1; r1(S); w1(S) = S + 2; c1", end=["The rule is broken for good", "Nobody disturbed it and nothing crashed. The mistake stands in the program."])])
add("states", "schedules/states", "The life of a transaction", "Choose what happens to it. From which state is there no way back?", first="good")
add("ex-late", "schedules/states", "A crash after the last step", first="late")
add("ex-refused", "schedules/states", "No seat is left", first="stop")

# ── 2 anomalies ─────────────────────────────────────────────────────────────
add("overlap", "schedules/overlap", "Why mix them at all?", "Add transactions, and compare the two times again.", n=3, cpu=2, disk=6)
LOST = "r1(S); r2(S); w1(S) = S - 1; c1; w2(S) = S - 1; c2"
DIRTY = "r1(S); w1(S) = S - 2; r2(S); a1; c2"
AGAIN = "r1(S); r2(S); w2(S) = S - 1; c2; r1(S); c1"
add("which", "schedules/sessions", "Three troubles on one row", "Choose one, and stop at the red step.", wide=True, start={"S": 2}, who={"T1": "Zoya", "T2": "Imran"}, about="Train 29417 has 2 free seats on 21 January. Two people sit in front of the same row.",
    places={"S": seats(JAN21)}, show=[SEATS(JAN21)], runs=[dict(name="Lost update", script=LOST), dict(name="Dirty read", script=DIRTY), dict(name="Unrepeatable read", script=AGAIN)])
add("right", "schedules/run", "Which results are right?", "Even the two runs that go one after the other do not agree. Both are right.", start=START, quiet=True, about="T1 takes 100 rupees off both fares of train 29417. T2 raises both by 10%. A is the 2A fare, B the 3A fare.",
    runs=[dict(name="T1, then T2", script=mix("11112222")), dict(name="T2, then T1", script=mix("22221111")), dict(name="Mixed", script=GOOD), dict(name="Mixed badly", script=BAD)])
add("phantom", "schedules/phantom", "The fourth trouble: a phantom", "All rows that were counted stay as they are. Still the count changes.", train=29205, day="16 Jan", pnr=4114, pid=8)
add("spot", "schedules/spot", "Your turn: what went wrong?", start={"A": 2150}, script="r2(A); r1(A); w1(A) = A - 100; c1; w2(A) = A * 1.1; c2", ask="A is a fare. T1 takes 100 off, T2 adds 10%. What is this?")
add("ex-skew", "schedules/sessions", "A count that never existed", wide=True, start={"S": 0, "T": 0}, who={"T1": "Asha cancels", "T2": "a report"}, about="T2 counts the free seats, and then looks at the tickets. A whole cancellation runs between its two reads.",
    places={"S": seats(JAN15), "T": {**ticket(4101, "C1-12", "Asha"), "col": "status"}}, show=[SEATS(JAN15), TICKETS(4101, 4104)], runs=[dict(name="The report", script="r2(S); w1(T) = 1; r1(S); w1(S) = S + 1; c1; r2(T); c2", end=["The report counts one seat", "T2 has seen 0 free seats, and only ticket 4104 is left: 1 seat of 2. One after the other, it sees 0 and two tickets, or 1 and one ticket."])])
add("ex-one", "schedules/sessions", "One statement instead of two", wide=True, start={"S": 2}, who={"T1": "Zoya", "T2": "Imran"}, about="The same two bookings. Now the database itself takes one seat away from the number that stands in the row.", places={"S": seats(JAN21)}, show=[SEATS(JAN21)],
    runs=[dict(name="Subtract in the database", script="r1(S); w1(S) = S - 1; c1; r2(S); w2(S) = S - 1; c2", one=True)])
add("raise", "schedules/raise", "Which fares go up twice?", "Watch the rows that stand near the limit.", limit=1200, low=1.2, high=1.1)
add("ex-double", "schedules/run", "Add, then double", start={"X": 100}, about="T1 adds 50 to X. T2 doubles X.", runs=[dict(name="T1, then T2", script="r1(X); w1(X) = X + 50; r2(X); w2(X) = X * 2"), dict(name="T2, then T1", script="r2(X); w2(X) = X * 2; r1(X); w1(X) = X + 50")])
add("ex-adds", "schedules/run", "Two that only add", start={"X": 100}, about="T1 adds 50 to X. T2 adds 20.", runs=[dict(name="T1, then T2", script="r1(X); w1(X) = X + 50; r2(X); w2(X) = X + 20"), dict(name="T2, then T1", script="r2(X); w2(X) = X + 20; r1(X); w1(X) = X + 50")])

# ── 3 conflicts ─────────────────────────────────────────────────────────────
add("notation", "schedules/notation", "One schedule, written twice", schedule="r1(A) w1(A) r2(A) c1 w2(A) c2", wide=True)
LUCK = "r1(S); r2(S); w1(S) = S * 2; w2(S) = S + 2"
add("luck", "schedules/run", "Right by luck", "The same schedule twice. Only the first value of S is different.", start={"S": 0}, about="S is seats_left. T1 doubles it, T2 adds 2. Each reads before the other one writes.", runs=[dict(name="Full train 29101", script=LUCK), dict(name="Train 29417, 2 free", script=LUCK, start={"S": 2})])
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
add("blind-run", "schedules/run", "The last one covers all", "T2 and T3 write without reading first.", start={"X": 1490}, about="X is the 3A fare of train 29417. T1 adds 40 to it. T2 and T3 set it to a new value without looking at the old one.", runs=[dict(name="The last write stays", script="r1(X); w2(X) = 1500; w1(X) = X + 40; w3(X) = 1600")])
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
add("ghost", "schedules/sessions", "A seat that never was free", "T2 has committed. T1 has not.", wide=True, start={"S": 0, "N": 0}, who={"T1": "Asha cancels", "T2": "Zoya books"}, about="Train 29101 is full: 2 seats, 2 tickets. T1 gives a seat back and then fails. T2 sells that seat.",
    places={"S": seats(JAN15), "N": {**new_booking(4114, 8, 29101, "2027-01-15", "Zoya", seat="C1-12"), "words": ["none", "sold"]}}, show=[SEATS(JAN15), TICKETS(4101, 4104, 4114)], rule=dict(name="Free seats + tickets", expr="S + N + 2", want=2),
    runs=[dict(name="Commit too early", script="r1(S); w1(S) = S + 1; r2(S); w2(S) = S - 1; w2(N) = 1; c2; a1", end=["Three tickets for two seats", "T2 has committed, so its ticket must stay. T1 has failed, so Asha keeps hers. Nobody can repair this any more."]),
          dict(name="Wait for T1", script="r1(S); w1(S) = S + 1; a1; r2(S); c2", end=["Zoya hears “full”", "T2 has read only after T1 had ended. It sees 0 and sells nothing."])])
add("before", "schedules/run", "Undo destroys a write", "An abort puts the old value back. Whose value is that?", start={"A": 2150}, about="A is the 2A fare of train 29417. T1 and T2 set it to a new value, without reading it.", runs=[dict(name="Write over it", script="w1(A) = 2000; w2(A) = 2300; c2; a1"), dict(name="Wait for T1", script="w1(A) = 2000; a1; w2(A) = 2300; c2")])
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
add("act-half", "schedules/letters", "A cancellation is cut off", first="A")
add("act-bad", "schedules/run", "Two at the same time", start=START, quiet=True, about="T1 takes 100 off both fares, T2 raises both by 10%.", runs=[dict(name="Mixed badly", script=BAD)])
add("act-circle", "schedules/graph", "The graph finds it", cases=one("The graph finds it", plain(BAD)))
add("act-good", "schedules/run", "A better mix", start=START, quiet=True, about="The same two programs. T2 stays behind T1 on both fares.", runs=[dict(name="A better mix", script=GOOD)])
add("act-order", "schedules/graph", "One order fits", cases=one("One order fits", plain(GOOD)))
add("act-fall", "schedules/fall", "T1 fails", schedule=plain(GOOD), fails=["T1"])
add("act-gates", "schedules/gates", "When to commit", cases=one("When to commit", "r1(A) w1(A) r2(A) w2(A) r1(B) w1(B) c1 r2(B) w2(B) c2"))
FIGS.scene("whole", "One cancelled ticket, two changes of fare", ["act-half", "act-bad", "act-circle", "act-good", "act-order", "act-fall", "act-gates"], "Play it once from the start. Then open single acts and change them in their lessons.")

# The schedule lab: the two fares of train 29417 once more. T1 takes 100 off both, T2 adds a meal for 40.
PRICES = ["r1(A); w1(A) = A - 100; r1(B); w1(B) = B - 100", "r2(A); w2(A) = A + 40; r2(B); w2(B) = B + 40"]
IN_TURN = "r1(A) w1(A) r1(B) w1(B) r2(A) w2(A) r2(B) w2(B)"
OTHER_TURN = "r2(A) w2(A) r2(B) w2(B) r1(A) w1(A) r1(B) w1(B)"
BEHIND = "r1(A) w1(A) r2(A) w2(A) r1(B) w1(B) r2(B) w2(B)"
CROSSED = "r1(A) w1(A) r2(A) w2(A) r2(B) w2(B) r1(B) w1(B)"
LOSE = "r1(A) r2(A) w1(A) w2(A) r1(B) w1(B) r2(B) w2(B)"
TURNS = [dict(name="T1, then T2", schedule=IN_TURN), dict(name="T2, then T1", schedule=OTHER_TURN)]
MEAL = "A is the 2A fare of train 29417, B the 3A fare. T1 takes 100 rupees off both, T2 adds 40 rupees for a meal to both."
add("move", "schedules/reorder", "Lab: mix two changes of fare", "Move the steps, and watch the values in the last table.", wide=True, start=START, about=MEAL, programs=PRICES, tries=TURNS, goals=[
    dict(ask="Lose an update: one change must vanish from a fare.", want="lost update", schedule=LOSE, why="Both read the same fare, so the second write knows nothing of the first one. That change is gone."),
    dict(ask="Make a dirty read: read a fare whose writer is still running.", want="dirty read", schedule=BEHIND, why="The writer still had work to do. If it fails now, the reader has worked with a fare that never counted."),
    dict(ask="Mix the two so that both fares end right.", want="mixed, right values", schedule=BEHIND, why="On each fare, one transaction has read and written before the other one reads. So the end is that of a serial run."),
])
add("move-graph", "schedules/reorder", "Lab: move a step, move an arrow", "Every move draws the graph again.", wide=True, graph=True, start=START, about=MEAL, programs=PRICES, tries=TURNS, goals=[
    dict(ask="Mix the steps without making a circle.", want="mixed, no circle", schedule=BEHIND, why="The same transaction is first on A and on B. All arrows point one way, so there is a serial order."),
    dict(ask="Now close a circle.", want="circle", schedule=LOSE, why="One conflict says T1 before T2, another one says T2 before T1. No serial order can keep both."),
    dict(ask="Make a circle whose values are right all the same.", want="circle, right values", schedule=CROSSED, why="T1 is first on one fare and T2 on the other. Adding works in any order, so the numbers are right. The graph does not know what is computed, so it refuses this mix to be safe."),
])
add("move-commit", "schedules/reorder", "Lab: when may they commit?", "Now the commits are steps too. The last step names the class.", wide=True, classes=True, start={"S": 2}, about="Train 29417 has 2 free seats on 21 January. S is seats_left. T1 books one seat, and so does T2.",
    programs=["r1(S); w1(S) = S - 1; c1", "r2(S); w2(S) = S - 1; c2"], tries=[dict(name="T1, then T2", schedule="r1(S) w1(S) c1 r2(S) w2(S) c2"), dict(name="T2, then T1", schedule="r2(S) w2(S) c2 r1(S) w1(S) c1")], goals=[
    dict(ask="Make a schedule that is not recoverable.", want="not recoverable", schedule="r1(S) w1(S) r2(S) w2(S) c2 c1", why="The reader committed before the writer. If the writer fails now, the reader cannot be taken back any more."),
    dict(ask="Repair it with one move: recoverable, but not cascadeless.", want="recoverable, not cascadeless", schedule="r1(S) w1(S) r2(S) w2(S) c1 c2", why="The writer commits first now. The reader still used the value too early, so an abort would have taken it along."),
    dict(ask="Now cascadeless, but not strict.", want="cascadeless, not strict", schedule="r1(S) r2(S) w1(S) w2(S) c1 c2", why="Nobody reads a value that is not committed, but one writes over it. An undo would now destroy the newer value."),
    dict(ask="Mix the two so that the schedule is strict.", want="strict, mixed", schedule="r1(S) r2(S) w1(S) c1 w2(S) c2", why="Undo is easy now. Yet look at the table: one booking is lost. Strict protects the undo. It does not promise right values."),
])

# Said well enough by the words of the example, or by the figure before it: the checks still use their schedules, but no figure is drawn.
for name in ("undo", "ex-reads", "ex-one-item", "ex-chain", "ex-far", "ex-late-item", "ex-no-reader"):
    del FIGS.files[name]

if __name__ == "__main__":
    FIGS.write()
