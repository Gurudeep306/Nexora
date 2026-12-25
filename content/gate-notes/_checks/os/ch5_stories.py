"""The real situations Chapter 5 starts from (story scenes, drawn with _story.py).
One bus trip through the whole chapter: a group in one block, in families, one by
one with a list, the list on a note, and the list cut into pages.

    python3 content/gate-notes/_checks/os/ch5_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _story import Story  # noqa: E402

A = {"tone": "accent", "fill": "accent"}
I = {"tone": "ink", "fill": "none"}
W = {"tone": "warning", "fill": "warning"}
D = {"tone": "danger", "fill": "danger"}
FREE = {"label": "", "tone": "muted", "fill": "none"}


def row(s, wy, ny, n=12):
    """A row of n numbered seats, s0 … s11."""
    for k in range(n):
        s.box(f"s{k}", (32 + 48 * k, wy, 46, 46), (14 + 26 * k, ny, 25, 44), "", size=14)
        s.text(f"n{k}", (55 + 48 * k, wy + 64), (26 + 26 * k, ny + 60), str(k), size=12, tone="muted")


def fill(seats, label, how):
    return {f"s{k}": {**how, "label": label} for k in seats}


def seats():
    s = Story("os-story-seats", "Free seats, but not together",
              "A row of 12 seats. The rule is: a group sits side by side, in one piece. Each letter is a group.", 260, 270)
    s.text("t", (320, 45), (170, 40), "", size=15)
    row(s, 80, 80)
    s.text("say", (320, 220), (170, 235), "", size=15, weight="bold")
    s.step("Three groups get on. A has 3 people, B has 4 and C has 3. They sit one after the other.",
           **fill(range(0, 3), "A", A), **fill(range(3, 7), "B", I), **fill(range(7, 10), "C", I), t="Free seats: 2", say="Easy at the beginning")
    s.step("B gets off. Its four seats are free now, in the middle of the row. In memory such a gap is called a hole.",
           **fill(range(0, 3), "A", I), **{f"s{k}": FREE for k in range(3, 7)}, t="Free seats: 4 + 2", say="A hole")
    s.step("D gets on, two people. They take the first gap that is big enough. Half of the hole is left over.",
           **fill((3, 4), "D", A), t="Free seats: 2 + 2", say="First fit")
    s.step("Now E comes, four friends. Four seats are free. But there are only two and two. E cannot sit in one piece.",
           **fill((3, 4), "D", I), **{f"s{k}": {**D, "label": ""} for k in (5, 6, 10, 11)}, t="E needs 4 in one piece", say="External fragmentation")
    s.step("What helps? C has to get up and move two seats to the left. Now the free seats are side by side.",
           **fill((5, 6, 7), "C", A), **{f"s{k}": FREE for k in (8, 9, 10, 11)}, t="Free seats: 4 in one piece", say="Compaction")
    s.step("E can sit down. It worked, but C had to be moved. For a big process that means copying a lot of memory, and everybody waits.",
           **fill((5, 6, 7), "C", I), **fill((8, 9, 10, 11), "E", A), t="", say="It works, but it is slow")
    s.save()


def families():
    s = Story("os-story-families", "One group, three families",
              "12 seats, some of them taken. A group of seven gets on. There is no gap of seven.", 330, 400)
    s.text("t", (320, 40), (170, 35), "", size=15)
    row(s, 65, 60)
    for i, k in enumerate("pgc"):
        s.box(k, (52 + 184 * i, 170, 168, 62), (45, 150 + 62 * i, 250, 54), "", size=13, hidden=True)
    s.text("say", (320, 290), (170, 375), "", size=15, weight="bold")
    taken = [0, 1, 5, 6, 9]
    s.step("The free gaps have three, two and two seats. Together that is seven. But the group cannot sit in one piece.",
           **{f"s{k}": {**I, "label": "x"} for k in taken}, t="Gaps: 3 + 2 + 2", say="No room in one piece")
    s.step("Look at the group more closely. It is made of three families. Only each family wants to stay together.",
           p={**I, "label": "Parents: 3"}, g={**I, "label": "Grandparents: 2"}, c={**I, "label": "Children: 2"}, t="", say="The group has parts")
    s.step("So each family gets its own gap. Suddenly there is room for all.",
           **fill((2, 3, 4), "P", A), **fill((7, 8), "G", A), **fill((10, 11), "C", A), say="Each part gets its own place")
    s.step("We need to remember two things for each family: where it begins, and how many there are. That is a small table with three lines.",
           p={**A, "label": "P: from 2, length 3"}, g={**A, "label": "G: from 7, length 2"}, c={**A, "label": "C: from 10, length 2"}, say="Base and limit for each part")
    s.step("Where is child number 1? We count from 0. The length is 2, so 1 is allowed. Begin at 10 and go 1 further: seat 11.",
           **fill((2, 3, 4), "P", I), **fill((7, 8), "G", I), **fill((10,), "C", I), p=I, g=I, t="Child 1: 10 + 1 = 11", say="Check, then add")
    s.step("And child number 2? The length is 2, so there are only 0 and 1. The answer is not \"seat 12\". The answer is: stop.",
           c=D, **fill((11,), "C", I), t="Child 2: not below 2", say="A segmentation fault")
    s.step("One problem is left. If the free seats were all single ones, not even a small family could sit. That is what the next lesson solves.",
           c={**I}, t="", say="Smaller gaps, but still gaps")
    s.save()


def friends():
    s = Story("os-story-friends", "Any seat will do, if there is a list",
              "12 seats, and the free ones are far apart: 1, 4, 6 and 9. Four friends get on. They call themselves 0, 1, 2 and 3.", 330, 380)
    s.text("t", (320, 40), (170, 35), "", size=15)
    row(s, 65, 60)
    s.text("lh", (320, 172), (170, 160), "The list of the group", size=13, tone="muted")
    for i in range(4):
        s.box(f"l{i}", (92 + 116 * i, 186, 108, 44), (40 + 134 * (i % 2), 175 + 54 * (i // 2), 126, 44), "", size=14)
    s.text("say", (320, 285), (170, 345), "", size=15, weight="bold")
    s.step("No two free seats are side by side. With the old rules the friends would have to stay outside.",
           **{f"s{k}": {**I, "label": "x"} for k in range(12) if k not in (1, 4, 6, 9)}, t="Free: 1, 4, 6, 9", say="Four seats, four gaps")
    s.step("New rule: everybody takes any free seat. Friend 0 takes seat 4, and this is written on line 0 of the list.",
           **fill((4,), "0", A), l0={**A, "label": "0: seat 4"}, say="Any seat is good")
    s.step("The others do the same. The order of the seats does not matter at all.",
           **fill((1,), "1", A), **fill((9,), "2", A), **fill((6,), "3", A), l1={**A, "label": "1: seat 1"}, l2={**A, "label": "2: seat 9"}, l3={**A, "label": "3: seat 6"}, t="", say="No gap is ever too small")
    s.step("Where is friend 2? Do not walk along the seats. Look at line 2 of the list: seat 9.",
           **fill((4,), "0", I), **fill((1,), "1", I), **fill((6,), "3", I), l0=I, l1=I, l3=I, t="Friend 2: line 2 says seat 9", say="The list is the page table")
    s.step("The computer does the same. A program is cut into pages of equal size, and memory into frames of the same size. Any page fits into any frame.",
           t="Friends = pages, seats = frames", say="This is paging")
    s.step("The price: before every visit you have to look at the list first. At every single access. The next lesson is about that.",
           l0=W, l1=W, l2=W, l3=W, t="", say="First the list, then the seat")
    s.save()


def note():
    s = Story("os-story-note", "A note in the pocket",
              "The guide wants to speak to people of the group. The list of seats hangs in the office. Every walk takes 100 seconds.", 340, 440)
    s.icon("g", "user", (320, 70), (170, 50), "Guide")
    s.icon("o", "list", (100, 90), (60, 150), "List in the office")
    s.icon("b", "bus", (540, 90), (280, 150), "Seats")
    s.arrow("e1", "g", "o", hidden=True)
    s.arrow("e2", "g", "b", hidden=True)
    s.text("nh", (320, 160), (170, 225), "The note", size=13, tone="muted")
    for i in range(2):
        s.box(f"m{i}", (205 + 120 * i, 175, 112, 44), (48 + 126 * i, 240, 118, 44), "empty", size=14)
    s.text("t", (320, 255), (170, 330), "", size=15)
    s.text("say", (320, 310), (170, 405), "", size=15, weight="bold")
    s.step("The guide wants friend 2. First walk: to the office. The list says: seat 9.",
           g="accent", o="accent", e1="on", t="100 seconds, and nothing said yet", say="One walk for the list")
    s.step("Second walk: to seat 9. Two walks for one short talk. With paging, every memory access would be like this.",
           o="ink", e1="off", b="accent", e2="on", t="100 + 100 = 200 seconds", say="One walk for the visit")
    s.step("The guide writes down what the list said and keeps the note in a pocket.",
           g="ink", b="ink", e2="off", m0={**A, "label": "2: seat 9"}, t="", say="The TLB")
    s.step("A little later it is friend 2 again. One look at the note is enough. Only the walk to the seat is left.",
           g="accent", b="accent", e2="on", t="1 + 100 = 101 seconds", say="A hit")
    s.step("Now friend 5. The name is not on the note, so the guide has to go to the office after all. The answer goes on the note for next time.",
           o="accent", e1="on", m0=I, m1={**A, "label": "5: seat 3"}, t="1 + 100 + 100 = 201 seconds", say="A miss")
    s.step("Since people often ask for the same few friends, nearly every look is a hit. With 9 hits out of 10, the average is 111 seconds and not 200.",
           o="ink", e1="off", m1=I, t="0.9 x 101 + 0.1 x 201 = 111", say="Short list, big effect")
    s.step("Then the guide takes over another group. It has a friend 2 as well, on a different seat. The old note would now be wrong. Throw it away, or write the group on each line.",
           g="ink", b="ink", e2="off", m0={**D, "label": "2: seat 9?"}, m1={**D, "label": "5: seat 3?"}, t="Another group", say="Flush it, or add an ASID")
    s.save()


def book():
    s = Story("os-story-book", "A thick book with empty pages",
              "A train with 8000 numbered places for a group. The list has a line for each of them, on 8 sheets with 1000 lines each.", 330, 420)
    s.box("top", (230, 40, 180, 44), (80, 30, 180, 44), "Front sheet", size=14, hidden=True)
    for i in range(8):
        s.box(f"p{i}", (32 + 73 * i, 140, 66, 66), (18 + 78 * (i % 4), 125 + 72 * (i // 4), 70, 60), f"{i}000 ...", size=12, mono=True)
    s.arrow("a0", "top", "p0", hidden=True)
    s.arrow("a7", "top", "p7", hidden=True)
    s.text("t", (320, 240), (170, 305), "", size=15)
    s.text("say", (320, 300), (170, 385), "", size=15, weight="bold")
    s.step("Today the group has only thirty people. They have the numbers from 0 to 19 and from 7990 to 7999.",
           p0=A, p7=A, t="Used: sheet 0 and sheet 7", say="Two sheets have something on them")
    s.step("The six sheets in between are empty. But we cannot simply leave them out, because the position in the book tells the number.",
           **{f"p{k}": W for k in range(1, 7)}, t="8 sheets, 6 of them empty", say="A lot of paper for nothing")
    s.step("So we add one front sheet. It has 8 lines and says for each sheet where it is, or that there is none.",
           top=A, a0="on", a7="on", **{f"p{k}": "muted" for k in range(1, 7)}, p0=I, p7=I, t="", say="A list of lists")
    s.step("Now the empty sheets can go. Three sheets are enough instead of eight.",
           top=I, **{f"p{k}": "off" for k in range(1, 7)}, t="1 + 2 = 3 sheets", say="A two-level page table")
    s.step("Find number 7995. The first digit, 7, chooses the line on the front sheet. It leads to sheet 7. There, line 995 gives the seat.",
           top=A, a7="accent", p7=A, t="7995: sheet 7, line 995", say="Two looks instead of one")
    s.step("That is the bargain: much less paper, but one more look each time. With still more numbers, the front sheet gets a front sheet too.",
           a7="ink", top=I, p7=I, t="Less memory, longer way", say="More levels, more looks")
    s.save()


SCENES = [seats, families, friends, note, book]

if __name__ == "__main__":
    for f in SCENES:
        f()
    print(f"Chapter 5: {len(SCENES)} story scenes current")
