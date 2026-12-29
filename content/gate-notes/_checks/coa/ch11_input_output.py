"""Chapter 11, "Input and output": every number of the lessons, their practice questions and all 32 past questions."""
from fractions import Fraction as F
from itertools import product
from math import ceil, floor

from _arbiter import choose, rides, winner, wires
from _devices import block_share, bus, found_at, frame, polling, refills, serve, stolen
from _n16 import assemble, run
from _practice import all_answered, answer
from _tricks import finish, proves
from coalib import key, options, pick

S = 10**6  # microseconds in a second


def bits(data, parity, stop):
    return len(frame(ord("A"), data, parity, stop))


def saved(start, sizes, k, each):
    """The address after the k-th instruction."""
    return start + sum(sizes[:k]) * each


# ---------------------------------------------------------------- talking to devices
assert 200 * bits(8, True, 1) == 2200
assert polling(25, 30, 2, 400) == 2000 and F(2000, S) == F(2, 1000)


@proves("trick-mapped", "cse-2005-cs-20")
def devices_are_memory():
    """Without I/O instructions only memory protection is left, and the operating system sets it up."""
    guards = {"A": "operating system" in options("cse-2005-cs-20")["A"], "B": False, "C": False, "D": False}
    pick("cse-2005-cs-20", guards)


@proves("ex-print", "ex-space", "ex-protect")
def addresses_used_by_devices():
    """F000 to FFFF are 4 KB of 64."""
    assert (0xFFFF - 0xF000 + 1) == 4096 and 64 - 4096 // 1024 == 60 and 0xF001 >= 0xF000


@proves("trick-frame", "ex-seven", "ex-rate", "cse-1998-a-16", "it-2004-it-11")
def the_frame():
    """Start, data, parity, stop; a line of a screen is bits over time instead."""
    assert 120 * bits(7, True, 1) == 1200 and 100 * bits(7, False, 1) == 900
    assert 9600 // bits(8, False, 1) == 960 and F(8, bits(8, False, 1)) == F(8, 10)
    need = 300 * bits(8, True, 2)
    assert need == 3600
    enough = {k: int(t.split()[0]) for k, t in options("cse-1998-a-16").items() if int(t.split()[0]) >= need}
    key("cse-1998-a-16", min(enough, key=enough.get))
    assert F(80 * 8, 100 - 20) == 8 and options("it-2004-it-11")["A"] == "8 Mbps" and F(640, 100) == F(64, 10)
    key("it-2004-it-11", "A")


@proves("ex-shake", "cse-1992-a-1-v")
def every_answer_travels():
    """Four changes of 20 ns each, 50 ns of work. The blank is the acknowledgement."""
    assert 4 * 20 + 50 == 130
    from coalib import BANK
    assert "acknowledgement" in BANK["cse-1992-a-1-v"]["answer"]


@proves("trick-second", "ex-idle", "ex-often", "ex-cross", "cse-2023-cs-24")
def one_second():
    """Looks are always paid, events come on top."""
    assert polling(5, 10) == 2000 and polling(10, 50) == 5000
    assert F(S, 5000) == 200 and F(5000 * 20, S) == F(1, 10)
    both = [k for k in range(1, 50) if polling(10, 20, k, 100) == 500 * k]
    assert both == [5] and polling(10, 20, 4, 100) > 2000 and polling(10, 20, 6, 100) < 3000
    key("cse-2023-cs-24", float(polling(10, 100, 1, 200) / 1000))


