"""The figures of chapter 3. Run `python3 content/gate-notes/_checks/dbms/_figs03.py` after a change."""
from _figs import Figures
from college import COLUMNS, ROWS

FIGS = Figures("03")
add = FIGS.add


def sheet(name, cols, rows, **marks):
    """One small table of a step; marks name rows ("Asha") or cells ("Asha.city"), separated by blanks."""
    return {"name": name, "cols": cols.split(), "rows": rows, **{k: v if k == "id" or isinstance(v, list) else v.split() for k, v in marks.items()}}


def step(title, why, *tables, result=None):
    return {"title": title, "why": why, **({"result": result} if result else {}), "tables": list(tables)}


def tab(name, cols, key, rows):
    return {"name": name, "cols": cols.split(), "key": key, "rows": [list(r) for r in rows]}


def cut(name, cols, keep):
    """Rows of the college with these keys, and only these columns."""
    at = [COLUMNS[name].index(c) for c in cols.split()]
    return [[r[i] for i in at] for k in keep for r in ROWS[name] if r[0] == k]


def ref(from_, col, to, delete=None, update=None):
    return {"from": from_, "col": col, "to": to, **({"onDelete": delete} if delete else {}), **({"onUpdate": update} if update else {})}


def drop(name, table, key):
    return {"name": name, "kind": "delete", "table": table, "key": key}


def put(name, table, row):
    return {"name": name, "kind": "insert", "table": table, "row": row}


def edit(name, table, key, col, value):
    return {"name": name, "kind": "update", "table": table, "key": key, "col": col, "value": value}


