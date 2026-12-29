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
add("first", "er/story", "From eight passengers to one box", model=model(ent("Passenger", "pid", "name city")), steps=[
    beat("One box for all of them", "Asha, Ravi, Meera and the others are entities. The rectangle stands for the kind of thing: the entity set.", add="Passenger"),
    beat("What do we know about each?", "Every passenger has a name and lives in a city. An oval holds the name of such a property, not a value.", add="Passenger-name Passenger-city"),
    beat("What tells them apart?", "Two passengers are called Ravi Kumar. No two have the same number pid, so it is the key, and it is underlined.", add="Passenger-pid", result="key: pid"),
])
CARD = [node("s", "entity", "Passenger", (2, 1), (1, 2)), node("pid", "key", "pid", (0.8, 1), (0, 2)), node("name", "attr", "name", (1.4, 0), (0.45, 1)), node("first", "attr", "first", (0.7, -1), (0, 0)), node("last", "attr", "last", (1.7, -1), (0.95, 0)),
        node("phone", "multi", "phone", (3, 0), (1.75, 1)), node("born", "attr", "born", (3.2, 1), (2, 2)), node("age", "derived", "age", (2, 2), (1, 3))]
CLINES = [line("s", x) for x in ("pid", "name", "phone", "born", "age")] + [line("name", "first"), line("name", "last")]
add("card", "er/story", "A passenger’s form, taken apart", "Four kinds of ovals. Say the reason before you go on.", nodes=CARD, links=CLINES, steps=[
    beat("One value, no parts", "The number pid is one value for each passenger: simple and single-valued. It is also the key.", add="s pid"),
    beat("One value with parts", "The name splits into first and last name. The big oval holds the smaller ones: a composite attribute.", add="name first last"),
    beat("Several values", "Asha has two phones. The double oval says that one passenger may have many values: multivalued.", add="phone"),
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
TRIP = model(ent("Passenger", "pid", "name", multi=["phone"]), ent("Train", "train_no", "name"), ent("Station", "code", "city"), rel("books", "Passenger", "Train", "M:N", attrs=["day"]), rel("starts_at", "Train", "Station", "N:1", total="a"))
add("words", "er/story", "Sentences become a diagram", "Nouns that we keep facts about become boxes, verbs between them become diamonds.", wide=True, model=TRIP,
    lines=["Passengers book trains, each for a day.", "A train starts at a station.", "A passenger has a name and phones."], steps=[
    beat("Two nouns", "Passengers and trains: we want to store something about each of them, and each can be told apart.", read=0, add="Passenger Train Passenger-pid Train-train-no Train-name"),
    beat("The verb between them", "“Book” joins two boxes, so it is a diamond.", read=0, add="books"),
    beat("For a certain day", "The day belongs to the booking, not to the passenger and not to the train. So its oval hangs on the diamond.", read=0, add="books-day"),
    beat("A new noun and a verb", "The station is new. The train is there already: one box, however often the word is used.", read=1, add="Station Station-code Station-city starts-at"),
    beat("Nouns that are only a value", "Nobody stores facts about a name. It describes a passenger, so it is an oval. So is a phone, with a double border.", read=2, add="Passenger-name Passenger-phone", result="3 entity sets, 2 relationship sets"),
])
HOW = "* marks the key, + several values, ? worked out. Close to the drawing: Train N = starts_at - 1 Station."
add("own", "er/build", "Your own diagram, read aloud", HOW, wide=True, only="diagram", tries=[
    {"name": "Passenger", "lines": ["Passenger: pid*, name"]}, {"name": "A train and its stations", "lines": ["Train: train_no*, name", "Station: code*, city", "Train N = starts_at - 1 Station"]}],
    goals=[
        {"ask": "Give Passenger two phones and an age that is worked out.", "has": ["Passenger.phone+", "Passenger.age?"], "why": "Several values: a double oval. Worked out from the date of birth: a dashed one.", "solution": {"diagram": ["Passenger: pid*, name, phone+, age?"]}},
        {"ask": "The office now wants the platforms of each station. Write platforms where it belongs.", "has": ["Station.platforms", "Train"], "why": "It is a fact about a station, so it hangs there, and not on the train that stops at it.", "solution": {"diagram": ["Train: train_no*, name", "Station: code*, city, platforms", "Train N = starts_at - 1 Station"]}},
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
MAKES = [node("b", "entity", "Booking", (0, 0), (0, 0)), node("m", "rel", "made by", (1.5, 0), (0, 1)), node("p", "entity", "Passenger", (3, 0), (0, 2))]
add("notations", "er/story", "One rule, four ways to write it", "A booking has exactly one passenger. A passenger may have many bookings, or none yet.", nodes=MAKES, links=[line("b", "m"), line("p", "m"), line("b", "p", hidden=True, feet=["0..N", "1..1"])], steps=[
    beat("Chen: letters and double lines", "N bookings, 1 passenger. The double line at Booking says: every booking takes part.", add="b m p", links={"b>m": {"label": "N", "total": True}, "p>m": {"label": "1"}}),
    beat("Arrows", "The arrowhead points at the “one” side. Exam papers often draw it like this.", links={"b>m": {"label": "", "total": True}, "p>m": {"label": "", "arrow": True}}),
    beat("(min, max)", "Now the pair stands next to the thing it counts: each booking is in 1 to 1, each passenger in 0 to N.", links={"b>m": {"label": "(1,1)", "total": False}, "p>m": {"label": "(0,N)", "arrow": False}}, result="the numbers changed sides"),
    beat("Crow’s feet", "The diamond is gone. At each end the outer mark is the most, the inner one the least: many or none here, exactly one there.", drop="m", links={"b>p": {"hidden": False}}, result="as in most design tools"),
])
BP = dict(left=["4101", "4102", "4104"], right=["Asha", "Ravi", "Zoya"], names=["booking", "passenger"])
MADE = [["4101", "Asha"], ["4102", "Asha"], ["4104", "Ravi"]]
add("ratio", "er/ratio", "Which line breaks the rule?", "Try all four ratios. Then type lines of your own, such as 4101-Asha.", wide=True, ratio="N:1", ask="ratio", pairs=[*MADE, ["4102", "Ravi"]], tries=["4101-Asha, 4102-Ravi, 4104-Zoya", "4101-Asha, 4101-Ravi, 4101-Zoya"], **BP)
add("part", "er/ratio", "Who must have a line?", "The lines stay the same. Switch on who must take part.", ratio="N:1", ask="part", part="left", pairs=MADE, **BP)
add("minmax", "er/count", "Read (min, max) from the lines", "Count at every dot. Then change the lines.", pairs=MADE, tries=["4101-Asha, 4102-Asha, 4102-Ravi", "4101-Asha, 4102-Ravi, 4104-Zoya"], **BP)
add("own-lines", "er/build", "Set the letters, and hear the rule", "- is a single line, = a double line: everybody at this end takes part.", wide=True, only="diagram", tries=[
    {"name": "Bookings", "lines": ["Passenger: pid*, name", "Booking: pnr*, status", "Payment: pay_id*, amount", "Passenger N - makes - N Booking", "Booking 1 - pays - 1 Payment"]}],
    goals=[
        {"ask": "Every booking has exactly one passenger.", "has": ["Passenger 1 - makes = N Booking"], "why": "At most one: the 1 at Passenger. At least one: the double line at Booking.", "solution": {"diagram": ["Passenger: pid*, name", "Booking: pnr*, status", "Passenger 1 - makes = N Booking"]}},
        {"ask": "A booking can have several payments, even a refund, but no payment exists without a booking.", "has": ["Booking 1 - pays = N Payment"], "why": "The N stands at Payment, and so does the double line. A waiting booking may have no payment yet.", "solution": {"diagram": ["Booking: pnr*, status", "Payment: pay_id*, amount", "Booking 1 - pays = N Payment"]}},
    ])
add("ex-most", "er/ratio", "As many lines as possible", ratio="N:1", ask="ratio", left=["s1", "s2", "s3", "s4"], right=["h1", "h2"], names=["student", "hostel"], pairs=[["s1", "h1"], ["s2", "h1"], ["s3", "h2"], ["s4", "h2"]])
add("ex-crowd", "er/count", "More teachers than rooms", left=["t1", "t2", "t3", "t4"], right=["r1", "r2", "r3"], names=["teacher", "room"], pairs=[["t1", "r1"], ["t2", "r2"], ["t3", "r3"], ["t4", "r1"]])
add("ex-heads", "er/count", "Heads of departments", left=["Meera", "Arun", "Leela"], right=["CS", "EE"], names=["teacher", "department"], pairs=[["Meera", "CS"], ["Leela", "EE"]])
add("ex-day-one", "er/ratio", "A new department", ratio="N:1", ask="part", part="right", left=["Meera", "Arun"], right=["CS", "CH"], names=["teacher", "department"], pairs=[["Meera", "CS"], ["Arun", "CS"]])
add("attach", "er/attach", "Where does the seat belong?", "Store the seat with the passenger, then with the train, then with the relationship.", wide=True, sides=["passenger", "train"], value="seat", facts=[["Asha", 29101, "C1-12"], ["Asha", 29205, "B2-17"], ["Ravi", 29101, "C1-13"]])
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
add("rooms", "intro/rows", "Seat C1-12 in two trains", steps=[
    step("Two seats with one number", "Each train counts its own seats. The number alone finds two of them.", sheet("seat", "train_no seat_no class", [[29101, "C1-12", "CC"], [29102, "C1-12", "CC"], [29102, "C1-13", "CC"]], ids=["a", "b", "c"], bad="a.seat_no b.seat_no"), result="seat_no is no key"),
    step("Say the train too", "C1-12 of 29101 and C1-12 of 29102 are different seats. The train’s key and the seat number together find one.", sheet("seat", "train_no seat_no class", [[29101, "C1-12", "CC"], [29102, "C1-12", "CC"], [29102, "C1-13", "CC"]], ids=["a", "b", "c"], now="a.train_no a.seat_no b.train_no b.seat_no"), result="key: train_no, seat_no"),
])
HR = model(ent("Train", "train_no", "name"), ent("Seat", "seat_no", "class"), rel("has", "Train", "Seat", "1:N", total="b", weak="Seat"))
add("orphans", "intro/rows", "A train is taken out of service", "Try to name each seat before and after.", wide=True, steps=[
    step("Seats have borrowed names", "To name a seat you say the train and the seat number.", sheet("train", "train_no name", [[29101, "Aravalli Express"], [29102, "Aravalli Express"]]), sheet("seat", "train_no seat_no class", [[29101, "C1-12", "CC"], [29102, "C1-12", "CC"], [29102, "C1-13", "CC"]], ids=["a", "b", "c"], seen="a.train_no b.train_no c.train_no")),
    step("Train 29102 goes", "Its row is deleted. Two seats have lost the first half of their name.", sheet("train", "train_no name", [[29101, "Aravalli Express"], [29102, "Aravalli Express"]], gone="29102"), sheet("seat", "train_no seat_no class", [[29101, "C1-12", "CC"], [29102, "C1-12", "CC"], [29102, "C1-13", "CC"]], ids=["a", "b", "c"], bad="b.train_no c.train_no")),
    step("Its seats go with it", "Without a train nothing can say which C1-12 is meant. So a seat must always have a train: total participation.", sheet("train", "train_no name", [[29101, "Aravalli Express"]]), sheet("seat", "train_no seat_no class", [[29101, "C1-12", "CC"]], ids=["a"], done="a"), result="the weak side is total"),
    step("A train without seats", "Train 29500 is new, and its coaches are not chosen yet. It has its own number, so nothing is wrong: the owner may be partial.", sheet("train", "train_no name", [[29101, "Aravalli Express"], [29500, "City Circular"]], now="29500"), sheet("seat", "train_no seat_no class", [[29101, "C1-12", "CC"]], ids=["a"]), result="the owner side is free"),
])
add("double", "er/story", "A strong diagram turns weak", "Three symbols get a second border or a second line. Say why.", model=HR, steps=[
    beat("As if both were strong", "Train has the key train_no. Seat has seat_no, underlined, as if it were a key.", now="Train Seat", nodes={"Seat": {"part": "entity"}, "Seat-seat-no": {"part": "key"}, "has": {"part": "rel"}}, links={"Seat>has": {"total": False}}),
    beat("The number is only half a key", "C1-12 is there twice. It gets a dashed underline: partial key, or discriminator.", now="Seat-seat-no", nodes={"Seat-seat-no": {"part": "partial"}}),
    beat("So the box is weak", "Seat has no key of its own. Double rectangle.", now="Seat", nodes={"Seat": {"part": "weak"}}),
    beat("The diamond lends the key", "“has” leads to the owner whose key is borrowed: the identifying relationship. Double diamond.", now="has", nodes={"has": {"part": "idrel"}}),
    beat("Every seat needs it", "Total participation: a double line on the side of Seat. At Train the line stays single.", now="Seat", links={"Seat>has": {"total": True}}, result="key of Seat: train_no, seat_no"),
])

# ── the whole booking system: its diagram, and the tables of client/src/sql/data/railway.sql ──
SYSTEM = model(
    ent("Station", "code", "name city"), ent("Train", "train_no", "name departs"), ent("Passenger", "pid", "name phone city"), ent("Booking", "pnr", "status"), ent("Payment", "pay_id", "amount method"),
    ent("Fare", "class", "amount"), ent("Seat", "seat_no"), ent("Run", "day", "seats_left"),
    rel("sells", "Train", "Fare", "1:N", total="b", weak="Fare"), rel("has", "Train", "Seat", "1:N", total="b", weak="Seat"), rel("runs", "Train", "Run", "1:N", total="b", weak="Run"),
    rel("from", "Train", "Station", "N:1", total="a", **{"as": "from_code"}), rel("to", "Train", "Station", "N:1", total="a", **{"as": "to_code"}), rel("return", "Train", "Train", "N:1", **{"as": "return_no"}),
    rel("of class", "Seat", "Fare", "N:1", total="a", share=True), rel("made by", "Booking", "Passenger", "N:1", total="a"), rel("for", "Booking", "Run", "N:1", total="a", share=True),
    rel("sits in", "Booking", "Seat", "N:1", share=True), rel("pays", "Payment", "Booking", "N:1", total="a"))
PLACES = {  # symbol: its place on a wide stage, and on a phone
    "Station": ((0, 2), (1, 0)), "from": ((1, 1), (0, 1)), "to": ((1, 3), (2, 1)), "Train": ((2, 2), (1, 2)), "return": ((2, 4), (2, 2)),
    "sells": ((3, 0), (0, 3)), "has": ((3, 2), (1, 3)), "runs": ((3, 3), (2, 3)), "Fare": ((4, 0), (0, 4)), "Seat": ((4, 2), (1, 5)), "Run": ((4, 3), (2, 4)),
    "of class": ((4, 1), (0, 5)), "sits in": ((5, 2), (1, 6)), "for": ((5, 3), (2, 6)), "Booking": ((6, 2), (1, 7)),
    "made by": ((6, 1), (0, 8)), "Passenger": ((6, 0), (0, 9)), "pays": ((6, 3), (2, 8)), "Payment": ((6, 4), (2, 9))}


def system():
    weak = {r["weak"]: r["name"] for r in SYSTEM["rels"] if r.get("weak")}
    slug = lambda x: x.replace(" ", "-")  # noqa: E731
    boxes = [node(e["name"], "weak" if e["name"] in weak else "entity", e["name"], *PLACES[e["name"]]) for e in SYSTEM["entities"]]
    diamonds = [node(slug(r["name"]), "idrel" if r.get("weak") else "rel", r["name"], *PLACES[r["name"]]) for r in SYSTEM["rels"]]
    lines = [line(x["e"], slug(r["name"]), x["max"], **({"total": True} if x.get("total") else {}), **({"bend": -26 if k else 26} if r["name"] == "return" else {})) for r in SYSTEM["rels"] for k, x in enumerate(r["ends"])]
    return boxes + diamonds, lines


SN, SL = system()
add("system", "er/story", "The booking office, sentence by sentence", "Read each sentence first, and say which symbol it will add.", wide=True, nodes=SN, links=SL,
    lines=["A train goes from one station to another.", "Some trains have a return train.", "A train sells classes, each at its fare.", "Seat C1-12 is there in many trains.", "Each seat belongs to one class.", "A train runs on many days.", "A passenger makes bookings for a run.", "A booking gets a seat, or waits for one.", "A booking is paid, and may be refunded."], steps=[
    beat("Two boxes, two diamonds", "Station has a code, a name and a city, Train has a number, a name and a time. The same two boxes are joined twice, in two roles.", read=0, add="Station from to Train"),
    beat("A train and a train", "The return is a train as well, so both lines go to one box. It has at most one return, and some have none: single lines.", read=1, add="return"),
    beat("A class belongs to a train", "3A costs 1180 in one train and 1490 in another. So the class alone names no fare: Fare is weak.", read=2, add="sells Fare", result="key: train_no, class"),
    beat("A seat needs its train", "The number is the same in many trains. Seat is weak, too.", read=3, add="has Seat", result="key: train_no, seat_no"),
    beat("What a seat costs", "The price is not a fact about the seat. The seat has a class, and the class has the fare.", read=4, add="of-class"),
    beat("A train on one day", "The seats left are counted for each day. So the train on a day is a thing of its own, named by both.", read=5, add="runs Run", result="key: train_no, day"),
    beat("Is a booking a box?", "It has a number and a status, and payments will point at it. A diamond could not carry that, so Booking is a box.", read=6, add="Passenger made-by Booking for", result="key: pnr"),
    beat("The seat may be missing", "The line at Booking is single: a waiting booking has no seat yet.", read=7, add="sits-in"),
    beat("Several payments", "The fare, and later perhaps money back. Each payment belongs to exactly one booking.", read=8, add="pays Payment", result="8 entity sets, 11 relationship sets"),
])
add("eight", "er/system", "From the diagram to eight tables", "Say “table”, “column” or “nothing” before each step.", wide=True, model=SYSTEM, nodes=SN, links=SL, together=[
    {"symbols": ["Station", "Train", "Passenger", "Booking", "Payment"], "title": "Five strong boxes, five tables", "why": "Each has a key of its own. One row for each thing, one column for each property."},
    {"symbols": ["from", "to"], "title": "from and to: two columns", "why": "Each train has exactly one of both. Two diamonds go to one table, so the columns need two names: from_code and to_code."}])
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
B, P_ = ent("Booking", "pnr", "status"), ent("Passenger", "pid", "name")
T, D, S, C = ent("Teacher", "tid", "tname"), ent("Dept", "did", "building"), ent("Student", "roll", "name"), ent("Course", "cid", "title")
add("one-column", "intro/rows", "One more column", "Each booking has one passenger. Where can it be written?", steps=[
    step("Two boxes, two tables", "Each entity set gives a table. The diamond is not stored yet.", sheet("Booking", "pnr status", [[4101, "CNF"], [4102, "CNF"], [4104, "CNF"]]), sheet("Passenger", "pid name", [[1, "Asha"], [2, "Ravi"], [8, "Zoya"]])),
    step("Try the passenger’s table", "Asha has two bookings. Two values do not fit into one cell.", sheet("Booking", "pnr status", [[4101, "CNF"], [4102, "CNF"], [4104, "CNF"]]), sheet("Passenger", "pid name pnr", [[1, "Asha", "4101, 4102"], [2, "Ravi", 4104], [8, "Zoya", None]], bad="1.pnr"), result="does not fit"),
    step("Try the booking’s table", "Every booking has one passenger: one value for each cell. The key of the one side travels to the many side.", sheet("Booking", "pnr status pid", [[4101, "CNF", 1], [4102, "CNF", 1], [4104, "CNF", 2]], now="4101.pid 4102.pid 4104.pid"), sheet("Passenger", "pid name", [[1, "Asha"], [2, "Ravi"], [8, "Zoya"]]), result="a foreign key"),
])
add("place", "er/tables", "Where does the diamond go?", "Choose a ratio. Watch the diamond become a column or a table.", wide=True, cases=[
    {"name": "N : 1", "model": model(B, P_, rel("made_by", "Booking", "Passenger", "N:1", total="a"))},
    {"name": "M : N", "model": model(P_, ent("Train", "train_no", "departs"), rel("books", "Passenger", "Train", "M:N", attrs=["day"]))},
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
