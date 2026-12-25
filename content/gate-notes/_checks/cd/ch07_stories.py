"""The everyday situations Chapter 7 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch07_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402

assert 2 * 30 == 60 and 3 * 20 == 60 and 60 + 60 == 120


def billsum():
    s = Story("cd-story-billsum", "How a bill adds itself up",
              "2 teas for 30 and 3 cakes for 20. The bill is drawn as a tree: the total on top, the single numbers at the bottom.", 360, 420)
    s.box("r", (245, 25, 150, 46), (95, 20, 150, 44), "total ?", size=16)
    s.box("a", (90, 120, 150, 46), (14, 120, 146, 44), "teas ?", size=16)
    s.box("b", (400, 120, 150, 46), (180, 120, 146, 44), "cakes ?", size=16)
    s.row(240, 240, ("n1", None, "2"), ("n2", None, "30"), ("n3", None, "3"), ("n4", None, "20"), h=44, size=17)
    s.links(("n1", "a"), ("n2", "a"), ("n3", "b"), ("n4", "b"), ("a", "r"), ("b", "r"), hidden=False)
    s.say(330, 385)
    s.step("The total cannot be worked out first. It needs the two sums below it, and they are not there yet.",
           r="danger", say="The top has to wait")
    s.step("The bottom numbers know their values already. They come straight from the menu, as a token comes from the scanner.",
           r="ink", n1="accent", n2="accent", n3="accent", n4="accent", say="Start at the leaves")
    s.step("The line for tea looks only at its own two numbers and has one order: multiply. 2 times 30 is 60.",
           n1="ink", n2="ink", n3="ink", n4="ink", a={"label": "teas 60", "tone": "accent", "fill": "accent"}, say="2 * 30 = 60")
    s.step("The line for cakes does the same with its numbers: 3 times 20 is 60.",
           a="ink", b={"label": "cakes 60", "tone": "accent", "fill": "accent"}, say="3 * 20 = 60")
    s.step("Now the top has what it needs. Its order is another one: add. The total is 120.",
           b="ink", r={"label": "total 120", "tone": "accent", "fill": "accent"}, say="60 + 60 = 120")
    s.step("Each line knew one small order and looked only one step down. That is a syntax-directed definition: one order beside each grammar rule.",
           r="info", a="info", b="info", say="Values rise, step by step")
    s.save()


def tour():
    s = Story("cd-story-tour", "Same words, another order",
              "A guide walks past two pictures, a and b, and calls out each name. Somewhere on the way the guide must also say “plus”.", 330, 390)
    s.icon("g", "user", (75, 60), (50, 50), "Guide")
    s.row(60, 125, ("a", "photo", "a"), ("b", "photo", "b"), wide=(180, 620))
    s.row(165, 215, ("p1", None, "plus?"), ("p2", None, "plus?"), ("p3", None, "plus?"), h=42)
    s.box("out", (120, 215, 400, 48), (30, 265, 280, 48), "output:", size=17, mono=True)
    s.say(310, 360)
    s.step("Say it before the first picture. Then come a and b.", p1="accent", out="output: + a b", say="At the front: prefix")
    s.step("Say it between the two pictures: first a, then plus, then b.", p1="ink", p2="accent", out="output: a + b", say="In the middle: infix")
    s.step("Say it after the second picture. Both names have been called already.", p2="ink", p3="accent", out="output: a b +", say="At the end: postfix")
    s.step("The pictures did not move and the words did not change. Only the place of the word “plus” on the way was another one.",
           p1="info", p2="info", p3="info", a="info", b="info", out="+ a b     a + b     a b +", say="The place decides")
    s.step("In a grammar rule the action in braces stands at such a place. The parser walks past it, and at that moment it prints.",
           g="accent", p1="ink", p2="ink", p3={"label": "{ print + }", "tone": "accent", "fill": "accent"}, say="A brace runs when it is passed")
    s.save()


def chain():
    s = Story("cd-story-chain", "Who has heard the news?",
              "A teacher tells a row of pupils one word: red. Each may talk only to the next one.", 330, 400)
    s.row(70, 65, ("t", "user", "Teacher"), ("a", "user", "Asha"), ("b", "user", "Ben"), ("c", "user", "Chitra"))
    s.row(165, 160, ("nt", None, "red"), ("na", None, "?"), ("nb", None, "?"), ("nc", None, "?"), h=44, size=15)
    s.links(("t", "a"), ("a", "b"), ("b", "c"))
    s.say(290, 350)
    s.step("The teacher stands first in the row and knows the word.", t="accent", nt="accent", say="The source stands in front")
    s.step("Asha hears it from the teacher, Ben from Asha, Chitra from Ben. One walk through the row, and everybody knows it.",
           t_a="on", a_b="on", b_c="on", na="red", nb="red", nc="red", a="accent", b="accent", c="accent", say="From the left: one walk is enough")
    s.step("In a declaration the teacher is the word int, and the pupils are the names. Each hears it from above or from the left: L-attributed.",
           t={"label": "int"}, a={"label": "name a"}, b={"label": "name b"}, c={"label": "name c"}, nt="int", na="int", nb="int", nc="int", say="int a, b, c")
    s.step("Now the source stands last, as in a, b, c : int. The parser meets a first, and nobody can tell a its type yet.",
           t={"label": "name a", "tone": "danger", "fill": "danger"}, a={"label": "name b", "tone": "danger", "fill": "danger"},
           b={"label": "name c", "tone": "danger", "fill": "danger"}, c={"label": "int", "tone": "accent", "fill": "accent"},
           t_a="off", a_b="off", b_c="off", nt={"label": "?", "tone": "ink", "fill": "none"}, na="?", nb="?", nc="int", say="From the right: too late")
    s.step("One walk no longer does it. Either you go back, or you collect the names and carry them up until the type is known.",
           t="warning", a="warning", b="warning", say="Carry the names, or walk twice")
    s.save()


def types():
    s = Story("cd-story-types", "May these two be added?",
              "x is a real number, n is a whole number, done is a truth value. To the machine all three are only bits.", 350, 420)
    s.row(55, 50, ("tb", "notebook", "Table"), ("ck", "shield", "Checker"), ("cu", "cpu", "Processor"))
    s.row(145, 140, ("x", None, "x"), ("op", None, "+"), ("n", None, "n"), h=48, size=18)
    s.row(210, 205, ("tx", None, "?"), ("to", None, "?"), ("tn", None, "?"), h=42)
    s.box("res", (120, 255, 400, 44), (14, 265, 312, 44), "0110 + 0011: bits plus bits", size=14)
    s.say(330, 375)
    s.step("The processor sees bits. It would add anything to anything, and it would never complain.",
           cu="warning", res="warning", say="The machine does not mind")
    s.step("So the checker asks the table first. x is real, n is int.",
           cu="ink", tb="accent", ck="accent", tx={"label": "real", "tone": "accent", "fill": "accent"}, tn={"label": "int", "tone": "accent", "fill": "accent"}, res={"label": "types come from the table", "tone": "ink", "fill": "none"}, say="Ask before you add")
    s.step("They differ, but an int can become a real: 3 becomes 3.0. The checker puts the conversion in and chooses the real plus.",
           tn={"label": "int to real"}, to={"label": "real plus", "tone": "accent", "fill": "accent"}, res="x + real(n), result: real", say="An adapter helps")
    s.step("Now n is replaced by done, a truth value. What should 3.5 plus true be? There is no answer, and no conversion.",
           n={"label": "done", "tone": "danger", "fill": "danger"}, tn={"label": "bool", "tone": "danger", "fill": "danger"}, to={"label": "?", "tone": "danger", "fill": "danger"}, res={"label": "real + bool: no rule", "tone": "danger", "fill": "danger"}, say="Nothing fits")
    s.step("The checker reports it with the line and both types. The program has not run even once.",
           ck="danger", res="error in line 7: real + bool", say="Found before the first run")
    s.save()


SCENES = [billsum, tour, chain, types]

if __name__ == "__main__":
    run_all(*SCENES)
