"""The figures of chapter 2. Run `python3 content/gate-notes/_checks/dbms/_figs02.py` after a change."""
from _figs import Figures
from _lib_er import ent, model, rel

FIGS = Figures("02")
add = FIGS.add


def node(id_, part, name, at, small):
    return {"id": id_, "part": part, "name": name, "at": list(at), "small": list(small)}


def line(a, b, label=None, **more):
    return {"a": a, "b": b, **({"label": label} if label else {}), **more}


def beat(title, why, result=None, **more):
    """One step of er/story: add, now, bad, gone are symbols, separated by blanks."""
    return {"title": title, "why": why, **({"result": result} if result else {}), **{k: v.split() if k in ("add", "now", "bad", "gone", "drop") else v for k, v in more.items()}}


def sheet(name, cols, rows, **marks):
    return {"name": name, "cols": cols.split(), "rows": rows, **{k: v if k == "id" or isinstance(v, list) else v.split() for k, v in marks.items()}}


def step(title, why, *tables, result=None):
    return {"title": title, "why": why, **({"result": result} if result else {}), "tables": list(tables)}


# ── entities-attributes ─────────────────────────────────────────────────────
add("first", "er/story", "From four students to one box", model=model(ent("Student", "roll", "name year")), steps=[
    beat("One box for all of them", "Asha, Ravi, Nisha and Omar are four entities. The rectangle stands for the kind of thing: the entity set.", add="Student"),
    beat("What do we know about each?", "Every student has a name and is in some year. An oval holds the name of such a property, not a value.", add="Student-name Student-year"),
    beat("What tells them apart?", "Two students may be called Ravi. No two have the same roll number, so it is the key, and it is underlined.", add="Student-roll", result="key: roll"),
])
CARD = [node("s", "entity", "Student", (2, 1), (1, 2)), node("roll", "key", "roll", (0.8, 1), (0, 2)), node("name", "attr", "name", (1.4, 0), (0.45, 1)), node("first", "attr", "first", (0.7, -1), (0, 0)), node("last", "attr", "last", (1.7, -1), (0.95, 0)),
        node("phone", "multi", "phone", (3, 0), (1.75, 1)), node("born", "attr", "born", (3.2, 1), (2, 2)), node("age", "derived", "age", (2, 2), (1, 3))]
