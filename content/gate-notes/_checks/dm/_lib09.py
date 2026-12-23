"""Chapter 9: groups, multiples, words, boxes and sums, each by listing. Asked by tests/discrete-inclusion.test.js too.

    python3 content/gate-notes/_checks/dm/_lib09.py < jobs.json
"""
import json
import sys
from fractions import Fraction as F
from itertools import permutations, product
from math import comb, factorial, gcd, lcm


def signed(n, ds):
    """How many of 1 to n are divisible by one of ds, by inclusion–exclusion."""
    total = 0
    for k in range(1, 2 ** len(ds)):
        on = [d for i, d in enumerate(ds) if k >> i & 1]
        total += (-1) ** (len(on) + 1) * (n // lcm(*on))
    return total


def struck(n, ds):
    """The same, by looking at every number."""
    return sum(any(x % d == 0 for d in ds) for x in range(1, n + 1))


def phi(n):
    return sum(gcd(m, n) == 1 for m in range(1, n + 1))


def primes(n):
    return [p for p in range(2, n + 1) if n % p == 0 and all(p % q for q in range(2, p))]


def share(n):
    x = F(n)
    for p in primes(n):
        x *= 1 - F(1, p)
    return x


def onto(n, k):
    return sum(set(f) == set(range(k)) for f in product(range(k), repeat=n))


def onto_sum(n, k):
    return sum((-1) ** i * comb(k, i) * (k - i) ** n for i in range(k + 1))


def nobody(n):
    return sum(all(p[i] != i for i in range(n)) for p in permutations(range(n)))


def word(w):
    """Different arrangements of the letters in which no place holds its old letter."""
    return sum(all(a != b for a, b in zip(p, w)) for p in set(permutations(w)))


def harmonic(n):
    return sum((F(1, k) for k in range(1, n + 1)), F(0))


def regions(sizes, pairs, middle):
    """Exactly one, exactly two, at least two and at least one, from three groups A B C with pairs AB, AC, BC."""
    ab, ac, bc = (p - middle for p in pairs)
    only = [sizes[0] - ab - ac - middle, sizes[1] - ab - bc - middle, sizes[2] - ac - bc - middle]
    assert min(only + [ab, ac, bc, middle]) >= 0
    return {"only": only, "one": sum(only), "two": ab + ac + bc, "two_up": ab + ac + bc + middle, "any": sum(only) + ab + ac + bc + middle}


def least(boxes_of, goal):
    """The most items that can still fail, plus one: boxes_of gives the stock of each kind, goal(counts) says success."""
    worst = max(sum(c) for c in product(*(range(s + 1) for s in boxes_of)) if not goal(c))
    return worst + 1


ASK = {"signed": struck, "phi": phi, "onto": onto, "nobody": nobody, "word": word, "harmonic": lambda n: [harmonic(n).numerator, harmonic(n).denominator]}
if __name__ == "__main__":
    print(json.dumps([ASK[j["ask"]](*j["with"]) for j in json.load(sys.stdin)]))
