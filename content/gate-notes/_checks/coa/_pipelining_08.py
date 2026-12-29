"""Chapter 7, lesson 8: branches, delay slots and guesses."""
import random

from _pipeline import FIVE, movable, parse, run, total
from _practice import answer, choices, near
from _tricks import proves
from coalib import key

LINE = (None, [], {}, "alu")
JUMP = (None, [], {}, "branch")


def lost(k, s):
    """Cycles that one branch costs when it is decided at the end of stage s of k: from the engine, not from the rule."""
    stages = tuple(f"S{i}" for i in range(1, k + 1))
    k_ = dict(stages=stages, read=stages[0], work=stages[-1], mem="", write=stages[-1])
    return total(run([LINE, JUMP, LINE, LINE], decide=f"S{s}", **k_)) - total(run([LINE] * 4, **k_))


def cpi(share, cost):
    return 1 + share * cost


def guesses(outcomes, bits, state):
    """The states written as a table, so not the counting of the engine in the browser."""
    up = {1: {0: 1, 1: 1}, 2: {0: 1, 1: 2, 2: 3, 3: 3}}[bits]
    down = {1: {0: 0, 1: 0}, 2: {0: 0, 1: 0, 2: 1, 3: 2}}[bits]
    wrong = []
    for i, o in enumerate(outcomes, 1):
        if ("T" if state in ({1}, {2, 3})[bits - 1] else "N") != o:
            wrong.append(i)
        state = (up if o == "T" else down)[state]
    return wrong


def same_in_slot(text, k, tries=200):
    """Really runs the program with line k moved behind the branch, on random values, and compares registers, memory and the way."""
    rnd = random.Random(k)
    lines = text.split("\n")
    for _ in range(tries):
        start = {f"R{i}": rnd.choice([0, 4, 8, 12]) for i in range(1, 10)} | {"R0": 0}
        memory = {a: rnd.randint(1, 99) for a in range(0, 64, 4)}
        ends = []
        for order in (lines, lines[:k] + lines[k + 1:] + [lines[k]]):
            r, mem, way = dict(start), dict(memory), None
            for line in order:
                op, rest = line.split(" ", 1)
                a = rest.replace("(", ", ").replace(")", "").split(", ")
                if op == "LOAD":
                    r[a[0]] = mem.get(int(a[1]) + r[a[2]], 0)
                elif op == "STORE":
                    mem[int(a[1]) + r[a[2]]] = r[a[0]]
                elif op == "BEQ":
                    way = r[a[0]] == r[a[1]]
                else:
                    x, y = r[a[1]], r[a[2]]
                    r[a[0]] = {"ADD": x + y, "SUB": x - y, "OR": x | y}[op]
            ends.append((r, mem, way))
        if ends[0] != ends[1]:
            return False
    return True


def may_move(text):
    code = parse(text)
    b = len(code) - 1
    out = [k + 1 for k in range(b) if movable(code, k, b)]
    assert out == [k + 1 for k in range(b) if same_in_slot(text, k)]
    return out


assert cpi(.25, lost(5, 3)) == 1.5  # ex-cost
assert may_move("ADD R1, R2, R3\nSUB R4, R5, R6\nOR R7, R1, R2\nBEQ R4, R0, 9") == [3]  # ex-slot
assert round(cpi(.2 * .1, 3), 9) == 1.06 and round(cpi(.2, 3), 9) == 1.6  # ex-guess


