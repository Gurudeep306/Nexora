"""The real situations Chapter 2 starts from (story scenes, drawn with _story.py).

    python3 content/gate-notes/_checks/os/ch2_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _story import Story  # noqa: E402


def places(xs, y, ns, ny):
    """The same row of places on both canvases."""
    return [((x, y), (n, ny)) for x, n in zip(xs, ns)]


def counter():
    s = Story("os-story-counter", "One long job in front",
              "One CPU, and three pieces of work that want it: an hour of video export, and two letters you have just typed.", 330, 400)
    s.text("lq", (170, 40), (170, 30), "Ready queue", size=14)
    s.box("q", (30, 55, 330, 110), (15, 45, 310, 100), "")
    s.text("lc", (510, 40), (170, 190), "CPU", size=14)
    s.box("cpu", (440, 55, 140, 110), (100, 205, 140, 100), "")
    (q1, q2, q3) = places([290, 195, 95], 100, [270, 170, 70], 85)
    on = ((510, 100), (170, 245))
    s.icon("vid", "video", *q1, "Export: 1 hour", moves=True)
    s.icon("a", "keyboard", *q2, "Key: 2 ms", moves=True, r=22)
    s.icon("b", "keyboard", *q3, "Key: 2 ms", moves=True, r=22)
    s.text("t", (320, 225), (170, 335), "", size=15)
    s.text("say", (320, 285), (170, 380), "", size=15, weight="bold")
    s.step("The CPU is free. The export came first, the two key presses after it. First come, first served picks the export.",
           vid="accent", say="Who goes first?")
    s.step("The export runs. The keys need two thousandths of a second each, but they stand behind an hour of work. Your letters do not appear.",
           vid={"at": on}, a="danger", b="danger", t="Each key waits 1 hour", say="A long job blocks everyone")
    s.step("Now try another rule: let the short work go first. The export goes back into the line, and the first key runs.",
           vid={"at": q2, "tone": "ink", "fill": "none"}, a={"at": on, "tone": "accent", "fill": "accent"}, b={"at": q1, "tone": "ink", "fill": "none"}, t="", say="Another rule")
    s.step("Two milliseconds later the second key runs. Both letters are on the screen before you can blink.",
           a="off", b={"at": on, "tone": "accent", "fill": "accent"}, vid={"at": q1}, t="The keys wait 0 and 2 ms", say="The letters appear at once")
    s.step("Then the export runs, 4 ms later than before. In an hour nobody will notice. The work is the same, only the order changed.",
           b="off", vid={"at": on, "tone": "accent", "fill": "accent"}, t="The export waits 4 ms", say="Same work, better order")
    s.save()


def till():
    s = Story("os-story-till", "One till, a full trolley and three bottles",
              "One till. A customer with a full trolley needs ten minutes. Behind them stand three people with one item each, one minute each.", 330, 400)
    s.icon("till", "shop", (75, 100), (170, 50), "Till", r=28)
    P = places([190, 300, 410, 520], 100, [50, 130, 210, 290], 160)
    s.icon("T", "cart", *P[0], "10 min", moves=True, r=24)
    for i, c in enumerate("abc"):
        s.icon(c, "user", *P[i + 1], "1 min", moves=True, r=20)
    for i in range(4):
        s.text(f"w{i}", (190 + 110 * i, 185), (50 + 80 * i, 235), "", size=14)
    s.text("sum", (355, 230), (170, 290), "", size=16)
    s.text("say", (320, 290), (170, 370), "", size=15, weight="bold")
    s.step("The trolley came first, so it is served first.", T="accent", say="In order of arrival")
    s.step("Now add up how long each one waits before being served: 0, 10, 11 and 12 minutes.",
           a="danger", b="danger", c="danger", w0="waits 0", w1="waits 10", w2="waits 11", w3="waits 12", sum="Total: 33 minutes", say="Everyone pays for the long one")
    s.step("Now the customer with the trolley says: go ahead. The three short ones move to the front.",
           a={"at": P[0], "tone": "accent", "fill": "accent"}, b={"at": P[1], "tone": "ink", "fill": "none"}, c={"at": P[2], "tone": "ink", "fill": "none"}, T={"at": P[3], "tone": "ink", "fill": "none"},
           w0="", w1="", w2="", w3="", sum="", say="Shortest first")
    s.step("Add up again: 0, 1, 2 and 3 minutes. The one with the trolley waits only three minutes.",
           w0="waits 0", w1="waits 1", w2="waits 2", w3="waits 3", sum="Total: 6 minutes", say="33 has become 6")
    s.step("The till works thirteen minutes in both cases and closes at the same time. Nobody worked faster. A short job in front costs the others little, a long one costs everyone a lot.",
           sum="6 instead of 33", say="Only the order has changed")
    s.save()


def teacher():
    s = Story("os-story-teacher", "Two minutes each, then the next",
              "A teacher and a line of three students. Asha needs 5 minutes, Ravi 1, Meena 3. The teacher knows none of this.", 340, 420)
    s.icon("t", "book", (85, 90), (170, 45), "Teacher", r=28)
    s.icon("clk", "timer", (85, 200), (290, 45), "2 minutes", r=22)
    P = places([230, 360, 490], 90, [60, 170, 280], 160)
    names = {"a": "Asha", "r": "Ravi", "m": "Meena"}
    for (k, n), p in zip(names.items(), P):
        s.icon(k, "user", *p, n, moves=True)
    s.text("h", (360, 165), (170, 235), "With the teacher: Asha", size=14)
    s.text("left", (360, 205), (170, 285), "", size=15)
    s.text("say", (320, 290), (170, 380), "", size=15, weight="bold")
    A = {"tone": "accent", "fill": "accent"}
    I = {"tone": "ink", "fill": "none"}
    s.step("Asha is first in line. She gets two minutes, and a timer runs.",
           a="accent", clk="accent", left="Asha still needs 3", say="One short turn")
    s.step("The timer rings. Asha is not finished, so she goes to the back of the line. Now it is Ravi's turn.",
           a={**I, "at": P[2]}, r={**A, "at": P[0]}, m={"at": P[1]}, h="With the teacher: Ravi", left="Ravi needs only 1", say="Not finished? Back of the line")
    s.step("Ravi's question takes one minute. He is done and leaves after three minutes in all. The teacher does not wait for the timer.",
           r="off", m={**A, "at": P[0]}, a={"at": P[1]}, h="With the teacher: Meena", left="Meena needs 3, gets 2", say="Short questions leave early")
    s.step("The timer rings for Meena. She has one minute left and goes behind Asha.",
           m={**I, "at": P[1]}, a={**A, "at": P[0]}, h="With the teacher: Asha", left="Asha needs 3, gets 2", say="Everybody's turn comes again")
    s.step("It goes on like this until all are done: Asha, then Meena, then Asha's last minute.",
           a={**I, "at": P[1]}, m={**A, "at": P[0]}, h="With the teacher: Meena", left="Meena 1, then Asha 1", say="Round and round")
    s.step("Nobody waited more than three minutes for a first answer, and nobody could hold the room. The teacher never had to know who needs how long.",
           m="off", a={**A, "at": P[0]}, h="With the teacher: Asha", left="First answers after 0, 2 and 3 minutes", say="Fair, without knowing the lengths")
    s.save()


def er():
    s = Story("os-story-er", "The most urgent goes first",
              "An emergency room with one doctor. Every patient gets a level: 1 is the most urgent, 5 the least.", 340, 420)
    s.text("lw", (170, 40), (170, 28), "Waiting", size=14)
    s.box("w", (30, 55, 330, 110), (15, 42, 310, 100), "")
    s.text("ld", (510, 40), (170, 185), "Doctor", size=14)
    s.box("d", (440, 55, 140, 110), (100, 200, 140, 100), "")
    P = places([90, 195, 300], 100, [65, 170, 275], 82)
    on = ((510, 100), (170, 240))
    s.icon("ank", "user", *P[0], "Ankle: 5", moves=True)
    s.icon("cut", "user", *P[1], "Deep cut: 3", moves=True)
    s.icon("hrt", "heart", *P[2], "Heart: 1", moves=True, hidden=True)
    s.text("t", (320, 215), (170, 335), "", size=15)
    s.text("say", (320, 290), (170, 390), "", size=15, weight="bold")
    A = {"tone": "accent", "fill": "accent"}
    I = {"tone": "ink", "fill": "none"}
    s.step("The ankle came first, then the deep cut. The doctor looks at the level, not at who came first, and takes the cut.",
           cut={**A, "at": on}, say="Level 3 goes before level 5")
    s.step("A heart attack comes in. Level 1 is more urgent than the cut. The doctor puts a pressure bandage on it and changes patients at once. That is preemption.",
           cut={**I, "at": P[1]}, hrt={**A, "hidden": False, "at": on}, say="The more urgent one interrupts")
    s.step("When that patient is stable, the doctor returns to the cut. The ankle is still waiting.",
           hrt="off", cut={**A, "at": on}, ank="warning", t="Ankle: waiting for 3 hours", say="And the ankle?")
    s.step("On a busy night, more urgent patients keep arriving. The ankle is never the most urgent. It may wait for ever: this is starvation.",
           cut="off", hrt={**A, "hidden": False, "at": on}, ank="danger", t="Ankle: waiting for 6 hours", say="Never the most important")
    s.step("So the nurse adds a rule: for every two hours of waiting, your level improves by one. The ankle climbs from 5 to 4, to 3, to 2.",
           ank={"label": "Ankle: now 2", "tone": "warning", "fill": "warning"}, t="Waiting counts", say="Aging")
    s.step("Now its turn comes for certain. Urgent patients still go first, but nobody is forgotten.",
           hrt="off", ank={**A, "at": on}, t="", say="Everyone's turn comes")
    s.save()


def cores():
    s = Story("os-story-cores", "Two cores: stay or move?",
              "Two cores, each with its own small, fast memory, the cache. Process A has been working on core 0 for a while.", 360, 450)
    for i, (x, n) in enumerate([(40, 12), (350, 177)]):
        s.box(f"c{i}", (x, 60, 250, 80), (n, 50, 150, 80), "")
        s.text(f"l{i}", (x + 125, 45), (n + 75, 35), f"Core {i}", size=14)
        s.box(f"k{i}", (x, 150, 250, 40), (n, 140, 150, 44), "cache: empty", size=14)
        s.text(f"q{i}", (x + 125, 285), (n + 75, 325), "waiting line", size=13)
    R = [((165, 92), (87, 80)), ((475, 92), (252, 80))]
    Q = [((95, 235), (45, 230)), ((235, 235), (130, 230)), ((475, 235), (252, 230))]
    s.icon("a", "video", *R[0], "A", moves=True, r=22)
    s.icon("b", "browser", *Q[0], "B", moves=True, r=22)
    s.icon("c", "music", *Q[1], "C", moves=True, r=22)
    s.text("say", (320, 335), (170, 415), "", size=15, weight="bold")
    A = {"tone": "accent", "fill": "accent"}
    s.step("While A runs on core 0, the cache there fills with A's data. A is fast now, because everything it needs is close at hand.",
           a="accent", k0={"label": "cache: A's data", "tone": "accent", "fill": "accent"}, say="A warm cache")
    s.step("Suppose A is moved to core 1. The cache there knows nothing about A. Everything must be fetched again from the slow main memory.",
           a={"at": R[1], "tone": "warning", "fill": "warning"}, k0={"label": "cache: A's data", "tone": "ink", "fill": "none"}, k1="warning", say="Moving means starting cold")
    s.step("So the first rule is: stay where you are. Back on core 0, A goes on at full speed.",
           a={**A, "at": R[0]}, k0="accent", k1="ink", say="Rule 1: stay")
    s.step("But look at core 1: it has nothing to do, while B and C wait at core 0. That is a waste too.",
           c1="danger", b="warning", c="warning", say="One idle, one overloaded")
    s.step("So core 1 pulls C over to its own side. C has waited long enough, and little of its data is in the other cache anyway.",
           c={**A, "at": R[1]}, c1="ink", k1={"label": "cache: C's data", "tone": "accent", "fill": "accent"}, b="ink", say="Rule 2: help an idle core")
    s.step("Both cores work, and only one process had to move. Every scheduler for several cores looks for this balance between staying and sharing.",
           say="Stay if you can, move if you must")
    s.save()


def brake():
    s = Story("os-story-brake", "A brake that must answer in time",
              "A small computer in a car. Every 5 ms it must read the wheel sensors and set the brakes. It also has other work, such as the display.", 330, 420)
    s.icon("car", "car", (90, 70), (60, 50), "Car")
    s.icon("cpu", "cpu", (320, 70), (170, 50), "Computer")
    s.icon("br", "clock", (550, 70), (280, 50), "Every 5 ms")
    s.box("line", (40, 160, 560, 46), (15, 150, 310, 46), "")
    s.box("j1", (40, 160, 112, 46), (15, 150, 62, 46), "brake", size=14, hidden=True)
    s.box("dsp", (152, 160, 336, 46), (77, 150, 186, 46), "display: 6 ms", size=14, hidden=True)
    s.box("j2", (488, 160, 112, 46), (263, 150, 62, 46), "brake", size=14, hidden=True)
    s.box("d1", (152, 160, 168, 46), (77, 150, 93, 46), "display", size=14, hidden=True)
    s.box("j3", (320, 160, 112, 46), (170, 150, 62, 46), "brake", size=14, hidden=True)
    s.box("d2", (432, 160, 168, 46), (232, 150, 93, 46), "display", size=14, hidden=True)
    s.text("t0", (40, 228), (15, 218), "0", size=13, anchor="start")
    s.text("t5", (320, 228), (170, 218), "5 ms", size=13)
    s.text("t10", (600, 228), (325, 218), "10 ms", size=13, anchor="end")
    s.text("say", (320, 290), (170, 380), "", size=15, weight="bold")
    s.text("r", (320, 255), (170, 280), "", size=14)
    s.step("At time 0 the first brake job runs. It needs 2 ms and must be done before 5 ms. That is easy.",
           car="accent", j1="accent", r="deadline 5 ms: met", say="In time")
    s.step("Then the display is drawn. It takes 6 ms and nobody may interrupt it. It runs from 2 to 8.",
           car="ink", dsp="warning", r="", say="A long job that cannot be stopped")
    s.step("At 5 ms the next brake job should start. It has to wait until 8, and is done only at 10. In another moment it would be too late, and with one more small delay the wheels lock.",
           br="danger", j2="danger", r="starts 3 ms late", say="Fast on average does not help")
    s.step("Now give the brake job the higher priority, and allow it to interrupt. The display starts at 2 as before.",
           dsp="off", j2="off", br="ink", d1="ink", r="", say="A clear rule for who goes first")
    s.step("At 5 ms the brake job takes the CPU at once and is done at 7. The display continues afterwards. It is finished 2 ms later than before, and nobody notices.",
           j3="accent", d2="ink", car="accent", r="done at 7, deadline 10: met", say="The important job is always in time")
    s.step("The brake needs 2 of every 5 ms, so 40 % of the CPU. From such numbers we can prove, before the car is ever sold, that no deadline will be missed.",
           cpu="accent", r="2 / 5 = 0.4", say="Not hoping, but proving")
    s.save()


SCENES = [counter, till, teacher, er, cores, brake]

if __name__ == "__main__":
    for f in SCENES:
        f()
    print(f"Chapter 2: {len(SCENES)} story scenes current")
