"""The everyday situations Chapter 3 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch03_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402

assert (8 - 3) - 2 == 3 and 8 - (3 - 2) == 7
assert 50 + 20 * 3 == 110 and (50 + 20) * 3 == 210


def telescope():
    s = Story("cd-story-telescope", "One sentence, two meanings",
              "You hear: I saw the man with the telescope. Every word is clear. But who holds the telescope?", 340, 430)
    s.row(60, 55, ("me", "user", "I"), ("tel", "search", "Telescope"), ("man", "user", "The man"))
    s.arrow("a", "tel", "me", hidden=True)
    s.arrow("b", "tel", "man", hidden=True)
    s.row(165, 160, ("n8", None, "8"), ("m1", None, "-"), ("n3", None, "3"), ("m2", None, "-"), ("n2", None, "2"), h=44, size=17, hidden=True)
    s.box("g1", (30, 225, 280, 46), (14, 235, 312, 44), "(8 - 3) - 2 = 3", mono=True, size=15, hidden=True)
    s.box("g2", (330, 225, 280, 46), (14, 290, 312, 44), "8 - (3 - 2) = 7", mono=True, size=15, hidden=True)
    s.say(312, 395)
    s.step("First reading: I looked through my telescope and saw a man. The telescope belongs to me.",
           a="on", me="accent", tel="accent", say="With the telescope, I saw")
    s.step("Second reading: I saw a man who was carrying a telescope. The words are the same, but they are grouped differently.",
           a="off", b="on", me="ink", man="accent", say="The man with the telescope")
    s.step("Now a line of code. The 3 stands between two minus signs, just as the telescope stands between two people. To which does it belong?",
           b="off", man="ink", tel="ink", n8="ink", m1="ink", n3="warning", m2="ink", n2="ink", say="Whose number is the 3?")
    s.step("Give it to the first minus: 8 - 3 is done first, and the result is 3.",
           n8="accent", m1="accent", n3="accent", g1="accent", say="Grouped from the left: 3")
    s.step("Give it to the second minus: 3 - 2 is done first, and the result is 7. The same line, another number.",
           n8="ink", m1="ink", m2="accent", n2="accent", g1="ink", g2="accent", say="Grouped from the right: 7")
    s.step("You could ask the speaker. The compiler cannot ask you. So the rules of the language must allow only one grouping.",
           m2="ink", n2="ink", n3="ink", g1="info", g2="danger", say="One line, one meaning")
    s.save()


def bill():
    s = Story("cd-story-bill", "What does the order cost?",
              "Delivery costs 50 rupees, and you buy 3 meals for 20 each. You write 50 + 20 * 3.", 340, 440)
    s.row(60, 55, ("tr", "truck", "Delivery 50"), ("fo", "food", "20 each"), ("ct", "cart", "3 meals"))
    s.row(160, 160, ("a", None, "50"), ("p", None, "+"), ("b", None, "20"), ("t", None, "*"), ("c", None, "3"), h=44, size=17)
    s.box("w", (60, 220, 240, 46), (14, 235, 312, 44), "(50 + 20) * 3 = 210", mono=True, size=14, hidden=True)
    s.box("r", (340, 220, 240, 46), (14, 290, 312, 44), "50 + (20 * 3) = 110", mono=True, size=14, hidden=True)
    s.say(312, 400)
    s.step("Read the line from left to right, like a cheap calculator: first 50 + 20, then times 3.",
           a="warning", p="warning", b="warning", say="From left to right")
    s.step("That gives 210. You would pay the delivery three times. Something went wrong, though every step was calculated correctly.",
           w="danger", tr="danger", c="warning", t="warning", say="210: delivery paid three times")
    s.step("The 20 belongs to the 3, because it is the price of one meal. So the times sign must take the 20 before the plus can.",
           w="ink", tr="ink", a="ink", p="ink", b="accent", t="accent", c="accent", fo="accent", ct="accent", say="20 belongs to * first")
    s.step("First 20 * 3 = 60, then 50 + 60 = 110. This is what precedence means: the stronger operator takes the number between two operators.",
           r="accent", say="110: the right bill")
    s.step("The compiler has never bought a meal. It only follows the tree. So we write a grammar in which * always ends up below +.",
           a="info", p="info", b="ink", t="ink", c="ink", fo="ink", ct="ink", w="danger", say="Put the rule into the grammar")
    s.save()


def fork():
    s = Story("cd-story-fork", "Two signs that begin alike",
              "A driver comes to a fork. Both signs begin with the same words, and a bush hides the rest.", 340, 420)
    s.icon("car", "car", (80, 90), (170, 45), "Driver")
    s.box("s1", (220, 40, 380, 44), (14, 105, 312, 42), "to the station, then the airport", size=14)
    s.box("s2", (220, 100, 380, 44), (14, 155, 312, 42), "to the station, then the beach", size=14)
    s.box("one", (30, 205, 250, 46), (14, 235, 312, 42), "to the station", size=14, hidden=True)
    s.box("e1", (330, 180, 270, 44), (14, 285, 152, 42), "then the airport", size=13, hidden=True)
    s.box("e2", (330, 236, 270, 44), (174, 285, 152, 42), "then the beach", size=13, hidden=True)
    s.say(315, 380)
    s.step("The driver wants the beach and can read only the first words. Both signs fit. Which road is it?",
           car="warning", s1="warning", s2="warning", say="Both fit, no way to choose")
    s.step("One way is to guess, drive on, and come back when it was wrong. With many forks, most of the day goes into coming back.",
           s1="danger", car="danger", say="Guess and return: too slow")
    s.step("Better: change the signs, not the roads. The common part is one road, and it needs one sign.",
           s1="muted", s2="muted", car="ink", one="accent", say="Write the common part once")
    s.step("The choice moves to the station. There the first words differ, and one look decides.",
           one="ink", e1="accent", e2="accent", say="Choose where the signs differ")
    s.step("The driver reads “beach” and turns. All places can still be reached. A grammar is repaired in the same way: same strings, later choices.",
           e1="muted", e2="info", car="accent", say="Same places, no guessing")
    s.save()


def lists():
    s = Story("cd-story-list", "What did you forget to say?",
              "You tell a new helper: a guest list is names with commas between them. The helper asks back.", 340, 440)
    s.row(60, 55, ("me", "user", "You"), ("li", "list", "The rule"), ("he", "user", "Helper"))
    for i, (id, l) in enumerate([("a", "Asha , Ben"), ("b", "Asha"), ("c", "Asha ,"), ("d", "(empty)")]):
        s.box(id, (24 + 152 * i, 135, 140, 46), (14 + 160 * (i % 2), 140 + 56 * (i // 2), 152, 46), l, size=14, hidden=True)
    s.box("g", (120, 235, 400, 44), (14, 310, 312, 44), "L → L , id  |  id", mono=True, size=16, hidden=True)
    s.say(312, 400)
    s.step("Two names with a comma between them. That is what you had in mind.", a="accent", say="The example you thought of")
    s.step("Only one name, no comma at all. Is this a list? You did not say it, but yes.", a="ink", b="warning", say="One name? Yes")
    s.step("A comma at the end. The helper has seen this before. No: the comma stands between names, and here nothing follows.",
           b="ink", c="danger", say="A comma at the end? No")
    s.step("No name at all? For guests you decide: no. For the parameters of a function the answer would be yes.",
           d="danger", say="An empty list? You must decide")
    s.step("Now the rule can be written, and it answers all four questions: a list is one name, or a list, a comma and one more name.",
           g="accent", li="accent", a="info", b="info", say="The grammar answers every question")
    s.save()


SCENES = [telescope, bill, fork, lists]

if __name__ == "__main__":
    run_all(*SCENES)