CLINES = [line("s", x) for x in ("roll", "name", "phone", "born", "age")] + [line("name", "first"), line("name", "last")]
add("card", "er/story", "A student card, taken apart", "Four kinds of ovals. Say the reason before you go on.", nodes=CARD, links=CLINES, steps=[
    beat("One value, no parts", "A roll number is one number for each student: simple and single-valued. It is also the key.", add="s roll"),
    beat("One value with parts", "The name splits into first and last name. The big oval holds the smaller ones: a composite attribute.", add="name first last"),
    beat("Several values", "Asha has two phones. The double oval says that one student may have many values: multivalued.", add="phone"),
    beat("Stored or worked out?", "The date of birth is stored. The age follows from it and from today’s date: a derived attribute, drawn dashed.", add="born age", result="age is not stored"),
])
add("kind", "intro/sort", "Your turn: which oval is it?", ask="Which kind of attribute is it for a car?", options=["simple", "composite", "multivalued", "derived"], items=[
    {"name": "number plate", "is": "simple", "why": "one value, and nobody asks for a part of it."},
    {"name": "colours (red and white)", "is": "multivalued", "why": "one car, two values of the same sort."},
    {"name": "engine (power, fuel)", "is": "composite", "why": "one engine with two different parts."},
    {"name": "years since it was built", "is": "derived", "why": "it follows from the year of building."},
])
add("ex-two-homes", "er/story", "Two addresses", nodes=[node("p", "entity", "Person", (0, 1), (1, 0)), node("addr", "multi", "address", (1.5, 1), (1, 1)), node("street", "attr", "street", (3, 0), (0, 2)), node("city", "attr", "city", (3, 1), (1, 2)), node("pin", "attr", "pin", (3, 2), (2, 2))],
    links=[line("p", "addr"), line("addr", "street"), line("addr", "city"), line("addr", "pin")], steps=[
    beat("An address has parts", "Street, city and pin code are different things. So the oval has children.", add="p addr street city pin", nodes={"addr": {"part": "attr"}}, result="composite"),
    beat("And a person may have two", "One at home, one at college. Each of them has the same three parts, so the oval gets a double border.", now="addr", nodes={"addr": {"part": "multi"}}, result="composite and multivalued"),
])
add("ex-birthday", "intro/rows", "The age that was stored", steps=[
    step("The age is typed in", "Asha was born in March 2006. In January 2026 the clerk writes 19.", sheet("student", "name born age", [["Asha", "2006-03", 19]], now="Asha.age")),
    step("March goes by", "Nobody changed the row. The date is still right, the age is not.", sheet("student", "name born age", [["Asha", "2006-03", 19]], bad="Asha.age"), result="19, but Asha is 20"),
    step("Do not store it", "The date stays. Whoever asks for the age gets it worked out from today’s date.", sheet("student", "name born", [["Asha", "2006-03"]], now="Asha.born"), result="20"),
])
add("ex-one-cell", "intro/rows", "Two phones in one cell", steps=[
    step("The diagram allows it", "In the ER model one student may have two phones. Someone writes both into one cell.", sheet("student", "roll name phone", [[1, "Asha", "94, 98"], [2, "Ravi", "77"]], bad="1.phone")),
    step("Whose phone is 98?", "The program compares 98 with the text “94, 98”. They are not equal.", sheet("student", "roll name phone", [[1, "Asha", "94, 98"], [2, "Ravi", "77"]], bad="1.phone"), result="nobody? wrong"),
    step("One value in each cell", "A table of its own holds one row for each phone. This is what the relational model asks for.", sheet("student", "roll name", [[1, "Asha"], [2, "Ravi"]]), sheet("phone", "roll phone", [[1, "94"], [1, "98"], [2, "77"]], ids=["a", "b", "c"], now="b"), result="roll 1"),
])
LIB = model(ent("Author", "aid", "name"), ent("Book", "isbn", "title"), ent("Member", "mid", multi=["phone"]), rel("writes", "Author", "Book", "M:N"), rel("borrows", "Book", "Member", "M:N", attrs=["day"]))
add("words", "er/story", "Sentences become a diagram", "Nouns that we keep facts about become boxes, verbs between them become diamonds.", wide=True, model=LIB,
    lines=["Authors write books.", "Members borrow books, each on a certain day.", "A book has a title, a member has phones."], steps=[
    beat("Two nouns", "Authors and books: we want to store something about each of them, and each can be told apart.", read=0, add="Author Book Author-aid Author-name Book-isbn"),
    beat("The verb between them", "“Write” joins two boxes, so it is a diamond. It has no box of its own.", read=0, add="writes"),
    beat("A new noun and a verb", "Members are new. Books are there already: one box, however often the word is used.", read=1, add="Member Member-mid borrows"),
    beat("On a certain day", "The day belongs to the borrowing, not to the book and not to the member. So its oval hangs on the diamond.", read=1, add="borrows-day"),
    beat("Nouns that are only a value", "Nobody stores facts about a title. It describes a book, so it is an oval. So is a phone, with a double border.", read=2, add="Book-title Member-phone", result="3 entity sets, 2 relationship sets"),
])
add("ex-city", "er/story", "The city gets facts of its own", model=model(ent("Student", "roll", "name city"), ent("City", "cname", "state pin"), rel("lives_in", "Student", "City", "N:1")), steps=[
    beat("A city as an oval", "As long as only its name is needed, the city is a property of the student.", add="Student Student-roll Student-name Student-city"),
    beat("Now its state is needed", "The state is a fact about the city, not about the student. An oval cannot have a property of another thing.", now="Student-city", bad="Student-city"),
    beat("So the city becomes a box", "It has a name, a state and a pin code. The students are joined to it by a relationship.", add="City City-cname City-state City-pin lives-in", nodes={"Student-city": {"tone": "gone"}}, result="attribute turned into an entity"),
])
add("ex-check", "er/story", "A diagram against its text", nodes=[node("d", "entity", "Doctor", (0, 0), (0, 0)), node("t", "rel", "treats", (1.5, 0), (1, 0.8)), node("p", "entity", "Patient", (3, 0), (2, 0)), node("w", "entity", "Ward", (3, 1.6), (2, 2)), node("l", "rel", "lies in", (0, 1.6), (0, 2))],
    links=[line("d", "t"), line("p", "t"), line("d", "l"), line("w", "l")], lines=["Doctors treat patients.", "Patients lie in wards."], steps=[
    beat("First sentence", "Doctor and Patient are boxes, and “treats” joins exactly these two.", read=0, now="d t p"),
    beat("Second sentence", "“Lie in” should join Patient and Ward. Here it is tied to Doctor.", read=1, bad="l", now="w p", result="the diagram is wrong"),
])

