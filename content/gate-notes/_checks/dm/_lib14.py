"""Chapter 14: the numbers of a graph, each found by trying everything (graphlib where it has them)."""
import itertools
import math
import random

import networkx as nx

from _figs14 import cycle, graph, star
from graphlib import Graph, W

FOLDER = "14-colouring-and-matching"


def chi(g):
    return g.chromatic_number()[0]


def chi_edges(g):
    return g.edge_chromatic_number()


def cover(g):
    return g.min_vertex_cover()


def independent(g):
    return g.max_independent_set()


def largest_matching(g):
    return len(g.max_matching()[0])


def bipartite(g):
    return g.is_bipartite()


def planar(g):
    return nx.check_planarity(nx.Graph([(u, v) for _, u, v in g.edges]))[0]


def degree(g):
    return max(map(g.degree, g.vertices))


def pairs(g):
    return [frozenset((u, v)) for _, u, v in g.edges]


def apart(edges):
    return all(not a & b for a, b in itertools.combinations(edges, 2))


def all_matchings(g):
    e = pairs(g)
    return [m for k in range(g.n() // 2 + 1) for m in itertools.combinations(e, k) if apart(m)]


def matchings(g):
    return len(all_matchings(g))


def maximal_matchings(g):
    e = pairs(g)
    return [m for m in all_matchings(g) if all(any(x & y for y in m) for x in e)]


def perfect(g):
    return 2 * largest_matching(g) == g.n()


def covers(g):
    """All smallest covers."""
    k = cover(g)
    return [set(s) for s in itertools.combinations(g.vertices, k) if all(u in s or v in s for _, u, v in g.edges)]


def maximal_independent(g):
    out = set()
    for k in range(g.n() + 1):
        for s in map(frozenset, itertools.combinations(g.vertices, k)):
            if all(not (u in s and v in s) for _, u, v in g.edges) and all(v in s or any(w in s for w in g.neighbours(v)) for v in g.vertices):
                out.add(s)
    return out


def ways(g, k):
    """The proper colourings with k colours."""
    return sum(all(c[u] != c[v] for _, u, v in g.edges) for c in (dict(zip(g.vertices, p)) for p in itertools.product(range(k), repeat=g.n())))


def greedy(g, order):
    return max(g.greedy_colour(list(order))[0].values()) + 1


def odd_pieces(g, out):
    return sum(len(c) % 2 for c in g.induced_subgraph([v for v in g.vertices if v not in out]).components())


def table(*lines):
    """Rows a, b, c, … against columns p, q, r, …"""
    return graph(" ".join("abcdefg"[r] + "pqrstuv"[c] for r, line in enumerate(lines) for c, x in enumerate(line.replace(" ", "")) if x != "0"))


def rounds(lessons, rooms=99):
    """The fewest periods for a list of (teacher, class) lessons with so many rooms, by trying."""
    for k in range(1, len(lessons) + 1):
        plan = [[] for _ in range(k)]

        def go(i):
            if i == len(lessons):
                return True
            seen = set()
            for p in plan:
                if tuple(p) in seen:
                    continue
                seen.add(tuple(p))
                if len(p) < rooms and all(not set(lessons[i]) & set(x) for x in p):
                    p.append(lessons[i])
                    if go(i + 1):
                        return True
                    p.pop()
            return False
        if go(0):
            return k


def random_graphs(count, most=8, seed=14):
    r = random.Random(seed)
    for _ in range(count):
        names = "abcdefgh"[:r.randint(2, most)]
        p = r.choice((0.25, 0.45, 0.7))
        yield graph(" ".join([*names, *(a + b for a, b in itertools.combinations(names, 2) if r.random() < p)]))


def claim_cover(g):
    """The four options of cse-2026-1-cs-37 on one graph: does each v that meets the option lie in every smallest cover?"""
    k, best = cover(g), covers(g)
    if not g.m():
        return dict.fromkeys("ABCD", True)
    inside = set.intersection(*best)

    def walks(n, closed):
        for s in itertools.permutations(g.vertices, n):
            if all(g.has_edge(a, b) for a, b in zip(s, s[1:])) and (not closed or n > 2 and g.has_edge(s[-1], s[0])):
                yield s
    return {"A": all(v in inside for v in g.vertices if g.degree(v) >= k + 1),
            "B": all(set(s) <= inside for s in walks(k + 2, False)),
            "C": all(set(s) <= inside for s in walks(k + 1, True)),
            "D": all(set(s) <= inside for s in itertools.combinations(g.vertices, k) if all(g.has_edge(a, b) for a, b in itertools.combinations(s, 2)))}


def up(x):
    return math.ceil(x)


def grotzsch():
    """The graph with 11 vertices, no triangle and χ = 4."""
    u, v = "abcde", "fghij"
    return graph(" ".join([cycle(u), *(v[i] + u[(i + s) % 5] for i in range(5) for s in (1, 4)), star("o", v)]))


def of(vertices, joined):
    """A graph on any vertices, by a rule."""
    return Graph(list(vertices), [(a, b) for a, b in itertools.combinations(vertices, 2) if joined(a, b)])


def rim(n):
    """The wheel whose rim has n vertices, so n + 1 in all (W in graphlib counts all vertices)."""
    return W(n + 1)
