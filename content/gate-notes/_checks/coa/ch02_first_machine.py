"""Chapter 2, "The parts of a computer": every program runs on the second engine of N16."""
from _n16 import OPS, assemble, run
from _practice import all_answered, answer, choices
from _tricks import finish, proves


def shown(src, most=100):
    return run(assemble(src), most)[-1]["out"]


CHANGE = "LOAD R1, 3\nADDI R1, R1, 1\nSTORE R1, 3\nLI R2, 5\nOUT R2\nHALT"
# fig-change and ex-six
assert assemble("LI R2, 5") == [29701] and assemble("LI R2, 6") == [29702]
assert shown(CHANGE) == [6] and shown(CHANGE.replace("STORE R1, 3", "STORE R1, 6")) == [5]


@proves("trick-four", "ex-way", "ex-bus", "ex-stuck")
def parts():
    """An addition of registers makes no trip for data; 16 address wires reach 64 KB."""
    steps = run(assemble("LI R1, 30\nLI R2, 12\nADD R3, R1, R2\nHALT"), 10)
    assert steps[2]["regs"][3] == 42 and [s["trips"] for s in steps] == [1, 1, 1, 1]
    assert [s["trips"] for s in run(assemble("LOAD R1, 3\nOUT R1\nHALT\n42"), 9)] == [2, 1, 1]
    assert 2**16 * 8 // 8 // 1024 == 64
    # PC keeps an address and counts on
    assert [s["pc"] for s in steps][:3] == [1, 2, 3]


@proves("trick-who", "ex-order", "ex-forgot", "ex-codes")
def who_fetched_it():
    """4681 is a number for LOAD and an ADD for PC; a 0 stops the machine."""
    assert format(4681, "016b") == "0001001001001001" and OPS[1] == "ADD" and OPS[0] == "HALT"
    assert 4681 & ~7 == assemble("ADD R1, R1, R1")[0]
    steps = run(assemble("LI R1, 5\nOUT R1\n4681\n0"), 9)
    assert steps[-1]["out"] == [5] and steps[-1]["regs"][1] == 10 and len(steps) == 4
    assert run(assemble("LOAD R2, 2\nHALT\n4681"), 9)[-1]["regs"][2] == 4681
    assert run([0], 5)[0]["op"] == "HALT"
    assert 2 ** (16 - 3 - 3 - 6) == 16


answer("nx-coa-02-01-q01", choices(A=True, B=False, C=True, D=True))
answer("nx-coa-02-01-q02", 2**20 * 2 // 1024)
r1, box = 8, 3
answer("nx-coa-02-01-q03", r1 + box)
assert shown("LI R1, 8\nSTORE R1, 6\nLOAD R2, 6\nADD R3, R1, R2\nOUT R3\nHALT\n3") == [16]
answer("nx-coa-02-01-q04", assemble("LI R1, 10")[0])
answer("nx-coa-02-01-q05", shown("LOAD R1, 6\nSTORE R1, 3\nLI R1, 5\nHALT\nOUT R1\nHALT\n4681")[0])
answer("nx-coa-02-01-q06", choices(A=True, B=False, C=run(assemble("LI R1, 5\nOUT R1\n4681\n0"), 9)[-1]["regs"][1] != 10, D=True))
all_answered("nx-coa-02-01-")
finish("02-the-whole-computer/01-first-machine")
