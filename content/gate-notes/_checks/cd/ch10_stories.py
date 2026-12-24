"""The everyday situations Chapter 10 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch10_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402


def car():
    s = Story("cd-story-car", "Which car is “the car”?",
              "Ravi's family has a red car. Tonight Ravi visits Mira, whose family has a blue one. Ravi says: wash the car.", 340, 400)
    s.row(60, 55, ("h", "building", "Ravi's home"), ("m", "building", "Mira's home"))
    s.row(160, 155, ("c1", "car", "red"), ("c2", "car", "blue"))
    s.icon("r", "user", (320, 110), (170, 105), "Ravi")
    s.arrow("s", "r", "c1", hidden=True)
    s.arrow("d", "r", "c2", hidden=True)
    s.box("q", (150, 235, 340, 44), (14, 245, 312, 48), "“wash the car”", size=16)
    s.say(312, 360)
    s.step("Ravi owns no car. So the word must mean a car from somewhere further out. But from where?",
           r="accent", q="warning", say="No car in Ravi's own hands")
    s.step("First rule: ask where Ravi comes from. The word was learned at home, so it means the red car, today and always.",
           s="on", h="accent", c1="accent", q="ink", say="Static: where it was written")
    s.step("Second rule: ask where Ravi is now. Tonight it means the blue car, tomorrow perhaps another one.",
           s="off", d="on", h="ink", c1="ink", m="accent", c2="accent", say="Dynamic: where it was called")
    s.step("In a program Ravi is a function that uses x without declaring it. Home is the text around it, the visit is the call.",
           d="off", r={"label": "show()"}, h={"label": "Text around"}, m={"label": "Caller", "tone": "ink", "fill": "none"}, c1={"label": "x = 1"},
           c2={"label": "x = 2", "tone": "ink", "fill": "none"}, q="print(x)", say="Same question, in a program")
    s.step("With static scope the program prints 1, with dynamic scope 2. Most languages chose static, because then the text alone tells the meaning.",
           s="on", h="accent", c1="accent", q={"label": "static prints 1, dynamic prints 2", "tone": "info", "fill": "info"}, say="Most languages: static")
    s.save()


def essay():
    s = Story("cd-story-essay", "Three ways to give away an essay",
              "Your essay has one mistake. A friend offers to correct it. What does your own essay look like afterwards?", 340, 420)
    s.row(60, 55, ("me", "user", "You"), ("fr", "user", "Friend"))
    s.row(150, 150, ("e", "file", "your essay"), ("c", "copy", "the copy"), hidden=("c",))
    s.arrow("ln", "fr", "e", hidden=True)
    s.arrow("bk", "c", "e", hidden=True)
    s.box("st", (120, 220, 400, 46), (14, 240, 312, 48), "your essay: 1 mistake", size=15)
    s.say(305, 375)
    s.step("First way: you hand over a photocopy. The friend corrects the copy. Yours still has the mistake.",
           c="accent", fr="accent", st="danger", say="By value: a copy")
    s.step("Second way: you share the document itself. The friend writes into yours, and you see each change at once.",
           c="off", ln="on", e="accent", st={"label": "corrected, already during the work", "tone": "accent", "fill": "accent"}, say="By reference: the original")
    s.step("Third way: a copy again. As long as the friend works, your essay stays as it was.",
           ln="off", c="accent", e="ink", st={"label": "your essay: still 1 mistake", "tone": "warning", "fill": "warning"}, say="Value-result: first a copy")
    s.step("In the evening the finished copy replaces yours. The end is the same as in the second way, only later.",
           bk="on", e="accent", st={"label": "corrected, at the end", "tone": "accent", "fill": "accent"}, say="Value-result: then back")
    s.step("So always ask two things: is there a copy, and does it come back? The answers tell you what happens to the caller's variable.",
           bk="off", e="info", c="info", st={"label": "a copy? does it come back?", "tone": "ink", "fill": "none"}, say="Two questions decide")
    s.save()


SCENES = [car, essay]

if __name__ == "__main__":
    run_all(*SCENES)
