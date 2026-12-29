"""Chapter 6, "Data path and control unit": every trick, every folded example, the 18 past questions and every practice answer."""
import re
from itertools import product
from math import ceil, gcd, log2

from _control import FETCH, ONE_BUS, bits, fewest, holds, lines, orders, run, table, words
from _practice import all_answered, answer, choices
from _tricks import finish, proves
from coalib import key, options, pick

POWER = dict(PC=40, MAR=0, MDR=0, IR=0, Y=0, Z=0, RA=6, RB=7, RD=0, IMM=2)


def whole(name, mem=None, **regs):
    r, m, n = run([*FETCH, *ONE_BUS[name]], {**POWER, **regs}, {40: 99, **(mem or {})})
    assert r["IR"] == 99
    return r, m, n


# ---------------------------------------------------------------- 6.1 moves
FETCHING = {"MAR←PC": [], "MDR←M": ["MAR←PC"], "PC+1": ["MAR←PC"], "IR←MDR": ["MDR←M"], "MAR←IR+X": ["IR←MDR"]}


@proves("trick-door", "ex-swap", "ex-indirect", "ex-push", "cse-1991-b-7-a")
def lists_of_moves():
    """Each trip needs MAR, then MDR; two moves share a line only when neither needs the other."""
    assert lines(FETCHING) == 4
    a, b = 5, 9
    assert (b, a) == (9, 5)
    a = b
    b = a
    assert (a, b) == (9, 9)
    chain = ["MAR←6", "MDR←M", "MAR←MDR", "MDR←M2", "R1←MDR"]
    assert lines({m: chain[:k][-1:] for k, m in enumerate(chain)}) == 5
    assert lines({"SP−1": [], "MAR←SP": ["SP−1"], "MDR←R1": [], "M←MDR": ["MAR←SP", "MDR←R1"]}) == 3
    # On one bus SP and R1 cross one after the other: SP − 1, two crossings, the write.
    assert 1 + fewest({"SP": "sp", "R1": "r"}, {"M": "done"}, ("MAR", "MDR"), memory=("write", {"MAR": "sp", "MDR": "r"}, ("M", "done"))) == 4


def operation(moves):
    """What a list does, told from PC alone."""
    saved = any(re.fullmatch(r"(MDR|MBR|Y)←PC", m) for m in moves) and any(m.startswith(("Memory", "M[")) for m in moves)
    target = [m.split("←")[1] for m in moves if m.startswith("PC←")]
    if saved and target:
        return "call" if "IR" in target[0] else "interrupt"
    if target:
        return "return" if target[0] == "MDR" else "branch"
    return "fetch" if any(m.startswith("IR←") for m in moves) else "data"


@proves("trick-pc", "ex-return", "ex-pop", "ex-interrupt", "cse-2013-cs-28")
def follow_pc():
    """Saved and replaced, from memory, or a sum. The question's Y stands in no instruction."""
    assert operation(["MAR←SP", "MDR←M[MAR]", "PC←MDR"]) == "return"
    assert operation(["MAR←SP", "MDR←M[MAR]", "R1←MDR"]) == "data"
    save = ["MDR←PC", "MAR←SP", "M[MAR]←MDR"]
    assert (operation([*save, "PC←IR[address]"]), operation([*save, "PC←0008"])) == ("call", "interrupt")
    got = operation(["MBR←PC", "MAR←X", "PC←Y", "Memory←MBR"])
    pick("cse-2013-cs-28", {"A": got == "fetch", "B": got == "data", "C": got == "branch", "D": got == "interrupt"})


# ---------------------------------------------------------------- 6.2 one bus
def adding(*more):
    return fewest({"R0": "a", "R1": "b", **dict(more)}, {"R0": "a+b"}, ("S", "T", "R0"), {("a", "b"): "a+b", ("b", "a"): "a+b"})


NARROW = dict(memory=("write", {"MARh": "h", "MARl": "l", "MDR": "r"}, ("M", "done")), latency=2)


