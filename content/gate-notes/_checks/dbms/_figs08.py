"""The figures of chapter 8. Run `python3 content/gate-notes/_checks/dbms/_figs08.py` after a change."""
from _figs import Figures
from _lib_sheet import COLS, FDS, PARTS, ROWS, sheet

FIGS = Figures("08")


def add(name, view, title, hint=None, **k):
    FIGS.add(name, view if "/" in view else f"forms/{view}", title, hint, **k)


def one(name, schema, fds):
    return [dict(name=name, schema=schema, fds=fds)]


def T(name, schema, fds, *parts):
    return dict(name=name, schema=schema, fds=fds, **({"parts": list(parts)} if parts else {}))


# ── first-second-form ───────────────────────────────────────────────────────
BY = {}
for r in ROWS:
    BY.setdefault((r[3], r[4]), []).append(r[6])
LISTS = [[pid, name, trains if len(trains) > 1 else trains[0]] for (pid, name), trains in BY.items()]
add("list", "atomic", "A list in one cell", "Watch the key when the rows appear.", table=dict(name="passenger", cols=["pid", "pname", "train_no"], key=["pid"], rows=LISTS[:3]),
    col="train_no", key=["pid", "train_no"], ask="Who is on train 29205?", depends="pid -> pname")
SEAT = "train_no, seat_no -> class; train_no -> tname"
add("half", "partial", "Half of the key is enough", "Two attributes in the key: test each one alone.", wide=True, tables=one("seat", "train_no, seat_no, tname, class", SEAT))
SEATS = dict(name="seat", cols=["train_no", "seat_no", "tname", "class"], key=["train_no", "seat_no"], rows=[list(r) for r in dict.fromkeys((r[6], r[2], r[7], r[8]) for r in ROWS)][:6])
add("repair", "dependencies/split", "The half gets its own table", "The column that both tables share joins them again.", wide=True, table=SEATS,
    parts=[dict(name="seat", cols=["train_no", "seat_no", "class"], key=["train_no", "seat_no"]), dict(name="train", cols=["train_no", "tname"], key=["train_no"])],
    end="The name hangs on the whole key of its own table. Both tables are in 2NF.")
add("order", "atomic", "An order with a list of items", table=dict(name="orders", cols=["bill", "city", "item"], key=["bill"], rows=[[71, "Pune", ["pen", "ink"]], [72, "Surat", "pen"], [73, "Delhi", ["map", "pen"]]]),
    col="item", key=["bill", "item"], ask="How many orders have a pen?", depends="bill -> city")
add("parts", "partial", "Break every key in two", "In the second table a half gives something, and it is allowed.", tables=[T("One key", "ABCD", "AB -> C; B -> D"), T("Two keys", "ABCD", "AB -> CD; C -> A"), T("No half gives", "ABCD", "AB -> C; C -> D")])
add("new-key", "partial", "The same columns, another key", "Choose the second key. What does title hang on now?", wide=True, tables=[T("One shop", "isbn, title, shop, price", "isbn -> title, shop, price"), T("Many shops", "isbn, title, shop, price", "isbn -> title; isbn, shop -> price")])
add("ex-phones", "atomic", "Two phones in one cell", table=dict(name="person", cols=["id", "name", "phone"], key=["id"], rows=[[1, "Asha", ["98", "70"]], [2, "Ravi", "81"]]), col="phone", key=["id", "phone"], ask="Whose number is 70?", depends="id -> name")
add("ex-nested", "atomic", "Marks inside a cell", table=dict(name="result", cols=["roll", "year", "paper"], key=["roll"], rows=[[1, 2, ["DB", "CN"]], [2, 2, ["DB", "OS"]], [3, 3, "OS"]]), col="paper", key=["roll", "paper"], ask="How many took DB?", depends="roll -> year")
add("ex-prime-part", "partial", "A half gives a prime one", tables=one("R", "ABCD", "AB -> CD; D -> B"))
add("ex-goes-on", "partial", "The half goes further", tables=one("R", "ABCDE", "AB -> C; B -> D; D -> E"))
add("ex-single", "partial", "A key of one attribute", wide=True, tables=one("student", "roll, name, dept, building", "roll -> name, dept; dept -> building"))
add("ex-added", "partial", "One more column", wide=True, tables=[T("Before", "flight, from, to", "flight -> from, to"), T("With date", "flight, date, from, to, pilot", "flight -> from, to; flight, date -> pilot")])

