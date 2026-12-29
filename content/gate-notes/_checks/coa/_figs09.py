"""The figure files of chapter 9 (cache), content/gate-notes/coa/machines/coa-09-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/coa/_figs09.py --write

Only inputs stand here. Everything a figure shows is worked out from them by client/src/motion/computer/cache/.
"""
import json
import os
import sys

from coalib import ROOT

K, M = 1024, 1024 * 1024
FIGS = {}


def fig(name, view, title, hint=None, large=False, **data):
    f = {"kind": "computer", "view": f"cache/{view}" if "/" not in view else view, "title": title}
    if hint:
        f["hint"] = hint
    if large:
        f["wide"] = True
    f["data"] = data
    assert name not in FIGS, name
    FIGS[name] = f


# ---------------------------------------------------------------- 01 why a cache
DESK = {"who": "You", "cache": "Desk", "memory": "Library", "block": "book", "set": "place", "ask": "you need"}
BOOKS = ["Maths", "Atlas", "Bio", "Music", "Art", "Tamil"]
fig("desk", "run", "Books on a desk", "Tap a book in the library: you need it next.", True,
    tries=["Maths, Bio, Maths, Bio, Atlas, Maths, Music, Maths"], lines=3, ways=3, memory=6, names=DESK, things=BOOKS)
fig("neighbours", "run", "A miss brings the neighbours along", "Tap a block in memory, or write your own words.", True,
    tries=["0, 1, 2, 3, 16, 17, 0, 1", "0, 4, 8, 12, 16, 0", "5, 5, 5, 6, 7, 8"], lines=4, ways=4, per=4, memory=8)
fig("guess", "guess", "Hit or miss? You say it", None, True, list="8, 9, 20, 10, 21, 11, 12, 8", lines=4, ways=4, per=4)
fig("ex-same", "run", "One word, again and again", "The first use pays, the others do not.", tries=["6, 6, 6, 6, 6"], lines=2, ways=2, per=4)
fig("ex-stride", "run", "Every fourth word", "Each step lands in a new block.", tries=["0, 4, 8, 12, 16, 20", "0, 2, 4, 6, 8, 10"], lines=4, ways=4, per=4)
fig("ex-two-runs", "run", "Two tables read in turn", "A word from here, a word from there.", tries=["0, 32, 1, 33, 2, 34, 3, 35, 4, 36"], lines=4, ways=4, per=4)
fig("blocks", "blocks", "One program, seven sizes of a block", "The cache stays as large as it is. Only the size of its blocks changes.", True, size=512, sizes=[256, 512, 1024, 4096])
fig("ex-walk", "array", "Sixteen words, two sizes of a block", "Choose 4 or 8 words in a block. The cache keeps its size.", rows=1, cols=16, per=4, perOf=[4, 8], lines=4)
fig("ex-big-blocks", "run", "Only two lines are left", "Three places are in use, but there are two lines.", tries=["0, 40, 80, 1, 41, 81, 2, 42"], lines=2, ways=2, per=16)

# ---------------------------------------------------------------- 02 direct mapped
fig("tickets", "wrap", "Eight hooks for all tickets", "Write another ticket number.", True, tries=["21", "8", "30", "13"], sets=8,
    names={"block": "ticket", "set": "hook", "round": "round", "intro": "The numbers over the picture are the hooks of a cloakroom."})
fig("split", "split", "One address is cut into three", "Write another address, in hex (0x…) or decimal.", True,
    tries=["0xB6", "0x36", "0x5C", "0x08"], bits=8, size=32, block=4, holds={"5": 5, "7": 2, "1": 0, "3": 6})
fig("fields", "fields", "From the sizes to the three fields", "Change a size and watch which field answers.", True,
    bits=32, size=16 * K, block=64, sizes=[8 * K, 16 * K, 64 * K, M], blocks=[16, 32, 64, 128])
fig("ex-words", "fields", "Every address names a word", None, bits=24, size=8 * K, block=16, unit="word")
fig("ex-hex", "split", "Cut a hex address", None, tries=["0x3A7C", "0x3A80", "0xFA7C"], bits=16, size=4 * K, block=16)
fig("ex-next", "split", "The next byte may be in another block", None, tries=["0x5DF", "0x5E0"], bits=12, size=512, block=32)
fig("wrap", "wrap", "Memory laid round and round over the lines", "Choose a block, or another number of lines.", True, tries=["22", "6", "9", "15"], sets=8, setsOf=[4, 8])
fig("ex-place", "wrap", "Where does block 13 go?", None, tries=["13", "5"], sets=4)
fig("ex-memory", "back", "The size of memory from the tag", None, find="bits", bits=22, size=64 * K, ways=1, tags=[6, 4, 8])
fig("ex-largest", "split", "Cut so that the line is 26", None, tries=["0x1D680"], bits=18, size=4 * K, block=64)
fig("cut", "cut", "Cut this address yourself", None, True, addr="0x2F4C", bits=16, size=2 * K, block=16)

