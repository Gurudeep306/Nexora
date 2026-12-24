"""The everyday situations Chapter 6 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch06_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402


def look():
    s = Story("cd-story-look", "Look at the guest first",
              "A waiter clears a table. The guest has finished the first dish, and more dishes may follow.", 330, 400)
    s.row(60, 55, ("gu", "user", "Guest"), ("wa", "user", "Waiter"), ("ca", "notebook", "Menu card"))
    s.row(160, 160, ("d", None, "dish"), ("n", None, "next: ?"), h=48, size=16)
    s.row(230, 230, ("sh", None, "wait for more"), ("rd", None, "write the bill"), h=48, size=15)
    s.say(305, 350)
    s.step("LR(0) is a waiter who never looks. The dish is finished, so the bill comes, whatever the guest wants.",
           d="accent", rd="danger", sh="danger", say="No look: two orders at once")
    s.step("SLR(1) looks into the menu card first. It says what can come after a complete meal: nothing but the good-bye.",
           ca="accent", rd="ink", sh="ink", say="What can follow a complete meal?")
    s.step("The guest says “and”. That can never come after a complete meal. So the meal is not complete: wait for more.",
           gu="accent", n={"label": "next: and", "tone": "accent", "fill": "accent"}, sh="accent", say="and: go on (shift)")
    s.step("The guest gets up and says good-bye. That is on the list. Now the bill is right.",
           n={"label": "next: good-bye"}, sh="muted", rd="accent", say="good-bye: finish (reduce)")
    s.step("In a parser the meal is the variable, the card is its FOLLOW set, and the word of the guest is the next token.",
           d={"label": "T, on the stack"}, n={"label": "next token"}, ca={"label": "FOLLOW(E)"}, sh="ink", rd="info", say="Reduce only on FOLLOW")
    s.save()


def lunch():
    s = Story("cd-story-lunch", "What comes after lunch?",
              "Two places in one town. In both people have lunch. What comes afterwards depends on where you are.", 350, 440)
    s.row(60, 55, ("ho", "bed", "Home"), ("of", "building", "Office"))
    s.row(145, 140, ("l1", None, "lunch, then nap"), ("l2", None, "lunch, then meeting"), h=48, size=14)
    s.box("fo", (120, 200, 400, 48), (14, 195, 312, 48), "after lunch: nap or meeting", size=15, hidden=True)
    s.row(285, 295, ("q1", None, "nap?"), ("q2", None, "meeting?"), h=42, hidden=True)
    s.say(335, 395)
    s.step("SLR(1) asks the whole town and gets one common list: a nap or a meeting. That is FOLLOW.",
           fo="accent", l1="info", l2="info", say="One list for the whole town")
    s.step("You are in the office and see somebody lie down after lunch. The list says: a nap is fine. But here it is not.",
           of="accent", q1="danger", fo="danger", say="True for the town, wrong here")
    s.step("CLR(1) keeps the places apart. At home: only a nap. In the office: only a meeting. Every item knows its own next token.",
           fo="muted", q1="off", ho="accent", l1="accent", l2="accent", say="Exact, but every place counts twice")
    s.step("LALR(1) looks at both notes. Everything but the last word is equal. So it keeps one note with both endings.",
           fo={"label": "lunch, then nap or meeting", "tone": "accent", "fill": "accent"}, l1="muted", l2="muted", ho="ink", of="ink", say="Merge what is equal")
    s.step("Most of the time that is good enough, and it saves many notes. Notes are merged only when all but the last word agrees, never otherwise.",
           fo="info", say="Same core: one state")
    s.save()


def guards():
    s = Story("cd-story-guards", "Four guards, one question",
              "A visitor with a red badge wants to leave through a side door. Four guards know the rules more or less exactly.", 350, 440)
    s.icon("v", "user", (320, 55), (170, 48), "Red badge")
    s.row(150, 145, ("g0", "shield", "LR(0)"), ("g1", "shield", "SLR"), ("g2", "shield", "LALR"), ("g3", "shield", "CLR"))
    s.row(230, 235, ("k0", None, "knows nothing"), ("k1", None, "whole house"), ("k2", None, "this kind of door"), ("k3", None, "this door"), h=52, size=12)
    s.box("a", (120, 270, 400, 40), (14, 290, 312, 44), "?", size=14)
    s.say(338, 395)
    s.step("The first guard knows no list. Everybody may leave, red badge or not. This guard is often wrong.",
           g0="warning", k0="warning", a="LR(0): reduce on every token", say="No information")
    s.step("The second has a list for the whole house: red badges leave somewhere in it. This guard lets them out here too, and that is wrong.",
           g0="ink", k0="ink", g1="warning", k1="warning", a="SLR(1): reduce on FOLLOW", say="A list, but for the whole house")
    s.step("The third has a list for all doors that look like this one. No red badge on it. Right.",
           g1="ink", k1="ink", g2="accent", k2="accent", a="LALR(1): united lookaheads", say="A list for doors of this kind")
    s.step("The fourth has a list for this one door. More exact is not possible, but it means a list for every door.",
           g2="ink", k2="ink", g3="accent", k3="accent", a="CLR(1): the item's own lookahead", say="A list for this door")
    s.step("All four know the same doors and the same ways. They differ only in when they say “finished”. So only that has to be checked.",
           g0="info", g1="info", g2="info", g3="info", k3="ink", a="same shifts, different reductions", say="Better informed, not different")
    s.save()


SCENES = [look, lunch, guards]

if __name__ == "__main__":
    run_all(*SCENES)
