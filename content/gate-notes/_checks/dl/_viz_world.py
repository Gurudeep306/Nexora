"""The real-world scene that opens each Digital Logic lesson (docs/teaching/FLOW.md §5): the problem the
lesson answers, seen on something familiar, before any notation. One scene per lesson, `world-…`.

Same drawing class, merging and layout self-check as the other scenes (`_viz_ch5`): every scene is drawn
for the wide canvas and for a phone, with identical captions. Every number shown is computed here.

    python3 content/gate-notes/_checks/dl/_viz_world.py            # write all of them
    python3 content/gate-notes/_checks/dl/_viz_world.py world-x    # write one
"""
import importlib
import json
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _viz_ch1_fp import VIZ_DIR, tidy  # noqa: E402
import _viz_ch5 as base  # noqa: E402
from _viz_ch5 import S as Drawing, check_layout, merge  # noqa: E402

_bbox = base.bbox


def bbox(e):
    """The Chapter 5 layout check, taught the `icon` element (the tile and the name under it)."""
    if e["type"] != "icon":
        return _bbox(e)
    tail = e.get("size", 13) * 1.5 if e.get("label") else 0
    half = max(e["r"], len(e.get("label", "")) * e.get("size", 13) * 0.28)
    return (e["cx"] - half, e["cy"] - e["r"], e["cx"] + half, e["cy"] + e["r"] + tail)


base.bbox = bbox


ICONS_TS = pathlib.Path(__file__).resolve().parents[4] / "client/src/viz/icons.ts"
ICONS = set(re.findall(r"\b(\w+): [A-Z]", ICONS_TS.read_text().split("VIZ_ICON:")[1]))


class S(Drawing):
    def icon(self, id, cx, cy, r, icon, label=None, size=None, **kw):
        assert icon in ICONS, f"{id}: no icon called {icon!r}"
        if label is not None:
            kw["label"] = label
            kw["size"] = size or self.v(14, 13)
        return self.add(id=id, type="icon", cx=cx, cy=cy, r=r, icon=icon, **kw)

SPECS = {}


def scene(fn):
    name = "world-" + fn.__name__.replace("_", "-")

    def build():
        s = merge(fn(S("wide")), fn(S("narrow")))
        check_layout(name, s)
        return s

    assert name not in SPECS, name
    SPECS[name] = build
    return fn


def show(*ids):
    return [(i, {"hidden": False}) for i in ids]


def hide(*ids):
    return [(i, {"hidden": True}) for i in ids]


def paint(tone, *ids, fill=True):
    """Give shapes a tone (and the matching soft fill)."""
    return [(i, {"tone": tone, "fill": tone if fill else "none"}) for i in ids]


def tint(tone, *ids):
    """Give texts and lines a tone."""
    return [(i, {"tone": tone}) for i in ids]


def say(i, text, tone=None):
    """Change a text. The line under the drawing ("note") goes back to quiet unless a tone is given."""
    if i == "note" and not tone:
        tone = "muted"
    return [(i, {"text": text, **({"tone": tone} if tone else {})})]


def put(i, label, tone=None):
    return [(i, {"label": label, **({"tone": tone, "fill": tone} if tone else {})})]


def dump(s):
    return tidy(json.dumps(s, ensure_ascii=False, indent=1)) + "\n"


def build_all():
    for ch in range(1, 8):
        if (pathlib.Path(__file__).parent / f"_viz_world_ch{ch}.py").exists():
            importlib.import_module(f"_viz_world_ch{ch}")
    return SPECS


if __name__ == "__main__":
    # Run as a script, this file is `__main__`; the chapter files register with the imported module.
    import _viz_world as world

    only = sys.argv[1:]
    for name, build in world.build_all().items():
        if only and name not in only:
            continue
        try:
            sp = build()
        except AssertionError as e:
            print(f"✗ {e}")
            continue
        (VIZ_DIR / f"{name}.json").write_text(dump(sp))
        print(f"wrote viz/{name}.json ({len(sp['steps'])} steps)")
