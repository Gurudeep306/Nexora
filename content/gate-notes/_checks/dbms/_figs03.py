"""The figures of chapter 3. Run `python3 content/gate-notes/_checks/dbms/_figs03.py` after a change."""
from _figs import Figures
from railway import rows as rows_of

FIGS = Figures("03")
add = FIGS.add


def sheet(name, cols, rows, **marks):
    """One small table of a step; marks name rows ("Asha") or cells ("Asha.city"), separated by blanks."""
    return {"name": name, "cols": cols.split(), "rows": rows, **{k: v if k == "id" or isinstance(v, list) else v.split() for k, v in marks.items()}}


def step(title, why, *tables, result=None):
    return {"title": title, "why": why, **({"result": result} if result else {}), "tables": list(tables)}


def tab(name, cols, key, rows):
    return {"name": name, "cols": cols.split(), "key": key, "rows": [list(r) for r in rows]}


MONTHS = "Jan Feb Mar".split()


def shown(v):
    """2027-01-15 is written 15 Jan, as in every figure."""
    return f"{int(v[8:])} {MONTHS[int(v[5:7]) - 1]}" if isinstance(v, str) and len(v) == 10 and v[4] == v[7] == "-" else v


def cut(name, cols, keep):
    """Rows of the train bookings with these keys (the first column), and only these columns."""
    return [[shown(r[c]) for c in cols.split()] for k in keep for r in rows_of(name) if next(iter(r.values())) == k]


def ref(from_, col, to, delete=None, update=None):
    return {"from": from_, "col": col, "to": to, **({"onDelete": delete} if delete else {}), **({"onUpdate": update} if update else {})}


def drop(name, table, key):
    return {"name": name, "kind": "delete", "table": table, "key": key}


def put(name, table, row):
    return {"name": name, "kind": "insert", "table": table, "row": row}


def edit(name, table, key, col, value):
    return {"name": name, "kind": "update", "table": table, "key": key, "col": col, "value": value}


