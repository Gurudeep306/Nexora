"""The real situations Chapter 7 starts from (story scenes, drawn with _story.py).

    python3 content/gate-notes/_checks/os/ch7_stories.py --write   # regenerate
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


def row(s, wy, ny, n=12):
    """A row of n numbered pages, s0 … s11."""
    for k in range(n):
        s.box(f"s{k}", (32 + 48 * k, wy, 46, 46), (14 + 26 * k, ny, 25, 44), "", size=14)
        s.text(f"n{k}", (55 + 48 * k, wy + 64), (26 + 26 * k, ny + 60), str(k), size=12, tone="muted")


def folder():
    s = Story("os-story-folder", "From a name to the bytes",
              "You want to read notes.txt. The disk itself knows no names, only numbered blocks.", 370, 440)
    s.text("h0", (105, 38), (170, 22), "Directory", size=13, tone="muted")
    s.box("d0", (20, 50, 170, 42), (40, 32, 260, 38), "notes.txt: 42", size=14)
    s.box("d1", (20, 98, 170, 42), (40, 74, 260, 38), "", size=14)
    s.text("h1", (325, 38), (170, 138), "Record 42 (inode)", size=13, tone="muted")
    s.box("i0", (235, 50, 180, 42), (40, 148, 260, 38), "5000 bytes, owner Asha", size=13)
    s.box("i1", (235, 98, 180, 42), (40, 190, 260, 38), "names: 1", size=13)
    s.text("h2", (540, 38), (170, 254), "Blocks on the disk", size=13, tone="muted")
    for k, b in enumerate((7, 91)):
        s.box(f"b{k}", (460 + 82 * k, 68, 76, 50), (62 + 112 * k, 264, 104, 42), f"block {b}", size=13)
    s.icon("u", "user", (320, 205), (60, 350), "You", r=22)
    s.text("t", (320, 270), (205, 352), "", size=14)
    s.text("say", (320, 335), (170, 425), "", size=15, weight="bold")
    s.step("The directory is only a list of names, each with a number. For notes.txt it says 42.",
           u=A, d0=A, t="notes.txt leads to 42", say="First the name")
    s.step("Record 42 knows everything about the file: how long it is, who owns it, who may read it, and where it is. The name is not in the record.",
           d0=I, i0=A, t="May Asha read it? Yes", say="Then the record")
    s.step("The record names the blocks: 7 and 91. Now the disk can be asked, because it understands numbers.",
           i0=I, b0=A, b1=A, t="Read blocks 7 and 91", say="At last the bytes")
    s.step("All this is done once, when you open the file. You get a small number back. From now on it is enough to say: go on reading number 3.",
           b0=I, b1=I, t="open() gives you: 3", say="The file descriptor")
    s.step("Now give the file a second name. Only a second line is written into the directory, with the same number 42. The bytes are not copied.",
           d1={**A, "label": "copy.txt: 42"}, i1={**A, "label": "names: 2"}, t="Two names, one file", say="A hard link")
    s.step("Delete notes.txt. One line disappears, and the record counts one name. The file is still there, under the other name.",
           d0="off", d1=I, i1={**A, "label": "names: 1"}, t="Still there: copy.txt", say="Deleting removes a name")
    s.step("Only when the last name is gone, and nobody has the file open, are the blocks free for others.",
           d1="off", i1={**W, "label": "names: 0"}, b0="muted", b1="muted", t="No name left", say="Now the space is free")
    s.save()


def notebook():
    s = Story("os-story-notebook", "Where does the story go on?",
              "A notebook with 12 pages is shared by several people. You begin to write a story on it.", 300, 350)
    s.text("t", (320, 40), (170, 35), "", size=15)
    row(s, 62, 60)
    s.box("l", (195, 160, 250, 46), (45, 155, 250, 46), "", size=14, hidden=True)
    s.text("say", (320, 260), (170, 315), "", size=15, weight="bold")
    taken = (0, 1, 5, 6, 10)
    s.step("Pages 0, 1, 5, 6 and 10 belong to others. Your first two parts go on pages 3 and 4, side by side. You only have to remember: begins at 3, length 2.",
           **{f"s{k}": {**I, "label": "x"} for k in taken}, s3={**A, "label": "1"}, s4={**A, "label": "2"}, l={**I, "label": "start 3, length 2"}, t="All in one piece", say="Contiguous")
    s.step("Now comes part 3. The next page would be 5, and it is taken. You would have to move the whole story to another place.",
           s5=D, t="No room to grow", say="The neighbour is in the way")
    s.step("Another way: go on at any free page, and write at the bottom of page 4: \"continued on page 9\".",
           s5=I, s9={**A, "label": "3"}, l="page 4 says: go to 9", t="Any free page will do", say="Linked")
    s.step("Part 4 goes to page 2, and page 9 says so. To find part 4 you must read all the notes on the way: 3, 4, 9, 2.",
           s2={**A, "label": "4"}, s3=W, s4=W, s9=W, l="3, then 4, then 9, then 2", t="4 pages read to reach part 4", say="Easy to grow, slow to jump")
    s.step("The third way: keep one page, here page 8 (marked L), only for a list of your pages. Now you can jump.",
           s3=I, s4=I, s9=I, s2=I, s8={**G, "label": "L"}, l={**G, "label": "list: 3, 4, 9, 2"}, t="One page just for the list", say="Indexed")
    s.step("Part 4? Look at line 4 of the list and go to page 2. Two steps for every part, near or far. Unix files work with such lists.",
           s2=A, t="2 pages read to reach part 4", say="Grow and jump, for one extra page")
    s.save()


def courier():
    s = Story("os-story-courier", "One street, four parcels",
              "A street with houses 0 to 9. The courier stands at house 4. The calls came in this order: 9, 0, 8, 1.", 300, 350)
    for k in range(10):
        s.box(f"h{k}", (40 + 56 * k, 120, 52, 46), (11 + 32 * k, 115, 30, 44), str(k), size=14)

    def at(k):
        return ((66 + 56 * k, 72), (26 + 32 * k, 75))
    s.icon("c", "truck", *at(4), "", r=20, nr=15, moves=True)
    s.text("t", (320, 205), (170, 205), "", size=15)
    s.text("say", (320, 260), (170, 310), "", size=15, weight="bold")
    wait = {f"h{k}": W for k in (0, 1, 8, 9)}
    s.step("In the order of the calls: first up to house 9.", **{**wait, "h9": A}, c={**A, "at": at(9)}, t="4 to 9: 5 steps", say="First come, first served")
    s.step("Then all the way down to house 0.", c={"at": at(0)}, h0=A, t="5 + 9 = 14 steps", say="Past 8 and 1, without stopping")
    s.step("Up again to 8, and down again to 1. The courier has driven through the street four times.",
           c={"at": at(1)}, h8=A, h1=A, t="5 + 9 + 8 + 7 = 29 steps", say="29 steps")
    s.step("Again from the beginning. This time always the nearest house: from 4 to 1, then 0, then 8 and 9.",
           **{**wait, "h0": A, "h1": A, "h8": A, "h9": A}, c={"at": at(9)}, t="3 + 1 + 8 + 1 = 13 steps", say="Nearest first")
    s.step("That is short. But suppose new calls keep coming from houses 0 to 3. They are always nearer, and house 9 waits all day.",
           c={"at": at(2)}, h9=D, h8=D, h0=I, h1=W, h2=W, h3=W, t="House 9 is still waiting", say="Somebody can starve")
    s.step("So drive like a lift. Up first, taking everybody on the way: 8 and 9.",
           h2=I, h3=I, **{**wait, "h8": A, "h9": A}, c={"at": at(9)}, t="4 + 1 = 5 steps", say="One direction first")
    s.step("Then turn round and take the others on the way down: 1 and 0. Nearly as short, and nobody is forgotten.",
           h1=A, h0=A, c={"at": at(0)}, t="4 + 1 + 8 + 1 = 14 steps", say="The elevator algorithm")
    s.save()


def kettle():
    s = Story("os-story-kettle", "Waiting for a slow thing",
              "You have work to do, and you also need hot water. The kettle takes four minutes. You are the CPU, the kettle is a device.", 340, 410)
    s.icon("u", "user", (130, 70), (65, 55), "You (CPU)")
    s.icon("h", "users", (320, 70), (170, 55), "Helper (DMA)", hidden=True)
    s.icon("k", "coffee", (510, 70), (275, 55), "Kettle (device)")
    s.arrow("e", "u", "k", hidden=True)
    s.text("tl", (320, 158), (170, 140), "Your minutes", size=13, tone="muted")
    for i in range(4):
        s.box(f"m{i}", (120 + 102 * i, 172, 94, 44), (14 + 79 * i, 155, 74, 44), "", size=13)
    s.text("t", (320, 250), (170, 250), "", size=15)
    s.text("say", (320, 305), (170, 365), "", size=15, weight="bold")
    s.step("First way: you stand there and look. Ready? No. Ready? No. After four minutes the water boils. You have done nothing else.",
           u=W, k=A, e="on", **{f"m{i}": {**W, "label": "stare"} for i in range(4)}, t="0 minutes of work", say="Polling")
    s.step("Second way: a kettle that whistles. You switch it on and go back to your work.",
           u=A, e="off", k=A, m0={**A, "label": "work"}, m1={**A, "label": "work"}, m2={**A, "label": "work"}, m3={**A, "label": "work"}, t="", say="Do something else meanwhile")
    s.step("It whistles. You put your work aside, take the water, and go on where you stopped.",
           k=G, m3={**G, "label": "fetch"}, t="One short interruption", say="An interrupt")
    s.step("Now imagine that it whistles for every single cup, and you need a hundred. You hardly get anything done, although you never wait.",
           k=D, u=W, **{f"m{i}": {**W, "label": "fetch"} for i in range(4)}, t="100 cups, 100 whistles", say="Too many interruptions")
    s.step("Third way: a helper. You say once: fill these hundred cups and put them on that table.",
           h=A, u=A, k=I, **{f"m{i}": {**A, "label": "work"} for i in range(4)}, t="One order", say="DMA")
    s.step("The helper calls you once, when all is done. Now and then the helper needs the narrow door just when you do. Then you wait for a moment.",
           h=G, m3={**G, "label": "done!"}, t="100 cups, 1 call", say="One interrupt for a whole block")
    s.save()


def disks():
    s = Story("os-story-disks", "One extra disk that protects three",
              "Three disks hold your data. We look at one single bit on each. On the fourth disk we write a helper bit.", 320, 420)
    names = ["Disk 1", "Disk 2", "Disk 3", "Extra disk"]
    for i, n in enumerate(names):
        s.icon(f"d{i}", "disk", (100 + 147 * i, 60), (45 + 83 * i, 50), n, r=24, nr=22)
        s.box(f"b{i}", (65 + 147 * i, 130, 70, 50), (15 + 83 * i, 120, 60, 48), "101"[i] if i < 3 else "?", size=20, mono=True)
    s.text("t", (320, 220), (170, 220), "", size=15)
    s.text("say", (320, 280), (170, 375), "", size=15, weight="bold")
    s.step("The rule for the helper bit: the number of 1s in the whole row must be even.",
           b3=A, d3=A, t="1, 0, 1: that is two 1s", say="Count the 1s")
    s.step("There are two 1s already. Two is even, so the helper bit is 0. This is called parity.",
           b3="0", t="1 + 0 + 1 + 0: even", say="The parity bit is 0")
    s.step("One night disk 3 breaks. Its bit is gone, and there is no copy of it anywhere.",
           d3=I, b3=I, d2=D, b2={**D, "label": "?"}, t="1, 0, ?, 0", say="A disk is dead")
    s.step("Look at the others: 1, 0 and 0. That is one 1, and one is odd. But the number must be even. So the lost bit was a 1.",
           d0=A, d1=A, d3=A, b0=A, b1=A, b3=A, t="1, 0, ?, 0 needs one more 1", say="The lost bit must be 1")
    s.step("Put in a new disk and write the 1 onto it. The same is done for all bits of the disk. Nothing is lost.",
           d2=A, b2={**A, "label": "1"}, t="All data is back", say="The rebuild")
    s.step("It works for any one of the four disks. But if two fail at the same time, there are two question marks and only one rule.",
           d0=I, d3=I, b0=I, b3=I, d1=D, b1={**D, "label": "?"}, d2=D, b2={**D, "label": "?"}, t="One rule, two unknowns", say="One failure, not two")
    s.save()


def hotel():
    s = Story("os-story-hotel", "Who may open which door?",
              "A hotel with many guests and a few people who work there. Not every door is for everybody.", 380, 440)
    s.icon("g", "user", (110, 70), (60, 50), "Guest")
    s.icon("r", "bell", (320, 70), (170, 50), "Reception")
    s.icon("k", "key", (530, 70), (280, 50), "Card", hidden=True)
    for i, n in enumerate(["Room 12", "Gym", "Kitchen"]):
        s.icon(f"d{i}", "doorclosed", (180 + 140 * i, 190), (60 + 110 * i, 185), n)
    s.text("t", (320, 275), (170, 285), "", size=15)
    s.text("say", (320, 335), (170, 395), "", size=15, weight="bold")
    s.step("At the reception the guest shows a passport. This is not about doors yet, only about the question: who are you?",
           g=A, r=A, t="Passport checked", say="Authentication")
    s.step("Then the guest gets a card. It says what the guest may do: open room 12 and the gym. Nothing about the kitchen.",
           k=A, r=I, t="Room 12: yes. Gym: yes.", say="Rights")
    s.step("At the door of room 12, nobody asks for the passport again. The door only looks at the card.",
           d0={**A, "icon": "door"}, t="Card opens room 12", say="Checked at every door")
    s.step("The guest is curious and tries the kitchen. It is not on the card. No right means no.",
           d0={**I, "icon": "doorclosed"}, d2=D, t="Kitchen: not on the card", say="Default: no")
    s.step("The card gets lost, and a stranger finds it. In the worst case the stranger can open two doors, not the whole hotel.",
           g=I, k=W, d0=W, d1=W, d2=I, t="The damage is small", say="Least privilege")
    s.step("One call to the reception, and the locks of these doors no longer accept the old card.",
           r=A, k={**D, "label": "Old card"}, d0=I, d1=I, t="The old card is worthless", say="Revocation")
    s.save()


SCENES = [folder, notebook, courier, kettle, disks, hotel]

if __name__ == "__main__":
    for f in SCENES:
        f()
    print(f"Chapter 7: {len(SCENES)} story scenes current")
