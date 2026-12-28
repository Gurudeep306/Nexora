"""Chapter 5, "Building the ALU": every trick, every folded example and every practice answer, worked out from numbers, not from circuits."""
from fractions import Fraction as F
from itertools import product
from math import ceil, log2

from _alu import add_sub, additions, ahead_times, arith, carries, divide, multiply, ripple_times, shift, signed
from _fpu import nearest, rows_left, times, value
from _practice import all_answered, answer, choices
from _tricks import finish, proves


def slice_out(a, b, c, s):
    return [a & b, a | b, (a + b + c) & 1][s]


def flags(a, b, sub, n):
    """(result, Z, C, N, V) as a dictionary."""
    return dict(zip("rZCNV", add_sub(a % 2**n, b % 2**n, sub, n)))


def last(n, x, g):
    """When a ripple adder is ready."""
    c, s = ripple_times(n, x, g)
    return max(c[-1], s[-1])


# The worked examples that are not folded.
assert max(1, 1, 4) + 2 == 6
assert all(arith(a, b, 1, 1, 4) == (a - b) % 16 for a, b in product(range(16), repeat=2))
assert flags(0x3A, 0x5C, True, 8)["r"] == 0xDE and flags(0x3A, 0x5C, True, 8)["C"] == 0 and signed(0xDE, 8) == -34
assert flags(100, 50, False, 8) == dict(r=150, Z=0, C=0, N=1, V=1)
assert flags(7, 8, True, 4) == dict(r=15, Z=0, C=0, N=1, V=1)
assert ripple_times(8, 3, 1)[0][-1] == 19 and ripple_times(8, 3, 1)[1][-1] == 20
assert carries(11, 5, 0, 4) == [0, 1, 1, 1, 1]
assert shift(0b10110010, 5, "right", 8) == 5
assert multiply(13, 11, 4)[1] == 0b0_1001_1110
assert additions(13, 3, 4, True) == 7


@proves("trick-read", "ex-or", "ex-carry")
def follow_one_input():
    """Only the chosen input decides the output; the carry of the adder never depends on the choice."""
    assert slice_out(1, 0, 0, 1) == 1 and slice_out(1, 0, 1, 1) == 1 and (1 + 0 + 1) & 1 == 0
    assert (1 + 1 + 1) >> 1 == 1


@proves("ex-wires")
def nine_operations():
    """Eight fill three wires, nine need four."""
    assert ceil(log2(8)) == 3 and ceil(log2(9)) == 4 and 2**4 - 9 == 7


@proves("trick-try", "ex-inc", "ex-dec")
def the_fixed_part():
    """A = B = 0 shows the constant, B = 1 the direction: this tells the functions apart except where B plays no part (then A alone)."""
    probe = {(s, c): (signed(arith(0, 0, s, c, 4), 4), signed(arith(0, 1, s, c, 4), 4)) for s in range(4) for c in (0, 1)}
    assert probe[1, 0] == (-1, -2)
    assert probe[2, 1] == (1, 1) and probe[3, 0] == (-1, -1) and probe[3, 1] == probe[2, 0] == (0, 0)
    assert len(set(probe.values())) == 7
    # AND and OR look alike at (0, 0), and AND gives 0 for (0, 1) too: a logic operation needs all four pairs.
    assert (0 & 0, 0 & 1) == (0, 0)


@proves("ex-gates")
def an_equation_for_the_choice():
    """y = S0·b + S1·b'; first carry 1."""
    for a, b in product(range(16), repeat=2):
        y = [0, b, 15 - b, 15]
        assert [(a + v + 1) % 16 for v in y] == [(a + 1) % 16, (a + b + 1) % 16, (a - b) % 16, a]


@proves("trick-hex")
def digits_from_f():
    """Whole hexadecimal digits; six bits break it."""
    assert 0xFF - 0x5C == 0xA3
    assert 0b111111 - 0x1C == 0x23


@proves("ex-below", "ex-stuck", "ex-min")
def the_row():
    """3 − 5, a lost first carry, and the number without an opposite."""
    assert flags(3, 5, True, 4) == dict(r=14, Z=0, C=0, N=1, V=0)
    assert arith(9, 4, 1, 0, 4) == 4
    f = flags(0, -128, True, 8)
    assert signed(f["r"], 8) == -128 and f["V"] == 1


@proves("trick-signs")
def three_signs():
    """The rule holds for what is added; with B itself instead of B turned round it fails."""
    top = lambda v: v >> 3 & 1
    for a, b, sub in product(range(16), range(16), (False, True)):
        f, y = flags(a, b, sub, 4), 15 - b if sub else b
        assert f["V"] == int(top(a) == top(y) != top(f["r"]))
        c = carries(a, y, int(sub), 4)
        assert f["V"] == c[4] ^ c[3] and f["C"] == c[4]
    f = flags(5, -4, True, 4)
    assert f["r"] == 0b1001 and f["V"] == 1 and top(5) != top(-4 % 16)


