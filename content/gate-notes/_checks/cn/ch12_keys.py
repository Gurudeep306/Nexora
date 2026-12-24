"""Chapter 12, keys: every number of the lesson, its folded examples, tricks and practice, worked out by brute force."""
from itertools import combinations
from math import gcd, isqrt

from _libapp import Practice

pairs = lambda n: sum(1 for _ in combinations(range(n), 2))
primes = lambda top: [p for p in range(2, top + 1) if all(p % d for d in range(2, isqrt(p) + 1))]


def totient(n):
    return sum(gcd(k, n) == 1 for k in range(1, n + 1))


def private(e, phi):
    """The one d below phi with e·d leaving 1, or None."""
    found = [d for d in range(1, phi) if e * d % phi == 1]
    return found[0] if found else None


def slow_power(base, exp, mod):
    v = 1
    for _ in range(exp):
        v = v * base % mod
    return v


def split(n):
    return next((n // p, p) for p in range(2, n) if n % p == 0)


for n in range(2, 30):
    assert pairs(n) == n * (n - 1) // 2 and pairs(n + 1) - pairs(n) == n
for p, q in combinations(primes(13), 2):
    assert totient(p * q) == (p - 1) * (q - 1) and p + q == p * q - totient(p * q) + 1
    for e in range(2, (p - 1) * (q - 1)):
        d = private(e, (p - 1) * (q - 1))
        assert (d is None) == (gcd(e, (p - 1) * (q - 1)) > 1)
        if d and p * q < 60:
            assert all(slow_power(slow_power(m, e, p * q), d, p * q) == m for m in range(p * q))   # also for m that share a divisor

assert pairs(10) == 45 and (pairs(4), pairs(5)) == (6, 10)
assert (private(3, 20), slow_power(4, 3, 33)) == (7, 31) and (private(7, 40), private(3, 40), slow_power(7, 3, 55)) == (23, 27, 13)
assert [slow_power(7, k, 13) for k in (2, 4, 8, 11)] == [10, 9, 3, 2]
assert split(143) == (13, 11) and totient(143) == 120
exchange = lambda p, g, a, b: (slow_power(g, a, p), slow_power(g, b, p), slow_power(g, a * b, p))
assert exchange(23, 5, 6, 9) == (8, 11, 9) and exchange(11, 2, 4, 7) == (5, 7, 3)
assert [slow_power(2, k, 11) for k in range(1, 5)] == [2, 4, 8, 5]
assert (slow_power(5, 4, 23), slow_power(4, 6, 23), slow_power(4, 9, 23)) == (4, 2, 13)

if __name__ == "__main__":
    P = Practice("12-network-security", "01")
    P.is_("01-q01", pairs(25) - pairs(20))
    P.is_("01-q02", private(13, 60))
    a, b = split(221)
    assert totient(221) == 192
    P.is_("01-q03", a - b)
    P.is_("01-q04", slow_power(5, 7, 33))
    P.is_("01-q05", exchange(13, 2, 5, 8)[2])
    x, y = (next(k for k in range(1, 11) if slow_power(2, k, 11) == v) for v in (9, 6))
    P.is_("01-q06", slow_power(2, x * y, 11))
    P.done()
