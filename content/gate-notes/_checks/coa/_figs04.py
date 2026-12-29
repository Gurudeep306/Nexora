"""The figure files of chapter 4 (coa-04-*.json). They hold only what a figure starts from; what it shows is worked out by its view.

    python3 content/gate-notes/_checks/coa/_figs04.py --write    # writes them; without it, checks that they are up to date
"""
import glob
import json
import os
import sys

from coalib import ROOT

DIR = os.path.join(ROOT, "content/gate-notes/coa/machines")
FIGS = {}


def fig(name, view, title, data, hint=None, wide=False, rest=None):
    spec = {"kind": "computer", "view": view, "title": title}
    if hint:
        spec["hint"] = hint
    if wide:
        spec["wide"] = True
    if rest:
        spec["rest"] = rest
    FIGS[f"coa-04-{name}"] = {**spec, "data": data}


def cells(*rows, now=None, seen=()):
    """Rows of a memory panel: (number, content) or (number, content, note)."""
    out = []
    for r in rows:
        c = {"addr": str(r[0]), "v": r[1]}
        if len(r) > 2:
            c["note"] = r[2]
        if r[0] == now:
            c["tone"] = "now"
        elif r[0] in seen:
            c["tone"] = "seen"
        out.append(c)
    return out


def boxes(id, *rows, title=None, now=None, seen=(), at=None, pointer=None, beside=False):
    p = {"id": id, "kind": "memory", "cells": cells(*rows, now=now, seen=seen)}
    if title:
        p["title"] = title
    if pointer:
        p["pointers"] = [{"id": "p", "name": pointer, "at": str(at), "tone": "now"}]
    if beside:
        p["beside"] = True
    return p


def things(*parts, now=None):
    """Up to three real things side by side, each as (id, picture, name). The one that the step is about is marked."""
    def drawing(cols, w, gap):
        left = (cols - len(parts) * w - (len(parts) - 1) * gap) / 2
        return {"cols": cols, "rows": round(w * 0.75 + 2.6, 2), "plain": True, "wires": [],
                "parts": [{"id": i, "shape": "photo", "photo": photo, "name": n, "at": [round(left + k * (w + gap), 2), 0, w, w * 0.75]} for k, (i, photo, n) in enumerate(parts)]}
    return {"id": "things", "kind": "board", "wide": drawing(62, 12, 5), "narrow": drawing(23.6, 7.6, 0.4), "tones": {now: "now"} if now else {}}


def story(name, title, hint, *steps):
    fig(name, "story/panels", title, {"steps": [{"title": t, "why": w, "panels": p, **({"result": r[0]} if r else {})} for t, w, p, *r in steps]}, hint)


# ================================================================ 1 what a processor promises
MENU = [("1", "tea"), ("2", "dosa"), ("3", "idli"), ("4", "coffee")]
OTHER = [("1", "coffee"), ("2", "vada"), ("3", "poori"), ("4", "tea")]
CANTEEN = lambda now: things(("you", "tray", "You"), ("list", "counter-2", "The counter"), ("cook", "pot", "The kitchen"), now=now)  # noqa: E731
KITCHEN = lambda how, time: {"id": "k", "kind": "table", "cols": ["Behind the counter", ""], "rows": [{"id": "h", "cells": ["the kitchen", how]}, {"id": "t", "cells": ["time for a dosa", time]}], "beside": True}  # noqa: E731
story("menu", "Order number 2", "The numbers are the promise. The kitchen is not.",
      ("The canteen has a list with numbers", "You have a note in your pocket: “2, 4”. At the counter you say “two” and get a dosa. You have never seen the kitchen.", [CANTEEN("list"), boxes("m", *MENU, title="The list on the wall", now="2"), KITCHEN("one cook, one stove", "6 minutes")]),
      ("The kitchen is rebuilt", "Three cooks now, and a bigger stove. The list on the wall is the same. Your old note still works, and the dosa comes sooner.", [CANTEEN("cook"), boxes("m", *MENU, title="The list on the wall", now="2"), KITCHEN("three cooks, big stove", "2 minutes")], "The same note, only faster"),
      ("Another canteen has another list", "The same note “2, 4” brings you a vada and a tea here. Nothing is broken: the numbers simply mean something else.", [CANTEEN("list"), boxes("m", *OTHER, title="The list on the wall", now="2"), KITCHEN("three cooks, big stove", "2 minutes")], "The note no longer fits"),
      ("So there are two kinds of change", "Change the kitchen, and nobody outside has to know. Change the list, and every note in every pocket is wrong. A program is such a note.", [CANTEEN("cook"), boxes("m", *MENU, title="The list: a promise", seen=("1", "2", "3", "4")), KITCHEN("may change any day", "may change")]))
