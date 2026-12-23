#!/usr/bin/env python3
"""Chapter 4, Relations: every practice question worked out by listing."""
import itertools
import math

from _bank import Practice
from _lib04 import *
from rellib import (all_relations, antisymmetric, bell, classes, compose, equivalence, irreflexive, reflexive, reflexive_closure,
                    symmetric, symmetric_closure, transitive, transitive_closure)

Q = Practice("04-relations")
Z = range(-12, 13)
closed = lambda R, A: transitive_closure(R, A)[0]

# Lesson 1
has = having(*rel("12 23 13 33"))
Q.is_("01-q01", {l: p in has for l, p in zip("ABCD", ("irreflexive", "antisymmetric", "transitive", "asymmetric"))})
loops = lambda n: [R for R in all_relations(range(n)) if symmetric(R) and antisymmetric(R)]
assert [max(map(len, loops(n))) for n in (1, 2, 3)] == [1, 2, 3]
Q.is_("01-q02", max(len(c) for k in range(5) for c in itertools.combinations([(a, a) for a in range(4)], k)))
R = by(range(1, 9), lambda a, b: a * b % 2 == 0)
r, s, t = reflexive(R, range(1, 9)), symmetric(R), transitive(R)
Q.is_("01-q03", dict(A=r and s and not t, B=r and s and t, C=s and not r and not t, D=s and t and not r))
W = ["".join(w) for n in range(4) for w in itertools.product("ab", repeat=n)]
has = having(by(W, lambda x, y: y.startswith(x)), W)
Q.is_("01-q04", {l: p in has for l, p in zip("ABCD", ("reflexive", "symmetric", "antisymmetric", "transitive"))})


def blocks_with_holes(A):
    """Every symmetric and transitive relation: an equivalence relation on some of the elements."""
    return [E for k in range(len(A) + 1) for sub in itertools.combinations(A, k) for E in equivalences(sub)]


assert set(blocks_with_holes(range(3))) == {R for R in all_relations(range(3)) if symmetric(R) and transitive(R)}
fits = [R for R in blocks_with_holes([1, 2, 3, 4]) if {(1, 2), (2, 3)} <= R]
Q.is_("01-q05", {l: all(p in R for R in fits) for l, p in zip("ABCD", ((1, 3), (3, 1), (3, 3), (4, 4)))})
Q.is_("01-q06", dict(
    A=always(lambda R, A: not (symmetric(R) and antisymmetric(R)) or transitive(R)),
    B=always(lambda R, A: not (irreflexive(R, A) and transitive(R)) or antisymmetric(R)),
    C=always(lambda R, A: not (reflexive(R, A) and antisymmetric(R)) or transitive(R)),
    D=always(lambda R, A: symmetric(R) or antisymmetric(R))))
R, A = rel("12 21 13")
assert not symmetric(R) and not antisymmetric(R)

# Lesson 2
T = range(1, 5)
R, S = by(T, lambda a, b: b == a + 1), by(T, lambda a, b: b == 2 * a)
Q.is_("02-q01", {l: compose(R, S) == want for l, want in zip("ABCD", ({(1, 4)}, {(1, 3)}, {(1, 3), (1, 4)}, set()))})
assert compose(S, R) == {(1, 3)}
R = by(range(1, 6), lambda a, b: a < b)
Q.is_("02-q02", len(compose(R, R)))
assert sum(1 for a, b in R for c, d in R if b == c) == 10 == len(R)
nxt = {0: 1, 1: 0, 2: 3, 3: 4, 4: 2, 5: 6, 6: 7, 7: 8, 8: 5}
P = powers(frozenset(nxt.items()), range(9), 24)
Q.is_("02-q03", next(k for k in range(1, 25) if P[k] == P[0]))
m, n = first_repeat(*rel("12 23 34 45 53 67 76"))
assert (m, n) == (2, 8)
Q.is_("02-q04", m + n)
R, A = rel("12 23 34 42")
Q.is_("02-q05", len(closed(R, A)))
Q.is_("02-q06", dict(
    A=always(lambda R, A: not transitive(R) or transitive(symmetric_closure(R))),
    B=always(lambda R, A: not symmetric(R) or symmetric(closed(R, A))),
    C=always(lambda R, A: not transitive(R) or transitive(reflexive_closure(R, A))),
    D=always(lambda R, A: not irreflexive(R, A) or irreflexive(closed(R, A), A))))