# ---------------------------------------------------------------- 03 set associative
fig("keys", "run", "Two hooks in every row", "The remainder after dividing by 4 names the row. In the row any free hook will do.", True,
    tries=["11, 21, 11, 42, 21, 31, 11"], lines=8, ways=2, names={"who": "Guard", "cache": "Board", "memory": "Office", "block": "key", "set": "row", "ask": "asked"})
fig("clash", "run", "Two blocks, one place", "Give each set two lines. What happens to the misses?", True, tries=["0, 4, 0, 4, 0, 4", "0, 4, 8, 0, 4, 8", "1, 5, 2, 1, 5, 2"], lines=4, ways=1, waysOf=[1, 2, 4], memory=12)
fig("fold", "fold", "The lines fold into sets", "The marked lines are the ones where the block may stand.", True, lines=8, tries=["13", "6", "40"], bits=12, block=16)
fig("sets", "fields", "Fields of a set associative cache", "Change the lines in a set: one bit moves.", True,
    bits=32, size=32 * K, block=64, ways=4, sizes=[16 * K, 32 * K, 256 * K], waysOf=[1, 2, 4, 8])
fig("ex-set-words", "fields", "Sets counted in words", None, bits=18, size=2 * K, block=32, ways=4, unit="word")
fig("ex-all", "fields", "Free choice of the line", None, bits=24, size=2 * K, block=32, ways=64)
fig("ex-set-split", "split", "Which set does it go to?", None, tries=["0x4D2A6", "0x5D2A6"], bits=20, size=16 * K, block=32, ways=4)
fig("back", "back", "The tag without the size of a block", "One way of the cache decides the tag.", True, find="tag", bits=36, size=256 * K, ways=4, waysOf=[1, 2, 4, 8, 16], sizes=[64 * K, 256 * K, M])
fig("ex-ways", "back", "How many lines in a set?", None, find="ways", bits=32, size=8 * K, ways=4, tags=[21, 20, 22])
fig("ex-size", "back", "How large is the cache?", None, find="size", bits=30, size=64 * K, ways=8, tags=[17, 16], waysOf=[2, 4, 8])
fig("ex-more-ways", "back", "From direct mapped to eight ways", None, find="tag", bits=28, size=128 * K, ways=8, waysOf=[1, 8])
fig("which", "wrap", "A block has one set and two lines", "Choose a block; the picture shows its rivals.", True, tries=["11", "4", "14"], sets=4, setsOf=[2, 4, 8], ways=2)
fig("ex-lines", "wrap", "Lines in a row, set after set", None, tries=["27", "10"], sets=8, ways=2)
fig("ex-three", "run", "Three rivals, two lines", None, tries=["1, 5, 9, 1, 5, 9", "1, 5, 1, 5, 9, 9"], lines=8, ways=2)
fig("ex-unchanged", "fields", "Double the ways, watch the offset", "Press through 1, 2, 4 and 8 ways.", bits=20, size=4 * K, block=32, ways=2, waysOf=[1, 2, 4, 8])
fig("cut-set", "cut", "Cut it for sets", None, True, addr="0x9E64", bits=16, size=4 * K, block=32, ways=4)

# ---------------------------------------------------------------- 04 replacement
fig("jars", "run", "Room for three jars", "The front of the queue goes back to the cupboard next.", True,
    tries=["Salt, Oil, Sugar, Salt, Tea, Oil"], lines=3, ways=3, queue=True, memory=5, policies=["lru", "fifo"], things=["Salt", "Oil", "Sugar", "Tea", "Rice"],
    names={"who": "Cook", "cache": "Table", "memory": "Cupboard", "block": "jar", "set": "place", "ask": "needs"})
fig("replace", "run", "Who has to go?", "Switch the rule, and watch the queue under the picture.", True,
    tries=["7, 0, 1, 7, 2, 7, 0, 3", "1, 2, 3, 1, 4, 1, 2", "1, 2, 3, 4, 1, 2, 3, 4"], lines=3, ways=3, queue=True, policies=["lru", "fifo", "opt"], policy="lru")
