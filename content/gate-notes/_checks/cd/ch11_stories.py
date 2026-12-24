"""The everyday situations Chapter 11 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch11_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402

# The lesson's small loop: the sum 1 + 2 + 3, and the tax and trips of the scenes.
i, total = 1, 0
while i <= 3:
    total, i = total + i, i + 1
assert total == 6 and 500 * 18 // 100 == 90 and 500 + 90 == 590


def streets():
    s = Story("cd-story-streets", "Where can a surprise come from?",
              "A delivery van drives past six houses. Between some of them there are crossings where other roads come in.", 330, 400)
    s.icon("v", "truck", (75, 60), (50, 50), "Van")
    for k in range(6):
        s.box(f"h{k+1}", (30 + 98 * k, 140, 86, 46), (12 + 108 * (k % 3), 130 + 62 * (k // 3), 100, 46), f"line {k+1}", size=14)
    for k, (a, b, t) in enumerate([(0, 1, "block 1"), (2, 4, "block 2"), (5, 5, "block 3")]):
        x = 30 + 98 * a
        s.box(f"b{k+1}", (x, 210, 98 * (b - a + 1) - 12, 40), (12 + 108 * k, 268, 100, 40), t, size=14, hidden=True)
    s.say(305, 365)
    s.step("The van starts at house 1. From there you can only come to house 2. No surprise.",
           v="accent", h1="accent", h2="accent", say="Straight on")
    s.step("At house 3 another road comes in: line 5 jumps back to here. Whoever stands here may have come from two sides.",
           h1="ink", h2="ink", h3="warning", h5="warning", say="Someone can arrive: cut before line 3")
    s.step("After house 5 the road divides: back to 3, or on to 6. Here the van may leave.",
           h3="ink", h5="warning", h6="warning", say="Someone can leave: cut after line 5")
    s.step("Between the cuts nothing can happen. If you are at the first house of a piece, you will pass them all.",
           h5="ink", h6="ink", b1="accent", b2="accent", b3="accent", say="Three pieces: three basic blocks")
    s.step("Inside such a piece the compiler can tidy up safely. All thinking about jumps is left to the crossings.",
           b1="info", b2="info", b3="info", v="info", say="No surprise inside a block")
    s.save()


def tax():
    s = Story("cd-story-tax", "The same sum under two names",
              "In a shop two people ask for a price with tax. One asks for the price of the lamp, one for order 7.", 330, 420)
    s.row(60, 55, ("a", "user", "Asha"), ("b", "user", "Ben"))
    s.row(145, 140, ("qa", None, "lamp: 500 + tax"), ("qb", None, "order 7: 500 + tax"), h=48, size=13)
    s.box("v1", (110, 215, 190, 48), (14, 215, 152, 48), "590", size=18, hidden=True)
    s.box("v2", (340, 215, 190, 48), (174, 215, 152, 48), "590", size=18, hidden=True)
    s.arrow("ea", "qa", "v1", hidden=True)
    s.arrow("eb", "qb", "v2", hidden=True)
    s.arrow("ec", "qb", "v1", hidden=True)
    s.say(305, 375)
    s.step("The clerk works out the first price: 500 and 90 tax make 590.", qa="accent", ea="on", v1="accent", say="Worked out once")
    s.step("Then the second, and calculates everything again. The names differ, so nobody notices.",
           qa="ink", v1="ink", qb="accent", eb="on", v2="warning", say="The same work a second time")
    s.step("Now forget the names and look at the values: 500 and the same tax. It is one value, so it needs one place.",
           eb="off", v2="off", ec="on", v1="accent", say="One value, one point")
    s.step("Both names hang on the same point now. In the compiler's picture these are two labels on one node.",
           qa="info", qb="info", say="Two labels, one node")
    s.step("Then the tax changes. A third question may use the same words, but it means a new value and gets a new point.",
           qa={"label": "today: 500 + tax"}, qb={"label": "after the change: 500 + tax", "tone": "warning", "fill": "warning"}, ec="off", eb="on",
           v2={"label": "new value", "tone": "warning", "fill": "warning"}, say="Same words, another value")
    s.save()


def errands():
    s = Story("cd-story-errands", "The same result with less walking",
              "The plan for today, written down without thinking. In the end you want to have bread and a letter in the post.", 380, 460)
    s.icon("me", "user", (75, 60), (45, 45), "You")
    for k, l in enumerate(["walk to the shop, buy bread", "walk home", "walk to the shop, buy a stamp", "write a note nobody reads", "post the letter next to the shop"]):
        s.box(f"l{k}", (160, 25 + 54 * k, 440, 44), (14, 95 + 54 * k, 312, 44), l, size=14)
    s.say(345, 425)
    s.step("The plan works, and you get what you want. But look at the walks: two times to the same shop.",
           l0="warning", l2="warning", say="Correct, but clumsy")
    s.step("Once you are at the shop, buy the stamp as well. The second walk is a repeat of the first.",
           l0={"label": "walk to the shop, buy bread and a stamp", "tone": "accent", "fill": "accent"}, l2="muted", say="Repeat: do it once")
    s.step("Now nobody needs the walk home in between. The first change has made the second possible.",
           l0="ink", l1="muted", say="One change opens the next")
    s.step("The note is read by nobody. Whether you write it or not, the evening is the same.",
           l3="muted", say="Nobody uses it: drop it")
    s.step("Two lines are left, and the result is the same: bread at home, letter in the post. Every step had a reason why nothing is lost.",
           l0="accent", l4="accent", me="accent", say="Less work, same result")
    s.save()


SCENES = [streets, tax, errands]

if __name__ == "__main__":
    run_all(*SCENES)
