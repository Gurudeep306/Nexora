"""Viz scene for dm/08-graph-theory/03-connectivity. The waves are computed here, so they cannot drift."""
from dmlib import heads, spec, step
from netdraw import eid, net

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def flood_the_pieces():
    """Pour water on one vertex, wave by wave; pour again on what stays dry."""
    at = {"A": (60, 80, 35, 75), "B": (60, 200, 35, 200), "C": (180, 140, 105, 135), "D": (290, 80, 175, 75), "E": (290, 210, 175, 210),
          "F": (400, 80, 245, 75), "G": (500, 150, 300, 140), "H": (400, 220, 240, 225), "I": (590, 80, 335, 75), "J": (590, 220, 335, 225)}
    edges = [("A", "B"), ("A", "C"), ("C", "D"), ("C", "E"), ("F", "G"), ("G", "H"), ("F", "H")]
    near = {v: sorted({b if a == v else a for a, b in edges if v in (a, b)}) for v in at}
    dry, tones = list(at), ["accent", "success", "warning", "info"]
    s, piece, sizes = [step("Ten vertices. How many pieces? Nobody tells us, so we pour water on A.")], 0, []
    while dry:
        wave, got, k = [dry[0]], [], 0
        while wave:
            wet = [(f"v{v}", {"tone": tones[piece]}) for v in wave] + [(eid(a, b), {"tone": tones[piece]}) for a, b in edges if (a in wave or b in wave) and (a in got or b in got)]
            got += wave
            dry = [v for v in dry if v not in wave]
            nxt = sorted({u for v in wave for u in near[v] if u in dry})
            if k == 0:
                text = f"{wave[0]} is wet." if piece == 0 else f"Still dry: {', '.join(wave + dry)}. So pour again, on {wave[0]}. That is piece number {piece + 1}."
                text += "" if nxt else " It has no neighbour: a lonely vertex is a piece of its own."
            else:
                text = f"The water runs on along the edges to {' and '.join(wave)}." + ("" if nxt else " Then it stops: no wet vertex has a dry neighbour.")
            s.append(step(text, *wet))
            wave, k = nxt, k + 1
        piece += 1
        sizes.append(len(got))
    assert sizes == [5, 3, 1, 1]
    s.append(step("We poured four times, so there are four components. 10 vertices, 7 edges, 4 pieces: at least 10 − 4 = 6 edges were needed, and the triangle has one more."))
    return spec("Pour water until everything is wet", (640, 280), (360, 280), "Every pour finds one component.", [*heads("Counting the pieces", "Counting the pieces", 640), *net(at, edges, r=20, nr=17)], s)
