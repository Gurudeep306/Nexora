"""The figures of chapter 8. Run `python3 content/gate-notes/_checks/dbms/_figs08.py` after a change."""
from _figs import Figures
from _figs07 import WIDE
from college import rows

FIGS = Figures("08")


def add(name, view, title, hint=None, **k):
    FIGS.add(name, view if "/" in view else f"forms/{view}", title, hint, **k)


def one(name, schema, fds):
    return [dict(name=name, schema=schema, fds=fds)]


def T(name, schema, fds, *parts):
    return dict(name=name, schema=schema, fds=fds, **({"parts": list(parts)} if parts else {}))


# ── first-second-form ───────────────────────────────────────────────────────
BY = {}
for r in rows("enrolled"):
    BY.setdefault(r["roll"], []).append(r["course_id"])
NAME = {r["roll"]: r["name"] for r in rows("student")}
add("list", "atomic", "A list in one cell", "Watch the key when the rows appear.", table=dict(name="student", cols=["roll", "name", "course"], key=["roll"], rows=[[i, NAME[i], BY[i] if len(BY[i]) > 1 else BY[i][0]] for i in (1, 2, 4)]),
    col="course", key=["roll", "course"], ask="Who takes C3?", depends="roll -> name")
ENROLL = "roll, course_id, title, marks"
add("half", "partial", "Half of the key is enough", "Two attributes in the key: test each one alone.", wide=True, tables=one("college", ENROLL, "roll, course_id -> marks; course_id -> title"))
TITLES = {r["course_id"]: r["title"] for r in rows("course")}
SMALL = dict(name="college", cols=["roll", "course_id", "title", "marks"], key=["roll", "course_id"], rows=[[r["roll"], r["course_id"], TITLES[r["course_id"]], r["marks"]] for r in rows("enrolled") if (r["roll"], r["course_id"]) in ((1, "C1"), (1, "C2"), (2, "C1"), (5, "C1"), (5, "C2"))])
add("repair", "dependencies/split", "The half gets its own table", "The column that both tables share joins them again.", wide=True, table=SMALL,
    parts=[dict(name="enrolled", cols=["roll", "course_id", "marks"], key=["roll", "course_id"]), dict(name="course", cols=["course_id", "title"], key=["course_id"])],
    end="The title hangs on the whole key of its own table. Both tables are in 2NF.")
add("order", "atomic", "An order with a list of items", table=dict(name="orders", cols=["bill", "city", "item"], key=["bill"], rows=[[71, "Pune", ["pen", "ink"]], [72, "Surat", "pen"], [73, "Delhi", ["map", "pen"]]]),
    col="item", key=["bill", "item"], ask="How many orders have a pen?", depends="bill -> city")
add("parts", "partial", "Break every key in two", "In the second table a half gives something, and it is allowed.", tables=[T("One key", "ABCD", "AB -> C; B -> D"), T("Two keys", "ABCD", "AB -> CD; C -> A"), T("No half gives", "ABCD", "AB -> C; C -> D")])
add("new-key", "partial", "The same columns, another key", "Choose the second key. What does title hang on now?", wide=True, tables=[T("One shop", "isbn, title, shop, price", "isbn -> title, shop, price"), T("Many shops", "isbn, title, shop, price", "isbn -> title; isbn, shop -> price")])
add("ex-phones", "atomic", "Two phones in one cell", table=dict(name="person", cols=["id", "name", "phone"], key=["id"], rows=[[1, "Asha", ["98", "70"]], [2, "Ravi", "81"]]), col="phone", key=["id", "phone"], ask="Whose number is 70?", depends="id -> name")
add("ex-nested", "atomic", "Marks inside a cell", table=dict(name="result", cols=["roll", "year", "paper"], key=["roll"], rows=[[1, 2, ["DB", "CN"]], [2, 2, ["DB", "OS"]], [3, 3, "OS"]]), col="paper", key=["roll", "paper"], ask="How many took DB?", depends="roll -> year")
add("ex-half", "partial", "One half gives something", tables=one("R", "ABCD", "AB -> C; B -> D"))
add("ex-prime-part", "partial", "A half gives a prime one", tables=one("R", "ABCD", "AB -> CD; D -> B"))
add("ex-goes-on", "partial", "The half goes further", tables=one("R", "ABCDE", "AB -> C; B -> D; D -> E"))
add("ex-single", "partial", "A key of one attribute", wide=True, tables=one("student", "roll, name, dept, building", "roll -> name, dept; dept -> building"))
add("ex-added", "partial", "One more column", wide=True, tables=[T("Before", "flight, from, to", "flight -> from, to"), T("With date", "flight, date, from, to, pilot", "flight -> from, to; flight, date -> pilot")])

