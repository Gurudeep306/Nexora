"""The figures of chapter 13. Run `python3 content/gate-notes/_checks/dbms/_figs13.py` after a change."""
from _figs import Figures
from railway import rows

FIGS = Figures("13")
add = FIGS.add
LEFT = {r["day"]: r["seats_left"] for r in rows("run") if r["train_no"] == 29417}

# Asha (4101) and Ravi (4104) take the two seats of run 29101 on 15 Jan. Before them seats_left (S) was 2, and the table has it as 0 after them.
FREE = next(r["seats_left"] for r in rows("run") if (r["train_no"], r["day"]) == (29101, "2027-01-15")) + sum(b["pnr"] in (4101, 4104) for b in rows("booking"))
SEATS = dict(run="r1(S) r2(S) w1(S) w2(S) c1 c2", money=dict(start=dict(S=FREE), add=dict(w1S=-1, w2S=-1)), names=dict(S="seats left"))
# Train 29417: Asha gives back a seat of 20 Jan (A) and takes one of 21 Jan (B). A report adds up the free seats of both days between the two writes.
SUM = "w1(A) r2(A) r2(B) w1(B) c2 c1"
MOVE = dict(money=dict(start=dict(A=LEFT["2027-01-20"], B=LEFT["2027-01-21"]), add=dict(w1A=1, w1B=-1)), names=dict(A="20 Jan", B="21 Jan"))
CROSS = "w1(A) w2(B) w1(B) w2(A) c1 c2"

# ── locks ───────────────────────────────────────────────────────────────────
add("lost", "locking/manager", "Two bookings at once", "Choose “Rigorous 2PL”: now each one locks S and keeps it.", wide=True, protocol=["none", "rigorous"], show=["values", "locks"], **SEATS)
add("matrix", "locking/matrix", "S and X", "Change what T1 holds.", modes=["S", "X"], first="S")
add("requests", "locking/manager", "Three transactions and a lock table", "Follow the column “Waiting”.", wide=True, run="r1(A) r2(A) w3(A) r1(B) c1 c2 c3", protocol="rigorous")
add("who", "locking/ask-waiting", "Your turn: who waits?", run="s1(A) s2(A) x3(B) x1(B) s4(A) x4(C)", ask="Six requests arrive in this order, and nobody gives a lock back. Who is waiting at the end?", options=["T1", "T3", "T1, T4", "nobody"])
add("early", "locking/manager", "Locked, and still wrong", "Every access has its lock. Look at the order of the conflicts.", wide=True, run=SUM, protocol="each", show=["values", "order"], **MOVE)
add("ex-readers", "locking/manager", "Two readers and a writer", run="r1(A) r2(A) w3(A) c1 c2 c3", protocol="rigorous")
add("ex-queue", "locking/manager", "A reader behind a writer", run="r1(A) w2(A) r3(A) c1 c2 c3", protocol="rigorous")
add("ex-stronger", "locking/manager", "From S to X", run="r1(A) r2(A) c2 w1(A) c1", protocol="rigorous", upgrade=True)
add("grain", "locking/grain", "One lock for how many rows?", "Try all four sizes.", wide=True, one=1, two=6)
add("ex-same-page", "locking/grain", "Two rows of one page", one=1, two=2, size="page")
add("ex-other-page", "locking/grain", "Two rows of two pages", one=2, two=7, size="page")

