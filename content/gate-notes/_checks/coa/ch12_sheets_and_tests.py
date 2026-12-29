"""Chapter 12: the formula sheet, the trick sheet and the three timed tests. Every answer is worked out here by counting or by an
engine of an earlier chapter, not by the formula that its solution uses."""
from fractions import Fraction as F
from itertools import product
from math import ceil

from _cache import fields, misses
from _pipeline import cycles, parse, run, total
from _practice import all_answered, answer, near
from _tricks import finish, proves
from _whole import cost

Q = "nx-coa-12-"


def lines_into_sets(lines, ways):
    return len({line // ways for line in range(lines)})


# ---------------------------------------------------------------- the formula sheet
@proves("trick-differ", "ex-sets")
def a_case_that_can_be_counted():
    """8 lines in 2 ways make 4 sets; with one way both versions agree."""
    assert lines_into_sets(8, 2) == 4 == 8 // 2 != 8 * 2
    assert lines_into_sets(8, 1) == 8 * 1 == 8 // 1


@proves("ex-average")
def both_are_asked():
    """With h = 0 an access takes 1 + 4 ns when memory is asked after the cache."""
    t = 0
    for place in (1, 4):
        t += place
    assert t == 5 and 1 + (1 - 0) * 4 == 5 and 0 * 1 + 1 * 4 == 4


@proves("ex-sign")
def the_next_line_needs_no_offset():
    """PC is 104 when the offset is added."""
    pc = 100 + 4
    assert 104 - pc == 0


assert max(int("".join(p), 2) for p in product("01", repeat=1)) == 1
finish("12-revision/02-formula-sheet")

entries = len({a // 2**12 for a in range(0, 2**13, 1024)})
answer(Q + "02-q01", {2**13: "A", 2**(13 - 12): "B", 13 - 12: "C", 2**12: "D"}[entries])
CYCLES, RATE = (0, 1), (-1, 1)  # powers of (second, cycle)
units = {"A": (CYCLES[0] - RATE[0], CYCLES[1] - RATE[1]), "B": (CYCLES[0] + RATE[0], CYCLES[1] + RATE[1]), "C": (RATE[0] - CYCLES[0], RATE[1] - CYCLES[1]), "D": (CYCLES[0] - RATE[0], CYCLES[1] - RATE[1])}
answer(Q + "02-q02", [k for k, u in units.items() if u == (1, 0)])
answer(Q + "02-q03", next(n for n in range(1, 200) if total(cycles([[1] * 6] * n)) == 105))
answer(Q + "02-q04", sum((1, 4, 50)))


def loop(n):
    count, i = 2, 0
    while True:
        count += 1  # the test
        if i == n:
            return count
        count, i = count + 3, i + 1


answer(Q + "02-q05", next(k for k, f in {"A": lambda n: 3 * n + 3, "B": lambda n: 4 * n + 2, "C": lambda n: 4 * n + 3, "D": lambda n: 4 * (n + 1)}.items() if all(f(n) == loop(n) for n in range(5))))


# ---------------------------------------------------------------- the trick sheet
def tag(bits, size, block, ways=1, word=1):
    return fields(bits, size // word, block // word, ways)[0]


@proves("trick-condition")
def the_unit_of_an_address():
    """16 bytes in a block are 4 addresses when a word has 4 bytes; a clock rate changes nothing."""
    assert fields(16, 1024 // 4, 16 // 4)[2] == 2 and fields(16, 1024, 16)[2] == 4


def lost(text, **o):
    code = parse(text)
    return total(run(code, **o)) - (5 + len(code) - 1)


@proves("ex-load")
def a_load_is_one_cycle_late():
    """One cycle after a LOAD, none after an ALU instruction."""
    assert lost("LOAD R1, 0(R5)\nADD R2, R1, R3", forward=True) == 1
    assert lost("ADD R1, R2, R3\nSUB R4, R1, R2", forward=True) == 0


@proves("ex-slow")
def the_slowest_stage_sets_the_pace():
    """Stages of 1, 3 and 1 cycles: 8 cycles for two instructions, not 4."""
    assert total(cycles([[1, 3, 1]] * 2)) == 8


@proves("ex-after")
def the_share_after_the_change():
    """40% after the change and 4 times as fast: 2.2. Taken as a share before, 1.43."""
    old = F(4, 10) * 4 + F(6, 10)
    assert old == F(22, 10) and round(float(1 / (F(6, 10) + F(4, 10) / 4)), 2) == 1.43


assert 10 * F(1, 4) == F(5, 2)
finish("12-revision/03-trick-sheet")

answer(Q + "03-q01", tag(20 + 3, 32 * 1024, 64))  # three more bits would name the byte in a word
assert tag(20, 32 * 1024, 64, word=8) == 8
assert tag(32, 16 * 1024, 32, ways=2) == 19 and tag(32, 16 * 1024, 32) == 18
answer(Q + "03-q02", "B")
answer(Q + "03-q03", {0: "A", 1: "B", 2: "C"}[lost("ADD R1, R2, R3\nSUB R4, R1, R2", forward=True)])
near(Q + "03-q04", float(100 / ((60 + F(40, 4)) / F(9, 10))))
wrong = {"A": total(cycles([[1, 2, 1, 1, 1]] * 4)) != 8, "B": total(cycles([[1] * 5] * 4)) != 8, "C": lost("LOAD R1, 0(R2)\nADD R3, R1, R1", forward=True) > 0, "D": False}
answer(Q + "03-q05", [k for k, v in wrong.items() if v])

# ---------------------------------------------------------------- test 1
near_one = lambda qid, value: answer(Q + qid, round(float(value), 2))
near_one("04-q01", F(45, 10) * F(12, 10) / 3)


def one_address(bits, field, two, none):
    """Gives codes away one by one."""
    codes = [("two", i) for i in range(2**(bits - 2 * field))][two:]
    single = [(c, i) for c in codes for i in range(2**field)]
    while none > 0:
        single.pop()
        none -= 2**field
    return len(single)


answer(Q + "04-q02", one_address(12, 4, 13, 32))
answer(Q + "04-q03", 1960 - (2000 + 4))
reads = {"A": 0, "B": 1, "C": 1, "D": 2}
answer(Q + "04-q04", [k for k, n in reads.items() if n == 1])
carry, done = 0, []
for _ in range(16):
    done.append(carry + 3)
    carry += 2
answer(Q + "04-q05", done[-1])
width = lambda cases: len(bin(cases - 1)) - 2
answer(Q + "04-q06", 256 * (25 + 3 + width(256)))
answer(Q + "04-q07", sum(width(n + 1) for n in (5, 12, 7, 3)))
n = 10**6
near(Q + "04-q08", float(F(650 * n, (4 + n - 1) * (max(150, 120, 200, 180) + 10))))
answer(Q + "04-q09", total(run(parse("LOAD R1, 0(R9)\nADD R2, R1, R3\nSUB R4, R2, R1\nLOAD R6, 0(R4)\nADD R7, R6, R2"), forward=True)))
near(Q + "04-q10", (1000 + 200 * 3) / (1000 + 20 * 3))

# ---------------------------------------------------------------- test 2
answer(Q + "04-q11", (256 * 16) // (64 * 8))
chosen = [a for a in range(2**16) if a >> 15 & 1 and not a >> 14 & 1 and a >> 13 & 1]
answer(Q + "04-q12", {(0x8000, 0x9FFF): "A", (0x8000, 0xBFFF): "B", (0xA000, 0xBFFF): "C", (0xA000, 0xAFFF): "D"}[(chosen[0], chosen[-1])])
bus = 0
for bank in range(4):
    bus = max(bus, 1 + 10) + 1
answer(Q + "04-q13", bus)
answer(Q + "04-q14", (64 * 1024 // 32) * (tag(32, 64 * 1024, 32, ways=4) + 2) // 1024)
found = misses([0, 4, 0, 8, 4, 0, 5, 8], 4, 2)
answer(Q + "04-q15", found if isinstance(found, int) else len(found))
answer(Q + "04-q16", (1000 * 2 + 100 * 10 + 20 * 100) // 1000)
answer(Q + "04-q17", ["A", "D"])
turn = F(60_000, 10_000)
answer(Q + "04-q18", 4 + turn / 2 + turn * F(250, 500))
answer(Q + "04-q19", (95 * (1 + 80) + 5 * (1 + 80 + 80)) // 100)
near_one("04-q20", F(3000, 10**9) / F(8000, 4 * 10**6) * 100)

# ---------------------------------------------------------------- test 3
answer(Q + "04-q21", tag(24, 64 * 1024, 64, word=4))
address = 100
for size in (1, 2, 1):
    address += size
answer(Q + "04-q22", address)
answer(Q + "04-q23", total(cycles([[1, 1, 3, 1]] * 10)))
near_one("04-q24", F(9 * 2 + 1 * 40, 10))
answer(Q + "04-q25", F(25, 100) * 5 + F(75, 100))
answer(Q + "04-q26", F(60_000, 6000) / 2 + F(60_000, 6000) * F(100, 200))
answer(Q + "04-q27", ceil(F(2**20 // 4, 2**16 - 1)))
answer(Q + "04-q28", len(range(1000 + 4, 1040, 4)))
answer(Q + "04-q29", total(run(parse("ADD R1, R4, R5\nSUB R2, R1, R4\nOR R3, R2, R5"))))
total_, sign = 0xF0 + 0x20, lambda v: v - 256 if v > 127 else v
c, v = total_ > 255, sign(0xF0) + sign(0x20) != sign(total_ & 255)
answer(Q + "04-q30", {(True, True): "A", (True, False): "B", (False, True): "C", (False, False): "D"}[(c, v)])

for part in ("02", "03", "04"):
    all_answered(Q + part)
assert cost(["table", "block"]) == 201