answer("nx-coa-11-01-q01", ["A", "C"])
answer("nx-coa-11-01-q02", 19200 // bits(8, True, 2))
answer("nx-coa-11-01-q03", "B")
answer("nx-coa-11-01-q04", float(polling(4, 60, 50, 100) / S * 100))
answer("nx-coa-11-01-q05", found_at(41, 8) - 41)

# ---------------------------------------------------------------- interrupts
STEPS = ["finish", "save", "jump", "serve", "restore"]


def ordered(said):
    """The letters in the order of the real steps. said: {letter: step}."""
    return "".join(sorted(said, key=lambda x: STEPS.index(said[x])))


@proves("trick-anchors", "cse-2018-cs-9", "cse-2025-1-cs-1", "cse-2009-cs-8", "cse-1998-a-20")
def finish_save_jump():
    """The order follows from what each step destroys: the jump overwrites PC."""
    right = ordered(dict(P="save", Q="finish", R="serve", S="restore", T="jump"))
    pick("cse-2018-cs-9", {k: t == right for k, t in options("cse-2018-cs-9").items()})
    three = ordered({"1": "save", "2": "jump", "3": "finish"})
    read = {k: t.replace("iii", "3").replace("ii", "2").replace("i", "1") for k, t in options("cse-2025-1-cs-1").items()}
    pick("cse-2025-1-cs-1", {k: "".join(c for c in t if c in "123") == three for k, t in read.items()})
    pick("cse-2009-cs-8", {k: "after finishing the execution" in t for k, t in options("cse-2009-cs-8").items()})
    key("cse-1998-a-20", "A")


@proves("ex-latency", "ex-order")
def worst_case():
    """12 cycles and three trips; two words for each interrupt on the stack."""
    assert 12 + 3 * 3 == 21
    stack = [("status", 0), ("PC", 40), ("status", 1), ("PC", 512)]
    assert stack[-1][1] == 512 and stack[:-2][-1][1] == 40


@proves("ex-forget")
def a_forgotten_register():
    """The program up to its 4th instruction, then R1 = 75 instead of 2."""
    src = "LI R1, 3\nLI R2, 0\nloop: ADD R2, R2, R1\nADDI R1, R1, -1\nBNE R1, R0, loop\nOUT R2\nHALT"
    t = run(assemble(src))
    regs = t[3]["regs"]
    assert regs[1] == 2 and regs[2] == 3 and t[-1]["out"] == [6]
    assert regs[2] + sum(range(1, 76)) == 2853


assert saved(500, [1, 2, 1, 1], 3, 4) == 516


@proves("trick-saved", "ex-bytes", "ex-jump", "ex-back", "cse-2007-cs-73")
def the_next_instruction():
    """Words to the end of the interrupted instruction; a taken jump saves its target."""
    assert saved(1000, [2, 1, 1], 3, 4) == 1016 and saved(3000, [2, 1, 1, 2, 1], 3, 2) == 3008
    assert [k for k in range(1, 6) if saved(1000, [2, 1, 1, 2, 1], k, 4) == 1016] == [3]
    t = run(assemble("LI R1, 3\nloop: OUT R1\nADDI R1, R1, -1\nBNE R1, R0, loop\nHALT"))
    assert next(s for s in t if s["at"] == 3)["pc"] == 1
    got = saved(1000, [2, 1, 1, 1, 1, 1, 2, 1], 5, 4)
    pick("cse-2007-cs-73", {k: int(v) == got for k, v in options("cse-2007-cs-73").items()})


@proves("trick-rfe", "ex-loop", "ex-between", "ex-which", "cse-2008-cs-34")
def the_way_back():
    """II and III must hold (privileged, not interrupted); only one option has both."""
    both = [k for k, t in options("cse-2008-cs-34").items() if "II " in t.replace("III", "3") and "III" in t]
    assert len(both) == 1
    key("cse-2008-cs-34", both[0])


answer("nx-coa-11-02-q01", ["B", "D"])
answer("nx-coa-11-02-q02", (14 + 4 * 4) * 10)
answer("nx-coa-11-02-q03", saved(2000, [2, 1, 1, 2, 1, 1], 4, 4))
answer("nx-coa-11-02-q04", saved(2000, [2, 1, 1, 2, 1, 1], 5, 1))
answer("nx-coa-11-02-q05", "C")


# ---------------------------------------------------------------- who is first
def search(shares):
    return sum(F(str(p)) * (i + 1) for i, p in enumerate(shares))


def nearest(asking):
    """The chain: the smallest place that asks."""
    return min(asking)


def grant(asks, mask):
    """Strongest first; a masked request is not seen."""
    return next((i for i, (a, m) in enumerate(zip(asks, mask)) if a and m), None)


@proves("trick-who", "ex-vector", "ex-average", "ex-weights", "cse-1995-a-3", "cse-2020-cs-3", "cse-2026-2-cs-8")
def who_called():
    """A vector is brought by the device; without one a program searches."""
    assert 5 * 4 == 20 and search([".25"] * 4) == F(5, 2) and 8 * 2 == 16
    assert search([".6", ".3", ".1"]) == F(3, 2) and search([".1", ".3", ".6"]) == F(5, 2)
    pick("cse-1995-a-3", {k: "source supplies" in t for k, t in options("cse-1995-a-3").items()})
    true = {"I", "III"}  # II: a vector needs no polling. IV: one bus master at a time.
    said = {k: set(t.replace(" only", "").replace(",", " and").split(" and ")) for k, t in options("cse-2020-cs-3").items()}
    pick("cse-2020-cs-3", {k: {x.strip() for x in v} == true for k, v in said.items()})
    pick("cse-2026-2-cs-8", {"A": False, "B": False, "C": True, "D": False})  # S1 true, S2 false


@proves("trick-near", "ex-chain", "ex-delay", "cse-1996-a-24", "cse-2005-cs-19")
def the_chain():
    """The place decides, so priority is not uniform; one grant wire is enough, and the winner can send a vector."""
    assert nearest({"D": 1, "B": 2, "A": 3}[x] for x in "AB") == 2 and nearest([3, 5]) == 3
    assert 3 * 40 == 120 and floor(500 / 40) == 12
    pick("cse-1996-a-24", {k: "non-uniform" in t for k, t in options("cse-1996-a-24").items()})
    pick("cse-2005-cs-19", {k: "are both possible" in t for k, t in options("cse-2005-cs-19").items()})


@proves("ex-hungry")
def enough_time_for_all():
    """190 of 200 µs; and it really repeats."""
    assert 2 * 60 + 70 == 190
    t = serve([("a", 0, 60, 1), ("b", 0, 70, 2), ("A", 100, 60, 1)], 200, False)
    assert t == [["a", 0, 60], ["b", 60, 130], ["A", 130, 190], ["main", 190, 200]]


@proves("trick-harm", "ex-rank", "cse-1998-a-18", "cse-2011-cs-11")
def what_waiting_destroys():
    """Danger, then data that runs on, then people."""
    loss = {"power": 9, "temperature": 8, "Hard": 6, "network": 6, "Floppy": 5, "Printer": 2, "Mouse": 1, "Keyboard": 1}
    for qid in ("cse-1998-a-18", "cse-2011-cs-11"):
        w = {k: max(v for n, v in loss.items() if n.lower() in t.lower()) for k, t in options(qid).items()}
        key(qid, max(w, key=w.get))


@proves("ex-nested", "ex-maskbits", "cse-1992-b-5-b")
def masks_and_nesting():
    """The grant equations against 'first unmasked request' on all 64 inputs."""
    ends = {}
    for name, _, b in serve([("disk", 3, 6, 2), ("mouse", 4, 2, 3), ("alarm", 6, 3, 1)], 30, True):
        ends[name] = b
    assert (ends["alarm"], ends["disk"], ends["mouse"]) == (9, 12, 14) and 14 - 4 - 2 == 8
    assert "".join("1" if other < 2 else "0" for other in (1, 2, 3, 4)) == "1000"
    for n in range(64):
        r, m = [n >> i & 1 for i in range(3)], [n >> i & 1 for i in range(3, 6)]
        i1, i2, i3 = (a & b for a, b in zip(r, m))
        g = [i1, (1 - i1) & i2, (1 - i1) & (1 - i2) & i3]
        assert (g.index(1) if any(g) else None) == grant(r, m)
    assert grant([1, 1, 1], [0, 1, 1]) == 1


answer("nx-coa-11-03-q01", float(search([".4", ".3", ".1", ".1", ".1"]) * 3))
answer("nx-coa-11-03-q02", nearest({4, 5, 6} - {nearest({4, 5, 6})}))
answer("nx-coa-11-03-q03", ["A", "C"])
answer("nx-coa-11-03-q04", "ABC"[grant([0, 1, 1], [1, 0, 1])])
answer("nx-coa-11-03-q05", next(b for n, _, b in serve([("P", 4, 5, 1), ("Q", 0, 10, 2), ("R", 2, 3, 3)], 30, True) if n == "R"))
answer("nx-coa-11-03-q06", 1024 + 33 * 4)

# ---------------------------------------------------------------- cost
assert 1 - F(5 + 25 + 10, 2000) == F(98, 100)
assert 200 * (2 * 3 + 4) + 2 == 2002


@proves("trick-period", "ex-share", "ex-cycles", "ex-max", "cse-1993-ii-a-6-8")
def one_period():
    """Lost over period."""
    assert F(S, 500) == 2000 and 1 - F(30, 200) == F(85, 100)
    assert F(2000 * 500, 10**7) == F(1, 10) and F(S // 5, 25) == 8000
    key("cse-1993-ii-a-6-8", f"{100 - 100 * (10 + 80 + 10) // 1000}%")


@proves("trick-one", "ex-gain", "ex-word", "ex-few", "cse-2005-cs-69", "cse-2011-cs-28")
def one_item():
    """Time of an item over the overhead; a loop against DMA."""
    assert F(S, 50_000) / 5 == 4 and F(S, 200_000) / 5 == 1 and 4 * F(S, 40_000) / 5 == 20
    assert min(n for n in range(1, 99) if 30 + 2 * n < 2 + 7 * n) == 6
    pick("cse-2005-cs-69", {k: int(t) == F(S, 10_000) / 4 for k, t in options("cse-2005-cs-69").items()})
    speed = (2 + 500 * (2 + 2 + 1 + 1 + 1)) / (20 + 500 * 2)
    pick("cse-2011-cs-28", {k: abs(float(t) - speed) < 0.05 for k, t in options("cse-2011-cs-28").items()})


answer("nx-coa-11-04-q01", float(100 - F(8 + 34 + 8, 500) * 100))
answer("nx-coa-11-04-q02", float(F(5, 100) * 40 * 10**6 / 800 * 2))
answer("nx-coa-11-04-q03", float(F(S, 25_000) / 8))
answer("nx-coa-11-04-q04", 3 + 100 * (2 * 4 + 3))
answer("nx-coa-11-04-q05", min(n for n in range(1, 99) if 44 + 2 * n < 4 + 10 * n))

# ---------------------------------------------------------------- DMA
assert block_share(200, 1000, 5000, 10**7) == F(1, 100)
assert refills(1000, 8) == 4 and 3 * 255 == 765


@proves("trick-throughput", "ex-registers", "ex-modes", "ex-false", "cse-2022-cs-7", "cse-2024-1-cs-5", "it-2006-cs-8", "cse-1997-a-14")
def the_modes():
    """The figure's bus: burst and stealing cost the processor three cycles, transparent none, and burst ends in one piece."""
    lost = {m: len(bus(m, 4, 5, 24)[1]) for m in ("burst", "steal", "hidden")}
    assert lost == {"burst": 3, "steal": 3, "hidden": 0}
    mine = bus("burst", 4, 5, 24)[0]
    assert mine == list(range(mine[0], mine[0] + 4))
    pick("cse-2022-cs-7", {k: "DMA" in t for k, t in options("cse-2022-cs-7").items()})
    pick("cse-2024-1-cs-5", {k: t.startswith("Programmed I/O") for k, t in options("cse-2024-1-cs-5").items()})
    pick("it-2006-cs-8", {k: "Block" in t and "Vectored" in t for k, t in options("it-2006-cs-8").items()})
    pick("cse-1997-a-14", {k: t.split() == ["2", "1", "3", "4"] for k, t in options("cse-1997-a-14").items()})


@proves("trick-block", "ex-steal", "ex-blocked", "ex-blocksize", "cse-2024-2-cs-1", "cse-2021-2-cs-20", "cse-2004-cs-68", "cse-1996-b-74", "cse-2005-cs-70")
def share_of_the_processor():
    """One block against one block; stolen cycles; one word against one memory cycle."""
    assert block_share(100, 1000, 1, 1000) == F(1, 100) and stolen(8 * 10**6, F(5, 1000), 4) * 8 == 1_280_000
    assert F(50) / (F(4, 20 * 10**6) * 10**9) == F(1, 4)
    assert block_share(500, 2000, 32_000, 8 * 10**6) == F(1, 1000)
    rate = stolen(4 * 10**6, F(1, 100), 8) * 8
    pick("cse-2024-2-cs-1", {k: int(t.replace(",", "")) == rate for k, t in options("cse-2024-2-cs-1").items()})
    key("cse-2021-2-cs-20", int(stolen(2 * 10**6, F(5, 1000), 1) * 8))
    share = block_share(600, 300 + 900, 20, 10_000)
    pick("cse-2004-cs-68", {k: F(t.strip("%")) == share * 100 for k, t in options("cse-2004-cs-68").items()})
    key("cse-1996-b-74", f"{float(block_share(50, 1500, 4, 2000) * 100)}%")
    word = F(60, 3000) * 10**9 / (512 * 1024 // 4)  # ns for 4 bytes: one track in one turn
    blocked = 40 / word * 100
    near = {k: abs(int(t) - blocked) for k, t in options("cse-2005-cs-70").items()}
    assert 26 < blocked < 26.5
    key("cse-2005-cs-70", min(near, key=near.get))


@proves("trick-ceil", "ex-count", "ex-words", "ex-exact", "cse-2016-1-cs-31")
def all_ones():
    """At most 2^b - 1 units for each start; exact multiples need one start more."""
    assert refills(128 * 1024, 16) == 3 and refills(100 * 1024, 15) == 4 and refills(2**20, 16) == 17
    assert refills(300 * 1024 // 2, 16) == 3 and ceil(2**20 / 65536) == 16
    key("cse-2016-1-cs-31", refills(29154 * 1024, 16))


answer("nx-coa-11-05-q01", ["A", "D"])
answer("nx-coa-11-05-q02", "B")
answer("nx-coa-11-05-q03", float(block_share(400, 2000, 10_000, 25 * 10**6) * 100))
answer("nx-coa-11-05-q04", int(stolen(10**7, F(2, 100), 2) * 8))
answer("nx-coa-11-05-q05", refills(64 * 1024 // 4, 12))
answer("nx-coa-11-05-q06", next(b for b in range(1, 40) if refills(10**6, b) == 1))


# ---------------------------------------------------------------- who may use the bus
def silent(ids, bits=4):
    """Digit by digit, highest first: who has a 0 where another one still has a 1 falls silent."""
    left = list(ids)
    for b in reversed(range(bits)):
        if any(i >> b & 1 for i in left):
            left = [i for i in left if i >> b & 1]
    return left


@proves("trick-place", "trick-turn", "trick-largest", "ex-wires", "ex-turn", "ex-contest", "ex-block")
def one_master_at_a_time():
    """The nearest in a chain, the next in turn, the largest number; what wires and blocks cost."""
    assert choose([i in (2, 5, 7) for i in range(8)], "fixed") == 2 and (8 * 3, 32 * 3) == (24, 96)
    for n in range(2, 7):
        for m in range(n):
            last, seen = m, []
            for k in range(1, 15):
                last = choose([True] * n, "turn", last)
                seen.append(last)
                assert last == (m + k) % n
            if (n, m) == (4, 2):
                assert seen[:6] == [3, 0, 1, 2, 3, 0]
        busy = rides([0] * n, 2, 200, "turn")
        for m in range(n):
            mine = [r for r in busy if r[0] == m]
            assert all(b[1] - a[2] == (n - 1) * 2 for a, b in zip(mine, mine[1:]))
        assert {r[0] for r in rides([0] * n, 2, 200, "fixed")} == {0}
    assert choose([True, True, False, True], "turn", 1) == 3  # a quiet one is passed over
    for ids in product(range(16), repeat=3):
        assert set(silent(ids)) == {winner(ids)}
    assert 0b0100 | 0b0101 | 0b0111 == 0b0111 and 0b0101 | 0b0110 == 0b0111 and winner([5, 6, 3]) == 6
    assert wires(16) == [3, 6, 33]
    rate = lambda k, w, size, mhz: F(k * size * mhz, 1 + w + k)
    assert (rate(16, 3, 4, 100), rate(1, 3, 4, 100)) == (320, 80) and ceil(F(45, 10)) == 5


answer("nx-coa-11-06-q01", ["A", "D"])
answer("nx-coa-11-06-q02", wires(20)[1])
answer("nx-coa-11-06-q03", (3 + 10) % 5)
answer("nx-coa-11-06-q04", {(15, 15): "A", (15, 9): "B", (15, 10): "C", (11, 10): "D"}[9 | 10 | 7, winner([9, 10, 7])])
answer("nx-coa-11-06-q05", F(8 * 8 * 200, 1 + 7 + 8))
answer("nx-coa-11-06-q06", (1 + ceil(F(70, 20)) + 1) * 20)
all_answered("nx-coa-11-")
finish("11-input-output")
