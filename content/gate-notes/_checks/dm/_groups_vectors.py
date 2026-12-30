"""The second engine of tests/group-figures.test.js: the same questions about operations and powers, answered with grouplib.py.

    echo '[…]' | python3 content/gate-notes/_checks/dm/_groups_vectors.py
"""
import json
import math
import sys

import grouplib as G


def op(c):
    n = c["n"]
    g = G.Op(range(n), {(a, b): c["t"][a][b] for a in range(n) for b in range(n)})
    out = {"kind": g.kind(), "one": g.identity(), "pair": g.commutative()}
    if g.closed():
        out["bad"] = [list(x) for x in g.bad_triples()]
        out["inv"] = [g.inverse(a) for a in g.e] if g.identity() is not None else None
    if g.group():
        out["orders"] = [g.order(a) for a in g.e]
        out["subs"] = sorted(sorted(h) for h in g.subgroups())
        out["cosets"] = [[sorted(map(sorted, g.left_cosets(h))), sorted(map(sorted, {g.right(a, h) for a in g.e}))] for h in sorted(g.subgroups(), key=sorted)]
    return out


def body(c):
    """The turns of a body as permutations made from two of them: how many, and the kind of group."""
    g = G.closure([tuple(m) for m in c["maps"]])
    return [len(g.e), g.kind()]


def power(c):
    a, k, n = c["a"], c["k"], c["n"]
    return [pow(a, k, n), sum(math.gcd(x, n) == 1 for x in range(n))]


if __name__ == "__main__":
    json.dump([{"op": op, "body": body, "power": power}[c["kind"]](c) for c in json.load(sys.stdin)], sys.stdout)
