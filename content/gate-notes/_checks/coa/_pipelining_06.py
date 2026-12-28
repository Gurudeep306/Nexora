"""Chapter 7, lesson 6: dependences, renaming, and stalls without forwarding."""
import random

from _pipeline import dependences, parse, run, total
from _practice import answer, choices
from _tricks import proves
from coalib import key


def scan(code):
    """The way of the trick: write down who touches a register, in order, and point back."""
    out = []
    for reg in {r for w, reads, _, _ in code for r in [w, *reads] if r}:
        written, readers = None, []
        for i, (w, reads, _, _) in enumerate(code, 1):
            if reg in reads:
                if written:
                    out.append(("RAW", written, i, reg))
                readers.append(i)
            if w == reg:
                out += [("WAR", r, i, reg) for r in readers if r != i]
                if written:
                    out.append(("WAW", written, i, reg))
                written, readers = i, [i] if reg in reads else []
    return sorted(out)


def rename(code):
    """Every result a new name; readers take the newest one."""
    now, out = {}, []
    for i, (w, reads, times, kind) in enumerate(code, 1):
        reads = [now.get(r, r) for r in reads]
        if w:
            now[w] = f"P{i}"
        out.append((now[w] if w else None, reads, times, kind))
    return out


def count(code):
    return [sum(d[0] == k for d in dependences(code)) for k in ("RAW", "WAR", "WAW")]


def some(rnd, n):
    ops = [f"ADD R{rnd.randint(1, 5)}, R{rnd.randint(1, 5)}, R{rnd.randint(1, 5)}", f"STORE R{rnd.randint(1, 5)}, 4(R{rnd.randint(1, 5)})", f"LOAD R{rnd.randint(1, 5)}, 4(R{rnd.randint(1, 5)})"]
    return "\n".join(rnd.choice(ops) if rnd.random() < .5 else f"SUB R{rnd.randint(1, 5)}, R{rnd.randint(1, 5)}, R{rnd.randint(1, 5)}" for _ in range(n))


FOUR = "ADD R1, R2, R3\nSUB R2, R1, R4\nMUL R1, R5, R2\nADD R5, R1, R3"
OLD = parse("SUB R2, R3, R4\nSUB R4, R2, R3\nSTORE R2, 100(R1)\nSUB R3, R4, R2")
assert dependences(parse("ADD R1, R2, R3\nADD R1, R1, R4\nSUB R2, R1, R1")) == [("RAW", 1, 2, "R1"), ("RAW", 2, 3, "R1"), ("WAR", 1, 3, "R2"), ("WAW", 1, 2, "R1")]
assert [(w, r) for w, r, _, _ in rename(parse("ADD R1, R2, R3\nSUB R2, R1, R4\nMUL R1, R5, R2"))] == [("P1", ["R2", "R3"]), ("P2", ["P1", "R4"]), ("P3", ["R5", "P2"])]
assert total(run(parse("ADD R1, R2, R3\nSUB R4, R1, R5"))) == 8  # ex-pair


@proves("trick-scan", "ex-last", "ex-count", "it-2006-cs-78", "cse-2015-3-cs-47", "cse-2024-2-cs-21", "cse-2001-b-60-a")
def one_register_at_a_time():
    """The scan finds the same arrows as the definition, on random programs."""
    rnd = random.Random(6)
    for _ in range(400):
        code = parse(some(rnd, rnd.randint(1, 8)))
        assert scan(code) == dependences(code)
    assert [d for d in scan(parse("LI R1, 5\nADD R2, R1, R3\nLI R1, 7\nADD R4, R1, R3")) if d[3] == "R1"] == [("RAW", 1, 2, "R1"), ("RAW", 3, 4, "R1"), ("WAR", 2, 3, "R1"), ("WAW", 1, 3, "R1")]
    assert count(parse("MUL R1, R2, R3\nADD R2, R1, R4\nSUB R1, R2, R5\nADD R4, R1, R2")) == [4, 3, 1]
    assert count(parse("ADD R5, R0, R1\nMUL R6, R2, R5\nSUB R5, R3, R6\nDIV R6, R5, R4\nSTORE R6, 0(R9)")) == [4, 2, 2]
    key("it-2006-cs-78", "C")
    d = scan(parse("ADD R1, R2, R3\nMUL R7, R1, R3\nSUB R4, R1, R5\nADD R3, R2, R4\nMUL R7, R8, R9"))
    assert ("WAR", 2, 4, "R3") in d and ("WAW", 2, 5, "R7") in d and not any(x[:3] == ("WAR", 2, 5) for x in d)
    key("cse-2015-3-cs-47", "B")
    d = scan(parse("DIV R3, R1, R2\nSUB R5, R3, R4\nADD R3, R5, R6\nMUL R7, R3, R8"))
    said = dict(A=("RAW", 1, 2, "R3"), B=("WAR", 1, 3, "R3"), C=("RAW", 2, 3, "R3"), D=("WAW", 3, 4, "R3"))
    assert [k for k, v in said.items() if v in d] == ["A"]
    key("cse-2024-2-cs-21", "A")
    assert scan(OLD) == [("RAW", 1, 2, "R2"), ("RAW", 1, 3, "R2"), ("RAW", 1, 4, "R2"), ("RAW", 2, 4, "R4"), ("WAR", 1, 2, "R4"), ("WAR", 1, 4, "R3"), ("WAR", 2, 4, "R3")]


