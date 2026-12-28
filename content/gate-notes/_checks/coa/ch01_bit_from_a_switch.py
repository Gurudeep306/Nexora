"""Chapter 1, "A bit is a switch": every number of the lesson and its practice questions."""
from itertools import product

from _practice import all_answered, answer, choices
from _tricks import finish, proves


def closed(kind, gate):
    """n: closed at 1. p, the one with the ring: closed at 0."""
    return gate == (0 if kind == "p" else 1)


def bits_for(things):
    n = 0
    while 2 ** n < things:
        n += 1
    return n


assert not closed("n", 0)                                      # ex-lamp
assert bits_for(26 + 10 + 1) == 6 and 37 - 32 == 5 and 64 - 37 == 27  # ex-codes


@proves("trick-ring", "ex-ring")
def the_small_bit():
    """Closed exactly when the input equals the bit written beside it, whatever it was before."""
    for kind, small in (("n", 1), ("p", 0)):
        for gate in (0, 1):
            assert closed(kind, gate) == (gate == small)
    assert [g for g in (0, 1) if closed("p", g)] == [0]


@proves("ex-levels")
def ranges():
    """Two limits with a gap."""
    read = lambda v: 0 if v < 0.3 else 1 if v > 0.7 else None
    assert [read(v) for v in (0.12, 0.88, 0.5)] == [0, 1, None]


@proves("ex-row", "ex-side")
def two_switches():
    """In a row: 1 setting. Side by side: 3."""
    both = [s for s in product((0, 1), repeat=2) if all(closed("n", g) for g in s)]
    one = [s for s in product((0, 1), repeat=2) if any(closed("n", g) for g in s)]
    assert both == [(1, 1)] and len(one) == 3


@proves("trick-doubling")
def jump_by_1024():
    """64 K: 6 + 10. A million fits into 20 bits, 1,050,000 does not."""
    assert bits_for(64 * 1024) == 6 + 10
    assert bits_for(1_000_000) == 20 and 2 ** 20 == 1_048_576 and bits_for(1_050_000) == 21


@proves("ex-days", "ex-largest", "ex-fields")
def codes():
    """Seven days, five switches, three fields."""
    assert bits_for(7) == 3 and 2 ** 3 - 7 == 1
    assert sum(2 ** k for k in range(5)) == 31 == 2 ** 5 - 1
    assert [bits_for(n) for n in (100, 20, 12)] == [7, 5, 4]
    assert 100 * 20 * 12 == 24000 and bits_for(24000) == 15 < 7 + 5 + 4 == 16


settings = {"A": (0, 0), "B": (1, 0), "C": (0, 1), "D": (1, 1)}
lit = [k for k, (up, low) in settings.items() if closed("n", up) and closed("p", low)]
answer("nx-coa-01-01-q01", lit[0])
answer("nx-coa-01-01-q02", choices(A=True, B=False, C=closed("p", 0), D=False))
answer("nx-coa-01-01-q03", bits_for(1000))
answer("nx-coa-01-01-q04", 2 ** 12 - 1)
answer("nx-coa-01-01-q05", sum(bits_for(n) for n in (12, 31, 24)))
answer("nx-coa-01-01-q06", "C")
all_answered("nx-coa-01-01-")
finish("01-from-a-switch/01-bit-from-a-switch")
