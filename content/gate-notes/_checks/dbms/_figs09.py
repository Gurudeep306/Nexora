"""The figures of chapter 9. Run `python3 content/gate-notes/_checks/dbms/_figs09.py` after a change."""
from _figs import Figures

FIGS = Figures("09")
add = FIGS.add

# The file that runs through chapters 9 and 10: the college after some years.
STUDENTS, RECORD, BLOCK = 20000, 200, 4096
DISK = dict(seek=9, rpm=7200, rate=100, block=BLOCK)


def story(name, title, hint, nodes, links, steps):
    """A scene on the map: nodes are (id, part, name, column, row), links are pairs."""
    add(name, "story/tell", title, hint, wide=True, nodes=[dict(id=i, part=p, name=n, at=[c, r]) for i, p, n, c, r in nodes], links=[dict(a=a, b=b) for a, b in links], steps=steps)


# ── disks-and-pages ─────────────────────────────────────────────────────────
HOPS = [("asha", "person", "Asha", 0, 0), ("prog", "server", "Database", 1, 0), ("mem", "file", "Memory", 2, 0), ("disk", "database", "Disk", 3, 0)]
WIRES = [("asha", "prog"), ("prog", "mem"), ("mem", "disk")]
story("fetch", "Asha asks for her result", "Which step takes long?", HOPS, WIRES, [
    dict(title="Asha opens the page", why="The database must show row 1 of the student table. It can only read what stands in memory.", packets=[dict(id="q", at="prog", name="row 1?", tone="now")]),
    dict(title="Memory does not have it", why="The look into memory takes 100 nanoseconds. The row is not there, so there is one more way to go.", packets=[dict(id="q", at="mem", name="row 1?", tone="now")], result="100 ns"),
    dict(title="The disk is asked", why="A disk is a machine with moving parts. It needs about 13 milliseconds. That is 1,30,000 looks into memory.", packets=[dict(id="q", at="disk", name="row 1?", tone="now")], result="13 ms"),
    dict(title="A whole block comes", why="The disk sends 4096 bytes: the row of Asha and those of 19 other students. All of them stay in memory now.", packets=[dict(id="b", at="mem", via=["disk"], name="20 rows", tone="now")], notes=dict(mem="block 1")),
    dict(title="Ravi asks next", why="His row came with the same block. This time the disk is not needed at all.", packets=[dict(id="r", at="mem", name="row 2?", tone="now")], result="100 ns"),
])
add("ladder", "storage/ladder", "If memory took one second", "The three times are typical ones; every machine differs a little.", rows=[dict(name="Memory", ns=100), dict(name="SSD", ns=100_000), dict(name="Disk", ns=10_000_000)])
add("access", "storage/access", "One access of a disk", "Change the speed of the platter. Which part gets shorter?", wide=True, **DISK)
add("sequential", "storage/sequential", "Scattered or in a row", "Watch how little the second row grows when you add blocks.", n=5, **DISK)
add("ex-half-turn", "storage/access", "Half a turn at 6000 per minute", wide=True, seek=8, rpm=6000, rate=100, block=BLOCK)
add("ex-ten-blocks", "storage/sequential", "Ten blocks of 8 KB", n=10, seek=6, rpm=10000, rate=160, block=8192)
add("values", "storage/values", "A number in two forms", "Each cell is one byte.", digits=4, signed=True)
add("ex-age", "storage/values", "An age", digits=2, signed=False)
add("ex-six", "storage/values", "Six digits and a sign", digits=6, signed=True)
add("ex-phone", "storage/values", "Ten digits", digits=10, signed=False)

# ── records-in-blocks ───────────────────────────────────────────────────────
add("record", "storage/record", "One row as bytes", "Switch to the other form and compare the last step.", wide=True, mark=2,
    cols=[dict(name="roll", max=4), dict(name="name", max=40, used=4), dict(name="dept", max=2), dict(name="year", max=1), dict(name="email", max=33, used=15)])
add("college-block", "storage/fill", "Twenty students in a block", "Each bar is one student.", block=BLOCK, record=RECORD, n=STUDENTS)
add("fill", "storage/fill", "Records drop into a block", "Try 260, then let the record be cut.", block=1024, record=240, n=1000)
add("ex-exact", "storage/fill", "Nothing is left over", block=1024, record=128, n=70)
add("ex-cut", "storage/fill", "Records that are cut", block=1000, record=300, n=1000, spanned=True)
add("ask-bfr", "storage/ask", "Your turn: how many blocks?", ask="Records of 150 bytes, blocks of 1024 bytes, 100 records, none is cut. How many blocks?", clue="Two divisions, each with its own rounding.",
    label="Blocks", options=["14", "15", "16", "17"], what="blocks", run="fill", data=dict(block=1024, record=150, n=100))
SLOTTED = dict(size=320, head=24, slot=8)
add("slotted", "storage/slotted", "Inside a page", "Watch the slot numbers. Do they ever change?", ops=["+Asha 70", "+Ravi 60", "+Nisha 80", "-1", "+Omar 90", "press", "+Omar 90"], **SLOTTED)
add("ex-reuse", "storage/slotted", "A slot is used again", ops=["+Asha 60", "+Ravi 60", "-0", "+Divya 50"], **SLOTTED)
add("ex-press", "storage/slotted", "Two holes become one", ops=["+A 60", "+B 60", "+C 60", "+D 60", "-0", "-2", "+E 90", "press", "+E 90"], **SLOTTED)

# ── file-organisations ──────────────────────────────────────────────────────
FILE = dict(keys=[23, 8, 41, 14, 35, 2, 29, 17, 50, 11, 38, 5, 44, 32], per=4, find=35, range=[14, 30], add=20)
add("heap", "storage/files", "A heap: put it at the end", "Then nobody knows where a key is.", fixed=True, org="heap", op="insert", **FILE)
add("order", "storage/files", "A sorted file: keep the order", "Count the blocks that one new record changes.", fixed=True, org="sorted", op="insert", **FILE)
add("files", "storage/files", "Four operations, three files", "Choose an operation, then change the file.", **FILE)
add("costs", "storage/costs", "The same for a large file", "Set the number of blocks to 2000. Which entries hardly change?", blocks=STUDENTS // (BLOCK // RECORD))
add("ex-heap-range", "storage/files", "A range in a heap", fixed=True, org="heap", op="range", **FILE)
add("ex-hash-find", "storage/files", "One key in a hashed file", fixed=True, org="hash", op="find", **FILE)
add("ex-hash-range", "storage/files", "A range in a hashed file", fixed=True, org="hash", op="range", **FILE)
add("ask-files", "storage/ask", "Your turn: how many accesses?", ask="The file with rests holds the same 14 keys in 4 blocks. How many block accesses does inserting 20 take?", clue="Which block, and what happens to it afterwards?",
    label="Accesses", options=["1", "2", "4", "6"], what="accesses", run="files", data=dict(fixed=True, org="hash", op="insert", **FILE))
add("binary", "storage/binary", "Searching a sorted file", "Type a key that is not there, for example 50.", blocks=12, per=3, step=3, key=96)
add("ex-fifteen", "storage/binary", "Fifteen blocks", blocks=15, per=2, step=5, key=60)
add("ex-missing", "storage/binary", "A key that is not there", blocks=12, per=3, step=4, key=50)

# ── buffer-manager ──────────────────────────────────────────────────────────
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
FIGS.scene("scene", "One request, down to the disk and back", ["access", "sequential", "fill", "files", "binary", "buffer"], "Six acts. Each one answers what the one before leaves open.")

if __name__ == "__main__":
    FIGS.write()
