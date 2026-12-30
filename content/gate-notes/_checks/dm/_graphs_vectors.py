"""The second engine of tests/graph-figures.test.js: the same questions about graphs, answered with graphlib.py (which
graph_toolkit.py compares with networkx) or by plain counting.

    echo '[…]' | python3 content/gate-notes/_checks/dm/_graphs_vectors.py
"""
import itertools
import json
import sys

import graphlib as L


def graph(n, e):
    return L.Graph(range(n), [tuple(x) for x in e], False, True)


def cycles(n, e, k):
    has = {frozenset(x) for x in e}
    return sum(all(frozenset((w[i], w[(i + 1) % k])) in has for i in range(k)) for s in itertools.combinations(range(n), k) for p in itertools.permutations(s[1:]) for w in [(s[0], *p)] if p[0] < p[-1])


def sets(n):
    return [set(s) for k in range(n + 1) for s in itertools.combinations(range(n), k)]


def ask(c):
    n, e = c["n"], c["e"]
    g = graph(n, e)
    free = [s for s in sets(n) if not any(a in s and b in s for a, b in e)]
    full = [s for s in free if not any(s | {v} in free for v in set(range(n)) - s)]
    pairs = [m for k in range(n // 2 + 1) for m in itertools.combinations(range(len(e)), k) if len({v for i in m for v in e[i]}) == 2 * k]
    comps = len(g.components())
    odd = [v for v in g.vertices if g.degree(v) % 2]
    touched = [x for x in g.components() if any(g.degree(v) for v in x)]
    out = {
        "deg": [g.degree(v) for v in g.vertices], "comps": comps, "tri": cycles(n, e, 3), "five": cycles(n, e, 5) if n >= 5 else 0,
        "cutv": sorted(v for v in g.vertices if len(g.delete_vertex(v).components()) > comps),
        "bridges": sorted(i for i in range(len(e)) if len(graph(n, e[:i] + e[i + 1:]).components()) > comps),
        "trees": sum(len(graph(n, t).components()) == 1 for t in itertools.combinations(e, n - 1)), "euler": "none" if len(touched) > 1 or len(odd) > 2 else "trail" if odd else "circuit",
        "alpha": max(map(len, free)), "small": min(map(len, full)), "matchings": [sum(len(m) == k for m in pairs) for k in range(max(map(len, pairs)) + 1)],
        "omega": g.max_clique(), "poly": [colourings(n, e, k) for k in (1, 2, 3)],
        "hampath": any(all(g.has_edge(p[i], p[i + 1]) for i in range(n - 1)) for p in itertools.permutations(range(n))),
        "hamcycle": n > 2 and any(all(g.has_edge(p[i - 1], p[i]) for i in range(n)) for p in itertools.permutations(range(n))),
    }
    if comps == 1:
        out["lambda"] = min(sum((a in s) != (b in s) for a, b in e) for s in sets(n) if 0 < len(s) < n)
        cuts = [len(s) for s in sets(n) if len(s) < n - 1 and len(graph(n, e).induced_subgraph(set(range(n)) - s).components()) > 1]
        out["kappa"] = min(cuts, default=n - 1)
        out["planar"] = g.is_planar()[0]
    return out


def colourings(n, e, k):
    """Proper colourings with at most k colours: is there one?"""
    return any(all(c[a] != c[b] for a, b in e) for c in itertools.product(range(k), repeat=n))


def same(c):
    """Are two graphs the same? Every way to name partners."""
    f = {frozenset(x) for x in c["f"]}
    return len(c["e"]) == len(f) and any({frozenset((p[a], p[b])) for a, b in c["e"]} == f for p in itertools.permutations(range(c["n"])))


def graphic(c):
    """Erdős and Gallai: an even sum, and no first k degrees that want too much."""
    d = sorted(c["d"], reverse=True)
    return sum(d) % 2 == 0 and all(sum(d[:k]) <= k * (k - 1) + sum(min(x, k) for x in d[k:]) for k in range(1, len(d) + 1))


def told(c):
    """Graphs given by a rule: how many edges, which degrees, how many components."""
    n, k = c["size"], c.get("k")
    if c["rule"] in ("differ", "share"):
        v = [frozenset(s) for s in sets(n)]
        def on(a, b): return len(a ^ b if c["rule"] == "differ" else a & b) == k
    elif c["rule"] == "king":
        v = list(itertools.product(range(n), repeat=2))
        def on(a, b): return max(abs(a[0] - b[0]), abs(a[1] - b[1])) == 1
    elif c["rule"] == "steps":
        v = list(range(1, n + 1))
        def on(a, b): return abs(a - b) in c["steps"]
    else:
        v = list(itertools.permutations(range(n)))
        def on(a, b): return any(a[:i] + (a[i + 1], a[i]) + a[i + 2:] == b for i in range(n - 1))
    g = L.Graph(range(len(v)), [(i, j) for i, j in itertools.combinations(range(len(v)), 2) if on(v[i], v[j])])
    return [g.m(), sorted(g.degree(x) for x in g.vertices), len(g.components())]


if __name__ == "__main__":
    json.dump([{"ask": ask, "same": same, "graphic": graphic, "told": told}[c["kind"]](c) for c in json.load(sys.stdin)], sys.stdout)