PROGRAM = ["LI R6, 5", "LI R2, 7", "SLT R3, R6, R2", "ADD R1, R6, R2", "STORE R1, 7", "HALT"]
CHANGES = {
    "cache": {"name": "a bigger cache", "of": "cache", "was": "32 KB", "now": "256 KB", "built": {"trip": 3}},
    "clock": {"name": "a faster clock", "of": "clock", "was": "1 GHz", "now": "2 GHz", "built": {"ns": 0.5}},
    "regs": {"name": "fewer registers", "of": "registers", "was": "8", "now": "4", "built": {"regs": 4}},
    "opcode": {"name": "opcodes exchanged", "of": "opcodes", "was": "ADD 1, SUB 2", "now": "ADD 2, SUB 1", "built": {"swap": ["ADD", "SUB"]}},
    "less": {"name": "one instruction less", "of": "instructions", "was": "16, with SLT", "now": "15, no SLT", "built": {"without": "SLT"}},
}
fig("promise", "formats/promise", "One program, two machines", {"program": PROGRAM, "changes": [CHANGES[k] for k in ("cache", "regs", "clock", "opcode", "less")]}, "Choose what is different in machine B. Will the old program still run?", wide=True)
fig("sort", "formats/sort", "Promise or construction?", {"program": PROGRAM, "cards": [
    {"name": "Size of the cache", "built": {"trip": 3}}, {"name": "Number of registers", "built": {"regs": 4}}, {"name": "Clock rate", "built": {"ns": 0.5}},
    {"name": "Which bits mean ADD", "built": {"swap": ["ADD", "SUB"]}}, {"name": "Stages of the pipeline", "built": {"ns": 0.4}}]}, "A wrong card is tried on the two machines.", wide=True)
fig("ex-clock", "formats/promise", "The same program on a faster clock", {"program": PROGRAM, "changes": [CHANGES["clock"]]})
fig("ex-new", "formats/promise", "A new program on an older machine", {"program": PROGRAM, "changes": [CHANGES["less"]]})
fig("risc", "formats/risc", "One big instruction, or four small ones", {"uses": 3, "most": 5}, "Press + and compare the two rows of trips.", wide=True, rest="last")
fig("ex-risc-1", "formats/risc", "One result", {"uses": 1, "most": 2})
fig("ex-risc-4", "formats/risc", "Four results from the same two numbers", {"uses": 4, "most": 4})
VALUES = {"X": 6, "Y": 4, "W": 3, "V": 2, "Z": 0}
fig("loadstore", "formats/statement", "Nothing is added in memory", {"tries": ["Z = X + Y", "Z = X - Y - W", "Z = (X + Y) * W"], "machines": ["ls"], "values": VALUES}, "Write a statement of your own, with capital letters.", wide=True)
fig("ex-ls-three", "formats/statement", "Three numbers on a load-store machine", {"tries": ["Z = X + Y - W"], "machines": ["ls"], "values": VALUES})
fig("ex-ls-self", "formats/statement", "A variable that is read and written", {"tries": ["X = X + Y"], "machines": ["ls"], "values": VALUES})

# ================================================================ 2 the bits of an instruction
SLIP = lambda *parts: {"id": "slip", "kind": "bits", "rows": [{"id": "s", "cells": [{"v": v, "tone": t} for text, t in parts for v in text]}], "ranges": []}  # noqa: E731


def slip(shelf, book, now):
    p = SLIP((shelf, "now" if now == "shelf" else "seen"), (book, "now" if now == "book" else "seen"))
    a = len(shelf)
    p["ranges"] = [{"id": "a", "row": "s", "from": 0, "to": a - 1, "label": "shelf"}, {"id": "b", "row": "s", "from": a, "to": a + len(book) - 1, "label": "book on the shelf"}]
    return p


story("slip", "Six boxes on a library slip", "What one field takes, the other one loses.",
      ("Every slip has six boxes", "The library prints slips with six boxes for digits. A slip must say on which shelf a book stands, and which book it is there.", [slip("07", "0412", "shelf")]),
      ("70 shelves need two boxes", "One digit would only reach shelf 9. Two digits reach 99, more than enough. The 30 numbers left over are of no use to anybody else.", [slip("69", "0412", "shelf")], "2 boxes for the shelf"),
      ("What is left names the book", "Four boxes remain, so a shelf can hold books 0 to 9999. Nobody chose this number. It is simply what was left.", [slip("69", "9999", "book")], "6 − 2 = 4 boxes for the book"),
      ("Shelf 100 is built", "One shelf too many, and the shelf now needs three boxes. The slip has still only six, so the book loses one: 0 to 999.", [slip("100", "999", "book")], "One more shelf, ten times fewer books"))


def field(id, name, **o):
    return {"id": id, "name": name, **o}


def number(label, what, value, lo, hi, step=1):
    return {"label": label, "what": what, "value": value, "min": lo, "max": hi, "step": step}


fig("split", "formats/split", "32 bits, shared out", {"width": 32, "sets": {"ops": number("Instructions", "instructions", 45, 1, 300), "regs": number("Registers", "registers", 64, 2, 128)},
    "fields": [field("op", "opcode", of="ops"), field("rd", "register", of="regs"), field("rs", "register", of="regs"), field("imm", "constant", rest="unsigned")]}, "Go from 64 registers to 65, and watch the constant.", wide=True, rest="last")
