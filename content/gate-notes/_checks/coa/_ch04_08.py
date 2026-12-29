"""Chapter 4, lesson 8, "Trace a program"."""
from _ch04_06 import LOOP
from _isa import cost, toy
from _practice import answer
from _tricks import proves
from coalib import key, options, pick

ONES = "L: CMP A, #0\nJZ END\nMOV B, A\nAND B, #1\nADD C, B\nSHR A\nJMP L\nEND: HALT"
RRC = "MOV B, #0\nMOV C, #8\nZ: CMP C, #0\nJZ X\nSUB C, #1\nRRC A\nJC Y\nJMP Z\nY: ADD B, #1\nJMP Z\nX: NOP"
SHIFTBACK = "X: CMP R1, #0\nJZ Z\nMOV R2, R1\nSHR R1\nSHL R1\nCMP R2, R1\nJZ Y\nINC R3\nY: SHR R1\nJMP X\nZ: HALT"

t = toy("MOV R1, #3\nMOV R2, #60\nL: MOV (R2), R1\nINC R2\nDEC R1\nBNZ L")
assert [t["mem"][60 + i] for i in range(3)] == [3, 2, 1] and t["regs"]["R2"] == 63


def ring(a, carry, turns):
    """The ring of 8 + 1 bits, kept as one number."""
    word = carry << 8 | a
    for _ in range(turns):
        word = word >> 1 | (word & 1) << 8
    return word & 255, word >> 8


@proves("trick-three", "cse-2021-1-cs-55", "cse-2007-cs-71")
def rounds_first_last():
    """Both programs are run. When a round reads what the last one wrote, rounds and addresses alone do not give the values."""
    r = toy(LOOP.replace("3000", "5000"), {"R3": 3000}, {5000: 10, **{3000 + i: 50 for i in range(11)}})
    key("cse-2021-1-cs-55", r["mem"][3010])
    assert r["mem"][3009] != 50
    r = toy(LOOP, {"R3": 2000}, {3000: 10, **{2000 + i: 100 for i in range(11)}})
    pick("cse-2007-cs-71", {k: int(t) == r["reads"] + r["writes"] for k, t in options("cse-2007-cs-71").items()})
    chain = toy("MOV R1, #3\nMOV R2, #10\nL: MOV R3, (R2)\nADD R3, #1\nINC R2\nMOV (R2), R3\nDEC R1\nBNZ L", {}, {10: 1, 11: 1, 12: 1, 13: 1})
    assert [chain["mem"][a] for a in (11, 12, 13)] == [2, 3, 4]


@proves("ex-straight", "ex-store", "ex-loop-mem", "it-2006-cs-40")
def programs_that_are_run():
    """Three small ones, and the four lines of 2006."""
    r = toy("MOV R1, #6\nMOV R2, R1\nADD R2, R1\nSUB R1, #2\nADD R1, R2")["regs"]
    assert (r["R1"], r["R2"]) == (16, 12)
    assert toy("MOV R1, #2\nMOV R2, 50(R1)\nADD R2, #50\nMOV (R2), #9", {}, {50: 8, 52: 3})["mem"][53] == 9
    r = toy("MOV R1, #4\nMOV R2, #300\nL: ADD (R2), R1\nINC R2\nDEC R1\nBNZ L", {}, {300 + i: 10 for i in range(5)})
    assert [r["mem"][300 + i] for i in range(5)] == [14, 13, 12, 11, 10] and r["reads"] + r["writes"] == 8
    before = {1000: 18, 1001: 1, 1020: 16}
    after = toy("MOV R1, #1\nMOV R2, 1000(R1)\nADD R2, #1000\nMOV 0(R2), #20", {}, before)["mem"]
    pick("it-2006-cs-40", {"A": after[1000] == 20, "B": after[1020] == 20, "C": after[1001] == 20, "D": after.get(1021) == 20})


@proves("trick-small", "cse-2003-cs-48", "cse-1999-b-65-a", "cse-1999-b-65-b")
def small_numbers_decide():
    """A = 3 leaves one option; then all 256 values are run. For 2 alone, A // 2 would look right as well."""
    def b(a, carry=0):
        return toy(RRC, {"A": a}, bits=8, carry=carry)["regs"]["B"]
    rules = {"A": lambda a: 8 - a.bit_count(), "B": lambda a: a.bit_count(), "C": lambda a: a, "D": lambda a: 8}
    assert [k for k, r in rules.items() if r(3) == b(3)] == ["B"]
    pick("cse-2003-cs-48", {k: all(r(a) == b(a, c) for a in range(256) for c in (0, 1)) for k, r in rules.items()})
    r = toy(SHIFTBACK, {"R1": 5, "R2": 0, "R3": 0})["regs"]
    key("cse-1999-b-65-a", f"R1 = {r['R1']}, R3 = {r['R3']}")
    assert all(toy(SHIFTBACK, {"R1": n, "R2": 0, "R3": 0})["regs"]["R3"] == n.bit_count() for n in range(200))
    key("cse-1999-b-65-b", "The number of 1s in the binary representation of n.")
    assert (2).bit_count() == 1 == 2 // 2 and (3).bit_count() == 2 != 3 // 2


