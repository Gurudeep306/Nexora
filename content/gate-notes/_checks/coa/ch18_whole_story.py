"""Chapter 18-06, the whole story: every time and factor of the film, the figures and the examples."""
from math import ceil, isclose

from _practice import all_answered, answer, choices

near = lambda a, b, rel=0.02: isclose(a, b, rel_tol=rel)
DAY, N = 86400, 10 ** 6

# The times of the film for a million sums.
assert near(10 * N / DAY, 115.7, 0.001) and near(0.8 * N / DAY, 9.26, 0.001)  # by hand, relays
assert 200 * N / 10 ** 6 == 200  # ENIAC: 3 min 20 s
# The Baby has only "load minus" and "subtract": a + b = -(-a - b), so four instructions of 1.2 ms.
store, acc, count = {"a": 25, "b": 17}, 0, 0
for op, s in (("LDN", "a"), ("SUB", "b"), ("STO", "t"), ("LDN", "t")):
    count += 1
    if op == "LDN": acc = -store[s]
    elif op == "SUB": acc -= store[s]
    else: store[s] = acc
assert acc == 42 and count == 4 and near(count * 1.2e-3 * N / 60, 80, 0.001)
assert near(850e-6 * N, 14 * 60 + 10, 0.001) and 9e-6 * N == 9
assert near(N / 3.8e9, 263e-6) and near(N / (3.2e9 * 16), 19.5e-6) and near(N / (3.2e9 * 64), 4.88e-6)
lanes, clock = 170 * 128, 2.407e9
assert lanes == 21760 and ceil(N / lanes) == 46 and near(46 / clock, 19.1e-9) and near(N / lanes / clock, 19.1e-9)
bring = 8 * N / 1.792e12
assert near(bring, 4.46e-6) and bring / (46 / clock) > 200
hall = N / 2.198e18
assert near(hall, 0.45e-12) and 0.1e-3 < 299_792_458 * hall < 0.15e-3
assert near(clock * lanes / 5000, 1.05e10) and near(clock / 5000, 481_000)
assert [round(299_792_458 / f, 3) for f in (740_000, 3.2e9)] == [405.125, 0.094]

answer("nx-coa-18-06-q01", "C")
answer("nx-coa-18-06-q02", N // 5000)
done, beats = 0, 0
while done < N:
    done, beats = done + 20_480, beats + 1
answer("nx-coa-18-06-q03", beats)
answer("nx-coa-18-06-q04", round(2 * N * 4 / 2e12 * 1e6, 6))
answer("nx-coa-18-06-q05", choices(A=True, B=True, C=False, D=True))
all_answered("nx-coa-18-06-")
print("the whole story: all numbers hold")
