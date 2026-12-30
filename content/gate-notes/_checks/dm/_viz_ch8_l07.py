"""Viz scene for dm/08-graph-theory/07-colouring. The layers are computed here, so they cannot drift."""
from dmlib import heads, spec, step
from netdraw import eid, net

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def layers_of_two_colours():
    """Colour by distance; an edge inside a layer closes an odd cycle."""
    at = {"S": (70, 150, 35, 150), "A": (210, 80, 120, 80), "B": (210, 220, 120, 220), "C": (350, 80, 210, 80), "D": (350, 220, 210, 220), "E": (490, 80, 305, 80), "F": (490, 220, 305, 220)}
    edges = [("S", "A"), ("S", "B"), ("A", "C"), ("B", "D"), ("A", "D"), ("C", "E"), ("D", "F")]
    bad = ("E", "F")
    d, wave = {"S": 0}, ["S"]
    while wave:
        nxt = [v for v in at if v not in d and any({v, u} == set(e) for u in wave for e in edges)]
        d.update({v: d[wave[0]] + 1 for v in nxt})
        wave = nxt
    assert [d[v] for v in "SABCDEF"] == [0, 1, 1, 2, 2, 3, 3]
    col = ["accent", "success"]
    els = [*heads("Two colours: no choice at all", "Two colours: no choice", 560), *net(at, [*edges, bad], r=21, nr=18, size=16)]
    next(e for e in els if e["id"] == eid(*bad))["hidden"] = True
    paint = lambda k: [(f"v{v}", {"tone": col[k % 2]}) for v in at if d[v] == k]  # noqa: E731
    who = lambda k: " and ".join(v for v in at if d[v] == k)  # noqa: E731
    s = [step("Start at S and give it the first colour.", *paint(0)),
         step(f"The neighbours {who(1)} must take the second colour.", *paint(1)),
         step(f"Their neighbours {who(2)} must take the first colour again.", *paint(2)),
         step(f"{who(3)} take the second. Every edge joins two different colours: the graph is bipartite.", *paint(3)),
         step("Now add the edge EF. Both ends have the same colour, because both are 3 steps from S.", (eid(*bad), {"hidden": False, "tone": "danger"})),
         step("Walk back from E and from F until the ways meet: E, C, A and F, D, A. Together with EF that is a cycle of 5. An odd cycle never works with two colours.",
              *[(eid(*e), {"tone": "danger"}) for e in (("A", "C"), ("C", "E"), ("A", "D"), ("D", "F"))])]
    return spec("Colour by distance", (560, 270), (360, 270), "Two colours, and never a decision to make.", els, s)
