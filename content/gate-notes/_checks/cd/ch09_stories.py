"""The everyday situations Chapter 9 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch09_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402


def one_box(n):
    """fact with one single box for n: the lesson's wrong answer."""
    box = {}

    def fact(k):
        box["n"] = k
        if box["n"] == 0:
            return 1
        rest = fact(box["n"] - 1)
        return box["n"] * rest
    return fact(n)


assert one_box(3) == 0


def lodging():
    s = Story("cd-story-lodging", "House, hotel, rented garage",
              "Three ways to keep your things. They differ in one point: how long the place is yours.", 330, 410)
    s.row(60, 55, ("h", "building", "House"), ("o", "bed", "Hotel room"), ("g", "warehouse", "Garage"))
    s.row(155, 150, ("d1", None, "always yours"), ("d2", None, "until you leave"), ("d3", None, "until you cancel"), h=50, size=13)
    s.row(230, 225, ("m1", None, "static"), ("m2", None, "stack"), ("m3", None, "heap"), h=46, size=16, hidden=True)
    s.say(305, 360)
    s.step("The house stands before the trip and after it. It is simple, but you have only one, and its size is fixed.",
           h="accent", d1="accent", say="One fixed place")
    s.step("The hotel room is yours for one stay. When you leave, it is cleaned at once, and the next guest gets the same room.",
           h="ink", d1="ink", o="accent", d2="accent", say="Yours for one stay")
    s.step("The garage you take when you need it, in the size you need, and keep it after the trip. If you forget to cancel, you go on paying.",
           o="ink", d2="ink", g="accent", d3="accent", say="Free to choose, easy to forget")
    s.step("Data in a program lives in the same three ways. A global variable has its house: static memory.",
           g="ink", d3="ink", m1="accent", h={"label": "Global x"}, d1="info", say="Global data: static")
    s.step("The variables of a call live in the hotel. At the return the room is cleared, and the next call uses it.",
           m1="ink", d1="ink", m2="accent", o={"label": "Local n"}, d2="info", say="Data of a call: stack")
    s.step("What must live longer than its call goes into the garage: the heap. A forgotten one is a memory leak.",
           m2="ink", d2="ink", m3="accent", g={"label": "new list"}, d3="info", say="Everything else: heap")
    s.save()


def books():
    s = Story("cd-story-books", "Bookmarks on a pile",
              "You read a novel. On page 80 there is a word you do not know.", 330, 400)
    s.icon("me", "user", (75, 80), (50, 60), "Reader")
    for i, (id, l) in enumerate([("n", "Novel, stopped at page 80"), ("d", "Dictionary, stopped at “ketch”"), ("a", "Atlas of ships")]):
        s.box(id, (170, 205 - 64 * i, 380, 52), (30, 260 - 62 * i, 280, 50), l, size=15, hidden=i > 0)
    s.say(300, 360)
    s.step("You put a bookmark on page 80 and leave the novel open. It is not finished, it waits.",
           n="warning", me="accent", say="The novel waits")
    s.step("The dictionary goes on top. The word is explained by another word you do not know. Bookmark again.",
           n="ink", d="warning", say="Now two are waiting")
    s.step("The atlas goes on top. You read in the topmost book only.",
           d="ink", a="accent", say="Only the top one is read")
    s.step("The atlas has the answer. You close it and take it away. Below lies the dictionary, open at the right place.",
           a="off", d="accent", say="Last opened, first closed")
    s.step("Then the dictionary goes, and you read on at page 80 as if nothing had happened.",
           d="off", n="accent", say="Back at the same line")
    s.step("A call works like this. Each book is one activation record: the bookmark is the return address, your notes are the local variables.",
           n={"label": "main, goes on at line 80", "tone": "info", "fill": "info"}, d={"label": "record of the next call", "tone": "info", "fill": "info"}, say="One record for each open call")
    s.save()


def printer():
    s = Story("cd-story-printer", "Who knows the printer code?",
              "You belong to the sales department. A colleague from the workshop gave you today's job. You need the printer code of your department.", 340, 410)
    s.icon("sa", "building", (110, 60), (60, 50), "Sales")
    s.icon("wo", "factory", (530, 60), (280, 50), "Workshop")
    s.icon("me", "user", (320, 190), (170, 200), "You")
    s.text("c1", (110, 125), (60, 112), "code 5", size=14)
    s.text("c2", (530, 125), (280, 112), "code 9", size=14)
    s.arrow("ctl", "me", "wo", hidden=True)
    s.arrow("acc", "me", "sa", hidden=True)
    s.box("q", (170, 250, 300, 40), (14, 275, 312, 44), "printer code: ?", size=15)
    s.say(320, 370)
    s.step("The workshop sent you. When the job is done, you report back there. That is your way back.",
           ctl="on", wo="accent", say="Who sent me? The workshop")
    s.step("You ask the workshop for the code and get 9. But that is the code of the workshop's own printer.",
           q={"label": "printer code: 9", "tone": "danger", "fill": "danger"}, wo="danger", say="The sender does not know mine")
    s.step("The right question is another one: where do I belong? To sales. The code there is 5.",
           wo="ink", acc="on", sa="accent", q={"label": "printer code: 5", "tone": "accent", "fill": "accent"}, say="Where do I belong? Sales")
    s.step("So you carry two notes: one for the way back, one for where you belong. Often they name the same place. Today they do not.",
           wo="info", sa="info", q="ink", say="Two notes, two questions")
    s.step("A function's record has the same two: the control link leads to the caller, the access link to the function it is written in.",
           wo={"label": "Caller"}, sa={"label": "Written in"}, me={"label": "Function"}, q={"label": "access link finds the variable"}, say="Control link and access link")
    s.save()


SCENES = [lodging, books, printer]

if __name__ == "__main__":
    run_all(*SCENES)