# ── relationships ───────────────────────────────────────────────────────────
WORKS = [node("t", "entity", "Teacher", (0, 0), (0, 0)), node("w", "rel", "works in", (1.5, 0), (0, 1)), node("d", "entity", "Department", (3, 0), (0, 2))]
add("notations", "er/story", "One rule, four ways to write it", "A teacher works in exactly one department. A department may have many teachers, or none yet.", nodes=WORKS, links=[line("t", "w"), line("d", "w"), line("t", "d", hidden=True, feet=["0..N", "1..1"])], steps=[
    beat("Chen: letters and double lines", "N teachers, 1 department. The double line at Teacher says: every teacher takes part.", add="t w d", links={"t>w": {"label": "N", "total": True}, "d>w": {"label": "1"}}),
    beat("Arrows", "The arrowhead points at the “one” side. Exam papers often draw it like this.", links={"t>w": {"label": "", "total": True}, "d>w": {"label": "", "arrow": True}}),
    beat("(min, max)", "Now the pair stands next to the thing it counts: each teacher is in 1 to 1, each department in 0 to N.", links={"t>w": {"label": "(1,1)", "total": False}, "d>w": {"label": "(0,N)", "arrow": False}}, result="the numbers changed sides"),
    beat("Crow’s feet", "The diamond is gone. At each end the outer mark is the most, the inner one the least: many or none here, exactly one there.", drop="w", links={"t>d": {"hidden": False}}, result="as in most design tools"),
])
TD = dict(left=["Meera", "Arun", "Leela"], right=["CS", "EE", "ME"], names=["teacher", "department"])
add("ratio", "er/ratio", "Which line breaks the rule?", "Try all four ratios. Then type lines of your own, such as Meera-CS.", wide=True, ratio="N:1", ask="ratio", pairs=[["Meera", "CS"], ["Arun", "CS"], ["Leela", "EE"], ["Arun", "EE"]], tries=["Meera-CS, Arun-EE, Leela-ME", "Meera-CS, Meera-EE, Meera-ME"], **TD)
add("part", "er/ratio", "Who must have a line?", "The lines stay the same. Switch on who must take part.", ratio="N:1", ask="part", part="left", pairs=[["Meera", "CS"], ["Arun", "CS"], ["Leela", "EE"]], **TD)
add("minmax", "er/count", "Read (min, max) from the lines", "Count at every dot. Then change the lines.", pairs=[["Meera", "CS"], ["Arun", "CS"], ["Leela", "EE"]], tries=["Meera-CS, Arun-CS, Arun-EE", "Meera-CS, Arun-EE, Leela-ME"], **TD)
add("ex-most", "er/ratio", "As many lines as possible", ratio="N:1", ask="ratio", left=["s1", "s2", "s3", "s4"], right=["h1", "h2"], names=["student", "hostel"], pairs=[["s1", "h1"], ["s2", "h1"], ["s3", "h2"], ["s4", "h2"]])
add("ex-crowd", "er/count", "More teachers than rooms", left=["t1", "t2", "t3", "t4"], right=["r1", "r2", "r3"], names=["teacher", "room"], pairs=[["t1", "r1"], ["t2", "r2"], ["t3", "r3"], ["t4", "r1"]])
add("ex-heads", "er/count", "Heads of departments", left=["Meera", "Arun", "Leela"], right=["CS", "EE"], names=["teacher", "department"], pairs=[["Meera", "CS"], ["Leela", "EE"]])
add("ex-day-one", "er/ratio", "A new department", ratio="N:1", ask="part", part="right", left=["Meera", "Arun"], right=["CS", "CH"], names=["teacher", "department"], pairs=[["Meera", "CS"], ["Arun", "CS"]])
add("attach", "er/attach", "Where do the marks belong?", "Store the marks with the student, then with the course, then with the relationship.", wide=True, sides=["student", "course"], value="marks", facts=[["Asha", "C1", 88], ["Asha", "C2", 75], ["Ravi", "C1", 64]])
add("ex-since", "er/attach", "Since when?", sides=["teacher", "dept"], value="since", facts=[["Meera", "CS", 2015], ["Arun", "CS", 2019], ["Leela", "EE", 2017]])
add("ex-again", "intro/rows", "The same guest comes back", steps=[
    step("One stay, one row", "The pair (guest, room) is the key of the relationship.", sheet("stays", "guest room rent", [["Zoya", 12, 900]], ids=["a"], now="a")),
    step("Zoya comes again, same room", "The same pair a second time, with another rent. The pair may stand there only once.", sheet("stays", "guest room rent", [["Zoya", 12, 900], ["Zoya", 12, 1100]], ids=["a", "b"], bad="b"), result="the key is taken"),
    step("The stay becomes a thing", "Each stay gets a number, and has a guest, a room, a date and a rent.", sheet("stay", "no guest room day rent", [[1, "Zoya", 12, "3 May", 900], [2, "Zoya", 12, "9 June", 1100]], id="stays", ids=["a", "b"], now="a.no b.no"), result="both stays kept"),
])
add("ternary", "er/ternary", "Three at once, or three pairs?", "Compare the two sets of facts. Only one of them comes back unharmed.", wide=True, names=["teacher", "course", "book"], cases=[
    {"name": "A false fact", "facts": [["Meera", "DB", "Red"], ["Arun", "DB", "Blue"], ["Meera", "OS", "Blue"]]},
    {"name": "Lucky facts", "facts": [["Meera", "DB", "Red"], ["Arun", "OS", "Blue"]]},
])
add("ex-shops", "er/ternary", "Who delivers what where?", names=["seller", "part", "site"], cases=[{"name": "Deliveries", "facts": [["S1", "nut", "X"], ["S1", "bolt", "Y"], ["S2", "nut", "Y"], ["S1", "nut", "Y"]]}])
add("ex-slot", "er/ternary", "A free slot that is not free", names=["teacher", "room", "hour"], cases=[{"name": "Timetable", "facts": [["Arun", "R1", 9], ["Arun", "R2", 10], ["Leela", "R1", 10]]}])

