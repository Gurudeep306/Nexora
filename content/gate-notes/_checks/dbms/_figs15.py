"""The figures of chapter 15. Run `python3 content/gate-notes/_checks/dbms/_figs15.py` after a change."""
import itertools

from _figs import Figures

FIGS = Figures("15")
add = FIGS.add

# ── distributed ─────────────────────────────────────────────────────────────
add("split", "beyond/split", "Cut it, or copy it", "Two machines can do two different things for you.", wide=True, table="student", cols=["roll", "name", "dept_id"])
KEYS = [12, 25, 31, 44, 58, 63, 77, 86, 94, 7, 39, 71]
add("place", "beyond/place", "Twelve keys, three machines", "Then switch the rule. What is good for one question is bad for the next.", wide=True, keys=KEYS, ends=[33, 66], more=[33, 66, 80], range=[35, 60])
add("ex-hot", "beyond/place", "Everybody writes to the last one", keys=[101, 102, 103, 104, 105, 106], ends=[40, 80], more=[40, 80, 103], range=[104, 106], rule="range", fixed=True)
add("ex-mod", "beyond/place", "From four machines to five", keys=[10, 11, 12, 13, 14, 15, 16, 17], ends=[11, 13, 15], more=[11, 13, 15, 16], range=[12, 13], rule="hash", fixed=True)
RING = [dict(id="M1", at=20), dict(id="M2", at=55), dict(id="M3", at=85)]
RING_KEYS = [5, 14, 28, 37, 49, 62, 74, 93]
add("circle", "beyond/circle", "Machines on a circle", "One joins, or one breaks: who notices it?", wide=True, machines=RING, keys=RING_KEYS, extra=dict(id="M4", at=40), dies="M2")
add("commit", "beyond/commit", "All or nobody", "Time runs down. Choose what goes wrong.", wide=True)
add("ex-no", "beyond/commit", "One machine says no", crash="no", fixed=True)
add("ex-late", "beyond/commit", "Asleep when the decision came", crash="after", fixed=True)
add("cut", "beyond/cut", "One seat, and a broken cable", "Choose what the machines shall do while the cable is broken.", wide=True)
add("quorum", "beyond/quorum", "Enough copies to be sure", "Set both to 1. Then find the smallest numbers that are safe.", wide=True, n=5, r=3, w=3)
add("ex-one-one", "beyond/quorum", "Fast, and perhaps old", n=3, r=1, w=1, fixed=True)
add("ex-two-two", "beyond/quorum", "Two and two of three", n=3, r=2, w=2, fixed=True)

# ── nosql ───────────────────────────────────────────────────────────────────
add("shapes", "beyond/shapes", "Two orders in five shapes", "The same three questions for each shape.", wide=True)
add("embed", "beyond/embed", "Inside, or apart?", "What does it cost to read, and what to change?", wide=True, orders=4)
FRIENDS = dict(nodes=[dict(id="Asha", at=[0, 1]), dict(id="Ravi", at=[1, 0]), dict(id="Nisha", at=[1, 2]), dict(id="Omar", at=[2, 0]), dict(id="Divya", at=[2, 1]), dict(id="Kiran", at=[2, 2]), dict(id="Zoya", at=[3, 1])],
               edges=[["Asha", "Ravi"], ["Asha", "Nisha"], ["Ravi", "Omar"], ["Ravi", "Divya"], ["Nisha", "Kiran"], ["Divya", "Zoya"]])
add("hops", "beyond/hops", "Friends of friends", "Every step follows the lines of the last ring.", wide=True, start="Asha", **FRIENDS)
add("ex-likes", "beyond/hops", "What else could Asha like?", start="Asha", nodes=[dict(id="Asha", at=[0, 1]), dict(id="Lamp", at=[1, 0]), dict(id="Pen", at=[1, 2]), dict(id="Ravi", at=[2, 1]), dict(id="Cup", at=[2, 2.2])],
    edges=[["Asha", "Lamp"], ["Asha", "Pen"], ["Pen", "Ravi"], ["Ravi", "Cup"]])
add("ex-profile", "beyond/embed", "An address that changes", orders=3, way="apart")
add("fits", "beyond/choose", "Your turn: which store?", wide=True, ask="Three programs look for a store. Which shape fits each of them best?", yes="Yes. Each time, the main question chose the shape.",
    clue="Look at the question that is asked most often. Is there one key? One whole thing? Or a path?",
    gaps=[
        dict(key="g0", label="Who is logged in? One long code is given, a million times a minute", options=["tables", "documents", "keys and values", "graph"], answer="keys and values", no={"tables": "It would work. But no join and no condition is ever needed here, only one key.", "documents": "Nobody asks for a part of the value. The simpler store is faster.", "graph": "There is no path to follow."}),
        dict(key="g1", label="Which accounts are linked to this one by up to six payments?", options=["tables", "documents", "keys and values", "graph"], answer="graph", no={"tables": "Six joins of a huge table with itself.", "documents": "A chain of payments does not end inside one document.", "keys and values": "The program would have to fetch and follow every link itself."}),
        dict(key="g2", label="Marks, fees and exams, and next year questions that nobody knows today", options=["tables", "documents", "keys and values", "graph"], answer="tables", no={"documents": "Good for the questions that are planned. For the others you join by hand.", "keys and values": "Then only questions by key are possible.", "graph": "Sums and lists over all rows are not its strength."}),
    ])