# ── third-form ──────────────────────────────────────────────────────────────
OWNER = {**sheet("pnr", "pid", "pname", "phone", name="booking"), "rows": sheet("pnr", "pid", "pname", "phone")["rows"][:6]}
OWNER_F = "pnr -> pid; pid -> pname, phone"
add("chain", "hidden", "The phone is written again", "No half of a key is to blame: the key has no halves.", tables=[dict(name="booking", table=OWNER, fds=OWNER_F)])
add("two-gates", "gates", "Two gates", "One open gate is enough.", wide=True, tables=one("booking", "pnr, pid, pname, phone", OWNER_F))
add("repair-chain", "dependencies/split", "The chain is cut", "pid stays behind as the link.", wide=True, table=OWNER, parts=[dict(name="booking", cols=["pnr", "pid"], key=["pnr"]), dict(name="passenger", cols=["pid", "pname", "phone"], key=["pid"])],
    end="Each phone stands once. In both tables only keys give something.")
add("gates", "gates", "Every arrow needs an open gate", "Look at the second table: which gate lets C → A pass?", tables=[T("A chain", "ABC", "A -> B; B -> C"), T("A way back", "ABC", "AB -> C; C -> A"), T("Three arrows", "ABCD", "AB -> C; C -> D; D -> A")])
# The staff of the trains: not in railway.sql, because no table of ours is in 3NF and not in BCNF.
CREW = dict(name="crew", cols=["train_no", "duty", "member"], key=["train_no", "duty"], rows=[[29101, "tickets", "Sunil"], [29102, "tickets", "Sunil"], [29205, "tickets", "Farah"], [29101, "meals", "Leela"], [29102, "meals", "Leela"]])
DUTY = "train_no, duty -> member; member -> duty"
add("still", "hidden", "In 3NF, and still a copy", "Each member of the staff has one duty.", tables=[dict(name="crew", table=CREW, fds=DUTY)])
add("let-in", "gates", "The gate that let it in", "Switch to BCNF: the second gate is gone.", wide=True, tables=one("crew", "train_no, duty, member", DUTY), forms=["3NF", "BCNF"])
add("ex-chain", "gates", "A chain of two arrows", tables=one("R", "ABC", "A -> B; B -> C"))
add("ex-prime-saves", "gates", "Saved by the second gate", tables=one("R", "ABCD", "AB -> CD; D -> B"))
add("ex-count-copies", "hidden", "Which cells are copies?", tables=[dict(name="posted", table=dict(name="post", cols=["street", "city", "pin"], key=["street", "city"], rows=[["MG Road", "Pune", 411], ["Hill St", "Pune", 411], ["MG Road", "Surat", 395], ["Lake St", "Pune", 412]]), fds="street, city -> pin; pin -> city")])
add("ex-one-key", "gates", "With one key the forms agree", tables=one("R", "ABCD", "A -> BC; C -> D"), forms=["3NF", "BCNF"])

# ── bcnf ────────────────────────────────────────────────────────────────────
add("one-gate", "gates", "One gate is closed for good", "Compare the two tests.", wide=True, tables=one("crew", "train_no, duty, member", DUTY), forms=["BCNF", "3NF"])
add("cut-seat", "dependencies/split", "The copy disappears", "Two of the three rules are now easy to check. Which one is not?", table=CREW, parts=[dict(name="trained", cols=["member", "duty"], key=["member"]), dict(name="on_board", cols=["train_no", "member"], key=["train_no", "member"])],
    end="Each member's duty stands once. But “one member for a duty on a train” now needs both tables.")