# ── third-form ──────────────────────────────────────────────────────────────
BUILD = {r["dept_id"]: r["building"] for r in rows("department")}
STU = dict(name="student", cols=["roll", "name", "dept", "building"], key=["roll"], rows=[[r["roll"], r["name"], r["dept_id"], BUILD[r["dept_id"]]] for r in rows("student")[:5]])
add("chain", "hidden", "The building is written again", "No half of a key is to blame: the key has no halves.", wide=True, tables=[dict(name="student", table=STU, fds="roll -> name, dept; dept -> building")])
add("two-gates", "gates", "Two gates", "One open gate is enough.", wide=True, tables=one("student", "roll, name, dept, building", "roll -> name, dept; dept -> building"))
add("repair-chain", "dependencies/split", "The chain is cut", "dept stays behind as the link.", wide=True, table=STU, parts=[dict(name="student", cols=["roll", "name", "dept"], key=["roll"]), dict(name="department", cols=["dept", "building"], key=["dept"])],
    end="Each building stands once. In both tables only keys give something.")
add("gates", "gates", "Every arrow needs an open gate", "Look at the second table: which gate lets C → A pass?", tables=[T("A chain", "ABC", "A -> B; B -> C"), T("A way back", "ABC", "AB -> C; C -> A"), T("Three arrows", "ABCD", "AB -> C; C -> D; D -> A")])
TEACH = dict(name="learns", cols=["roll", "subject", "teacher"], key=["roll", "subject"], rows=[[1, "DB", "Meera"], [2, "DB", "Meera"], [3, "DB", "Kabir"], [1, "CN", "Arun"], [2, "CN", "Arun"]])
SEAT = "roll, subject -> teacher; teacher -> subject"
add("still", "hidden", "In 3NF, and still a copy", "Each teacher teaches one subject.", tables=[dict(name="learns", table=TEACH, fds="roll, subject -> teacher; teacher -> subject")])
add("let-in", "gates", "The gate that let it in", "Switch to BCNF: the second gate is gone.", wide=True, tables=one("learns", "roll, subject, teacher", SEAT), forms=["3NF", "BCNF"])
add("ex-chain", "gates", "A chain of two arrows", tables=one("R", "ABC", "A -> B; B -> C"))
add("ex-prime-saves", "gates", "Saved by the second gate", tables=one("R", "ABCD", "AB -> CD; D -> B"))
add("ex-count-copies", "hidden", "Which cells are copies?", tables=[dict(name="posted", table=dict(name="post", cols=["street", "city", "pin"], key=["street", "city"], rows=[["MG Road", "Pune", 411], ["Hill St", "Pune", 411], ["MG Road", "Surat", 395], ["Lake St", "Pune", 412]]), fds="street, city -> pin; pin -> city")])
add("ex-one-key", "gates", "With one key the forms agree", tables=one("R", "ABCD", "A -> BC; C -> D"), forms=["3NF", "BCNF"])

# ── bcnf ────────────────────────────────────────────────────────────────────
add("one-gate", "gates", "One gate is closed for good", "Compare the two tests.", wide=True, tables=one("learns", "roll, subject, teacher", SEAT), forms=["BCNF", "3NF"])
add("cut-seat", "dependencies/split", "The copy disappears", "Two of the three rules are now easy to check. Which one is not?", table=TEACH, parts=[dict(name="teaches", cols=["teacher", "subject"], key=["teacher"]), dict(name="has", cols=["roll", "teacher"], key=["roll", "teacher"])],
    end="Each teacher's subject stands once. But “one teacher for a roll and a subject” now needs both tables.")
