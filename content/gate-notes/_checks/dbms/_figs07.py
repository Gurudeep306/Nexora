"""The figures of chapter 7. Run `python3 content/gate-notes/_checks/dbms/_figs07.py` after a change."""
from _figs import Figures
from _lib_sheet import people, sheet
from college import rows
from railway import rows as stations

FIGS = Figures("07")
add = FIGS.add

# ── closure ─────────────────────────────────────────────────────────────────
FORM = dict(schema="pnr, train_no, seat_no, tname, class, amount", fds="pnr -> train_no, seat_no; train_no -> tname; train_no, seat_no -> class; train_no, class -> amount")
add("form", "dependencies/closure", "A ticket that fills itself", "Start with the ticket number, then with a seat of a train, then with the train alone.", wide=True, from_=["pnr", "train_no, seat_no", "train_no"], **FORM)
SEAT = sheet("train_no", "seat_no", "class", "amount", "pnr", only=lambda r: (r["train_no"], r["seat_no"]) == (29101, "C1-12"))
add("agree", "dependencies/agree", "The same seat on two tickets", "A question mark is a value that nothing has fixed yet.", wide=True, cols=SEAT["cols"], fds="train_no, seat_no -> class; train_no, class -> amount", from_="train_no, seat_no", one=SEAT["rows"][0], other=SEAT["rows"][1])
add("follow", "dependencies/closure", "Does it give E?", "Then try AB. Which arrow is missing there?", schema="ABCDE", fds="D -> E; BC -> D; A -> B", from_=["AC", "AB"], want="E")
add("inside", "dependencies/inside", "Your turn: fill the bag", schema="PQRST", fds="P -> Q; QR -> S; S -> T", from_="PR", ask="What is the closure of PR?", options=["PQR", "PQRS", "PQRST", "PRST"])
add("ex-nothing-fires", "dependencies/closure", "Nothing fires", schema="ABCD", fds="A -> B; BC -> D", from_="B")
add("ex-unlucky-order", "dependencies/closure", "An unlucky order", schema="ABCDE", fds="D -> E; C -> D; B -> C; A -> B", from_="A")
add("ex-one-by-one", "dependencies/closure", "One closure for each option", schema="PQRST", fds="PQ -> R; S -> T; R -> S", from_=["PQ", "PR", "QS"])
add("key", "dependencies/key", "Is it a key?", "Test ABC next: it reaches everything too.", schema="ABCDE", fds="AB -> C; C -> D; B -> E", from_=["AB", "ABC", "AC"])
add("ex-whole", "dependencies/key", "One dependency only", schema="ABC", fds="A -> B", from_=["ABC", "AC"])
add("ex-spare", "dependencies/key", "One attribute too many", schema="ABCD", fds="A -> B; B -> C; C -> D", from_="AC")
add("ex-two-keys", "dependencies/key", "Four sets, one table", schema="ABCD", fds="AB -> CD; C -> A", from_=["AB", "BC", "AC", "ABC"])
add("lab", "dependencies/lab", "Your own table", "Type dependencies like AB -> C, one on each line, and a set to start with.", tries=[
    dict(name="A chain", schema="", fds="A -> B; B -> C; C -> D", from_="A"),
    dict(name="A circle", schema="", fds="AB -> C; C -> D; D -> A", from_="BC"),
    dict(name="Two parts", schema="", fds="A -> B; CD -> E; E -> C", from_="AD"),
])
for t in FIGS["lab"]["tries"]:
    t["from"] = t.pop("from_")
    del t["schema"]

TITLE = {r["course_id"]: (r["title"], next((t["name"] for t in rows("teacher") if t["teacher_id"] == r["teacher_id"]), None)) for r in rows("course")}
WIDE = dict(name="college", cols=["roll", "course_id", "title", "teacher", "marks"], key=["roll", "course_id"],
            rows=[[r["roll"], r["course_id"], *TITLE[r["course_id"]], r["marks"]] for r in rows("enrolled") if (r["roll"], r["course_id"]) in ((1, "C1"), (1, "C2"), (2, "C1"), (4, "C5"), (5, "C1"), (5, "C2"))])