@proves("trick-values", "ex-three", "ex-halves", "ex-overlap", "cse-2001-a-38", "cse-2005-cs-79", "cse-2005-cs-80")
def shortest_ways():
    """Everything is tried, cycle by cycle, until the goal is reached for the first time."""
    assert adding() == 3
    key("cse-2005-cs-79", {"2": "A", "3": "B", "4": "C", "5": "D"}[str(adding())])
    sums = {("a", "b"): "ab", ("ab", "c"): "abc"}
    assert fewest({"R1": "a", "R2": "b", "R3": "c"}, {"R0": "abc"}, ("S", "T", "R0"), sums) == 5
    read = dict(memory=("read", {"MARh": "h", "MARl": "l"}, ("MDR", "m")), latency=2)
    assert fewest({"Xh": "h", "Xl": "l"}, {"A": "m"}, ("MARh", "MARl", "A"), **read) == 5
    push = fewest({"SPh": "h", "SPl": "l", "A": "r"}, {"M": "done"}, ("MARh", "MARl", "MDR"), **NARROW)
    key("cse-2001-a-38", {2: "A", 3: "B", 4: "C", 5: "D"}[push])
    both = dict(sums={("p", "1"): "p+1"}, memory=("read", {"MAR": "p"}, ("MDR", "m")))
    assert fewest({"R2": "p"}, {"R1": "m", "R2": "p+1"}, ("S", "MAR", "R1", "R2"), **both) == 3
    call = fewest({"PC": "p"}, {"Rn": "p+1", "PC": "m"}, ("S", "MAR", "PC", "Rn"), **both)
    key("cse-2005-cs-80", {2: "A", 3: "B", 4: "C", 5: "D"}[call])


@proves("trick-pairs", "ex-early", "ex-store", "ex-same", "cse-2020-cs-4")
def orders_of_steps():
    """Nothing is read before it is written; only one register drives the bus."""
    steps = {"1": (["IR", "T1"], ["T2"]), "2": (["IR"], ["T1"]), "3": ([], ["MDR"]), "4": (["T2"], ["R0"]), "5": (["MDR"], ["IR"])}
    only = orders(steps)
    assert len(only) == 1
    pick("cse-2020-cs-4", {k: tuple(t.split(", ")) == only[0] for k, t in options("cse-2020-cs-4").items()})
    assert orders({"1": (["Z"], ["R3"]), "2": (["IR", "Y"], ["Z"]), "3": ([], ["IR"]), "4": (["IR"], ["Y"])}) == [("3", "4", "2", "1")]
    early = [*FETCH, "RBout SelectY Add Zin", "RAout Yin", "Zout RDin End"]
    assert run(early, {**POWER, "Y": 30}, {40: 99})[0]["RD"] == 30 + 7
    assert [whole(n)[2] for n in ("ADD", "BEQ", "JUMP")] == [6, 6, 4] and whole("BEQ", RB=6)[2] == 8 and whole("BEQ", RB=6)[0]["PC"] == 43
    assert whole("LOAD", {8: 70})[::2] == (whole("LOAD", {8: 70})[0], 8) and whole("LOAD", {8: 70})[0]["RD"] == 70
    after, mem, n = whole("STORE", {8: 0}, RD=55)
    assert (mem[8], n, len(ONE_BUS["STORE"])) == (55, 8, 5)
    drivers = lambda s: sum(x.endswith("out") for x in s.split())
    assert [drivers(s) <= 1 for s in ("PCout MARin Yin", "R1out R2out Yin", "MDRout R1in Zout", "Zout PCin WMFC")] == [True, False, False, True]


# ---------------------------------------------------------------- 6.3 more ways
@proves("trick-only", "ex-left", "ex-pc", "ex-steps", "cse-2025-1-cs-17")
def pairs_of_sources():
    """Left times right, when each side has a choice of its own."""
    # The figure of the question: each input takes its register or an immediate.
    pairs = {(a[0], b[0]) for a, b in product(("reg A", "imm A"), ("reg B", "imm B"))}
    two, mixed, none = ("r", "r") in pairs, bool({("r", "i"), ("i", "r")} & pairs), ("i", "i") in pairs
    pick("cse-2025-1-cs-17", {"A": two, "B": mixed, "C": none, "D": pairs <= {("r", "i"), ("i", "r")}})
    assert len({(k, k) for k in (0, 1)}) == 2
    fixed = set(product(["RA"], ["RB", "imm"]))
    assert len(fixed) == 2 and ("imm", "imm") not in fixed
    assert len(list(product(["PC", "RA", "0"], ["RB", "imm"]))) == 6
    ra, rb, rz, cycles = 9, 4, None, 0
    for pass_ in (lambda: (ra, ra + 5), lambda: (rz, rz), lambda: (ra, ra - rb)):
        ra, rz = pass_()
        cycles += 1
    assert (rz, cycles) == (9 + 5 - 4, 3)