add("strict", "gates", "Strict or not?", "Test each table for both forms.", tables=[T("Way back", "ABC", "AB -> C; C -> B"), T("Two keys", "ABCD", "A -> BCD; BC -> AD"), T("Two names", "ABCD", "A -> B; B -> A; AC -> D")], forms=["BCNF", "3NF"])
CLEAN = dict(name="course", cols=["course_id", "title", "teacher"], key=["course_id"], rows=[r for r in [["C1", "Databases", "Meera"], ["C2", "Networks", "Arun"], ["C3", "Algorithms", "Meera"], ["C4", "Circuits", "Leela"]]])
add("nothing-left", "hidden", "Search a table in BCNF", "Meera stands there twice. Is that a copy?", wide=True, tables=[dict(name="BCNF", table=CLEAN, fds="course_id -> title, teacher"), dict(name="Only 3NF", table=TEACH, fds=SEAT)])
add("ex-equal", "gates", "Two names for a student", wide=True, tables=one("grade", "roll, name, course, grade", "roll -> name; name -> roll; roll, course -> grade"), forms=["BCNF", "3NF"])
add("ex-two-ok", "gates", "Two keys that share nothing", tables=one("R", "ABCD", "A -> BCD; BC -> AD"), forms=["BCNF"])
add("ex-bcnf-zero", "hidden", "Same value, no copy", tables=[dict(name="book", table=dict(name="book", cols=["isbn", "title", "price"], key=["isbn"], rows=[[11, "Optics", 300], [12, "Algebra", 300], [13, "Optics", 450]]), fds="isbn -> title, price")])
add("ex-lists", "product", "Copies that no arrow makes", x=["course", "C1"], left=["teacher", ["Meera", "Kabir", "Arun"]], right=["book", ["Korth", "Navathe", "Date"]], m=2, n=2)

# ── highest-form ────────────────────────────────────────────────────────────
add("ladder", "ladder", "Each arrow climbs a ladder", "The lowest rung that is taken is the answer.", tables=one("R", "ABCDE", "AB -> C; C -> D; B -> E"))
add("rungs", "ladder", "Who holds the table down?", "Three tables, three answers.", tables=[T("Chain", "ABCD", "AB -> C; C -> D"), T("Way back", "ABCD", "AB -> CD; D -> A"), T("Half a key", "ABCD", "AB -> C; A -> D")])
add("compare", "compare", "Before and after", "Read the lowest rung in each column.", wide=True, tables=[T("old", "ABCD", "AB -> C; B -> D"), T("ABC", "ABC", "AB -> C"), T("BD", "BD", "B -> D")])
add("rings", "rings", "Four tables, four rings", "Each table fails exactly one more test than the next.", items=[T("AB→C, B→D", "ABCD", "AB -> C; B -> D"), T("A→B, B→C", "ABC", "A -> B; B -> C"), T("AB→C, C→B", "ABC", "AB -> C; C -> B"), T("A→BC", "ABC", "A -> BC")])
add("which", "which", "Name the form", ask="What is the highest normal form of each table?", tables=[T("R", "ABC", "A -> B; B -> C"), T("S", "ABC", "AB -> C; C -> A"), T("T", "ABCD", "AB -> D; B -> C")])
add("ladder-lab", "ladderLab", "The form of your own table", "One dependency on each line. A letter that none of them names goes into the second field.", tries=[T("Half a key", "", "AB -> C; B -> D"), T("Way back", "", "AB -> C; C -> D; D -> A"), T("All clean", "", "A -> BC; BC -> A")])
for t in FIGS["ladder-lab"]["tries"]:
    t["schema"] = "ABCD"
add("ex-one-bad", "ladder", "Three good arrows, one bad", tables=one("R", "ABCDE", "A -> BCDE; BC -> ADE; D -> E"))
add("ex-all-three", "ladder", "Three arrows on three rungs", tables=one("R", "ABCDE", "AB -> CDE; D -> A; C -> E"))
add("ex-better", "compare", "The chain is cut", tables=[T("old", "ABC", "A -> B; B -> C"), T("AB", "AB", "A -> B"), T("BC", "BC", "B -> C")])
add("ex-no-gain", "compare", "A cut that repairs nothing", tables=[T("old", "ABCD", "AB -> C; B -> D"), T("ABD", "ABD", "B -> D"), T("ABC", "ABC", "AB -> C")])
add("ex-all-prime", "rings", "Only prime attributes", items=[T("AB→C, C→A", "ABC", "AB -> C; C -> A"), T("A→B, B→C, C→A", "ABC", "A -> B; B -> C; C -> A"), T("no arrow", "ABC", "")])
add("ex-single-key", "rings", "Only one key", items=[T("A→B, B→C", "ABC", "A -> B; B -> C"), T("A→BC", "ABC", "A -> BC")])