# ── why-redundancy-hurts ────────────────────────────────────────────────────
add("wide", "dependencies/repeats", "One sheet for every ticket", "Choose a fact and count how often it is written.", wide=True, table=sheet("pnr", "train_no", "tname", "pid", "pname"), fds=["train_no -> tname", "pid -> pname"])
TICKETS = sheet("pnr", "train_no", "pid", "pname", "phone")
row = [r[0] for r in TICKETS["rows"]].index
[[ZOYA, ZNAME, ZPHONE]] = people("pid", "pname", "phone", pids=[8])
add("anomalies", "dependencies/change", "Your turn at the ticket desk", "Do each of the five and read the last step.", wide=True, table=TICKETS, fd="pid -> pname, phone", acts=[
    dict(name="New phone, all rows", why="Asha, passenger 1, has a new phone number", change=dict(value=1, col="phone", to="90000 22001")),
    dict(name="New phone, 1 row", why="Asha, passenger 1, has a new phone number", change=dict(value=1, col="phone", to="90000 22001", rows=1)),
    dict(name="Register Zoya", why="Zoya registers and has no ticket yet", add=dict(pid=ZOYA, pname=ZNAME, phone=ZPHONE)),
    dict(name="Cancel 4101", why="Asha cancels ticket 4101", remove=row(4101)),
    dict(name="Cancel 4112", why="John cancels ticket 4112", remove=row(4112)),
], goals=[
    dict(ask="Make the sheet give two answers to one question.", why="One copy was changed and two were not: an update anomaly.", act=1),
    dict(ask="Find a true fact that the sheet refuses.", why="A passenger without a ticket has no row to stand in: an insertion anomaly.", act=2),
    dict(ask="Cancel a ticket so that a person disappears.", why="It was the only row about John: a deletion anomaly.", act=4),
])
add("split", "dependencies/split", "The sheet falls into two", "Compare the number of cells before and after.", wide=True, table=TICKETS,
    parts=[dict(name="booking", cols=["pnr", "train_no", "pid"], key=["pnr"]), dict(name="passenger", cols=["pid", "pname", "phone"], key=["pid"])],
    end="Asha has a new phone: one row changes. Zoya registers: one new row. John cancels: he stays a passenger.")
add("which", "dependencies/which", "Name the anomaly", ask="One hostel table: stay(student, room, warden). A room has one warden, and the key is student. What goes wrong?", lines=["1. note the warden of an empty room", "2. the last student leaves a room", "3. a warden changes in 1 row of 4"],
    events=[dict(text="Event 1", is_="insertion"), dict(text="Event 2", is_="deletion"), dict(text="Event 3", is_="update")])
for e in FIGS["which"]["events"]:
    e["is"] = e.pop("is_")
BRANCH = dict(name="account", cols=["acc", "branch", "city"], key=["acc"], rows=[[101, "B1", "Pune"], [102, "B1", "Pune"], [103, "B2", "Surat"], [104, "B1", "Pune"]])
add("ex-branch", "dependencies/anomaly", "A branch moves", table=BRANCH, fd="branch -> city", update=dict(value="B1", col="city", to="Delhi", why="Branch B1 moves to Delhi"))
LOAN = dict(name="loan", cols=["copy", "day", "book"], key=["copy", "day"], rows=[["K1", 3, "Algebra"], ["K1", 9, "Algebra"], ["K2", 4, "Optics"]])
add("ex-loan", "dependencies/anomaly", "A copy that nobody borrowed", table=LOAN, fd="copy -> book", insert=dict(cells=dict(copy="K3", book="Botany"), why="The library buys a copy"), remove=dict(row=2, why="Old loans are cleaned up"))
FLIGHT = dict(name="booking", cols=["seat", "flight", "from", "to"], key=["seat", "flight"], rows=[["1A", "F7", "Goa", "Leh"], ["1B", "F7", "Goa", "Leh"], ["2A", "F7", "Goa", "Leh"], ["1A", "F9", "Agra", "Goa"], ["2C", "F9", "Agra", "Goa"]])
add("ex-copies", "dependencies/repeats", "Count the copies", table=FLIGHT, fds=["flight -> from, to"])

