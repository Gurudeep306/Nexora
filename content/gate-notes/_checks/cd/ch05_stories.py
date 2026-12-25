"""The everyday situations Chapter 5 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch05_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402

assert 2 + 3 * 4 == 14 and (2 + 3) * 4 == 20


def dough():
    s = Story("cd-story-dough", "Wait until the group is complete",
              "You read the sentence “the old man sleeps” word by word. Read words go onto the desk below.", 330, 390)
    s.row(50, 45, ("w1", None, "the"), ("w2", None, "old"), ("w3", None, "man"), ("w4", None, "sleeps"), h=44, size=16)
    s.icon("me", "user", (75, 160), (45, 140), "Reader")
    s.row(160, 215, ("p1", None, "the"), ("p2", None, "old"), ("p3", None, "man"), h=46, size=16, wide=(140, 620), hidden=True)
    s.box("g", (150, 215, 460, 46), (14, 265, 312, 44), "PERSON", size=16, hidden=True)
    s.say(305, 360)
    s.step("The first word. Alone it means nothing yet, so you keep it and read on. This is a shift.",
           w1="muted", p1="accent", me="accent", say="Take one: shift")
    s.step("The second word. Still nothing complete: old what?", w2="muted", p1="ink", p2="accent", say="Take one more: shift")
    s.step("The third word. Now the group is complete: the old man is one person.",
           w3="muted", p1="warning", p2="warning", p3="warning", say="A complete group")
    s.step("You put the three words together and keep one thing in mind instead of three. This is a reduce.",
           p1="muted", p2="muted", p3="muted", g="accent", say="Put together: reduce")
    s.step("Then you go on: the person sleeps, and the sentence is complete. You never had to guess at the start what it would be.",
           w4="accent", g={"label": "PERSON sleeps = SENTENCE", "tone": "info", "fill": "info"}, say="Decide late, decide right")
    s.save()


def recipes():
    s = Story("cd-story-recipes", "A finger on every recipe",
              "Three recipes lie open. You do not know yet which dish it will be, only what has gone into the pot so far.", 360, 430)
    s.icon("pot", "food", (75, 60), (50, 50), "Pot")
    s.text("in", (380, 65), (200, 55), "in the pot: nothing", size=15)
    rows = [("a", "•  onion  rice  salt"), ("b", "•  onion  egg"), ("c", "•  milk  sugar")]
    for i, (id, l) in enumerate(rows):
        s.box(id, (150, 120 + 60 * i, 340, 48), (14, 120 + 62 * i, 312, 48), l, size=16)
    s.say(330, 395)
    s.step("At the start each recipe is possible. Your finger, the dot, stands before the first thing on each list.",
           a="info", b="info", c="info", say="All three are possible")
    s.step("An onion goes into the pot. Two fingers move on. The third recipe wanted milk, so it is out.",
           **{"in": "in the pot: onion"}, a={"label": "onion  •  rice  salt"}, b={"label": "onion  •  egg"}, c="muted", pot="accent", say="Two are left")
    s.step("You need not remember the pot. The two fingers say everything: rice or egg may come next, nothing else.",
           a="accent", b="accent", say="The fingers are the state")
    s.step("An egg comes. The second finger reaches the end, and the dish is known.",
           **{"in": "in the pot: onion, egg"}, a="muted", b={"label": "onion  egg  •", "tone": "accent", "fill": "accent"}, say="Dot at the end: complete")
    s.step("A rule with a dot is called an item, and all the fingers together are an item set. A parser moves from set to set, one symbol at a time.",
           b="info", pot="ink", say="One set of items = one state")
    s.save()


def order():
    s = Story("cd-story-order", "Take the plate, or wait?",
              "A guest has eaten the soup. The kitchen rule says: soup is a full meal. Another says: soup, then rice, is a meal.", 340, 420)
    s.row(60, 55, ("gu", "user", "Guest"), ("wa", "user", "Waiter"), ("so", "food", "Soup, eaten"))
    s.box("r1", (40, 135, 270, 50), (14, 130, 312, 46), "meal → soup •", size=16)
    s.box("r2", (330, 135, 270, 50), (14, 186, 312, 46), "meal → soup • rice", size=16)
    s.box("a1", (40, 210, 270, 46), (14, 250, 152, 46), "bring the bill", size=14, hidden=True)
    s.box("a2", (330, 210, 270, 46), (174, 250, 152, 46), "bring rice", size=14, hidden=True)
    s.say(305, 375)
    s.step("The first rule is complete: the meal is over. So the waiter should reduce, and bring the bill.",
           r1="accent", a1="accent", say="Complete: reduce")
    s.step("The second rule is in the middle: rice may still come. So the waiter should go on, and shift.",
           r1="ink", a1="ink", r2="accent", a2="accent", say="Not complete: shift")
    s.step("Both orders hold at the same moment. A waiter who does not look at the guest cannot decide.",
           r1="danger", r2="danger", a1="danger", a2="danger", wa="danger", say="Two orders: a conflict")
    s.step("One look helps. The guest is waving for rice: go on. The guest reaches for the coat: bring the bill.",
           wa="accent", gu="accent", r1="ink", a1="ink", r2="accent", a2="accent", say="One look decides")
    s.step("LR(0) is the waiter who never looks. The parsers of the next chapter look at the next token before they reduce.",
           r2="ink", a2="ink", gu="info", say="0 means: no look ahead")
    s.save()


def tug():
    s = Story("cd-story-tug", "Who gets the 3?",
              "Between + and * stands a 3. Both operators need it, and only one can have it first.", 310, 370)
    s.row(60, 60, ("a", None, "2"), ("p", None, "+"), ("b", None, "3"), ("t", None, "*"), ("c", None, "4"), h=50, size=20)
    s.box("rel", (200, 130, 240, 48), (60, 135, 220, 48), "+  ?  *", size=18)
    s.row(225, 235, ("s1", None, "3 * 4 = 12"), ("s2", None, "2 + 12 = 14"), h=46, size=15, hidden=True)
    s.say(285, 330)
    s.step("The + pulls from the left, the * from the right.", p="warning", t="warning", b="accent", say="Both want the 3")
    s.step("The * is stronger, so it is done first. We write + ⋖ *: the plus gives way.",
           p="muted", t="accent", c="accent", a="muted", rel={"label": "+  ⋖  *", "tone": "accent", "fill": "accent"}, say="* wins, + waits")
    s.step("3 * 4 = 12. The three pieces become one.", s1="accent", b="muted", c="muted", t="muted", say="Finish the stronger one")
    s.step("Now nobody stands in the way of the +. 2 + 12 = 14.", s1="ink", s2="accent", a="accent", p="accent", rel="ink", say="Then the one that waited")
    s.step("With 2 * 3 + 4 the pair is the other way round: * ⋗ +, and the * is done at once. A small table with such signs steers the whole parser.",
           a="ink", p={"label": "*", "tone": "accent", "fill": "accent"}, b="accent", t={"label": "+", "tone": "ink", "fill": "none"}, c="ink",
           rel={"label": "*  ⋗  +", "tone": "accent", "fill": "accent"}, s1={"label": "2 * 3 = 6"}, s2={"label": "6 + 4 = 10"}, say="Compare neighbours, nothing else")
    s.save()


SCENES = [dough, recipes, order, tug]

if __name__ == "__main__":
    run_all(*SCENES)