fig("ex-ops", "formats/split", "What is left for the opcode", {"width": 24, "sets": {"regs": number("Registers", "registers", 32, 8, 64)},
    "fields": [field("rd", "reg", of="regs"), field("rs", "reg", of="regs"), field("rt", "reg", of="regs"), field("op", "opcode", rest="codes")]}, rest="last")
fig("ex-signed", "formats/split", "A signed constant", {"width": 16, "sets": {"ops": number("Instructions", "instructions", 20, 2, 32), "regs": number("Registers", "registers", 8, 2, 16)},
    "fields": [field("op", "opcode", of="ops"), field("rd", "reg", of="regs"), field("imm", "constant", rest="signed")]}, rest="last")
fig("ex-spare", "formats/split", "A format with unused bits", {"width": 32, "sets": {"ops": number("Operations of this type", "operations", 60, 2, 128), "regs": number("Registers", "registers", 40, 2, 64)},
    "fields": [field("t", "t", bits=1), field("op", "op", of="ops"), field("rd", "reg", of="regs"), field("rs", "reg", of="regs"), field("rt", "reg", of="regs"), field("no", "unused", rest="spare")]}, rest="last")
fig("packed", "formats/packed", "34 bits do not end at an address", {"bits": 34, "count": 100, "unit": 8}, "Try 32 and 33 bits, then let each one begin at a word.", wide=True, rest="last")
fig("ex-packed-20", "formats/packed", "20 bits in whole bytes", {"bits": 20, "count": 50, "unit": 8})
fig("ex-packed-word", "formats/packed", "36 bits in whole words", {"bits": 36, "count": 200, "unit": 32})
fig("addresses", "formats/statement", "One sum on four machines", {"tries": ["Z = (X + Y) * W", "Z = X - Y", "Z = (X + Y) * (W - V)"], "machines": ["3", "2", "1", "0"], "values": VALUES}, "Change the machine and watch where the operands wait.", wide=True)
fig("ex-one", "formats/statement", "Only an accumulator", {"tries": ["Z = X * Y - W"], "machines": ["1"], "values": VALUES})
fig("ex-zero", "formats/statement", "Order on the stack", {"tries": ["Z = X - Y * W"], "machines": ["0"], "values": VALUES})
fig("ex-two", "formats/statement", "The first operand is lost", {"tries": ["Z = (X - Y) * (W + V)"], "machines": ["2"], "values": VALUES})

# ================================================================ 3 opcodes that grow
PHONES = lambda rows: {"id": "t", "kind": "table", "cols": ["Number", "who", "how many"], "rows": rows}  # noqa: E731
R1 = {"id": "a", "cells": ["1 to 7", "offices", "7"]}
R2 = {"id": "b", "cells": ["80 to 99", "rooms", "20"]}
HOUSE = things(("office", "office", "An office"), ("phone", "phone", "A telephone"), ("room", "door", "A room"))
story("phones", "House telephones with short and long numbers", "A short number that is given away can never begin a longer one.",
      ("One digit for the offices", "A hostel has ten one-digit numbers. The seven offices are called most, so they get 1 to 7. The number 0 is the way out of the house.", [HOUSE, PHONES([{**R1, "tone": "now"}])], "8 and 9 are still free"),
      ("20 rooms, but only two numbers are left", "8 and 9 are not enough for 20 rooms. Two digits for everybody would do it, but then each call to an office takes a digit more.", [HOUSE, PHONES([R1, {"id": "b", "cells": ["?", "rooms", "20"], "tone": "bad"}])]),
      ("8 and 9 open", "After an 8 the telephone waits for one more digit: 80, 81, … 89. The same with 9. Each free number became ten longer ones.", [HOUSE, PHONES([R1, {**R2, "tone": "now"}])], "2 × 10 = 20 numbers"),
      ("Why 70 to 79 cannot be used", "7 is an office. It rings as soon as the 7 is dialled, and the telephone never waits for a second digit. A number that is taken stays closed.", [HOUSE, PHONES([R1, R2, {"id": "c", "cells": ["70 to 79", "nobody", "0"], "tone": "bad"}])], "Taken numbers do not open"))


def kind(name, *fields, used=None, lo=0, hi=None):
    k = {"name": name, "fields": [{"name": n, "bits": b} for n, b in fields]}
    if used is not None:
        k.update(used=used, min=lo, max=hi or used)
    return k


