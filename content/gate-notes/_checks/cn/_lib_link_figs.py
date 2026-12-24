"""Writes the figure files of chapters 2 and 3 (framing, errors, flow control) from _figs02.py and _figs03.py."""
import json
import os

from cnlib import ROOT

OUT = os.path.join(ROOT, "content/gate-notes/cn/machines")


class Figures(dict):
    def __init__(self, chapter):
        super().__init__()
        self.chapter = chapter

    def add(self, name, view, title, hint=None, /, **data):
        assert name not in self, name
        self[name] = {"kind": "network", "view": view, "title": title, **({"hint": hint} if hint else {}), "data": data}

    def chain(self, name, title, acts, hint=None):
        """A big scene: a file that plays other figures one after the other."""
        assert all(a in self and len(self[a]["title"]) <= 28 for a in acts), acts
        self[name] = {"kind": "network", "title": title, **({"hint": hint} if hint else {}), "acts": [f"cn-{self.chapter}-{a}" for a in acts]}

    def files(self):
        if not os.path.isdir(OUT):
            return set()
        own = {os.path.basename(self.path(n)) for n in self}
        story = f"cn-{self.chapter}-story-"  # view story/tell: some are written by hand in their own files
        return {f for f in os.listdir(OUT) if f.startswith(f"cn-{self.chapter}-") and (f in own or not f.startswith(story))}

    def path(self, name):
        return os.path.join(OUT, f"cn-{self.chapter}-{name}.json")

    def write(self):
        os.makedirs(OUT, exist_ok=True)
        for f in self.files():
            os.remove(os.path.join(OUT, f))
        for name, spec in self.items():
            with open(self.path(name), "w", encoding="utf-8") as f:
                f.write(json.dumps(spec, ensure_ascii=False, indent=2) + "\n")
        print(f"{len(self)} figures written")

    def check(self):
        """The files are what the script writes, and no other file is there."""
        for name, spec in self.items():
            with open(self.path(name), encoding="utf-8") as f:
                assert json.load(f) == spec, f"cn-{self.chapter}-{name}.json was changed by hand"
        assert self.files() == {os.path.basename(self.path(n)) for n in self}