@proves("trick-ring", "cse-2003-cs-49", "ex-ring")
def nine_turns():
    """Every A and both carries come back after nine turns and, as a rule, not after eight; without the carry eight are enough."""
    done = lambda more: all(more(*ring(a, c, 8)) == a for a in range(256) for c in (0, 1))  # noqa: E731
    pick("cse-2003-cs-49", {"A": done(lambda a, c: ring(a, c, 1)[0]), "B": done(lambda a, c: a), "C": done(lambda a, c: ring(a, c, 8)[0]), "D": done(lambda a, c: a + 1 & 255)})
    assert ring(146, 0, 8) == (36, 1) and ring(146, 0, 9)[0] == 146
    x = toy("RRC A\n" * 8, {"A": 146}, bits=8)
    assert (x["regs"]["A"], x["carry"]) == (36, 1)


@proves("ex-ones", "ex-times")
def counting_and_multiplying():
    """45 has four ones in six digits; adding R1, R2 times."""
    assert toy(ONES, {"A": 45, "B": 0, "C": 0})["regs"]["C"] == 4 and (45).bit_length() == 6
    times = "MOV R3, #0\nL: CMP R2, #0\nJZ END\nADD R3, R1\nDEC R2\nJMP L\nEND: HALT"
    assert all(toy(times, {"R1": a, "R2": b})["regs"]["R3"] == a * b for a in range(9) for b in range(9))


def second(program, r1, r2):
    """XOR Ri, Rj with the result in Rj, as in the 1994 question."""
    r = {"R1": r1, "R2": r2}
    for line in program:
        i, j = line.replace("XOR", "").replace(" ", "").split(",")
        r[j] ^= r[i]
    return r["R1"], r["R2"]


@proves("trick-alternate", "cse-1994-b-35-a", "ex-swap-bad")
def three_xors():
    """Alternating targets swap every pair, in both notations. No two XORs do it, and the same place twice loses the number."""
    program = [p.strip() for p in "XOR R1, R2; XOR R2, R1; XOR R1, R2".split(";")]
    assert all(second(program, a, b) == (b, a) for a in range(16) for b in range(16))
    key("cse-1994-b-35-a", "; ".join(program))
    lines = ["XOR R1, R2", "XOR R2, R1"]
    assert not any(all(second((x, y), a, b) == (b, a) for a in range(4) for b in range(4)) for x in lines for y in lines)
    r = toy("\n".join(program), {"R1": 9, "R2": 6})["regs"]
    assert (r["R1"], r["R2"]) == (6, 9)
    r = toy("XOR R1, R2\nXOR R1, R2\nXOR R2, R1", {"R1": 9, "R2": 6})["regs"]
    assert (r["R1"], r["R2"]) == (9, 15) and 15 ^ 9 == 6
    assert toy("XOR R1, R1", {"R1": 9})["regs"]["R1"] == 0


@proves("trick-binds", "cse-1997-a-34", "ex-one-left", "ex-one-wait")
def one_register():
    """A store besides the last one is needed exactly for the power. The counts come from the tree of the expression."""
    def waits(op):
        n, trips = cost(f"Z = X * Y * W {op} V", "1")
        return n > 5
    need = {op: waits(op) for op in "+*^"}
    assert need == {"+": False, "*": False, "^": True}
    pick("cse-1997-a-34", {"A": not need["+"] and not need["*"], "B": not need["^"], "C": not need["^"], "D": all(need.values())})
    assert cost("Z = X - Y - W", "1")[0] == 4 and cost("Z = X - Y * W", "1")[0] == 6 and cost("Z = X + Y * W", "1")[0] == 4


r = toy("MOV R1, #5\nMOV R2, #1\nL: ADD R2, R2\nDEC R1\nBNZ L\nSUB R2, #3")
answer("nx-coa-04-08-q01", r["regs"]["R2"])
r = toy("MOV R1, (700)\nMOV R2, #100\nMOV R3, #200\nL: MOV R4, (R2)\nMOV (R3), R4\nINC R2\nINC R3\nDEC R1\nBNZ L\nMOV (701), R3", {}, {700: 8})
answer("nx-coa-04-08-q02", r["reads"] + r["writes"])
answer("nx-coa-04-08-q03", toy("MOV C, #0\nL: CMP A, #0\nJZ END\nINC C\nSHR A\nJMP L\nEND: HALT", {"A": 200})["regs"]["C"])
DIVIDE = "MOV R3, #0\nL: CMP R1, R2\nJC END\nSUB R1, R2\nINC R3\nJMP L\nEND: HALT"
runs = {(n, d): toy(DIVIDE, {"R1": n, "R2": d})["regs"] for n in range(30) for d in range(1, 9)}
says = {"A": lambda n, d: (n * d, 0), "B": lambda n, d: (n % d, n // d), "C": lambda n, d: (n // d, 0), "D": lambda n, d: (n // d, n % d)}
answer("nx-coa-04-08-q04", *[k for k, f in says.items() if all((v["R3"], v["R1"]) == f(*nd) for nd, v in runs.items())])
answer("nx-coa-04-08-q05", toy("XOR R1, R2\nXOR R2, R1", {"R1": 25, "R2": 14})["regs"]["R1"])