# ── relations ───────────────────────────────────────────────────────────────
PAS = cut("passenger", "pid name phone city", [1, 2, 3, 5])
C4 = "pid name phone city"
add("words", "intro/rows", "The table and its proper words", "Each step points at one part. Say its name before you read it.", steps=[
    step("The heading", "The name of the table with the names of its columns is the relation schema: passenger(pid, name, phone, city). It changes almost never.", sheet("passenger", C4, []), result="schema"),
    step("The rows of today", "All rows at one moment are the instance, or state. It changes with every insert and delete.", sheet("passenger", C4, PAS, now="1 2 3 5"), result="instance"),
    step("One row", "A row is a tuple: one value for each attribute.", sheet("passenger", C4, PAS, now="3"), result="tuple"),
    step("One column", "A column is an attribute. The values that may stand in it are its domain: for pid the whole numbers.", sheet("passenger", C4, PAS, now="1.pid 2.pid 3.pid 5.pid"), result="attribute, domain"),
    step("One cell", "A cell holds one value that is not taken apart. Such a value is called atomic. Two phones in one cell are not allowed.", sheet("passenger", C4, PAS, now="2.phone"), result="atomic value"),
])
add("shake", "relations/set", "Shake the table", "What changes when the rows trade places? What when a row is written twice?", rail={"table": "passenger", "cols": ["pid", "name", "city"], "rows": ["1", "2", "3", "5"]})
add("schema-or-state", "intro/sort", "Your turn: heading or rows?", ask="Does it belong to the schema or to today’s instance?", options=["schema", "instance"], items=[
    {"name": "The degree", "is": "schema", "why": "it counts the columns, and they stand in the heading."},
    {"name": "The cardinality", "is": "instance", "why": "it counts the rows, and a new booking changes it."},
    {"name": "The domain of seat_no", "is": "schema", "why": "it says which values are allowed, not which are there."},
    {"name": "One seat is left on 16 Jan", "is": "instance", "why": "it is a fact of this minute. The next booking changes it."},
])
add("empty", "relations/empty", "A question to an empty place", "Before each step say: true, false or unknown?")
add("ex-count", "intro/rows", "Count twice, along and down", steps=[
    step("Along the heading", "Three attributes: roll, course_id, marks.", sheet("enrolled", "roll course_id marks", [[1, "C1", 88], [1, "C2", 75], [2, "C1", 64], [2, "C3", None]], ids=["a", "b", "c", "d"]), result="degree 3"),
    step("Down the rows", "Four tuples. Values that come again do not matter: every row as a whole is different.", sheet("enrolled", "roll course_id marks", [[1, "C1", 88], [1, "C2", 75], [2, "C1", 64], [2, "C3", None]], ids=["a", "b", "c", "d"], now="a b c d"), result="cardinality 4"),
    step("Cells", "3 · 4 places. One of them is empty, but it is a place. This number has no name of its own.", sheet("enrolled", "roll course_id marks", [[1, "C1", 88], [1, "C2", 75], [2, "C1", 64], [2, "C3", None]], ids=["a", "b", "c", "d"], bad="d.marks"), result="12 cells"),
])
add("ex-largest", "intro/rows", "Every row that can exist", steps=[
    step("Two small domains", "A may be 0 or 1, and B may be x, y or z.", sheet("dom A", "A", [[0], [1]], id="A"), sheet("dom B", "B", [["x"], ["y"], ["z"]], id="B")),
    step("Every value of A with every value of B", "This is the Cartesian product of the domains. No other row is possible.", sheet("dom A", "A", [[0], [1]], id="A"), sheet("dom B", "B", [["x"], ["y"], ["z"]], id="B"), sheet("all rows", "A B", [[a, b] for a in (0, 1) for b in "xyz"], id="all", ids=[f"{a}{b}" for a in (0, 1) for b in "xyz"], now="0x 0y 0z 1x 1y 1z"), result="2 · 3 = 6 rows"),
    step("One relation chooses some of them", "Each of the 6 rows is in or out. This instance took three.", sheet("all rows", "A B", [[a, b] for a in (0, 1) for b in "xyz"], id="all", ids=[f"{a}{b}" for a in (0, 1) for b in "xyz"], done="0x 1x 1z"), sheet("R", "A B", [[0, "x"], [1, "x"], [1, "z"]], ids=["0x", "1x", "1z"], now="0x 1x 1z"), result="2⁶ = 64 instances"),
])
TESTS = [["Ravi", "CS", 2], ["Omar", "ME", 1], ["Zoya", None, 1], ["Vik", None, 4]]
add("ex-and-or", "intro/rows", "Unknown meets true and false", steps=[
    step("Two tests", "Is the department CS? Is the year 1?", sheet("student", "name dept_id year", TESTS)),
    step("Each test alone", "For an empty department the first answer is unknown.", sheet("student", "name dept_id year", TESTS), sheet("tests", "name CS? year_1?", [["Ravi", "true", "false"], ["Omar", "false", "true"], ["Zoya", "unknown", "true"], ["Vik", "unknown", "false"]], now="Zoya.CS? Vik.CS?")),
    step("Joined by “or”", "One true is enough. For Zoya the year decides, whatever the department is.", sheet("tests", "name CS? year_1? or", [["Ravi", "true", "false", "true"], ["Omar", "false", "true", "true"], ["Zoya", "unknown", "true", "true"], ["Vik", "unknown", "false", "unknown"]], now="Zoya.or", bad="Vik.or"), result="3 rows"),
    step("Joined by “and”", "One false is enough for false. For Zoya nothing decides, so it stays unknown.", sheet("tests", "name CS? year_1? and", [["Ravi", "true", "false", "false"], ["Omar", "false", "true", "false"], ["Zoya", "unknown", "true", "unknown"], ["Vik", "unknown", "false", "false"]], now="Vik.and", bad="Zoya.and"), result="0 rows"),
])
add("ex-both-halves", "intro/rows", "A question and its opposite", steps=[
    step("Four students", "One of them has no department yet.", sheet("student", "roll name dept_id", [[1, "Asha", "CS"], [3, "Nisha", "EE"], [5, "Divya", "CS"], [8, "Zoya", None]])),
    step("Those in CS", "Two rows answer true.", sheet("student", "roll name dept_id", [[1, "Asha", "CS"], [3, "Nisha", "EE"], [5, "Divya", "CS"], [8, "Zoya", None]], done="1 5"), result="2 rows"),
    step("Those not in CS", "Only Nisha answers true. For Zoya “not equal” is unknown as well.", sheet("student", "roll name dept_id", [[1, "Asha", "CS"], [3, "Nisha", "EE"], [5, "Divya", "CS"], [8, "Zoya", None]], done="3", bad="8"), result="1 row"),
    step("2 + 1 is not 4", "The row with the empty place is in neither list.", sheet("student", "roll name dept_id", [[1, "Asha", "CS"], [3, "Nisha", "EE"], [5, "Divya", "CS"], [8, "Zoya", None]], bad="8"), result="Zoya is lost"),
])

