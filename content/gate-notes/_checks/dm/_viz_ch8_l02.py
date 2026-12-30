"""Viz scene for dm/08-graph-theory/02-isomorphism-complements. The places are computed here, so they cannot drift."""
import itertools

from dmlib import circle_layout, heads, spec, step
from netdraw import eid, net

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def star_becomes_ring():
    """The complement of the ring of five, pulled apart until it is a ring."""
    ring = [(i, (i + 1) % 5) for i in range(5)]
    comp = [p for p in itertools.combinations(range(5), 2) if p not in [tuple(sorted(e)) for e in ring]]
    order = [0]
    while len(order) < 5:
        order.append(next(v for a, b in comp for u, v in ((a, b), (b, a)) if u == order[-1] and v not in order))
    assert len(comp) == 5 and order in ([0, 2, 4, 1, 3], [0, 3, 1, 4, 2])
    name = dict(enumerate("ABCDE"))
    els, moves = [*heads("The complement of the ring of five", "The complement of C₅", 640)], [[], [], []]
    for only, (cx, cy, r), rad in (("wide", (320, 170, 108), 22), ("narrow", (180, 165, 100), 19)):
        pre = only[0]
        pts = circle_layout(5, cx, cy, r)
        at = {v: (*pts[v], *pts[v]) for v in range(5)}
        els += net(at, ring + comp, name, r=rad, pre=pre, only=only, size=16)
        for e in els:
            if e["type"] == "line" and e.get("only") == only and e["id"] in [eid(a, b, pre) for a, b in comp]:
                e["hidden"] = True
        end = {v: pts[i] for i, v in enumerate(order)}
        moves[0] += [(eid(a, b, pre), {"hidden": False, "tone": "accent"}) for a, b in comp]
        moves[1] += [(eid(a, b, pre), {"hidden": True}) for a, b in ring]
        moves[2] += [(f"{pre}{v}", {"cx": end[v][0], "cy": end[v][1]}) for v in range(5)] + [(eid(a, b, pre), {"points": [list(end[a]), list(end[b])], "tone": "success"}) for a, b in comp]
    letters = " ".join(name[v] for v in order)
    s = [step("A ring of five vertices: 5 edges. Ten pairs are possible, so 5 are missing."),
         step("Draw the missing ones in colour. They form a star with five points.", *moves[0]),
         step("Take the ring away. What is left is the complement. It does not look like a ring at all.", *moves[1]),
         step(f"Walk along the edges: {letters} and back to A. So put the vertices round in this order, and let the edges follow.", *moves[2]),
         step("Five vertices, five edges, one ring: the complement of C₅ is C₅. No other cycle can do that, because n = n(n − 1)/4 only holds for n = 5.")]
    return spec("The star is a ring", (640, 300), (360, 290), "A ring of five and its complement. Are they the same graph?", els, s)
