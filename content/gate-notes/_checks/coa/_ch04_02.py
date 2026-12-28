"""Chapter 4, lesson 2, "The bits of an instruction"."""
from _isa import bits_for, cost, stored
from _practice import answer
from _tricks import proves
from coalib import key, pick


def rest(width, *fields):
    """The bits that are left when every field has taken its share, each rounded up on its own."""
    return width - sum(bits_for(n) for n in fields)


def size(count, bits, unit=8):
    """Bytes of a program whose instructions each begin at a new unit."""
    return count * stored(bits, unit) // 8


def program_bytes(src, style, opcode, address):
    """Every PUSH, POP or one-address instruction carries one address; an operation on the stack carries none."""
    n, trips = cost(src, style)
    return n * opcode + trips * address


assert rest(32, 100, 32, 32) == 15 and 2 ** 15 - 1 == 32767
assert bits_for(64) == 6 and bits_for(65) == 7
assert size(100, 30) == 400 and 100 * 30 // 8 == 375


@proves("trick-share", "cse-2016-2-cs-10", "cse-2014-1-cs-9", "cse-2024-2-cs-47", "cse-2025-1-cs-27")
def round_up_then_subtract():
    """Four past questions. With opcodes of different lengths the width of the opcode field alone says nothing."""
    key("cse-2016-2-cs-10", rest(32, 40, 24, 24))
    assert bits_for(24 * 24) == 10
    key("cse-2014-1-cs-9", 2 ** rest(32, 45, 64, 64) - 1)
    assert 2 ** (rest(32, 45, 64, 64) - 1) - 1 == 8191
    key("cse-2024-2-cs-47", 2 ** (rest(32, 8, 16, 16) - 16))
    left = rest(32, 50, 64)
    pick("cse-2025-1-cs-27", {k: v == left for k, v in dict(A=16, B=20, C=22, D=24).items()})
    assert rest(32, 50, 64, 64) == 14


@proves("trick-one-bit", "cse-2024-2-cs-51")
def a_bit_for_the_type():
    """Y = 1 + 7; X and Z are what R-type and I-type leave."""
    y = 1 + bits_for(150 // 2)
    x, z = 32 - y - 3 * bits_for(50), 32 - y - 2 * bits_for(50)
    assert (x, y, z) == (6, 8, 12) and bits_for(150) == 8
    key("cse-2024-2-cs-51", x + 2 * y + z)
    # By chance the same: with 100 and 5 instructions the two ways differ.
    assert 1 + bits_for(100) == 8 != bits_for(105) == 7


@proves("ex-ops", "ex-signed", "ex-spare")
def three_more_formats():
    """The rest is an opcode, a signed constant, or nothing at all."""
    assert 2 ** rest(24, 32, 32, 32) == 512
    k = rest(16, 20, 8)
    assert (-2 ** (k - 1), 2 ** (k - 1) - 1) == (-128, 127)
    assert rest(32, 2, 60, 40, 40, 40) == 7


@proves("trick-round", "cse-2016-2-cs-31", "ex-packed-20", "ex-packed-word", "ex-fetch")
def round_first():
    """Rounding one instruction and rounding the whole program give different sizes."""
    bits = bits_for(12) + 3 * bits_for(64) + 12
    assert bits == 34 and 100 * bits // 8 == 425
    key("cse-2016-2-cs-31", size(100, bits))
    assert size(50, 20) == 150 and 50 * 20 // 8 == 125
    assert size(200, 36, 32) == 1600 and size(200, 36) == 1000
    assert (size(1000, 18), 1000 * 18 // 8) == (3000, 2250)


@proves("trick-implied", "cse-2015-1-cs-8")
def a_field_names_what_is_written():
    """S1 and S2 can be written in a field, the implied accumulator cannot."""
    can = {"S1": True, "S2": True, "S3": False}
    pick("cse-2015-1-cs-8", {"A": can == {"S1": True, "S2": True, "S3": False}, "B": can["S3"], "C": can["S3"], "D": all(can.values())})


@proves("ex-one", "ex-zero", "ex-two", "ex-codesize")
def one_sum_on_other_machines():
    """Counted from the tree of the expression, and in bytes."""
    assert cost("Z = X * Y - W", "1") == (4, 4)
    assert cost("Z = X - Y * W", "0") == (6, 4)
    assert cost("Z = (X - Y) * (W + V)", "2")[0] == 6 and cost("Z = (X - Y) * (W + V)", "3")[0] == 3
    assert (program_bytes("Z = X * Y - W", "1", 1, 2), program_bytes("Z = X * Y - W", "0", 1, 2)) == (12, 14)


assert cost("Z = (X + Y) * (W - V)", "0")[0] == 4 + 3 + 1 == 8
answer("nx-coa-04-02-q01", 2 ** rest(32, 70, 48, 48) - 1)
answer("nx-coa-04-02-q02", 3 * (bits_for(128) - bits_for(32)))
answer("nx-coa-04-02-q03", size(240, bits_for(20) + 3 * bits_for(32) + 10))
answer("nx-coa-04-02-q04", size(60, 40, 32))
answer("nx-coa-04-02-q05", program_bytes("Z = (X + Y) * W", "0", 1, 2) - program_bytes("Z = (X + Y) * W", "1", 1, 2))