# ── keys ────────────────────────────────────────────────────────────────────
ALL = {"table": "passenger", "cols": ["pid", "name", "city"], "rows": ["1", "2", "3", "5", "6"]}
add("cover", "relations/unique", "Cover columns, compare rows", "Choose what stays open. Can you still tell every row?", rail=ALL, from_=["name", "name, city", "pid", "pid, name"])
add("ladder", "intro/sort", "Your turn: which name fits best?", ask="Vehicle(plate, engine_no, owner). Plate and engine number are unique, and the office works with the plate. What is each set?", options=["primary key", "other candidate key", "only a superkey", "no key"], items=[
    {"name": "{plate}", "is": "primary key", "why": "it is unique, one column, and the office chose it."},
    {"name": "{engine_no}", "is": "other candidate key", "why": "it is just as unique, but it was not chosen. It is an alternate key."},
    {"name": "{plate, owner}", "is": "only a superkey", "why": "it is unique, but the owner can be left out."},
    {"name": "{owner}", "is": "no key", "why": "one person may own two vehicles."},
])
add("lab", "relations/keys", "Your rows, all their keys", "Write rows of your own, one a line. NULL is not useful here.", tries=[
    {"name": "Two keys", "lines": ["1 x 5", "2 x 6", "3 y 5"]},
    {"name": "Only a pair", "lines": ["1 x p", "1 y p", "2 x p"]},
    {"name": "Four columns", "lines": ["1 a 5 u", "2 a 6 u", "3 b 5 v", "4 b 6 v"]},
    {"name": "A double row", "lines": ["1 x 5", "1 x 5"]},
], goals=[
    {"ask": "Write rows in which AB is the only key.", "why": "A repeats, B repeats and C is useless, but no pair of A and B comes twice.", "keys": ["AB"], "solution": ["1 x 5", "1 y 5", "2 x 5"]},
    {"ask": "Write at least 3 rows in which every single column is a key.", "why": "No column repeats a value. A set of rows can have as many keys as columns, and more.", "keys": ["A", "B", "C"], "rows": 3, "solution": ["1 x 5", "2 y 6", "3 z 7"]},
])
add("promise", "relations/refute", "Three names, all different", "Would you make name the key?", rail={"table": "passenger", "cols": ["pid", "name", "city"], "rows": ["1", "2", "3"]}, claim="name", more=[
    {"cells": cut("passenger", "pid name city", [5])[0], "why": "Divya joins. The names still differ, and we feel safer, without a reason."},
    {"cells": cut("passenger", "pid name city", [6])[0], "why": "A second Ravi Kumar joins. Nobody can forbid that: two people may share a name."},
])
add("ex-room-hour", "relations/unique", "A room at an hour", cols=["room", "hour", "teacher"], rows=[["R1", 9, "Meera"], ["R1", 10, "Arun"], ["R2", 9, "Arun"], ["R2", 10, "Meera"]], from_=["room", "room, hour", "teacher, hour", "room, hour, teacher"])
add("ex-by-hand", "relations/keys", "All keys of five rows", tries=[{"name": "The rows of the example", "lines": ["1 a p 7", "2 a q 7", "3 b p 8", "4 b q 8", "5 a r 8"]}])
SUP = [["K"], ["K", "X"], ["K", "Y"], ["K", "X", "Y"]]
add("ex-supersets", "intro/rows", "Every superset of the key", steps=[
    step("K is the only candidate key", "R(K, X, Y). A superkey must hold K. X and Y may join or stay away.", sheet("superkeys", "set K X Y", [["K", "in", "–", "–"]], now="K")),
    step("X joins or not", "Two ways so far.", sheet("superkeys", "set K X Y", [["K", "in", "–", "–"], ["KX", "in", "in", "–"]], now="KX"), result="2"),
    step("Y joins or not", "Each of the two ways splits again.", sheet("superkeys", "set K X Y", [["K", "in", "–", "–"], ["KX", "in", "in", "–"], ["KY", "in", "–", "in"], ["KXY", "in", "in", "in"]], now="KY KXY"), result="2 · 2 = 4 superkeys"),
])
add("ex-shared-phone", "relations/refute", "A phone for each customer", cols=["cid", "name", "phone"], rows=[[1, "Asha", 98450], [2, "Omar", 98451], [3, "Nisha", 98452]], claim="phone", more=[{"cells": [4, "Zoya", 98450], "why": "Zoya gives the phone of the family, which is Asha’s number too. No rule forbids it."}])
add("ex-one-row", "relations/keys", "A table with one row", tries=[{"name": "One row", "lines": ["1 x 5"]}, {"name": "And one more", "lines": ["1 x 5", "2 x 5"]}])

