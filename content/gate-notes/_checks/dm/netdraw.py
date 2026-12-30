"""Small graphs for the Viz scenes of chapter 8: vertices and edges from one table of places, for both canvases."""
from dmlib import line, node


def net(at, edges, label=None, r=20, nr=17, pre="v", only=None, size=15, **kw):
    """at: {v: (x, y, narrow x, narrow y)}. Edges first, so the vertices lie on top. Edge ids are e<pre><a>-<b>."""
    label = label or {}
    n = lambda d: d if only is None else only  # noqa: E731
    out = [line(eid(a, b, pre), [[at[a][0], at[a][1]], [at[b][0], at[b][1]]], n({"points": [[at[a][2], at[a][3]], [at[b][2], at[b][3]]]})) for a, b in edges]
    return out + [node(f"{pre}{v}", p[0], p[1], r, str(label.get(v, v)), n({"cx": p[2], "cy": p[3], "r": nr}), size=size, **kw) for v, p in at.items()]


def eid(a, b, pre="v"):
    return f"e{pre}{a}-{b}"


def shift(at, dx, dy, ndx=0, ndy=0):
    return {v: (x + dx, y + dy, nx + ndx, ny + ndy) for v, (x, y, nx, ny) in at.items()}


def ring(n, cx, cy, r, ncx, ncy, nr, names=None, start=-90):
    from dmlib import circle_layout
    names = names or range(n)
    return {v: (*a, *b) for v, a, b in zip(names, circle_layout(n, cx, cy, r, start), circle_layout(n, ncx, ncy, nr, start))}