# ── relations ───────────────────────────────────────────────────────────────
STU = cut("student", "roll name dept_id year", [1, 2, 3, 4])
C4 = "roll name dept_id year"
add("words", "intro/rows", "The table and its proper words", "Each step points at one part. Say its name before you read it.", steps=[
    step("The heading", "The name of the table with the names of its columns is the relation schema: student(roll, name, dept_id, year). It changes almost never.", sheet("student", C4, []), result="schema"),
    step("The rows of today", "All rows at one moment are the instance, or state. It changes with every insert and delete.", sheet("student", C4, STU, now="1 2 3 4"), result="instance"),
    step("One row", "A row is a tuple: one value for each attribute.", sheet("student", C4, STU, now="3"), result="tuple"),
    step("One column", "A column is an attribute. The values that may stand in it are its domain: for year the numbers 1 to 4.", sheet("student", C4, STU, now="1.year 2.year 3.year 4.year"), result="attribute, domain"),
    step("One cell", "A cell holds one value that is not taken apart. Such a value is called atomic. Two phones in one cell are not allowed.", sheet("student", C4, STU, now="2.dept_id"), result="atomic value"),
])
add("shake", "relations/set", "Shake the table", "What changes when the rows trade places? What when a row is written twice?", college={"table": "student", "cols": C4.split(), "rows": ["1", "2", "3", "4"]})
add("schema-or-state", "intro/sort", "Your turn: heading or rows?", ask="Does it belong to the schema or to today’s instance?", options=["schema", "instance"], items=[
    {"name": "The degree", "is": "schema", "why": "it counts the columns, and they stand in the heading."},
    {"name": "The cardinality", "is": "instance", "why": "it counts the rows, and a new student changes it."},
    {"name": "The domain of year", "is": "schema", "why": "it says which values are allowed, not which are there."},
    {"name": "Asha is in year 2", "is": "instance", "why": "it is a fact of today. Next year it is another."},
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
ALL = {"table": "student", "cols": ["roll", "name", "dept_id", "year"], "rows": ["1", "2", "3", "5", "7"]}
add("cover", "relations/unique", "Cover columns, compare rows", "Choose what stays open. Can you still tell every row?", college=ALL, from_=["name", "name, year", "roll", "roll, name"])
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
])
add("promise", "relations/refute", "Four names, all different", "Would you make name the key?", college={"table": "student", "cols": ["roll", "name", "year"], "rows": ["1", "2", "3", "4"]}, claim="name", more=[
    {"cells": [5, "Divya", 3], "why": "Divya joins. The names still differ, and we feel safer, without a reason."},
    {"cells": [7, "Ravi", 3], "why": "A second Ravi joins. Nobody can forbid that: two people may share a name."},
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
DEPT = tab("department", "dept_id name", "dept_id", cut("department", "dept_id name", ["CS", "EE", "ME"]))
STUD = tab("student", "roll name dept_id", "roll", cut("student", "roll name dept_id", [1, 3, 8]))
OWN = [ref("student", "dept_id", "department")]
add("map", "relations/schema", "Our college, drawn with arrows", "Each arrow starts at a foreign key and ends at the key it points at.", wide=True, tables=[
    {"name": "enrolled", "cols": ["roll", "course_id", "marks"], "key": ["roll", "course_id"]},
    {"name": "student", "cols": ["roll", "name", "dept_id"], "key": ["roll"]},
    {"name": "department", "cols": ["dept_id", "name"], "key": ["dept_id"]},
    {"name": "teacher", "cols": ["teacher_id", "dept_id", "head_id"], "key": ["teacher_id"]},
], refs=[
    {"from": "student", "col": "dept_id", "to": "department", "why": "A student belongs to a department that exists, or to none yet."},
    {"from": "enrolled", "col": "roll", "to": "student", "why": "A column can be part of the key and a foreign key at once. course_id points at the table course in the same way; that table is left out here."},
    {"from": "teacher", "col": "dept_id", "to": "department", "why": "Two tables may point at the same one."},
    {"from": "teacher", "col": "head_id", "to": "teacher", "why": "The head of a teacher is a teacher, so the arrow comes back to its own table. And one table may have many foreign keys."},
])
add("four", "relations/change", "Which change is refused?", "Guess first: which of the changes are refused?", tables=[STUD, DEPT], refs=OWN, ops=[
    put("Insert a student in CS", "student", [9, "Vik", "CS"]), put("Insert a student in LAW", "student", [9, "Vik", "LAW"]), drop("Delete student 1", "student", 1),
    put("Insert department CH", "department", ["CH", "Chemistry"]), drop("Delete department EE", "department", "EE"), drop("Delete department ME", "department", "ME"),
])
add("null-key", "relations/change", "NULL in a key and in a foreign key", "One of the first two is refused.", tables=[STUD, DEPT], refs=OWN, ops=[
    edit("Student 1 leaves the department", "student", 1, "dept_id", None), edit("Department CS loses its key", "department", "CS", "dept_id", None), put("A student without a roll number", "student", [None, "Vik", "CS"]), put("A second student 3", "student", [3, "Vik", "CS"]),
])
add("inside", "relations/inside", "One difference is always empty", "Which of the two can you promise for every legal state?", wide=True,
    a={"name": "student", "cols": ["roll", "dept_id"], "col": "dept_id", "rows": [[1, "CS"], [2, "CS"], [3, "EE"]]}, b={"name": "department", "cols": ["dept_id", "name"], "col": "dept_id", "rows": [["CS", "Computer"], ["EE", "Electrical"], ["ME", "Mechanical"]]}, more=[4, "ME"])
HEADS = tab("teacher", "teacher_id name head_id", "teacher_id", cut("teacher", "teacher_id name head_id", ["T1", "T2", "T5"]))
add("self", "relations/change", "A table that points at itself", "May somebody be their own head? May the head be missing?", tables=[HEADS], refs=[ref("teacher", "head_id", "teacher")], ops=[
    put("A new teacher under T2", "teacher", ["T6", "Leela", "T2"]), put("A teacher who is their own head", "teacher", ["T6", "Leela", "T6"]), put("A head who is not there", "teacher", ["T6", "Leela", "T9"]), drop("Delete T1", "teacher", "T1"),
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
ENR = tab("enrolled", "eno roll", "eno", [["e1", 1], ["e2", 1], ["e3", 3]])
STU2 = tab("student", "roll dept_id", "roll", [[1, "CS"], [3, "EE"], [5, "CS"]])
DEP2 = tab("department", "dept_id", "dept_id", [["CS"], ["EE"], ["ME"]])
TWO = [ref("student", "dept_id", "department"), ref("enrolled", "roll", "student")]
add("three", "relations/change", "One delete, three answers", "Choose what shall happen to the rows that point at the deleted one.", wide=True, tables=[ENR, STU2, DEP2], refs=TWO, ops=[drop("Delete department CS", "department", "CS"), drop("Delete student 3", "student", 3), drop("Delete department ME", "department", "ME")], choose=["cascade", "set null", "restrict"])
CHAINS = [
    {"name": "A long chain", "lines": ["1 1", "2 1", "3 2", "4 3", "5 1"], "del": 2},
    {"name": "A ring", "lines": ["1 3", "2 1", "3 2", "4 4"], "del": 1},
    {"name": "Nobody points", "lines": ["1 NULL", "2 1", "3 1"], "del": 3},
]
add("wave", "relations/cascade", "Follow the wave", "Type rows of your own. Write down the rows that go before you press play.", cols=["K", "F"], tries=CHAINS)
PRO = tab("project", "pno lead", "pno", [["P1", 10], ["P2", 11], ["P3", None]])
EMP = tab("employee", "pno eno", "eno", [["P2", 10], ["P1", 11], ["P1", 12]])
add("mixed", "relations/change", "Two tables that point at each other", "One arrow cascades, the other empties the value. Follow each one.", tables=[PRO, EMP], refs=[ref("project", "lead", "employee", "set null", "cascade"), ref("employee", "pno", "project", "cascade", "cascade")], ops=[
    drop("Delete project P1", "project", "P1"), drop("Delete employee 10", "employee", 10), edit("Project P1 becomes P9", "project", "P1", "pno", "P9")])
add("ex-manager", "relations/cascade", "Who goes with the manager?", cols=["emp", "boss"], tries=[{"name": "The team", "lines": ["1 NULL", "2 1", "3 1", "4 2", "5 4", "6 3"], "del": 2}])
add("ex-ring", "relations/cascade", "A ring of rows", cols=["K", "F"], tries=[{"name": "The ring", "lines": ["1 2", "2 3", "3 1", "4 2", "5 5"], "del": 3}])
add("ex-stopped", "relations/change", "A restrict behind a cascade", tables=[tab("invoice", "ino ono", "ino", [["i1", 2]]), tab("orders", "ono cid", "ono", [[1, "c1"], [2, "c1"], [3, "c2"]]), tab("customer", "cid", "cid", [["c1"], ["c2"]])], refs=[ref("orders", "cid", "customer", "cascade"), ref("invoice", "ono", "orders", "restrict")], ops=[drop("Delete customer c1", "customer", "c1"), drop("Delete customer c2", "customer", "c2")])
add("ex-new-key", "relations/change", "The key itself changes", tables=[tab("club", "cno roll", "cno", [["k1", 1]]), tab("student", "roll dept_id", "roll", [[1, "CS"], [2, "CS"], [3, "EE"]]), tab("department", "dept_id", "dept_id", [["CS"], ["EE"]])], refs=[ref("student", "dept_id", "department", "restrict", "cascade"), ref("club", "roll", "student", "cascade", "cascade")], ops=[edit("CS becomes CSE", "department", "CS", "dept_id", "CSE"), edit("Student 1 becomes 9", "student", 1, "roll", 9)])

FIGS.scene("scene", "Tables that keep their word", ["shake", "cover", "four", "wave"], "Four acts: a set, a key, an arrow, and a delete that runs along the arrows.")

if __name__ == "__main__":
    FIGS.write()