# Lesson 3
T = range(1, 21)
c = classes(by(T, lambda x, y: math.isqrt(x * y) ** 2 == x * y), T)
Q.is_("03-q01", len(c))
assert [min(x) for x in c] == [1, 2, 3, 5, 6, 7, 10, 11, 13, 14, 15, 17, 19] and [2, 8, 18] in c and [1, 4, 9, 16] in c
M = range(1, 130)
Q.is_("03-q02", dict(
    A=equivalence(by(Z, lambda x, y: abs(x) == abs(y)), Z), B=equivalence(by(Z, lambda x, y: x - y >= 0), Z),
    C=equivalence(by(range(1, 40), lambda x, y: str(x)[0] == str(y)[0]), range(1, 40)),
    D=equivalence(by(range(2, 20), lambda x, y: math.gcd(x, y) > 1), range(2, 20))))
assert len({str(x)[0] for x in M}) == 9
F = list(itertools.product(range(3), repeat=4))
c = classes(by(F, lambda f, g: f[:2] == g[:2]), F)
Q.is_("03-q03", len(c))
assert len(F) == 81 and {len(x) for x in c} == {9}
Q.is_("03-q04", {l: all(g(x) == g(x + 6 * k) for x in Z for k in range(-3, 4)) for l, g in zip("ABCD", (lambda x: x % 3, lambda x: x % 4, lambda x: x * x % 12, lambda x: x // 6))})
three = [len(E) for E in equivalences(range(7)) if len(classes(E, range(7))) == 3]
Q.is_("03-q05", min(three))
assert max(three) == 27
T = range(1, 25)
R, S = by(T, lambda x, y: x % 4 == y % 4), by(T, lambda x, y: x % 6 == y % 6)
Q.is_("03-q06", len(R & S))
assert len(R) == 144 and len(classes(R & S, T)) == 12
Q.is_("03-q07", dict(
    A=always(lambda R, A: not (symmetric(R) and euclidean(R)) or transitive(R)),
    B=always(lambda R, A: not (reflexive(R, A) and euclidean(R)) or equivalence(R, A)),
    C=always(lambda R, A: not euclidean(R) or reflexive(R, A)),
    D=always(lambda R, A: not (symmetric(R) and transitive(R)) or euclidean(R))))
atransitive = lambda R: all((a, d) not in R for a, b in R for c, d in R if b == c)
Q.is_("03-q08", dict(
    A=always(lambda R, A: not atransitive(R) or not compose(R, R)), B=always(lambda R, A: not atransitive(R) or irreflexive(R, A)),
    C=always(lambda R, A: not atransitive(R) or antisymmetric(R)), D=always(lambda R, A: not atransitive(R) or not symmetric(R))))

# Lesson 4
cells = [{(a, b), (b, a)} for a in range(5) for b in range(a, 5)]
Q.is_("04-q01", sum(1 for _ in itertools.product((0, 1), repeat=len(cells))))
assert [sum(map(symmetric, all_relations(range(n)))) for n in (1, 2, 3)] == [2 ** (n * (n + 1) // 2) for n in (1, 2, 3)]
two = list(all_relations(range(2)))
Q.is_("04-q02", sum(map(antisymmetric, two)) / len(two))
Q.is_("04-q03", sum(symmetric(R) or antisymmetric(R) for R in all_relations(range(3))))
five = equivalences(range(1, 6))
Q.is_("04-q04", sum(len(classes(E, range(1, 6))) == 3 for E in five))
Q.is_("04-q05", sum((1, 2) in E and (1, 3) not in E for E in five))
assert len(five) == bell(5) == 52
at_most = [sum(len(classes(E, range(n))) <= 2 for E in equivalences(range(n))) for n in range(1, 7)]
Q.is_("04-q06", {l: at_most == [f(n) for n in range(1, 7)] for l, f in zip("ABCD", (lambda n: 2 ** (n - 1) - 1, lambda n: 2 ** (n - 1), lambda n: 2 ** n, lambda n: 2 ** n - 2))})
Q.done()
