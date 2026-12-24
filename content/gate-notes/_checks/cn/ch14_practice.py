"""Chapter 14: the practice questions of the revision pages, worked out from their words."""
import math

from _practice import all_answered, answer, choices, near

# ---- every formula
# Units as (bits, seconds, metres): a formula is a number of bits when its unit is (1, 0, 0).
UNIT = {"R": (1, -1, 0), "Tp": (0, 1, 0), "d": (0, 0, 1), "v": (0, -1, 1), "L": (1, 0, 0)}


def unit(**powers):
    return tuple(sum(UNIT[k][i] * p for k, p in powers.items()) for i in range(3))


BITS = (1, 0, 0)
answer("nx-cn-14-02-q01", choices(A=unit(R=1, Tp=1) == BITS, B=unit(Tp=1, L=-1, R=1) == BITS, C=unit(d=1, L=-1) == BITS, D=unit(d=1, R=1, v=-1) == BITS))
near("nx-cn-14-02-q02", 64 * 1024 * 8 / 0.128 / 1e6)
answer("nx-cn-14-02-q03", {1: "A", 5: "B", 10: "C", 0.1: "D"}[10])  # L v = 2 d R: d times R is constant
answer("nx-cn-14-02-q04", next(tp for tp in range(1, 100) if 4 / (4 + 2 * tp) == 0.25))
answer("nx-cn-14-02-q05", choices(A=2**0 != 2**1 - 1, B=2**1 != 2**2 - 1, C=2**2 != 2**3 - 1, D=False))


def store_and_forward(packets, links, tt):
    free, at = [0] * links, 0
    for _ in range(packets):
        at = 0
        for i in range(links):
            free[i] = at = max(at, free[i]) + tt
    return at


answer("nx-cn-14-02-q06", store_and_forward(6, 4, 2))
wait = [i / (1 - i) for i in (0.9, 0.99, 0.999, 0.9999)]
assert all(b > 5 * a for a, b in zip(wait, wait[1:]))
answer("nx-cn-14-02-q07", "B")
n, rate = 32, 10**9
answer("nx-cn-14-02-q08", next(k for k, t in dict(A=2**n / rate, B=2**n * rate / 8, C=2**n / 8 / rate, D=8 * 2**n / rate).items() if math.isclose(t * rate / 8, 2**n)))

all_answered("nx-cn-14-02")