REG = ("reg", 4)
fig("grow", "formats/grow", "Free codes open for the next kind", {"width": 16, "kinds": [kind("3 registers", REG, REG, REG, used=14, lo=1, hi=15), kind("2 registers", REG, REG, used=12, lo=1, hi=16), kind("1 register", REG)]}, "Take one code away from the first kind. How many does the last kind win?", wide=True, rest="last")
fig("ex-grow-two", "formats/grow", "Two kinds in 12 bits", {"width": 12, "kinds": [kind("2 regs", ("reg", 4), ("reg", 4), used=10, lo=1, hi=15), kind("1 reg", ("reg", 4))]})
fig("ex-grow-mixed", "formats/grow", "Two kinds with the same operand bits", {"width": 16, "kinds": [kind("3 int", REG, REG, REG, used=5, hi=8), kind("2 float", ("float", 6), ("float", 6), used=6, hi=11), kind("1 float", ("float", 6))]})
fig("ex-grow-imm", "formats/grow", "A register with a constant", {"width": 16, "kinds": [kind("2 regs", ("reg", 5), ("reg", 5), used=50, hi=60), kind("reg + 3 bits", ("reg", 5), ("num", 3))]})
fig("compared", "formats/compared", "One length, or opcodes that grow", {"kinds": [kind("3 registers", REG, REG, REG, used=12, lo=1, hi=30), kind("2 registers", REG, REG, used=40, lo=1, hi=60), kind("no operand", used=30, lo=1, hi=60)]}, "Change how many there are of each kind.", wide=True, rest="last")
fig("ex-compared-small", "formats/compared", "Few big ones, many small ones", {"kinds": [kind("2 addresses", ("a", 6), ("a", 6), used=3, lo=1, hi=8), kind("1 address", ("a", 6), used=60, lo=1, hi=64)]})
fig("ex-compared-even", "formats/compared", "All kinds take the same room", {"kinds": [kind("3 registers", ("r", 5), ("r", 5), ("r", 5), used=40, lo=1, hi=64), kind("reg + 10 bits", ("r", 5), ("n", 10), used=24, lo=1, hi=64)]})
# ================================================================ 4 where is the operand?
SHELVES = [("500", "note: go to 503"), ("501", "a map"), ("502", "a novel"), ("503", "an atlas")]
LIBRARY = lambda now: things(("slip", "notepad", "Your slip"), ("shelves", "books", "The shelves"), now=now)  # noqa: E731
story("shelves", "Five ways to say where the book is", "The same number 500 means something else each time.",
      ("“Here, take this one”", "The librarian has the book in the hand and gives it to you with the slip. You do not walk at all.", [LIBRARY("slip"), boxes("s", *SHELVES, title="The shelves"), boxes("w", ("slip", "the book itself"), title="What the slip says", now="slip", beside=True)], "No walk"),
      ("“Shelf 500”", "The slip carries the number of a shelf. You walk there once and take what stands on it.", [LIBRARY("shelves"), boxes("s", *SHELVES, title="The shelves", now="500"), boxes("w", ("slip", "shelf 500"), title="What the slip says", seen=("slip",), beside=True)], "One walk"),
      ("“Look at the note on shelf 500”", "On 500 there is no book, only a note with another number. You walk on to 503. The note can be changed every day; your slip stays the same.", [LIBRARY("shelves"), boxes("s", *SHELVES, title="The shelves", now="503", seen=("500",)), boxes("w", ("slip", "note on shelf 500"), title="What the slip says", seen=("slip",), beside=True)], "Two walks"),
      ("“Ask Ravi, he knows the shelf”", "Ravi stands beside you and remembers a shelf number, 501 today. You ask him first, which costs no walk, and then go once.", [LIBRARY("shelves"), boxes("s", *SHELVES, title="The shelves", now="501"), boxes("w", ("slip", "ask Ravi"), ("Ravi", "501"), title="What the slip says", seen=("slip", "Ravi"), beside=True)], "One walk"),
      ("“Two shelves after Ravi’s”", "Ravi knows where the row begins, the slip says how far to go on. 500 and 2 are added in your head. That is no walk either.", [LIBRARY("shelves"), boxes("s", *SHELVES, title="The shelves", now="502"), boxes("w", ("slip", "2 after Ravi’s"), ("Ravi", "500"), title="What the slip says", seen=("slip", "Ravi"), beside=True)], "One walk"))


def mode(name, text, mode, **o):
    return {"name": name, "text": text, "mode": mode, **o}


def mem(*rows):
    return [{"a": a, "v": v, **({"name": n[0]} if n else {})} for a, v, *n in rows]


fig("trail", "modes/trail", "Ten ways to an operand", {"at": 490, "regs": {"R2": 501, "R3": 2}, "mem": mem((500, 503), (501, 7), (502, 12), (503, 9)), "cases": [
    mode("Immediate", "LOAD R1, #500", "immediate", a=500), mode("Direct", "LOAD R1, 500", "direct", a=500), mode("Indirect", "LOAD R1, @500", "indirect", a=500),
    mode("Register", "MOVE R1, R3", "register", reg="R3"), mode("Register indirect", "LOAD R1, (R2)", "register-indirect", reg="R2"),
    mode("Displacement", "LOAD R1, 500(R3)", "displacement", a=500, reg="R3"), mode("Base + index", "LOAD R1, (R2+R3)", "base-index", reg="R2", index="R3"),
    mode("PC-relative", "LOAD R1, 11(PC)", "relative", a=11), mode("Auto-increment", "LOAD R1, (R2)+", "auto-increment", reg="R2"), mode("Auto-decrement", "LOAD R1, -(R2)", "auto-decrement", reg="R2")]},
    "Four of these carry the number 500. Compare what they do with it.", wide=True)