# ── weak-entities ───────────────────────────────────────────────────────────
add("rooms", "intro/rows", "Room 101 in two hostels", steps=[
    step("Two rooms with one number", "Each hostel counts its own rooms from 101.", sheet("room", "number beds", [[101, 2], [101, 3], [102, 2]], ids=["a", "b", "c"], bad="a.number b.number"), result="number is no key"),
    step("Say the hostel too", "Ganga 101 and Yamuna 101 are different. The hostel’s key and the number together find one room.", sheet("room", "hostel number beds", [["Ganga", 101, 2], ["Yamuna", 101, 3], ["Yamuna", 102, 2]], ids=["a", "b", "c"], now="a.hostel a.number b.hostel b.number"), result="key: hostel, number"),
])
HR = model(ent("Hostel", "hname", "warden"), ent("Room", "number", "beds"), rel("has", "Hostel", "Room", "1:N", total="b", weak="Room"))
add("orphans", "intro/rows", "A hostel is pulled down", "Try to name each room before and after.", wide=True, steps=[
    step("Rooms have borrowed names", "To name a room you say the hostel and the number.", sheet("hostel", "hname warden", [["Ganga", "Leela"], ["Yamuna", "John"]]), sheet("room", "hname number beds", [["Ganga", 101, 2], ["Yamuna", 101, 3], ["Yamuna", 102, 2]], ids=["a", "b", "c"], seen="a.hname b.hname c.hname")),
    step("Yamuna is pulled down", "Its row goes. Two rooms have lost the first half of their name.", sheet("hostel", "hname warden", [["Ganga", "Leela"], ["Yamuna", "John"]], gone="Yamuna"), sheet("room", "hname number beds", [["Ganga", 101, 2], ["Yamuna", 101, 3], ["Yamuna", 102, 2]], ids=["a", "b", "c"], bad="b.hname c.hname")),
    step("The rooms go with it", "Without an owner nothing can say which 101 is meant. So a room must always have a hostel: total participation.", sheet("hostel", "hname warden", [["Ganga", "Leela"]]), sheet("room", "hname number beds", [["Ganga", 101, 2]], ids=["a"], done="a"), result="the weak side is total"),
    step("A hostel without rooms", "Kaveri is new and has no room yet. It has its own name, so nothing is wrong: the owner may be partial.", sheet("hostel", "hname warden", [["Ganga", "Leela"], ["Kaveri", "Arun"]], now="Kaveri"), sheet("room", "hname number beds", [["Ganga", 101, 2]], ids=["a"]), result="the owner side is free"),
])
add("double", "er/story", "A strong diagram turns weak", "Three symbols get a second border or a second line. Say why.", model=HR, steps=[
    beat("As if both were strong", "Hostel has the key hname. Room has number, underlined, as if it were a key.", now="Hostel Room", nodes={"Room": {"part": "entity"}, "Room-number": {"part": "key"}, "has": {"part": "rel"}}, links={"Room>has": {"total": False}}),
    beat("The number is only half a key", "101 is there twice. It gets a dashed underline: partial key, or discriminator.", now="Room-number", nodes={"Room-number": {"part": "partial"}}),
    beat("So the box is weak", "Room has no key of its own. Double rectangle.", now="Room", nodes={"Room": {"part": "weak"}}),
    beat("The diamond lends the key", "“has” leads to the owner whose key is borrowed: the identifying relationship. Double diamond.", now="has", nodes={"has": {"part": "idrel"}}),
    beat("Every room needs it", "Total participation: a double line on the side of Room. At Hostel the line stays single.", now="Room", links={"Room>has": {"total": True}}, result="key of Room: hname, number"),
])
add("symbols", "intro/sort", "Your turn: what does it stand for?", ask="What does the symbol stand for?", options=["weak entity set", "identifying relationship", "multivalued attribute", "partial key"], items=[
    {"name": "double diamond", "is": "identifying relationship", "why": "a diamond is a relationship, and double means that it lends a key."},
    {"name": "double oval", "is": "multivalued attribute", "why": "an oval is an attribute."},
    {"name": "double rectangle", "is": "weak entity set", "why": "a rectangle is an entity set."},
    {"name": "dashed underline", "is": "partial key", "why": "it is half of an underline, for half of a key."},
])
add("ex-lines", "er/story", "The lines of a bill", model=model(ent("Bill", "bno", "day"), ent("Line", "lno", "item price"), rel("contains", "Bill", "Line", "1:N", total="b", weak="Line")), steps=[
    beat("Line 1 is on every bill", "The line number starts again on each bill. Alone it finds nothing.", now="Line-lno"),
    beat("The bill lends its number", "Bill 77, line 1: now one line is meant.", now="Bill-bno contains Line-lno", result="key of Line: bno, lno"),
])
add("ex-childless", "er/ratio", "Employees and their children", ratio="1:N", ask="part", part="right", left=["Meera", "Arun", "John"], right=["Anu", "Dev", "Isha"], names=["employee", "child"], pairs=[["Meera", "Anu"], ["Meera", "Dev"], ["Arun", "Isha"]])
CHAIN = model(ent("Hostel", "hname"), ent("Room", "rno"), ent("Bed", "bno", "side"), rel("has", "Hostel", "Room", "1:N", total="b", weak="Room"), rel("holds", "Room", "Bed", "1:N", total="b", weak="Bed"))
add("ex-chain", "er/tables", "A key that grows", model=CHAIN)
add("ex-copy", "intro/rows", "Give it a number, and it is strong", steps=[
    step("Weak: the name is borrowed", "A copy of a book is found by ISBN and copy number.", sheet("copy", "isbn copyno shelf", [["978-1", 1, "A"], ["978-1", 2, "B"], ["978-2", 1, "A"]], ids=["a", "b", "c"], seen="a.isbn b.isbn c.isbn a.copyno b.copyno c.copyno")),
    step("Strong: a barcode on each copy", "Now one number finds the copy. The relationship to the book stays, but it no longer lends a key.", sheet("copy", "barcode isbn copyno shelf", [[5001, "978-1", 1, "A"], [5002, "978-1", 2, "B"], [5003, "978-2", 1, "A"]], ids=["a", "b", "c"], now="a.barcode b.barcode c.barcode"), result="key: barcode"),
])

