"""Chapter 14, 14-07: near and far memory, one way or two, and the examples."""
from _practice import all_answered, answer, choices


def finish(homes, needs, near, far):
    """When the last piece has come, if each memory hands out one after the other."""
    return max(sum(near if needs[i] == m else far for i, h in enumerate(homes) if h == m) for m in (0, 1))


LAB = [0, 0, 1, 1]
assert finish([0, 0, 0, 0], LAB, 80, 140) == 440 and finish(LAB, LAB, 80, 140) == 160
every = [finish([k >> i & 1 for i in range(4)], LAB, 80, 140) for k in range(16)]
assert min(every) == 160 and max(every) == 440
assert 6_400 / 8 / 8 == 100
assert abs(0.5 * 80 + 0.5 * 140 - 110) < 1e-9 and abs(0.9 * 80 + 0.1 * 140 - 86) < 1e-9


def cycles(data, split):
    """Counted as uses of the ways: with one way all uses stand in a row, with two only the last read stands out."""
    return len(data) + (int(data[-1]) if split else sum(data))


figure = [True, False, True, True, False]
assert cycles(figure, False) == 8 and cycles(figure, True) == 5

answer("nx-coa-14-07-q01", "B")
answer("nx-coa-14-07-q02", cycles([True, True, False, False], False))
six = [0, 0, 0, 1, 1, 1]
answer("nx-coa-14-07-q03", finish([0] * 6, six, 90, 150) - finish(six, six, 90, 150))
answer("nx-coa-14-07-q04", "B")
answer("nx-coa-14-07-q05", choices(A=True, B=cycles(figure, True) < cycles(figure, False), C=False, D=False))
all_answered("nx-coa-14-07-")
print("ch14 parallel OK")