fig("ex-disp", "modes/trail", "A register plus a constant", {"regs": {"R2": 600}, "mem": mem((600, 4), (608, 15), (616, 23)), "cases": [mode("Displacement", "LOAD R1, 16(R2)", "displacement", a=16, reg="R2")]})
fig("ex-auto", "modes/trail", "The register moves on by one item", {"regs": {"R2": 2000}, "mem": mem((2000, 31), (2004, 8), (2008, 5)), "cases": [mode("Auto-increment", "LOAD R1, (R2)+", "auto-increment", reg="R2", size=4)]})
fig("ex-pcauto", "modes/trail", "Auto-increment on the program counter", {"at": 300, "regs": {}, "mem": mem((300, 0, "instr"), (301, 77), (302, 0, "next")), "cases": [mode("Auto-increment", "LOAD R1, (PC)+", "auto-increment", reg="PC")]})
fig("data", "modes/trail", "The mode follows from the C code", {"regs": {"R1": 700, "R2": 2, "R3": 800}, "mem": mem((600, 3, "x"), (604, 704, "p"), (700, 11, "a[0]"), (704, 12, "a[1]"), (708, 13, "a[2]"), (800, 90, "s.marks"), (804, 65, "s.grade")), "cases": [
    mode("Immediate", "ADD R4, #5", "immediate", a=5, c="x + 5", why="5 is a constant. It is known when the program is written."),
    mode("Direct", "LOAD R4, 600", "direct", a=600, c="x", why="x is one variable at a fixed place."),
    mode("Indirect", "LOAD R4, @604", "indirect", a=604, c="*p", why="p holds an address, and we want what stands there."),
    mode("Base + index", "LOAD R4, (R1+R2)", "base-index", reg="R1", index="R2", size=4, c="a[i]", why="The array begins at a fixed place, and i changes. An int has 4 bytes."),
    mode("Displacement", "LOAD R4, 4(R3)", "displacement", a=4, reg="R3", c="s.grade", why="grade always lies 4 bytes behind the start of the struct."),
    mode("Auto-increment", "LOAD R4, (R1)+", "auto-increment", reg="R1", size=4, c="*q++", why="Take the item, then let the pointer go to the next one. Here q is kept in R1.")]},
    "Choose a piece of C. What is fixed there, and what can change?", wide=True)
fig("ex-struct", "modes/trail", "A field of a struct", {"regs": {"R1": 1000}, "mem": mem((1000, 7, "id"), (1080, 45, "age"), (1084, 9, "city")), "cases": [mode("Displacement", "LOAD R2, 80(R1)", "displacement", a=80, reg="R1", c="s.age")]})
fig("ex-array", "modes/trail", "An index counted in items", {"regs": {"R1": 3000, "R2": 3}, "mem": mem((3000, 5, "a[0]"), (3008, 6, "a[1]"), (3016, 7, "a[2]"), (3024, 8, "a[3]")), "cases": [mode("Base + index", "LOAD R3, (R1+R2)", "base-index", reg="R1", index="R2", size=8, c="a[i]")]})
fig("slide", "modes/slide", "The whole program moves", {"start": 100, "length": 40, "at": 4, "target": 28, "by": 60, "most": 80, "how": "absolute"}, "Choose another way of naming the data, then move the program.", wide=True)
fig("ex-slide-abs", "modes/slide", "An absolute address after the move", {"start": 200, "length": 40, "at": 6, "target": 30, "by": 40, "most": 60, "how": "absolute"})
fig("ex-slide-base", "modes/slide", "One register is corrected", {"start": 100, "length": 60, "at": 8, "target": 40, "by": 80, "most": 80, "how": "base"})

# ================================================================ 5 branches and distances
def way(a, b, label):
    return {"id": "w", "from": min(a, b), "to": max(a, b), "label": label, "tone": "done"}


def street(pointer, now, bar=None, first=20):
    bars = [{"id": f"h{i}", "from": i, "to": i + 1, "label": str(first + i), **({"tone": "now"} if i == now else {})} for i in range(8)]
    return {"id": "street", "kind": "line", "max": 8, "rows": [{"id": "s", "name": "houses", "bars": bars}, {"id": "w", "name": "the way", "bars": [bar] if bar else []}], "pointer": {"at": pointer, "label": "you"}}


story("street", "Three houses back", "Whoever counts must know from which house.",
      ("A message at house 25", "You deliver letters in a street. In the box of house 25 lies a message: “Go back, three houses.” You need the house, not the distance.", [street(5.5, 5)]),
      ("You have already gone on", "While you were reading, you walked on to the next house, as always. So you stand at 26 now.", [street(6.5, 6)]),
      ("Counted from where you stand", "Three back from 26 is 23. The writer knew that readers walk on, and counted from there.", [street(3.5, 3, way(3.5, 6.5, "3 back"))], "26 − 3 = 23"),
      ("Counted from the message", "Three back from 25 would be 22, one house too far. Neither way is wrong by nature. Both sides must use the same one.", [street(2.5, 2, way(2.5, 5.5, "3 back"))], "One house off"),
      ("The street gets longer", "New houses are built in front, and every number grows by 10. The message still works, because it never named a number.", [street(3.5, 3, way(3.5, 6.5, "3 back"), 30)], "36 − 3 = 33"))
