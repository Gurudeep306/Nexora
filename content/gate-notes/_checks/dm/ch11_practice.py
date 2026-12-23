"""Chapter 11: every practice question worked out."""
import itertools
import os
import sys
from fractions import Fraction

sys.path.insert(0, os.path.dirname(__file__))
from _bank import Practice
from _lib11 import *
from graphlib import C, K, Kmn, P, Q, W

p = Practice("11-graphs")
sums = lambda n, total, low=0: (d for d in degree_lists(n) if sum(d) == total and d[-1] >= low and graphic(list(d)))

# ── Lesson 1 ────────────────────────────────────────────────────────────────
nearly = lambda n, m, d: [d + 1] * (2 * m - n * d) + [d] * (n - 2 * m + n * d)
p.is_("01-q01", max(n for n in range(6, 14) if 0 <= 68 - 5 * n and (68 - 5 * n > n or graphic(nearly(n, 34, 5)))))
assert graphic([6] * 3 + [5] * 10) and 14 * 5 > 68
nine = list(sums(9, 32))
p.is_("01-q02", {"A": all(d[0] >= 4 for d in nine), "B": all(d[-1] <= 3 for d in nine), "C": all(3 in d for d in nine), "D": all(d[-1] >= 1 for d in nine)})
assert (4,) * 7 + (2, 2) in nine
odd = lambda g: [v for v in g.vertices if g.degree(v) % 2]
two = [g for g in small(6, 2) if len(odd(g)) == 2]
p.is_("01-q03", {"A": all(len(odd(g)) % 2 == 0 for g in small()), "B": graphic([3] * 15), "C": all(len(odd(g)) != 7 for g in small(7)), "D": all(g.has_edge(*odd(g)) for g in two)})


def leaving(k):
    """Can k edges leave? i edges inside five vertices of degree 4, the rest to vertices of their own."""
    return any(g.m() * 2 + k == 20 and max(g.degree_sequence()) <= 4 for g in ATLAS[5])


p.is_("01-q04", {l: leaving(int(t)) for l, t in p.options("01-q04").items()})
answers = lambda n: max(len(set(g.degree_sequence())) for g in ATLAS[n])
assert all(answers(n) == n - 1 for n in range(2, 8))
reached = Graph(range(1, 10), [(i, j) for i, j in itertools.combinations(range(1, 10), 2) if i + j >= 10])
p.is_("01-q05", len(set(reached.degree_sequence())))
assert not any(graphic([8] + list(d) + [0]) for d in degree_lists(7, 8))
p.is_("01-q06", {l: graphic(t) for l, t in p.options("01-q06").items()})
assert all(sum(seq(t)) % 2 == 0 and max(seq(t)) <= 5 for t in p.options("01-q06").values())
p.is_("01-q07", sum(graphic([5, 5, 3, 3, 2, x]) for x in range(6)))
assert [x for x in range(6) if graphic([5, 5, 3, 3, 2, x])] == [2, 4]

