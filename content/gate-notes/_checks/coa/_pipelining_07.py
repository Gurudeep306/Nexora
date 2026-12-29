"""Chapter 7, lesson 7: forwarding."""
import itertools
import random

from _pipeline import dependences, parse, run, total
from _practice import answer, choices
from _tricks import proves
from coalib import key

FOUR = ("IF", "ID", "EX", "WB")


def end(moves):
    """What every place holds after `R1 > M, M > R2`; at the start each holds its own name."""
    at = {p: p.lower() for p in ("R1", "R2", "R3", "M")}
    for x in moves.split(", "):
        a, b = x.split(" > ")
        at[b] = at[a]
    return at


def trips(moves):
    return moves.count("M")


def cycles(text, **k):
    return total(run(parse(text), **k))


def starts(text, gaps):
    """Start of each line when the table gives the cycles that must lie between producer and user."""
    code, at = parse(text), []
    for i, (_, reads, _, kind) in enumerate(code):
        t = at[-1] + 1 if at else 1
        for reg in reads:
            j = next((j for j in range(i - 1, -1, -1) if code[j][0] == reg), None)
            if j is not None:
                t = max(t, at[j] + 1 + gaps.get((code[j][3], kind), 0))
        at.append(t)
    return at


SAME = end("R1 > M, M > R2, M > R3")
assert end("R1 > R2, R1 > R3, R1 > M") == SAME and trips("R1 > R2, R1 > R3, R1 > M") == 1
assert cycles("LOAD R1, 0(R2)\nSUB R4, R1, R5\nAND R6, R1, R7", forward=True) == 8  # ex-use


@proves("trick-final", "ex-twiceload", "ex-dead", "ex-between", "it-2004-it-46", "it-2007-cs-39")
def compare_the_end():
    """Both sides are run; a missing store shows up in memory."""
    assert end("M > R1, M > R2") == end("M > R1, R1 > R2")
    assert end("R1 > M, R2 > M") == end("R2 > M") != end("R1 > M")
    three = "R1 > M, M > R3, R2 > M"
    assert end(three) == end("R1 > R3, R2 > M") != end("M > R3, R2 > M")
    assert end("R1 > M, M > R2") != end("R1 > R2") and end("R1 > R2")["R2"] == SAME["R2"]
    printed = dict(A="R1 > R3, R2 > M", B="M > R2, R1 > R2, R2 > R3", C="R1 > M, R2 > R3", D="R1 > R3, R1 > R3, R2 > M")
    assert not any(end(x) == SAME for x in printed.values())  # the misprint: no option is right as printed
    assert end("R1 > R2, R1 > R3, R2 > M") == SAME
    key("it-2004-it-46", "D")
    pairs = {"(i)": ("R1 > M, M > R2", "R1 > R2, R1 > M"), "(ii)": ("R1 > M, M > R2", "R1 > R2"), "(iii)": ("R1 > M, R2 > M", "R1 > M"), "(iv)": ("R1 > M, R2 > M", "R2 > M")}
    assert [k for k, (a, b) in pairs.items() if end(a) == end(b)] == ["(i)", "(iv)"]
    key("it-2007-cs-39", "B")


