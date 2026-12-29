"""The figures of chapter 20. Run `python3 content/gate-notes/_checks/dbms/_figs20.py` after a change."""
from _figs import Figures

FIGS = Figures("20")
add = FIGS.add

# ── key-value ───────────────────────────────────────────────────────────────
add("shapes", "beyond/shapes", "Three tickets in four shapes", "The same three questions for each shape.", wide=True)
add("updates", "beyond/updates", "Eight changes on the disk", "Then write them at the end.", wide=True, blocks=8, per=4, keys=[21, 2, 30, 9, 13, 26, 5, 18])
add("hold", "beyond/hold", "Ten minutes to pay", "Change the minute, then the store.", wide=True, key="A1-5", limit=10, again=4)
add("ex-free", "beyond/hold", "The time is over", key="B1-9", limit=5, again=6, fixed=True)
add("ex-row", "beyond/hold", "The same rule in a table", key="C1-13", limit=10, again=3, way="row", fixed=True)
WRITES = [[7, "A"], [3, "R"], [9, "M"], [3, "D"], [5, "I"], [8, "J"], [9, "×"], [1, "Z"], [5, "A"], [4, "R"], [7, "M"]]
LSM = dict(size=3, files=2)
add("lsm", "beyond/lsm", "Where does a write go?", "Seat 3 is written twice. Follow it.", wide=True, writes=WRITES[:9], **LSM)
SMALL = dict(writes=[[2, "A"], [6, "R"], [2, "M"], [4, "D"], [6, "×"], [1, "J"]], size=2, files=2)
add("ex-lsm", "beyond/lsm", "Six changes, two in memory", **SMALL)
OLD = dict(writes=[[5, "A"], [2, "R"], [5, "×"], [8, "M"]], size=2, files=3)
add("ex-tomb", "beyond/lookup", "A released seat", key=5, from_=1, to=9, **OLD)

# ── document ────────────────────────────────────────────────────────────────
add("gather", "beyond/gather", "One ticket from four tables", "Each value goes to one place of the document.", wide=True, pnr=4101)
add("drift", "beyond/drift", "One letter wrong", "Then write the same into a table.", wide=True)
DAY = dict(reads=100, changes=10)
add("embed", "beyond/embed", "Inside, or apart?", "What does a day cost? Change both.", wide=True, **DAY)
add("ex-profile", "beyond/embed", "A quiet day", reads=40, changes=2, way="apart", fixed=True)
add("ex-moves", "beyond/embed", "A day with many changes", reads=40, changes=30, way="inside", fixed=True)

# ── graph-and-vector ────────────────────────────────────────────────────────
add("routes", "beyond/routes", "Where can I get to?", "Choose another start.", wide=True, start="JP")
add("ex-adi", "beyond/routes", "From Ahmedabad", start="ADI", only=True)
SHARED = dict(
    nodes=[dict(id="Asha", at=[0, 0]), dict(id="r1", name="29101/15", at=[1, 0]), dict(id="r2", name="29205/16", at=[1, 1]), dict(id="Ravi", at=[2, 0]), dict(id="Meera", at=[2, 1]), dict(id="Divya", at=[2, 2]), dict(id="r3", name="29101/16", at=[1, 2.6]), dict(id="Zoya", at=[0, 2])],
    edges=[["Asha", "r1"], ["Asha", "r2"], ["Ravi", "r1"], ["Meera", "r2"], ["Divya", "r2"], ["Divya", "r3"]])
add("ex-shared", "beyond/hops", "Who was on a train with Asha?", start="Asha", asks="From passenger to run and back", **SHARED)
POINTS = [dict(name=n, at=a) for n, a in [
    ("Refund has not come", [8.6, 1.6]), ("Money taken twice", [9.2, 3.2]), ("Wrong fare", [7.2, 2.8]), ("Paid, no ticket", [6.2, 1]), ("Two hours late", [1.2, 2]), ("Missed my next train", [2.4, 1]),
    ("Nobody told us why", [1.6, 3.6]), ("Seat is broken", [2, 8]), ("Dirty coach", [3.4, 9]), ("Fan does not work", [3.4, 7]), ("Somebody in my seat", [4.8, 5.8]), ("Paid 2A, sat in 3A", [7, 6.2])]]
ASKS = [dict(name="Where is my money?", at=[8, 2]), dict(name="The backrest is loose", at=[2.4, 7.6]), dict(name="We arrived after midnight", at=[1.2, 1.4])]
NEAR = dict(points=POINTS, asks=ASKS, entry=11, links=2)
add("similar", "beyond/similar", "Which complaint is like this one?", "Try both searches with each new complaint.", wide=True, **NEAR)
add("ex-all", "beyond/similar", "Twelve distances", ask=1, way="all", fixed=True, **NEAR)
add("ex-miss", "beyond/similar", "The walk that stops too early", ask=2, way="walk", fixed=True, **NEAR)
T, D, K, G, V = STORES = ["tables", "documents", "keys and values", "graph", "vectors"]


def gap(i, label, answer, **no):
    """no: a word for each wrong store, by its first letter."""
    first = dict(t=T, d=D, k=K, g=G, v=V)
    return dict(key=f"g{i}", label=label, options=STORES, answer=answer, no={first[k]: w for k, w in no.items()})


add("fits", "beyond/choose", "Your turn: six jobs", wide=True, ask="Six jobs of the booking system. Which shape fits each of them best?", yes="Yes. Each time, the question that is asked most often chose the shape.",
    clue="Finish the sentence “A thousand times a second, somebody asks for …”.",
    gaps=[
        gap(0, "Book a seat and take the money, both or nothing", T, d="Seat and payment belong to different things. Two documents would have to change together.", k="The rule “no seat twice” would have to be kept by the program.", g="There is no path to follow.", v="A seat is free or not. “Nearly free” does not help."),
        gap(1, "Who is logged in? A long code comes with every click", K, t="It works. But only one key is ever asked for, and the entry is thrown away after an hour.", d="Nobody asks for a part of it. The simpler store is enough.", g="There is no path to follow.", v="The code must be exactly right, not similar."),
        gap(2, "Coach plans: each type of coach is described by other fields, and is always shown whole", D, t="Possible, but most columns would be empty for most coaches.", k="Good for showing it. But staff also search for coaches with a ramp.", g="A plan is one thing, not a net of things.", v="The plan of one certain coach is wanted, not a similar one."),
        gap(3, "Which accounts are linked with this one over up to six shared cards or phones?", G, t="Six joins of a large table with itself. It works for two or three.", d="A chain does not end inside one document.", k="The program would have to fetch and follow every link itself.", v="Linked is not the same as similar."),
        gap(4, "Find old answers for a complaint that uses other words", V, t="LIKE finds the same letters, not the same meaning.", d="It would hold the texts well, but it cannot compare meanings.", k="There is no key that you could ask for.", g="Nobody has drawn lines between the texts."),
        gap(5, "Next year the ministry asks for reports that nobody knows today", T, d="Good for planned questions. The others you join by hand.", k="Then only questions by key are possible.", g="Sums over all rows are not its strength.", v="Reports need exact sums."),
    ])

add("ex-near", "beyond/similar", "The nearest of twelve", ask=0, way="all", fixed=True, **{**NEAR, "asks": [dict(name="My seat does not hold", at=[2, 7])]})
add("ex-session", "beyond/shapes", "Bookings as tables", shape="tables", fixed=True)
add("ex-wrong", "beyond/shapes", "Asked across the shape", shape="documents", fixed=True)

if __name__ == "__main__":
    FIGS.write()
