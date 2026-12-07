"""Helpers for OS scenes: one builder, two canvases.

A scene is built twice by the same function, once for the wide canvas and once
for the phone canvas (≤ 360 px). Content (labels, items, steps) must be the
same; only geometry differs, and it becomes each element's `narrow` override.
"""
LAYOUT_KEYS = {"x", "y", "w", "h", "cx", "cy", "r", "r0", "start", "end", "cell", "cellW", "cellH",
               "size", "points", "from", "to", "curve", "anchor", "angle", "lineH", "cap", "colW"}


def responsive(build, wide=640, narrow=340, below=560):
    """build(W) -> dict(title, intro, height, elements, steps). Returns one spec."""
    a, b = build(wide), build(narrow)
    assert [e["id"] for e in a["elements"]] == [e["id"] for e in b["elements"]], "same elements in both layouts"
    assert a["steps"] == b["steps"], "steps must not depend on the layout"
    elements = []
    for ea, eb in zip(a["elements"], b["elements"]):
        for k in set(ea) | set(eb):
            if k not in LAYOUT_KEYS:
                assert ea.get(k) == eb.get(k), f"{ea['id']}.{k} differs between layouts"
        over = {k: eb[k] for k in eb if k in LAYOUT_KEYS and eb.get(k) != ea.get(k)}
        e = dict(ea)
        if over:
            e["narrow"] = over
        elements.append(e)
    return {
        "version": 1,
        "title": a["title"],
        "width": wide,
        "height": a["height"],
        "narrow": {"width": narrow, "height": b["height"], "below": below},
        "intro": a["intro"],
        "elements": elements,
        "steps": a["steps"],
    }


def num(x):
    """Fractions to plain JSON numbers."""
    f = float(x)
    return int(f) if f == int(f) else round(f, 4)


def bars(gantt, tones=None):
    tones = tones or {}
    out = []
    for s, e, l in gantt:
        bar = {"from": num(s), "to": num(e), "label": l}
        if l == "cs":
            bar["tone"] = "warning"
            bar["fill"] = "warning"
        elif l in tones:
            bar["tone"] = tones[l]
            bar["fill"] = tones[l]
        out.append(bar)
    return out
