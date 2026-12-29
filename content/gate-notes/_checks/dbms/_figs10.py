"""The figures of chapter 10. Run `python3 content/gate-notes/_checks/dbms/_figs10.py` after a change."""
from _figs import Figures
from college import ROWS as COLLEGE
from railway import rows as rail

FIGS = Figures("10")
add = FIGS.add

# The booking file that runs through chapters 9 and 10, and the entries of its indexes: a key of 8 bytes and a pointer of 8.
BOOKINGS, RECORD, BLOCK, ENTRY = 4_000_000, 200, 4096, 16
FILE = [[r["pnr"], r["train_no"], r["pid"]] for r in rail("booking")][:8]       # pnr, train, passenger
SEATS = [[i + 1, r["train_no"], r["pid"], r["seat_no"]] for i, r in enumerate(rail("booking")[:8])]
PEOPLE = [[r["pid"], r["name"], r["city"]] for r in rail("passenger")]
ROWS = [list(r) for r in COLLEGE["student"]]            # roll, name, dept_id, year, cgpa
SHORT = [[r[0], r[1], r[3]] for r in ROWS]            # roll, name, year


def yn(b, k, **more):
    """A tree's rules: B-tree or B+ tree, the most children, and what a book does differently."""
    return dict(type=b, order=k, **more)


# ── index-kinds ─────────────────────────────────────────────────────────────
add("trains", "index/entries", "An index on the trains", "The index is sorted, whatever the order of the file.", fixed=True, rows=FILE, id=0, by=1, field="train", per=2, want=29205, sorted=False)
add("pnrs", "index/entries", "An index on the PNR", "Compare the arrows with those of the figure before.", fixed=True, rows=FILE, id=0, by=0, field="PNR", per=2, want=4105, sorted=True)
add("clustered", "index/entries", "Side by side, or crossing", "Change the order of the file and count the blocks again.", rows=FILE, id=0, by=1, field="train", per=2, want=29101, sorted=True)
KEYS12 = [4, 9, 13, 18, 25, 31, 36, 42, 50]
MIXED = [31, 4, 18, 50, 9, 36, 13, 42, 25]
add("strike", "index/strike", "From dense to sparse", "Look for 42 in the file that is not sorted.", keys=MIXED, per=3, find=25)
add("listed", "index/listed", "Which column is the index built on?", "Only one column runs sorted.", cols=["No.", "train", "passenger", "seat"], rows=SEATS, list=[3, 2, 6, 5, 1, 8, 4, 7], start="seat")

FARES = [[i + 1, r["train_no"], r["class"], r["amount"]] for i, r in enumerate(rail("fare"))]
TRAINS = [[i + 1, r["name"].split()[0], r["from_code"], r["departs"]] for i, r in enumerate(rail("train"))]
add("ex-same-name", "index/entries", "Two passengers called Ravi Kumar", fixed=True, rows=[r[:2] for r in PEOPLE], id=0, by=1, field="name", per=2, want="Ravi Kumar", sorted=False)
add("ex-one-city", "index/entries", "The passengers from Delhi", fixed=True, rows=[r[::2] for r in PEOPLE], id=0, by=1, field="city", per=2, want="Delhi", sorted=True)
add("ex-not-there", "index/strike", "A key between two entries", fixed=True, keys=MIXED, per=3, find=30)
add("ex-lost", "index/strike", "A key that gets lost", fixed=True, keys=MIXED, per=3, find=42, sorted=False)
add("ex-fares", "index/listed", "Seven fares", cols=["No.", "train", "class", "fare"], rows=FARES, list=[5, 2, 1, 4, 3, 7, 6], start="fare")
add("ex-trains", "index/listed", "Six trains", cols=["No.", "name", "from", "departs"], rows=TRAINS, list=[1, 5, 6, 2, 4, 3], start="departs")

# ── index-sizes ─────────────────────────────────────────────────────────────
add("levels", "index/levels", "An index of the index", "Type a key that is not there, for example 30.", keys=[3 * i for i in range(1, 19)], per=2, fan=3, find=39)
SIZES = dict(records=BOOKINGS, record=RECORD, block=BLOCK, entry=ENTRY)
add("pour", "index/pour", "Pour the entries into blocks", "Change the first level to dense.", kind="sparse", **SIZES)
add("ways", "index/ways", "Six ways to one record", "Set forty million records. Which rows hardly change?", **SIZES)
add("ask-blocks", "index/ask", "Your turn: blocks of an index", ask="12,000 records, 8 in a file block. The index is sparse, 40 entries fit in an index block. How many blocks do all levels have together?", clue="Who gets an entry: each record or each block?",
    label="Blocks", options=["38", "39", "308", "309"], what="index blocks", run="pour", data=dict(records=12000, record=100, block=800, entry=20, kind="sparse", fixed=True))
