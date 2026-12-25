"""The everyday situations Chapter 12 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch12_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402

# The lesson's three lines, walked backwards: remove the write, add the reads.
need, seen = set(), []
for write, reads in [(None, "ua"), ("u", "t"), ("t", "ab")]:
    need = (need - {write}) | set(reads)
    seen.append(set(need))
assert seen == [set("ua"), set("at"), set("ab")]


def desk():
    s = Story("cd-story-desk", "Keep it or throw it away?",
              "Two notes lie on your desk, and there is room for only a few. The day may go on in two ways.", 340, 420)
    s.row(60, 55, ("x", "notebook", "note x"), ("y", "notebook", "note y"), wide=(140, 500), narrow=(60, 280))
    s.row(160, 160, ("l", None, "way A: office"), ("r", None, "way B: gym"), h=46, size=14)
    s.row(220, 222, ("ll", None, "reads x"), ("rr", None, "writes a new y"), h=46, size=14)
    s.say(312, 375)
    s.step("May you throw them away? That depends on what comes later, and you do not know yet which way the day goes.",
           x="warning", y="warning", say="Ask the future")
    s.step("So ask both ways. In the office somebody will read note x.", l="accent", ll="accent", y="ink", x="accent", say="Way A needs x")
    s.step("At the gym nobody reads x. But one way that needs it is enough. Keep x: it is live.",
           l="ink", ll="ink", r="accent", x="info", say="One reader is enough: x is live")
    s.step("Now y. Way A never looks at it. Way B writes a new y before anybody reads the old one.",
           rr="accent", y="warning", say="y: overwritten before it is read")
    s.step("So nobody will ever read this y. It is dead, and its place is free.",
           r="ink", rr="ink", y="muted", say="No reader on any way: y is dead")
    s.save()


def dinner():
    s = Story("cd-story-dinner", "Is dinner surely ready?",
              "You come home late. Before you, either Asha or Ben came home. You do not know which.", 340, 420)
    s.row(55, 50, ("a", "user", "Asha"), ("b", "user", "Ben"))
    s.row(145, 140, ("wa", None, "cooks"), ("wb", None, "cooks"), h=46, size=15)
    s.icon("me", "user", (320, 215), (170, 215), "You")
    s.arrow("ea", "wa", "me")
    s.arrow("eb", "wb", "me")
    s.text("q", (320, 285), (170, 290), "Do I have to cook?", size=14)
    s.say(318, 375)
    s.step("Both always cook when they come home. Whoever it was, dinner is ready.",
           wa="accent", wb="accent", me="accent", say="Ready on both ways: do not cook")
    s.step("Now Ben goes to bed without cooking. If it was Asha, there is dinner. If it was Ben, there is none.",
           wb={"label": "sleeps", "tone": "danger", "fill": "danger"}, me="warning", say="Only one way has it")
    s.step("You cannot rely on it. One way without dinner is enough, and you must be ready to cook.",
           q="Yes, to be safe", me="danger", say="Not on every way: cook again")
    s.step("The same happens if Ben cooks and then eats everything. It was made, but it is not there any more. In a program: an operand was changed.",
           wb={"label": "cooks, eats it all"}, say="Made, but spoilt")
    s.step("An expression is available only if every way has calculated it and nothing spoilt it afterwards. Then the compiler saves the work.",
           a={"label": "Block 2"}, b={"label": "Block 3"}, me={"label": "Block 4", "tone": "info", "fill": "info"}, wa={"label": "t = g * k", "tone": "info", "fill": "info"}, wb={"label": "t = g * k", "tone": "info", "fill": "info"},
           q="g * k need not be calculated", say="Every way, and still good")
    s.save()


def report():
    s = Story("cd-story-report", "Who wrote this number?",
              "A report shows x. Asha wrote it first. Sometimes Ben changes it before the boss reads it.", 330, 410)
    s.row(60, 55, ("a", "user", "Asha"), ("b", "user", "Ben"), ("c", "user", "Boss"))
    s.row(150, 150, ("wa", None, "x = 1"), ("wb", None, "x = 2"), ("rc", None, "reads x"), h=46, size=15)
    s.box("w", (120, 215, 400, 44), (14, 225, 312, 46), "x comes from: ?", size=15)
    s.say(300, 365)
    s.step("The boss sees a number and wonders where it comes from.", c="warning", rc="warning", say="Who wrote x?")
    s.step("On days when Ben does nothing, Asha's number arrives unchanged.",
           c="ink", rc="accent", a="accent", wa="accent", b="muted", wb="muted", w="x comes from: Asha", say="Asha's x reaches the boss")
    s.step("On other days Ben writes a new one. Asha's number ends there, and Ben's goes on.",
           a="muted", wa="muted", b="accent", wb="accent", w="x comes from: Ben", say="A new write stops the old one")
    s.step("The compiler does not know which day it is. So it keeps both as possible sources.",
           a="ink", wa="info", b="ink", wb="info", w="x comes from: Asha or Ben", say="Two definitions reach the reader")
    s.step("One says 1, the other 2, so x is no constant. Had both written 1, the reader could use 1 without looking.",
           w={"label": "1 or 2: not a constant", "tone": "warning", "fill": "warning"}, say="Do all sources agree?")
    s.save()


SCENES = [desk, dinner, report]

if __name__ == "__main__":
    run_all(*SCENES)
