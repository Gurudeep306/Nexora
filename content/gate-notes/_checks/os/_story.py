"""Story scenes: the real situation a lesson starts from, drawn with pictures of
real things (the viz `icon` element). One short script gives both canvases.

    s = Story("os-story-files", "Two print jobs, one printer", "What you see first.", 300, 420)
    s.icon("pr", "printer", (320, 150), (170, 200), "Printer")
    s.step("What happens and why.", pr="accent")

A place is (x, y) on the 640-wide canvas and (x, y) on the 340-wide one. An
element made with moves=True exists once per canvas, so step(...) can move it
with at=((x, y), (x, y)).
"""
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import save_viz  # noqa: E402

TONES = {"accent", "success", "danger", "warning", "info", "muted"}


class Story:
    def __init__(self, name, title, intro, h, nh):
        self.name = name
        self.spec = {"version": 1, "title": title, "width": 640, "height": h,
                     "narrow": {"width": 340, "height": nh, "below": 560}, "intro": intro, "elements": [], "steps": []}
        self.movers = set()

    def _add(self, wide, narrow, moves=False, hidden=False, tone=None, **kw):
        base = {k: v for k, v in kw.items() if v is not None}
        if hidden:
            base["hidden"] = True
        if tone:
            base.update(self._tone(tone, base["type"]))
        els = self.spec["elements"]
        if moves:
            self.movers.add(base["id"])
            els.append({**base, "id": base["id"] + "-w", **wide, "only": "wide"})
            els.append({**base, "id": base["id"] + "-n", **narrow, "only": "narrow"})
        else:
            over = {k: v for k, v in narrow.items() if wide.get(k) != v}
            els.append({**base, **wide, **({"narrow": over} if over else {})})

    @staticmethod
    def _tone(t, kind=None):
        if kind in ("text", "arrow", "line"):
            return {"tone": t}
        return {"tone": t, "fill": "none" if t in ("ink", "muted") else t}

    def icon(self, id, icon, w, n, label=None, r=26, nr=None, **kw):
        self._add({"cx": w[0], "cy": w[1], "r": r}, {"cx": n[0], "cy": n[1], "r": nr or r}, type="icon", id=id, icon=icon, label=label, **kw)

    def box(self, id, w, n, label=None, size=13, **kw):
        self._add(dict(zip("xywh", w)), dict(zip("xywh", n)), type="box", id=id, label=label, size=size, **kw)

    def text(self, id, w, n, text, size=14, anchor="middle", nanchor=None, **kw):
        self._add({"x": w[0], "y": w[1], "anchor": anchor}, {"x": n[0], "y": n[1], "anchor": nanchor or anchor}, type="text", id=id, text=text, size=size, **kw)

    def arrow(self, id, a, b, label=None, curve=None, **kw):
        self._add({"from": a, "to": b}, {}, type="arrow", id=id, label=label, curve=curve, **kw)

    def raw(self, el, narrow=None):
        self.spec["elements"].append({**el, **({"narrow": narrow} if narrow else {})})

    def kind(self, id):
        return next(e["type"] for e in self.spec["elements"] if e["id"] in (id, id + "-w"))

    def step(self, caption, **sets):
        patches = []
        for id, v in sets.items():
            id = id.replace("_", "-")
            d = {}
            for x in (v if isinstance(v, (list, tuple)) else [v]):
                if isinstance(x, dict):
                    d.update(x)
                elif x in TONES or x == "ink":
                    d.update(self._tone(x, self.kind(id)))
                elif x == "on":
                    d["hidden"] = False
                elif x == "off":
                    d["hidden"] = True
                else:
                    d["text" if self.kind(id) == "text" else "label"] = x
            if v != "off" and any(e.get("hidden") for e in self.spec["elements"] if e["id"] in (id, id + "-w")):
                d.setdefault("hidden", False)  # colouring or naming a hidden thing shows it
            at = d.pop("at", None)
            keys = ("x", "y") if self.kind(id) in ("box", "text") else ("cx", "cy")
            if id in self.movers:
                for i, tail in enumerate(("-w", "-n")):
                    patches.append({"id": id + tail, "set": {**d, **(dict(zip(keys, at[i])) if at else {})}})
            else:
                assert at is None, f"{id} does not move (moves=True)"
                patches.append({"id": id, "set": d})
        self.spec["steps"].append({"caption": caption, "patches": patches})

    def save(self):
        ids = [e["id"] for e in self.spec["elements"]]
        assert len(ids) == len(set(ids)), "duplicate id"
        for c in [self.spec["intro"], *[s["caption"] for s in self.spec["steps"]]]:
            assert len(c) <= 400, f"{self.name}: caption of {len(c)}"
        save_viz(self.name, self.spec)
