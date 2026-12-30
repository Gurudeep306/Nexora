"""Viz scene for dm/05-algebraic-structures/01-binary-operations. All values are computed here, so they cannot drift."""
from dmlib import box, heads, spec, step, text

SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn()
    return fn


def trees(l):
    """Every way to bracket a list: (text, value with minus, value with plus)."""
    if len(l) == 1:
        return [(str(l[0]), l[0], l[0])]
    out = []
    for k in range(len(l) - 1, 0, -1):
        for a, m, p in trees(l[:k]):
            for b, n, q in trees(l[k:]):
                wrap = lambda s: f"({s})" if "∗" in s else s  # noqa: E731
                out.append((f"{wrap(a)} ∗ {wrap(b)}", m - n, p + q))
    return out


@scene
def five_brackets():
    """9 ∗ 4 ∗ 2 ∗ 1 with all five groupings, once with minus and once with plus."""
    ways = trees([9, 4, 2, 1])
    assert len(ways) == 5 and len({w[1] for w in ways}) > 1 and {w[2] for w in ways} == {16}
    els = [*heads("Five ways to bracket 9 ∗ 4 ∗ 2 ∗ 1", "9 ∗ 4 ∗ 2 ∗ 1", 640),
           text("hm", 422, 60, "∗ is −", {"x": 236, "y": 56, "size": 13.5}, anchor="middle", size=15), text("hp", 532, 60, "∗ is +", {"x": 308, "y": 56, "size": 13.5}, anchor="middle", size=15)]
    for r, (t, m, p) in enumerate(ways):
        y, ny = 74 + r * 44, 68 + r * 42
        els.append(box(f"w{r}", 76, y, 280, 36, t.replace("∗", "∗"), {"x": 8, "y": ny, "w": 190, "h": 34, "size": 13.5}, size=17, mono=True))
        els.append(box(f"m{r}", 382, y, 80, 36, str(m).replace("-", "−"), {"x": 206, "y": ny, "w": 60, "h": 34}, size=17, mono=True, hidden=True))
        els.append(box(f"p{r}", 492, y, 80, 36, str(p), {"x": 278, "y": ny, "w": 60, "h": 34}, size=17, mono=True, hidden=True))
    steps = []
    for r, (t, m, p) in enumerate(ways):
        steps.append(step(f"{t}. With minus this is {str(m).replace('-', '−')}." if r else f"{t}: from left to right. With minus this is {m}.", *([(f"w{r - 1}", {"tone": "ink"})] if r else []), (f"w{r}", {"tone": "accent"}), (f"m{r}", {"hidden": False, "tone": "accent"})))
    vals = sorted({w[1] for w in ways})
    steps.append(step(f"Minus gives {len(vals)} different results: {', '.join(str(v).replace('-', '−') for v in vals)}. Without brackets the line has no meaning of its own.", ("w4", {"tone": "ink"}), *[(f"m{r}", {"tone": "danger"}) for r in range(5)]))
    steps.append(step("Plus gives 16 every time. One law for three numbers is enough for all five groupings, and the brackets can go.", *[(f"p{r}", {"hidden": False, "tone": "success"}) for r in range(5)]))
    return spec("Every way to bracket four numbers", (640, 304), (360, 290), "The same four numbers in the same order, with five groupings. Compare the two columns.", els, steps)
