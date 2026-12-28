"""Chapter 1, "Gates that add": half and full adder gate by gate, and the row of adders with its time."""
from itertools import product

from _practice import all_answered, answer, choices
from _tricks import finish, proves

BITS = list(product((0, 1), repeat=3))


def half(a, b):
    return a ^ b, a & b


def full(a, b, c):
    """Every gate of the figure: first XOR, first AND, second XOR (the sum), second AND, OR (the carry)."""
    x, n = half(a, b)
    s, m = half(x, c)
    return x, n, s, m, n | m


def row(a, b, n, cin=0):
    """The sums and the carries of n adders, place 1 first."""
    sums, carries, c = [], [], cin
    for i in range(n):
        *_, s, _, c = full(a >> i & 1, b >> i & 1, c)
        sums.append(s)
        carries.append(c)
    return sums, carries


def number(bits):
    return sum(v << i for i, v in enumerate(bits))


def looks(a, b, n):
    """What the lamps and the last carry say after 1, 2, … n adder times, when all carries begin at 0."""
    carry, out = [0] * n, []
    for _ in range(n):
        got = [full(a >> i & 1, b >> i & 1, carry[i]) for i in range(n)]
        carry = [0] + [g[4] for g in got[:-1]]
        out.append(number([g[2] for g in got] + [got[-1][4]]))
    return out


@proves("trick-count", "ex-tied")
def count_the_ones():
    """For all eight settings the two outputs are the number of 1s in binary; with four bits two digits are not enough."""
    for a, b, c in BITS:
        *_, s, _, k = full(a, b, c)
        assert 2 * k + s == a + b + c
    assert full(1, 0, 1) == (1, 0, 0, 1, 1)
    assert not any(n and m for _, n, _, m, _ in (full(*v) for v in BITS)), "never both carries"
    assert 1 + 1 + 1 + 1 > 3
    for a, b in product((0, 1), repeat=2):
        assert full(a, b, 1)[4] == a | b and full(a, b, 1)[2] == int(a == b)
        assert full(a, b, 0)[4] == a & b and full(a, b, 0)[2] == a ^ b


@proves("ex-columns", "ex-borrow")
def columns():
    """111 + 011 with its carries; one column of A minus B."""
    assert row(0b111, 0b011, 3) == ([0, 1, 0], [1, 1, 1]) and 0b111 + 0b011 == 0b1010
    for a, b in product((0, 1), repeat=2):
        assert a - b == (a ^ b) - 2 * ((1 - a) & b)


@proves("trick-wrap", "ex-two-bits")
def too_large():
    """Four adders for all 256 pairs: the lamps show the sum, less 16 when it is 16 or more, and then the last carry is 1. Read with a sign the carry misleads."""
    for a, b in product(range(16), repeat=2):
        sums, carries = row(a, b, 4)
        assert number(sums) == (a + b if a + b < 16 else a + b - 16) and carries[-1] == int(a + b >= 16)
    signed = lambda v: v - 16 if v > 7 else v
    assert row(0b1111, 0b0001, 4)[1][-1] == 1 and signed(0b1111) + 1 == 0
    assert row(0b0110, 0b0011, 4) == ([1, 0, 0, 1], [0, 1, 1, 0])
    assert row(0b11, 0b01, 2) == ([0, 0], [1, 1])


@proves("ex-long", "ex-early")
def time():
    """The worst case is n adder times; 3 + 1 is right after three of four."""
    assert row(0b111, 0b001, 3)[1] == [1, 1, 1] and row(0b101, 0b001, 3)[1] == [1, 0, 0]
    assert looks(0b0111, 1, 4) == [6, 4, 0, 8]
    assert looks(0b0011, 1, 4) == [2, 0, 4, 4]
    for n in range(1, 6):
        late = max(next(t for t in range(n) if looks(a, b, n)[t:] == [a + b] * (n - t)) + 1 for a, b in product(range(2**n), repeat=2))
        assert late == n


carry = [full(*v)[4] for v in BITS]
answer("nx-coa-01-03-q01", sum(carry))
x, n, _, m, o = full(0, 1, 1)
answer("nx-coa-01-03-q02", choices(A=x, B=n, C=m, D=o))
answer("nx-coa-01-03-q03", choices(A=carry == [a & b | b & c | a & c for a, b, c in BITS], B=carry == [a & b | c & (a ^ b) for a, b, c in BITS], C=carry == [a ^ b ^ c for a, b, c in BITS], D=carry == [a & b | c & (a | b) for a, b, c in BITS]))
answer("nx-coa-01-03-q04", 8 * 3)
answer("nx-coa-01-03-q05", number(row(0b1011, 0b0110, 4)[0]))
answer("nx-coa-01-03-q06", min(b for b in range(16) if row(0b0101, b, 4)[1] == [1] * 4))
all_answered("nx-coa-01-03-")
finish("01-from-a-switch/03-adding-with-gates")