add("strict", "gates", "Strict or not?", "Test each table for both forms.", tables=[T("Way back", "ABC", "AB -> C; C -> B"), T("Two keys", "ABCD", "A -> BCD; BC -> AD"), T("Two names", "ABCD", "A -> B; B -> A; AC -> D")], forms=["BCNF", "3NF"])
CLEAN = sheet("pnr", "train_no", "day", name="booking", only=lambda r: r["pnr"] < 4106)
add("nothing-left", "hidden", "Search a table in BCNF", "16 Jan stands there twice. Is that a copy?", tables=[dict(name="BCNF", table=CLEAN, fds="pnr -> train_no, day"), dict(name="Only 3NF", table=CREW, fds=DUTY)])
add("ex-equal", "gates", "Two names for a student", wide=True, tables=one("grade", "roll, name, course, grade", "roll -> name; name -> roll; roll, course -> grade"), forms=["BCNF", "3NF"])
add("ex-two-ok", "gates", "Two keys that share nothing", tables=one("R", "ABCD", "A -> BCD; BC -> AD"), forms=["BCNF"])
add("ex-bcnf-zero", "hidden", "Same value, no copy", tables=[dict(name="book", table=dict(name="book", cols=["isbn", "title", "price"], key=["isbn"], rows=[[11, "Optics", 300], [12, "Algebra", 300], [13, "Optics", 450]]), fds="isbn -> title, price")])
STOPS, MEALS = ["Jaipur", "Ajmer", "Abu Road"], ["Thali", "Biryani", "Tea"]
add("ex-lists", "product", "Copies that no arrow makes", x=["train", 29205], left=["stop", STOPS], right=["meal", MEALS], m=2, n=2)

# ── highest-form ────────────────────────────────────────────────────────────
add("ladder", "ladder", "Each arrow climbs a ladder", "The lowest rung that is taken is the answer.", wide=True, tables=one("ticket", "train_no, day, seat_no, pid, phone, class", "train_no, day, seat_no -> pid; pid -> phone; train_no, seat_no -> class"))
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
TWO = sheet("pnr", "train_no", "pid", name="booking", only=lambda r: r["pnr"] in (4101, 4104, 4107))
add("two-ways", "rejoin", "Two ways to cut", "Cut on pnr first, then on train_no.", cases=[
    dict(name="Share pnr", table=TWO, parts=[dict(name="part 1", cols=["pnr", "train_no"]), dict(name="part 2", cols=["pnr", "pid"])]),
    dict(name="Share train_no", table=TWO, parts=[dict(name="part 1", cols=["pnr", "train_no"]), dict(name="part 2", cols=["train_no", "pid"])])])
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
add("ex-chase-fails", "chase", "The chase gets stuck", splits=[T("R", "ABCD", "B -> C; D -> A", "AB", "BC", "CD")])
add("ex-b-meets-b", "chase", "Two b's become one", splits=[T("R", "ABCDE", "A -> B; B -> C; CD -> E; E -> C", "AD", "AB", "BDE", "CE")])

# ── dependency-preservation ─────────────────────────────────────────────────
add("sees", "preserved", "Each part sees its own arrows", "R2 has no arrow of the list inside. Does it see one all the same?", splits=[T("R", "ABC", "A -> B; B -> C; C -> A", "AB", "BC")])
add("preserved", "preserved", "Ask the parts in turn", "The set may go from one part to the next and back.", splits=[T("Kept", "ABCD", "A -> B; B -> C; C -> D; D -> A", "AB", "BC", "CD"), T("Lost", "ABCD", "AB -> CD; D -> B", "ACD", "BD")])
PRICE, PRICE_F = "train_no, seat_no, class, amount", "train_no, seat_no -> class; train_no, class -> amount"
add("lamps", "lamps", "Three questions, three answers", "Change the split and see which answer changes.", wide=True, splits=[T("Through the class", PRICE, PRICE_F, "train_no, seat_no, class", "train_no, class, amount"),
    T("Both with the seat", PRICE, PRICE_F, "train_no, seat_no, class", "train_no, seat_no, amount"), T("Through the amount", PRICE, PRICE_F, "train_no, seat_no, amount", "train_no, class, amount")])