fig("compare", "compare", "One list under three rules", "Write your own list and find one where FIFO wins.", True, tries=["2, 5, 1, 2, 7, 2, 5, 1, 7", "1, 2, 3, 4, 1, 2, 5, 1, 2", "3, 1, 3, 2, 4, 3, 1"], ways=3, waysOf=[2, 3, 4])
fig("ex-lru", "run", "Six accesses with LRU", None, tries=["4, 9, 4, 6, 9, 4"], lines=2, ways=2, queue=True)
fig("ex-in-sets", "run", "Each set has a queue of its own", None, tries=["0, 2, 4, 0, 1, 6, 0"], lines=4, ways=2)
fig("ex-more-lines", "compare", "More lines, more misses?", None, tries=["1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5"], ways=3, waysOf=[3, 4])
fig("leaves", "guess", "Who leaves? You say it", None, True, list="3, 8, 5, 3, 1, 8, 5", lines=3, ways=3, leaves=True)
fig("distance", "distance", "Count the others in between", "Only different blocks count, and only those since the last use.", True, tries=["1, 2, 3, 2, 1, 4, 5, 2", "6, 7, 6, 7, 8, 6", "1, 2, 3, 4, 1"], ways=3)
fig("ex-gap", "distance", "Repeats count once", None, tries=["9, 4, 4, 5, 4, 9"], ways=3)
fig("ex-round", "distance", "Round and round, one too many", None, tries=["1, 2, 3, 4, 1, 2, 3, 4"], ways=3)
fig("kinds", "kinds", "Whose fault is a miss?", "Change the lines in a set. Which kind of miss disappears?", True, tries=["0, 4, 0, 4, 1, 2, 3, 5, 0, 1", "0, 1, 2, 3, 4, 0, 1", "0, 8, 0, 8, 0"], lines=4, ways=1, waysOf=[1, 2, 4])
fig("ex-only-conflict", "kinds", "Room enough, but not here", None, tries=["2, 10, 2, 10, 2"], lines=8, ways=1)
fig("ex-only-capacity", "kinds", "Too many for any cache of this size", None, tries=["0, 1, 2, 3, 4, 0, 1, 2, 3, 4"], lines=4, ways=4)

# ---------------------------------------------------------------- 05 writes
fig("notebook", "writes", "A notebook and the big ledger", "A star marks a page that is newer than the ledger.", True, tries=["R 1, W 1, W 1, W 1, R 2"], lines=1,
    names={"who": "Shop", "cache": "Notebook", "memory": "Ledger", "block": "page"})
fig("writes", "writes", "Write back and write through", "Switch the rule and compare the table at the end.", True, tries=["R 4, W 4, W 4, W 4, R 8, R 4", "W 1, W 5, W 1, W 5", "R 2, W 2, R 6, R 2"], lines=4)
fig("evict", "writes", "A read that causes a write", "Watch the second read under both rules.", True, tries=["W 3, R 7, R 3, W 3", "R 3, R 7, R 3"], lines=4)
fig("ex-clean", "writes", "A clean block just goes", None, tries=["R 0, R 4, R 0"], lines=4)
fig("ex-write-miss", "writes", "A write that misses", None, tries=["W 6, R 6"], lines=4)
fig("ex-count-bus", "writes", "Ten writes to two blocks", None, tries=["W 1, W 1, W 1, W 2, W 2, W 1, W 2, W 1, W 2, W 2"], lines=4)
fig("mix", "mix", "Four kinds of access", "Change the share of reads, or the hit rate.", True, reads=70, hit=80, times={"rh": 2, "rm": 20, "wh": 3, "wm": 30})
fig("ex-mix", "mix", "Half reads, half writes", None, reads=50, hit=90, times={"rh": 1, "rm": 11, "wh": 1, "wm": 21})
fig("ex-through", "mix", "Every write waits for memory", None, reads=80, hit=95, times={"rh": 1, "rm": 21, "wh": 20, "wm": 20})

