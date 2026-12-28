"""Chapter 7, lesson 4: stages that take several cycles, alone and together with dependences."""
import random

from _pipeline import cycles, parse, run, total
from _practice import answer
from _tricks import proves
from coalib import key

FOUR, FIVE_PO = ("IF", "ID", "EX", "WB"), ("IF", "ID", "OF", "PO", "WB")


def ends(rows):
    """Left, up, the larger one, plus your own time."""
    out = []
    for i, row in enumerate(rows):
        line = []
        for s, t in enumerate(row):
            line.append(max(line[s - 1] if s else 0, out[i - 1][s] if i else 0) + t)
        out.append(line)
    return out


def last(rows, buffers=True):
    """The corner of the table; the engine, tick by tick, must agree when there is a waiting place."""
    n = total(cycles(rows, buffers=buffers))
    if buffers:
        assert ends(rows)[-1][-1] == n
    return n


def code(text, cyc, stages=FOUR, forward=True, split=True):
    work = "PO" if "PO" in stages else "EX"
    read = "OF" if "OF" in stages else "ID"
    return total(run(parse(text, cyc, work), stages, read=read, work=work, mem="", forward=forward, split=split))


MUL3 = {"MUL": 3, "DIV": 5}
assert ends([[1, 2, 1, 1], [2, 1, 3, 1], [1, 1, 1, 2]]) == [[1, 3, 4, 5], [3, 4, 7, 8], [4, 5, 8, 10]]
assert last([[1, 2, 1, 1], [2, 1, 3, 1], [1, 1, 1, 2]]) == 10
assert code("MUL R1, R2, R3\nADD R4, R1, R5\nSUB R6, R4, R2", MUL3) == 8  # ex-both


@proves("trick-onelong", "ex-onelong", "cse-2018-cs-50")
def one_uneven_stage():
    """Sum + k - 1, whichever stage is the uneven one; with two uneven stages it fails."""
    rnd = random.Random(7)
    for _ in range(200):
        k, at = rnd.randint(2, 6), rnd.randint(0, 5)
        t = [rnd.randint(1, 5) for _ in range(rnd.randint(1, 8))]
        assert last([[x if s == at % k else 1 for s in range(k)] for x in t]) == sum(t) + k - 1
    assert last([[1, 1, x, 1] for x in (3, 1, 2)]) == 9
    assert last([[1, 1, 1, x, 1] for x in (3, 2, 2, 1)]) == 12
    assert last([[1, 3, 1], [1, 1, 3]]) != 1 + 3 + 2 and last([[3, 1, 1], [1, 1, 3]]) != 4 + 2
    key("cse-2018-cs-50", last([[1, 1, 1, x, 1] for x in [3] * 40 + [2] * 35 + [1] * 25]))


@proves("ex-loop", "ex-buffer", "cse-1999-b-61", "it-2004-it-47", "cse-2009-cs-28")
def tables():
    """The table and the engine agree on random rows; the question of 2009 has no option for the blocking machine."""
    rnd = random.Random(9)
    for _ in range(300):
        last([[rnd.randint(1, 4) for _ in range(4)] for _ in range(rnd.randint(1, 7))])
    assert ends([[2, 1, 1], [1, 2, 1]] * 2) == [[2, 3, 4], [3, 5, 6], [5, 6, 7], [6, 8, 9]] and last([[2, 1, 1], [1, 2, 1]] * 2) == 9
    rows = [[1, 2, 1], [1, 1, 1], [2, 1, 1]]
    assert (last(rows), last(rows, False)) == (6, 7)
    five = [[1, 2, 1, 1], [1, 2, 2, 1], [2, 1, 3, 2], [1, 3, 2, 1], [1, 2, 1, 2]]
    assert ends(five) == [[1, 3, 4, 5], [2, 5, 7, 8], [4, 6, 10, 12], [5, 9, 12, 13], [6, 11, 13, 15]]
    key("cse-1999-b-61", last(five))
    four = [[1, 2, 1, 2], [2, 1, 2, 1], [1, 1, 2, 1], [2, 1, 2, 1]]
    assert [r[-1] for r in ends(four + four[:1])] == [6, 7, 9, 11, 13]
    key("it-2004-it-47", "C")
    loop = [[2, 1, 1, 1], [1, 3, 2, 2], [2, 1, 1, 3], [1, 2, 2, 2]]
    assert (last(loop), last(loop * 2), last(loop * 2, False)) == (15, 23, 25)
    key("cse-2009-cs-28", "B")


