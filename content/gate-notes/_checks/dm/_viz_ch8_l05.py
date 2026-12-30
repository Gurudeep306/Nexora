"""Viz scene for dm/08-graph-theory/05-euler-hamilton. The rounds are computed here, so they cannot drift."""
from dmlib import heads, spec, step, text
from netdraw import eid, net

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def splice_the_rounds():
    """Walk until you are stuck, then insert a round through what is left."""
    at = {"A": (70, 80, 40, 80), "B": (70, 210, 40, 210), "C": (210, 145, 125, 145), "D": (330, 70, 195, 70), "E": (330, 220, 195, 220), "F": (450, 145, 260, 145), "G": (560, 145, 325, 145)}
    edges = [("A", "B"), ("A", "C"), ("B", "C"), ("C", "D"), ("C", "E"), ("D", "F"), ("E", "F"), ("D", "E"), ("D", "G"), ("E", "G")]
    left = {frozenset(e) for e in edges}
    assert all(sum(v in e for e in edges) % 2 == 0 for v in at)

    def round_from(v):
        w = [v]
        while True:
            nxt = [u for u in at if frozenset((w[-1], u)) in left]
            if not nxt:
                return w
            left.discard(frozenset((w[-1], nxt[0])))
            w.append(nxt[0])

    tones, tour, s = ["accent", "success", "warning"], None, []
    first = round_from("A")
    names = lambda w: [next(e for e in edges if set(e) == {a, b}) for a, b in zip(w, w[1:])]  # noqa: E731
    els = [*heads("Walk, get stuck, insert", "Walk, get stuck, insert", 630), *net(at, edges, r=20, nr=17, size=16),
           text("tour", 315, 272, " ", {"x": 180, "y": 270, "size": 13}, anchor="middle", size=17, mono=True)]
    paint = lambda w, t: [(eid(*e), {"tone": t}) for e in names(w)]  # noqa: E731
    s.append(step("All degrees are even: A, B, F and G have 2, the others 4. We start at A and never use an edge twice."))
    tour, k = first, 0
    s.append(step(f"{', '.join(first)}: back at A, and A has no free edge. Stuck. But only {len(first) - 1} of the {len(edges)} edges are used.", *paint(first, tones[0]), ("tour", {"text": " ".join(first)})))
    while left:
        i = next(i for i, v in enumerate(tour) if any(v in e for e in left))
        v = tour[i]
        r = round_from(v)
        k += 1
        tour = tour[:i] + r + tour[i + 1:]
        s.append(step(f"At {v} there are free edges. Walk a round from there: {', '.join(r)}. Insert it where the tour comes to {v}.", *paint(r, tones[k]), ("tour", {"text": " ".join(tour)})))
    assert len(tour) == len(edges) + 1 and tour[0] == tour[-1] and len({frozenset(x) for x in zip(tour, tour[1:])}) == len(edges)
    s.append(step(f"No edge is left. The tour uses all {len(edges)} edges exactly once: an Euler circuit. This always ends well, because every round leaves even degrees behind."))
    return spec("Rounds inside rounds", (630, 290), (360, 285), "How to find an Euler circuit without luck.", els, s)