add("ex-dense", "index/pour", "A dense index", fixed=True, records=5000, record=64, block=512, entry=16, kind="dense")
add("ex-million", "index/pour", "A million records", fixed=True, records=1_000_000, record=100, block=1000, entry=10, kind="sparse")
add("ex-one-search", "index/levels", "One search, block by block", keys=[3 * i for i in range(1, 19)], per=2, fan=3, find=27)
add("ex-same", "index/ways", "Dense or sparse, the same way", fixed=True, records=1_000_000, record=100, block=1000, entry=10)

# ── b-trees ─────────────────────────────────────────────────────────────────
B4, B3 = yn("b", 4), yn("b", 3)
add("b-insert", "index/insert", "Keys drop into a B-tree", "Type your own keys. When does the tree get a new level?", rules=B4, tries=["10 20 30 40 50 60 70 80", "50 20 80 10 30 60 90 70 40", "5 15 25 35 45 55 65"])
add("b-search", "index/search", "One key in a B-tree", "Look for 40, then for 45.", rules=B4, start=[[40], [[20], [[10]], [[30]]], [[60, 80], [[50]], [[70]], [[90]]]], find=70)
add("b-node", "index/node", "A B-tree node is filled", "Make the key longer. What happens to the order?", form="b", block=128, key=10, ptr=6, rec=8)
add("bounds", "index/bounds", "The thinnest and the fattest tree", "Set order 100. How many keys do 4 levels hold at least?", order=3, high=3)
HALF = dict(key="half", label="The longer half", options=[["left", "longer half left", {}], ["right", "longer half right", dict(more="right")]])
add("b-splits", "index/insert", "Ten keys, order 4", "Put the longer half on the right and count again.", rules=B4, brief=True, tries=["1 2 3 4 5 6 7 8 9 10", "5 2 8 1 3 6 9 4 7 10"], compare=HALF)
add("b-after", "index/insert", "Two inserts into a tree", "Which nodes never change?", rules=B3, start=[[60], [[30], [[10, 20]], [[40, 50]]], [[80], [[70]], [[90]]]], tries=["45 25", "95 65", "5"])
add("ex-seven", "index/insert", "Seven keys, order 3", fixed=True, rules=B3, tries=["1 2 3 4 5 6 7"])
add("ex-order", "index/insert", "The same keys, another order", fixed=True, rules=B3, tries=["3 6 1 2 4 5 7"])
add("ex-room", "index/insert", "There is room", fixed=True, rules=B4, start=[[30, 60], [[10, 20]], [[40, 50]], [[70, 80]]], tries=["45"])
add("ex-which-middle", "index/insert", "Two middles", fixed=True, rules=B4, tries=["10 20 30 40"], compare=HALF)
add("ex-tiny", "index/node", "A tiny block", fixed=True, form="b", block=64, key=4, ptr=4, rec=4)
add("ex-head", "index/node", "480 bytes for keys and pointers", fixed=True, form="b", block=480, key=8, ptr=4, rec=8)
add("ex-two-levels", "index/bounds", "Order 4, two levels", fixed=True, order=4, high=2)
add("ex-hundred", "index/bounds", "Order 100, four levels", fixed=True, order=100, high=4)

add("b-lab", "index/lab", "Your tree, your keys", "The last operation is shown in every detail. Each node is one block on the disk.", wide=True, type="b", order=4, tries=["50 20 80 10 30 60 90 70 40 -20", "10 20 30 40 50 60 70 80", "5 15 25 35 45 55 ?45"], tasks=["many", "borrow", "lower"])