@proves("ex-carry-only", "ex-both-flags", "ex-wide")
def flags_of_the_examples():
    """200 + 100, −100 − 50; and in lesson 3, 64 bits both ways. 12F0 + 0A35 needs the carry between the halves."""
    assert flags(200, 100, False, 8) == dict(r=44, Z=0, C=1, N=0, V=0)
    assert flags(-100, 50, True, 8) == dict(r=106, Z=0, C=1, N=0, V=1)
    assert 0xF0 + 0x35 == 0x125 and 0x12 + 0x0A + 1 == 0x1D and 0x12F0 + 0x0A35 == 0x1D25
    assert ripple_times(64, 1, 1)[1][-1] == 128 and ahead_times(64, 4)[1][-1] == 34


@proves("trick-compare", "ex-same", "ex-flip", "ex-greater")
def comparisons():
    """All pairs of 4 bits. With the borrow instead of the carry the first line turns round."""
    for a, b in product(range(16), repeat=2):
        f = flags(a, b, True, 4)
        less = f["N"] ^ f["V"]
        assert (a < b) == (f["C"] == 0) and (signed(a, 4) < signed(b, 4)) == (less == 1)
        assert (a <= b) == (f["C"] == 0 or f["Z"] == 1) and (signed(a, 4) <= signed(b, 4)) == (less == 1 or f["Z"] == 1)
        assert (a > b) == (f["C"] == 1 and f["Z"] == 0) and (signed(a, 4) > signed(b, 4)) == (less == 0 and f["Z"] == 0)
        assert (a < b) == (1 - f["C"] == 1)  # the borrow, as x86 keeps it
    assert flags(12, 12, True, 4) == dict(r=0, Z=1, C=1, N=0, V=0)
    f = flags(0b1001, 0b0011, True, 4)
    assert (f["r"], f["N"], f["V"]) == (6, 0, 1)


@proves("trick-blocks", "ex-ratio", "ex-late", "ex-clock")
def ripple():
    """(n − 1)·tc + max(tc, ts); gates; one slice inside; the clock."""
    assert 7 * 2 + max(2, 3) == 17
    c, s = ripple_times(4, 3, 1.5)
    assert c[-1] == s[-1] == 15 and last(4, 2, 1) * 1.5 == 15
    assert last(16, 4, 2) != 16 * 8  # n times a whole full adder is too much
    assert ripple_times(32, 1, 1)[1][5] == ripple_times(6, 1, 1)[1][5] == 12
    assert last(32, 1, 1) == 1 + 32 * 2 == 65 and ripple_times(32, 1, 1)[1][-1] == 64
    assert 31 * 100 + 150 + 250 == 3500 and round(1000 / 3.5) == 286


@proves("trick-levels", "ex-far", "ex-gates")
def look_ahead():
    """2m + 2 levels for groups in a row; a second level over the groups breaks it."""
    for m in range(1, 17):
        assert ahead_times(4 * m, 4)[1][-1] == 2 * m + 2
    assert ahead_times(32, 4)[1][-1] == 18
    # A unit over four groups: g, p after 1; G, P after 3; c4, c8, c12 after 5; carries inside after 7; sums after 8.
    assert 1 + 2 + 2 + 2 + 1 == 8 != 10
    assert carries(15, 1, 0, 4) == [0, 1, 1, 1, 1]
    ands = lambda n: sum(range(1, n + 1))
    assert ands(4) == 10 and ands(64) == 2080


@proves("trick-turn", "ex-minus", "ex-round", "ex-count")
def shifting():
    """Right by k is left by n − k when nothing falls out; with zeros filled in it is not."""
    left = lambda v, k: (v << k | v >> (8 - k)) % 256
    for v, k in product(range(256), range(1, 8)):
        assert shift(v, k, "rotate", 8) == left(v, 8 - k)
    assert shift(150, 3, "right", 8) != shift(150, 5, "left", 8)
    assert signed(shift(-13 % 256, 2, "arith", 8), 8) == -4 == -13 // 4 and int(-13 / 4) == -3
    assert shift(0b10010110, 3, "rotate", 8) == 0b11010010
    assert 32 * 5 == 160 and 5 * 40 == 200


@proves("trick-state", "ex-most", "ex-swap", "ex-time")
def multiplying():
    """The state after k cycles, for every pair of 4-bit numbers; additions are ones; times."""
    for m, q, k in product(range(16), range(16), range(1, 5)):
        assert multiply(m, q, 4)[k - 1] == (m * (q % 2**k)) << (4 - k) | q >> k
    assert 13 * 3 == 0b100111
    assert multiply(15, 15, 4)[-1] == 225 == 0b11100001 and 0b0111 + 0b1111 == 0b10110
    assert bin(15).count("1") == 4 and bin(8).count("1") == 1
    assert 32 * 2 + 12 * 6 == 136 and 32 * 8 == 256


