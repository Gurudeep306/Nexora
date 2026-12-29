"""The figures of chapter 17 (slow queries). Run `python3 content/gate-notes/_checks/dbms/_figs17.py` after a change. What PostgreSQL answers comes from scripts/gate-notes/postgres.mjs."""
from _figs import Figures
from railway import rows

FIGS = Figures("17")
add = FIGS.add
# The tables of the cost examples: rows and blocks.
PASSENGER, BOOKING = dict(name="passenger", n=6000, b=200), dict(name="booking", n=24000, b=400)

# ── reading-explain ─────────────────────────────────────────────────────────
add("explain", "slow/explain", "A real plan, step by step", "Which step reads the most pages? Then give the planner new statistics.", wide=True, cases=["holiday", "holiday, new statistics"])
add("stale", "slow/explain", "4000 new bookings", "Nobody has counted the table since they came. Then run ANALYZE.", wide=True, cases=["february", "february, new statistics"])
add("runs", "slow/explain", "One line, 24,000 runs", "The nested loop, forced on PostgreSQL.", wide=True, cases=["nestloop"])
add("ex-merge", "slow/explain", "A plan with a sort", cases=["mergejoin"])
add("ex-skew", "processing/bars", "The status of 24,000 bookings", column="status", labels=["CNF", "WL"], counts=[23428, 572], ask=1)
add("ex-counted", "slow/explain", "After ANALYZE", cases=["february, new statistics"])
add("ex-seq", "slow/one", "Four rows out of 24,000", query=0, index="")

# ── external-sorting ────────────────────────────────────────────────────────
add("memory", "slow/sorts", "One sort, three sizes of memory", "All 24,000 bookings, sorted by day.", wide=True)
add("sort", "processing/sort", "Eight blocks, three frames", "Then give it four frames: which pass disappears?", wide=True, blocks=[[41, 7], [28, 63], [12, 90], [55, 3], [77, 34], [9, 60], [88, 21], [46, 15]], m=[3, 4])
add("merge", "processing/merge", "Inside one merge", "Grey: in memory. Everything else is still on the disk.", wide=True, runs=[[3, 12, 28, 55], [7, 9, 41, 90]], per=2)
add("passes", "processing/passes", "Counting passes and blocks", "Take your own numbers.", wide=True, b=100, m=5, maxB=2000, maxM=60)
add("ex-fits", "processing/sort", "It fits", blocks=[[8, 5], [2, 9], [7, 1]], m=3)
add("ex-three-way", "processing/merge", "Three runs at once", runs=[[4, 9, 30], [6, 7, 25], [1, 18, 40]], per=1)
add("ex-one-more", "processing/passes", "A little more memory", b=240, m=16, maxB=480, maxM=40)

# ── sort-hash-joins ─────────────────────────────────────────────────────────
add("three-ways", "slow/joins", "One join, three ways", "6000 passengers and their 24,000 bookings.", wide=True)
add("fingers", "processing/fingers", "Two fingers", "Watch the value 4: it stands twice on one side.", wide=True, r="r", s="s", on="B", left=[1, 4, 4, 7, 9], right=[2, 4, 7, 8])
add("buckets", "processing/buckets", "Partners in the same bucket", "Change the number of buckets.", wide=True, r="r", s="s", left=[14, 3, 8, 21, 10, 5], right=[8, 27, 5, 16, 14, 9], parts=3, per=2)
add("parts", "processing/parts", "Counting a hash join", "Lower the frames until a second split is needed.", wide=True, r=PASSENGER, s=BOOKING, m=22)
add("race", "processing/race", "Three joins and their memory", "Move the frames. Which join is the lowest?", wide=True, r=PASSENGER, s=BOOKING, m=22, max=180)
add("ex-equal", "processing/fingers", "Equal values on both sides", r="r", s="s", on="B", left=[2, 5, 5], right=[5, 5, 5, 6])
add("ex-tiny", "processing/race", "A small table", r=dict(name="r", n=400, b=10), s=dict(name="s", n=9000, b=300), m=14, max=30)
add("ex-twice", "processing/parts", "Too few frames", r=dict(name="r", n=3000, b=100), s=dict(name="s", n=9000, b=300), m=8)

# ── choosing-indexes ────────────────────────────────────────────────────────
DAY = lambda d: f"{int(d[8:])} Jan"  # noqa: E731
B = rows("booking")
add("lab", "slow/lab", "Choose one index", "Three queries, and one index at a time.", wide=True)
add("composite", "index/composite", "Sorted by two columns", "Now ask for a day alone.", cols=["train_no", "day"], rows=[[b["train_no"], DAY(b["day"])] for b in B],
    asks=[dict(name="train_no = 29101", first=29101), dict(name="train_no = 29101 and day = 15 Jan", first=29101, second=["15 Jan", "15 Jan"]), dict(name="day = 16 Jan", second=["16 Jan", "16 Jan"])])
add("cover", "index/cover", "Is the table needed at all?", "Ask for the day.", rows=[[b["pnr"], b["pid"], DAY(b["day"]), b["status"]] for b in B if 4105 <= b["pnr"] <= 4111], cols=["pnr", "pid", "day", "status"], keep=[1, 3], id=0, first=5, per=2,
    asks=[dict(name="status", inside=True), dict(name="day", inside=False)])
bits = lambda test: "".join("1" if test(b) else "0" for b in B)  # noqa: E731
MAPS = [dict(id="t1", name="29101", bits=bits(lambda b: b["train_no"] == 29101)), dict(id="t2", name="29205", bits=bits(lambda b: b["train_no"] == 29205)), dict(id="cnf", name="CNF", bits=bits(lambda b: b["status"] == "CNF")), dict(id="wl", name="WL", bits=bits(lambda b: b["status"] == "WL")), dict(id="can", name="CAN", bits=bits(lambda b: b["status"] == "CAN"))]
add("bitmap", "index/bitmap", "Conditions as rows of bits", "Over the columns: the last two digits of the booking.", wide=True, names=[str(b["pnr"])[2:] for b in B], maps=MAPS,
    asks=[dict(name="29101 and CNF", a="t1", op="and", b="cnf"), dict(name="WL or CAN", a="wl", op="or", b="can"), dict(name="not CNF", a="cnf", op="not")])
add("copy", "slow/copy", "Count, or store the number?", "Start with the seats of one train. Then take all tickets.", wide=True, reads=20, writes=200)
add("ex-even", "slow/copy", "Two questions a day", reads=2, writes=100, only="all tickets")
add("ex-hot", "slow/queue", "Four bookings, one counter", hold=20, days=[1, 2, 1, 2])
add("ex-gap", "slow/one", "The day alone, with an index that begins with the train", query=1, index="train_no, day")
add("ex-many", "slow/one", "An index that finds too much", query=2, index="day")

if __name__ == "__main__":
    FIGS.write()