# ── lossless-join ───────────────────────────────────────────────────────────
ENR = dict(name="stay", cols=["roll", "dept", "room"], key=["roll"], rows=[[1, "CS", "R1"], [2, "CS", "R2"], [4, "ME", "R3"]])
add("two-ways", "rejoin", "Two ways to cut", "Cut on roll first, then on dept.", cases=[
    dict(name="Share roll", table=ENR, parts=[dict(name="part 1", cols=["roll", "dept"]), dict(name="part 2", cols=["roll", "room"])]),
    dict(name="Share dept", table=ENR, parts=[dict(name="part 1", cols=["roll", "dept"]), dict(name="part 2", cols=["dept", "room"])])])
ABC = dict(name="r", cols=["A", "B", "C"], rows=[[1, 5, 7], [2, 5, 8], [3, 6, 8]])
add("common", "rejoin", "What do the parts share?", "Is the shared column a key of one part?", cases=[
    dict(name="AB, BC", table=ABC, parts=[dict(name="AB", cols=["A", "B"]), dict(name="BC", cols=["B", "C"])]),
    dict(name="AB, AC", table=ABC, parts=[dict(name="AB", cols=["A", "B"]), dict(name="AC", cols=["A", "C"])]),
    dict(name="A, BC", table=ABC, parts=[dict(name="A", cols=["A"]), dict(name="BC", cols=["B", "C"])])])
add("tableau", "chase", "Letters for what nobody knows", "An a is a value from the old table.", splits=[T("R", "ABCD", "A -> B; B -> C; C -> D", "AB", "BC", "CD")])
add("chase", "chase", "Chase it to the end", "The second split ends without a row of a's.", splits=[T("Lossless", "ABCDE", "A -> C; C -> D; B -> E", "ABE", "AC", "CD"), T("Lossy", "ABCD", "A -> B; C -> D", "AB", "BC", "CD")])
add("split-lab", "splitLab", "Your own split", "Parts with spaces between them. Then choose what to look at.", tries=[T("A chain", "ABC", "A -> B; B -> C"), T("Way back", "ABC", "AB -> C; C -> B")], parts=["AB BC", "AB AC", "AC BC"])
add("ex-share", "rejoin", "The shared column is a key", cases=[dict(name="R", table=dict(name="r", cols=["A", "B", "C"], rows=[[1, 4, 6], [1, 4, 7], [2, 4, 6]]), parts=[dict(name="AB", cols=["A", "B"]), dict(name="AC", cols=["A", "C"])])])
add("ex-none", "rejoin", "Nothing shared", cases=[dict(name="R", table=dict(name="r", cols=["A", "B", "C", "D"], rows=[[1, 2, 5, 6], [3, 4, 7, 8]]), parts=[dict(name="AB", cols=["A", "B"]), dict(name="CD", cols=["C", "D"])])])
add("ex-far-key", "lamps", "The key is seen by closure", splits=[T("R", "ABCDE", "C -> D; D -> E; AB -> C", "ABC", "CDE")])
add("ex-three", "chase", "Three parts on a chain", splits=[T("R", "ABCD", "A -> B; A -> C; C -> D", "AB", "AC", "CD")])
add("ex-chase-fails", "chase", "The chase gets stuck", splits=[T("R", "ABCD", "B -> C; D -> A", "AB", "BC", "CD")])
add("ex-b-meets-b", "chase", "Two b's become one", splits=[T("R", "ABCDE", "A -> B; B -> C; CD -> E; E -> C", "AD", "AB", "BDE", "CE")])

