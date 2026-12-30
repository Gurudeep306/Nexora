"""Second engine for the live figures of sets, relations and functions (docs/ui/sets-figures.md). Reads cases as JSON on
stdin and answers them with Python sets and rellib.py, which share no code with the figures. Run by tests/sets-figures.test.js."""
import itertools
import json
import sys

import rellib as L
from orderlib import Poset  # noqa: E402

PROPS = {"reflexive": L.reflexive, "irreflexive": L.irreflexive, "symmetric": L.symmetric, "antisymmetric": L.antisymmetric, "asymmetric": L.asymmetric, "transitive": L.transitive}


def expr(c):
    """An expression, on one element for each region; `text` is written for Python by the test."""
    u = frozenset(range(2 ** c["sets"]))
    env = {n: frozenset(r for r in u if r >> i & 1) for i, n in enumerate("ABC"[: c["sets"]])}
    return sorted(eval(c["text"], {"__builtins__": {}}, {**env, "U": u, "E": frozenset()}))  # noqa: S307 (our own text)


def box(c):
    fz = lambda t: frozenset(map(fz, t)) if isinstance(t, list) else t  # noqa: E731
    a, x = fz(c["set"]), fz(c["x"])
    p = {frozenset(s) for k in range(len(a) + 1) for s in itertools.combinations(a, k)}
    is_set = isinstance(x, frozenset)
    return [x in a, is_set and x <= a, x in p, is_set and x <= p, len(p)]


def rel(c):
    n = c["n"]
    dom = range(n)
    r = frozenset(map(tuple, c["pairs"]))
    out = {"props": {k: f(r, dom) for k, f in PROPS.items()}, "tr": sorted(L.transitive_closure(r, dom)[0]), "sym": sorted(L.symmetric_closure(r)), "ref": sorted(L.reflexive_closure(r, dom))}
    out["rounds"] = [sorted((i, j) for i in dom for j in dom if m[i][j]) for m in L.transitive_closure(r, dom)[1]]
    if "then" in c:
        out["then"] = sorted(L.compose(r, frozenset(map(tuple, c["then"]))))
    return out


def count_rel(c):
    dom = range(c["n"])
    return sum(all(PROPS[p](r, dom) for p in c["rules"]) for r in L.all_relations(dom))


def count_fun(c):
    m, n = c["m"], c["n"]
    fs = list(itertools.product(range(n), repeat=m))
    one, onto = (lambda f: len(set(f)) == m), (lambda f: len(set(f)) == n)
    return [len(fs), sum(map(one, fs)), sum(map(onto, fs)), sum(one(f) and onto(f) for f in fs), sum(all(a < b for a, b in zip(f, f[1:])) for f in fs)]


def fun(c):
    f, n = c["f"], c["n"]
    e, s = set(c["e"]), set(c["s"])
    return [len(set(f)) == len(f), set(f) == set(range(n)), sorted({f[x] for x in e}), sorted(x for x in range(len(f)) if f[x] in s)]


def parts(c):
    return sorted(sorted(map(sorted, p)) for p in L.set_partitions(range(c["n"])))


def join(c):
    r, s = (L.from_partition(p) for p in (c["p"], c["q"]))
    return sorted(L.transitive_closure(r | s, range(c["n"]))[0])


def places(c):
    """All pairs of subsets of n elements whose regions are allowed (bit 0: in A, bit 1: in B)."""
    n = c["n"]
    return sum(all((a >> i & 1) + 2 * (b >> i & 1) in c["allowed"] for i in range(n)) for a in range(2**n) for b in range(2**n))


def order(c):
    """Everything a figure of chapter 4 says about an order on 0 … n − 1, given by any pairs a < b."""
    P = Poset(range(c["n"]), [tuple(p) for p in c["pairs"]])
    t = c["pick"]
    out = {"leq": sorted(P.pairs()), "covers": sorted(P.covers()), "minimal": sorted(P.minimal(t)), "maximal": sorted(P.maximal(t)), "least": P.least(t), "greatest": P.greatest(t),
           "upper": P.upper(t), "lower": P.lower(t), "lub": P.lub(*t), "glb": P.glb(*t), "height": P.height(), "width": P.width(), "lattice": P.is_lattice()}
    if len(P.e) <= 6:
        out["lines"] = sorted(P.lines())
    if out["lattice"]:
        out["bad"] = P.bad_triples()
        out["partners"] = [P.complements(x) for x in P.e]
    return out


if __name__ == "__main__":
    json.dump([{"expr": expr, "box": box, "rel": rel, "countRel": count_rel, "countFun": count_fun, "fun": fun, "parts": parts, "join": join, "places": places, "order": order}[c["kind"]](c) for c in json.load(sys.stdin)], sys.stdout)
