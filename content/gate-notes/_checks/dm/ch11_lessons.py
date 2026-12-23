"""Chapter 11: the rules, tables and open examples of the four lessons."""
import itertools
import os
import sys
from fractions import Fraction

sys.path.insert(0, os.path.dirname(__file__))
import _figs11 as figs
from _lib11 import *
from graphlib import C, K, Kmn, P, Q, W

figs.check()

# ── Lesson 1 ────────────────────────────────────────────────────────────────
for g in small():
    d = [g.degree(v) for v in g.vertices]
    assert sum(d) == 2 * g.m() and sum(x % 2 for x in d) % 2 == 0
    assert all(sum(g.degree(v) % 2 for v in piece) % 2 == 0 for piece in g.components())
    if g.n() >= 2:
        assert len(set(d)) < g.n() and not {0, g.n() - 1} <= set(d)
    if min(d):
        assert g.n() <= 2 * g.m() // min(d)
# The rule with loops and double edges: every way to choose up to 4 edges on 3 vertices.
for k in range(5):
    for es in itertools.combinations_with_replacement("aa bb cc ab bc ca".split(), k):
        g = multi(" ".join(es)) if es else None
        assert g is None or sum(g.degree(v) for v in g.vertices) == 2 * k
# Some degrees are missing: 4 of 2, 2 of 5, the others 3.
assert [n for n in range(40) if 4 * 2 + 2 * 5 + 3 * n == 30] == [4] and graphic([5, 5] + [3] * 4 + [2] * 4)
assert not graphic([3] * 7) and graphic([3] * 6) and graphic([3] * 8)
# Havel-Hakimi against the degrees that really occur.
for n in range(1, 7):
    real = {tuple(g.degree_sequence()) for g in ATLAS[n]}
    assert {d for d in degree_lists(n) if graphic(list(d))} == real
assert graphic("3 3 2 2 1 1") and graphic(figs.FIGS["draw"]["data"]["degrees"])

