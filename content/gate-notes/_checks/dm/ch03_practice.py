"""Chapter 3: every practice question, worked out by trying everything."""
from itertools import product
from math import comb, gcd, lcm

from _bank import Practice
from _examples03 import prime
from _lib03 import E, fs, law, pairs_with, powerset

P = Practice("03-sets-and-proofs")

A = fs(2, fs(2), fs(3))
P.is_("01-q01", {"A": fs(2) in A, "B": fs(2) <= A, "C": fs(3) <= A, "D": fs(fs(3)) <= A})
S = fs(E, fs(E), fs(fs(E)), fs(1))
P.is_("01-q02", sum(x <= S for x in S))
P.is_("01-q03", sum(1 in s and 2 in s and 8 not in s for s in powerset(range(1, 9))))
P.is_("01-q04", len(powerset(range(5)) | powerset(range(3, 7))))
P.is_("01-q05", pairs_with(5, lambda X, Y: len(X | Y) == 5))
P.is_("01-q06", pairs_with(4, lambda X, Y: X and Y and not X & Y))

P.is_("02-q01", {l: law(lambda U, A, B, C, f=f: (U - ((U - A) | B)) | (A & B) == f(A, B)) for l, f in
                 {"A": lambda A, B: A, "B": lambda A, B: B, "C": lambda A, B: A | B, "D": lambda A, B: A - B}.items()})
P.is_("02-q02", {l: not law(lambda U, A, B, C, f=f: f(U, A, B) == A - B) for l, f in
                 {"A": lambda U, A, B: A & (U - B), "B": lambda U, A, B: A ^ (A | B), "C": lambda U, A, B: A - (A & B), "D": lambda U, A, B: (A | B) - B}.items()})
sub, sup = (law(lambda U, A, B, C, f=f: f((A - B) | C, A - (B - C))) for f in (lambda X, Y: X <= Y, lambda X, Y: Y <= X))
P.is_("02-q03", {"A": sub and sup, "B": sub and not sup, "C": sup and not sub, "D": not sub and not sup})
A, B, C = fs(*range(10)), fs(*range(7, 14)), fs(*range(5, 11))
assert (len(A), len(B), len(C), len(A & B)) == (10, 7, 6, 3)
P.is_("02-q04", len(A ^ C ^ B ^ C))
P5 = powerset(range(1, 6))
P.is_("02-q05", {"A": all(X - Y <= X for X in P5 for Y in P5), "B": all(len(X | Y) == len(X) + len(Y) for X in P5 for Y in P5),
                 "C": all(X ^ Y == Y ^ X for X in P5 for Y in P5), "D": all(Y <= X for X in P5 for Y in P5 if X | Y == X)})
P.is_("02-q06", min(14 + 11 - union for union in range(14, 21) if union >= 14 and 14 + 11 - union <= 11))

ok = {3 * a + 5 * b for a in range(40) for b in range(40)}
assert 7 not in ok and all(n in ok for n in range(8, 100))
P.is_("03-q01", next(k for k in range(1, 9) if set(range(8, 90)) <= {n + 3 * j for n in range(8, 8 + k) for j in range(40)}))
assert all((n * n + n) % 2 == 0 and ((n + 1)**2 + n + 1) - (n * n + n) == 2 * (n + 1) for n in range(1, 100))
P.is_("03-q02", "C")                                                            # the step is right, every case is false
P.is_("03-q03", {"A": 2 * 2 == 4, "B": any(prime(p) and prime(p + 2) and prime(p + 4) for p in range(50)),   # √2 · √2 = 2
                 "C": all(prime(n * n + 1) for n in range(1, 50)), "D": all(x * x >= x for x in (0, .5, 1, 2))})
nots = {"A": lambda x, y: None, "B": lambda x, y: x or y, "C": lambda x, y: not x and not y, "D": lambda x, y: x and y}   # x, y: “is rational”
P.is_("03-q04", {l: all(f(x, y) == (not (not x or not y)) for x, y in product((True, False), repeat=2)) for l, f in nots.items()})
[b] = [b for b in range(1, 3000) if gcd(18, b) == 6 and lcm(18, b) == 126]
P.is_("03-q05", b)

# Countable or not is a matter of proof: the reasons are in the solutions. What can be computed is computed.
P.is_("04-q01", ["A", "C", "D"])
walk = [(s - j, j) for s in range(20) for j in range(s + 1)]
assert walk[:7] == [(0, 0), (1, 0), (0, 1), (2, 0), (1, 1), (0, 2), (3, 0)]
assert walk.index((4, 2)) == comb(7, 2) + 2
P.is_("04-q02", walk.index((4, 2)))
P.is_("04-q03", "C")
P.is_("04-q04", ["A", "B"])
P.is_("04-q05", "D")
P.done()