# ── foreign-keys ────────────────────────────────────────────────────────────
PASS = tab("passenger", "pid name", "pid", cut("passenger", "pid name", [1, 2, 8]))
BOOK = tab("booking", "pnr pid seat_no", "pnr", cut("booking", "pnr pid seat_no", [4101, 4104, 4113]))
OWN = [ref("booking", "pid", "passenger")]
add("map", "relations/schema", "The train bookings, drawn with arrows", "Each arrow starts at a foreign key and ends at the key it points at.", wide=True, tables=[
    {"name": "passenger", "cols": ["pid", "name"], "key": ["pid"]},
    {"name": "booking", "cols": ["pnr", "pid", "train_no", "day"], "key": ["pnr"]},
    {"name": "run", "cols": ["train_no", "day", "seats_left"], "key": ["train_no", "day"]},
    {"name": "train", "cols": ["train_no", "name", "return_no"], "key": ["train_no"]},
], refs=[
    {"from": "booking", "col": "pid", "to": "passenger", "why": "Every booking belongs to a passenger who is there."},
    {"from": "booking", "col": "train_no", "also": ["day"], "to": "run", "why": "The key of run has two columns, so train_no and day point there together. One table may have many foreign keys."},
    {"from": "run", "col": "train_no", "to": "train", "why": "A column can be part of the key and a foreign key at once."},
    {"from": "train", "col": "return_no", "to": "train", "why": "The return train is a train, so the arrow comes back to its own table."},
])
add("four", "relations/change", "Which change is refused?", "Guess first: which of the changes are refused?", tables=[BOOK, PASS], refs=OWN, ops=[
    put("A booking for passenger 8", "booking", [4114, 8, "C1-13"]), put("A booking for passenger 9", "booking", [4114, 9, "C1-13"]), drop("Delete booking 4104", "booking", 4104),
    put("A new passenger 9", "passenger", [9, "Nila Das"]), drop("Delete passenger 2", "passenger", 2), drop("Delete passenger 8", "passenger", 8),
])
add("inside", "relations/inside", "One difference is always empty", "Which of the two can you promise for every legal state?", wide=True,
    a={"name": "booking", "cols": ["pnr", "pid"], "col": "pid", "rows": cut("booking", "pnr pid", [4101, 4102, 4104])}, b={"name": "passenger", "cols": ["pid", "name"], "col": "pid", "rows": cut("passenger", "pid name", [1, 2, 8])}, more=[4114, 8])
