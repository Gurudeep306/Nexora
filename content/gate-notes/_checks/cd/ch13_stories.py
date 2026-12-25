"""The everyday situations Chapter 13 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch13_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402


def label(t):
    """Registers a tree needs on a load-store machine."""
    if isinstance(t, str):
        return 1
    a, b = label(t[0]), label(t[1])
    return a + 1 if a == b else max(a, b)


assert label(("d", (("a", "b"), "c"))) == 2


def held(lines, start, end):
    """Most values held at one moment; lines are (written, read names)."""
    live, most = set(end), len(end)
    for w, reads in reversed(lines):
        live = (live - {w}) | set(reads)
        most = max(most, len(live))
    assert live == set(start)
    return most


assert held([("t", "ab"), ("u", "t"), ("v", "a"), ("w", "uv")], "ab", "w") == 2
STAYS = {"Asha": (1, 3), "Ben": (2, 4), "Chitra": (4, 6), "Dev": (5, 6)}
assert max(sum(a <= n <= b for a, b in STAYS.values()) for n in range(1, 7)) == 2


def bowls():
    s = Story("cd-story-bowls", "Two bowls on the counter",
              "The cake needs a glaze and a dough. The glaze takes one bowl. The dough takes two while you mix it, and one when it is done.", 340, 420)
    s.icon("ck", "user", (75, 70), (45, 55), "Cook")
    s.row(70, 70, ("b1", None, "bowl 1"), ("b2", None, "bowl 2"), ("b3", None, "bowl 3?"), h=60, size=14, wide=(140, 630), narrow=(85, 335), hidden=("b3",))
    s.row(185, 185, ("p1", None, "1. glaze"), ("p2", None, "2. dough"), h=46, size=15)
    s.say(300, 370)
    s.step("You begin with the easy part. The glaze is made and waits in bowl 1.",
           p1="accent", b1={"label": "glaze", "tone": "warning", "fill": "warning"}, say="Easy part first")
    s.step("Now the dough wants two bowls, one for dry and one for wet. Only one is free. You would need a third.",
           p1="ink", p2="accent", b2={"label": "dry", "tone": "accent", "fill": "accent"}, b3={"label": "wet", "tone": "danger", "fill": "danger"}, say="Three bowls needed")
    s.step("Start again, the other way round. First the dough, with both bowls.",
           b3="off", b1={"label": "dry", "tone": "accent", "fill": "accent"}, b2={"label": "wet", "tone": "accent", "fill": "accent"},
           p1={"label": "1. dough", "tone": "accent", "fill": "accent"}, p2={"label": "2. glaze", "tone": "ink", "fill": "none"}, say="Greedy part first")
    s.step("When it is mixed, the dough lies in one bowl, and the other is free again.",
           b1={"label": "dough"}, b2={"label": "free", "tone": "ink", "fill": "none"}, say="Finished work takes one place")
    s.step("The glaze goes into the free bowl. Two bowls were enough, only because of the order.",
           p1="ink", p2="accent", b1="ink", b2={"label": "glaze", "tone": "accent", "fill": "accent"}, say="Two bowls are enough")
    s.save()


def hotel():
    s = Story("cd-story-hotel", "Four guests, how many rooms?",
              "Each bar shows the nights of one guest, from night 1 to night 6. The hotel wants to use as few rooms as possible.", 370, 440)
    for n in range(6):
        s.text(f"n{n}", (185 + 75 * n, 40), (92 + 44 * n, 30), str(n + 1), size=13)
    for k, (g, (a, b)) in enumerate(STAYS.items()):
        s.text(f"g{k}", (75, 80 + 56 * k), (34, 80 + 60 * k), g, size=14)
        s.box(f"b{k}", (150 + 75 * (a - 1), 55 + 56 * k, 75 * (b - a + 1) - 6, 40), (71 + 44 * (a - 1), 55 + 60 * k, 44 * (b - a + 1) - 4, 40), "", size=13)
    s.say(330, 395)
    s.step("Asha comes first and gets room 1.", b0={"label": "room 1", "tone": "accent", "fill": "accent"}, say="Asha: room 1")
    s.step("Ben comes while Asha is still there. On nights 2 and 3 both need a bed, so Ben gets room 2.",
           b0="ink", b1={"label": "room 2", "tone": "accent", "fill": "accent"}, say="They overlap: another room")
    s.step("Chitra comes on night 4. Asha has left, so room 1 is free again. The two never meet.",
           b1="ink", b0="info", b2={"label": "room 1", "tone": "accent", "fill": "accent"}, say="No overlap: the same room")
    s.step("Dev comes on night 5, when Ben has left: room 2.",
           b0="ink", b2="ink", b1="info", b3={"label": "room 2", "tone": "accent", "fill": "accent"}, say="Room 2 again")
    s.step("Four guests, two rooms. On the fullest night two guests were there. Count the fullest moment, not the names.",
           b0="info", b1="info", b2="info", b3="info", say="The fullest night decides: 2")
    s.save()


SCENES = [bowls, hotel]

if __name__ == "__main__":
    run_all(*SCENES)
