"""Chapter 13 without the stored program: every number of the lessons on switches, chips, memory, architecture and heat."""
from math import isclose, log2, sqrt

from _practice import all_answered, answer, choices

near = lambda a, b, rel=0.02: isclose(a, b, rel_tol=rel)

# 13-01. Published seconds for one addition: Z3 0.8, Mark I 1/3, ENIAC 200 µs.
Z3, MARK1, ENIAC = 0.8, 1 / 3, 200e-6
MILLION = 1_000_000
assert MILLION * 10 // 86400 == 115 and near(MILLION * Z3 / 86400, 9.26) and near(10 / Z3, 13, 0.05)
assert divmod(MILLION * Z3, 86400)[1] // 3600 == 6
assert near(Z3 / ENIAC, 4000) and near(MILLION * ENIAC, 200)
wheels = lambda n: [n // 100 % 10, n // 10 % 10, n % 10]
answer("nx-coa-13-01-q01", {(0, 9, 0): "A", (0, 0, 0): "B", (1, 0, 0): "C"}[tuple(wheels(99 + 1))])
answer("nx-coa-13-01-q02", "B")
answer("nx-coa-13-01-q03", round(1800 * MARK1 / 60))
answer("nx-coa-13-01-q04", round(100 * 60 * ENIAC / Z3, 6))
answer("nx-coa-13-01-q05", choices(A=True, B=True, C=False, D=True))
all_answered("nx-coa-13-01-")

# 13-03. Faults, doublings, the room of one transistor.
assert 100_000 / 8766 > 11 and 5 < 100_000 / 18_000 < 6
assert 2**10 == 1024 and 2**20 > MILLION
ratio = 16e9 / 2300
assert near(ratio, 7e6) and near(log2(ratio), 22.7) and near((2020 - 1971) / log2(ratio), 2.2, 0.03)
side = sqrt(120 / 16e9)  # mm
assert near(120 / 16e9, 7.5e-9) and near(side, 8.7e-5) and 0.1 / side > 1000
answer("nx-coa-13-03-q01", "A")
answer("nx-coa-13-03-q02", choices(A=False, B=True, C=True, D=False))
answer("nx-coa-13-03-q03", 50_000 // 2_000)
answer("nx-coa-13-03-q04", round((2000 - 1990) / log2(32)))
answer("nx-coa-13-03-q05", {2: "A", 10: "B", 20: "C", 1024: "D"}[2 ** (20 // 2)])
all_answered("nx-coa-13-03-")

# 13-04. A plane of rings, and refresh.
assert 32 * 32 == 1024 and 32 + 32 == 64 and 1000 // 64 == 15
due = 64_000 / 8192  # µs
assert near(due, 7.8) and near(0.35 / due, 0.045)


def read(plane, r, c):
    """A read pushes the ring to 0; the pulse says whether it moved."""
    value, plane[r][c] = plane[r][c], 0
    return value


plane = [[1, 1], [0, 1]]
assert (read(plane, 0, 0), read(plane, 0, 0)) == (1, 0) and plane == [[0, 1], [0, 1]]
answer("nx-coa-13-04-q01", "B")
answer("nx-coa-13-04-q02", "C")
answer("nx-coa-13-04-q03", 2 * round(sqrt(4096)))
answer("nx-coa-13-04-q04", "A")
answer("nx-coa-13-04-q05", 64_000 / 4096)
all_answered("nx-coa-13-04-")


# 13-05. The same sum in pieces.
def in_pieces(a, b, bits, width):
    carry = out = passes = 0
    for shift in range(0, bits, width):
        part = (a >> shift) % 2**width + (b >> shift) % 2**width + carry
        out |= part % 2**width << shift
        carry, passes = part >> width, passes + 1
    return out, passes


for w in (8, 16, 32):
    assert in_pieces(22_222_220, 11_111_110, 32, w) == (33_333_330, 32 // w)
assert [in_pieces(1, 1, 64, w)[1] for w in (8, 32)] == [8, 2]
assert 2**3 - 1 < 9 <= 2**4 - 1
answer("nx-coa-13-05-q01", "C")
answer("nx-coa-13-05-q02", choices(A=True, B=False, C=True, D=False))
answer("nx-coa-13-05-q03", in_pieces(1, 1, 64, 16)[1])
answer("nx-coa-13-05-q04", "D")
answer("nx-coa-13-05-q05", "A")
all_answered("nx-coa-13-05-")

# 13-06. P = C V² f, against the chip before.
power = lambda c=1.0, v=1.0, f=1.0, n=1.0: n * c * v * v * f
s = 0.7
assert near(power(s, s, 1 / s, 1 / s**2), 1) and near(power(s, s, 1 / s), 0.5, 0.03)
assert near(power(s, 1, 1 / s, 1 / s**2), 2.04) and power(s, 1, 1 / s, 1 / s**2) ** 3 > 8
assert near(power(s, 1, 1, 1 / s**2), 1.43)
assert near(2 * 0.8, 1.6) and near(power(v=0.8, f=0.8, n=2), 1.024)
halves = {"A": power(f=0.5), "B": power(c=0.5), "C": power(v=0.5)}
answer("nx-coa-13-06-q01", "B")
answer("nx-coa-13-06-q02", min(halves, key=halves.get))
answer("nx-coa-13-06-q03", 100 * power(v=0.5, f=0.5))
answer("nx-coa-13-06-q04", round(power(c=0.5, n=4)))
answer("nx-coa-13-06-q05", round(100 * power(v=0.5, f=0.5, n=4)))
all_answered("nx-coa-13-06-")