# ── Lesson 2 ────────────────────────────────────────────────────────────────
p.is_("02-q01", {"A": W(10).m() == 18, "B": Q(4).m() == 64, "C": Kmn(4, 6).m() == 24, "D": K(9).m() == 36})
free = lambda n: max(g.m() for g in ATLAS[n] if not triangles(g))
assert all(free(n) == n * n // 4 for n in range(2, 8)) and not triangles(Kmn(5, 6)) and Kmn(5, 6).m() == 30
p.is_("02-q02", 11 * 11 // 4 + 1)
p.is_("02-q03", sum(g.degree(0) >= 1 for g in every(4)))
p.is_("02-q04", {l: Fraction(*map(int, __import__("re").findall(r"\d+", t))) == cycles(K(6), 4) * Fraction(1, 16) for l, t in p.options("02-q04").items()})
pairs = [frozenset(c) for c in itertools.combinations(range(1, 7), 2)]
p.is_("02-q05", sum(not x & y for x, y in itertools.combinations(pairs, 2)))
p.is_("02-q06", partners(7, {1, 2, 3}, lambda x, y: x < y or y < x))

# ── Lesson 3 ────────────────────────────────────────────────────────────────
matrices = lambda g: {str(Graph(o, [e[1:] for e in g.edges]).adjacency_matrix()) for o in itertools.permutations(g.vertices)}
five = [(g, g.adjacency_matrix()) for g in small(5)]
p.is_("03-q01", {"A": all(total(a) % 2 == 0 for g, a in five), "B": any(sum(r) == g.n() for g, a in five for r in a),
                 "C": all([sum(r) for r in a] == [sum(c) for c in zip(*a)] for g, a in five), "D": all(len(matrices(g)) == 1 for g, a in five)})
assert len(matrices(P(3))) == 3
three = Q(3)
assert [sum(r) for r in three.incidence_matrix()] == [3] * 8
p.is_("03-q02", len(three.incidence_matrix()[0]))
fits = [g for g in ATLAS[7] if trace(power(g.adjacency_matrix(), 2)) == 20 and trace(power(g.adjacency_matrix(), 3)) == 18]
assert fits
p.is_("03-q03", {g.m() + triangles(g) for g in fits}.pop())
assert len({g.m() + triangles(g) for g in fits}) == 1
p.is_("03-q04", total(power(W(6).adjacency_matrix(), 2)))
prism = next(g for g in ATLAS[6] if set(g.degree_sequence()) == {3})


def never_joined(g, a):
    sq = power(a, 2)
    piece = {v: i for i, c in enumerate(g.components()) for v in c}
    vs = g.vertices
    return all(sq[i][j] or piece[vs[i]] != piece[vs[j]] for i in range(len(vs)) for j in range(len(vs)) if i != j)


p.is_("03-q05", {"A": all(not trace(power(a, 3)) for g, a in five if bipartite(g)), "B": all(never_joined(g, a) for g, a in five),
                 "C": all(total(power(a, 3)) == 6 * triangles(g) for g, a in five),
                 "D": all(sum(r) == 9 for g in small() if set(g.degree_sequence()) == {3} for r in power(g.adjacency_matrix(), 2))})

# ── Lesson 4 ────────────────────────────────────────────────────────────────
quiet = lambda g: sum(all(g.degree(x) == 2 for x in g.neighbours(v)) for v in g.vertices)
renamed = [(g, Graph(o, [e[1:] for e in g.edges])) for g in small(5) for o in [g.vertices[::-1], g.vertices[1:] + g.vertices[:1]]]
renamed = [(g, Graph(range(g.n()), [(h.vertices.index(u), h.vertices.index(v)) for _, u, v in h.edges])) for g, h in renamed]
p.is_("04-q01", {"A": all(triangles(g) == triangles(h) for g, h in renamed), "B": all(len(g.components()) == len(h.components()) for g, h in renamed),
                 "C": all(g.adjacency_matrix() == h.adjacency_matrix() for g, h in renamed), "D": all(quiet(g) == quiet(h) for g, h in renamed)})
parts = lambda n, top: 1 if n == 0 else sum(parts(n - k, k) for k in range(3, min(n, top) + 1))
assert all(parts(n, n) == sum(set(g.degree_sequence()) == {2} for g in ATLAS[n]) for n in range(3, 8))
p.is_("04-q02", parts(9, 9))
own = [g for g in small(7) if same(g, g.complement())]
p.is_("04-q03", {"A": 9 - 1 - 4 == 4, "B": comb(10, 2) % 2 == 0, "C": all(g.is_connected() for g in own),
                 "D": all(not g.complement().is_connected() for g in small(6, 2) if g.is_connected())})
kite = graph("ab bc ca cd")
p.is_("04-q04", sum(same(g, Graph(range(4), [("abcd".index(u), "abcd".index(v)) for _, u, v in kite.edges])) for g in every(4) if g.m() == 4))
p.is_("04-q05", W(5).line_graph().m())
p.is_("04-q06", sum(g.m() == 7 for g in ATLAS[5]))
assert sum(g.m() == 3 for g in ATLAS[5]) == 4
p.done()