# ── two-phase-locking ───────────────────────────────────────────────────────
add("phases", "locking/phases", "The locks of one transaction", "Compare the four transactions. Which hill has two tops?", wide=True, runs=[
    dict(name="Two phases", run="x1(A) w1(A) x1(B) u1(A) w1(B) u1(B) c1"),
    dict(name="A lock too late", run="x1(A) w1(A) u1(A) x1(B) w1(B) u1(B) c1"),
    dict(name="Strict", run="s1(A) r1(A) x1(B) u1(A) w1(B) c1 u1(B)"),
    dict(name="Rigorous", run="s1(A) r1(A) x1(B) w1(B) c1 u1(A) u1(B)"),
])
add("keep", "locking/manager", "Now with two phases", "Now T1 asks for B before it gives A back.", wide=True, run=SUM, protocol=["each", "basic"], fine=True, show=["values", "order"], **MOVE)
add("rule", "locking/ask-family", "Your turn: which rules does it keep?", run="s1(A) r1(A) x1(B) w1(B) u1(A) c1 u1(B)", ask="Read the program of T1 from top to bottom. Which of the three rules does it keep?")
add("ex-twice", "locking/phases", "Two short visits", runs=[dict(name="T1", run="s1(A) r1(A) u1(A) x1(A) w1(A) u1(A) c1")])
add("ex-reader", "locking/phases", "A transaction that only reads", runs=[dict(name="T1", run="s1(A) r1(A) s1(B) u1(A) r1(B) u1(B) c1")])
add("ex-all-first", "locking/phases", "All locks first", runs=[dict(name="T1", run="x1(A) x1(B) w1(A) u1(A) w1(B) u1(B) c1")])
add("family", "locking/family", "One schedule under five rules", "The schedule changes when somebody has to wait.", wide=True, run=SUM)
add("dirty", "locking/manager", "Given back too early", "Switch to strict 2PL and play it again.", wide=True, run="w1(A) r2(A) c2 a1", protocol=["basic", "strict"])
add("ex-standstill", "locking/manager", "Two phases, and nobody moves", run=CROSS, protocol="rigorous")
add("ex-both-upgrade", "locking/manager", "Both want to write what both have read", run="r1(A) r2(A) w1(A) w2(A) c1 c2", protocol="rigorous", upgrade=True)

# Asha (booking 4103) and Divya (4110) both move from 20 Jan to 21 Jan on train 29417. A and B are seats_left of the two days.
# Asha's program gives the old seat back first, Divya's takes the new one first.
add("lab", "locking/lab", "Your order, and the locks", "A: seats left on 20 Jan. B: seats left on 21 Jan. Move a step, then watch who holds a lock and who waits.", wide=True,
    tries=[dict(name="One after the other", run="r1(A) w1(A) r1(B) w1(B) c1 r2(B) w2(B) r2(A) w2(A) c2")],
    start=dict(A=LEFT["2027-01-20"], B=LEFT["2027-01-21"]), adds=dict(T1=dict(A=1, B=-1), T2=dict(A=1, B=-1)), names=dict(A="20 Jan", B="21 Jan"), goals=[
        dict(ask="Strict 2PL: let one of them wait, and both get through.", want="waits", run="r1(A) w1(A) r1(B) w1(B) r2(B) c1 w2(B) r2(A) w2(A) c2", why="T2 asks for B while T1 holds it. T1 needs nothing more, so it commits, and T2 goes on."),
        dict(ask="Strict 2PL: bring both to a standstill.", want="stuck", run="r1(A) w1(A) r2(B) r1(B) w1(B) c1 w2(B) r2(A) w2(A) c2", why="Each holds what the other one needs: T1 has A, T2 has B. This is a deadlock, the topic of the next lesson."),
        dict(ask="No locks: lose the update of a seat.", want="lost", run="r1(A) w1(A) r1(B) r2(B) w1(B) c1 w2(B) r2(A) w2(A) c2", why="Both read the same number of free seats before one of them wrote it. One seat is counted as free although it is taken."),
    ])

