"""Chapters 3 and 5: sets inside sets, claims, lists; and the figure files, written from _figs03.py and _figs05.py. Never edit dm/machines/dm-03-*.json or dm-05-*.json by hand.

    FIGS = Figures("03"); FIGS.add("boxes", "sets/boxes", "Title", "hint", "last", sets=[...], tests=[...])
"""
import json
import os

from dmlib import ROOT

OUT = os.path.join(ROOT, "content/gate-notes/dm/machines")


class Figures(dict):
    def __init__(self, chapter):
        self.chapter = chapter

    def add(self, name, view, title, hint=None, rest=None, /, **data):
        assert name not in self, name
        self[name] = {"kind": "discrete", "view": view, "title": title, **({"hint": hint} if hint else {}), **({"rest": rest} if rest else {}), "data": data}

    def path(self, name):
        return os.path.join(OUT, f"dm-{self.chapter}-{name}.json")

    def there(self):
        return {f for f in os.listdir(OUT) if f.startswith(f"dm-{self.chapter}-")}

    def write(self):
        for f in self.there() - {os.path.basename(self.path(n)) for n in self}:
            os.remove(os.path.join(OUT, f))
        for name, spec in self.items():
            with open(self.path(name), "w", encoding="utf-8") as f:
                f.write(json.dumps(spec, ensure_ascii=False, indent=2) + "\n")
        print(f"{len(self)} figures written")

    def check(self, folder):
        """The files are what the script writes, no other file is there, and every one is shown in the lessons."""
        for name, spec in self.items():
            with open(self.path(name), encoding="utf-8") as f:
                assert json.load(f) == spec, f"dm-{self.chapter}-{name}.json was changed by hand"
        assert self.there() == {os.path.basename(self.path(n)) for n in self}, self.there()
        lessons = os.path.join(ROOT, "content/gate-notes/dm", folder)
        text = "".join(open(os.path.join(lessons, f), encoding="utf-8").read() for f in os.listdir(lessons) if f.endswith(".md"))
        unused = [n for n in self if f'spec="dm-{self.chapter}-{n}"' not in text]
        assert not unused, f"no lesson shows {unused}"