@proves("trick-zeros", "trick-prefix", "ex-prefix", "ex-not", "ex-fit")
def dividing():
    """n + zeros; the remainder of the first bits; signs without repair."""
    for x, d in product(range(16), range(1, 16)):
        quotient = [bit for bit, _ in divide(x, d, 4)]
        assert additions(x, d, 4, True) == 4 + quotient.count(0)
        assert additions(x, d, 4, False) in (4, 5)
        assert [r for _, r in divide(x, d, 4)] == [(x >> (4 - k)) % d for k in range(1, 5)]
    assert additions(100, 7, 8, True) == 13 and f"{100 // 7:08b}".count("0") == 5
    assert divide(14, 4, 4)[2][1] == 3 and [b for b, _ in divide(14, 4, 4)][:3] == [0, 0, 1]
    a, seen, quotient = 0, [], 0
    for bit in (1, 1, 0, 1):
        a = 2 * a + bit + (5 if a < 0 else -5)
        seen.append(a)
        quotient = 2 * quotient + (a >= 0)
    assert seen == [-4, -2, 1, -2] and quotient == 13 // 5 and a + 5 == 13 % 5 and additions(13, 5, 4, False) == 5
    assert 4000 // 20 == 200 < 256 <= 6000 // 20 and divmod(4000, 256) == (15, 160) and divmod(6000, 256) == (23, 112)


# ---------------------------------------------------------------- the floating-point unit
def sums(p):
    """Every sum of two floats with p digits whose exponents lie `gap` apart, and what is stored."""
    for gap in range(p + 3):
        for a, b in product(range(2 ** (p - 1), 2**p), repeat=2):
            yield gap, a, b, F(a), F(b) / 2**gap


@proves("trick-vanish", "ex-order", "ex-cancel")
def small_beside_large():
    """From p + 1 on the smaller number is gone; not for a difference from a power of two."""
    for p in (3, 4, 5):
        gone = {g: True for g in range(p + 3)}
        for gap, _a, _b, x, y in sums(p):
            gone[gap] &= nearest(x + y, p) == x
        assert [g for g in gone if gone[g]] == [p + 1, p + 2]
        assert any(nearest(x - y, p) != x for gap, a, _b, x, y in sums(p) if gap == p + 1)
        assert all(nearest(x - y, p) == x for gap, a, _b, x, y in sums(p) if gap == p + 1 and a != 2 ** (p - 1))
    assert nearest(F(2**25 + 1), 24) == 2**25
    keep = lambda v: nearest(F(v), 4)
    assert keep(keep(F(33, 2)) - 16) == 0 and keep(keep(0) + F(1, 2)) == F(1, 2)
    assert F(9, 8) - 1 == F(1, 8) == F(1, 2**3)