# ── extended-er ─────────────────────────────────────────────────────────────
add("shared", "intro/rows", "Two lists with the same columns", steps=[
    step("Students and teachers", "Both have a name and a phone. Asha studies, and teaches the first year.", sheet("student", "id name phone cgpa", [["P1", "Asha", "94", 9.1], ["P2", "Omar", "77", 6.9]]), sheet("teacher", "id name phone salary", [["P1", "Asha", "94", 20000], ["P3", "Meera", "65", 90000]])),
    step("Asha gets a new phone", "It is changed in one list. The other list still has the old number.", sheet("student", "id name phone cgpa", [["P1", "Asha", "88", 9.1], ["P2", "Omar", "77", 6.9]], now="P1.phone"), sheet("teacher", "id name phone salary", [["P1", "Asha", "94", 20000], ["P3", "Meera", "65", 90000]], bad="P1.phone")),
    step("What they share goes up", "Name and phone belong to the person. Student and Teacher keep only what is their own.", sheet("person", "id name phone", [["P1", "Asha", "88"], ["P2", "Omar", "77"], ["P3", "Meera", "65"]], now="P1.phone"), sheet("student", "id cgpa", [["P1", 9.1], ["P2", 6.9]]), sheet("teacher", "id salary", [["P1", 20000], ["P3", 90000]]), result="one phone, once"),
])
add("triangle", "er/story", "The triangle ISA", "Read it as “is a”: a student is a person.", nodes=[node("p", "entity", "Person", (1, 0), (1, 0)), node("id", "key", "id", (0, 0), (0, 0)), node("name", "attr", "name", (2, 0), (2, 0)), node("isa", "isa", "ISA", (1, 1), (1, 1)), node("s", "entity", "Student", (0, 2), (0.2, 2)), node("t", "entity", "Teacher", (2, 2), (1.8, 2)), node("cgpa", "attr", "cgpa", (0, 3), (0.2, 3)), node("sal", "attr", "salary", (2, 3), (1.8, 3))],
    links=[line("p", "id"), line("p", "name"), line("p", "isa"), line("s", "isa"), line("t", "isa"), line("s", "cgpa"), line("t", "sal")], steps=[
    beat("What all share", "Every person has an id and a name.", add="p id name"),
    beat("Two kinds of persons", "Below the triangle stand the kinds. Each is a part of the set above.", add="isa s t"),
    beat("What only one kind has", "A CGPA is for students, a salary for teachers.", add="cgpa sal"),
    beat("What comes from above", "A student also has an id and a name, without drawing them again. This is called inheritance.", now="id name s", result="Student: id, name, cgpa"),
])
PEOPLE = [{"name": "Asha", "in": [True, True]}, {"name": "Omar", "in": [True, False]}, {"name": "Meera", "in": [False, True]}, {"name": "Kiran", "in": [False, False]}]
add("isa", "er/isa", "Who may stand where?", "Asha studies and teaches. Kiran is a guard. Try all four settings.", wide=True, whole="Person", kinds=["Student", "Teacher"], people=PEOPLE)
add("ex-accounts", "er/isa", "Savings or current", whole="Account", kinds=["Savings", "Current"], people=[{"name": "A1", "in": [True, False]}, {"name": "A2", "in": [False, True]}, {"name": "A3", "in": [True, False]}])
add("ex-overlap", "intro/rows", "At least how many in both?", steps=[
    step("Fill in the students", "7 of the 10 places are taken.", sheet("persons", "place student teacher", [[i, "x" if i <= 7 else "", ""] for i in range(1, 11)], now=" ".join(str(i) for i in range(1, 8)))),
    step("Put the teachers as far away as possible", "5 teachers. Three find a place without a student, two do not.", sheet("persons", "place student teacher", [[i, "x" if i <= 7 else "", "x" if i >= 6 else ""] for i in range(1, 11)], now="8 9 10", bad="6 7"), result="7 + 5 − 10 = 2 in both"),
])
GUIDE = [node("s", "entity", "Student", (0, 1), (1, 0)), node("w", "rel", "works on", (1.5, 1), (1, 1)), node("p", "entity", "Project", (3, 1), (1, 2)), node("g", "rel", "guides", (1.5, 2.4), (1, 3.4)), node("t", "entity", "Teacher", (3.6, 2.4), (1, 4.4))]
GLINKS = [line("s", "w", "M"), line("p", "w", "N"), line("w", "g"), line("t", "g", "1")]
add("aggregation", "er/story", "A guide for a piece of work", "A teacher guides one student on one project.", wide=True, nodes=GUIDE, links=GLINKS, steps=[
    beat("Students work on projects", "Asha works on the robot and on the app. Omar works on the robot.", add="s w p", result="3 pairs"),
    beat("Each pair gets a guide", "Meera guides Asha on the robot. Who guides the pair (Asha, app)? The guide belongs to the pair, not to Asha and not to the robot.", add="t"),
    beat("A diamond on a diamond?", "The plain ER model does not allow it: a line joins a diamond with a box.", add="g", bad="g w"),
    beat("A frame makes one thing", "The student, the project and their diamond are taken together and treated as one box. This is aggregation.", now="g", frames=[{"id": "f", "nodes": ["s", "w", "p"], "tone": "now"}], result="now “guides” joins two boxes"),
])
add("ex-no-guide", "intro/rows", "A pair without a guide", steps=[
    step("One diamond with three lines", "Each row needs a teacher.", sheet("work", "student project teacher", [["Asha", "robot", "Meera"], ["Asha", "app", None], ["Omar", "robot", "Arun"]], ids=["a", "b", "c"], bad="b.teacher"), result="who guides (Asha, app)?"),
    step("Aggregation keeps two lists", "The work is there from the first day. The guide comes when there is one.", sheet("works_on", "student project", [["Asha", "robot"], ["Asha", "app"], ["Omar", "robot"]], id="work", ids=["a", "b", "c"]), sheet("guides", "student project teacher", [["Asha", "robot", "Meera"], ["Omar", "robot", "Arun"]], ids=["a", "c"], now="a c"), result="nothing is empty"),
])
add("ex-frame-table", "er/story", "The frame has a key", nodes=GUIDE, links=GLINKS, steps=[
    beat("What finds the framed thing?", "The pair: the key of Student and the key of Project.", now="s p", frames=[{"id": "f", "nodes": ["s", "w", "p"]}], result="key: roll, pno"),
    beat("One guide for each pair", "The 1 stands at Teacher. So a row of “guides” is found by the pair alone, and the teacher is one more column.", now="g t", frames=[{"id": "f", "nodes": ["s", "w", "p"]}], result="guides: roll, pno, tid"),
])