EIGHT = ["I0", "I1", "I2", "I3", "I4", "I5", "I6", "I7"]
fig("branch", "modes/branch", "The ruler between PC and the target", {"names": EIGHT, "branch": 5, "target": 1, "size": 4, "unit": "bytes", "start": 1000}, "Move the target. For which target is the distance 0?", wide=True)
fig("ex-forward", "modes/branch", "A jump forward", {"names": EIGHT[:7], "branch": 1, "target": 5, "size": 4, "unit": "bytes", "start": 2000})
fig("ex-count", "modes/branch", "A distance counted in instructions", {"names": EIGHT[:7], "branch": 4, "target": 1, "size": 2, "unit": "instructions", "start": 600})
fig("mask", "modes/mask", "One bit under a mask", {"value": "10110010", "pos": 5, "how": "one", "ways": ["one", "ones", "pos", "low"]}, "Try the wrong masks too. Can you find a register where they fail?", wide=True)
fig("ex-mask-two", "modes/mask", "Bit 2 of a register", {"value": "01001011", "pos": 2, "how": "one"})
fig("ex-mask-sign", "modes/mask", "The highest bit", {"value": "10000110", "pos": 7, "how": "one"})

# ================================================================ 6 bytes, words and addresses
def date(*parts, tone=None, heads=None):
    return {"id": "d", "kind": "bits", "rows": [{"id": "r", "cells": [{"v": p, **({"tone": tone} if tone else {})} for p in parts]}], **({"heads": heads} if heads else {})}


story("date", "Is 05-06 in May or in June?", "The boxes are the same. Only the agreement differs.",
      ("Three boxes for a date", "A form has three boxes: day, month, year. You were born on 5 June 2007, so you write 05, 06, 07.", [date("05", "06", "07", tone="now")], "05 06 07"),
      ("Somebody else reads it", "In another country the month comes first. They read 05, 06, 07 as May 6. Nobody wrote anything wrong.", [date("05", "06", "07", tone="bad")], "6 May instead of 5 June"),
      ("The year may come first too", "A third office writes 07, 06, 05: the part that counts most stands first, as in a number. Read from your side it is 7 June 2005.", [date("07", "06", "05", tone="seen")], "The same date, from the other end"),
      ("Memory has the same trouble", "A number of several bytes is laid into several boxes. The high byte may come first or last, and the boxes do not say which.", [date("05", "06", "07")]))
fig("endian", "modes/endian", "One word, two orders", {"value": "12AB34CD", "bytes": 4, "order": "big", "start": 100}, "Change the order, then type a number that reads the same from both ends.", wide=True)
fig("ex-end-two", "modes/endian", "Two bytes, little end first", {"value": "1234", "bytes": 2, "order": "little", "start": 40})
fig("ex-end-four", "modes/endian", "Which byte stands at 202?", {"value": "0A1B2C3D", "bytes": 4, "order": "little", "start": 200})
fig("ex-end-swap", "modes/endian", "Read by the other machine", {"value": "0301", "bytes": 2, "order": "big", "start": 10})
LAID = [{"t": "LOAD R1, X", "words": 2}, {"t": "ADD R1, R2", "words": 1}, {"t": "STORE R1, Y", "words": 2}, {"t": "HALT", "words": 1}]
fig("layout", "modes/layout", "Every instruction gets its address", {"code": LAID, "start": 1000, "bytes": 4, "by": "byte"}, "Change what an address names, and compare the last row.", wide=True)
fig("ex-lay-word", "modes/layout", "Word addressable", {"code": [{"t": "MOVE", "words": 1}, {"t": "LOAD", "words": 2}, {"t": "ADD", "words": 1}, {"t": "STORE", "words": 2}], "start": 500, "bytes": 4, "by": "word"})
fig("ex-lay-int", "modes/layout", "An interrupt in the middle", {"code": [{"t": "LOAD", "words": 2}, {"t": "CALL", "words": 2}, {"t": "ADD", "words": 1}, {"t": "HALT", "words": 1}], "start": 200, "bytes": 2, "by": "byte", "ask": 1})

# ================================================================ 7 the stack and calls
def notes(*rows, now=None, say):
    at = "phone" if "phone" in say else "door" if "door" in say else "pot"
    return [things(("pot", "pot", "The kitchen"), ("phone", "phone", "The phone"), ("door", "door", "The door"), now=at), boxes("n", *rows, title="Notes, the newest on top", now=now), boxes("d", ("now", say), title="What you are doing", now="now", beside=True)]


story("doorbell", "Cooking, a phone call, the doorbell", "The last note written is the first one needed.",
      ("You cook from a recipe", "You are at line 7. As long as nobody disturbs you, your finger on the line is all you need to remember.", notes((3, ""), (2, ""), (1, ""), say="recipe, line 7")),
      ("The phone rings", "Before you go you write “recipe, line 8” on a note: the line where you will go on, not the one you have just done.", notes((3, ""), (2, ""), (1, "recipe, line 8"), now=1, say="on the phone")),
      ("In the middle of the call, the doorbell", "One more note, on top of the first: “phone, Asha waits”. The first note is still there, under it.", notes((3, ""), (2, "phone, Asha waits"), (1, "recipe, line 8"), now=2, say="at the door")),
      ("Back again: take the top note", "The door is done. The note on top says where to go: to the phone. You throw the note away, and the other one is on top now.", notes((3, ""), (2, ""), (1, "recipe, line 8"), now=1, say="on the phone")),
      ("And once more", "The call is over. The last note leads back to line 8. The notes came off in the opposite order, and nothing was mixed up.", notes((3, ""), (2, ""), (1, ""), say="recipe, line 8"), "Last in, first out"))