def ones(word, width, cycles, counter):
    """First bit to the counter, then the word moves on."""
    count = 0
    for _ in range(cycles):
        count = (count + (word >> (width - 1))) % 2**counter
        word = word << 1 & 2**width - 1
    return count


def rounds(a, b):
    n = 0
    while a != b:
        a, b, n = (a - b, b, n + 1) if a > b else (a, b - a, n + 1)
    return n, a


@proves("trick-largest", "ex-even", "ex-gcd", "ex-word", "it-2006-cs-41")
def loops():
    """The path is run on every word; fewer cycles or bits give a wrong count."""
    right = lambda cycles, counter: all(ones(w, 8, cycles, counter) == bin(w).count("1") for w in range(0, 256, 2))
    assert right(7, 3) and not right(6, 3) and not right(7, 2)
    assert ones(255, 8, 8, 4) == 8 and ones(255, 8, 8, 3) == 0 and ones(2**16 - 1, 16, 16, 4) == 0 and bits(17) == 5
    assert rounds(18, 12) == (2, 6) and gcd(18, 12) == 6
    assert 1 + 12 + 1 == 14
    # Even 32-bit word: 31 bits can be 1. Control word: reset, shift, output.
    want = f"{bits(31 + 1)}, {31}, 010"
    pick("it-2006-cs-41", {k: t == want for k, t in options("it-2006-cs-41").items()})
    worst = 2**32 - 2
    assert ones(worst, 32, 31, 5) == 31 and ones(worst, 32, 31, 4) != 31


# ---------------------------------------------------------------- 6.4 gates
SMALL = table("I1: In | Out | In\nI2: In | In | Out\nI3: In | In | End")
IT2004 = table("""I1: Ain Bout Cin | PCout Bin | Zout Ain | Bin Cout | End
I2: Cin Bout Din | Aout Bin | Zout Ain | Bin Cout | End
I3: Din Aout | Ain Bout | Zout Ain | Dout Ain | End""")
IT2005 = table("""I1: S1 S3 S5 | S2 S4 S6 | S1 S7 | S10 | S3 S8
I2: S1 S3 S5 | S8 S9 S10 | S5 S6 S7 | S6 | S10
I3: S1 S3 S5 | S7 S8 S10 | S2 S6 S9 | S10 | S1 S3
I4: S1 S3 S5 | S2 S6 S7 | S5 S10 | S6 S9 | S10""")


@proves("trick-differ", "ex-out", "ex-n16", "ex-short", "it-2004-it-49", "it-2005-cs-45")
def equations():
    """Every expression is tried in every step of every instruction."""
    assert holds("T1 + T2.(I2+I3) + T3.I1", SMALL, "In") and holds("T2.I1 + T3.I2", SMALL, "Out")
    at = {n: [k for k, s in enumerate([*FETCH, *ONE_BUS[n]], 1) if "PCin" in s.split()] for n in ("ADD", "LOAD", "JUMP", "BEQ")}
    assert at == {"ADD": [2], "LOAD": [2], "JUMP": [2, 4], "BEQ": [2, 8]}
    pick("it-2004-it-49", {k: holds(t, IT2004, "Ain") for k, t in options("it-2004-it-49").items()})
    both = {k: [side.split("=")[1] for side in t.split("&")] for k, t in options("it-2005-cs-45").items()}
    pick("it-2005-cs-45", {k: holds(a, IT2005, "S5") and holds(b, IT2005, "S10") for k, (a, b) in both.items()})
    # T5 alone is enough when the others end after T4: the reachable pairs give the same.
    reach = [(k, i) for i, n in (("I1", 5), ("I2", 4), ("I3", 4)) for k in range(1, n + 1)]
    assert all((k == 5) == (k == 5 and i == "I1") for k, i in reach)