# ── dependencies ────────────────────────────────────────────────────────────
add("overlay", "dependencies/overlay", "Two rows, one promise", "Watch which column is forced and which ones are free.", cols=["pid", "pname", "train_no"], fd="pid -> pname", one=[2, "Ravi Kumar", 29101], same=[2, "Ravi Kumar", 29311], **{"not": [2, "Zoya Sheikh", 29311]}, other=[6, "Ravi Kumar", 29101])
CITY = ["pid", "name", "city"]
add("tomorrow", "dependencies/instance", "Four rows cannot promise", "Do the first rows prove that a name has one city?", table=dict(name="passenger", cols=CITY, key=["pid"], rows=people(*CITY, pids=[1, 2, 3, 5])), fds=["name -> city"], next=people(*CITY, pids=[6])[0])
ABC = dict(cols=["A", "B", "C"], rows=[[1, 5, 7], [1, 5, 8], [2, 5, 9], [3, 6, 7]])
add("instance", "dependencies/instance", "Lay the rows over each other", "Change the dependency. Which pair breaks it?", table=ABC, fds=["A -> B", "B -> A", "C -> B", "A -> C"])
add("ex-no-twins", "dependencies/instance", "A column without repeats", table=dict(cols=["P", "Q", "R"], rows=[[4, 1, 2], [7, 1, 2], [9, 3, 2]]), fds=["P -> QR", "R -> P"])
add("ex-two-columns", "dependencies/instance", "Two columns on the left", table=dict(cols=["A", "B", "C"], rows=[[1, 1, 4], [1, 2, 5], [2, 1, 5], [1, 1, 4]]), fds=["AB -> C", "A -> C", "B -> C"])
add("trivial", "dependencies/trivial", "Strike what is on both sides", "Try each one. When is nothing left?", schema="ABCD", fds=["AB -> BC", "ABC -> AC", "AB -> CD"])
add("howmany", "dependencies/howmany", "Count all dependencies", "Change the number of attributes. The second count checks the first.", n=4)
add("ex-two-letters", "dependencies/trivial", "Two attributes", schema="AB", fds=["AB -> A", "A -> AB"])
add("ex-trivial-count", "dependencies/howmany", "Count the trivial ones", n=3, kinds=["trivial"])

# ── armstrong ───────────────────────────────────────────────────────────────
START = {t["train_no"]: [t["train_no"], t["from_code"], next(x["name"] for x in stations("station") if x["code"] == t["from_code"])] for t in stations("train")}
add("axioms", "dependencies/axioms", "Three rules on two rows", "A question mark is a value that nothing has fixed yet.", rules=dict(
    reflexivity=dict(cols=["train_no", "seat_no"], row=sheet("train_no", "seat_no")["rows"][0]),
    augmentation=dict(cols=["train_no", "tname", "day"], row=sheet("train_no", "tname", "day")["rows"][0]),
    transitivity=dict(cols=["train_no", "from_code", "station"], row=START[29205])))
add("union", "dependencies/proof", "Two arrows become one", "The third column gives the reason of each line.", wide=True, rules=[dict(name="Union", given="X -> Y; X -> Z", goal="X -> YZ"), dict(name="Decomposition", given="X -> YZ", goal="X -> Y"), dict(name="Pseudotransitivity", given="X -> Y; WY -> Z", goal="WX -> Z")])
add("rule", "dependencies/rule", "Attack a rule with two rows", "0 is the same value in both rows, 1 is another one.", wide=True, rules=[
    dict(name="shrink the left", given="AB -> C", goal="A -> C"), dict(name="grow the left", given="A -> C", goal="AB -> C"),
    dict(name="turn it round", given="A -> B", goal="B -> A"), dict(name="put side by side", given="A -> C; B -> D", goal="AB -> CD")])
