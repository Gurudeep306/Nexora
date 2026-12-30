"""Viz scene for dm/08-graph-theory/08-matching-covers. The numbers are computed here, so they cannot drift."""
from dmlib import heads, spec, step, text
from netdraw import eid, net

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


@scene
def ask_the_last_one():
    """Matchings of a path: the last vertex is alone, or paired with the one before."""
    n = 8
    M = [1, 1]
    while len(M) <= n:
        M.append(M[-1] + M[-2])
    assert M[n] == 34
    at = {i: (50 + 80 * (i - 1), 110, 26 + 44 * (i - 1), 105) for i in range(1, n + 1)}
    edges = [(i, i + 1) for i in range(1, n)]
    els = [*heads("Matchings of a path: ask the last vertex", "Matchings: ask the last one", 660), *net(at, edges, r=19, nr=15, size=15)]
    els += [text(f"m{i}", at[i][0], 170, "?", {"x": at[i][2], "y": 155, "size": 14}, anchor="middle", size=19, mono=True, tone="muted") for i in at]
    els.append(text("say", 330, 215, " ", {"x": 180, "y": 195, "size": 14}, anchor="middle", size=17, mono=True))
    fill = lambda k: (f"m{k}", {"text": str(M[k]), "tone": "accent"})  # noqa: E731
    calm = lambda *ks: [(f"v{i}", {"tone": "ink"}) for i in at if i not in ks] + [(eid(*e), {"tone": "ink"}) for e in edges]  # noqa: E731
    s = [step("How many matchings has a path of 8 vertices? Under each vertex we write the number for the path that ends there."),
         step("One vertex: only the empty matching. Two vertices: empty, or the one edge.", fill(1), fill(2)),
         step(f"Three vertices. The last one is alone: {M[2]} ways for the first two.", *calm(3), ("v3", {"tone": "warning"}), ("say", {"text": f"{M[2]} + …"})),
         step(f"Or it is paired with vertex 2: {M[1]} way for what is left. Together {M[2]} + {M[1]} = {M[3]}.", (eid(2, 3), {"tone": "success"}), ("v2", {"tone": "success"}), ("v3", {"tone": "success"}), fill(3), ("say", {"text": f"{M[2]} + {M[1]} = {M[3]}"}))]
    for k in (4, 5, 6, 7, 8):
        s.append(step(f"{k} vertices: the last one alone gives {M[k - 1]}, in a pair {M[k - 2]}. Together {M[k]}." + (" That is the answer of 2026." if k == 8 else ""),
                      *calm(k, k - 1), (eid(k - 1, k), {"tone": "success"}), (f"v{k}", {"tone": "success"}), (f"v{k - 1}", {"tone": "success"}), fill(k), ("say", {"text": f"{M[k - 1]} + {M[k - 2]} = {M[k]}"})))
    return spec("One question, asked again and again", (660, 240), (360, 215), "Counting all matchings of a path without listing them.", els, s)
