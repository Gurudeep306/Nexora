"""The real situations Chapter 6 starts from (story scenes, drawn with _story.py).
A small desk with books carries the first three lessons.

    python3 content/gate-notes/_checks/os/ch6_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _story import Story  # noqa: E402

A = {"tone": "accent", "fill": "accent"}
I = {"tone": "ink", "fill": "none"}
W = {"tone": "warning", "fill": "warning"}
D = {"tone": "danger", "fill": "danger"}
G = {"tone": "info", "fill": "info"}


def desk():
    s = Story("os-story-desk", "A small desk and a long shelf",
              "The desk has room for three books. All the books stand on a shelf in the next room. In the morning the desk is empty.", 380, 440)
    s.text("dl", (190, 32), (170, 25), "The desk (memory)", size=13, tone="muted")
    for i in range(3):
        s.box(f"d{i}", (50 + 96 * i, 45, 90, 60), (29 + 96 * i, 38, 90, 54), "", size=14)
    s.icon("u", "user", (500, 72), (170, 330), "You")
    s.text("sl", (320, 165), (170, 128), "The shelf in the next room (disk)", size=13, tone="muted")
    for i, b in enumerate(["Maths", "Physics", "Atlas", "Poems", "History", "Art"]):
        s.box(f"s{i}", (32 + 97 * i, 180, 91, 50), (29 + 96 * (i % 3), 140 + 58 * (i // 3), 90, 50), b, size=13)
    s.text("t", (320, 275), (170, 275), "", size=15)
    s.text("say", (320, 340), (170, 415), "", size=15, weight="bold")
    s.step("You need the maths book. It is not on the desk. In a computer this is a page fault.",
           u=A, s0=W, t="Looking for: Maths", say="Not here: a page fault")
    s.step("You walk to the shelf, bring it back and open it. The walk takes a while. Nothing was brought that you did not ask for.",
           s0=A, d0={**A, "label": "Maths"}, t="One walk", say="Demand paging")
    s.step("For the next half hour you work with the maths book. You look into it a hundred times, and no walk is needed.",
           s0=I, t="100 looks, 0 walks", say="All hits")
    s.step("Physics and the atlas are fetched in the same way, each when it is needed for the first time. Now the desk is full.",
           d0=I, d1={**A, "label": "Physics"}, d2={**A, "label": "Atlas"}, s1=A, s2=A, t="3 walks so far", say="The desk is full")
    s.step("Now you need the poems. One book has to leave. You wrote notes into the physics book, so it must be carried back to the shelf first.",
           s1=I, s2=I, s3=W, d2=I, d1={**W, "label": "Physics"}, t="Notes in it: a dirty page", say="Write back, then fetch")
    s.step("The poems take its place, and you go on reading exactly where you stopped.",
           s3=A, d1={**A, "label": "Poems"}, t="", say="The same line is read again")
    s.step("Three places were enough for six books. It works as long as you do not have to walk too often.",
           s3=I, d1=I, u=I, say="Small desk, many books")
    s.save()


def victim():
    s = Story("os-story-victim", "Which book has to go?",
              "Three books are on the desk. So far you used them in this order: Maths, Physics, Atlas, Maths. Now you need a fourth one, Poems.", 350, 430)
    for i, (b, x) in enumerate([("Maths", 118), ("Physics", 320), ("Atlas", 522)]):
        s.box(f"d{i}", (x - 80, 40, 160, 50), (15, 30 + 78 * i, 110, 50), b, size=15)
        s.text(f"n{i}", (x, 112), (235, 60 + 78 * i), "", size=13, tone="muted")
    s.text("f", (320, 170), (170, 280), "", size=14)
    s.text("t", (320, 220), (170, 325), "", size=15)
    s.text("say", (320, 290), (170, 400), "", size=15, weight="bold")
    s.step("One book must leave. Let us ask three different people for advice, and afterwards see who was right.",
           d0=W, d1=W, d2=W, say="Who has to go?")
    s.step("The first one says: the book that came first leaves first. Maths came first, so Maths goes.",
           d0=D, d1=I, d2=I, n0="came 1st", n1="came 2nd", n2="came 3rd", t="Victim: Maths", say="FIFO")
    s.step("The second one says: look at the last use. Maths was used a moment ago. Physics was not used for the longest time, so Physics goes.",
           d0=A, d1=D, n0="used just now", n1="used 3 steps ago", n2="used 2 steps ago", t="Victim: Physics", say="LRU")
    s.step("The third one knows the future. After Poems you will need Maths, then Physics, and the atlas never again. So the atlas goes.",
           d0=A, d1=A, d2=D, n0="needed next", n1="needed after that", n2="never again", f="Next: Maths, Physics", t="Victim: Atlas", say="OPT")
    s.step("Now count the walks for the next two books. FIFO sent Maths away and has to fetch it again at once. In this case it then loses Physics as well.",
           d0=D, d1=D, d2=I, n0="walk", n1="walk", n2="", t="FIFO: 2 more walks", say="The oldest was the busiest")
    s.step("LRU kept Maths. Only Physics has to be fetched. OPT needs no walk at all, but nobody can look into the future.",
           d0=A, d1=W, n0="there", n1="walk", t="LRU: 1 walk, OPT: 0", say="The past is a good guess")
    s.save()


def crowded():
    s = Story("os-story-crowded-desk", "Too many people at one table",
              "A table with room for six books. Each student needs three books for the exercise: text, notes and formulas.", 360, 420)
    for i in range(6):
        s.box(f"b{i}", (68 + 86 * i, 110, 78, 50), (29 + 96 * (i % 3), 105 + 58 * (i // 3), 90, 50), "", size=14)
    for i, (n, wx, nx) in enumerate([("Asha", 150, 60), ("Ravi", 320, 170), ("Meera", 490, 280)]):
        s.icon(f"u{i}", "user", (wx, 45), (nx, 40), n, r=22, hidden=True)
    s.text("t", (320, 215), (170, 255), "", size=15)
    s.box("w0", (190, 240, 260, 26), (40, 280, 260, 26), "")
    s.box("w", (190, 240, 130, 26), (40, 280, 130, 26), "", tone="accent", hidden=True)
    s.text("wl", (320, 288), (170, 328), "Work done", size=12, tone="muted")
    s.text("say", (320, 335), (170, 395), "", size=15, weight="bold")

    def bar(p):
        return {"w": 260 * p}
    s.step("Asha is alone. All three books are on the table, and the work goes well. Half of the table is empty.",
           u0=A, **{f"b{i}": {**A, "label": "Asha"} for i in range(3)}, w="on", t="1 student, 3 places used", say="Good, but there is still room")
    s.step("Ravi comes too. Six books, six places. Both can work without getting up. Together they do twice as much.",
           u0=I, u1=G, **{f"b{i}": I for i in range(3)}, **{f"b{i}": {**G, "label": "Ravi"} for i in range(3, 6)}, w=bar(1), t="2 students, 3 places each", say="The table is just full")
    s.step("Meera wants to work as well. Now everybody has only two places, but still needs three books.",
           u0=W, u1=W, u2=W, **{f"b{i}": {**W, "label": n} for i, n in enumerate(["Asha", "Asha", "Ravi", "Ravi", "Meera", "Meera"])}, w=bar(0.6), t="3 students, 2 places each", say="One place too few for each")
    s.step("Whichever book is taken away, it is needed again a minute later. All three spend the day walking to the shelf.",
           u0=D, u1=D, u2=D, **{f"b{i}": D for i in range(6)}, w={**bar(0.08), **D}, t="Always walking, hardly working", say="Thrashing")
    s.step("Would a fourth student help, because so little is being done? No, that would make it worse. One has to wait outside instead.",
           u0=A, u1=G, u2="muted", **{f"b{i}": {**A, "label": "Asha"} for i in range(3)}, **{f"b{i}": {**G, "label": "Ravi"} for i in range(3, 6)}, w={**bar(1), **A}, t="2 work, 1 waits", say="Less at once, more done")
    s.step("When Asha is finished, Meera gets all three places. In the end she is ready earlier than she would have been in the crowd.",
           u0="muted", u2=A, **{f"b{i}": {**A, "label": "Meera"} for i in range(3)}, t="Everyone gets a full set", say="The working-set strategy")
    s.save()


def computers():
    s = Story("os-story-computers", "One computer that pretends to be three",
              "A small company has three computers: one for the website, one for mail, one for accounts.", 400, 460)
    X = [(120, 60), (320, 170), (520, 280)]
    for i, (n, ic) in enumerate([("Website", "globe"), ("Mail", "mail"), ("Accounts", "bank")]):
        s.icon(f"p{i}", ic, (X[i][0], 45), (X[i][1], 40), n, r=22)
        s.box(f"o{i}", (X[i][0] - 85, 110, 170, 40), (X[i][1] - 50, 105, 100, 40), "own OS", size=13)
        s.box(f"h{i}", (X[i][0] - 85, 160, 170, 40), (X[i][1] - 50, 155, 100, 40), "10 % busy", size=13)
    s.box("v", (35, 160, 570, 40), (10, 155, 320, 40), "Hypervisor", size=14, hidden=True)
    s.box("k", (35, 110, 570, 90), (10, 105, 320, 90), "One Linux kernel", size=14, hidden=True)
    s.box("m", (35, 215, 570, 44), (10, 210, 320, 44), "One real computer", size=14, hidden=True)
    s.text("t", (320, 300), (170, 320), "", size=15)
    s.text("say", (320, 360), (170, 430), "", size=15, weight="bold")
    s.step("Each of them has little to do. But all three have to be bought, cooled and repaired.",
           h0=W, h1=W, h2=W, t="3 computers, each 10 % busy", say="Safe, but wasteful")
    s.step("Now put a special program on one computer, the hypervisor. It gives each system what looks like a whole computer. All three move in without being changed.",
           h0="off", h1="off", h2="off", v=A, m={**I}, t="1 computer, 30 % busy", say="Three virtual machines")
    s.step("The operating system of the mail machine wants to change the page tables of the computer. It believes the computer is its own.",
           o1=W, v=I, t="A privileged instruction", say="That could harm the others")
    s.step("The CPU does not allow it and traps. The hypervisor does what was wanted, but only for the virtual computer of the mail machine.",
           v=A, o1=A, t="Trap, then imitate", say="Trap and emulate")
    s.step("The website is broken into. The intruder has only this one virtual machine. Mail and accounts go on as before.",
           p0=D, o0=D, o1=I, v=I, t="", say="Separate, although on one computer")
    s.step("A lighter way: if all three can use the same Linux, one kernel is enough. It shows each program only its own files, processes and network.",
           p0=I, o0="off", o1="off", o2="off", v="off", k=A, t="No second or third OS in memory", say="Three containers")
    s.step("Containers start fast and need little. But all of them depend on the same kernel. If it has a hole, all are in danger.",
           k=W, t="Light, but less separate", say="VM or container? It depends")
    s.save()


SCENES = [desk, victim, crowded, computers]

if __name__ == "__main__":
    for f in SCENES:
        f()
    print(f"Chapter 6: {len(SCENES)} story scenes current")