# ── deadlocks ───────────────────────────────────────────────────────────────
add("circle", "locking/manager", "Two bookings, two directions", "Choose “Find it, roll one back”.", wide=True, run=CROSS, protocol="rigorous", cure=["none", "youngest"], show=["locks", "waits"])
add("graph", "locking/ask-stuck", "Your turn: who is in the deadlock?", waits=[["T1", "T2"], ["T2", "T3"], ["T3", "T4"], ["T4", "T2"], ["T5", "T1"]], ask="Five transactions wait. Which of them form the deadlock?", options=["T2, T3, T4", "T1, T2, T3, T4", "T1, T2, T3, T4, T5", "nobody"])
add("ex-three", "locking/manager", "A circle of three", wide=True, run="w1(A) w2(B) w3(C) w1(B) w2(C) w3(A) c1 c2 c3", protocol="rigorous", show=["waits"])
add("ex-chain", "locking/manager", "A long queue is no circle", wide=True, run="w1(A) w2(B) w2(A) w3(B) c1 c2 c3", protocol="rigorous", show=["waits"])
add("old", "locking/old", "Old meets young", "Try all four cases.", wide=True, old=2, young=7)
add("cures", "locking/manager", "Two rules against a circle", "Who is rolled back, and at which moment?", wide=True, run=CROSS, protocol="rigorous", cure=["wait-die", "wound-wait"])
add("ex-die", "locking/manager", "The younger one asks: wait-die", run="w1(A) w2(A) c1 c2", protocol="rigorous", cure="wait-die")
add("ex-wound", "locking/manager", "The older one asks: wound-wait", run="w2(A) w1(A) c1 c2", protocol="rigorous", cure="wound-wait")
add("ladder", "locking/manager", "Items in a fixed order", "Switch the order and play it again.", wide=True, run="w1(B) w2(A) w1(A) w2(B) c1 c2", protocol="rigorous", sorted=True, show=["locks", "waits"])
add("ex-ladder", "locking/manager", "Three on one ladder", wide=True, run="w1(A) w2(B) w3(C) w1(B) w2(C) w3(D) c1 c2 c3", protocol="rigorous", show=["waits"])
add("ex-off-order", "locking/manager", "One of them does not keep the order", run="w1(A) w2(C) w1(B) w2(A) w1(C) c1 c2", protocol="rigorous", show=["waits"])

# ── granularity ─────────────────────────────────────────────────────────────
TREE = dict(db=["st", "co"], st=["p1", "p2"], co=[], p1=["r1", "r2"], p2=["r6"], r1=[], r2=[], r6=[])
NAMES = dict(db="railway", st="booking", co="train", p1="page 1", p2="page 2", r1="row 1", r2="row 2", r6="row 6")
add("signs", "locking/tree", "A sign at every door", "Choose what T2 wants, and see where it is stopped.", wide=True, tree=TREE, names=NAMES, asks=[dict(t="T1", node="r1", mode="X"), dict(t="T2", node="st", mode="S")], choose=["S st", "X r6", "S co", "X p1"])
add("leave", "locking/tree", "Down for the locks, up to give them back", "Watch in which order the signs go.", wide=True, tree=TREE, names=NAMES, asks=[dict(t="T1", node="r6", mode="X")], leave=True)
add("matrix5", "locking/matrix", "Five modes", "Change what T1 holds.", wide=True, modes=["IS", "IX", "S", "SIX", "X"], first="IX")
add("pairs", "locking/pair", "Your turn: who may join?", held="SIX", ask="A report reads the whole table and corrects a few rows. Which locks may T2 get on the same table?", options=["IS", "IS, IX", "IS, S", "none"])
add("ex-two-rows", "locking/tree", "Two rows of one page", wide=True, tree=TREE, names=NAMES, asks=[dict(t="T1", node="r1", mode="X"), dict(t="T2", node="r2", mode="X")])
add("ex-page-row", "locking/tree", "A page against a row", wide=True, tree=TREE, names=NAMES, asks=[dict(t="T1", node="p1", mode="S"), dict(t="T2", node="r2", mode="X")])
add("ex-six", "locking/tree", "Read all, change some", wide=True, tree=TREE, names=NAMES, asks=[dict(t="T1", node="st", mode="SIX"), dict(t="T2", node="r6", mode="S")])

