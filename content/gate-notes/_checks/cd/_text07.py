"""Chapter 7 as it is printed: its blocks, the rules written in them, its practice questions and its past questions.

The checks take the rules from the text itself, so a rule or an answer changed in the text alone is noticed.
"""
import glob
import json
import os
import re

from cdlib import ROOT

FOLDER = "07-syntax-directed-translation"
HOME = os.path.join(ROOT, "content/gate-notes/cd", FOLDER)
TEXT = {os.path.basename(f)[3:-3]: open(f, encoding="utf-8").read() for f in sorted(glob.glob(os.path.join(HOME, "*.md")))}
PRACTICE = {q["id"][9:]: q for q in json.load(open(os.path.join(HOME, "practice.json"), encoding="utf-8"))}
RULE = r"[A-Z]\w*'? → "


def block(name):
    """The text of the block with this id, from its opening line to its own closing line."""
    whole = "\n".join(TEXT.values())
    m = re.search(rf"(?ms)^(:+)\w+\{{[^}}\n]*#{re.escape(name)}[ }}][^\n]*\n(.*?)^\1\n", whole + "\n")
    assert m, f"no block {name}"
    return m[2]


def says(name, *parts):
    """The block holds each of these pieces of text."""
    text = " ".join(block(name).split())
    for p in parts:
        assert str(p) in text, f"{name} does not say {p!r}"


def answer(name):
    return " ".join(re.search(r"(?s):::answer\n(.*?)\n:::", block(name))[1].split())


def rules(text):
    """Every grammar rule written in code, in order. A side with several alternatives must be written out."""
    out = []
    for part in re.findall(r"(?s)```\n?(.*?)```|`([^`\n]*→[^`\n]*)`", text):
        for line in "".join(part).split("\n"):
            at = [m.start() for m in re.finditer(rf"(?:(?<=^)|(?<=\s))(?={RULE})", line)]
            out += [re.sub(r"\s+", " ", line[a:b]).strip() for a, b in zip(at, [*at[1:], None])]
    return out


def question(k):
    return PRACTICE[k]["text"]


def options(k):
    return {o["l"]: o["t"].strip("`") for o in PRACTICE[k]["options"]}


def past():
    bank = json.load(open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8"))["questions"]
    ids = set(re.findall(r':::pyq\{id="([^"]+)"', "\n".join(TEXT.values())))
    return {q["id"]: q for q in bank if q["id"] in ids}