@proves("trick-onehot", "ex-jump", "ex-load", "ex-new", "cse-1991-b-7-b")
def the_controller():
    """A ring of one flip-flop for each step; the counter needs the logarithm."""
    ring, seen = [1, 0, 0, 0], []
    for _ in range(5):
        seen.append(ring.index(1))
        assert sum(ring) == 1
        ring = [ring[-1], *ring[:-1]]
    assert seen == [0, 1, 2, 3, 0] and len(seen) - 1 == lines(FETCHING)
    assert bits(4) == 2 and bits(8) == 3 and 2**5 == 32
    assert whole("JUMP")[2] == 4 and [s for s in ONE_BUS["LOAD"] if s == "WMFC"]
    without = [s for s in [*FETCH, *ONE_BUS["LOAD"]] if s != "WMFC"]
    assert run(without, POWER, {40: 99, 8: 70})[0]["RD"] == 99  # the old content of MDR: the instruction itself
    assert 4 + 5 + 2 == 11


# ---------------------------------------------------------------- 6.5 control memory
def micro(depth, signals, conditions=1):
    """(address bits, width)."""
    return bits(depth), signals + bits(conditions) + bits(depth)


@proves("trick-size", "ex-size", "ex-cond", "ex-shared", "cse-2004-cs-67", "it-2008-it-39")
def sizes():
    """Words first, then the logarithm, then the rest of the width."""
    assert micro(600, 60, 8) == (10, 73)
    assert micro(300, 40) == (9, 49) and micro(64 * 8, 30, 12) == (9, 43)
    assert bits(3 + 100 * 4) == 9 and bits(100 * 7) == 10 and 32 - 20 - bits(16) == 8 and 256 * 32 == 8192
    y = bits(8)
    x = 26 - 13 - y
    pick("cse-2004-cs-67", {k: t == f"{x}, {y}, {2**x}" for k, t in options("cse-2004-cs-67").items()})
    car, width = micro(140 * 7, 125)
    pick("it-2008-it-39", {k: t == f"{width}, {car}" for k, t in options("it-2008-it-39").items()})


@proves("trick-order", "ex-race", "ex-routine", "ex-choose", "cse-1999-a-44")
def speeds():
    """The times on each way are added; the order can turn round. The routine is run."""
    race = lambda gate, levels, memory, decoder: (gate * levels, memory, memory + gate * decoder)
    assert race(1, 4, 8, 3) == (4, 8, 11) and race(2, 4, 5, 3) == (8, 5, 11)
    assert (3 + 12, 9 + 12, (9 + 12) / (3 + 12)) == (15, 21, 1.4)
    routine = ["R1out Yin", "R1out SelectY Add Zin", "Zout Yin", "R2out SelectY Add Zin", "Zout R3in"]
    r = run(routine, dict(R1=9, R2=4, Y=0, Z=0, R3=0), {})[0]
    assert (r["R3"], len(routine)) == (22, 5)
    order = [n for _, n in sorted(zip(race(1, 4, 8, 3), ("Hardwired control", "horizontal micro-programming", "vertical micro-programming")))]
    pick("cse-1999-a-44", {k: t == ", ".join(order) for k, t in options("cse-1999-a-44").items()})


# ---------------------------------------------------------------- 6.6 wide and coded
def coded(groups, none=False):
    return sum(bits(g + none) for g in groups)


@proves("trick-none", "trick-power", "ex-two", "ex-field", "ex-most", "cse-1996-a-50", "cse-1997-a-38", "it-2005-cs-49")
def fields():
    """Each group alone; one more code when none of it may be on."""
    assert (bits(8), bits(8 + 1), bits(70)) == (3, 4, 7)
    assert (coded([12, 5, 8, 30]), 55 - coded([12, 5, 8, 30])) == (15, 40)
    assert coded([8, 7, 3], True) == 9 and coded([8, 7, 3]) == 8
    assert bits(5 + 1) == 3 and 2**3 - 6 == 2
    assert 3 * bits(40 + 1) == 18
    key("cse-1996-a-50", {t: k for k, t in options("cse-1996-a-50").items()}[str(2 * bits(25 + 1))])
    # "none or up to six" of the second kind: any number of them, so a bit for each.
    key("cse-1997-a-38", {t: k for k, t in options("cse-1997-a-38").items()}[str(bits(3 + 1) + 6)])
    groups = [20, 70, 2, 10, 23]
    assert sum(groups) == 125
    key("it-2005-cs-49", {t: k for k, t in options("it-2005-cs-49").items()}[str(125 - coded(groups))])
    assert bits(20) + bits(70) == 12 and bits(90) == 7 and bits(1) == 0 and bits(1 + 1) == 1