# ---------------------------------------------------------------- 06 hardware
def clerks():
    """Two clerks look at the same shelf at the same time: the two ways of a set, before the circuit is drawn."""
    def box(i, name, x, y, w=13, h=4.4, hue="memory"):
        return {"id": i, "shape": "box", "name": name, "at": [x, y, w, h], "hue": hue}
    names = [("you", "Visitor", "register"), ("a", "Clerk A", "alu"), ("b", "Clerk B", "alu"), ("sa", "Cupboard A, shelf 2", "memory"), ("sb", "Cupboard B, shelf 2", "memory"), ("desk", "Counter", "register")]
    def draw(cols, rows, at, wires):
        return {"plain": True, "cols": cols, "rows": rows, "parts": [box(i, n, *at[i], hue=h) for i, n, h in names], "wires": [{"id": i, "pts": p, "arrow": "end"} for i, p in wires.items()]}
    wide = draw(62, 20, {"you": (0, 7.8), "a": (19, 1), "b": (19, 14.6), "sa": (38, 1, 23), "sb": (38, 14.6, 23), "desk": (43, 7.8)}, {
        "aska": [[13, 9.2], [16, 9.2], [16, 3.2], [19, 3.2]], "askb": [[13, 10.8], [16, 10.8], [16, 16.8], [19, 16.8]],
        "looka": [[32, 3.2], [38, 3.2]], "lookb": [[32, 16.8], [38, 16.8]], "givea": [[49.5, 5.4], [49.5, 7.8]], "giveb": [[49.5, 14.6], [49.5, 12.2]]})
    narrow = draw(34, 34, {"you": (10.5, 0), "a": (0, 9), "b": (18, 9), "sa": (0, 18, 16), "sb": (18, 18, 16), "desk": (10.5, 28)}, {
        "aska": [[14, 4.4], [14, 6.6], [6.5, 6.6], [6.5, 9]], "askb": [[20, 4.4], [20, 6.6], [24.5, 6.6], [24.5, 9]],
        "looka": [[6.5, 13.4], [6.5, 18]], "lookb": [[24.5, 13.4], [24.5, 18]], "givea": [[8, 22.4], [8, 30.2], [10.5, 30.2]], "giveb": [[26, 22.4], [26, 30.2], [23.5, 30.2]]})
    return {"wide": wide, "narrow": narrow, "steps": [
        {"title": "A visitor wants a parcel", "why": "The note says: Rao, shelf 2. Every shelf 2 holds one parcel, and there are two cupboards.", "values": {"you": "Rao, shelf 2"}, "tones": {"you": "now"}},
        {"title": "Both clerks go at once", "why": "Each has their own cupboard. Nobody waits until the other has looked, so two clerks need no more time than one.", "tones": {"aska": "now", "askb": "now", "a": "seen", "b": "seen"}, "tokens": [{"id": "n1", "name": "shelf 2", "via": ["aska"]}, {"id": "n2", "name": "shelf 2", "via": ["askb"]}]},
        {"title": "Each reads the name on a parcel", "why": "The shelf alone proves nothing: many people have shelf 2. Only the name on the parcel tells whose it is.", "values": {"sa": "Das", "sb": "Rao"}, "tones": {"looka": "now", "lookb": "now", "sa": "seen", "sb": "seen"}},
        {"title": "One says no, one says yes", "why": "Das is not Rao. Rao is Rao. At most one clerk can say yes, because no parcel lies in both cupboards.", "values": {"a": "no", "b": "yes"}, "tones": {"a": "gone", "b": "done"}},
        {"title": "Only that parcel goes over the counter", "why": "Somebody has to look at the two answers and let the right parcel pass. This small choice is the price of having two cupboards.", "values": {"desk": "parcel of Rao"}, "tones": {"giveb": "now", "desk": "done"}, "tokens": [{"id": "p", "name": "Rao", "via": ["giveb"]}], "result": "two looks at once, then one choice"},
    ]}


fig("clerks", "story/board", "Two clerks, two cupboards", None, True, **clerks())
fig("circuit", "circuit", "Two ways answer an address", "Try an address that misses.", True, tries=["0x6A", "0x9C", "0x34", "0xF1"], bits=8, block=4,
    holds=[[[2, "ink"], [11, "sun"]], [[9, "cat"], None], [[6, "tea"], [1, "owl"]], [[9, "map"], [4, "red"]]])
fig("entry", "entry", "What stands beside the data", "Change the lines in a set and follow the tag.", True, bits=32, size=64 * K, block=32, ways=4, waysOf=[1, 2, 4, 8], sizes=[16 * K, 64 * K, 512 * K],
    extra=[{"name": "Valid", "short": "V", "bits": 1, "why": "After switching on, the lines hold rubbish. This bit says whether the line counts at all."},
           {"name": "Dirty", "short": "D", "bits": 1, "why": "Only with write back: 1 means that the line is newer than memory and has to go home."},
           {"name": "Replacement", "short": "R", "bits": 2, "why": "To choose who goes, the cache remembers something about the last uses. A question says how many bits; here 2."}])
