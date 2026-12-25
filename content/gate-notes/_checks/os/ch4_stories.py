"""The real situations Chapter 4 starts from (story scenes, drawn with _story.py).

    python3 content/gate-notes/_checks/os/ch4_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _story import Story  # noqa: E402

A = {"tone": "accent", "fill": "accent"}
I = {"tone": "ink", "fill": "none"}
W = {"tone": "warning", "fill": "warning"}
D = {"tone": "danger", "fill": "danger"}


def crossing():
    s = Story("os-story-crossing", "Four polite cars",
              "A small crossing without traffic lights. Four cars arrive at the same moment, one from each side.", 400, 440)
    s.box("sq", (230, 100, 180, 180), (80, 100, 180, 180), "")
    # start outside, then stand on one quarter of the crossing: south, east, north, west (each waits for the car on its right)
    cx = {"n": (320, 170), "e": (320, 170), "s": (320, 170), "w": (320, 170)}
    out = {"s": (45, 165), "e": (165, -45), "n": (-45, -165), "w": (-165, 45)}
    inn = {"s": (45, 45), "e": (45, -45), "n": (-45, -45), "w": (-45, 45)}
    gone = {"s": (45, -165), "e": (-165, -45), "n": (-45, 165), "w": (165, 45)}

    def at(p):
        return ((320 + p[0], 190 + p[1]), (170 + p[0] * 0.87, 190 + p[1]))
    for k, n in [("s", "A"), ("e", "B"), ("n", "C"), ("w", "D")]:
        s.icon(k, "car", *at(out[k]), n, moves=True, r=22)
    s.text("say", (320, 388), (170, 425), "", size=15, weight="bold")
    s.step("Each driver goes forward a little and now stands on one quarter of the crossing.",
           **{k: {**A, "at": at(inn[k])} for k in inn}, say="Each car holds one quarter")
    s.step("To go on, A needs the quarter in front. B is standing there. So A waits.",
           s=W, e=A, n=I, w=I, say="A waits for B")
    s.step("B needs the quarter in front of it, where C stands. C needs the one where D stands. Both wait.",
           e=W, n=W, w=A, say="B waits for C, C waits for D")
    s.step("And D needs the quarter where A stands. The circle is closed. Everybody waits for somebody who is waiting too.",
           w=D, s=D, e=D, n=D, say="D waits for A: a deadlock")
    s.step("How can it be solved? One thing must change. Say that C reverses and gives back its quarter.",
           n={**A, "at": at(out["n"])}, s=W, e=W, w=W, say="Somebody gives something back")
    s.step("Now B can drive on and is gone. Then A can go, then D, and at last C.",
           e={**I, "at": at(gone["e"])}, s=A, say="The circle is broken, all can go")
    s.save()


def bank():
    s = Story("os-story-bank", "The money is there, and the answer is still no",
              "A banker has 10 in all. Three builders are building houses. 3 is still in the safe. A builder who gets the full amount finishes and pays everything back.", 330, 440)
    s.icon("v", "bank", (320, 55), (170, 45), "In the safe: 3", r=28)
    for k, n, wx, ny, need in [("a", "Asha", 110, 160, "has 4, may want 5 more"), ("r", "Ravi", 320, 235, "has 2, may want 1 more"), ("m", "Meera", 530, 310, "has 1, may want 7 more")]:
        s.icon(k, "user", (wx, 150), (45, ny), n, r=22)
        s.box("b" + k, (wx - 95, 208, 190, 44), (95, ny - 20, 225, 44), need, size=13)
    s.text("say", (320, 305), (170, 415), "", size=15, weight="bold")
    s.step("Is everything all right at the moment? Look for somebody who can finish with what is in the safe. Ravi needs 1 more. That fits into 3.",
           r=A, br="gets 1 and finishes", v="In the safe: 2", say="Who can finish?")
    s.step("Ravi sells the house and pays back all 3. Now 5 is in the safe.",
           br={**I, "label": "finished"}, r=I, v={**A, "label": "In the safe: 5"}, say="Everything comes back")
    s.step("Asha needs 5. That fits. She finishes and pays back 9. Then there is enough for Meera too. So there is an order: Ravi, Asha, Meera.",
           a=A, m=A, ba="finished", bm="finished", v="In the safe: 10", say="Everyone can finish: safe")
    s.step("Back to the beginning. 3 is in the safe, and Meera asks for 3 today. The money is there. Shall the banker pay?",
           a=I, r=I, m=A, v={**I, "label": "In the safe: 3"}, ba="has 4, may want 5 more", br="has 2, may want 1 more", bm="asks for 3 now", say="A request")
    s.step("The banker tries it on paper. The safe would be empty, and Meera would still want 4 more.",
           v={**W, "label": "In the safe: 0"}, m=W, bm="has 4, may want 4 more", say="On paper only")
    s.step("Who could finish now? Ravi needs 1, Asha 5, Meera 4. There is 0. If they all ask for the rest, nobody ever finishes and nobody pays back.",
           a=D, r=D, m=D, v=D, say="No order exists: unsafe")
    s.step("So the banker rubs it out and says: not yet. Meera waits until Ravi has paid back. The 3 stay in the safe, on purpose.",
           a=I, r=A, m=W, v={**A, "label": "In the safe: 3"}, bm="waits", say="That is the Banker's algorithm")
    s.save()


def bridge():
    s = Story("os-story-bridge", "One lane, four ideas",
              "A bridge with a single lane. Cars come from both sides. If two meet in the middle, nobody gets across.", 330, 420)
    s.box("br", (170, 76, 300, 78), (55, 88, 230, 74), "")
    s.text("bl", (320, 62), (170, 72), "The bridge", size=14)
    P = {"l0": ((110, 110), (25, 118)), "l1": ((270, 110), (135, 118)), "l2": ((560, 110), (315, 118)),
         "r0": ((530, 110), (315, 118)), "r1": ((370, 110), (205, 118)), "rb": ((530, 110), (315, 118)), "far": ((570, 215), (290, 215))}
    s.icon("a", "car", *P["l0"], "A", moves=True, r=20)
    s.icon("b", "car", *P["r0"], "B", moves=True, r=20)
    s.icon("h", "flag", (320, 205), (170, 225), "", r=24, hidden=True)
    s.text("say", (320, 300), (170, 395), "", size=15, weight="bold")
    s.step("Without any plan. A drives on from the left, B from the right. Each has half of the bridge and wants the other half.",
           a={**D, "at": P["l1"]}, b={**D, "at": P["r1"]}, say="Deadlock")
    s.step("Idea 1: a barrier. A rule says that only one direction may drive at a time. Then two cars can never meet. Sometimes a car waits although the bridge is empty.",
           a={**A, "at": P["l1"]}, b={**W, "at": P["r0"]}, h={**A, "icon": "doorclosed", "label": "Barrier: a rule for all"}, say="Prevention")
    s.step("Idea 2: a guard. Every driver says where they want to go. The guard thinks ahead and holds back only those who would cause trouble.",
           h={"icon": "user", "label": "Guard: checks each request"}, say="Avoidance")
    s.step("Idea 3: a tow truck. Anybody may drive on. If two cars do meet, somebody notices.",
           a={**D, "at": P["l1"]}, b={**D, "at": P["r1"]}, h={**W, "icon": "truck", "label": "Tow truck: comes when needed"}, say="Detection ...")
    s.step("The truck pulls B back. A drives across, then B may try again. B has lost time, but the road is free.",
           a=A, b={**W, "at": P["r0"]}, h=A, say="... and recovery")
    s.step("Idea 4: do nothing. If a jam happens only once in many years, a barrier, a guard or a truck may cost more than the jam.",
           a={**I, "at": P["l0"]}, b=I, h={**I, "icon": "clock", "label": "Hope that it is rare"}, say="The ostrich")
    s.save()


SCENES = [crossing, bank, bridge]

if __name__ == "__main__":
    for f in SCENES:
        f()
    print(f"Chapter 4: {len(SCENES)} story scenes current")
