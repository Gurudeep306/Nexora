"""Story scenes for Compiler Design: the everyday situation a lesson starts from.

The drawing script is the one of the Operating Systems course (`_checks/os/_story.py`); here it writes to
`cd/viz/` and gets `row`, which spreads pictures and boxes evenly over both canvases.

    s = Story("cd-story-name", "Title", "What you see first.", 300, 340)
    s.row(60, 60, ("me", "user", "You"), ("w", None, "a box"))
    s.say(280, 320)
    s.step("What happens and why.", me="accent", say="Short words")
    s.save()
"""
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "os"))
from _story import Story as _Base  # noqa: E402
from schedlib import tidy  # noqa: E402

VIZ = HERE.parents[1] / "cd" / "viz"


class Story(_Base):
    @staticmethod
    def _tone(t, kind=None):
        # The drawing library shows "success" as finished and faded; an ending that should be seen is "info".
        return _Base._tone("info" if t == "success" else t, kind)

    def row(self, y, ny, *items, h=46, r=26, hidden=(), wide=(20, 620), narrow=(8, 332), size=14, **tones):
        """Items (id, icon or None for a box, label), side by side at height y (wide) and ny (narrow)."""
        n = len(items)
        w, nw = (wide[1] - wide[0]) / n, (narrow[1] - narrow[0]) / n
        for i, (id, icon, label) in enumerate(items):
            cx, nx = round(wide[0] + w * (i + .5)), round(narrow[0] + nw * (i + .5))
            kw = {"hidden": hidden is True or id in hidden, "tone": tones.get(id.replace("-", "_"))}
            if icon:
                self.icon(id, icon, (cx, y), (nx, ny), label, r=r, nr=min(r, 24), **kw)
            else:
                bw, nbw = round(min(w - 14, 210)), round(min(nw - 8, 200))
                self.box(id, (cx - bw // 2, y - h // 2, bw, h), (nx - nbw // 2, ny - h // 2, nbw, h), label, size=size, **kw)

    def say(self, y, ny):
        self.text("say", (320, y), (170, ny), "", size=15, weight="bold")

    def links(self, *pairs, hidden=True, **kw):
        """Arrows a-b, named a-b (in step: a_b="on")."""
        for a, b in pairs:
            self.arrow(f"{a}-{b}", a, b, hidden=hidden, **kw)

    def save(self):
        ids = [e["id"] for e in self.spec["elements"]]
        assert len(ids) == len(set(ids)), "duplicate id"
        for c in [self.spec["intro"], *[s["caption"] for s in self.spec["steps"]]]:
            assert len(c) <= 400, f"{self.name}: caption of {len(c)}"
        text = tidy(json.dumps(self.spec, indent=1, ensure_ascii=False)) + "\n"
        path = VIZ / f"{self.name}.json"
        if path.exists() and path.read_text() == text:
            return
        assert "--write" in sys.argv, f"{path.name} is stale or missing: run this file again with --write"
        VIZ.mkdir(parents=True, exist_ok=True)
        path.write_text(text)


def run(*scenes):
    for f in scenes:
        f()
    print(f"{len(scenes)} story scenes current")