add("ex-around", "preserved", "Kept, but in no part", splits=[T("R", "ABC", "A -> B; B -> C; A -> C", "AB", "BC")])
add("ex-lost", "preserved", "The left side is torn apart", splits=[T("R", "ABCD", "AB -> C; C -> D; D -> A", "BC", "CD", "AD")])
add("ex-lossy-kept", "lamps", "All rules kept, and useless", splits=[T("R", "ABCD", "A -> B; C -> D", "AB", "CD")])
add("ex-not-bcnf", "lamps", "Good, but not BCNF", splits=[T("R", "ABCD", "AB -> C; C -> B; A -> D", "ABC", "AD")])

# ── decomposition ───────────────────────────────────────────────────────────
FIVE, FIVE_F = "pnr, pid, pname, train_no, tname", "pnr -> pid, train_no; pid -> pname; train_no -> tname"
add("groups", "synthesis", "Tables grow out of the arrows", "Watch the last step: is a key inside?", wide=True, tables=one("ticket", FIVE, FIVE_F), names={"pnr, pid, train_no": "booking", "pid, pname": "passenger", "train_no, tname": "train"})
add("tree", "bcnf", "Cut where BCNF breaks", "The name over a box is the arrow that breaks it.", wide=True, tables=one("ticket", FIVE, FIVE_F))
add("synthesis", "synthesis", "Four steps to 3NF", "The second table needs a key of its own.", tables=[T("Key inside", "ABCDE", "AB -> C; C -> D; C -> E"), T("Key missing", "ABCD", "A -> B; C -> D"), T("Table in table", "ABC", "AB -> C; C -> B")])
add("cuts", "bcnf", "Cut until nothing breaks", "In the third table the cut has a price.", tables=[T("Two cuts", "ABCDE", "AB -> C; C -> D; D -> E"), T("Half a key", "ABCD", "AB -> C; B -> D"), T("Way back", "ABC", "AB -> C; C -> B")])
add("tried", "tried", "All ways to cut one table", "No row will have three times yes.", wide=True, schema="ABC", fds="AB -> C; C -> B", splits=[["ABC"], ["AB", "AC"], ["AB", "BC"], ["AC", "BC"]])
SHEET, FLAT = ", ".join(COLS), "pnr -> pid, train_no, day, seat_no; train_no, day, seat_no -> pnr; pid -> pname, phone; train_no -> tname; train_no, seat_no -> class; train_no, class -> amount"
assert FLAT == FDS
add("own-table", "normalise", "Your own table, worked through", "Write any dependencies, with letters or with names. Everything below is computed from them.", wide=True, tries=[dict(name="Booking sheet", fds=FLAT), dict(name="Letters", fds="AB -> C; C -> D; B -> E")], goals=[
    dict(ask="Write a table with three or more candidate keys.", why="In a circle each member can stand in for the next.", want="keys3", fds="A -> B; B -> C; C -> A"),
    dict(ask="Write a table that is in 2NF and not in 3NF.", why="The bad arrow starts outside every key and ends in a non-prime column.", want="second", fds="A -> B; B -> C"),
    dict(ask="Write a table where BCNF loses a dependency.", why="An arrow back into a key: the cut tears the key apart.", want="price", fds="AB -> C; C -> B")])
add("ex-cover-first", "synthesis", "Why the cover comes first", tables=one("R", "ABC", "A -> B; B -> C; A -> C"))
add("ex-key-added", "synthesis", "A key table is added", tables=one("R", "ABCD", "A -> C; B -> D"))
add("ex-lies-inside", "synthesis", "One table lies in another", tables=one("R", "ABCD", "AB -> CD; D -> A"))
add("ex-two-cuts", "bcnf", "Two cuts", tables=one("R", "ABCDE", "A -> B; C -> D"))
add("ex-price", "bcnf", "A cut with a price", tables=one("R", "ABCD", "ABC -> D; D -> A"))
add("ex-possible", "tried", "Here all three are possible", wide=True, schema="ABC", fds="A -> B; B -> C", splits=[["ABC"], ["AB", "AC"], ["AB", "BC"], ["AC", "BC"]])
add("ex-both-orders", "tried", "Two orders of cutting, and a third way", wide=True, schema="ABC", fds="A -> B; C -> B", splits=[["AB", "AC"], ["BC", "AC"], ["AB", "BC", "AC"]])