# ── b-tree-deletion ─────────────────────────────────────────────────────────
add("b-remove", "index/remove", "Borrow or merge?", "Follow the key that comes down and the one that goes up.", fixed=True, rules=B4, start=[[40], [[20], [[10]], [[30, 35]]], [[60, 80], [[50]], [[70]], [[90]]]], tries=["10"])
B5 = yn("b", 5)
LOW = [[40], [[20], [[10]], [[30]]], [[60], [[50]], [[70]]]]
LEND, MELT = [[30], [[10, 20]], [[40, 50, 60]]], [[30, 60], [[10, 20]], [[40, 50]], [[70, 80]]]
add("b-lower", "index/remove", "The merge runs up to the root", "How many nodes are left?", fixed=True, rules=B3, start=LOW, tries=["70"])
add("b-delete", "index/remove", "A larger tree, your deletes", "Delete 45, then try 45 and 40 together.", rules=B5, start=[[50], [[20, 35], [[5, 10, 15]], [[25, 30]], [[40, 45]]], [[70, 85], [[55, 60, 65]], [[75, 80]], [[90, 95]]]], tries=["45", "30", "75 80", "50"])
add("ex-lend", "index/remove", "The sibling lends", fixed=True, rules=B5, start=LEND, tries=["10"])
add("ex-melt", "index/remove", "Nobody can lend", fixed=True, rules=B5, start=MELT, tries=["50"])
add("ex-lower", "index/remove", "One key, one level less", fixed=True, rules=B3, start=LOW, tries=["10"])
add("ex-cost-room", "index/lab", "An insert without a split", fixed=True, type="b", order=4, tries=["10 20 30 40 50 60"])
add("ex-cost-borrow", "index/lab", "A delete that borrows", fixed=True, type="b", order=5, tries=["10 20 30 40 50 60 -10"])

# ── bplus-trees ─────────────────────────────────────────────────────────────
add("shapes", "index/shapes", "The same 15 keys in three trees", "Which tree reads the fewest blocks?", keys=[5 * i for i in range(1, 16)], order=5, leaf=4, find=55, wide=True)
add("inner", "index/node", "An inner node is filled", "Pointers and keys take turns.", form="inner", block=100, key=10, ptr=6, rec=8)
add("leaf", "index/node", "A leaf is filled", "The link to the next leaf comes first.", form="leaf", block=100, key=10, ptr=6, rec=8)
P43 = yn("b+", 4, leaf=3)
FULL = [[45], [[15, 30], [[5, 10]], [[15, 20, 25]], [[30, 40]]], [[60], [[45, 50, 55]], [[60, 70]]]]
add("full", "index/full", "How full is each node?", "The number under a node: keys it has, and places.", rules=P43, start=FULL)
add("bp-find", "index/search", "45 stands twice", "Look for 45, then for 30.", rules=P43, start=FULL, find=45)
add("bp-chain", "index/range", "Down once, then along the links", fixed=True, rules=P43, start=FULL, from_=15, to=40)
add("ex-inner-small", "index/node", "An inner node in 200 bytes", fixed=True, form="inner", block=200, key=12, ptr=8, rec=8)
add("ex-inner-head", "index/node", "1000 bytes after the header", fixed=True, form="inner", block=1000, key=16, ptr=8, rec=8)
add("ex-leaf-small", "index/node", "A leaf in 200 bytes", fixed=True, form="leaf", block=200, key=12, ptr=8, rec=8)
add("ex-leaf-long", "index/node", "A key of 26 bytes", "Make the key shorter.", form="leaf", block=1024, key=26, ptr=6, rec=8)
add("ex-why-room", "index/node", "A B-tree node in 4096 bytes", fixed=True, form="b", block=4096, key=8, ptr=8, rec=8)
add("ex-why-one", "index/search", "Early in one tree, late in the other", "Change the tree. Where does the search stop?", rules=B4, keys=list(range(10, 160, 10)), find=60, types=True)
add("ex-full-root", "index/full", "The thinnest tree of three levels", rules=P43, start=[[50], [[30], [[10, 20]], [[30, 40]]], [[70], [[50, 60]], [[70, 80]]]])
add("ex-full-find", "index/full", "One node is too empty", rules=P43, start=[[50], [[20, 35], [[5, 10]], [[20, 25, 30]], [[35, 40]]], [[60], [[50]], [[60, 70]]]])

