#!/usr/bin/env python3
"""Chapter 4, Relations: the 34 past questions, each key worked out from the question's own words."""
import itertools
import math
import re
from fractions import Fraction

from _bank import BANK, key, options, pick
from _lib04 import *
from rellib import (all_relations, antisymmetric, classes, count_formulas, equivalence, equivalence_closure, from_partition,
                    irreflexive, reflexive, reflexive_closure, symmetric, transitive, transitive_closure, compose)


def three(R, A):
    return tuple(p(R, A) for p in (reflexive, symmetric, transitive))


def several(qid, sep, **holds):
    """A key with several letters, written as the bank writes this one."""
    key(qid, sep.join(l for l, ok in holds.items() if ok))


# ── Properties ───────────────────────────────────────────────────────────────────────────────────
R, A = rel("xy xz zx zy")
s, a = symmetric(R), antisymmetric(R)
pick("cse-2009-cs-4", dict(A=s and not a, B=a and not s, C=s and a, D=not s and not a))

r, s, t = three(frozenset(), [1, 2, 3])
pick("cse-2002-a-42", dict(A=not r and not s, B=s and r, C=t and r, D=t and s))

R, A = rel("11 21 22 23 24 31 32 33 34")
r, s, t = three(R, A)
i = irreflexive(R, A)
pick("cse-1998-a-38", dict(A=r and s and t, B=not r and not i and t, C=r and s and t, D=i and antisymmetric(R)))
assert options("cse-1998-a-38")["A"] == options("cse-1998-a-38")["C"]  # the note in the lesson

P = list(itertools.product(range(5), repeat=2))
r, _, t = three(by(P, lambda x, y: x[0] <= y[0] or x[1] <= y[1]), P)
pick("cse-2016-2-cs-26", dict(A=r and t, B=r and not t, C=t and not r, D=not r and not t))

M = range(1, 40)
r, s, t = three(by(M, lambda x, y: x != y and math.gcd(x, y) > 1), M)
pick("cse-2015-2-cs-16", dict(A=s and r and not t, B=r and not s and not t, C=t and not r and not s, D=s and not r and not t))

P = list(itertools.product(range(1, 6), repeat=2))
r, s, _ = three(by(P, lambda x, y: x[0] - y[1] == x[1] - y[0]), P)
pick("cse-2015-3-cs-41", dict(A=r and s, B=r and not s, C=s and not r, D=not r and not s))

S = [frozenset(c) for k in range(3) for c in itertools.combinations("ab", k)]
r, s, t = three(by(S, lambda x, y: not x & y), S)
pick("cse-1996-a-27", dict(A=r and t, B=s and not t, C=r and s and t, D=not r and not s))

R = by(range(6), lambda x, y: x != y)
assert (three(R, range(6)), antisymmetric(R)) == ((False, True, False), False)
key("cse-1994-a-2-3", "symmetry only")

assert not always(lambda R, A: not (symmetric(R) and transitive(R)) or reflexive(R, A))
for text, names in (("11", "12"), ("", "12")):
    R, A = rel(text, names)
    assert three(R, A) == (False, True, True)
assert "R = {(1,1)}" in BANK["cse-1999-b-51-2"]["answer"] and "related to some y" in BANK["cse-1999-b-51-1"]["answer"]

both = [reflexive(R, A) for A in ([1], [1, 2]) for R in all_relations(A) if symmetric(R) and transitive(R)]
pick("cse-1995-a-19", dict(A=all(both), B=all(both), C=not any(both), D=any(both) and not all(both)))

# ── Composition, powers, closures ────────────────────────────────────────────────────────────────
R1 = frozenset((x, y) for x in (1, 3, 5, 7) for y in (2, 4, 6, 8) if (x + y) % 3 == 0)
R2 = frozenset((x, y) for x in (2, 4, 6, 8) for y in (1, 2, 3, 4) if (x + y) % 2 == 0 and (x + y) % 3)

read = lambda t: frozenset((int(p), int(q)) for p, q in re.findall(r"\((\d), ?(\d)\)", t))
pick("it-2004-it-4", {l: read(t) == compose(R1, R2) for l, t in options("it-2004-it-4").items()})

R, A = rel("ab bc ca de ef fg gh hd")
m, n = first_repeat(R, A)
key("cse-1998-b-62-b", f"m = {m}, n = {n}")

A = range(9)
E = transitive_closure(reflexive_closure(by(A, lambda x, y: y == x + 1), A), A)[0]
pick("cse-2004-cs-24", {l: E == by(A, f) for l, f in dict(A=lambda x, y: y > x, B=lambda x, y: y >= x, C=lambda x, y: y < x, D=lambda x, y: y <= x).items()})

R, A = rel("12 21 3")
E = equivalence_closure(R, A)
assert irreflexive(R, A) and E == rel("11 22 33 12 21")[0]
assert min(len(Q) for Q in equivalences(A) if R <= Q) == 5
key("cse-2002-b-52-a", "Yes, irreflexive; S = {<1,1>,<2,2>,<3,3>,<1,2>,<2,1>}")