# ── multivalued ─────────────────────────────────────────────────────────────
OFFERS = dict(name="offers", cols=["train", "stop", "meal"], rows=[[29205, a, b] for a in STOPS[:2] for b in MEALS[:2]])
add("swap", "swap", "Two rows swap their halves", "One row is missing in the second table.", cases=[
    dict(name="All pairs", table=OFFERS, x="train", y="stop"), dict(name="One missing", table={**OFFERS, "rows": OFFERS["rows"][:3]}, x="train", y="stop")])
add("product", "product", "Two lists that multiply", "Make both lists longer.", x=["train", 29205], left=["stop", STOPS], right=["meal", MEALS], m=2, n=3)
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

# ── the big scene: one table from anomalies to its final form ───────────────
SAID = [dict(text="A ticket names a passenger, a train, a day and a seat", why="The number of the ticket gives all the others.", fd="pnr -> pid, train_no, day, seat_no"),
        dict(text="On one day a seat of a train is sold once", why="So these three together name the ticket: a second way to a row.", fd="train_no, day, seat_no -> pnr"),
        dict(text="A passenger has a name and a phone", why="The number of the passenger gives both.", fd="pid -> pname, phone"), dict(text="Two passengers may share a name", why="So the name does not give the passenger. A sentence can forbid an arrow."),
        dict(text="A train has one name", why="The number gives the name. The way back carries the same name, so there is no arrow back.", fd="train_no -> tname"),
        dict(text="A seat of a train belongs to one class", why="The seat number alone is not enough: every train has its own seats.", fd="train_no, seat_no -> class"),
        dict(text="In a train, each class has one fare", why="Not the ticket decides the fare, but the train and the class.", fd="train_no, class -> amount")]
assert "; ".join(x["fd"] for x in SAID if "fd" in x) == FLAT
NAMES = {", ".join(cols): name for name, cols in PARTS.items()}
add("act-words", "describe", "Sentences become arrows", wide=True, attrs=COLS, sentences=SAID)
TRIPS = sheet("pnr", "train_no", "tname", "pid", "pname")
add("act-copies", "dependencies/repeats", "The copies", wide=True, table=TRIPS, fds=["pid -> pname", "train_no -> tname"])
add("act-keys", "partial", "Parts of the key", wide=True, tables=one("booking_sheet", SHEET, FLAT))
add("act-ladder", "ladder", "The lowest rung", wide=True, tables=one("booking_sheet", SHEET, FLAT))
add("act-build", "synthesis", "Five tables", wide=True, tables=one("booking_sheet", SHEET, FLAT), names=NAMES)
add("act-join", "dependencies/split", "The rows move in", wide=True, table=TRIPS, parts=[dict(name="booking", cols=["pnr", "train_no", "pid"], key=["pnr"]), dict(name="train", cols=["train_no", "tname"], key=["train_no"]), dict(name="passenger", cols=["pid", "pname"], key=["pid"])], end="Each train and each passenger stands in one row. The numbers in booking lead there.")
add("act-lamps", "lamps", "Three questions", wide=True, splits=[T("booking_sheet", SHEET, FLAT, *(", ".join(c) for c in PARTS.values()))])
FIGS.scene("journey", "From spoken sentences to BCNF", ["act-words", "list", "act-copies", "act-keys", "act-ladder", "act-build", "act-join", "act-lamps"], "Eight acts on the booking sheet. Jump to any of them.")

if __name__ == "__main__":
    FIGS.write()