# ── bplus-search ────────────────────────────────────────────────────────────
add("grow", "index/grow", "How far do the levels reach?", "Set a hundred million keys.", records=BOOKINGS, leaf=255, fan=256)
add("signs", "index/signs", "One signpost for each new leaf", rules=P43, keys=[5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60])
add("range", "index/range", "Down once, then along", "Ask for 1 to 99.", rules=P43, start=FULL, from_=17, to=52)
add("early", "index/search", "Early in a B-tree, last in a B+ tree", "Look for 30 in both trees.", rules=B4, keys=[10, 20, 30, 40, 50, 60, 70], find=30, types=True)
add("bp-miss", "index/search", "A key that is not there", "Then try 40.", rules=P43, start=FULL, find=35)
add("pack", "index/pack", "Packed level by level", "Make the nodes as empty as allowed. Does the height change?", records=BOOKINGS, leaf=255, fan=256)
add("ex-levels-two", "index/pack", "Fifty thousand keys", fixed=True, records=50000, leaf=255, fan=256)
add("ex-levels-half", "index/pack", "The bookings, half full", fixed=True, how="half", records=BOOKINGS, leaf=255, fan=256)
add("ex-signs-six", "index/signs", "Seven keys, two signposts", rules=P43, keys=list(range(1, 8)))
add("ex-signs-split", "index/signs", "An inner node splits", rules=yn("b+", 3, leaf=2), keys=list(range(1, 9)))
add("ex-range-one", "index/range", "One leaf is enough", fixed=True, rules=P43, start=FULL, from_=46, to=52)
add("ex-range-low", "index/range", "From 5 to 28", fixed=True, rules=P43, start=FULL, from_=5, to=28)
add("ex-same-miss", "index/search", "35 is not in the B-tree", fixed=True, rules=B4, keys=[10, 20, 30, 40, 50, 60, 70], find=35)
add("ex-same-ghost", "index/search", "A signpost without a record", fixed=True, rules=P43, start=[[30], [[10, 20]], [[35, 40]]], find=30)

# ── bplus-insertion, bplus-deletion ─────────────────────────────────────────
add("insert", "index/insert", "Keys drop into a B+ tree", "Watch what is copied up and what is moved up.", wide=True, rules=P43, tries=["5 10 15 20 25 30 35 40 45 50", "50 10 40 20 30 60 5 25", "8 5 1 7 3 12 9 6"])
P32 = yn("b+", 3, leaf=2)
CUTS = dict(key="cut", label="Rule", options=[["left", "longer half left", {}], ["right", "longer half right", dict(more="right")], ["last", "left, last key goes up", dict(post="last")]])
add("orders", "index/insert", "The same keys, another order, another rule", "Count the leaf splits. Then take the next list, and the next rule.", rules=P32, brief=True, tries=["1 2 3 4 5 6 7 8", "8 7 6 5 4 3 2 1", "10 3 6 8 4 2 1"], compare=CUTS)
add("bp-copy", "index/insert", "The first split", fixed=True, rules=P43, tries=["10 20 30 40"])
add("bp-move", "index/insert", "The root is full as well", fixed=True, rules=P43, start=[[30, 50, 70], [[10, 20]], [[30, 40]], [[50, 60]], [[70, 80, 90]]], tries=["100"])
add("ex-ins-room", "index/insert", "Room in the leaf", fixed=True, rules=P43, start=FULL, tries=["65"])
add("ex-ins-stop", "index/insert", "The parent has room", fixed=True, rules=P43, start=FULL, tries=["22"])
add("ex-split-up", "index/insert", "Rising keys", fixed=True, rules=P32, brief=True, tries=["1 2 3 4 5 6 7 8"])
add("ex-split-down", "index/insert", "Falling keys", fixed=True, rules=P32, brief=True, tries=["8 7 6 5 4 3 2 1"])
LENDS = yn("b+", 4, leaf=3, lend=True)
add("ex-fill-small", "index/insert", "The left neighbour takes a key", fixed=True, rules=LENDS, start=[[30], [[10, 20]], [[30, 40, 50]]], tries=["60"])
add("ex-fill-down", "index/insert", "Falling keys find no neighbour", fixed=True, rules=LENDS, tries=["80 70 60 50 40 30 20 10"])
add("lend", "index/insert", "A full leaf asks its neighbour", "Switch the rule and compare how full the leaves are.", rules=P43, tries=["10 20 30 40 5 50 60 70"], fixed=True, compare=dict(key="rule", label="A full leaf", options=[["split", "splits at once", {}], ["lend", "asks its left neighbour", dict(lend=True)]]))
add("bplus-lab", "index/lab", "Your B+ tree, your keys", "Each node is one block. Which operation writes the most blocks?", wide=True, type="b+", order=4, tries=["50 10 40 20 30 60 5 25", "5 10 15 20 25 30 35 40", "8 5 1 7 3 12 9 6 ?7"], tasks=["ghost", "borrow", "lower", "many"])
add("bp-ghost", "index/remove", "The signpost 45 stays", fixed=True, rules=P43, start=FULL, tries=["45"])
add("bp-lend", "index/remove", "The neighbour lends 25", fixed=True, rules=P43, start=FULL, tries=["40"])
add("ex-del-easy", "index/remove", "Enough keys are left", fixed=True, rules=P43, start=FULL, tries=["20"])
add("ex-del-merge", "index/remove", "Two leaves become one", fixed=True, rules=P43, start=[[30, 50], [[10, 20]], [[30, 40]], [[50, 60]]], tries=["40"])
add("ex-del-lower", "index/remove", "A merge on two levels", fixed=True, rules=P43, start=[[50], [[30], [[10, 20]], [[30, 40]]], [[70], [[50, 60]], [[70, 80]]]], tries=["10"])
add("ex-cost-insert", "index/lab", "An insert with room", fixed=True, type="b+", order=4, tries=["10 20 30 40 50"])
add("ex-cost-lend", "index/lab", "A delete with a loan", fixed=True, type="b+", order=4, tries=["10 20 30 40 50 -10"])
add("remove", "index/remove", "Borrow or merge?", "Try each list. Which one makes the tree lower?", rules=P43, start=FULL, tries=["10 5", "70 60", "30 40", "60 70 55 50"])