# ── Equivalence relations ────────────────────────────────────────────────────────────────────────
T = range(1, 11)
R = by(T, lambda x, y: math.isqrt(x * y) ** 2 == x * y)
r, s, t = three(R, T)
several("cse-2026-2-cs-16", "; ", A=r, B=s, C=t, D=antisymmetric(R))

Z = range(-9, 10)
Q = sorted({Fraction(p, q) for p in range(-3, 4) for q in (1, 2, 3) if p})
E = [equivalence(by(A, f), A) for A, f in ((Z, lambda a, b: (a + b) % 2 == 0), (Z, lambda a, b: (a + b) % 2 == 1), (Q, lambda a, b: a * b > 0), (range(9), lambda a, b: abs(a - b) <= 2))]
pick("cse-2001-a-2", dict(A=E == [True, True, False, False], B=E == [True, False, True, False], C=E == [True, False, False, True], D=all(E)))

R = by(Z, lambda a, b: (a + b) % 2 == 0)
k = len(classes(R, Z))
pick("cse-2000-a-2-5", dict(A=not equivalence(R, Z), B=k == 1, C=equivalence(R, Z) and k == 2, D=k == 3))

for n in range(2, 7):
    R = by(Z, lambda a, b: (a - b) % n == 0)
    assert equivalence(R, Z) and len(classes(R, Z)) == n
assert BANK["cse-1992-b-15-b"]["answer"].startswith("Five classes")

well, onto, one = [], [], []
for f in functions(range(4), range(3)):
    if set(f.values()) != {0, 1, 2}:
        continue
    boxes = classes(by(f, lambda a, b: f[a] == f[b]), f)
    out = [{f[x] for x in box} for box in boxes]
    well.append(all(len(o) == 1 for o in out))
    flat = [min(o) for o in out]
    onto.append(set(flat) == {0, 1, 2})
    one.append(len(set(flat)) == len(flat))
several("cse-2023-cs-39", ", ", A=not all(well), B=all(onto), C=all(one), D=all(onto) and all(one))

assert always(lambda R, A: not (reflexive(R, A) and transitive(R)) or equivalence(frozenset(p for p in R if p[::-1] in R), A))
key("cse-1997-b-58-a", "Proof")

F = list(itertools.product((1, 2, 3), repeat=3))
c = classes(by(F, lambda f, g: f[2] == g[2]), F)
key("cse-1996-b-56", f"(a) {len(c)}; (b) {len(c[0])} each")
assert len({len(x) for x in c}) == 1

ns = {n: [len(E) for E in equivalences(range(n))] for n in (2, 3, 4)}
fits = lambda f: all(f(n) == (max(v), min(v)) for n, v in ns.items())
pick("cse-2007-cs-2", dict(A=fits(lambda n: (n, n)), B=fits(lambda n: (n * n, n)), C=fits(lambda n: (n * n, 0)), D=fits(lambda n: (n, 1))))
largest = lambda f: all(f(n) == max(v) for n, v in ns.items())
pick("cse-1998-a-6", dict(A=largest(lambda n: n), B=largest(lambda n: n * n), C=largest(lambda n: 1), D=largest(lambda n: n + 1)))

E = from_partition(["abc", "d"])
key("cse-1998-b-63-a", "{" + ",".join(f"({x},{y})" for x, y in sorted(E)) + "}")
assert len(E) == 10 and "10 arcs" in BANK["cse-1998-b-63-b"]["answer"]

E = equivalences(range(3))
union = all(equivalence(R | S, range(3)) for R in E for S in E)
cut = all(equivalence(R & S, range(3)) for R in E for S in E)
pick("cse-2005-cs-42", dict(A=union and cut, B=union, C=cut, D=not union and not cut))
pick("cse-1998-a-7", dict(A=union and cut, B=union and not cut, C=cut and not union, D=not union and not cut))

gives = lambda *given: always(lambda R, A: not all(g(R, A) for g in given) or equivalence(R, A))
pick("cse-2021-1-cs-43", dict(A=gives(reflexive, symmetric), B=gives(circular, symmetric), C=gives(reflexive, circular), D=gives(transitive, circular)))

# ── Counting ─────────────────────────────────────────────────────────────────────────────────────
all3 = list(all_relations(range(3)))
key("cse-2020-cs-17", sum(reflexive(R, range(3)) for R in all3) / len(all3))
power_of_two = lambda qid, n: pick(qid, {l: t.strip("$") == f"2^{{{n}}}" for l, t in options(qid).items()})
assert count_formulas(5)["reflexive"] == 2 ** 20
power_of_two("cse-2010-cs-3", 20)
assert [sum(1 for _ in all_relations(range(n))) for n in (1, 2, 3)] == [2 ** (n * n) for n in (1, 2, 3)]
key("cse-2002-b-51-a", "$2^{n^2}$")
power_of_two("cse-1999-a-2", "n^2")
pick("cse-1997-a-43", {l: int(t) == len(equivalences(range(4))) for l, t in options("cse-1997-a-43").items()})
print("34 past questions worked out")