add("ex-chain", "dependencies/rule", "Given in pieces", rules=[dict(name="chain", given="A -> B; AB -> C", goal="A -> C")])
add("ex-same-target", "dependencies/rule", "Two arrows to one place", rules=[dict(name="target", given="A -> C; B -> C", goal="A -> B")])
add("proof", "dependencies/proof", "Take one axiom away", "Leave out each axiom in turn. Can the goal still be reached?", wide=True, without=True, rules=[dict(name="Union", given="A -> B; A -> C", goal="A -> BC")])
add("ex-split-right", "dependencies/proof", "Split a right side", without=True, rules=[dict(name="Decomposition", given="A -> BC", goal="A -> B")])
add("ex-pseudo", "dependencies/proof", "Swap inside a left side", without=True, rules=[dict(name="Pseudo", given="A -> B; BC -> D", goal="AC -> D")])
add("reasons", "dependencies/reasons", "Your turn: give the reasons", given="A -> B; BC -> D", goal="AC -> BD")

# ── candidate-keys ──────────────────────────────────────────────────────────
PLAN = dict(schema="pnr, train_no, day, seat_no, class", fds="pnr -> train_no, day, seat_no; train_no, day, seat_no -> pnr; train_no, seat_no -> class")
add("plan", "dependencies/key", "Two keys for one ticket", "Test all four. Two are keys, one has a spare part, one is too small.", wide=True, from_=["train_no, day, seat_no", "pnr", "pnr, day", "train_no, seat_no"], **PLAN)
add("exchange", "dependencies/all", "One key leads to the next", "The arrow in the drawing says which key a new one was made from.", tables=[dict(name="ticket", schema="TDSPC", fds="TDS -> P; P -> TDS; TS -> C")])
add("sort", "dependencies/sort", "Four places for an attribute", "Then try the second table: there the certain ones are not enough.", tables=[dict(name="Enough", schema="ABCDE", fds="AB -> C; C -> D"), dict(name="Not enough", schema="ABCDE", fds="AB -> C; C -> D; D -> B")])
add("ex-core", "dependencies/sort", "On no side", tables=[dict(name="t", schema="ABCD", fds="A -> B; B -> C")])
add("ex-core-short", "dependencies/sort", "One more is needed", tables=[dict(name="t", schema="PQRS", fds="P -> Q; Q -> R; R -> P")])
add("all", "dependencies/all", "From one key to all", "Follow the lit arrow: its left side comes into the key.", tables=[dict(name="Four keys", schema="ABCDE", fds="A -> BC; CD -> E; B -> D; E -> A"), dict(name="Two keys", schema="ABCD", fds="AB -> CD; D -> A")])
add("ex-twins", "dependencies/all", "Two names for one thing", tables=[dict(name="t", schema="ABC", fds="A -> B; B -> A")])
add("ex-ring", "dependencies/all", "A ring of four", tables=[dict(name="t", schema="ABCD", fds="A -> B; B -> C; C -> D; D -> A")])
add("ex-spare-exchange", "dependencies/all", "The new set is too large", tables=[dict(name="t", schema="ABCD", fds="AB -> CD; C -> B; CD -> A")])
add("prime", "dependencies/prime", "Lay the keys over each other", "One key is not enough to say what is prime.", tables=[dict(name="Two keys", schema="ABCD", fds="AB -> CD; D -> A"), dict(name="One key", schema="ABCD", fds="A -> B; A -> C; C -> D")])
add("ex-one-key", "dependencies/prime", "One key", tables=[dict(name="t", schema="ABCD", fds="AB -> C; C -> D")])
add("ex-all-prime", "dependencies/prime", "Every letter is prime", tables=[dict(name="t", schema="ABC", fds="AB -> C; C -> A")])
add("keys-lab", "dependencies/allLab", "All keys of your own table", "Type the dependencies of any question. Attributes that no dependency names go in the second field.", tries=[dict(name="Four keys", fds="A -> BC; CD -> E; B -> D; E -> A"), dict(name="A ring", fds="A -> B; B -> C; C -> A"), dict(name="Two letters", fds="AB -> C; C -> A")], alone=["", "H"])

