"""Chapter 2, "A program runs": every program of the lesson and of the practice runs on the second engine of N16."""
import json
import re
from pathlib import Path

from _n16 import assemble, run, sign
from _practice import all_answered, answer, choices
from _tricks import finish, proves

HERE = Path(__file__).resolve().parents[2] / "coa/02-the-whole-computer/practice.json"
CODE = {q["id"]: re.search(r"```text\n(.*?)\n```", q["text"], re.S)[1] for q in json.loads(HERE.read_text()) if q["id"].startswith("nx-coa-02-03-")}


def shown(src, regs=None, most=100000):
    """What the program shows. regs: LIs put in front."""
    front = "".join(f"LI R{r}, {v}\n" for r, v in (regs or {}).items())
    return [sign(v) for v in run(assemble(front + src), most)[-1]["out"]]


top = lambda n: f"LI R1, {n}\nLI R2, 0\nloop: BEQ R1, R0, end\nADDI R2, R2, 3\nADDI R1, R1, -1\nJUMP loop\nend: OUT R2\nHALT"
bottom = lambda n: f"LI R1, {n}\nLI R2, 0\nloop: ADDI R2, R2, 3\nADDI R1, R1, -1\nBNE R1, R0, loop\nOUT R2\nHALT"
ops = lambda steps, op: sum(s["op"] == op for s in steps)

# fig-loop and ex-count
for n in range(8):
    steps = run(assemble(top(n)))
    assert len(steps) == 4 * n + 5 and ops(steps, "BEQ") == n + 1 and steps[-1]["out"] == [3 * n]
    if n:
        steps = run(assemble(bottom(n)))
        assert len(steps) == 3 * n + 4 and ops(steps, "BNE") == n
assert ops(run(assemble(bottom(0)), 400000), "BNE") == 65536

LARGER = "SLT R3, R1, R2\nBEQ R3, R0, end\nADD R1, R2, R0\nend: OUT R1\nHALT"
ABS = CODE["nx-coa-02-03-q03"]


@proves("trick-two-inputs", "ex-swap", "ex-array", "ex-ten")
def what_is_left():
    """The larger number for all pairs; the exchange that loses a number; ten times x with four additions."""
    for a in range(12):
        for b in range(12):
            assert shown(LARGER, {1: a, 2: b}) == [max(a, b)] and shown(ABS, {1: a, 2: b}) == [abs(a - b)]
    assert shown(ABS, {1: 2, 2: 5}) == shown(ABS, {1: 5, 2: 2}) == [3]
    assert max(2, 2) == 2 * 1 and 2 + 2 == 2 * 2  # equal numbers do not tell the options apart
    wrong = run(assemble("LI R1, 3\nLI R2, 8\nADD R1, R2, R0\nADD R2, R1, R0\nHALT"))[-1]["regs"]
    right = run(assemble("LI R1, 3\nLI R2, 8\nADD R3, R1, R0\nADD R1, R2, R0\nADD R2, R3, R0\nHALT"))[-1]["regs"]
    assert wrong[1:3] == [8, 8] and right[1:3] == [8, 3]
    assert shown("LI R1, 6\nLOAD R2, 0(R1)\nLOAD R3, 1(R1)\nSUB R2, R3, R2\nOUT R2\nHALT\n15\n40") == [25]
    for x in range(20):
        assert shown("ADD R2, R1, R1\nADD R3, R2, R2\nADD R3, R3, R1\nADD R3, R3, R3\nOUT R3\nHALT", {1: x}) == [10 * x]


@proves("trick-values", "ex-bottom", "ex-over", "ex-nested")
def passes():
    """Down from 20 by 2: 10 passes. From 10 by 3 the counter never meets 0 on the way down. Loops inside loops."""
    down = lambda a, s, test: f"LI R1, {a}\nLI R5, 0\nloop: ADDI R5, R5, 1\nADDI R1, R1, {-s}\n{test}\nOUT R5\nHALT"
    for step in range(1, 6):
        for k in range(1, 10):
            assert shown(down(step * k, step, "BNE R1, R0, loop")) == [(step * k - step) // step + 1]
    assert shown(down(20, 2, "BNE R1, R0, loop")) == [10]
    assert shown(down(10, 3, "SLT R3, R0, R1\nBNE R3, R0, loop")) == [4]
    assert len(run(assemble(down(10, 3, "BNE R1, R0, loop")), 3000)) == 3000
    steps = run(assemble(bottom(4)))
    assert ops(steps, "BNE") == 4 and sum(s["op"] == "BNE" and s["pc"] == 2 for s in steps) == 3
    nested = run(assemble("LI R1, 3\nouter: LI R2, 4\ninner: ADDI R3, R3, 1\nADDI R2, R2, -1\nBNE R2, R0, inner\nADDI R1, R1, -1\nBNE R1, R0, outer\nOUT R3\nHALT"))
    assert nested[-1]["out"] == [12] and ops(nested, "BNE") == 15


answer("nx-coa-02-03-q01", shown(CODE["nx-coa-02-03-q01"])[0])
two = CODE["nx-coa-02-03-q02"] + "\n7\n9\n21"
assert len(assemble(CODE["nx-coa-02-03-q02"])) == 5
answer("nx-coa-02-03-q02", shown(two.replace("HALT", "HALT\n40"))[0])
f = lambda a, b: shown(ABS, {1: a, 2: b})[0]
fits = lambda g: all(f(a, b) == g(a, b) for a in range(6) for b in range(6))
answer("nx-coa-02-03-q03", choices(A=fits(max), B=fits(min), C=fits(lambda a, b: abs(a - b)), D=fits(lambda a, b: int(a < b)))[0])
answer("nx-coa-02-03-q04", len(run(assemble(CODE["nx-coa-02-03-q04"]))))
answer("nx-coa-02-03-q05", shown(CODE["nx-coa-02-03-q05"])[0])
answer("nx-coa-02-03-q06", shown(CODE["nx-coa-02-03-q06"])[0])
all_answered("nx-coa-02-03-")
finish("02-the-whole-computer/03-program-runs")
