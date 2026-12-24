"""The real situation a Theory of Computation lesson starts from, as a short scene.

A scene has a row of real things (`actors`, the viz `icon` element), an optional row
of cells (a string, a tape, a list), one line of numbers and one bold line. The
places on both canvases are worked out here, so a scene is only its words:

    scene("toc-01-story-filter", "A filter for names", "What you see first.",
          actors=[("form", "browser", "Sign-up form")], cells="r7!",
          steps=[step("What happens and why.", "The bold line", mark={"form": "accent"}, at={2: "danger"})])

Every step says the whole state: what is not marked is plain. Labels (`names`), cell
texts (`put`) and the line of numbers `t` stay until they are changed. Links are drawn between
actors when all of them fit in one row on a phone (three or fewer).
"""
import json
import pathlib
import sys

VIZ = pathlib.Path(__file__).resolve().parents[2] / "toc" / "viz"
TONES = {"accent", "success", "danger", "warning", "info", "muted"}
WIDE, NARROW = 640, 340


def step(caption, say="", t=None, mark=None, at=None, names=None, put=None, hide=()):
    return {"caption": caption, "say": say, "t": t, "mark": mark or {}, "at": at or {}, "names": names or {}, "put": put or {}, "hide": set(hide)}


def _rows(n, per):
    """n things in rows of at most `per`, as even as they go: [3, 2] for 5."""
    rows = -(-n // per)
    return [n // rows + (1 if i < n % rows else 0) for i in range(rows)]


def _spread(n, width, pad):
    return [round(pad + (width - 2 * pad) * (2 * i + 1) / (2 * n)) for i in range(n)]


def scene(name, title, intro, actors=(), cells=(), steps=(), links=()):
    cells = list(cells)
    texts = [cells[i] for i in range(len(cells))]
    for s in steps:
        for i, x in s["put"].items():
            texts.append(x)
    els, y, ny = [], 20, 14
    if actors:
        wx = _spread(len(actors), WIDE, 20)
        nx, k = [], 0
        for j, m in enumerate(_rows(len(actors), 3)):
            for x in _spread(m, NARROW, 4):
                nx.append((x, ny + 32 + 92 * j))
            k = j + 1
        for (id, icon, label), x, (u, v) in zip(actors, wx, nx):
            els.append({"id": id, "type": "icon", "icon": icon, "label": label, "cx": x, "cy": y + 36, "r": 27, "narrow": {"cx": u, "cy": v, "r": 23}})
        for i, (a, b, *label) in enumerate(links):
            assert len(actors) <= 3, f"{name}: links need three actors or fewer"
            els.append({"id": f"link{i}", "type": "arrow", "from": a, "to": b, "tone": "ink", **({"label": label[0]} if label else {})})
        y, ny = y + 112, ny + 92 * k + 10
    if cells:
        cw = max(36, 14 + 9 * max(len(x) for x in texts))
        def grid(width, top):
            per = max(1, (width - 16) // (cw + 6))
            out, i, r = [], 0, 0
            for m in _rows(len(cells), per):
                x0 = (width - m * cw - (m - 1) * 6) / 2
                for c in range(m):
                    out.append((round(x0 + c * (cw + 6)), top + 44 * r))
                r += 1
            return out, top + 44 * r
        w, y = grid(WIDE, y)
        n, ny = grid(NARROW, ny)
        for i, x in enumerate(cells):
            els.append({"id": f"c{i}", "type": "box", "x": w[i][0], "y": w[i][1], "w": cw, "h": 38, "label": x, "size": 15, "narrow": {"x": n[i][0], "y": n[i][1]}})
    if any(s["t"] for s in steps):
        els.append({"id": "line", "type": "text", "text": "", "size": 15, "anchor": "middle", "x": WIDE // 2, "y": y + 26, "narrow": {"x": NARROW // 2, "y": ny + 24}})
        y, ny = y + 32, ny + 30
    els.append({"id": "say", "type": "text", "text": "", "size": 15, "weight": "bold", "anchor": "middle", "x": WIDE // 2, "y": y + 30, "narrow": {"x": NARROW // 2, "y": ny + 28}})
    kinds = {e["id"]: e["type"] for e in els}
    look = {id: ("ink", False) for id in kinds if kinds[id] in ("icon", "box")}
    text = {e["id"]: e.get("label", e.get("text")) for e in els}
    out = []
    for s in steps:
        assert len(s["caption"]) <= 400, f"{name}: a caption of {len(s['caption'])}"
        assert len(s["say"]) <= 40 and len(s["t"] or "") <= 44, f"{name}: a line too long for a phone: {s['say']} / {s['t']}"
        # The site draws success quietly ("settled"). Where nothing else is current, it is the point of the step: draw it as current.
        s = {**s, **{k: {i: "accent" if tone == "success" and "accent" not in s[k].values() else tone for i, tone in s[k].items()} for k in ("mark", "at")}}
        want = {id: (s["mark"].get(id, "ink"), id in s["hide"]) for id in look}
        for i, tone in s["at"].items():
            want[f"c{i % len(cells)}"] = (tone, want[f"c{i % len(cells)}"][1])
        assert set(s["mark"]) | set(s["names"]) | s["hide"] <= set(kinds), f"{name}: no such actor in {s['caption'][:30]}"
        words = {**s["names"], **{f"c{i}": x for i, x in s["put"].items()}, "say": s["say"]}
        if s["t"] is not None and "line" in kinds:
            words["line"] = s["t"]
        said = [s["names"].get(id, text[id]) for id, *_ in actors]
        for one, two in zip(said, said[1:]) if len(actors) == 3 else ():
            assert len(one) + len(two) <= 22, f"{name}: labels touch on a phone: {one} / {two}"
        patches = []
        for id in kinds:
            d = {}
            if id in want and want[id] != look[id]:
                tone, off = want[id]
                assert tone == "ink" or tone in TONES, tone
                if tone != look[id][0]:
                    d.update(tone=tone, fill="none" if tone in ("ink", "muted") else tone)
                if off != look[id][1]:
                    d["hidden"] = off
                look[id] = want[id]
            if id in words and words[id] != text[id]:
                d["text" if kinds[id] == "text" else "label"] = words[id]
                text[id] = words[id]
            if d:
                patches.append({"id": id, "set": d})
        out.append({"caption": s["caption"], "patches": patches})
    assert len(intro) <= 400
    spec = {"version": 1, "title": title, "width": WIDE, "height": y + 48, "narrow": {"width": NARROW, "height": ny + 46, "below": 560}, "intro": intro, "elements": els, "steps": out}
    path = VIZ / f"{name}.json"
    new = json.dumps(spec, indent=1, ensure_ascii=False) + "\n"
    if path.exists() and path.read_text() == new:
        return
    assert "--write" in sys.argv, f"{path.name} is stale or missing: run this file again with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(new)
