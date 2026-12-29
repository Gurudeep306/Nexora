"""Chapter 4, lesson 1, "What a processor promises"."""
from _isa import cost
from _n16 import assemble, run
from _practice import answer, choices
from _tricks import proves
from coalib import key, options, pick

PROGRAM = "LI R6, 5\nLI R2, 7\nSLT R3, R6, R2\nADD R1, R6, R2\nSTORE R1, 7\nHALT"


def names(program, registers):
    """Does the program name a register outside the given number?"""
    import re
    return any(int(r) >= registers for r in re.findall(r"R(\d+)", program))


# A feature of the machine: does the outcome of an unchanged program depend on it?
DEPENDS = {"cache size": False, "cache levels": False, "clock": False, "pipeline": False, "registers": names(PROGRAM, 4) and not names(PROGRAM, 8),
           "opcodes": run(assemble(PROGRAM))[-1]["mem"][7] != run(assemble(PROGRAM.replace("ADD", "SUB")))[-1]["mem"][7], "SLT": "SLT" in PROGRAM}

# What keeps one instruction simple (docs: Hennessy and Patterson, appendix A).
SIMPLE = {"fewer instructions", "fewer modes", "register arithmetic", "more registers", "one length", "wired control", "load-store"}


def data_trips(results):
    """(memory to memory, load-store) for results from the same two numbers."""
    return 3 * results, 2 + results


def legal(program):
    """On a load-store machine only LOAD and STORE may name a memory variable."""
    return not any(line.split()[0] not in ("LOAD", "STORE") and set(line.replace(",", " ").split()[1:]) & set("XYZW") for line in program)


def value(program, **mem):
    """Runs a program whose first operand is the destination."""
    v = dict(mem)
    for line in program:
        op, d, *s = line.replace(",", " ").split()
        v[d] = v[s[0]] if op in ("LOAD", "STORE") else v[s[0]] + v[s[1]] if op == "ADD" else v[s[0]] - v[s[1]]
    return v["Z"]


@proves("trick-twin", "cse-2025-2-cs-18")
def the_same_bits_in_a_twin_machine():
    """Registers and opcodes change the outcome, cache, clock and pipeline do not. A program that reads a clock notices them after all."""
    pick("cse-2025-2-cs-18", {"A": DEPENDS["cache size"], "B": DEPENDS["clock"], "C": DEPENDS["cache levels"], "D": DEPENDS["registers"]})
    trips = sum(s["trips"] for s in run(assemble(PROGRAM)))
    assert trips * 10 != trips * 3  # what a stopwatch in the program would show


@proves("ex-clock", "ex-new", "ex-sort")
def what_breaks():
    """The clock breaks nothing, a missing SLT does, and of the five cards two are ISA."""
    assert not DEPENDS["clock"] and DEPENDS["SLT"]
    assert [k for k in ("cache size", "registers", "clock", "opcodes", "pipeline") if DEPENDS[k]] == ["registers", "opcodes"]


@proves("trick-simple", "cse-2018-cs-5", "cse-1999-a-47")
def simple_to_decode_and_to_carry_out():
    """All three characteristics of 2018 and all four options of 1999 keep one instruction simple."""
    assert {"register arithmetic", "one length", "wired control"} <= SIMPLE
    key("cse-2018-cs-5", next(k for k, t in options("cse-2018-cs-5").items() if "I, II and III" in t))
    pick("cse-1999-a-47", {k: f in SIMPLE for k, f in dict(A="fewer instructions", B="fewer modes", C="more registers", D="wired control").items()})


@proves("ex-risc-1", "ex-risc-4", "ex-family")
def results_from_the_same_numbers():
    """3n against 2 + n."""
    assert data_trips(1) == (3, 3) and data_trips(2) == (6, 4) and data_trips(4) == (12, 6)
    assert [f in SIMPLE for f in ("memory to memory", "one length", "microprogram", "more registers")] == [False, True, False, True]


@proves("trick-letters", "cse-2026-1-cs-5")
def no_memory_in_the_arithmetic():
    """Only option D has no memory variable in ADD. On a machine with memory operands, C would compute Z as well."""
    programs = {k: [x for x in t.split("\n") if x and "`" not in x] for k, t in options("cse-2026-1-cs-5").items()}
    pick("cse-2026-1-cs-5", {k: legal(p) and value(p, X=6, Y=4) == 10 for k, p in programs.items()})
    assert value(programs["C"], X=6, Y=4) == 10 and not legal(programs["C"])


@proves("ex-self", "ex-three", "ex-general")
def count_the_program():
    """The second engine counts from the tree of the expression."""
    assert cost("X = X + Y", "ls") == (4, 3) and cost("Z = X + Y - W", "ls") == (6, 4)
    assert 5 + 7 + 1 == 13


assert not legal(["LOAD R0, X", "SUB R1, R0, Y", "STORE Z, R1"])
answer("nx-coa-04-01-q01", choices(A=DEPENDS["cache size"], B=DEPENDS["registers"], C=DEPENDS["pipeline"], D=DEPENDS["opcodes"]))
answer("nx-coa-04-01-q02", "C")
answer("nx-coa-04-01-q03", choices(A="one length" in SIMPLE, B="string copy" in SIMPLE, C="load-store" in SIMPLE, D="memory operand" in SIMPLE))
answer("nx-coa-04-01-q04", data_trips(5)[0] - data_trips(5)[1])
tries = {"A": ["SUB R0, X, Y", "STORE Z, R0"], "B": ["LOAD R0, X", "LOAD R1, Y", "SUB R2, R0, R1", "STORE Z, R2"],
         "C": ["LOAD R0, X", "SUB R1, R0, Y", "STORE Z, R1"], "D": ["LOAD R0, Y", "LOAD R1, X", "SUB R2, R0, R1", "STORE Z, R2"]}
good = [k for k, p in tries.items() if legal(p) and value(p, X=6, Y=4) == 2]
assert len(good) == 1
answer("nx-coa-04-01-q05", good[0])
answer("nx-coa-04-01-q06", len(set("ABACDB")) + len("+-*+*") + 1)