# ── er-to-tables ────────────────────────────────────────────────────────────
T, D, S, C = ent("Teacher", "tid", "tname"), ent("Dept", "did", "building"), ent("Student", "roll", "name"), ent("Course", "cid", "title")
add("one-column", "intro/rows", "One more column", "Each teacher has one department. Where can it be written?", steps=[
    step("Two boxes, two tables", "Each entity set gives a table. The diamond is not stored yet.", sheet("Teacher", "tid tname", [["T1", "Meera"], ["T2", "Arun"], ["T3", "Leela"]]), sheet("Dept", "did building", [["CS", "Block A"], ["EE", "Block B"]])),
    step("Try the department’s table", "CS has two teachers. Two values do not fit into one cell.", sheet("Teacher", "tid tname", [["T1", "Meera"], ["T2", "Arun"], ["T3", "Leela"]]), sheet("Dept", "did building tid", [["CS", "Block A", "T1, T2"], ["EE", "Block B", "T3"]], bad="CS.tid"), result="more than one value"),
    step("Try the teacher’s table", "Every teacher has one department: one value for each cell. The key of the one side travels to the many side.", sheet("Teacher", "tid tname did", [["T1", "Meera", "CS"], ["T2", "Arun", "CS"], ["T3", "Leela", "EE"]], now="T1.did T2.did T3.did"), sheet("Dept", "did building", [["CS", "Block A"], ["EE", "Block B"]]), result="2 tables, nothing lost"),
])
add("place", "er/tables", "Where does the diamond go?", "Choose a ratio. Watch the diamond become a column or a table.", wide=True, cases=[
    {"name": "N : 1", "model": model(T, D, rel("works_in", "Teacher", "Dept", "N:1", total="a"))},
    {"name": "M : N", "model": model(S, C, rel("takes", "Student", "Course", "M:N", attrs=["marks"]))},
    {"name": "1 : 1", "model": model(T, D, rel("heads", "Teacher", "Dept", "1:1", total="b"))},
])
E = ent("Employee", "eid", "ename")
add("others", "er/tables", "Symbols with a border of their own", "Three diagrams. In each of them a key is carried along.", wide=True, cases=[
    {"name": "Weak entity set", "model": HR},
    {"name": "Several values", "model": model(ent("Student", "roll", "name", multi=["phone"]))},
    {"name": "Composite", "model": model(ent("Student", "roll", "name address", parts={"address": ["street", "city"]}, derived=["age"]))},
])
add("isa-tables", "er/isaTables", "Three ways to store a triangle", "The same four people. Which way loses somebody, and which has empty cells?", wide=True, whole="Person", key="id", attr="name", kinds=[{"name": "Student", "attr": "cgpa"}, {"name": "Teacher", "attr": "salary"}],
    people=[{"key": "P1", "attr": "Asha", "own": [9.1, 20000]}, {"key": "P2", "attr": "Omar", "own": [6.9, None]}, {"key": "P3", "attr": "Meera", "own": [None, 90000]}, {"key": "P4", "attr": "Kiran", "own": [None, None]}])