# ── counting-superkeys ──────────────────────────────────────────────────────
add("small", "dependencies/switches", "All sets of three attributes", "The grid holds every set. Watch which ones contain P.", tables=[dict(name="passenger", schema="PNC", keys=["P"])])
add("twice", "dependencies/overlap", "One set, counted twice", "Which set holds both keys?", tables=[dict(name="t", schema="ABC", keys=["A", "B"])])
add("switches", "dependencies/switches", "Every other attribute is a switch", "A longer key leaves fewer switches.", tables=[dict(name="Key A", schema="ABCD", keys=["A"]), dict(name="Key AB", schema="ABCD", keys=["AB"]), dict(name="Key ABC", schema="ABCD", keys=["ABC"])])
add("ex-whole-key", "dependencies/switches", "The key is the whole table", tables=[dict(name="t", schema="ABC", keys=["ABC"])])
add("ex-find-first", "dependencies/switches", "First the key, then the count", tables=[dict(name="t", schema="PQRST", keys=["PT"])])
add("overlap", "dependencies/overlap", "Two keys share some supersets", "Red sets hold both keys. They must be counted once.", tables=[dict(name="AB and C", schema="ABCD", keys=["AB", "C"]), dict(name="AB and BC", schema="ABCD", keys=["AB", "BC"])])
add("ex-two-single", "dependencies/overlap", "Two short keys", tables=[dict(name="t", schema="ABCDE", keys=["A", "E"])])
add("ex-three-keys", "dependencies/overlap", "Three keys", tables=[dict(name="t", schema="ABCD", keys=["AB", "BC", "CD"])])

# ── minimal-cover ───────────────────────────────────────────────────────────
add("two-lists", "dependencies/equal", "Two lists for one table", "Each line is tested with the arrows of the other list.", wide=True, pairs=[dict(name="ticket", f="pnr -> train_no, class; train_no, class -> amount; pnr -> amount", g="pnr -> train_no; pnr -> class; train_no, class -> amount")])
add("shorter", "dependencies/cover", "Strike what the others say", "Read the test beside the lit line.", lists=[dict(name="t", fds="A -> BC; B -> C; AB -> D")])
add("cover", "dependencies/cover", "Three passes to a minimal cover", "The passes go in this order: right sides, left sides, whole lines.", lists=[dict(name="First list", fds="A -> BC; CD -> E; AC -> E; B -> C"), dict(name="Left sides shrink", fds="ABC -> D; A -> B; B -> C; D -> C")])
add("ex-shortcut", "dependencies/cover", "A chain and its shortcut", lists=[dict(name="t", fds="A -> B; B -> C; A -> C")])
add("ex-spare-left", "dependencies/cover", "A spare letter on the left", lists=[dict(name="t", fds="P -> Q; PQ -> R; Q -> S")])
add("ex-two-covers", "dependencies/cover", "The order decides", lists=[dict(name="Written so", fds="A -> BC; B -> AC; C -> AB"), dict(name="Other order", fds="C -> AB; B -> AC; A -> BC")])
add("equal", "dependencies/equal", "Each list proves the other", "Then look at the second pair: one line fails.", wide=True, pairs=[dict(name="Equal", f="A -> C; AC -> D; E -> AD", g="A -> CD; E -> A"), dict(name="Not equal", f="A -> B; B -> C", g="A -> B; A -> C")])
add("ex-round", "dependencies/equal", "The same ring, other arrows", pairs=[dict(name="t", f="A -> B; B -> C; C -> A", g="A -> C; C -> B; B -> A")])
add("ex-one-way", "dependencies/equal", "Only one direction", pairs=[dict(name="t", f="AB -> C; A -> B", g="AB -> C; B -> A")])
add("cover-lab", "dependencies/coverLab", "Reduce your own list", "One dependency on each line.", tries=[dict(name="A shortcut", fds="A -> B; B -> C; A -> C"), dict(name="Too long", fds="AB -> C; A -> B; C -> AD"), dict(name="Already minimal", fds="AB -> C; C -> A")])

if __name__ == "__main__":
    FIGS.write()
