"""Viz scene for dm/08-graph-theory/01-graph-basics. All numbers are computed here, so they cannot drift."""
from dmlib import heads, spec, step
from netdraw import eid, net

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def walks_by_matrix():
    """One walker starts at A; in every step each vertex adds up what its neighbours had."""
    at = {"A": (90, 80, 45, 80), "B": (90, 220, 45, 230), "C": (270, 150, 155, 155), "D": (420, 150, 235, 155), "E": (560, 150, 315, 155)}
    edges = [("A", "B"), ("A", "C"), ("B", "C"), ("C", "D"), ("D", "E")]
    near = {v: [b if a == v else a for a, b in edges if v in (a, b)] for v in at}
    now, rows = {v: int(v == "A") for v in at}, []
    for _ in range(3):
        now = {v: sum(now[u] for u in near[v]) for v in at}
        rows.append(now)
    assert rows[0] == dict(A=0, B=1, C=1, D=0, E=0) and rows[1] == dict(A=2, B=1, C=1, D=1, E=0) and rows[2] == dict(A=2, B=3, C=4, D=1, E=1)
    name = lambda d: {v: f"{v} {d[v]}" for v in at}  # noqa: E731
    els = [*heads("How many walks start at A?", "How many walks start at A?", 640), *net(at, edges, name({v: int(v == "A") for v in at}), r=27, nr=23, size=16)]
    show = lambda d: [(f"v{v}", {"label": f"{v} {d[v]}", "tone": "accent" if d[v] else "ink"}) for v in at]  # noqa: E731
    dark = lambda *on: [(eid(a, b), {"tone": "accent" if (a, b) in on else "ink"}) for a, b in edges]  # noqa: E731
    s = [step("The number in a vertex says how many walks end there. With 0 steps there is one walk: stay at A.", ("vA", {"tone": "accent"})),
         step("One step: only the two neighbours of A can be reached. This is the row of A in the matrix A.", *show(rows[0]), *dark(("A", "B"), ("A", "C"))),
         step("Two steps. Every vertex adds up what its neighbours had. A gets 1 from B and 1 from C: 2 walks, out and back. Its degree is 2.", *show(rows[1]), *dark(("A", "B"), ("A", "C"))),
         step("D gets the 1 from C. E still has 0: from A it is three steps away.", *dark(("C", "D"))),
         step("Three steps. C gets 2 from A, 1 from B and 1 from D: 4 walks. E is reached for the first time.", *show(rows[2]), *dark(("A", "C"), ("B", "C"), ("C", "D"))),
         step("A has 2 closed walks of three steps: A, B, C, A and A, C, B, A. One triangle, two directions.", *dark(("A", "B"), ("A", "C"), ("B", "C")), *[(f"v{v}", {"tone": "success"}) for v in "ABC"], *[(f"v{v}", {"tone": "ink"}) for v in "DE"])]
    return spec("Every vertex adds up its neighbours", (640, 270), (360, 280), "Why does multiplying by the matrix count walks? Because the last step comes from a neighbour.", els, s)