add("ex-boss", "er/tables", "A boss is an employee too", model=model(E, rel("reports_to", "Employee", "Employee", "N:1")))
add("ex-ticket", "er/tables", "A diamond with a date", model=model(ent("Member", "mid", "mname"), ent("Book", "isbn", "title"), rel("borrows", "Member", "Book", "M:N", attrs=["due"])))
add("ex-heads-table", "er/tables", "Which side takes the key?", model=model(T, D, rel("heads", "Teacher", "Dept", "1:1", total="b", attrs=["since"])))
add("ex-phones", "er/tables", "Phones and an address", model=model(ent("Clinic", "cno", "address", parts={"address": ["street", "city"]}, multi=["phone"])))
add("ex-weak-loan", "er/tables", "A weak box with two relationships", model=model(ent("Bill", "bno", "day"), ent("Line", "lno", "count"), ent("Item", "ino", "price"), rel("contains", "Bill", "Line", "1:N", total="b", weak="Line"), rel("of", "Line", "Item", "N:1", total="a")))

# ── fewest-tables ───────────────────────────────────────────────────────────
P, TR = "Passenger: pid*, name, phone", "Train: train_no*, name"
BOOKS = [P, TR, "Passenger M - books - N Train: day"]
SEATS = [TR, "weak Seat: seat_no*, class", "Train 1 - has = N Seat"]
PAIR = ["Ticket: pnr*, class", "Payment: pay_id*, amount", "Ticket 1 - pays = 1 Payment"]
add("lab", "er/build", "Your own diagram, turned into tables", "* marks the key, + several values, - a single and = a double line. The 1 and N stand as in the drawing.", wide=True,
    tries=[{"name": "A booking", "lines": BOOKS}, {"name": "Seats of a train", "lines": SEATS}, {"name": "Ticket and payment", "lines": PAIR}, {"name": "Station, train, run", "lines": [
        "Station: code*, city", TR, "weak Run: day*, seats_left", "Train N = starts_at - 1 Station", "Train 1 - runs = N Run"]}],
    goals=[
        {"ask": "“A booking” has 3 tables. A passenger may now book only one train. Change one letter, and 2 tables are enough.", "tables": 2, "entities": ["Passenger", "Train"], "rel": "books",
         "why": "Each passenger has at most one train, so the train number and the day fit into the passenger’s row.", "solution": {"diagram": [P, TR, "Passenger N - books - 1 Train: day"]}},
        {"ask": "A passenger has several phones. Mark phone, and see its table.", "table": {"name": "Passenger_phone", "key": ["pid", "phone"]},
         "why": "One cell holds one value. So each number gets a row, beside the passenger’s key.", "solution": {"diagram": [P + "+", TR, "Passenger M - books - N Train: day"]}},
        {"ask": "Every payment needs a ticket, but not every ticket is paid. Get 1 table out of the two.", "tables": 1, "entities": ["Ticket", "Payment"],
         "why": "Each payment fits into the row of its ticket. An unpaid ticket keeps empty cells there, so they must be allowed.", "solution": {"diagram": PAIR, "nulls": True}},
        {"ask": "Give a train coaches: Coach is weak, and its key has two columns.", "table": {"name": "Coach", "key": ["train_no", "coach_no"]},
         "why": "Coach B2 exists in many trains. Only with the train number does it name one coach.", "solution": {"diagram": [TR, "weak Coach: coach_no*, class", "Train 1 - has = N Coach"]}},
    ])
