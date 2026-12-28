"""Chapter 2, "How one instruction runs": every number of the lesson, its practice questions and its two past questions."""
import math

from _n16 import run
from _n16 import assemble
from _practice import all_answered, answer
from _tricks import finish, proves
from coalib import key, options


def pc_after(start, lengths):
    """PC once all these instructions have been fetched."""
    return start + sum(lengths)


def trips(words, *reads, result):
    """(fetch, execute): each operand and the result is 'reg', 'mem' or '@' (its address stands in memory)."""
    cost = {"reg": 0, "mem": 1, "@": 2}
    return words, sum(cost[r] for r in reads) + (0 if result == "reg" else 1)


# The worked examples that are not folded.
assert pc_after(1000, [32 // 8] * 5) == 1020
assert sum(trips(2, "reg", "@", result="reg")) == 4


@proves("trick-stride", "cse-2006-cs-9")
def start_plus_a_multiple():
    """Fixed lengths: legal values are start + k·s, wherever jumps land; with mixed lengths the test lets wrong values through."""
    legal = [k for k, t in options("cse-2006-cs-9").items() if (int(t) - 300) % (24 // 8) == 0]
    assert len(legal) == 1
    key("cse-2006-cs-9", legal[0])
    assert (401 - 300) % 3 == 2
    starts = {pc_after(0, [2, 4, 4][:k]) for k in range(4)}
    assert starts == {0, 2, 6, 10} and 4 not in starts and 4 % 2 == 0


@proves("trick-trips", "cse-2005-cs-65")
def words_reads_writes():
    """ADD A[R0], @B: 3 to fetch; in execution 2 for @B, 1 to read and 1 to write A[R0]. Wide operands break the count."""
    fetch, execute = trips(3, "mem", "@", result="mem")
    assert fetch == 3
    assert options("cse-2005-cs-65")["B"] == str(execute)
    key("cse-2005-cs-65", "B")
    assert trips(3, "mem", result="mem") == (3, 2)
    assert math.ceil(8 / 4) == 2 != 1  # an operand of 8 bytes, 4 bytes a trip


@proves("ex-units")
def words_instead_of_bytes():
    """An address names a word, an instruction fills one."""
    assert pc_after(1000, [1] * 5) == 1005


@proves("ex-mixed")
def different_lengths():
    """I1 to I3 have been fetched while I3 runs."""
    assert pc_after(1000, [4, 8, 4]) == 1016


@proves("ex-jump")
def a_jump_counts_from_the_next():
    """The countdown on N16: the jump at 3 lands on 1 twice, then falls through to 4."""
    t = run(assemble("LI R1, 3\nloop: OUT R1\nADDI R1, R1, -1\nBNE R1, R0, loop\nHALT"))
    assert [s["pc"] for s in t if s["at"] == 3] == [1, 1, 4]
    assert assemble("BNE R1, R0, -3") == assemble("BNE R1, R0, -3\nHALT")[:1] and [s["at"] for s in t][3] == 3
    assert t[-1]["out"] == [3, 2, 1] and 4 - 3 == 1


@proves("ex-both", "ex-pointer")
def operands_in_memory():
    """ADD A, B: 3 + 2 + 1. MOV R1, @p: 2 + 2."""
    assert sum(trips(3, "mem", "mem", result="mem")) == 6
    assert sum(trips(2, "@", result="reg")) == 4


@proves("ex-loop")
def a_whole_program():
    """The adding program of the big figure."""
    t = run(assemble("LOAD R1, 5\nLOAD R2, 6\nADD R3, R1, R2\nSTORE R3, 7\nHALT\n30\n12\n0"))
    assert len(t) == 5 and sum(s["trips"] for s in t) == 8 and t[-1]["mem"][7] == 42


answer("nx-coa-02-02-q01", pc_after(200, [2] * 7))
answer("nx-coa-02-02-q02", [k for k, v in dict(A=150, B=180, C=200, D=246).items() if (v - 90) % 6 == 0])
answer("nx-coa-02-02-q03", pc_after(500, [1, 2, 3, 1]))
answer("nx-coa-02-02-q04", 2 + 1 + 1)
answer("nx-coa-02-02-q05", "A")
loop = run(assemble("LI R1, 4\nloop: LOAD R2, 20\nADD R3, R3, R2\nADDI R1, R1, -1\nBNE R1, R0, loop\nSTORE R3, 21\nHALT"))
answer("nx-coa-02-02-q06", sum(s["trips"] for s in loop))
all_answered("nx-coa-02-02-")
finish("02-the-whole-computer/02-instruction-cycle")