DOWN, UP = {"grows": "down", "sp": "top"}, {"grows": "up", "sp": "top"}
fig("stack", "modes/stack", "A pointer and a pile", {"sp": 500, "order": DOWN, "tries": [{"name": "Push and pop", "lines": ["PUSH 7", "PUSH 3", "POP", "PUSH 9"]}, {"name": "2 + 3 × 4", "lines": ["PUSH 2", "PUSH 3", "PUSH 4", "MUL", "ADD"]}]}, "Write your own list, and let the stack grow the other way.", wide=True)
fig("ex-pushes", "modes/stack", "Four operations", {"sp": 100, "order": DOWN, "orders": False, "tries": [{"name": "The question", "lines": ["PUSH 5", "PUSH 8", "POP", "PUSH 2"]}]})
fig("ex-free", "modes/stack", "SP at the first free place", {"sp": 200, "order": {"grows": "up", "sp": "free"}, "orders": False, "tries": [{"name": "The question", "lines": ["PUSH 4", "PUSH 6", "PUSH 1", "POP"]}]})
fig("ex-postfix", "modes/stack", "A sum without brackets", {"sp": 300, "order": DOWN, "orders": False, "tries": [{"name": "The question", "lines": ["PUSH 9", "PUSH 2", "PUSH 3", "MUL", "SUB"]}]})
fig("call", "modes/call", "The way back lies on the stack", {"start": {"pc": 2000, "sp": 4000}, "order": DOWN, "call": 4, "pc": 4, "psw": 4, "body": 8, "choose": True, "tries": [
    {"name": "one call and back", "todo": ["2600", "ret"]}, {"name": "a call in a call", "todo": ["2600", "3000"]}, {"name": "and both returns", "todo": ["2600", "3000", "ret", "ret"]}]}, "Let one routine call another, and watch which address comes off first.", wide=True)
fig("ex-call-one", "modes/call", "SP after one call", {"start": {"pc": 800, "sp": 6000}, "order": DOWN, "call": 4, "pc": 2, "psw": 2, "tries": [{"name": "one call", "todo": ["1200"]}]})
fig("ex-call-nest", "modes/call", "Two calls, one inside the other", {"start": {"pc": 100, "sp": 900}, "order": DOWN, "call": 2, "pc": 2, "body": 6, "tries": [{"name": "two calls, one return", "todo": ["300", "500", "ret"]}]})
fig("ex-call-hex", "modes/call", "A stack that grows upward", {"hex": True, "start": {"pc": 0x3FFC, "sp": 0x01FE}, "order": UP, "call": 4, "pc": 2, "psw": 2, "tries": [{"name": "one call", "todo": ["5000"]}]})
fig("windows", "modes/windows", "The window slides", {"windows": 4, "ins": 8, "locals": 8, "globals": 8, "depth": 3}, "Go one call deeper, until the windows run out.", wide=True)
fig("ex-win-count", "modes/windows", "Count each register once", {"windows": 5, "ins": 4, "locals": 6, "globals": 10, "depth": 2})
fig("ex-win-spill", "modes/windows", "More calls than windows", {"windows": 3, "ins": 6, "locals": 10, "globals": 8, "depth": 5})

# ================================================================ 8 trace a program
def book(*rows):
    return {"id": "b", "kind": "table", "cols": ["what happened", "purse", "bank"], "rows": [{"id": f"r{i}", "cells": list(r), **({"tone": "now"} if i == len(rows) - 1 else {})} for i, r in enumerate(rows)]}


DAY = [("morning", "200", "1000"), ("bus: 20", "180", ""), ("from the bank: 500", "680", "500"), ("lunch: 80", "600", "")]
story("purse", "Where did the money go?", "An empty box means: as before.",
      ("Two numbers in the morning", "You want to know in the evening how much money you have. Keeping both numbers in your head all day will go wrong. So you draw two columns.", [book(*DAY[:1])]),
      ("One row for each thing that happens", "The bus costs 20. The purse changes, the bank does not. So only one box gets a number.", [book(*DAY[:2])]),
      ("Some things change both", "500 move from the bank to the purse. One row, two new numbers.", [book(*DAY[:3])]),
      ("The answer stands at the bottom", "For each column take the last number in it: 600 in the purse, 500 in the bank. You never had to remember anything.", [book(*DAY)], "Purse 600, bank 500"))


def prog(name, *lines):
    return {"name": name, "lines": list(lines)}