add("merge", "intro/rows", "Two tables folded into one", steps=[
    step("Each person has one passport", "And each passport one person: 1:1, both sides total.", sheet("person", "pid name", [[1, "Asha"], [2, "Omar"]]), sheet("passport", "pno until pid", [["Z7", 2030, 1], ["Z9", 2031, 2]])),
    step("Every row has exactly one partner", "So the two rows fit into one, and no cell is empty.", sheet("person", "pid name pno until", [[1, "Asha", "Z7", 2030], [2, "Omar", "Z9", 2031]], now="1 2"), result="1 table"),
    step("Now Kiran has no passport", "Two cells are empty. The table still has a key, but only pid: pno may be NULL.", sheet("person", "pid name pno until", [[1, "Asha", "Z7", 2030], [2, "Omar", "Z9", 2031], [3, "Kiran", None, None]], bad="3.pno 3.until"), result="one side partial: NULLs"),
    step("And a passport without a person", "A blank passport in the drawer. Its row has no pid, so neither column can be the key.", sheet("person", "pid name pno until", [[1, "Asha", "Z7", 2030], [2, "Omar", "Z9", 2031], [3, "Kiran", None, None], [None, None, "Z8", 2032]], ids=["1", "2", "3", "x"], bad="3 x"), result="both sides partial: 2 tables"),
])
FOLD = model(ent("Author", "aid", "aname"), ent("Book", "isbn", "title", multi=["topic"]), ent("Copy", "no", "shelf"), rel("writes", "Author", "Book", "M:N"), rel("has", "Book", "Copy", "1:N", total="b", weak="Copy"))
add("fold", "er/tables", "A library, symbol by symbol", "Guess the number of tables before you start.", wide=True, model=FOLD)
add("ex-two-between", "er/tables", "Two diamonds between two boxes", model=model(ent("Teacher", "tid", "tname"), ent("Course", "cid", "title"), rel("teaches", "Teacher", "Course", "1:N"), rel("likes", "Teacher", "Course", "M:N")))
add("ex-passport", "er/tables", "One to one, both sides total", model=model(ent("Person", "pid", "name"), ent("Passport", "pno", "until"), rel("holds", "Person", "Passport", "1:1", total="ab")))
add("ex-half", "er/tables", "One to one, one side total", cases=[
    {"name": "No empty cells", "model": model(T, D, rel("heads", "Teacher", "Dept", "1:1", total="b"))},
    {"name": "Empty cells allowed", "nulls": True, "model": model(T, D, rel("heads", "Teacher", "Dept", "1:1", total="b"))},
])
MIX = model(ent("Doctor", "did", "dname", multi=["degree"]), ent("Patient", "pid", "pname"), ent("Visit", "no", "day"), rel("treats", "Doctor", "Patient", "M:N"), rel("makes", "Patient", "Visit", "1:N", total="b", weak="Visit"))
add("ex-clinic", "er/tables", "A clinic with everything", model=MIX)
SHOP = model(ent("Seller", "sid", "sname"), ent("Item", "ino", "iname price"), ent("Rack", "rno", "place"), rel("sells", "Seller", "Item", "M:N"), rel("stands_on", "Item", "Rack", "N:1"))
add("columns", "er/tables", "The finished tables of a shop", "Stop at the end and hold each option against the tables.", wide=True, model=SHOP)
add("ex-option", "er/tables", "Which set is a table?", model=model(ent("X", "x1", "x2"), ent("Y", "y1", "y2"), rel("R", "X", "Y", "N:1")))
add("ex-weak-columns", "er/tables", "The table of a weak entity set", model=model(ent("Bank", "bcode", "city"), ent("Branch", "brno", "address"), rel("has", "Bank", "Branch", "1:N", total="b", weak="Branch")))

FIGS.scene("scene", "From sentences to tables", ["words", "double", "place", "fold"], "Four acts. Stop at any step and say what comes next.")

if __name__ == "__main__":
    FIGS.write()