# ── dependency-preservation ─────────────────────────────────────────────────
add("sees", "preserved", "Each part sees its own arrows", "R2 has no arrow of the list inside. Does it see one all the same?", splits=[T("R", "ABC", "A -> B; B -> C; C -> A", "AB", "BC")])
add("preserved", "preserved", "Ask the parts in turn", "The set may go from one part to the next and back.", splits=[T("Kept", "ABCD", "A -> B; B -> C; C -> D; D -> A", "AB", "BC", "CD"), T("Lost", "ABCD", "AB -> CD; D -> B", "ACD", "BD")])
add("lamps", "lamps", "Three questions, three answers", "Move one attribute and see which answer changes.", splits=[T("AB, BC", "ABC", "A -> B; B -> C", "AB", "BC"), T("AB, AC", "ABC", "A -> B; B -> C", "AB", "AC"), T("AC, BC", "ABC", "A -> B; B -> C", "AC", "BC")])
add("ex-inside", "preserved", "All inside", splits=[T("R", "ABCD", "A -> BC; C -> D", "ABC", "CD")])
add("ex-around", "preserved", "Kept, but in no part", splits=[T("R", "ABC", "A -> B; B -> C; A -> C", "AB", "BC")])
add("ex-lost", "preserved", "The left side is torn apart", splits=[T("R", "ABCD", "AB -> C; C -> D; D -> A", "BC", "CD", "AD")])
add("ex-three-yes", "lamps", "Three times yes", splits=[T("R", "ABCD", "A -> BC; C -> D", "ABC", "CD")])
add("ex-lossy-kept", "lamps", "All rules kept, and useless", splits=[T("R", "ABCD", "A -> B; C -> D", "AB", "CD")])
add("ex-not-bcnf", "lamps", "Good, but not BCNF", splits=[T("R", "ABCD", "AB -> C; C -> B; A -> D", "ABC", "AD")])

# ── decomposition ───────────────────────────────────────────────────────────
add("groups", "synthesis", "Tables grow out of the arrows", "Watch the last step: is a key inside?", tables=one("R", "ABCDE", "A -> BC; C -> D"))
add("tree", "bcnf", "Cut where BCNF breaks", "The name over a box is the arrow that breaks it.", tables=one("R", "ABCD", "A -> B; B -> C; C -> D"))
add("synthesis", "synthesis", "Four steps to 3NF", "The second table needs a key of its own.", tables=[T("Key inside", "ABCDE", "AB -> C; C -> D; C -> E"), T("Key missing", "ABCD", "A -> B; C -> D"), T("Table in table", "ABC", "AB -> C; C -> B")])
add("cuts", "bcnf", "Cut until nothing breaks", "In the third table the cut has a price.", tables=[T("Two cuts", "ABCDE", "AB -> C; C -> D; D -> E"), T("Half a key", "ABCD", "AB -> C; B -> D"), T("Way back", "ABC", "AB -> C; C -> B")])
add("tried", "tried", "All ways to cut one table", "No row will have three times yes.", wide=True, schema="ABC", fds="AB -> C; C -> B", splits=[["ABC"], ["AB", "AC"], ["AB", "BC"], ["AC", "BC"]])
add("build-lab", "buildLab", "Build tables from your own list", "Run both methods on the same list.", tries=[T("A chain", "ABCD", "A -> B; B -> C; C -> D"), T("Way back", "ABC", "AB -> C; C -> B"), T("Two islands", "ABCD", "A -> B; C -> D")])
add("ex-cover-first", "synthesis", "Why the cover comes first", tables=one("R", "ABC", "A -> B; B -> C; A -> C"))
add("ex-key-added", "synthesis", "A key table is added", tables=one("R", "ABCD", "A -> C; B -> D"))
add("ex-lies-inside", "synthesis", "One table lies in another", tables=one("R", "ABCD", "AB -> CD; D -> A"))
add("ex-one-cut", "bcnf", "One cut", tables=one("R", "ABCD", "A -> BCD; C -> D"))
add("ex-two-cuts", "bcnf", "Two cuts", tables=one("R", "ABCDE", "A -> B; C -> D"))
add("ex-price", "bcnf", "A cut with a price", tables=one("R", "ABCD", "ABC -> D; D -> A"))
add("ex-possible", "tried", "Here all three are possible", wide=True, schema="ABC", fds="A -> B; B -> C", splits=[["ABC"], ["AB", "AC"], ["AB", "BC"], ["AC", "BC"]])
add("ex-both-orders", "tried", "Two orders of cutting, and a third way", wide=True, schema="ABC", fds="A -> B; C -> B", splits=[["AB", "AC"], ["BC", "AC"], ["AB", "BC", "AC"]])

