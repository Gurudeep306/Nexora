"""Chapter 4, lesson 5, "Branches and distances"."""
from _isa import offset
from _practice import answer
from _tricks import proves
from coalib import key, pick


def reach(bits):
    return -(1 << bits - 1), (1 << bits - 1) - 1


def works(mask, pos, jump=lambda t: t != 0):
    """Is "jump(reg AND mask)" the bit at pos, for the registers that could break it?"""
    ones = 0xFFFFFFFF
    trials = [0, ones, 1 << pos, ones ^ (1 << pos), *(1 << k for k in range(32)), *(ones ^ (1 << k) for k in range(32))]
    return all(jump(r & mask) == bool(r >> pos & 1) for r in trials)


assert offset(4, 0, 4) == -20


@proves("trick-count", "cse-2017-1-cs-49")
def count_the_lines():
    """Backwards the branch is counted, forwards it is not; measured from the branch itself it is the other way round."""
    key("cse-2017-1-cs-49", offset(3, 0, 4))
    for branch in range(6):
        for target in range(6):
            lines = -len(range(target, branch + 1)) if target <= branch else len(range(branch + 1, target))
            itself = -len(range(target, branch)) if target <= branch else len(range(branch, target))
            assert lines * 4 == offset(branch, target, 4) and itself * 4 == (target - branch) * 4
    assert (0 - 3) * 4 == -12


@proves("ex-forward", "ex-count", "ex-reach")
def three_distances():
    """Bytes, instructions, and the end of the range."""
    assert 2020 - (2004 + 4) == 12 == offset(1, 5, 4)
    assert (602 - (608 + 2)) // 2 == -4 == offset(4, 1, 2) // 2
    assert 5004 + reach(8)[1] * 4 == 5512


@proves("trick-bad-reg", "cse-2006-cs-43")
def a_register_that_breaks_the_mask():
    """The register with ones everywhere but at pos finds every mask with a further 1; 1 << pos holds for all."""
    masks = {"A": lambda p: 1 << p, "B": lambda p: 0xFFFFFFFF >> p, "C": lambda p: p, "D": lambda p: 0xF}
    pick("cse-2006-cs-43", {k: all(works(m(p), p) for p in range(32)) for k, m in masks.items()})
    pos = 5
    assert (0xFFFFFFFF ^ 1 << pos) & masks["B"](pos) and not (0xFFFFFFFF ^ 1 << pos) & masks["A"](pos)
    assert works(0xFFFFFFFF >> 31, 0) and masks["C"](1) == 1 and not works(1, 1) and works(masks["C"](4) >> 2, 0)
    assert not works(1 << pos, pos, lambda t: t == 1)  # temp is 2^pos, not 1


@proves("ex-mask-two", "ex-mask-sign", "ex-clear")
def three_masks():
    """Bit 2, the sign, and the opposite question."""
    assert 0b01001011 & 1 << 2 == 0
    assert 0b10000110 & 1 << 7 == 128
    assert all(((r & 1 << 3) == 0) == (not r >> 3 & 1) for r in range(256))
    assert not all(((r & ~(1 << 3)) == 0) == (not r >> 3 & 1) for r in range(256))


assert 0b01011010 & 1 << 3 == 8
answer("nx-coa-04-05-q01", 3064 - (3020 + 4))
answer("nx-coa-04-05-q02", 740 + 2 - 9 * 2)
answer("nx-coa-04-05-q03", next(b for b in range(1, 32) if reach(b)[0] <= -600 and reach(b)[1] >= 500))
right = [k for k, m in dict(A=0x05, B=0x14, C=0x12, D=0xED).items() if all(((r & m) != 0) == bool(r >> 1 & 1 or r >> 4 & 1) for r in range(256))]
answer("nx-coa-04-05-q04", *right)
answer("nx-coa-04-05-q05", 0xB6 & 1 << 5)
