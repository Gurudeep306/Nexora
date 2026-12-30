"""Viz scene for dm/08-graph-theory/04-trees. The cycle is computed here, so it cannot drift."""
from dmlib import heads, spec, step
from netdraw import eid, net

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def one_edge_one_cycle():
    """A tree, one edge more, one cycle, another edge out: a tree again."""
    at = {"A": (80, 70, 45, 75), "B": (80, 210, 45, 215), "C": (220, 140, 130, 145), "D": (360, 70, 210, 75), "E": (360, 210, 210, 215), "F": (500, 70, 310, 75), "G": (500, 210, 310, 215)}
    tree = [("A", "C"), ("B", "C"), ("C", "D"), ("C", "E"), ("D", "F"), ("E", "G")]
    new = ("F", "G")
    near = {v: [b if a == v else a for a, b in tree if v in (a, b)] for v in at}

    def way(u, v, last=None):
        return [u] if u == v else next(([u, *w] for x in near[u] if x != last for w in [way(x, v, u)] if w), None)

    path = way(*new)
    ring = [next(e for e in tree if set(e) == {a, b}) for a, b in zip(path, path[1:])]
    assert path == ["F", "D", "C", "E", "G"] and len(tree) == len(at) - 1
    out = ("C", "D")
    els = [*heads("One edge in, one edge out", "One edge in, one edge out", 580), *net(at, [*tree, new], r=21, nr=18, size=16)]
    next(e for e in els if e["id"] == eid(*new))["hidden"] = True
    s = [step("A tree: 7 vertices, 6 edges. Everything is connected, and there is no cycle."),
         step("Between F and G there is exactly one path: F, D, C, E, G.", *[(eid(*e), {"tone": "info"}) for e in ring], *[(f"v{v}", {"tone": "info"}) for v in path]),
         step("Put in the edge FG. The path and the new edge close a cycle of 5. It is the only one: 7 edges, one too many.", (eid(*new), {"hidden": False, "tone": "warning"})),
         step("Now any edge of this cycle may go. Take out CD: D and F hang on G now.", (eid(*out), {"hidden": True})),
         step("Again 6 edges, connected, no cycle: another tree. The edges to A and B were never on the cycle. They are bridges and stay in every spanning tree.",
              *[(eid(*e), {"tone": "success"}) for e in [*tree, new] if e != out], *[(f"v{v}", {"tone": "success"}) for v in at])]
    return spec("From tree to tree", (580, 260), (360, 260), "What happens when a tree gets one more edge?", els, s)
