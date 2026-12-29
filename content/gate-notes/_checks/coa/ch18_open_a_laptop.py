"""Lesson 18-01: the numbers between a laptop and one transistor."""
from math import isclose, sqrt

from _practice import all_answered, answer, choices

near = lambda a, b, rel=0.02: isclose(a, b, rel_tol=rel)

T, AREA = 16e9, 120  # M1, BEYOND.md
one = AREA / T  # mm²
assert near(one, 7.5e-9) and near(one * 1e12, 7500)
side = sqrt(one) * 1e-3  # m
assert near(side, 87e-9)
assert near(1e-2 / 87e-9, 115_000) and near(0.3 * 115_000, 34_500)
assert 3e6 < 0.3 / side < 4e6
answer("nx-coa-18-01-q01", "B")
answer("nx-coa-18-01-q02", choices(A=True, B=False, C=True, D=False))
answer("nx-coa-18-01-q03", bin(25 + 17).count("1"))
answer("nx-coa-18-01-q04", 64 * 9 * 4)
answer("nx-coa-18-01-q05", round(T / 1e6 / AREA * 3))
all_answered("nx-coa-18-01-")