TRAINS = tab("train", "train_no departs return_no", "train_no", cut("train", "train_no departs return_no", [29101, 29102, 29311]))
add("self", "relations/change", "A table that points at itself", "May a train be its own return? May the return be missing?", tables=[TRAINS], refs=[ref("train", "return_no", "train")], ops=[
    put("29312, the return of 29311", "train", [29312, "21:40", 29311]), put("A ring train: its own return", "train", [29500, "06:00", 29500]), put("A return that is not there", "train", [29500, "06:00", 29999]), drop("Delete 29101", "train", 29101),
])
SHELF = tab("shelf", "sno room", "sno", [["S1", "A"], ["S2", "B"]])
BOOKS = tab("book", "bno title sno", "bno", [[1, "Sets", "S1"], [2, "Maps", "S1"], [3, "Trees", None]])
add("ex-shelf", "relations/change", "A book and its shelf", tables=[BOOKS, SHELF], refs=[ref("book", "sno", "shelf")], ops=[put("Book 4 on shelf S7", "book", [4, "Heaps", "S7"]), put("Book 4 on no shelf", "book", [4, "Heaps", None]), drop("Remove shelf S2", "shelf", "S2")])
add("ex-rekey", "relations/change", "Four updates", tables=[BOOKS, SHELF], refs=[ref("book", "sno", "shelf")], ops=[edit("Book 1 moves to S2", "book", 1, "sno", "S2"), edit("Book 1 moves to S9", "book", 1, "sno", "S9"), edit("Shelf S2 becomes S9", "shelf", "S2", "sno", "S9"), edit("Shelf S1 becomes S9", "shelf", "S1", "sno", "S9")])
add("ex-with-null", "relations/inside", "An empty foreign key", a={"name": "book", "cols": ["bno", "sno"], "col": "sno", "rows": [[1, "S1"], [2, "S1"], [3, None]]}, b={"name": "shelf", "cols": ["sno", "room"], "col": "sno", "rows": [["S1", "A"], ["S2", "B"]]}, more=[4, "S2"])
add("ex-chain", "intro/rows", "Two foreign keys in a row", steps=[
    step("Three tables", "In B the key x is also a foreign key to C. A.x points at B.", sheet("A", "id x", [["a1", 1], ["a2", 1]]), sheet("B", "x", [[1], [2]]), sheet("C", "x", [[1], [2], [3]])),
    step("Values of A lie in B", "The value 1 is there.", sheet("A", "id x", [["a1", 1], ["a2", 1]], now="a1.x a2.x"), sheet("B", "x", [[1], [2]], now="1"), sheet("C", "x", [[1], [2], [3]]), result="A ⊆ B"),
    step("Values of B lie in C", "So 1 is there too, although A never mentions C.", sheet("A", "id x", [["a1", 1], ["a2", 1]]), sheet("B", "x", [[1], [2]], now="1 2"), sheet("C", "x", [[1], [2], [3]], now="1 2"), result="A ⊆ B ⊆ C"),
])
add("ex-match", "relations/schema", "Two arrows to one table", tables=[{"name": "match", "cols": ["mno", "home", "guest"], "key": ["mno"]}, {"name": "team", "cols": ["tid", "city"], "key": ["tid"]}], refs=[
    {"from": "match", "col": "home", "to": "team", "why": "The home team must exist."}, {"from": "match", "col": "guest", "to": "team", "why": "So must the guests. Two foreign keys, one table, and different names for the columns."}])
add("ex-room-pair", "intro/rows", "A foreign key of two columns", steps=[
    step("The key of a room is a pair", "Room 101 is in both hostels, so only (hostel, room) names one.", sheet("room", "hostel room beds", [["Ganga", 101, 2], ["Yamuna", 101, 3]], ids=["g", "y"])),
    step("A student points with both", "The two values together must be in one row of room.", sheet("room", "hostel room beds", [["Ganga", 101, 2], ["Yamuna", 101, 3]], ids=["g", "y"], done="y"), sheet("student", "roll hostel room", [[1, "Yamuna", 101]], now="1"), result="legal"),
    step("Each value alone is not enough", "Ganga is there and 102 is a number like any other, but no row has both.", sheet("room", "hostel room beds", [["Ganga", 101, 2], ["Yamuna", 101, 3]], ids=["g", "y"], seen="g.hostel"), sheet("student", "roll hostel room", [[1, "Yamuna", 101], [2, "Ganga", 102]], bad="2"), result="refused"),
])