V = {"name": "Valid", "short": "V", "bits": 1, "why": "It says whether the line holds anything at all."}
D = {"name": "Dirty", "short": "D", "bits": 1, "why": "Write back needs it: the line is newer than memory."}
fig("ex-only-tags", "entry", "Tags alone", None, bits=24, size=8 * K, block=16, ways=1, extra=[])
fig("ex-valid-dirty", "entry", "Tag, valid and dirty", None, bits=32, size=16 * K, block=64, ways=2, extra=[V, D])
fig("ex-directory", "entry", "A full directory", None, bits=36, size=128 * K, block=32, ways=8, extra=[V, D, {"name": "LRU", "short": "R", "bits": 3, "why": "Three bits say which of 8 places in the queue the line has."}])
fig("delay", "delay", "How long does a hit take?", "More lines in a set: a wider tag, and a choice at the end.", True, bits=32, size=16 * K, block=32, ways=2, waysOf=[1, 2, 4, 8], perBit=0.1, mux=0.5, read=0.8)
fig("ex-direct-delay", "delay", "One comparator, no choice", None, bits=32, size=64 * K, block=64, ways=1, perBit=0.05, mux=0.4, read=1.0)
fig("ex-four-delay", "delay", "Four ways, two stages", None, bits=32, size=64 * K, block=64, ways=4, perBit=0.05, mux=0.4, read=1.0)

# ---------------------------------------------------------------- 07 arrays
fig("sheets", "array", "Stamps on sheets", "Walk the other way and count how often you change the sheet.", True, rows=4, cols=4, per=4, lines=1, turn=True, names={"element": "stamp", "block": "sheet"})
fig("walk", "array", "A matrix, by rows and by columns", "Turn the walk round. Then give the cache more lines.", True, rows=8, cols=8, per=4, lines=4, turn=True, by="rows", linesOf=[2, 4, 8, 16])
fig("pass", "array", "One pass over an array", "The first word of each block pays for all of it.", True, rows=1, cols=24, per=4, lines=4, linesOf=[2, 4, 8])
fig("ex-back", "array", "From the end to the start", None, rows=1, cols=16, per=4, lines=4, back=True)
fig("ex-twice", "array", "Twice over the same array", None, rows=1, cols=16, per=4, lines=4, passes=2, linesOf=[4, 2])
fig("ex-too-big", "array", "Six blocks, four lines, twice", "Only the lines that were used twice miss again.", rows=1, cols=24, per=4, lines=4, passes=2)
fig("matrix", "array", "Two walks over one matrix", "Which walk misses less, and with how many lines does it stop to matter?", True, rows=8, cols=8, per=8, lines=4, turn=True, by="cols", linesOf=[4, 8])
fig("ex-cols", "array", "Down the columns", None, rows=4, cols=8, per=4, lines=2, by="cols", turn=True)
fig("ex-cols-fit", "array", "Down the columns, with room", None, rows=4, cols=8, per=4, lines=8, by="cols")
fig("vars", "vars", "Who throws out whom?", "Write your own addresses. When do two variables fight?", True, tries=["P=1A40, Q=3A44, R=1A48, S=2B80", "P=1000, Q=1010, R=1020", "A=0040, B=0440, C=0840"], bits=16, size=K, block=16)
fig("ex-friends", "vars", "Two in one block", None, tries=["X=2F08, Y=2F0C"], bits=16, size=K, block=16)
fig("ex-rivals", "vars", "Same line, other tag", None, tries=["X=2F08, Y=6F08"], bits=16, size=K, block=16)
fig("ex-two-way", "vars", "Rivals with two lines", None, tries=["X=2F08, Y=6F08, Z=AF08", "X=2F08, Y=6F08"], bits=16, size=2 * K, block=16, ways=2)

# ---------------------------------------------------------------- 08 average time
fig("milk", "average", "Milk from the corner shop", "Some days the shop has none, and you go on to the market.", True, hit=80, t=5, miss=30, unit="min", names={"hit": "in the shop", "miss": "on to the market", "many": "days"})
fig("average", "average", "Twenty accesses on one clock", "Change the hit rate, then read the number the other way.", True, hit=90, t=2, miss=60, both=True)
fig("both", "average", "50 ns more, or 50 ns in all?", "Switch the meaning of the number and compare the two averages.", True, hit=80, t=5, miss=50, both=True, reading="whole")
fig("ex-extra", "average", "The penalty comes on top", None, hit=95, t=4, miss=80)
fig("ex-whole", "average", "The whole miss is given", None, hit=75, t=10, miss=90, reading="whole")
fig("target", "target", "Which hit rate is enough?", "Pull the point along the line.", True, t0=5, h0=0.9, t1=8, penalty=100)
fig("ex-wish", "target", "A wished average", None, t0=2, h0=0.9, t1=2, penalty=40, wish=6)
fig("ex-slower", "target", "Larger, but slower", None, t0=4, h0=0.75, t1=9, penalty=60)

