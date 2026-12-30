"""Viz scene for dm/08-graph-theory/06-planarity. Vertices, edges and faces are counted here, so they cannot drift."""
from dmlib import heads, spec, step, text
from netdraw import eid, net

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def two_stays_two():
    """Build a plane drawing edge by edge: v − e + f stays 2."""
    at = {"A": (80, 80, 45, 85), "B": (80, 230, 45, 225), "C": (240, 230, 160, 225), "D": (240, 80, 160, 85), "E": (160, 155, 102, 155)}
    order = [("A", "B"), ("B", "C"), ("C", "D"), ("A", "D"), ("A", "E"), ("C", "E")]
    have, v, e, f = {"A"}, 1, 0, 1
    line = lambda: f"{v} − {e} + {f} = {v - e + f}"  # noqa: E731
    els = [*heads("Build it edge by edge", "Build it edge by edge", 600), *net(at, order, r=20, nr=17, size=16)]
    for x in els:
        if x["type"] == "line" or (x["type"] == "node" and x["id"] != "vA"):
            x["hidden"] = True
    rows = [("tv", "vertices v", 100), ("te", "edges e", 135), ("tf", "faces f", 170), ("ts", "v − e + f", 215)]
    for i, name, y in rows:
        els += [text(f"{i}n", 360, y, name, {"x": 210, "y": y, "size": 13}, size=16), text(i, 540, y, {"tv": "1", "te": "0", "tf": "1", "ts": "2"}[i], {"x": 335, "y": y, "size": 15}, anchor="end", size=18, mono=True, weight="bold")]
    s = [step("One vertex, no edge, and one face: the whole paper. 1 − 0 + 1 = 2.")]
    for a, b in order:
        new = [x for x in (a, b) if x not in have]
        e += 1
        if new:
            v += 1
            have |= set(new)
            why = f"The edge {a}{b} leads to the new vertex {new[0]}. One vertex and one edge more, no new face: {line()}."
        else:
            f += 1
            why = f"The edge {a}{b} joins two old vertices. It closes a cycle and cuts a face in two: {line()}."
        assert v - e + f == 2
        s.append(step(why, (eid(a, b), {"hidden": False, "tone": "accent" if new else "success"}), *[(f"v{x}", {"hidden": False}) for x in new],
                      ("tv", {"text": str(v)}), ("te", {"text": str(e)}), ("tf", {"text": str(f)}), ("ts", {"text": str(v - e + f)})))
    assert (v, e, f) == (5, 6, 3)
    s.append(step("There are only these two kinds of steps, and neither changes the result. So it is 2 for every connected plane drawing."))
    return spec("v − e + f never changes", (600, 270), (360, 265), "Two kinds of new edges, and a number that does not move.", els, s)
