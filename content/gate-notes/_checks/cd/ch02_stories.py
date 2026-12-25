"""The everyday situations Chapter 2 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch02_stories.py --write   # regenerate
"""
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402

LINE = "if(count<10)"
WORDS = re.findall(r"[a-z]+|\d+|[()<]", LINE)
assert len(LINE) == 12 and WORDS == ["if", "(", "count", "<", "10", ")"]


def cut():
    s = Story("cd-story-cut", "One row of characters, no words",
              "This is what the file holds: 12 characters in a row. The scanner reads them for the parser.", 330, 400)
    for i, c in enumerate(LINE):
        s.box(f"c{i}", (56 + 44 * i, 110, 40, 44), (12 + 53 * (i % 6), 100 + 50 * (i // 6), 48, 44), c, mono=True, size=16)
    s.icon("sc", "search", (80, 50), (50, 45), "Scanner")
    s.icon("pa", "layers", (560, 50), (290, 45), "Parser")
    kinds = ["if", "(", "id", "<", "num", ")"]
    for i, k in enumerate(kinds):
        s.box(f"k{i}", (50 + 92 * i, 210, 82, 46), (12 + 53 * i, 250, 48, 46), k, mono=True, size=15, hidden=True)
    s.say(305, 365)

    def group(k, tone):
        out, at = {}, 0
        for i, w in enumerate(WORDS):
            for _ in w:
                if i == k:
                    out[f"c{at}"] = tone
                elif i < k:
                    out[f"c{at}"] = "muted"
                at += 1
        return out
    s.step("Give the parser single letters, and it must think about i, f, blanks and comments. Its rules speak about names and numbers instead.",
           pa="danger", say="Letters are too small")
    s.step("So the scanner reads first. i and f belong together. A bracket can never be part of a word, so the word ends here.",
           pa="ink", sc="accent", **group(0, "accent"), k0="accent", say="First word: if")
    s.step("The bracket stands alone. No longer word begins with it.", **group(1, "accent"), k0="ink", k1="accent", say="Second word: (")
    s.step("c, o, u, n, t: five letters, one thing. The parser gets only the kind: id, a name. The symbol table keeps which name it was.",
           **group(2, "accent"), k1="ink", k2="accent", say="Five letters, one name")
    s.step("After < the scanner peeks at the next character. An = would make it <=. It is a 1, so the word is only <.",
           **group(3, "warning"), k2="ink", k3="warning", say="Peek once, then decide")
    s.step("1 and 0 make one number, and the last bracket stands alone. 12 characters have become 6 tokens.",
           **{**group(5, "accent"), "c9": "accent", "c10": "accent"}, k3="ink", k4="accent", k5="accent", pa="accent", say="12 characters, 6 tokens")
    s.save()


def race():
    s = Story("cd-story-race", "Three rules race for one word",
              "The input is iffy, then a blank. Three rules start together at the first letter. Each runs as long as the text still fits.", 340, 410)
    for i, c in enumerate(["i", "f", "f", "y", "␣"]):
        s.box(f"c{i}", (185 + 56 * i, 25, 50, 48), (34 + 56 * i, 20, 50, 48), c, mono=True, size=18)
    for j, (k, l) in enumerate([("kw", "keyword: if"), ("nm", "name: letter, then letters or digits"), ("nu", "number: digits")]):
        s.box(k, (30, 100 + 58 * j, 330, 46), (12, 95 + 70 * j, 316, 38), l, size=14)
        s.text(f"t{j}", (490, 128 + 58 * j), (170, 151 + 70 * j), "", size=14)
    s.say(315, 375)
    s.step("Letter i. The number rule is out at once: i is no digit. The name rule already has a whole match.",
           c0="accent", nu="muted", t2="out", nm="accent", t1="match: i", t0="still possible", say="Read i")
    s.step("Letter f. Now the keyword rule matches too, with the same two letters.",
           c1="accent", kw="accent", t0="match: if", t1="match: if", say="Read if: two matches")
    s.step("Stop here and call it a keyword? That would be too early. Nobody knows yet whether the word goes on.",
           c2="warning", say="Do not stop at the first match")
    s.step("Another f. The keyword rule is out. The name rule goes on alone.",
           c2="accent", kw="muted", t0="out", t1="match: iff", say="Read iff")
    s.step("Letter y, still a name.", c3="accent", t1="match: iffy", say="Read iffy")
    s.step("The blank fits no rule. All are out, so the word ends at the last whole match.",
           c4="danger", nm="ink", t1="out", say="Nobody runs any more")
    s.step("The token is the name iffy, 4 letters long. The blank was only looked at. The scanner starts again from there.",
           c4="ink", nm="accent", t1="winner: iffy", say="The longest match wins")
    s.save()


SCENES = [cut, race]

if __name__ == "__main__":
    run_all(*SCENES)
