"""The everyday situations Chapter 1 starts from (story scenes, drawn with _stories.py).

    python3 content/gate-notes/_checks/cd/ch01_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _stories import Story, run as run_all  # noqa: E402


def press_run():
    s = Story("cd-story-run", "You press Run",
              "You wrote one line of code. On the other side waits a processor, and it understands only numbered orders.", 330, 400)
    s.icon("me", "user", (80, 80), (50, 60), "You")
    s.icon("cpu", "cpu", (560, 80), (290, 60), "Processor")
    s.icon("mid", "gear", (320, 80), (170, 60), "Compiler", hidden=True)
    s.arrow("a", "me", "cpu", hidden=True, tone="danger")
    s.arrow("b", "me", "mid", hidden=True)
    s.arrow("c", "mid", "cpu", hidden=True)
    s.box("src", (60, 170, 520, 46), (14, 150, 312, 46), "position = initial + rate * 60", size=15, mono=True)
    s.row(255, 240, ("o1", None, "load"), ("o2", None, "multiply"), ("o3", None, "add"), ("o4", None, "store"), hidden=True, h=42)
    s.say(312, 330)
    s.step("Hand the line straight to the processor. It cannot do anything with it: these are letters, and it only follows orders in numbers.",
           a="on", src="danger", cpu="danger", say="The processor cannot read it")
    s.step("The first programmers wrote the orders themselves. Even this one line needs several, each with the right register and address.",
           a="off", cpu="ink", src="ink", o1="warning", o2="warning", o3="warning", o4="warning", say="By hand: slow, easy to get wrong")
    s.step("Now a program stands in between. It reads your line and writes the orders for you.",
           mid="accent", b="on", c="on", o1="ink", o2="ink", o3="ink", o4="ink", src="accent", say="Let a program translate")
    s.step("The multiplication comes first, although it stands last in your line. So the compiler has to understand the line, not only copy it word by word.",
           o1="info", o2="accent", say="Understand first, then translate")
    s.step("The processor follows the four orders one after the other, and the result lands in position. You never saw them.",
           o1="success", o2="success", o3="success", o4="success", cpu="success", src="ink", say="You wrote one line")
    s.save()


def names():
    s = Story("cd-story-names", "Who remembers count?",
              "The name count is declared on line 1. Much later other phases meet it again, and each has a question.", 340, 430)
    s.row(60, 55, ("sc", "search", "Scanner"), ("ty", "shield", "Type check"), ("cg", "gear", "Code gen."))
    s.box("l1", (40, 130, 250, 44), (14, 125, 312, 40), "line 1:  int count;", mono=True, size=14)
    s.box("l9", (350, 130, 250, 44), (14, 172, 312, 40), "line 90:  count = count + 1;", mono=True, size=13)
    s.icon("bk", "notebook", (80, 245), (50, 275), "Table")
    s.box("nm", (150, 222, 140, 46), (95, 235, 230, 34), "name: count", hidden=True)
    s.box("tp", (305, 222, 140, 46), (95, 275, 230, 34), "type: int, 4 bytes", hidden=True)
    s.box("of", (460, 222, 140, 46), (95, 315, 230, 34), "offset: 0", hidden=True)
    s.say(325, 405)
    s.step("On line 90 the type checker asks: may I add 1 to count? The five letters do not tell it.",
           l9="warning", ty="warning", say="What is count?")
    s.step("It could read the program from the top until it finds the declaration. With thousands of uses, that is thousands of readings.",
           l1="danger", l9="danger", ty="danger", say="Read everything again? Too slow")
    s.step("So we go back to line 1 and take a note. The scanner meets the name for the first time and opens a row.",
           l9="ink", l1="accent", ty="ink", sc="accent", bk="accent", nm="accent", say="First meeting: a new row")
    s.step("The word int in front tells the type, and so the size. Nothing stands before it in memory, so its offset is 0.",
           tp="accent", of="accent", say="The declaration fills the row")
    s.step("Now line 90 again. The type checker looks once into the row: int plus 1 is allowed.",
           sc="ink", l1="ink", nm="ink", of="ink", l9="accent", ty="accent", tp="success", say="One look is enough")
    s.step("The code generator opens the same row and reads something else: the place of count in memory.",
           ty="ink", tp="ink", cg="accent", of="success", say="One table, many readers")
    s.save()


def parcel():
    s = Story("cd-story-parcel", "A call into a file nobody has seen",
              "main.c calls the function sq. But sq stands in another file. Each box below is one word of machine code or a group of them.", 360, 440)
    s.icon("cc", "gear", (80, 60), (50, 55), "Compiler")
    s.icon("ld", "box", (320, 60), (170, 55), "Linker")
    s.icon("lo", "upload", (560, 60), (290, 55), "Loader")
    s.box("m", (60, 135, 330, 50), (14, 130, 200, 50), "main.o: 4 words", size=14)
    s.box("q", (60, 200, 330, 50), (14, 192, 200, 50), "sq.o: starts with sq", size=14)
    s.box("call", (430, 135, 170, 50), (222, 130, 106, 50), "CALL ___", mono=True, size=14, hidden=True)
    s.icon("mem", "memory", (515, 245), (275, 260), "Memory", hidden=True)
    s.text("base", (225, 285), (114, 285), "", size=14)
    s.say(340, 400)
    s.step("The compiler translates main.c alone. It reaches the call of sq, and it has never seen sq. What address should it write?",
           cc="accent", m="accent", say="An address nobody knows yet")
    s.step("It leaves a hole and a note: here goes the address of sq. Then it is done with this file.",
           call="warning", say="Leave a hole")
    s.step("The linker puts both files behind each other. main.o fills places 0 to 3, so sq starts at place 4.",
           cc="ink", ld="accent", m="ink", q="accent", base="main: 0 to 3, sq: 4", say="Now the distance is known")
    s.step("The linker fills the hole. The call and its target have found each other.",
           call={"label": "CALL 4", "tone": "accent", "fill": "accent"}, say="Hole filled: 4")
    s.step("The operating system loads the program, and address 500 is free. Everything moves by 500.",
           ld="ink", lo="accent", q="ink", mem="accent", base="main: 500 to 503, sq: 504", say="The start is known: 500")
    s.step("So the call must move as well: 500 + 4 = 504. Now the processor can follow it.",
           call={"label": "CALL 504", "tone": "success", "fill": "success"}, mem="success", say="500 + 4 = 504")
    s.save()


SCENES = [press_run, names, parcel]

if __name__ == "__main__":
    run_all(*SCENES)