SUM3 = prog("Add three numbers", "MOV R1, #3", "MOV R2, #100", "MOV R3, #0", "L: ADD R3, (R2)+", "DEC R1", "BNZ L", "MOV (200), R3", "HALT")
fig("trace", "modes/trace", "Write only what changes", {"programs": [SUM3, prog("No loop", "MOV R1, (100)", "MOV R2, #4", "ADD R1, R2", "MOV (200), R1", "HALT")], "regs": {"R1": 0, "R2": 0, "R3": 0}, "mem": {"100": 6, "101": 9, "102": 5}, "say": "The words at 100, 101 and 102 hold 6, 9 and 5."}, "Guess the next row before you press the arrow.", wide=True)
fig("ex-straight", "modes/trace", "Five lines, no jump", {"programs": [prog("The question", "MOV R1, #6", "MOV R2, R1", "ADD R2, R1", "SUB R1, #2", "ADD R1, R2")], "regs": {"R1": 0, "R2": 0}})
fig("ex-store", "modes/trace", "An address that was calculated", {"programs": [prog("The question", "MOV R1, #2", "MOV R2, 50(R1)", "ADD R2, #50", "MOV (R2), #9")], "regs": {"R1": 0, "R2": 0}, "mem": {"50": 8, "52": 3}})
fig("ex-loop-mem", "modes/trace", "A loop that changes memory", {"programs": [prog("The question", "MOV R1, #4", "MOV R2, #300", "L: ADD (R2), R1", "INC R2", "DEC R1", "BNZ L", "HALT")], "regs": {"R1": 0, "R2": 0}, "mem": {"300": 10, "301": 10, "302": 10, "303": 10, "304": 10}})
ONES = prog("Shift right", "L: CMP A, #0", "JZ END", "MOV B, A", "AND B, #1", "ADD C, B", "SHR A", "JMP L", "END: HALT")
RING = prog("Rotate through carry", "MOV B, #8", "L: RRC A", "JC ONE", "JMP NEXT", "ONE: INC C", "NEXT: DEC B", "BNZ L", "HALT")
fig("bits", "modes/bits", "The last bit falls out", {"programs": [ONES], "regs": {"A": 22, "B": 0, "C": 0}, "bits": 8, "show": "A", "count": "C", "set": {"A": {"min": 0, "max": 255}}}, "Choose another A and say the result before the loop runs.", wide=True)
fig("ex-ones", "modes/bits", "Count for A = 45", {"programs": [ONES], "regs": {"A": 45, "B": 0, "C": 0}, "bits": 8, "show": "A", "count": "C"})
fig("ex-times", "modes/trace", "Shift and add", {"programs": [prog("The question", "MOV R3, #0", "L: CMP R2, #0", "JZ END", "ADD R3, R1", "DEC R2", "JMP L", "END: HALT")], "regs": {"R1": 7, "R2": 3, "R3": 0}})
fig("ex-ring", "modes/bits", "A ring of nine bits", {"programs": [RING], "regs": {"A": 146, "B": 0, "C": 0}, "bits": 8, "show": "A", "count": "C", "carry": True, "ring": True})
SWAP = prog("XOR three times", "XOR R1, R2", "XOR R2, R1", "XOR R1, R2")
fig("swap", "modes/swap", "Two numbers change places", {"a": 12, "b": 5, "programs": [SWAP, prog("Copy only", "MOV R1, R2", "MOV R2, R1"), prog("With a third register", "MOV R3, R1", "MOV R1, R2", "MOV R2, R3")]}, "The names at the left say what each register is made of.", wide=True)
fig("ex-swap-bad", "modes/swap", "The wrong order", {"a": 9, "b": 6, "programs": [prog("The question", "XOR R1, R2", "XOR R1, R2", "XOR R2, R1")]})
fig("one-register", "formats/statement", "One register is enough, or not", {"tries": ["Z = X * Y * W + V", "Z = X * Y * W ^ V", "Z = X + Y * W"], "machines": ["1"], "values": {"X": 2, "Y": 3, "W": 2, "V": 2}}, "Watch for a STORE before the last line: there a value had to be put aside.", wide=True)
fig("ex-one-left", "formats/statement", "From left to right", {"tries": ["Z = X - Y - W"], "machines": ["1"], "values": {"X": 9, "Y": 4, "W": 3}})
fig("ex-one-wait", "formats/statement", "A value has to wait", {"tries": ["Z = X - Y * W"], "machines": ["1"], "values": {"X": 20, "Y": 4, "W": 3}})


def check(write=False):
    have = {os.path.basename(f)[:-5] for f in glob.glob(os.path.join(DIR, "coa-04-*.json"))}
    for name, spec in FIGS.items():
        path, text = os.path.join(DIR, f"{name}.json"), json.dumps(spec, ensure_ascii=False, indent=1) + "\n"
        if write:
            with open(path, "w", encoding="utf-8") as f:
                f.write(text)
        else:
            assert name in have and open(path, encoding="utf-8").read() == text, f"{name}.json is not up to date: run this file with --write"
    assert write or not have - set(FIGS), f"no longer written here: {sorted(have - set(FIGS))}"
    print(f"{len(FIGS)} figure files of chapter 4")


if __name__ == "__main__":
    check("--write" in sys.argv)