# ── hash-indexes ────────────────────────────────────────────────────────────
add("fixed", "index/fixed", "Buckets and overflow blocks", "Try the second list. Is this still fast?", buckets=4, size=2, tries=["12 7 21 9 30 5 17", "4 8 12 16 20 24 28"], find=17)
add("which", "index/which", "One question, two indexes", "Now ask for the range.", keys=[3, 8, 14, 17, 21, 26, 30, 35, 39, 44], buckets=4, size=4, order=4, leaf=3, find=26, range=[14, 26])
add("extendible", "index/extendible", "Extendible hashing", "Count the buckets that change when the directory doubles.", depth=1, size=2, tries=["4 7 12 1 8 3 16", "5 9 13 2 6 10"])
add("directory", "index/extendible", "A full bucket splits", "Which buckets change, and which stay?", fixed=True, depth=1, size=2, tries=["4 7 12 1 2"])
add("ex-which-chain", "index/fixed", "All in one bucket", fixed=True, buckets=4, size=2, tries=["4 8 12 16 20"], find=20)
add("ex-which-range", "index/which", "14 to 21 in both indexes", start="range", keys=[3, 8, 14, 17, 21, 26, 30, 35, 39, 44], buckets=4, size=4, order=4, leaf=3, find=17, range=[14, 21])
add("ex-depth-alone", "index/extendible", "One bucket splits alone", fixed=True, depth=1, size=2, tries=["4 7 12 1 2 5"])
add("ex-depth-same", "index/extendible", "Three keys, sixteen entries", fixed=True, depth=1, size=2, tries=["4 20 12"])

# ── choosing-indexes ────────────────────────────────────────────────────────
ENROLLED = [[r[0], r[1], r[2] if r[2] is not None else "–"] for r in COLLEGE["enrolled"]]
add("composite", "index/composite", "Sorted by two columns", "Now ask for a course alone.", cols=["roll", "course_id"], rows=[r[:2] for r in ENROLLED], asks=[dict(name="roll = 1", first=1), dict(name="roll = 5 AND course_id = 'C2'", first=5, second=["C2", "C2"]), dict(name="course_id = 'C1'", second=["C1", "C1"])])
add("cover", "index/cover", "Is the file needed at all?", "Ask for the name.", rows=[[r[0], r[1], r[3], r[4]] for r in ROWS], cols=["roll", "name", "year", "cgpa"], keep=[2, 3], id=0, first=2, per=2, asks=[dict(name="cgpa", inside=True), dict(name="name", inside=False)])
MAPS = [dict(id="cs", name="dept CS", bits="11001000"), dict(id="ee", name="dept EE", bits="00100100"), dict(id="me", name="dept ME", bits="00010010"), dict(id="y1", name="year 1", bits="00010001"), dict(id="y2", name="year 2", bits="11000100"), dict(id="y3", name="year 3", bits="00101010")]
add("bitmap", "index/bitmap", "Conditions as rows of bits", "The number over a column is the roll number.", names=[str(r[0]) for r in ROWS], maps=MAPS, asks=[dict(name="CS and year 2", a="cs", op="and", b="y2"), dict(name="EE or ME", a="ee", op="or", b="me"), dict(name="not year 3", a="y3", op="not")])

if __name__ == "__main__":
    FIGS.write()
