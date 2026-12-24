"""Scenes from everyday life for the view story/tell (docs/gate/cn/TEACHING.md §3), written by the _figsNN.py of a chapter."""


def P(id, at, name, tone=None):
    """A thing on the way: at a node, or at (a, b, share of the way)."""
    return {"id": id, "at": list(at) if isinstance(at, tuple) else at, "name": name, **({"tone": tone} if tone else {})}


def S(title, why, notes=None, packets=(), result=None, **more):
    """One step. Notes stay under their node until another step changes them."""
    assert len(title) <= 60 and len(why) <= 260, (len(title), len(why), title)
    return {"title": title, "why": why, **({"result": result} if result else {}), **({"notes": notes} if notes else {}), "packets": list(packets), **more}


def tell(title, hint, nodes, links, steps):
    """nodes: (id, part, name, (column, row)); links: (a, b)."""
    return {"kind": "network", "view": "story/tell", "title": title, "hint": hint, "data": {
        "nodes": [{"id": i, "part": p, "name": n, "at": list(a)} for i, p, n, a in nodes],
        "links": [{"a": a, "b": b} for a, b in links], "steps": steps}}