@proves("ex-hurt", "cse-2026-1-cs-6", "ex-faster")
def only_values_cost_cycles():
    """Programs without a RAW never wait; and with new names every program takes the same number of cycles as before."""
    rnd = random.Random(8)
    free = 0
    for _ in range(600):
        code = parse(some(rnd, rnd.randint(2, 5)))
        if not count(code)[0]:
            free += 1
            assert total(run(code)) == 5 + len(code) - 1
        assert total(run(code)) == total(run(rename(code)))
    assert free > 30
    s = run(parse("ADD R1, R2, R3\nADD R2, R4, R5"))
    assert (s[0]["ID"][0], s[1]["WB"][0]) == (2, 6)
    key("cse-2026-1-cs-6", "B")


@proves("trick-names", "ex-newname", "ex-left", "cse-2008-cs-36", "cse-2012-cs-20")
def new_names():
    """After renaming every WAR and WAW is gone and every RAW is still there."""
    rnd = random.Random(4)
    for _ in range(300):
        code = parse(some(rnd, rnd.randint(1, 8)))
        assert count(rename(code)) == [count(code)[0], 0, 0]
    assert ("WAR", 2, 3, "R1") in dependences(parse("DIV R1, R2, R3\nADD R4, R1, R5\nLI R1, 7"))
    assert count(parse(FOUR)) == [3, 3, 1]
    use = parse("LOAD R1, 0(R2)\nADD R3, R1, R1")
    assert total(run(use, forward=True)) == 5 + 2  # one stall in spite of forwarding: statement I is wrong
    key("cse-2008-cs-36", "B")
    key("cse-2012-cs-20", "C")


@proves("trick-three", "ex-apart", "ex-links", "ex-once", "cse-2001-b-60-b", "cse-2001-b-60-c")
def three_minus_distance():
    """One RAW at distance d costs 3 - d, or 4 - d when the value can be read only one cycle later."""
    for d in range(1, 7):
        code = parse("\n".join(["ADD R1, R2, R3"] + ["ADD R6, R4, R5"] * (d - 1) + ["SUB R7, R1, R3"]))
        base = 5 + len(code) - 1
        assert (total(run(code)) - base, total(run(code, split=False)) - base) == (max(0, 3 - d), max(0, 4 - d))
    assert total(run(parse("ADD R1, R2, R3\nSUB R4, R2, R5\nAND R6, R1, R7"))) == 8
    links = parse("ADD R1, R2, R3\nSUB R4, R1, R5\nAND R6, R4, R7")
    assert (total(run(links)), total(run(links, split=False))) == (11, 13)
    assert total(run(parse("ADD R1, R2, R3\nSUB R4, R1, R5\nAND R6, R1, R7"))) == 9
    near = [d[1:3] for d in dependences(OLD) if d[0] == "RAW" and d[2] - d[1] < 3]
    assert near == [(1, 2), (1, 3), (2, 4)]
    key("cse-2001-b-60-c", "Yes" if total(run(OLD, forward=True)) == 5 + 3 else "No")


code = parse(FOUR)
answer("nx-coa-07-06-q01", count(code)[1])
gap4 = parse("ADD R1, R2, R3\n" + "ADD R6, R4, R5\n" * 3 + "SUB R7, R1, R3")
answer("nx-coa-07-06-q02", choices(A=True, B=False, C=False, D=total(run(gap4)) == 9))
left = [d[1:3] for d in dependences(rename(code))]
answer("nx-coa-07-06-q03", choices(A=(1, 2) in left, B=(1, 3) in left, C=(2, 3) in left, D=("WAR", 3, 4) in [d[:3] for d in dependences(rename(code))]))
answer("nx-coa-07-06-q04", total(run(parse("ADD R1, R2, R3\nADD R4, R5, R6\nSUB R7, R1, R4\nOR R8, R7, R1"))))
answer("nx-coa-07-06-q05", total(run(parse("LOAD R1, 0(R2)\nLOAD R3, 4(R2)\nADD R4, R1, R3\nSTORE R4, 8(R2)\nSUB R5, R1, R3"), split=False)))