# ---------------------------------------------------------------- 09 two levels
fig("places", "levels", "Drawer, cellar, shop", "Nobody goes to the shop without looking in the drawer and the cellar.", True, many=1000, m1=20, m2=25, t1=1, t2=5, t3=40, names={"who": "wishes", "l1": "the drawer", "l2": "the cellar", "mem": "the shop", "unit": "min"})
fig("levels", "levels", "What falls through two levels", "Change a miss rate and watch the last bar.", True, many=1000, m1=10, m2=20, t1=1, t2=10, t3=100)
fig("ex-levels", "levels", "Two levels and memory", None, many=1000, m1=5, m2=40, t1=2, t2=12, t3=150)
fig("ex-one-gone", "levels", "Without the second level", None, many=1000, m1=5, m2=100, t1=2, t2=0, t3=150)
fig("ex-served", "levels", "The same machine with added times", None, many=1000, m1=10, m2=20, t1=2, t2=10, t3=100)
fig("mpki", "levels", "Out of 1000 instructions", "Accesses are more than instructions.", True, many=1000, per=1.5, m1=10, m2=20, t1=1, t2=10, t3=100, time=False)
fig("ex-mpki", "levels", "How many trips to memory?", None, many=1000, per=1.25, m1=8, m2=15, t1=1, t2=10, t3=100, time=False)
fig("ex-global", "levels", "Two rates for one cache", None, many=1000, per=1.2, m1=25, m2=10, t1=1, t2=10, t3=100, time=False)
fig("pieces", "pieces", "A block moves in pieces", "Give the bus more words at once.", True, b1=4, b2=8, w1=4, w2=2, t1=1, t2=10, t3=80, widths=[1, 2, 4, 8])
fig("ex-up", "pieces", "From L2 to L1 only", None, b1=8, b2=16, w1=4, w2=4, t1=2, t2=15, t3=100, at="L2")
fig("ex-both-ways", "pieces", "From memory to L1", None, b1=4, b2=16, w1=4, w2=8, t1=1, t2=12, t3=120)
fig("two", "two", "What must L1 do when a block leaves L2?", "Let L1 keep its block, and watch the red place.", True, tries=["1, 2, 1, 3, 1, 4, 1, 5, 1", "1, 2, 3, 4, 5, 6, 1"], l1={"sets": 1, "ways": 2}, l2={"sets": 1, "ways": 4})
fig("ex-same-size", "two", "L2 as small as L1", None, tries=["1, 2, 1, 3", "1, 2, 3, 1"], l1={"sets": 1, "ways": 2}, l2={"sets": 1, "ways": 2}, inclusive=False)
fig("ex-fewer-ways", "two", "Large L2, but one place", None, tries=["0, 4, 0, 4"], l1={"sets": 1, "ways": 2}, l2={"sets": 4, "ways": 1}, inclusive=True)

ID = "coa-09-"
DIR = os.path.join(ROOT, "content/gate-notes/coa/machines")


def text(name):
    return json.dumps(FIGS[name], ensure_ascii=False, indent=1) + "\n"


def check():
    """The files in the folder are the ones written here, and none is left over."""
    there = {f[len(ID):-5] for f in os.listdir(DIR) if f.startswith(ID)}
    assert there == set(FIGS), f"only here or only there: {sorted(there ^ set(FIGS))}"
    old = [n for n in FIGS if open(os.path.join(DIR, f"{ID}{n}.json"), encoding="utf-8").read() != text(n)]
    assert not old, f"run _figs09.py --write: {old}"


if __name__ == "__main__" and "--write" in sys.argv:
    for n in FIGS:
        open(os.path.join(DIR, f"{ID}{n}.json"), "w", encoding="utf-8").write(text(n))
    for f in os.listdir(DIR):
        if f.startswith(ID) and f[len(ID):-5] not in FIGS:
            os.remove(os.path.join(DIR, f))
    print(f"{len(FIGS)} figures written")