@proves("trick-loaduse", "ex-alu", "ex-loaduse", "ex-reorder", "cse-2005-cs-68", "it-2006-cs-79", "cse-2024-1-cs-20")
def only_the_load_costs():
    """Random programs with full forwarding take k + n - 1, plus one for each LOAD whose next line uses its value."""
    rnd = random.Random(12)
    for _ in range(600):
        n, r = rnd.randint(1, 8), lambda: rnd.randint(1, 4)
        text = "\n".join(rnd.choice([f"LOAD R{r()}, 0(R{r()})", f"ADD R{r()}, R{r()}, R{r()}", f"STORE R{r()}, 0(R{r()})"]) for _ in range(n))
        code = parse(text)
        pairs = len({(i, j) for k, i, j, _ in dependences(code) if k == "RAW" and j == i + 1 and code[i - 1][3] == "load"})
        assert total(run(code, forward=True)) == 5 + n - 1 + pairs
        assert total(run(code, FOUR, mem="", forward=True)) == 4 + n - 1
    chain = "ADD R1, R2, R3\nSUB R4, R1, R5\nAND R6, R4, R1"
    assert (cycles(chain, forward=True), cycles(chain)) == (7, 11)
    use = "LOAD R1, 0(R2)\nADD R3, R1, R1\nSTORE R3, 4(R2)"
    assert (cycles(use, forward=True), cycles(use)) == (8, 11)
    a, b, c, d = "LOAD R1, 0(R9)", "ADD R2, R1, R1", "LOAD R3, 4(R9)", "ADD R4, R3, R2"
    assert (cycles("\n".join([a, b, c, d]), forward=True), cycles("\n".join([a, c, b, d]), forward=True)) == (10, 8)
    q = "LOAD R0, 0(R9)\nADD R0, R0, R0\nSUB R2, R2, R0"
    assert (cycles(q, forward=True), cycles(q)) == (8, 11)
    key("cse-2005-cs-68", "A")
    q = parse("ADD R5, R0, R1\nMUL R6, R2, R5\nSUB R5, R3, R6\nDIV R6, R5, R4\nSTORE R6, 0(R9)", {"MUL": 3, "DIV": 3})
    assert total(run(q, FOUR, mem="", forward=True)) == 12
    key("it-2006-cs-79", "B")
    key("cse-2024-1-cs-20", "A;B;C")


@proves("trick-gaps", "ex-latency", "it-2007-cs-41")
def a_table_of_latencies():
    """Line before + 1, or producer + 1 + latency."""
    table = {("alu", "alu"): 2, ("alu", "store"): 2, ("load", "alu"): 1, ("load", "store"): 0}
    assert starts("LOAD R1, 0(R9)\nADD R2, R1, R3\nSUB R4, R2, R1", table) == [1, 3, 6]
    asked = "LOAD R1, 0(R9)\nLOAD R2, 4(R9)\nADD R1, R2, R1\nADDI R2, R2, 1\nADDI R1, R1, 1\nMUL R3, R1, R2\nSTORE R3, 8(R9)"
    assert starts(asked, table) == [1, 2, 4, 5, 7, 10, 13]
    key("it-2007-cs-41", "C")


@proves("cse-2021-2-cs-53")
def read_in_ex():
    """Registers are read in EX, after the cycle in which they are written."""
    regs = itertools.count(1)
    lines, last = [], 0
    for op in ["ADD", "MUL"] * 4:
        new = next(regs)
        lines.append(f"{op} R{new}, R{last}, R{last}")
        last = new
    code = parse("\n".join(lines), {"MUL": 2})
    slow = total(run(code, read="EX", split=False))
    fast = total(run(code, read="EX", forward=True))
    assert (slow, fast) == (30, 16) and fast == 4 + 8 + 4 and slow == fast + 7 * 2
    key("cse-2021-2-cs-53", slow / fast)


offers = dict(A="R1 > R2, R1 > R3, R1 > M", B="R1 > R2, R2 > R3, R2 > M", C="R1 > R2, R1 > R3", D="R2 > R3, R1 > R2, R1 > M")
answer("nx-coa-07-07-q01", choices(**{k: end(v) == SAME for k, v in offers.items()}))
two = "LOAD R1, 0(R2)\nADD R4, R1, R3\nLOAD R5, 4(R4)\nSUB R6, R5, R1\nSTORE R6, 8(R4)"
answer("nx-coa-07-07-q02", cycles(two, forward=True))
assert cycles(two) == 17
long = parse("LOAD R1, 0(R9)\nMUL R2, R1, R1\nADD R3, R2, R1\nMUL R4, R3, R2\nSTORE R4, 4(R9)", {"MUL": 3})
answer("nx-coa-07-07-q03", total(run(long, FOUR, mem="", forward=True)))
answer("nx-coa-07-07-q04", choices(A=cycles("LOAD R1, 0(R2)\nADD R3, R1, R1", forward=True) == 6, B=cycles("ADD R1, R2, R3\nADD R4, R1, R1", forward=True) == 6, C=True, D=False))
four = "ADD R1, R2, R3\nSUB R4, R1, R5\nAND R6, R4, R1\nOR R8, R6, R4"
answer("nx-coa-07-07-q05", cycles(four) / cycles(four, forward=True))
assert cycles(four, split=False) == 17