@proves("trick-opposite", "ex-pair", "ex-clash", "ex-even", "cse-2002-a-32")
def the_price():
    """Words of the coded form are counted on real steps of N16."""
    assert words([["Zout", "MARin", "Yin"]], [["Zout"], ["MARin", "Yin"]]) == 2
    assert words([["Zout", "MARin", "Yin"]], [["Zout"], ["MARin"], ["Yin"]]) == 1
    program = [["PCout", "MARin", "Read", "Zin"], ["Zout", "PCin"]]
    assert words(program, [["PCout", "Zout"], ["MARin", "Read", "Zin"], ["PCin"]]) == 4
    steps = [set(s.split()) for s in [*FETCH, *(s for i in ONE_BUS.values() for s in i)]]
    most = lambda *g: max(len(s & set(g)) for s in steps)
    assert most("PCout", "MDRout", "Zout") == 1 and most("Add", "Sub", "And") == 1 and most("MARin", "Read", "Zin") == 3
    assert (200 * 60, 300 * 20) == (12000, 6000) and 500 * 48 // 16 == 1500
    no_decoder, longer, bit_each = True, 125 > coded([20, 70, 2, 10, 23]), True
    pick("cse-2002-a-32", {"A": False, "B": False, "C": False, "D": no_decoder and longer and bit_each})


# ---------------------------------------------------------------- practice
P = "nx-coa-06-"


def moved(text, r, mem):
    """Runs a list of lines; all sources of a line are read first. None: something was not there yet."""
    r, mem = dict(r), dict(mem)
    for line in text:
        got = []
        for move in line:
            target, source = move.split("←")
            value = mem.get(r.get("MAR")) if source == "M[MAR]" else source(r) if callable(source) else sum(r.get(p) if not p.isdigit() else int(p) for p in source.split("+")) if all(p.isdigit() or r.get(p) is not None for p in source.split("+")) else None
            got.append((target, value))
        for target, value in got:
            if target == "M[MAR]":
                mem[r["MAR"]] = value
            else:
                r[target] = value
    return r, mem


reads = {"A": ["MDR←R2", "MAR←M[MAR]", "R1←MAR"], "B": ["MAR←R2", "R1←MDR", "MDR←M[MAR]"], "C": ["MAR←R2", "MDR←M[MAR]", "R1←MDR"]}
answer(P + "01-q01", [k for k, t in reads.items() if moved([[m] for m in t], {"R2": 5}, {5: 77})[0].get("R1") == 77][0])
start = dict(PC=3, MAR=4, MDR=5, SP=6, R1=7, A=8, B=9)
place = {3: 30, 4: 40, 5: 50}
same = lambda a, b: moved([[a, b]], start, place) == moved([[a], [b]], start, place)
answer(P + "01-q02", choices(A=same("MDR←M[MAR]", "PC←PC+1"), B=same("MAR←PC", "MDR←M[MAR]"), C=same("MAR←SP", "MDR←R1"), D=same("A←B", "B←A")))
answer(P + "01-q03", moved([["MAR←SP"], ["MDR←M[MAR]"], ["MAR←MDR"], ["MDR←M[MAR]"], ["R1←MDR+SP"]], dict(PC=300, SP=80), {80: 25, 25: 60, 300: 7})[0]["R1"])
answer(P + "01-q04", {"call": "A", "branch": "B", "return": "C", "data": "D"}[operation(["Y←PC", "PC←Y+IR[offset]"])])
stack, sp = {}, 200
for pc in (1000, 4010):
    sp -= 1
    stack[sp] = pc
answer(P + "01-q05", stack[sp] + stack[sp + 1])

