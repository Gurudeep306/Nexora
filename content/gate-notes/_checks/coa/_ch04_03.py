"""Chapter 4, lesson 3, "Expanding opcodes"."""
from _isa import bits_for, open_codes, shortest
from _practice import answer, choices
from _tricks import proves
from coalib import key, options, pick


def in_words(width, used, operands):
    """Every instruction with o operand bits uses up 2^o words; what is left is divided into blocks of the last kind."""
    return (2 ** width - sum(n * 2 ** o for o, n in used)) // 2 ** operands


def last(width, used, operands):
    """The same by the tree of codes, which wants the most operand bits first."""
    return open_codes(width, [*sorted(used, reverse=True), (operands, 0)])[-1]


def both(width, used, operands):
    a, b = in_words(width, used, operands), last(width, used, operands)
    assert a == b
    return a


assert both(16, [(12, 13)], 8) == 48


@proves("trick-words", "cse-2026-2-cs-34", "cse-2020-cs-44", "cse-2018-cs-51", "cse-1992-a-1-vi")
def words_and_codes_agree():
    """Two ways of counting for four past questions; where the larger kind is asked for, only rounding down is right."""
    left = both(16, [(14, 2), (12, 7)], 10)
    pick("cse-2026-2-cs-34", {k: int(t) == left for k, t in options("cse-2026-2-cs-34").items()})
    # The larger kind is asked for: try it out, as a tree would be filled.
    most = max(n for n in range(17) if (free := 16 - n) * 4 >= 8)
    assert most == in_words(16, [(10, 8)], 12)
    key("cse-2020-cs-44", most)
    key("cse-2018-cs-51", both(16, [(12, 4 + 8), (10, 14)], 6))
    key("cse-1992-a-1-vi", both(11, [(8, 5), (4, 32)], 0))
    assert 5 + 32 > 2 ** (11 - 8)
    assert (2 ** 16 - 9 * 2 ** 10) / 2 ** 12 != in_words(16, [(10, 9)], 12) == 13


@proves("ex-grow-two", "ex-grow-mixed", "ex-grow-imm", "ex-back")
def four_small_trees():
    """Each count by both ways."""
    assert both(12, [(8, 10)], 4) == 96
    assert both(16, [(12, 5), (12, 6)], 6) == 320
    assert both(16, [(10, 50)], 8) == 56
    assert both(12, [(8, 14), (4, 25)], 0) == 112 and 14 * 256 + 25 * 16 + 112 == 4096


@proves("trick-look", "cse-1994-a-3-2")
def one_look_or_several():
    """With a fixed opcode one table of 2^b entries is enough; with a growing one the length of the opcode depends on its first bits."""
    lengths = {2 if code < 3 else 8 for code in range(4)}
    assert len(lengths) == 2
    key("cse-1994-a-3-2", str(len(lengths) == 1))


@proves("ex-compared-small", "ex-compared-even", "ex-statements")
def fixed_against_growing():
    """(opcode, fixed, growing) by trying out lengths."""
    assert shortest([(12, 3), (6, 60)]) == (6, 18, 14)
    assert shortest([(15, 40), (15, 24)]) == (6, 21, 21)
    assert [True, len({2, 8}) == 1, False] == [True, False, False]


answer("nx-coa-04-03-q01", both(16, [(10, 60)], 5))
answer("nx-coa-04-03-q02", both(14, [(10, 12), (5, 100)], 0))
answer("nx-coa-04-03-q03", max(n for n in range(17) if (16 - n) * 16 >= 30))
fixed = shortest([(16, 7), (8, 100)])
assert fixed == (bits_for(107), 23, 19)
answer("nx-coa-04-03-q04", fixed[1] - fixed[2])
answer("nx-coa-04-03-q05", choices(A=True, B=False, C=False, D=True))