@proves("trick-stage", "ex-early", "ex-trust", "ex-program", "cse-2000-b-12-a", "cse-2000-b-12-b", "cse-2006-cs-42", "cse-2013-cs-45", "cse-2014-3-cs-43")
def stage_minus_one():
    """The engine loses s - 1 cycles for every length of the pipe; waiting for the end of the branch is s = k."""
    for k in range(2, 9):
        for s in range(1, k + 1):
            assert lost(k, s) == s - 1
    assert cpi(.25, lost(5, 2)) == 1.25
    assert round(cpi(.2 * .6, lost(5, 3)), 9) == 1.24 and round(cpi(.2, 2), 9) == 1.4
    seven = [LINE, LINE, JUMP] + [LINE] * 4
    assert total(run(seven, decide="EX")) == 13
    a, b = cpi(.2, lost(5, 5)) * 2, cpi(.2 * .2 + .2 * .8 * .5, lost(5, 5)) * 2
    key("cse-2000-b-12-a", f"{a:.1f} ns")
    key("cse-2000-b-12-b", f"{b:.2f} ns")
    assert round(cpi(.2, lost(5, 3)), 9) == 1.4 and round(cpi(.2, 3), 9) == 1.6
    key("cse-2006-cs-42", "C")
    eight = [LINE] * 3 + [JUMP] + [LINE] * 4
    fi = ("FI", "DI", "FO", "EI", "WO")
    cycles = total(run(eight, fi, read="FO", work="EI", mem="", write="WO", decide="EI"))
    assert cycles == 15 and cycles * (10 + 1) == 165
    key("cse-2013-cs-45", "B")
    old, new = cpi(.2, lost(5, 3)) * 2.2, cpi(.2, lost(8, 6)) * 1
    assert (round(old, 2), new) == (3.08, 2)
    key("cse-2014-3-cs-43", old / new)


@proves("trick-slot", "ex-stays", "ex-store", "ex-worth", "cse-2008-cs-76", "cse-2008-cs-77")
def into_the_slot():
    """The rule says yes exactly when the moved program gives the same registers, memory and way on random values."""
    assert may_move("ADD R1, R2, R3\nOR R7, R5, R6\nBEQ R1, R0, 9") == [2]
    assert may_move("LOAD R1, 0(R2)\nSTORE R3, 0(R4)\nBEQ R3, R0, 9") == [2]
    assert round(cpi(.2 * .4, 1), 9) == 1.08
    assert may_move("ADD R2, R7, R8\nSUB R4, R5, R6\nADD R1, R2, R3\nSTORE R1, 0(R4)\nBEQ R1, R0, 9") == [4]
    key("cse-2008-cs-77", "D")
    key("cse-2008-cs-76", "A")


@proves("trick-loop", "ex-onebit", "ex-twobit", "ex-need", "cse-2022-cs-51")
def one_bit_two_bits():
    """In the long run a loop of n rounds costs one bit two wrong guesses in each pass and two bits one."""
    for n in range(3, 12):
        way = ("T" * (n - 1) + "N") * 20
        for bits, each in ((1, 2), (2, 1)):
            for start in range(2 ** bits):
                assert sum(i > n * 2 for i in guesses(way, bits, start)) == 18 * each
    assert guesses("TTTNTTTN", 1, 1) == [4, 5, 8] and guesses("TTTNTTTN", 2, 3) == [4, 8]
    assert abs(cpi(.3 * .1, 4) - 1.12) < 1e-9
    key("cse-2022-cs-51", cpi(.3, 2) / cpi(.3 * .2, 2))


answer("nx-coa-07-08-q01", round(cpi(.15, lost(7, 5)) / 2, 9))
nine = [LINE, LINE, JUMP] + [LINE] * 6
answer("nx-coa-07-08-q02", total(run(nine, FIVE, decide="EX")) * 2)
moves = may_move("ADD R1, R2, R3\nSUB R4, R1, R5\nOR R6, R2, R7\nLOAD R8, 0(R5)\nBEQ R4, R0, 9")
answer("nx-coa-07-08-q03", choices(**{k: i in moves for i, k in enumerate("ABCD", 1)}))
answer("nx-coa-07-08-q04", len(guesses("TTNTTTNT", 2, 0)))
near("nx-coa-07-08-q05", cpi(.2, 3) / cpi(.2 * .1, 3))