# ── Lesson 2 ────────────────────────────────────────────────────────────────
for n in range(3, 8):
    wheel = W(n + 1)  # n on the rim
    assert (P(n).m(), C(n).m(), wheel.n(), wheel.m(), K(n).m()) == (n - 1, n, n + 1, 2 * n, n * (n - 1) // 2)
    assert P(n).degree_sequence() == [2] * (n - 2) + [1, 1] and wheel.degree_sequence() == sorted([n] + [3] * n, reverse=True)
    assert set(C(n).degree_sequence()) == {2} and set(K(n).degree_sequence()) == {n - 1}
    for m in range(1, n):
        assert Kmn(m, n).m() == m * n and sorted(Kmn(m, n).degree_sequence()) == sorted([n] * m + [m] * n)
for n in range(1, 6):
    assert Q(n).n() == 2 ** n and Q(n).m() == n * 2 ** (n - 1) and set(Q(n).degree_sequence()) == {n}
assert max(a * (9 - a) for a in range(10)) == 20
for n in range(2, 8):
    assert max(g.m() for g in ATLAS[n] if bipartite(g)) == n * n // 4 == max(g.m() for g in ATLAS[n] if not triangles(g))
for n in range(1, 6):
    by_edges = [0] * (comb(n, 2) + 1)
    for g in every(n):
        by_edges[g.m()] += 1
    assert by_edges == [comb(comb(n, 2), m) for m in range(comb(n, 2) + 1)] and sum(by_edges) == 2 ** comb(n, 2)
assert comb(6, 3) == 20
for n, k in itertools.product(range(3, 8), range(3, 7)):
    assert cycles(K(n), k) == comb(n, k) * [0, 0, 0, 1, 3, 12, 60][k]
for n in range(1, 7):
    for x in subsets(n):
        for r in range(4):
            assert partners(n, x, share(r)) == comb(len(x), r) * 2 ** (n - len(x)) - (len(x) == r)
        for k in range(1, n + 1):
            assert partners(n, x, differ(k)) == comb(n, k)
assert partners(5, {1, 2}, share(1)) == 16

# ── Lesson 3 ────────────────────────────────────────────────────────────────
for g in small(5):
    a = g.adjacency_matrix()
    assert a == [list(r) for r in zip(*a)] and trace(a) == 0 and total(a) == 2 * g.m()
    assert [sum(r) for r in a] == [g.degree(v) for v in g.vertices]
    for k in range(1, 5):
        p = power(a, k)
        assert all(p[i][j] == len(walks(g, k, u, v)) for i, u in enumerate(g.vertices) for j, v in enumerate(g.vertices))
    a2, a3 = power(a, 2), power(a, 3)
    for i, u in enumerate(g.vertices):
        assert a2[i][i] == g.degree(u)
        assert a3[i][i] == 2 * sum(g.has_edge(x, y) for x, y in itertools.combinations(g.neighbours(u), 2))
        for j, v in enumerate(g.vertices):
            assert i == j or a2[i][j] == len(set(g.neighbours(u)) & set(g.neighbours(v)))
    assert trace(a3) == 6 * triangles(g)
    wait = power([[x + (i == j) for j, x in enumerate(r)] for i, r in enumerate(a)], max(g.n() - 1, 0))
    assert g.is_connected() == all(x for r in wait for x in r)
rows = [[int(c) for c in r] for r in "01100 10100 11010 00101 00010".split()]
g = Graph(range(1, 6), [(i + 1, j + 1) for i in range(5) for j in range(i) if rows[i][j]])
assert g.adjacency_matrix() == rows and g.m() == 5 and triangles(g) == 1 and g.has_edge(1, 2) and g.has_edge(2, 3) and g.has_edge(1, 3)
g = graph(figs.SQUARE_DIAGONAL)
a2 = power(g.adjacency_matrix(), 2)
at = lambda x, y: a2[g.vertices.index(x)][g.vertices.index(y)]
assert set("ab bc cd da ac".split()) == set(figs.SQUARE_DIAGONAL.split()) and (at("b", "d"), at("a", "a"), at("a", "b")) == (2, 3, 1)

# ── Lesson 4 ────────────────────────────────────────────────────────────────
g, h = graph(figs.MIDDLE_BRANCH), graph(figs.END_BRANCH)
near = lambda g: sorted(g.degree(x) for v in g.vertices if g.degree(v) == 3 for x in g.neighbours(v))
assert g.degree_sequence() == h.degree_sequence() == [3, 2, 2, 1, 1, 1] and near(g) == [1, 2, 2] and near(h) == [1, 1, 2] and not same(g, h)
for g in small(6):
    c = g.complement()
    assert g.m() + c.m() == comb(g.n(), 2) and all(g.degree(v) + c.degree(v) == g.n() - 1 for v in g.vertices)
    assert g.is_connected() or c.is_connected()
self_made = {n: sum(same(g, g.complement()) for g in ATLAS[n]) for n in range(1, 8)}
assert [n for n, k in self_made.items() if k] == [1, 4, 5]
# From n vertices to n + 4: a path on four new vertices, its two inner ones joined to all the old. So every 4k and 4k + 1 occurs.
g = Graph([0], [])
for n in (5, 9):
    new = [f"{n}{x}" for x in "abcd"]
    g = Graph(g.vertices + new, [e[1:] for e in g.edges] + list(zip(new, new[1:])) + [(v, x) for v in g.vertices for x in new[1:3]])
    assert g.n() == n and same(g, g.complement())
g8 = Graph(range(4), [(0, 1), (1, 2), (2, 3)])
new = list("abcd")
g8 = Graph(g8.vertices + new, [e[1:] for e in g8.edges] + list(zip(new, new[1:])) + [(v, x) for v in g8.vertices for x in "bc"])
assert same(g8, g8.complement())
assert [n for n in range(1, 60) if n * (n - 1) // 2 == 28] == [8]
assert [len(ATLAS[n]) for n in (1, 2, 3, 4)] == [1, 2, 4, 11] and [2 ** comb(n, 2) for n in (1, 2, 3, 4)] == [1, 2, 8, 64]
two = [g for g in ATLAS[4] if g.m() == 2]
assert len(two) == 2 and sorted(24 // g.automorphism_count() for g in two) == [3, 12]
for g in small(6):
    if g.m():
        l = g.line_graph()
        assert l.n() == g.m() and l.m() == sum(comb(g.degree(v), 2) for v in g.vertices)
        assert all(l.degree(i) == g.degree(u) + g.degree(v) - 2 for i, (_, u, v) in enumerate(g.edges))
g = next(g for g in ATLAS[4] if g.degree_sequence() == [3, 3, 2, 2])
assert (g.line_graph().n(), g.line_graph().m()) == (5, 8)
for n in range(3, 9):
    assert same(C(n).line_graph(), C(n)) and same(C(n), C(n).complement()) == (n == 5)
print("the rules and open examples of chapter 11 hold")