@proves("trick-levels", "ex-levels", "ex-tree-time", "ex-field", "ex-newton")
def trees_and_fields():
    """The list counted backwards gives the levels of every tree; the field of a product; the guesses."""
    most = [2]
    while most[-1] < 400:
        most.append(most[-1] * 3 // 2)
    assert most[:11] == [2, 3, 4, 6, 9, 13, 19, 28, 42, 63, 94]
    count = lambda n: len(rows_left(n)) - 1
    assert all(count(n) == next(i for i, m in enumerate(most) if m >= n) for n in range(2, 400))
    assert (count(32), count(12), count(8), count(64)) == (8, 5, 4, 10) and rows_left(12) == [12, 8, 6, 4, 3, 2]
    assert F(1, 10) + 4 * F(2, 10) + F(9, 10) == F(18, 10) and F(1, 10) + 6 * F(2, 10) + F(9, 10) == F(22, 10)
    assert times((0, 0, 12), (0, 3, 12)) == 18 == F(9, 8) * 2 ** (7 + 10 - 7 + 1 - 7)
    assert [next(k for k in range(9) if 8 * 2**k >= bits) for bits in (24, 53)] == [2, 3]
    for y in (F(6, 5), F(3, 2), F(17, 10)):
        r = F(5, 8)
        assert 1 - y * (r * (2 - y * r)) == (1 - y * r) ** 2


P = "nx-coa-05-"
answer(P + "01-q01", {"110": "A", "111": "B", "101": "C", "011": "D"}["".join(str(slice_out(1, 1, 1, s)) for s in range(3))])
answer(P + "01-q02", ceil(log2(20)))
answer(P + "01-q03", max(2, 9, 6) + 3 + 1)
turned = lambda a, b, k: (a + (b ^ 255 * k) + 1 - k) % 256
pairs = list(product(range(0, 256, 7), repeat=2))
gives = lambda k, f: all(turned(a, b, k) == f(a, b) % 256 for a, b in pairs)
one, two = gives(0, lambda a, b: a + b + 1), gives(1, lambda a, b: a - b - 1)
answer(P + "01-q04", {(True, True): "C", (True, False): "D", (False, True): "B", (False, False): "A"}[one, two])
copies = lambda y, c: all((a + y(b) + c) % 256 == a for a, b in product(range(0, 256, 5), repeat=2))
answer(P + "01-q05", choices(A=copies(lambda b: 0, 0), B=copies(lambda b: 0, 1), C=copies(lambda b: 255, 1), D=copies(lambda b: 255 - b, 1)))
answer(P + "01-q06", arith(0b0110, 0b1011, 1, 0, 4))
f = flags(0xA4, 0x37, True, 8)
answer(P + "02-q01", {(0x6D, 1): "A", (0x6D, 0): "B", (0x6C, 1): "C", (0xDB, 0): "D"}[f["r"], f["C"]])
answer(P + "02-q02", 16 + 1)
f = flags(0b01011010, 0b01000110, False, 8)
answer(P + "02-q03", "ABCD"[2 * f["C"] + f["V"]])
answer(P + "02-q04", choices(A=flags(-60, 60, True, 8)["V"], B=flags(70, 60, False, 8)["V"], C=flags(-128, 127, False, 8)["V"], D=flags(100, -28, True, 8)["V"]))
pairs = [(a, b) for a, b in product(range(16), repeat=2) if add_sub(a, b, True, 4)[1:] == [0, 1, 0, 1]]
assert pairs
answer(P + "02-q05", choices(A=all(a > b for a, b in pairs), B=all(a < b for a, b in pairs), C=all(signed(a, 4) > signed(b, 4) for a, b in pairs), D=all(signed(a, 4) < signed(b, 4) for a, b in pairs)))
f = flags(0b10010000, 0b01100100, True, 8)
answer(P + "02-q06", {(0, 0): "A", (1, 0): "B", (0, 1): "C", (1, 1): "D"}[f["N"], f["V"]])
answer(P + "03-q01", last(16, 4, 2))
answer(P + "03-q02", 31 * 12 + max(12, 20))
g = lambda a, b, i: a >> i & b >> i & 1
p = lambda a, b, i: (a ^ b) >> i & 1
rule = lambda a, b, c: g(a, b, 2) | p(a, b, 2) & g(a, b, 1) | p(a, b, 2) & p(a, b, 1) & g(a, b, 0) | p(a, b, 2) & p(a, b, 1) & p(a, b, 0) & c
assert all(rule(a, b, c) == carries(a, b, c, 4)[3] for a, b, c in product(range(16), range(16), (0, 1)))
answer(P + "03-q03", "D")
answer(P + "03-q04", round(ahead_times(24, 4)[1][-1] * 0.1, 1))
assert [2**i for i in range(4) if 11 >> i & 1] == [1, 2, 8] and 16 - 11 == 5
answer(P + "03-q05", "A")
answer(P + "03-q06", 64 * int(log2(64)))
answer(P + "04-q01", {0b01000110: "A", 0b10001100: "B", 0b00100011: "C", 0b10000110: "D"}[multiply(10, 7, 4)[2]])
answer(P + "04-q02", 16 * 1 + bin(0b0110101100001110).count("1") * 5)
answer(P + "04-q03", choices(A=True, B=False, C=255 * 255 < 2**16, D=False))
answer(P + "04-q04", additions(200, 9, 8, True))
answer(P + "04-q05", divide(45, 7, 6)[3][1])
counts = {way: {additions(x, d, 4, way) for x, d in product(range(16), range(1, 16))} for way in (True, False)}
answer(P + "04-q06", choices(A=counts[True] == {4}, B=counts[False] <= {4, 5}, C=True, D=True))
answer(P + "05-q01", int(value(0, 0b1010 - 7, 0b1110)))
answer(P + "05-q02", {11: "A", 12: "B", 13: "C", 10: "D"}[int(nearest(F(0b1011100, 8), 4))])
answer(P + "05-q03", choices(A=True, B=0b1100 + 0b1100 < 16, C=True, D=nearest(nearest(F(2**25 + 1), 24) - 2**25, 24) == 1))
answer(P + "05-q04", len(rows_left(24)) - 1)
answer(P + "05-q05", float(F(1, 10) + (len(rows_left(16)) - 1) * F(3, 10) + F(12, 10)))
answer(P + "05-q06", next(k for k in range(9) if 7 * 2**k >= 53))
all_answered(P)
finish("05-alu-design")
