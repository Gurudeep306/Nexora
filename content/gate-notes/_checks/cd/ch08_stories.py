"""The everyday situations Chapter 8 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch08_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402

assert (2 + 3) * 4 == 20 and (2 + 3) * (9 - 5) == 20
i = 2
while i < 3:
    i = i + 1
assert i == 3


def plan():
    s = Story("cd-story-plan", "Tell a friend how to calculate",
              "The task is (2 + 3) * 4. Your friend has a pile of cards and follows short orders, one after the other.", 340, 410)
    s.row(55, 50, ("o0", None, "2"), ("o1", None, "3"), ("o2", None, "+"), ("o3", None, "4"), ("o4", None, "*"), h=44, size=18)
    s.icon("me", "user", (75, 170), (50, 165), "Friend")
    s.text("pl", (260, 135), (215, 115), "pile of cards", size=13)
    s.box("c1", (190, 215, 140, 42), (140, 215, 150, 40), "", size=18, hidden=True)
    s.box("c2", (190, 165, 140, 42), (140, 168, 150, 40), "", size=18, hidden=True)
    s.box("no", (400, 165, 200, 92), (60, 280, 220, 56), "no brackets needed", size=14, hidden=True)
    s.say(305, 385)
    s.step("First order: take 2. It goes on the pile.", o0="accent", me="accent", c1={"label": "2", "tone": "accent", "fill": "accent"}, say="Take 2")
    s.step("Take 3. It goes on top.", o0="muted", o1="accent", c1="ink", c2={"label": "3", "tone": "accent", "fill": "accent"}, say="Take 3")
    s.step("Add. The friend takes the top two cards and puts one back: 5. Nobody has to ask which numbers are meant.",
           o1="muted", o2="accent", c2="off", c1={"label": "5", "tone": "accent", "fill": "accent"}, say="Add the top two: 5")
    s.step("Take 4.", o2="muted", o3="accent", c1="ink", c2={"label": "4", "tone": "accent", "fill": "accent"}, say="Take 4")
    s.step("Multiply the top two. One card is left, and it holds the answer: 20.",
           o3="muted", o4="accent", c2="off", c1={"label": "20", "tone": "accent", "fill": "accent"}, say="Multiply: 20")
    s.step("The five orders 2 3 + 4 * are the postfix form of (2 + 3) * 4. The order of the words does the work of the brackets.",
           o0="info", o1="info", o2="info", o3="info", o4="info", no="info", say="2 3 + 4 *")
    s.save()


def steps():
    s = Story("cd-story-steps", "One order at a time",
              "The machine can add, subtract or multiply two values. It cannot do (2 + 3) * (9 - 5) in one go.", 340, 420)
    s.box("e", (120, 25, 400, 48), (14, 20, 312, 46), "x = (2 + 3) * (9 - 5)", mono=True, size=16)
    s.icon("cpu", "cpu", (75, 160), (50, 115), "Machine")
    for i, l in enumerate(["t1 = 2 + 3", "t2 = 9 - 5", "t3 = t1 * t2", "x = t3"]):
        s.box(f"l{i}", (150, 100 + 46 * i, 260, 40), (14, 170 + 46 * i, 200, 40), l, mono=True, size=15, hidden=True)
    for i, v in enumerate(["5", "4", "20", "20"]):
        s.box(f"v{i}", (440, 100 + 46 * i, 150, 40), (222, 170 + 46 * i, 104, 40), v, size=15, hidden=True)
    s.say(320, 390)
    s.step("The whole line is one long sentence. The machine has no single order for it.", e="danger", cpu="danger", say="Too much at once")
    s.step("Take the first small part: 2 + 3. The result needs a name, or nobody can speak of it later. Call it t1.",
           e="ink", cpu="accent", l0="accent", v0="accent", say="One operation, one new name")
    s.step("The other bracket is the next small part: t2.", l0="ink", v0="ink", l1="accent", v1="accent", say="The next part: t2")
    s.step("Now the two results can be multiplied, simply by their names.", l1="ink", v1="info", v0="info", l2="accent", v2="accent", say="Names make it possible")
    s.step("The last line puts the result into x. Three operators and one assignment: four lines, each with one job.",
           v0="ink", v1="ink", l2="ink", v2="ink", l3="accent", v3="accent", say="Three-address code")
    s.save()


def pages():
    s = Story("cd-story-pages", "Turn to page …",
              "You write an adventure book, page by page. Page 9 has a choice, and the way back starts on a page you have not written yet.", 340, 420)
    s.row(60, 55, ("me", "pen", "Writer"), ("li", "list", "Waiting list"))
    for i, (p, l) in enumerate([("p9", "9: door shut? go to ___"), ("p10", "10: you go through"), ("p11", "11: a dark room"), ("p12", "12: outside again")]):
        s.box(p, (30 + 295 * (i % 2), 140 + 60 * (i // 2), 285, 48), (14, 125 + 52 * i, 312, 44), l, size=15, hidden=i > 0)
    s.say(305, 385)
    s.step("If the door is shut, the reader must skip the room behind it. But to which page? You have not written that far.",
           p9="warning", me="warning", say="The target does not exist yet")
    s.step("You leave a gap and note on a list: page 9 is waiting.", li={"label": "Waiting: 9", "tone": "accent", "fill": "accent"}, me="accent", say="Leave a gap, keep a note")
    s.step("Then you write on, one page after the other. This is the part that must be skipped.",
           p9="ink", li="ink", p10="accent", p11="accent", say="Write on")
    s.step("Page 12 is the first one after the room. Now you know the number.", p10="ink", p11="ink", p12="accent", say="Now the place is known: 12")
    s.step("You take the list, go back to page 9 and fill the gap. A compiler does the same with jumps, and calls it backpatching.",
           p9={"label": "9: door shut? go to 12", "tone": "accent", "fill": "accent"}, li={"label": "Waiting: nobody", "tone": "info", "fill": "info"}, say="Go back and fill it: backpatching")
    s.save()


def versions():
    s = Story("cd-story-versions", "Which report do you mean?",
              "Three people work with one file named report. Asha writes it, Ben changes it, Chitra reads it.", 340, 420)
    s.row(60, 55, ("a", "user", "Asha"), ("b", "user", "Ben"), ("c", "user", "Chitra"))
    s.row(165, 165, ("f1", "file", "report"), ("f2", "file", "report"), ("f3", "file", "report"), hidden=("f2", "f3"))
    s.box("q", (100, 230, 440, 44), (14, 260, 312, 48), "Chitra: “the report is wrong”", size=14, hidden=True)
    s.say(312, 380)
    s.step("Asha writes the report. Ben opens it, changes it and saves it under the same name.",
           a="accent", f1="warning", b="accent", say="Same name, new content")
    s.step("Chitra says: the report is wrong. Which one? The first is gone, and nobody can tell which one was read.",
           a="ink", b="ink", c="danger", f1="danger", q="danger", say="One name, two meanings")
    s.step("So a new rule: never save over a file. Every change gets a new number.",
           c="ink", q="off", f1={"label": "report 1", "tone": "accent", "fill": "accent"}, f2={"label": "report 2", "tone": "accent", "fill": "accent"}, say="Every write makes a new name")
    s.step("Report 2 is wrong. Now the sentence has one meaning, today and next year.",
           f1="ink", c="accent", q={"label": "“report 2 is wrong”", "tone": "accent", "fill": "accent"}, say="A name says where it was made")
    s.step("Two people may change report 1 in different ways. Later somebody has to say which one counts: report 3 is one of the two. In a compiler this line is called φ.",
           q="off", f1={"label": "report 2a"}, f2={"label": "report 2b"}, c="ink", f3={"label": "report 3", "tone": "accent", "fill": "accent"}, say="Where two ways meet: φ")
    s.save()


SCENES = [plan, steps, pages, versions]

if __name__ == "__main__":
    run_all(*SCENES)