# ── referential-actions ─────────────────────────────────────────────────────
PAY = tab("payment", "pay_id pnr", "pay_id", cut("payment", "pay_id pnr", [1, 4, 12, 13]))
BOOK2 = tab("booking", "pnr pid", "pnr", cut("booking", "pnr pid", [4101, 4104, 4113]))
TWO = [ref("booking", "pid", "passenger"), ref("payment", "pnr", "booking")]
add("three", "relations/change", "One delete, three answers", "Choose what shall happen to the rows that point at the deleted one.", wide=True, tables=[PAY, BOOK2, PASS], refs=TWO, ops=[drop("Delete passenger 2", "passenger", 2), drop("Delete booking 4101", "booking", 4101), drop("Delete passenger 8", "passenger", 8)], choose=["cascade", "set null", "restrict"])
CHAINS = [
    {"name": "A long chain", "lines": ["1 1", "2 1", "3 2", "4 3", "5 1"], "del": 2},
    {"name": "A ring", "lines": ["1 3", "2 1", "3 2", "4 4"], "del": 1},
    {"name": "Nobody points", "lines": ["1 NULL", "2 1", "3 1"], "del": 3},
]
add("wave", "relations/cascade", "Follow the wave", "Type rows of your own. Write down the rows that go before you press play.", cols=["K", "F"], tries=CHAINS, goals=[
    {"ask": "Write 5 rows so that deleting 1 with cascade empties the table.", "why": "Every row points at 1, directly or through others, so the wave reaches all of them.", "rows": 5, "gone": 4, "act": "cascade", "solution": {"rows": ["1 NULL", "2 1", "3 2", "4 3", "5 4"], "del": "1"}},
    {"ask": "Keep these rows, and delete 1 so that no other row goes.", "why": "Set null ends the wave at once: the rows that pointed at 1 stay, with an empty cell.", "rows": 5, "gone": 0, "act": "set null", "solution": {"rows": ["1 NULL", "2 1", "3 2", "4 3", "5 4"], "del": "1"}},
])
PRO = tab("project", "pno lead", "pno", [["P1", 10], ["P2", 11], ["P3", None]])
EMP = tab("employee", "pno eno", "eno", [["P2", 10], ["P1", 11], ["P1", 12]])
add("mixed", "relations/change", "Two tables that point at each other", "One arrow cascades, the other empties the value. Follow each one.", tables=[PRO, EMP], refs=[ref("project", "lead", "employee", "set null", "cascade"), ref("employee", "pno", "project", "cascade", "cascade")], ops=[
    drop("Delete project P1", "project", "P1"), drop("Delete employee 10", "employee", 10), edit("Project P1 becomes P9", "project", "P1", "pno", "P9")])
add("ex-manager", "relations/cascade", "Who goes with the manager?", cols=["emp", "boss"], tries=[{"name": "The team", "lines": ["1 NULL", "2 1", "3 1", "4 2", "5 4", "6 3"], "del": 2}])
add("ex-ring", "relations/cascade", "A ring of rows", cols=["K", "F"], tries=[{"name": "The ring", "lines": ["1 2", "2 3", "3 1", "4 2", "5 5"], "del": 3}])
add("ex-stopped", "relations/change", "A restrict behind a cascade", tables=[tab("invoice", "ino ono", "ino", [["i1", 2]]), tab("orders", "ono cid", "ono", [[1, "c1"], [2, "c1"], [3, "c2"]]), tab("customer", "cid", "cid", [["c1"], ["c2"]])], refs=[ref("orders", "cid", "customer", "cascade"), ref("invoice", "ono", "orders", "restrict")], ops=[drop("Delete customer c1", "customer", "c1"), drop("Delete customer c2", "customer", "c2")])
add("ex-new-key", "relations/change", "The key itself changes", tables=[tab("club", "cno roll", "cno", [["k1", 1]]), tab("student", "roll dept_id", "roll", [[1, "CS"], [2, "CS"], [3, "EE"]]), tab("department", "dept_id", "dept_id", [["CS"], ["EE"]])], refs=[ref("student", "dept_id", "department", "restrict", "cascade"), ref("club", "roll", "student", "cascade", "cascade")], ops=[edit("CS becomes CSE", "department", "CS", "dept_id", "CSE"), edit("Student 1 becomes 9", "student", 1, "roll", 9)])

FIGS.scene("scene", "Tables that keep their word", ["shake", "cover", "four", "wave"], "Four acts: a set, a key, an arrow, and a delete that runs along the arrows.")

