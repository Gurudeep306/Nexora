"""The figures of chapter 16 (inside PostgreSQL). Run `python3 content/gate-notes/_checks/dbms/_figs16.py` after a change. What PostgreSQL answers comes from scripts/gate-notes/postgres.mjs."""
from _figs import Figures

FIGS = Figures("16")
add = FIGS.add


def task(name, title, ask, gaps, yes, lines=None, clue=None):
    """A question with gaps: (label, options, answer, {wrong option: what to say})."""
    add(name, "processing/choose", title, wide=True, ask=ask, **({"lines": lines} if lines else {}), **({"clue": clue} if clue else {}), yes=yes,
        gaps=[dict(key=f"g{i}", label=label, options=options, answer=answer, no=no) for i, (label, options, answer, no) in enumerate(gaps)])


# ── life-of-a-query ─────────────────────────────────────────────────────────
add("life", "postgres/life", "One query through PostgreSQL", "Then send the three broken queries. How far does each one get?", wide=True, queries=["who waits", "SELEC", "nme", "÷ 0"])
add("sizes", "postgres/sizes", "Same text, other plan", "SELECT name FROM passenger WHERE pid = 4, first over 8 rows, then over 6000.", wide=True)
SCAN = ["project", "pnr, pid", ["select", "status = WL", "booking"]]
SORTED = ["project", "name, city", ["sort", "city", "passenger"]]
add("pull", "processing/pull", "Rows on demand", "Then choose the plan with a sort. When does its first row come?", wide=True, plans=[dict(name="without a sort", plan=SCAN), dict(name="with a sort", plan=SORTED)])
add("ex-first-row", "processing/pull", "How much is read for the first row?", plans=[dict(name="scan", plan=["project", "pnr", ["select", "method = Card", "payment"]])])
add("ex-blocking", "processing/pull", "The same with a sort", plans=[dict(name="sort", plan=["project", "pnr", ["sort", "amount", ["select", "method = Card", "payment"]]])])
WHO = ["parser", "analyzer", "planner", "executor"]
task("who", "Your turn: who notices it?", "Three queries on the train bookings go wrong. Which part of PostgreSQL finds each mistake?", [
    ("SELECT name FORM passenger", WHO, "parser", {"analyzer": "It never gets this query. After name, the word FORM is taken as a new name, and then passenger may not stand there.", "planner": "It never gets this query.", "executor": "It never gets this query."}),
    ("There is no table pasenger", WHO, "analyzer", {"parser": "The grammar is fine: any name could stand there. Somebody has to look the name up.", "planner": "It gets a tree whose names are known to be right.", "executor": "Then half of the rows could be out before anybody notices. Names are checked before."}),
    ("100 / seats_left, and a run has 0 seats left", WHO, "executor", {"parser": "It sees the text, not the rows.", "analyzer": "It knows the columns and their types, not each value in them.", "planner": "It chooses the way. It does not compute the rows."}),
], "Yes. The text, then the names, and only at the very end the values.", clue="What must be known to see the mistake: the grammar, the names, or the rows?")

# ── buffer-manager ──────────────────────────────────────────────────────────
add("page", "postgres/page", "Page 0 of booking", "Asha cancels booking 4102. Which bytes change?", wide=True, pnr=4102)
add("scans", "postgres/scans", "One table, read twice", "Then take the large table. How much of it stays in memory?", wide=True)
add("desk", "storage/buffer", "Three frames of memory", "How often is the disk asked?", asks="A B A C A D A", frames=3, policy="LRU")
add("pins", "storage/buffer", "Pinned and dirty pages", "* means changed, ! means still in use, ~ means given back.", asks="A! B* C D ~A E", frames=3, policy="LRU")
add("buffer", "storage/buffer", "Hit or miss?", "Change who leaves. Which policy reads least here?", asks=["A B C A D A B E", "A B C D A B E A B C", "A B* C! D E ~C F"], frames=3, policy="LRU", policies=["LRU", "FIFO", "CLOCK", "MRU"])
add("ex-fifo", "storage/buffer", "The oldest leaves", asks="A B C A D A", frames=3, policy="FIFO")
add("ex-clock", "storage/buffer", "One turn of the hand", asks="A B C D A B", frames=3, policy="CLOCK")
add("ex-stuck", "storage/buffer", "Everything is pinned", asks="A! B! C ~A C", frames=2, policy="LRU")
add("loop", "storage/buffer", "A scan that is one page too long", "Now let the page that was used last leave: MRU.", asks="A B C D A B C D A B C D", frames=3, policy="LRU", policies=["LRU", "MRU"])
add("policies", "storage/policies", "From 2 to 5 frames", "Where does the column of LRU fall?", asks=["A B C D A B C D A B C D", "A B A C A B A C A B", "A B C D A B E A B C D E"], **{"from": 2}, to=5, policies=["LRU", "FIFO", "MRU"])
add("ex-loop-fits", "storage/buffer", "The scan fits", asks="A B C A B C A B C", frames=3, policy="LRU")
add("ex-loop-mru", "storage/buffer", "The last one leaves", asks="A B C D E A B C D E", frames=4, policy="MRU")
add("ask-reads", "storage/ask", "Your turn: count the reads", ask="Four frames, LRU, all empty. Pages are asked for in the order A B C D A E B. How many are read from disk?", clue="Before E comes, which page was used longest ago?",
    label="Reads", options=["4", "5", "6", "7"], what="reads", run="buffer", data=dict(asks="A B C D A E B", frames=4, policy="LRU"))
if __name__ == "__main__":
    FIGS.write()