# ── timestamp-ordering ──────────────────────────────────────────────────────
add("stamps", "locking/stamps", "Who comes too late?", "Look at the two stamps of the item before each step.", wide=True, run="r1(A) r2(B) w2(A) r3(A) w1(B) c2 c3", start=dict(A=40, B=3), writes=dict(w2A=38, w1B=4))
add("thomas", "locking/stamps", "A write nobody would see", "Switch between the two rules.", wide=True, run="r1(A) w2(A) w1(A) c1 c2", thomas="choose", start=dict(A=500), writes=dict(w2A=550, w1A=520))
add("late", "locking/ask-late", "Your turn: who is rolled back?", run="r2(A) w3(B) w1(A) r2(B) w3(A)", ask="Basic timestamp ordering, the number is the stamp. Who is rolled back?", options=["T1", "T2", "T1, T2", "nobody"])
add("ex-read-late", "locking/stamps", "A read that comes too late", run="w2(A) r1(A) c2", start=dict(A=40), writes=dict(w2A=39))
add("ex-other-stamps", "locking/stamps", "The number is not the stamp", run="r1(A) w2(A) r3(A)", ts=dict(T1=30, T2=20, T3=10))
add("ex-left-out", "locking/stamps", "Two late writes", run="w3(A) w1(A) w2(A) c1 c2 c3", thomas=True, start=dict(A=500), writes=dict(w3A=530, w1A=510, w2A=520))
add("compare", "locking/compare", "Five rules, three promises", "The schedule shows how a “no” comes about.", wide=True)
add("ex-too-soon", "locking/stamps", "Committed too soon", run="r2(B) w1(A) r2(A) c2 w1(B)", start=dict(A=40, B=3), writes=dict(w1A=39, w1B=4))
add("ex-no-order", "locking/stamps", "Right, but not conflict serializable", run="r1(A) w2(A) w1(A) r3(A) c1 c2 c3", thomas=True)

# ── optimistic ──────────────────────────────────────────────────────────────
add("check", "locking/validation", "Three at work", "Let T3 begin later. When does it pass?", wide=True, all=[
    dict(t="T1", start=0, check=4, end=5, reads=["A"], writes=["B"]), dict(t="T2", start=2, check=7, end=8, reads=["A", "C"], writes=["C"]), dict(t="T3", start=3, check=10, end=11, reads=["B", "C"], writes=["A"])], move=dict(t="T3", by=5))
add("passes", "locking/ask-passes", "Your turn: who passes?", all=[
    dict(t="T1", start=0, check=5, end=6, reads=["A", "B"], writes=["A"]), dict(t="T2", start=1, check=7, end=8, reads=["A"], writes=["B"]), dict(t="T3", start=2, check=9, end=10, reads=["B"], writes=["C"])], ask="They are checked in the order T1, T2, T3. Who passes?", options=["T1", "T1, T2", "T1, T3", "T1, T2, T3"])
add("ex-before", "locking/validation", "One after the other", all=[dict(t="T1", start=0, check=3, end=4, reads=["A"], writes=["A"]), dict(t="T2", start=4, check=7, end=8, reads=["A"], writes=["A"])])
add("ex-writes-only", "locking/validation", "Both write the same item", all=[dict(t="T1", start=0, check=4, end=5, reads=["A"], writes=["C"]), dict(t="T2", start=1, check=6, end=7, reads=["B"], writes=["C"])])
add("ex-failed-one", "locking/validation", "A failed one does not count", wide=True, all=[
    dict(t="T1", start=0, check=3, end=4, reads=["A"], writes=["A"]), dict(t="T2", start=1, check=5, end=6, reads=["A"], writes=["B"]), dict(t="T3", start=2, check=8, end=9, reads=["B"], writes=["C"])])