# ── multivalued ─────────────────────────────────────────────────────────────
CTB = dict(name="uses", cols=["course", "teacher", "book"], rows=[["C1", "Meera", "Korth"], ["C1", "Meera", "Date"], ["C1", "Kabir", "Korth"], ["C1", "Kabir", "Date"]])
add("swap", "swap", "Two rows swap their halves", "One row is missing in the second table.", cases=[
    dict(name="All pairs", table=CTB, x="course", y="teacher"), dict(name="One missing", table={**CTB, "rows": CTB["rows"][:3]}, x="course", y="teacher")])
add("product", "product", "Two lists that multiply", "Make both lists longer.", x=["course", "C1"], left=["teacher", ["Meera", "Kabir", "Arun"]], right=["book", ["Korth", "Date", "Navathe"]], m=2, n=3)
add("claims", "swap", "Try a claim on rows", "The first table keeps A →→ B, and A gives no single B.", cases=[
    dict(name="Only MVD", table=dict(name="r", cols=["A", "B", "C"], rows=[[1, 1, 1], [1, 1, 2], [1, 2, 1], [1, 2, 2]]), x="A", y="B"),
    dict(name="A → B", table=dict(name="r", cols=["A", "B", "C"], rows=[[1, 5, 1], [1, 5, 2], [2, 6, 1]]), x="A", y="B"),
    dict(name="Broken", table=dict(name="r", cols=["A", "B", "C"], rows=[[1, 1, 1], [1, 2, 2], [2, 1, 2]]), x="A", y="B")])
SPJ = dict(name="supply", cols=["shop", "part", "job"], rows=[["S1", "P1", "J2"], ["S1", "P2", "J1"], ["S2", "P1", "J1"], ["S1", "P1", "J1"]])
SHOP3 = [dict(name="sp", cols=["shop", "part"]), dict(name="pj", cols=["part", "job"]), dict(name="js", cols=["job", "shop"])]
add("fifth", "rejoin", "Two parts lie, three do not", "After the second join the false row is gone.", cases=[dict(name="Three parts", table=SPJ, parts=SHOP3, why="The third part does not have the false pair, so the false row finds no partner.")])
add("ex-fd-mvd", "swap", "An FD leaves nothing to swap", cases=[dict(name="r", table=dict(name="r", cols=["A", "B", "C"], rows=[[1, 5, 1], [1, 5, 2], [2, 6, 1]]), x="A", y="B")])
add("ex-missing", "swap", "Which row is missing?", cases=[dict(name="r", table=dict(name="r", cols=["A", "B", "C"], rows=[[1, 2, 7], [1, 3, 8], [1, 2, 8]]), x="A", y="B")])
add("ex-count", "product", "Three and three", x=["emp", "E1"], left=["skill", ["C", "Java", "SQL"]], right=["language", ["Hindi", "Tamil", "Urdu"]], m=3, n=3)
add("ex-5nf", "rejoin", "Three parts are still too few", cases=[dict(name="r", table={**SPJ, "rows": SPJ["rows"][:3]}, parts=SHOP3)])

# ── design-in-practice ──────────────────────────────────────────────────────
HOSTEL = ["roll", "name", "room", "block", "warden", "rent"]
HOSTEL_S = [dict(text="One line for each student", why="The roll number names the line. The student's name follows from it.", fd="roll -> name"), dict(text="A student has one room", why="The room follows from the roll number too.", fd="roll -> room"),
            dict(text="Several students share a room", why="So a room does not give a student. This sentence forbids an arrow, and that is just as useful."),
            dict(text="The room decides block and rent", why="Not the student. Two people in one room pay the same.", fd="room -> block, rent"), dict(text="Each block has one warden", why="The warden belongs to the block, not to the room.", fd="block -> warden")]
add("form", "describe", "From a paper form to tables", "Not every sentence becomes an arrow.", wide=True, attrs=HOSTEL, sentences=HOSTEL_S)
add("build", "synthesis", "The same list, by the method", "Three left sides make three tables.", wide=True, tables=one("hostel", ", ".join(HOSTEL), "; ".join(s["fd"] for s in HOSTEL_S if "fd" in s)))
add("mix", "mix", "When does a copy pay?", "Pull the point. Where does the cheaper line change?", reads=[6, 2], writes=[2, 14], share=90)
LIB = ["copy", "isbn", "title", "member", "due"]
add("library", "describe", "A library counter", "Which sentence gives no arrow?", wide=True, attrs=LIB, sentences=[dict(text="Each copy has a sticker with its number", why="The number tells which book it is.", fd="copy -> isbn"), dict(text="The ISBN names the title", why="All copies of a book share the title.", fd="isbn -> title"),
    dict(text="Two books may have one title", why="So the title does not give the ISBN."), dict(text="A copy is with one member at a time", why="The number of the copy gives the member and the day it is due.", fd="copy -> member, due")])