# ── lsm-and-columns ─────────────────────────────────────────────────────────
add("updates", "beyond/updates", "Eight changes on the disk", "Then write them at the end.", wide=True, blocks=8, per=4, keys=[21, 2, 30, 9, 13, 26, 5, 18])
WRITES = [[7, "a"], [3, "b"], [9, "c"], [3, "d"], [5, "e"], [8, "f"], [9, "×"], [1, "g"], [5, "h"], [4, "i"], [7, "j"]]
LSM = dict(size=3, files=2)
add("lsm", "beyond/lsm", "Where does a write go?", "Follow key 3: it is written twice.", wide=True, writes=WRITES[:9], **LSM)
add("lookup", "beyond/lookup", "Where is this key?", "Try 4, then 9, then 6, which never existed.", wide=True, key=3, from_=1, to=9, writes=WRITES, **LSM)
SMALL = dict(writes=[[2, "a"], [6, "b"], [2, "c"], [4, "d"], [6, "×"], [1, "e"]], size=2, files=2)
add("ex-lsm", "beyond/lsm", "Six changes, two in memory", **SMALL)
OLD = dict(writes=[[5, "a"], [2, "b"], [5, "×"], [8, "c"]], size=2, files=3)
add("ex-tomb", "beyond/lookup", "A deleted key", key=5, from_=1, to=9, **OLD)
SALES = [[1, "Pune", "Pen", 20], [2, "Agra", "Lamp", 90], [3, "Pune", "Pen", 30], [4, "Agra", "Pen", 10], [5, "Pune", "Lamp", 80], [6, "Pune", "Pen", 20], [7, "Agra", "Lamp", 70], [8, "Agra", "Pen", 40]]
add("layout", "beyond/layout", "Two ways to lay it down", "Compare the sum with the complete sale. Then change the layout.", wide=True, cols=["sale", "city", "item", "amount"], rows=SALES, sum="amount", per=4, ask=2)
add("runs", "beyond/runs", "Write it once, with a number", "Then sort the column.", wide=True, column="city", values=["Pune", "Agra", "Pune", "Pune", "Agra", "Agra", "Agra", "Pune", "Agra", "Pune", "Pune", "Pune"])
add("scan", "beyond/scan", "How many columns do you need?", "Pull the point along the line.", wide=True, rows=100000, cols=20, width=8, block=8192, want=3)
add("ex-runs", "beyond/runs", "Marks as grades", column="grade", values=["A", "A", "A", "B", "B", "A", "A", "C"])
add("ex-scan", "beyond/scan", "Eight of ten", rows=40000, cols=10, width=16, block=4096, want=8)

# ── warehouses ──────────────────────────────────────────────────────────────
add("load", "beyond/load", "Every night, one more day", wide=True)
FACTS = [["D1", "S1", "I1", 20], ["D1", "S2", "I2", 90], ["D2", "S1", "I3", 60], ["D2", "S3", "I1", 30], ["D3", "S2", "I1", 10], ["D3", "S3", "I2", 80]]
STAR = dict(facts=FACTS, days=[["D1", "Jan", "2026"], ["D2", "Jan", "2026"], ["D3", "Feb", "2026"]], stores=[["S1", "Pune", "MH"], ["S2", "Agra", "UP"], ["S3", "Pune", "MH"]], items=[["I1", "Pen", "writing"], ["I2", "Lamp", "light"], ["I3", "Marker", "writing"]], group="writing")
add("star", "beyond/star", "Facts in the middle", "Follow the codes from the first sale.", wide=True, **STAR)
CITY = dict(name="city", values=["Agra", "Kanpur", "Nagpur", "Pune"])
MONTH = dict(name="month", values=["Jan", "Feb", "Mar"])
ITEM = dict(name="item", values=["Pen", "Lamp"])
UP = dict(Agra="UP", Kanpur="UP", Nagpur="MH", Pune="MH")
AMOUNT = dict(zip(itertools.product(ITEM["values"], CITY["values"], MONTH["values"]), [20, 25, 30, 10, 15, 20, 30, 20, 25, 40, 45, 50, 60, 40, 50, 30, 20, 10, 70, 60, 50, 80, 90, 70]))
CUBE = dict(dims=[CITY, MONTH, ITEM], facts=[[[c, m, i], v] for (i, c, m), v in AMOUNT.items()], coarse=dict(name="state", values=["UP", "MH"]), up=UP, slice="Lamp", dice=dict(rows=["Nagpur", "Pune"], cols=["Jan", "Feb"], slabs=["Pen", "Lamp"]))
add("olap", "beyond/olap", "Five moves on a cube", "Watch the number of cells, and the total.", wide=True, op="up", **CUBE)
add("ex-dice", "beyond/olap", "A smaller cube", op="dice", fixed=True, **CUBE)
add("ex-slice", "beyond/olap", "One layer", op="slice", fixed=True, **CUBE)
add("groupings", "beyond/groupings", "Which sums are made?", "ROLLUP takes a path, CUBE takes everything.", wide=True, dims=[dict(name="year", values=3), dict(name="city", values=4), dict(name="item", values=5)])
add("ex-cube", "beyond/groupings", "Every sum there is", op="cube", fixed=True, dims=[dict(name="year", values=2), dict(name="city", values=2), dict(name="item", values=3)])
# The big scene: one shop grows, from two machines to a warehouse.
FIGS.scene("scene", "A shop grows", ["place", "commit", "lsm", "layout", "olap"], "Five acts. In each one, change something and look at what it costs.")

if __name__ == "__main__":
    FIGS.write()