# ── one row and its own limits ────────────────────────────────────────────────
add("limits", "relations/tester", "Will run take this row?", "run(train_no, day, seats_left). Train 29101 runs on 15 and 16 Jan.", wide=True,
    tries=[{"name": n, "line": x} for n, x in [
        ("A new run", "run: 29101, 20 Jan, 2"), ("30 February", "run: 29101, 30 Feb, 2"), ("Seats unknown", "run: 29101, 20 Jan, NULL"), ("Minus one seat", "run: 29101, 20 Jan, -1"), ("One seat fewer", "run 29101, 16 Jan: seats_left = 0")]],
    goals=[
        {"ask": "Take one seat more from the full run of 29101 on 15 Jan.", "gets": "run_seats_left_check", "table": "run", "kind": "update",
         "why": "0 seats are left. The CHECK is asked on every change, so the number can never fall below 0.", "solution": "run 29101, 15 Jan: seats_left = -1"},
        {"ask": "fare(train_no, class, amount): offer class 1A on train 29417.", "gets": "fare_class_check", "table": "fare",
         "why": "1A is a good text, so the domain has nothing against it. The CHECK lists the four classes that are sold.", "solution": "fare: 29417, 1A, 3900"},
    ])
add("ex-fares", "relations/tester", "Three fares for train 29311", tries=[{"name": n, "line": x} for n, x in [("3A for 700", "fare: 29311, 3A, 700"), ("2A for 0", "fare: 29311, 2A, 0"), ("1A for 900", "fare: 29311, 1A, 900")]])
add("ex-two-columns", "relations/tester", "A status and a seat", tries=[{"name": n, "line": f"booking: 4114, 8, 29101, 16 Jan, {x}"} for n, x in [("CNF, no seat", "NULL, CNF"), ("WL, no seat", "NULL, WL"), ("CAN with a seat", "C1-13, CAN"), ("CNF with a seat", "C1-13, CNF")]])

# ── a row against every constraint, on the train bookings ─────────────────────
GOOD = "booking: 4114, 8, 29101, 16 Jan, C1-13, CNF"
add("tester", "relations/tester", "Will the database take this row?", "Pick a row or write your own. pid 1 to 8 are passengers; train 29101 runs on 15 and 16 Jan.", wide=True,
    tries=[{"name": n, "line": x} for n, x in [
        ("A good booking", GOOD), ("A letter in the number", "booking: 41x4, 8, 29101, 16 Jan, C1-13, CNF"), ("No passenger", "booking: 4114, NULL, 29101, 16 Jan, C1-13, CNF"),
        ("Status OK", "booking: 4114, 8, 29101, 16 Jan, C1-13, OK"), ("Number 4101 again", "booking: 4101, 8, 29101, 16 Jan, C1-13, CNF"),
        ("The same seat twice", "booking: 4114, 8, 29101, 16 Jan, C1-12, CNF"), ("Passenger 9", "booking: 4114, 9, 29101, 16 Jan, C1-13, CNF"), ("Delete train 29101", "delete train 29101")]],
    goals=[
        {"ask": "Let Zoya (8) book a train on a day when it does not run.", "gets": "booking_train_no_day_fkey", "table": "booking", "with": {"pid": 8},
         "why": "The key of run is the train and the day together. Both values exist, but no row of run has this pair.", "solution": "booking: 4114, 8, 29101, 20 Jan, C1-13, CNF"},
        {"ask": "Zoya has no seat yet. Store a booking without a seat.", "gets": "stored", "table": "booking", "kind": "insert", "with": {"pid": 8, "seat_no": None},
         "why": "Only a waiting (WL) or cancelled (CAN) booking may have no seat. The empty foreign key points nowhere, and that is allowed.", "solution": "booking: 4114, 8, 29101, 16 Jan, NULL, WL"},
        {"ask": "Move booking 4108 to the free seat C1-13.", "gets": "stored", "table": "booking", "kind": "update", "with": {"pnr": 4108, "seat_no": "C1-13"},
         "why": "A change is checked like a new row. Nobody has this seat on 16 Jan, so it is stored.", "solution": "booking 4108: seat_no = C1-13"},
        {"ask": "One passenger can be deleted. Which one?", "gets": "stored", "table": "passenger", "kind": "delete",
         "why": "Passenger 8 has booked nothing. All others are still named in a booking.", "solution": "delete passenger 8"},
    ])

if __name__ == "__main__":
    FIGS.write()