add("own", "own", "A copy, or not a copy?", ask="A bill stores the price of each item, though the item table has a price too. Which of these columns repeat a fact?", gaps=[
    dict(label="price paid, on the bill", options=["a copy", "a fact of its own"], is_="a fact of its own"), dict(label="item name, on the bill line", options=["a copy", "a fact of its own"], is_="a copy"), dict(label="total of the bill", options=["a copy", "a fact of its own"], is_="a copy")],
    clue="Change the item table tomorrow. Should the old bill change with it?", yes="Yes. The price on the day of sale is history. The name and the total can be worked out.", no="Ask what must happen to an old bill when the item table changes.")
for g in FIGS["own"]["gaps"]:
    g["is"] = g.pop("is_")
add("ex-exam", "describe", "An exam timetable", wide=True, attrs=["paper", "slot", "hall", "seats"], sentences=[dict(text="A paper is written in one slot", why="The paper gives the slot.", fd="paper -> slot"), dict(text="One paper may use several halls", why="So the paper does not give the hall."), dict(text="In one slot a hall has one paper", why="Slot and hall together give the paper.", fd="slot, hall -> paper"), dict(text="Every hall has a number of seats", why="That is a fact about the hall alone.", fd="hall -> seats")])
add("ex-rides", "describe", "A taxi app", wide=True, attrs=["ride", "driver", "car", "fare"], sentences=[dict(text="Each ride has one driver and one fare", why="The ride gives both.", fd="ride -> driver, fare"), dict(text="A driver uses one car", why="The car is a fact about the driver.", fd="driver -> car"), dict(text="A car may be shared by drivers", why="So the car does not give the driver.")])
add("ex-mix-read", "mix", "Mostly reading", reads=[5, 1], writes=[2, 10], share=80)
add("ex-mix-write", "mix", "Mostly writing", reads=[4, 1], writes=[2, 11], share=60)

# ── the big scene: one table from anomalies to its final form ───────────────
STORY = "roll, name, course_id, title, teacher, marks"
STORY_F = "roll -> name; course_id -> title, teacher; roll, course_id -> marks"
add("act-list", "atomic", "1. A list in a cell", table=dict(name="college", cols=["roll", "name", "course_id"], key=["roll"], rows=[[1, "Asha", ["C1", "C2"]], [2, "Ravi", "C1"], [5, "Divya", ["C1", "C2"]]]), col="course_id", key=["roll", "course_id"], ask="Who takes C2?", depends="roll -> name")
add("act-copies", "dependencies/repeats", "2. The copies", wide=True, table=WIDE, fds=["course_id -> title, teacher"])
add("act-keys", "partial", "3. Halves of the key", wide=True, tables=one("college", STORY, STORY_F))
add("act-ladder", "ladder", "4. The lowest rung", wide=True, tables=one("college", STORY, STORY_F))
add("act-build", "synthesis", "5. Three tables", wide=True, tables=one("college", STORY, STORY_F))
add("act-join", "dependencies/split", "6. Cut and joined", wide=True, table=WIDE, parts=[dict(name="enrolled", cols=["roll", "course_id", "marks"], key=["roll", "course_id"]), dict(name="course", cols=["course_id", "title", "teacher"], key=["course_id"])])
add("act-lamps", "lamps", "7. Three questions", wide=True, splits=[T("college", "roll, name, course_id, title, marks", "roll -> name; course_id -> title; roll, course_id -> marks", "roll, name", "course_id, title", "roll, course_id, marks")])
FIGS.scene("journey", "One table on its way to BCNF", ["act-list", "act-copies", "act-keys", "act-ladder", "act-build", "act-join", "act-lamps"], "Seven acts on the college table. Jump to any of them.")

if __name__ == "__main__":
    FIGS.write()
