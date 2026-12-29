"""Figure files that are written by program, so that a lesson, its checks and its figures use one set of numbers.

    from _figs import Figures
    FIGS = Figures("07")
    FIGS.add("follow", "dependencies/closure", "Does AC → E follow?", "The hint.", schema="ABCDE", fds="A -> B", **{"from": "AC"})
    FIGS["follow"]["schema"]                 # the same data, for a check
    if __name__ == "__main__": FIGS.write()  # writes machines/dbms-07-follow.json
"""
import json
import os

from dbmslib import ROOT

DIR = os.path.join(ROOT, "content/gate-notes/dbms/machines")


class Figures(dict):
    def __init__(self, chapter):
        super().__init__()
        self.chapter, self.files = chapter, {}

    def add(self, name, view, title, hint=None, wide=False, rest=False, **data):
        """data may use from_ for "from", which is a word of Python."""
        data = {k.rstrip("_"): v for k, v in data.items()}
        assert name not in self, f"{name} is there twice"
        self[name] = data
        self.files[name] = {"kind": "database", "view": view, "title": title, **({"hint": hint} if hint else {}), **({"wide": True} if wide else {}), **({"rest": "last"} if rest else {}), "data": data}

    def scene(self, name, title, acts, hint=None):
        """A big scene: figures of this chapter one after another."""
        self.files[name] = {"kind": "database", "title": title, **({"hint": hint} if hint else {}), "acts": [f"dbms-{self.chapter}-{a}" for a in acts]}

    def _text(self, name):
        return json.dumps(self.files[name], indent=2, ensure_ascii=False) + "\n"

    def write(self):
        for name in self.files:
            with open(os.path.join(DIR, f"dbms-{self.chapter}-{name}.json"), "w", encoding="utf-8") as f:
                f.write(self._text(name))
        print(f"{len(self.files)} figure files of chapter {self.chapter} written")

    def check(self):
        """The files say what the program says: call it in chNN_lessons.py."""
        for name in self.files:
            with open(os.path.join(DIR, f"dbms-{self.chapter}-{name}.json"), encoding="utf-8") as f:
                assert f.read() == self._text(name), f"{name}: run `python3 _figs{self.chapter}.py`, the file was changed by hand"
