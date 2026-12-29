"""Chapter 17: every number of the lessons on making chips, worked out apart from the site's own code."""
from math import exp, isclose, sqrt
from random import Random

from _practice import all_answered, answer, choices

near = lambda a, b, rel=0.02: isclose(a, b, rel_tol=rel)

# 17-01. The natural length of a channel, and what a closed gate lets through.
length = lambda sides, thick: sqrt(3 / sides * thick)  # 11.7 / 3.9 = 3, insulator of 1 nm
assert [round(length(*s), 1) for s in ((1, 8), (3, 8), (4, 5))] == [4.9, 2.8, 1.9]
swing = lambda nm, l: 60 / (1 - 2 * exp(-nm / 2 / l))
through = {nm: [10 ** (350 / swing(nm, length(*s))) for s in ((1, 8), (3, 8), (4, 5))] for nm in (12, 28)}
assert all(near(a, b, 0.03) for a, b in zip(through[12], (250, 27_000, 200_000)))
assert all(near(a, b, 0.03) for a, b in zip(through[28], (150_000, 560_000, 670_000)))
assert 10 ** (300 // 60) / 10 ** (300 // 100) == 100
fin = lambda n, high, thick: n * (high + thick + high)
assert fin(1, 50, 6) == 106
answer("nx-coa-17-01-q01", "B")
answer("nx-coa-17-01-q02", sum(25 + 5 + 25 + 5 for _ in range(3)))
answer("nx-coa-17-01-q03", next(n for n in range(1, 9) if fin(n, 50, 6) >= 300))
now, down = 1.0, 0
while down < 350:
    now, down = now / 10, down + 70
answer("nx-coa-17-01-q04", round(1 / now))
answer("nx-coa-17-01-q05", "C")
all_answered("nx-coa-17-01-")

# 17-02. Printing.
assert near(16e9 / (365.25 * 86400), 500, 0.02)
finest = lambda nm, opening, k=0.3: k * nm / opening
assert [round(finest(*l), 1) for l in ((193, 1.35), (13.5, 0.33), (13.5, 0.55))] == [42.9, 12.3, 7.4]
points = (26e6 / 13) * (33e6 / 13)
assert near(points, 5.1e12) and near(points / 1e9 / 60, 85, 0.01) and points / 1e9 * 70 * 10 / 86400 > 40
assert (26 // 13) * (33 // 8) == 8 and 26 * 33 == 858
assert near(0.7 ** 6, 0.118) and 0.02 < 0.7 ** 10 < 0.03
assert [round(100 * p ** 1000, 1) for p in (0.99, 0.999, 0.9999)] == [0.0, 36.8, 90.5]
answer("nx-coa-17-02-q01", "A")
answer("nx-coa-17-02-q02", round(finest(13.5, 0.33, 0.33), 6))
answer("nx-coa-17-02-q03", choices(A=True, B=finest(13.5, 0.33) > finest(193, 1.35), C=True, D=True))
light = 100.0
for _ in range(3):
    light -= 0.3 * light
answer("nx-coa-17-02-q04", round(light, 6))
answer("nx-coa-17-02-q05", len([1 for x in range(0, 26, 13) for y in range(0, 33, 11)]))
all_answered("nx-coa-17-02-")

# 17-03. Yield: thrown faults against the rule.
def thrown(area, density, tries=12_000):
    """The share of chips without a fault. A chip is cut from a sheet of 700 cm², each fault falls anywhere on it."""
    dice, sheet = Random(17), 700
    n = round(density * sheet)
    return sum(all(dice.random() * sheet >= area for _ in range(n)) for _ in range(tries)) / tries


for area, density in ((1, 0.1), (4, 0.1), (8, 0.2), (2, 0.5)):
    assert abs(thrown(area, density) - exp(-area * density)) < 0.015, (area, density)
assert near(0.5 ** (1 / 3), 0.79, 0.01)
cost = lambda area, n, d: n * area / exp(-area * d)
assert 0.36 < 1 - cost(2.13, 4, 0.1) / cost(7.77, 1, 0.1) < 0.41 and 4 * 213 == 852 and round(100 * (852 / 777 - 1)) == 10
assert 36 * round((1000 / 12.5) ** 2) == 230_400
answer("nx-coa-17-03-q01", "D")
answer("nx-coa-17-03-q02", round(sqrt(sqrt(0.4096)), 6))
good = {(a, b, c, d): 1 for a in range(10) for b in range(10) for c in range(10) for d in range(10) if min(a, b, c, d) > 0}
answer("nx-coa-17-03-q03", len(good) / 100)
answer("nx-coa-17-03-q04", len(range(0, 1000, 20)) ** 2)
answer("nx-coa-17-03-q05", choices(A=True, B=True, C=False, D=False))
all_answered("nx-coa-17-03-")
print("chapter 17: all numbers hold")
