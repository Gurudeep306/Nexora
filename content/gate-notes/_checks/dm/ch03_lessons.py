"""Chapter 3: the rules, the worked examples and the numbers in the figures of the four lessons."""
from itertools import product
from math import comb, gcd, lcm, log2

import _figs03
from _lib03 import E, fs, law, pairs_with, powerset

_figs03.FIGS.check("03-sets-and-proofs")

# 1. Element or subset
A = fs("a", fs("a"))
assert fs("a") in A and fs("a") <= A                                            # both
assert len(fs(E)) == 1 and all(E <= s for s in powerset(range(4)))
assert powerset(fs(E, fs(E))) == fs(E, fs(E), fs(fs(E)), fs(E, fs(E)))
assert all(len(powerset(range(n))) == 2**n for n in range(12))
T = fs(1, fs(2))                                                                # the tray
assert powerset(T) == fs(E, fs(1), fs(fs(2)), T)
assert all(pairs_with(n, lambda X, Y: X <= Y) == 3**n and pairs_with(n, lambda X, Y: True) == 4**n for n in range(6))
assert all(pairs_with(n, lambda X, Y: not X & Y) == 3**n == pairs_with(n, lambda X, Y: len(X | Y) == n) for n in range(6))
assert pairs_with(4, lambda X, Y: not X & Y) == 81

# 2. Identities: every law on all 256 fillings of the eight regions
assert law(lambda U, A, B, C: A - B == A & (U - B) and U - (A | B) == (U - A) & (U - B) and U - (A & B) == (U - A) | (U - B))
assert law(lambda U, A, B, C: A - (B - C) == (A - B) | (A & C))
assert law(lambda U, A, B, C: (A | B) - C <= A | (B - C) and (((A | B) - C == A | (B - C)) == (not A & C)))
assert not law(lambda U, A, B, C: (A | B) - C == A | (B - C))
assert not law(lambda U, A, B, C: (A - B) - C == A - (B - C)) and not law(lambda U, A, B, C: A - B == B - A)
assert law(lambda U, A, B, C: A ^ B == B ^ A and (A ^ B) ^ C == A ^ (B ^ C) and A ^ B == (A | B) - (A & B))
assert law(lambda U, A, B, C: A ^ B != A ^ C or B == C)
assert not law(lambda U, A, B, C: A | B != A | C or B == C) and not law(lambda U, A, B, C: A & B != A & C or B == C)
assert law(lambda U, A, B, C: A & (B ^ C) == (A & B) ^ (A & C))
assert min(len(X & Y) for X in powerset(range(5)) for Y in powerset(range(5)) if len(X) == len(Y) == 3) == 1 == 3 + 3 - 5

# 3. Proofs
assert all(2**n >= n + 1 and 2 * (n + 1) >= n + 2 for n in range(200))
assert all(sum(range(n + 1)) == n * (n + 1) // 2 and (n**3 - n) % 3 == 0 for n in range(200))
assert all(sum(2**k for k in range(n + 1)) == 2**(n + 1) - 1 for n in range(60))     # the task
assert all((n * n) % 2 == n % 2 for n in range(2))
assert not any(2**p == 5**q for p in range(1, 60) for q in range(1, 30)) and all(5**q % 2 for q in range(1, 30))   # log2 5
assert log2(5) > 2
assert all(gcd(a, b) * lcm(a, b) == a * b for a in range(1, 80) for b in range(1, 80))
assert [b for b in range(1, 2000) if gcd(12, b) == 6 and lcm(12, b) == 60] == [30]

# 4. Countable sets: the numbering of pairs and of finite sets, both ways
walk = [(s - j, j) for s in range(40) for j in range(s + 1)]
assert [walk.index(p) for p in ((1, 2), (0, 3), (4, 0), (2, 1), (3, 0))] == [8, 9, 10, 7, 6]
assert all(walk[comb(i + j + 1, 2) + j] == (i, j) for i, j in product(range(15), repeat=2))
number = {s: sum(2**x for x in s) for s in powerset(range(10))}
assert sorted(number.values()) == list(range(1024)) and number[fs(0, 2, 3)] == 13 and number[fs(1, 4)] == 18
for rows in product(product("01", repeat=3), repeat=3):                         # the diagonal, against every list of 3 rows
    new = ["10"[int(rows[i][i])] for i in range(3)]
    assert tuple(new) not in rows
assert set(range(0, 30, 3)) | set(range(1, 30, 3)) | set(range(2, 30, 3)) == set(range(30))
print("chapter 3: rules and worked examples hold")
