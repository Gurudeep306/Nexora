"""Chapter 7, lesson 2: the five stages."""
from fractions import Fraction

from _pipeline import FIVE, parse, run, time_for, total
from _practice import answer, choices
from _tricks import proves
from coalib import key

# What each kind really does in ME and WB; IF, ID and EX are used by all.
USES = {"alu": {"WB"}, "load": {"ME", "WB"}, "store": {"ME"}, "branch": set()}
CALM = "ADD R1, R2, R3"


def idle(kind):
    return {"ME", "WB"} - USES[kind]


def calm(n, stages=FIVE):
    """n instructions that never wait."""
    return run([(None, [], {}, "alu")] * n, stages=stages, read=stages[0], work=stages[-1], mem="", write=stages[-1])


def inside(spans, cycle):
    """Which instruction (from 1) is in which stage in this cycle."""
    return {s: i + 1 for i, span in enumerate(spans) for s, (a, b) in span.items() if a <= cycle <= b}


@proves("trick-address", "cse-2008-cs-38")
def data_memory_comes_after_the_adder():
    """The stage that uses the address (ME) starts one cycle after the stage that makes it (EX); the fetch does not wait for EX."""
    for op in ("LOAD R1, 4(R2)", "STORE R1, 4(R2)"):
        s = run(parse(op))[0]
        assert s["ME"][0] == s["EX"][1] + 1 and s["IF"][1] < s["EX"][0]
    key("cse-2008-cs-38", "C")


@proves("ex-known", "ex-idle", "ex-skip")
def walks_through_all_five():
    """The value of an ADD is there after EX, that of a LOAD after ME; without ME an ADD would write in the cycle of the LOAD before it."""
    s = run(parse("ADD R1, R2, R3\nLOAD R4, 4(R2)"))
    assert (s[0]["EX"][1], s[1]["ME"][1]) == (3, 5)
    code = parse("ADD R1, R2, R3\nSTORE R4, 4(R2)\nBEQ R5, R6, 8")
    assert sum(len(idle(c[3])) for c in code) == 4 and total(run(code)) == 7
    load = run(parse("LOAD R1, 4(R2)"))[0]["WB"][0]
    short = run(parse(CALM), stages=("IF", "ID", "EX", "WB"), mem="")[0]["WB"][0] + 1
    assert load == short == 5


@proves("trick-diagonal", "ex-who", "ex-half", "ex-busy")
def the_staircase():
    """t = i + s - 1 for every instruction, every stage and every length; the used places are n / (k + n - 1) of all."""
    for k in range(2, 8):
        stages = tuple(f"S{j}" for j in range(1, k + 1))
        spans = calm(12, stages)
        for i, span in enumerate(spans, 1):
            for s in range(1, k + 1):
                assert span[f"S{s}"] == (i + s - 1, i + s - 1)
        for n in range(1, 13):
            assert Fraction(n * k, k * time_for(n, [1] * k)) == Fraction(n, k + n - 1)
    five = inside(calm(10), 5)
    assert (five["EX"], five["ME"], five["ID"], five["WB"]) == (3, 2, 4, 1)
    assert inside(calm(6), 6) == dict(IF=6, ID=5, EX=4, ME=3, WB=2)
    assert calm(10)[9]["WB"][0] == 14 and Fraction(4 * 3, 3 * 6) == Fraction(2, 3)
    late = run(parse("ADD R1, R2, R3\nADD R4, R1, R3"))  # a stall: the rule is off by the lost cycles
    assert late[1]["WB"][0] == 2 + 5 - 1 + 2


answer("nx-coa-07-02-q01", {"EX": "C", "ME": "D"}["ME"])
kinds = dict(zip("ABCD", ("alu", "load", "branch", "store")))
answer("nx-coa-07-02-q02", choices(**{k: "ME" in idle(v) for k, v in kinds.items()}))
answer("nx-coa-07-02-q03", calm(9, tuple("ABCDEFG"))[8]["E"][0])
answer("nx-coa-07-02-q04", sum(len(inside(calm(8), t)) == 5 for t in range(1, 13)))
six = inside(calm(10), 6)
answer("nx-coa-07-02-q05", choices(A=six["WB"] == 2, B=six["ID"] == 6, C=six["EX"] == 3, D=six["ID"] == 5))
