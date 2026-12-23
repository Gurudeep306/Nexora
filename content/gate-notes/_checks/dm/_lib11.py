"""Chapter 11: small tools on top of graphlib. Every rule is tried on every graph of a small size."""
import itertools
from math import comb

import networkx as nx
from graphlib import Graph

ATLAS = {}
for _g in nx.graph_atlas_g():
    ATLAS.setdefault(_g.number_of_nodes(), []).append(Graph(list(_g.nodes), list(_g.edges)))
"""Every graph without names, by its number of vertices (0 to 7)."""


def graph(text, names=None):
    """'ab bc' is two edges. names: vertices without an edge, too."""
    edges = [tuple(e) for e in text.split()]
    return Graph(names or sorted({v for e in edges for v in e}), edges, multi=False)


def multi(text):
    """Loops and double edges allowed."""
    edges = [(*e, i) for i, e in enumerate(text.split())]
    return Graph(sorted({v for e in edges for v in e[:2]}), edges, multi=True)


def every(n):
    """Every graph on n named vertices."""
    pairs = list(itertools.combinations(range(n), 2))
    for mask in range(1 << len(pairs)):
        yield Graph(range(n), [p for i, p in enumerate(pairs) if mask >> i & 1])


def small(most=6, least=1):
    """Every graph without names with least to most vertices."""
    return [g for n in range(least, most + 1) for g in ATLAS[n]]


def same(g, h):
    return g.n() == h.n() and g.isomorphic(h)[0] is not None


def seq(text):
    return [int(x) for x in text.replace(",", " ").split()]


def graphic(text):
    return Graph.is_graphic(seq(text) if isinstance(text, str) else text)


def degree_lists(n, top=None):
    """Every falling list of n degrees."""
    return itertools.combinations_with_replacement(range((n - 1 if top is None else top), -1, -1), n)


def times(a, b):
    return [[sum(x * y for x, y in zip(r, c)) for c in zip(*b)] for r in a]


def power(a, k):
    out = [[int(i == j) for j in range(len(a))] for i in range(len(a))]
    for _ in range(k):
        out = times(out, a)
    return out


def trace(a):
    return sum(a[i][i] for i in range(len(a)))


def total(a):
    return sum(map(sum, a))


def triangles(g):
    return sum(g.has_edge(a, b) and g.has_edge(b, c) and g.has_edge(a, c) for a, b, c in itertools.combinations(g.vertices, 3))


def walks(g, k, a, b):
    """Every walk of k steps, by taking the steps one by one."""
    if k == 0:
        return [[a]] if a == b else []
    return [[a] + w for x in g.neighbours(a) for w in walks(g, k - 1, x, b)]


def cycles(g, k):
    """The cycles of length k, each once."""
    found = set()
    for first in itertools.permutations(g.vertices, k):
        if first[0] == min(first) and first[1] < first[-1] and all(g.has_edge(first[i], first[(i + 1) % k]) for i in range(k)):
            found.add(first)
    return len(found)


def bipartite(g):
    return g.is_bipartite() if g.m() else True


def subsets(n):
    return [frozenset(c) for k in range(n + 1) for c in itertools.combinations(range(1, n + 1), k)]


def partners(n, x, fits):
    x = frozenset(x)
    return sum(1 for y in subsets(n) if y != x and fits(x, y))


def share(r):
    return lambda x, y: len(x & y) == r


def differ(k):
    return lambda x, y: len(x ^ y) == k


__all__ = [n for n in dir() if not n.startswith("_")] + ["comb"]
