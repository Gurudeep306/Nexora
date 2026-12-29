"""Chapter 7, lesson 9: stalls in the CPI, and two machines with their own clocks."""
from fractions import Fraction as F
import random

from _pipeline import parse, run, total
from _practice import answer, choices, near
from _tricks import proves
from coalib import key


def cpi(*causes):
    """(share, lost cycles); written as text so that 0.3 is exactly 3/10."""
    return 1 + sum(F(str(s)) * F(str(p)) for s, p in causes)


def ns(cycles, ghz):
    return F(cycles) / F(str(ghz))


assert cpi((.12, 1), (.2, 2)) == F("1.52") and F(".3") * F(".4") == F(".12")  # ex-cpi
assert ns(6, 3) / ns(cpi((.25, 1)), 2.5) == 4  # ex-compare
small = "LOAD R1, 0(R2)\nADD R3, R1, R4\nSUB R5, R3, R1\nSTORE R5, 4(R2)"
assert (total(run(parse(small))), total(run(parse(small), forward=True))) == (14, 9)  # the scene


@proves("trick-hundred", "ex-parts", "ex-misses", "ex-back", "cse-2014-1-cs-43", "cse-2020-cs-43")
def shared_among_all():
    """A long random program on the engine: its cycles per instruction are 1 + sum of share times loss."""
    rnd = random.Random(9)
    lines, users, jumps = [], 0, 0
    while len(lines) < 1500:
        kind = rnd.choice(["pair", "jump", "calm", "calm"])
        if kind == "pair":
            lines += ["LOAD R1, 0(R2)", "ADD R3, R1, R4"]
            users += 1
        elif kind == "jump":
            lines += ["BEQ R5, R6, 9", "ADD R7, R8, R9"]
            jumps += 1
        else:
            lines.append("ADD R7, R8, R9")
    n = len(lines)
    assert total(run(parse("\n".join(lines)), forward=True, decide="EX")) == n + 4 + users * 1 + jumps * 2
    assert cpi((.1, 1), (.2, 2)) == F(3, 2) and round(float(5 / F(3, 2)), 2) == 3.33
    assert F(".4") * F(".05") == F(".02") and cpi((.02, 40)) == F("1.8")
    assert 6 / cpi((.25, 2)) == 4
    key("cse-2014-1-cs-43", int(6 / cpi((.25, 2))))
    c = cpi((.3 * .05, 50), (.1 * .5, 2))
    assert c == F("1.85")
    key("cse-2020-cs-43", float(ns(5, 2.5) / ns(c, 2)))


@proves("trick-ghz", "ex-sameclock", "ex-ownclock", "ex-deeper", "cse-2015-1-cs-38", "cse-2024-2-cs-48", "cse-2026-2-cs-47")
def time_by_time():
    """One instruction in ns on each side. Cycles alone agree only when the clocks do."""
    for f, g in ((1, 1), (2, 2), (2, 3), (2.5, 2)):
        assert (ns(5, f) / ns(2, g) == F(5, 2)) == (f == g)
    assert ns(4, 2) / ns(cpi((.25, 1)), 2) == F("3.2")
    assert ns(5, 2.5) / ns(cpi((.3, 2)), 2) == F("2.5") and 5 / cpi((.3, 2)) == F("3.125")
    assert (ns(F("1.3"), 2), ns(F("2.1"), 3)) == (F("0.65"), F("0.7"))
    key("cse-2015-1-cs-38", float(ns(4, 2.5) / ns(1, 2)))
    assert cpi((.2, 2), (.2, 3)) == 2
    key("cse-2024-2-cs-48", float(ns(6, 2) / ns(2, 2)))
    key("cse-2026-2-cs-47", float(ns(5, 1.6) / ns(cpi((.3, 2)), 1.2)))


answer("nx-coa-07-09-q01", float(cpi((.1, 1), (.09, 2))))
answer("nx-coa-07-09-q02", 8 / cpi((.2, 3), (.1, 4)))
near("nx-coa-07-09-q03", float(ns(6, 2.4) / ns(cpi((.35, 2)), 2)))
near("nx-coa-07-09-q04", float((ns(5, 2) / 3 * F("1.6") - 1) / 2 * 100))
p, q = ns(F("1.3"), 2), ns(2, 3.2)
answer("nx-coa-07-09-q05", choices(A=p / q >= F("1.6"), B=q < p, C=1 + F(1, 2) == F("1.5"), D=p == F("0.65")))