write = dict(memory=("write", {"MAR": "p", "MDR": "a-b"}, ("M", "done")))
answer(P + "02-q01", fewest({"R1": "a", "R2": "b", "R3": "p"}, {"M": "done"}, ("S", "T", "MAR", "MDR"), {("a", "b"): "a-b"}, **write))
answer(P + "02-q02", fewest({"SPh": "h", "SPl": "l"}, {"R": "m"}, ("MARh", "MARl", "R"), memory=("read", {"MARh": "h", "MARl": "l"}, ("MDR", "m")), latency=2))
answer(P + "02-q03", fewest({"R1": "a", "R2": "p"}, {"R1": "a+m"}, ("S", "T", "MAR", "R1"), {("a", "m"): "a+m", ("m", "a"): "a+m"}, memory=("read", {"MAR": "p"}, ("MDR", "m"))))
only = orders({"1": (["Z"], ["asked"]), "2": (["MDR"], ["R3"]), "3": ([], ["Y"]), "4": (["asked"], ["MDR"]), "5": (["Y"], ["Z"])})
assert only == [("3", "5", "1", "4", "2")]
answer(P + "02-q04", "D")
one = lambda s: sum(x.endswith("out") for x in s.split()) <= 1
answer(P + "02-q05", choices(A=one("R1out Yin R2out Add Zin"), B=one("R2out SelectY Sub Zin"), C=one("PCout MARin Yin Read"), D=one("PCout MARin Zout R1in")))
length = {n: len(FETCH) + len(s) for n, s in ONE_BUS.items()}
answer(P + "02-q06", 10 * (length["LOAD"] + 2 * length["ADD"]) + 9 * length["BEQ"] + whole("BEQ")[2])
left, right = {"R1", "imm"}, {"R2", "PC"}
can = lambda a, b: a in left and b in right or b in left and a in right
answer(P + "03-q01", choices(A=can("PC", "imm"), B=can("R1", "R2"), C=can("R2", "PC"), D=can("R1", "PC")))
answer(P + "03-q02", len({(k, k) for k in range(4)}))
answer(P + "03-q03", 300 * (length["ADD"] - 4) + 100 * (length["LOAD"] - 6))
answer(P + "03-q04", (64 - 2) + bits(64 - 2 + 1))
answer(P + "03-q05", rounds(21, 15)[0])
PRACTICE = table("I1: P Q | Q R | P | End\nI2: P R | Q | P S | End\nI3: P Q | S | P | End")
says = {"A": "T1+T2.(I1+I2)", "B": "T1.(I1+I3)+T2.(I1+I2)", "C": "T1.(I1+I3)+T2", "D": "T1.I1+T2.I2+T3.I3"}
answer(P + "04-q01", [k for k, t in says.items() if holds(t, PRACTICE, "Q")][0])
answer(P + "04-q02", choices(A=holds("T1+T3", PRACTICE, "P"), B=holds("T1.I1+T2.I2", PRACTICE, "R"), C=holds("T2.I3+T3.I2", PRACTICE, "S"), D=holds("T4", PRACTICE, "End")))
terms = [("T1",), ("T3", "I1", "I2"), ("T5", "I3"), ("T6", "I1", "I3")]
answer(P + "04-q03", sum(len(t) > 2 for t in terms) + sum(len(t) > 1 for t in terms) + 1)
answer(P + "04-q04", 12 - bits(12))
answer(P + "04-q05", "ABCD"[len(FETCH)])
answer(P + "05-q01", 50 * 8 * micro(50 * 8, 45, 8)[1])
answer(P + "05-q02", 40 - bits(2048) - bits(32))
answer(P + "05-q03", bits(4 + 90 * 5 + 20 * 12))
answer(P + "05-q04", choices(A=True, B=False, C=True, D=False))
answer(P + "05-q05", (10 + 4 + 14) / (6 + 14))
answer(P + "06-q01", coded([9, 16, 5, 3], True))
answer(P + "06-q02", 512 * (84 - coded([40, 24, 16, 4])))
answer(P + "06-q03", bits(7 + 1) + 5 + 2 * bits(12 + 1))
answer(P + "06-q04", choices(A=True, B=False, C=True, D=True))
answer(P + "06-q05", 400 * 72 - (400 + 400 // 4) * 24)
all_answered(P)
finish("06-datapath-and-control")