# ── mvcc ────────────────────────────────────────────────────────────────────
add("versions", "locking/snap", "Reader beside writer", "The upright line is the moment at which the transaction began.", wide=True, run="r1(S) w2(S) c2 r3(S) r1(S) c3 c1", start=dict(S=FREE), writes=dict(w2S=FREE - 1), names=dict(S="S: seats left"))
add("wins", "locking/snap", "Two writers of one item", "Who commits first?", wide=True, run="r1(A) r2(A) w1(A) w2(A) c1 c2", start=dict(A=12), writes=dict(w1A=10, w2A=9))
add("seen", "locking/ask-seen", "Your turn: which version?", run="r2(B) w1(A) c1 w3(A) r2(A)", start=dict(A=12, B=3), writes=dict(w1A=10, w3A=7), ask="Snapshot isolation. A was 12 at the beginning. What does T2 read in the last line?", options=["12", "10", "7"])
add("ex-between", "locking/snap", "Written, but not committed", run="w1(A) r2(A) c1 r3(A) c2 c3", start=dict(A=12), writes=dict(w1A=10))
add("ex-own", "locking/snap", "Its own write", run="w1(A) r1(A) r2(A) c1 c2", start=dict(A=12), writes=dict(w1A=10))
DUTY = dict(start=dict(M=1, A=1), names=dict(M="Counter 1", A="Counter 2"), rule=dict(text="1 means open. At least one of the two ticket counters has to stay open.", min=1))
add("skew", "locking/snap", "Two counters close at once", "Each clerk sees the other counter open.", wide=True, run="r1(A) r2(M) w1(M) w2(A) c1 c2", writes=dict(w1M=0, w2A=0), **DUTY)
add("ex-one-by-one", "locking/snap", "The second one begins later", wide=True, run="r1(A) w1(M) c1 r2(M) c2", writes=dict(w1M=0), **DUTY)
add("ex-touch", "locking/snap", "Both write the same row", wide=True, run="r1(A) r2(M) w1(M) w1(A) w2(A) c1 c2", writes=dict(w1M=0, w1A=1, w2A=0), **DUTY)

# ── isolation-levels ────────────────────────────────────────────────────────
add("read-dirty", "locking/levels", "A value that never was", "Raise the level by one.", wide=True, run="w1(S) r2(S) a1 c2", money=dict(start=dict(S=FREE), add=dict(w1S=-1)))
add("read-twice", "locking/levels", "Two reads, two answers", "Which level is the first to stop it?", wide=True, start="read committed", run="r1(S) w2(S) c2 r1(S) c1", money=dict(start=dict(S=FREE), add=dict(w2S=-1)))
add("read-range", "locking/levels", "One more row", "R(list) reads all bookings of one run, W(list) adds one.", wide=True, start="repeatable read", run="r1(list) w2(list) c2 r1(list) c1")
add("level", "locking/ask-level", "Your turn: which level is enough?", run="r1(A) w2(A) c2 r1(B) r1(A) c1", ask="What is the lowest level at which nothing goes wrong here?")
add("ex-short-lock", "locking/levels", "The reader waits a moment", start="read committed", run="w1(A) r2(A) c1 c2")
add("ex-update-lost", "locking/levels", "Read, then write", wide=True, start="read committed", run="r1(A) r2(A) w1(A) w2(A) c1 c2", money=dict(start=dict(A=12), add=dict(w1A=-2, w2A=-3)))
KEYS = dict(keys=[10, 14, 18, 26], max=32, what="Booked berths in the index")
add("gap", "locking/gaps", "A lock on what is not there", "Lock the gaps too, then move the new row.", wide=True, **{"from": 12, "to": 20}, insert=16, **KEYS)
add("ex-outside", "locking/gaps", "Outside the range, and still blocked", wide=True, **{"from": 12, "to": 20}, insert=23, all=True, **KEYS)
add("ex-empty", "locking/gaps", "Nothing found, a gap locked", wide=True, **{"from": 19, "to": 24}, insert=22, all=True, **KEYS)

FIGS.scene("whole", "Many at once, from the lost seat to the late write", ["lost", "early", "keep", "circle", "cures", "ladder", "stamps", "thomas"], "Each act is a figure of this chapter. Open the one you want to see again.")

if __name__ == "__main__":
    FIGS.write()