@proves("trick-nodep", "ex-chain", "ex-without", "ex-distance", "cse-2007-cs-37", "cse-2010-cs-33", "cse-2015-2-cs-44")
def forwarding_makes_dependences_free():
    """With forwarding from EX to EX the registers do not matter: random programs take sum + k - 1. Without it, or with a LOAD, they do."""
    rnd = random.Random(11)
    for _ in range(300):
        text = [f"{rnd.choice(['ADD', 'SUB', 'MUL', 'DIV'])} R{rnd.randint(1, 4)}, R{rnd.randint(1, 4)}, R{rnd.randint(1, 4)}" for _ in range(rnd.randint(1, 7))]
        work = sum(MUL3.get(t.split()[0], 1) for t in text)
        assert code("\n".join(text), MUL3) == work + 3 and code("\n".join(text), MUL3, FIVE_PO) == work + 4
    assert code("ADD R1, R2, R3\nMUL R4, R1, R5\nSUB R6, R4, R2", MUL3) == 8
    pair = "MUL R1, R2, R3\nADD R4, R1, R5"
    assert (code(pair, MUL3), code(pair, MUL3, forward=False)) == (7, 8)
    apart = "MUL R1, R2, R3\nADD R4, R2, R5\nSUB R6, R1, R2"
    assert code(apart, MUL3) == code(apart, MUL3, forward=False) == 8
    assert total(run(parse("LOAD R1, 0(R2)\nADD R3, R1, R1"), forward=True)) == 7  # not 2 + 4
    q = "ADD R2, R1, R0\nMUL R4, R3, R2\nSUB R6, R5, R4"
    assert (code(q, MUL3), code(q, MUL3, forward=False)) == (8, 10)
    key("cse-2007-cs-37", "B")
    q = "MUL R2, R0, R1\nDIV R5, R3, R4\nADD R2, R5, R2\nSUB R5, R2, R6"
    assert code(q, {"MUL": 3, "DIV": 6}, FIVE_PO) == 15
    key("cse-2010-cs-33", "B")
    q = "MUL R5, R0, R1\nDIV R6, R2, R3\nADD R7, R5, R6\nSUB R8, R7, R4"
    key("cse-2015-2-cs-44", code(q, MUL3, ("IF", "OF", "PO", "WB")))


rows = [[1, 2, 2, 1], [1, 1, 3, 1], [2, 1, 1, 2], [1, 3, 1, 1]]
answer("nx-coa-07-04-q01", last(rows))
assert last(rows, False) == 13 and sum(map(sum, rows)) == 24
answer("nx-coa-07-04-q02", last([[1, 1, 1, x, 1, 1] for x in [4] * 20 + [2] * 25 + [1] * 15]))
answer("nx-coa-07-04-q03", last([[1, 2, 1], [2, 1, 2], [1, 1, 1]] * 2))
chain = "ADD R1, R2, R3\nDIV R4, R1, R5\nMUL R6, R4, R1\nSUB R7, R6, R4"
answer("nx-coa-07-04-q04", code(chain, MUL3, FIVE_PO))
assert code(chain, MUL3, FIVE_PO, forward=False) == 17
row = "MUL R1, R2, R3\nADD R4, R1, R5\nSUB R6, R4, R2"
answer("nx-coa-07-04-q05", code(row, MUL3, forward=False))
assert code(row, MUL3, forward=False, split=False) == 12
