"""The real situations Chapter 3 starts from (story scenes, drawn with _story.py).

    python3 content/gate-notes/_checks/os/ch3_stories.py --write   # regenerate
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _story import Story  # noqa: E402

A = {"tone": "accent", "fill": "accent"}
I = {"tone": "ink", "fill": "none"}


def seat():
    s = Story("os-story-seat", "One seat, two buyers",
              "Asha and Ravi both open the booking app. The bus has one free seat, number 14.", 330, 420)
    s.icon("bus", "bus", (320, 60), (170, 45), "Seat 14: free", r=28)
    for k, n, wx, nx in [("a", "Asha", 110, 70), ("r", "Ravi", 530, 270)]:
        s.icon(k, "phone", (wx, 60), (nx, 160), n)
        s.box("b" + k, (wx - 90, 130, 180, 46), (nx - 62, 215, 124, 46), "", size=14, hidden=True)
        s.arrow("e" + k, k, "bus", hidden=True)
    s.text("t", (320, 225), (170, 310), "", size=15)
    s.text("say", (320, 290), (170, 380), "", size=15, weight="bold")
    s.step("Asha's app asks: is seat 14 free? Yes. In the program this is the first line, the check.",
           a="accent", ea="on", ba="sees: free", say="Step 1: check")
    s.step("At this moment the CPU switches to Ravi's request. His app asks the same question. Nothing has been booked yet, so the answer is again: free.",
           ea="off", a="ink", r="accent", er="on", br="sees: free", say="A switch at an unlucky moment")
    s.step("Ravi's request goes on and books the seat.",
           br="books seat 14", bus={**A, "label": "Seat 14: Ravi"}, say="Step 2: book")
    s.step("The CPU returns to Asha. Her program has already checked, so it books as well, and writes over Ravi's name.",
           er="off", r="ink", a="accent", ea="on", ba="books seat 14", bus={"label": "Seat 14: Asha", "tone": "danger", "fill": "danger"}, say="The answer was out of date")
    s.step("Both phones say: booked. No line of the program is wrong. The mistake is that somebody could come in between check and book.",
           ea="off", a="danger", r="danger", ba="Booked!", br="Booked!", t="One seat, two tickets", say="A race condition")
    s.step("The cure: treat check and book as one piece, a critical section. While Asha is in it, Ravi has to wait.",
           a="accent", r="warning", ba="check + book", br="waits", bus={**A, "label": "Seat 14: Asha"}, t="", say="Only one at a time")
    s.step("When it is Ravi's turn, his check gives the right answer: the seat is taken. He may be sad, but he will not stand at the bus stop in vain.",
           a="ink", ba="Booked!", r="accent", br="sees: taken", bus=I, say="Now the check can be trusted")
    s.save()


def washroom():
    s = Story("os-story-washroom", "Look, then lock: the gap in between",
              "One washroom with an ordinary door. Outside hangs a sign with two sides: free and busy. Two people want to go in.", 330, 420)
    s.icon("d", "door", (320, 70), (170, 45), "Washroom", r=30)
    s.box("sg", (260, 140, 120, 42), (110, 110, 120, 42), "free", size=15)
    P = {"a": (((100, 80), (60, 215)), ((230, 80), (95, 45))), "r": (((540, 80), (280, 215)), ((410, 80), (245, 45)))}
    s.icon("a", "user", *P["a"][0], "Asha", moves=True)
    s.icon("r", "user", *P["r"][0], "Ravi", moves=True)
    s.text("t", (320, 225), (170, 295), "", size=15)
    s.text("say", (320, 290), (170, 380), "", size=15, weight="bold")
    s.step("The rule: look at the sign. If it says free, turn it to busy and go in. Asha looks: free.",
           a="accent", sg="accent", t="Asha reads: free", say="First look")
    s.step("Before Asha has turned the sign, Ravi looks too. It still says free.",
           r="accent", t="Ravi reads: free", say="The gap")
    s.step("Now both turn the sign to busy, and both go in. The sign itself has become the thing they collide over.",
           sg={"label": "busy", "tone": "danger", "fill": "danger"}, a={"tone": "danger", "fill": "danger", "at": P["a"][1]}, r={"tone": "danger", "fill": "danger", "at": P["r"][1]}, t="", say="Both are inside")
    s.step("Replace the sign by a real lock. Turning it does two things in one movement: it finds out whether the door was free, and it closes it.",
           d={"icon": "doorclosed"}, sg={**I, "label": "lock: open"}, a={**I, "at": P["a"][0]}, r={**I, "at": P["r"][0]}, say="One movement, no gap")
    s.step("Asha turns the lock first. It was open, so she is in, and it is closed in the same moment.",
           a={**A, "at": P["a"][1]}, sg={**A, "label": "lock: closed"}, t="Asha got: was open", say="Test-and-set")
    s.step("Ravi turns it a moment later and feels: closed. He has to wait. There is no moment at which both can feel: open.",
           r="warning", t="Ravi got: was closed", say="Only one can win")
    s.step("Asha comes out and opens the lock. Ravi's next try succeeds.",
           a={**I, "at": P["a"][0]}, r={**A, "at": P["r"][1]}, t="Ravi got: was open", say="Then it is the other's turn")
    s.save()


def parking():
    s = Story("os-story-parking", "A car park with a number at the gate",
              "A small car park with two places. A board at the gate shows a number: the free places. This number is the semaphore.", 340, 440)
    s.box("lot", (380, 50, 220, 110), (60, 30, 220, 95), "")
    s.text("ll", (490, 38), (170, 20), "Car park", size=14)
    s.icon("g", "parking", (320, 100), (170, 190), "Gate", r=22)
    s.box("v", (270, 175, 100, 50), (120, 240, 100, 46), "2", size=20, mono=True)
    IN = [((435, 97), (115, 70)), ((545, 97), (225, 70))]
    W = [((235, 97), (285, 350)), ((145, 97), (200, 350)), ((55, 97), (115, 350)), ((55, 230), (40, 350))]
    for k, w in zip("abcd", W):
        s.icon(k, "car", *w, k.upper(), moves=True, r=20)
    s.text("t", (490, 205), (170, 303), "", size=15)
    s.text("say", (320, 305), (170, 425), "", size=15, weight="bold")
    s.step("A arrives. Driving in takes 1 off the number. This operation is called P. The result is 1, so A may pass.",
           a={**A, "at": IN[0]}, v={**A, "label": "1"}, b={"at": W[0]}, c={"at": W[1]}, d={"at": W[2]}, t="P: 2 becomes 1", say="Take one place")
    s.step("B does the same: 1 becomes 0. The car park is full now, but nobody is waiting yet.",
           a={**I}, b={**A, "at": IN[1]}, c={"at": W[0]}, d={"at": W[1]}, v="0", t="P: 1 becomes 0", say="0: full, nobody waits")
    s.step("C also takes 1 off, and the result is -1. Below zero means: there is no place for you. C switches off the engine and sleeps in the line.",
           b={**I}, c="warning", v={"label": "-1", "tone": "warning", "fill": "warning"}, t="P: 0 becomes -1", say="-1: one car waits")
    s.step("D comes: -2. You can read from the number how many are waiting, without counting them.",
           d="warning", v="-2", t="P: -1 becomes -2", say="-2: two cars wait")
    s.step("A leaves and adds 1. This operation is called V. The result is -1, so somebody is still waiting, and the first in line is woken: C.",
           a="off", c={**A, "at": IN[0]}, d={"at": W[0]}, v="-1", t="V: -2 becomes -1", say="Give back, wake the first")
    s.step("The number is -1: C has a place, and D is the one still waiting. Nobody drove round and round looking. They slept until they were called.",
           c=I, t="", say="One number and one line")
    s.save()


def shelf():
    s = Story("os-story-shelf", "A shelf between kitchen and dining room",
              "The cook puts plates on a shelf with three places. The waiter takes them away. They work at different speeds.", 330, 430)
    s.icon("c", "kitchen", (80, 100), (60, 50), "Cook", r=28)
    s.icon("w", "user", (560, 100), (280, 50), "Waiter", r=28)
    X, N = [200, 290, 380], [40, 130, 220]
    for i in range(3):
        s.box(f"s{i}", (X[i], 65, 70, 70), (N[i], 130, 80, 66), "")
        s.icon(f"p{i}", "food", (X[i] + 35, 100), (N[i] + 40, 163), None, r=20, hidden=True)
    s.box("e", (170, 170, 130, 44), (15, 225, 145, 44), "empty = 3", size=15, mono=True)
    s.box("f", (350, 170, 130, 44), (180, 225, 145, 44), "full = 0", size=15, mono=True)
    s.text("say", (320, 285), (170, 385), "", size=15, weight="bold")
    s.step("Two numbers belong to the shelf: how many places are empty, and how many are full. The shelf is empty, so the waiter has nothing to take, and sleeps on full.",
           w="warning", f="warning", say="The waiter waits for a plate")
    s.step("The cook takes one empty place, puts a plate on it, and adds one to full. That wakes the waiter.",
           c="accent", p0="on", e="empty = 2", f={**A, "label": "full = 1"}, w=I, say="One place less, one plate more")
    s.step("The cook is quick. Two more plates follow, before the waiter has come. The shelf is full.",
           p1="on", p2="on", e={"label": "empty = 0", "tone": "warning", "fill": "warning"}, f="full = 3", say="The shelf is full")
    s.step("The next dish is ready, but empty is 0. The cook must wait. Without this number, the plate would fall on the floor.",
           c="warning", say="The cook waits for a place")
    s.step("The waiter takes a plate and adds one to empty. That wakes the cook.",
           w="accent", p0="off", e={**A, "label": "empty = 1"}, f="full = 2", c="accent", say="One plate less, one place more")
    s.step("Each waits for something different, so each has a semaphore of their own. A third one, mutex, makes sure that only one hand is on the shelf at a time.",
           w="ink", c="ink", e="ink", f="ink", say="One semaphore for each reason to wait")
    s.save()


def breakfast():
    s = Story("os-story-breakfast", "Tea and toast",
              "Five steps for breakfast. Which must wait for which?", 400, 470)
    P = {"boil": ("coffee", "Boil water: 4 min", (220, 60), (80, 50)), "toast": ("bell", "Toast bread: 3 min", (420, 60), (255, 50)),
         "pour": ("coffee", "Pour tea: 1 min", (220, 170), (80, 180)), "butter": ("kitchen", "Butter toast: 1 min", (420, 170), (255, 180)), "eat": ("food", "Eat", (320, 285), (170, 300))}
    for k, (ic, l, w, n) in P.items():
        s.icon(k, ic, w, n, l, nr=24)
    for a, b in [("boil", "pour"), ("toast", "butter"), ("pour", "eat"), ("butter", "eat")]:
        s.arrow(f"{a}-{b}", a, b, hidden=True)
    s.text("t", (320, 345), (170, 385), "", size=15)
    s.text("say", (320, 378), (170, 430), "", size=15, weight="bold")
    s.step("One after another, in the order they are written, it takes 4 + 1 + 3 + 1 = 9 minutes. Correct, but you stand in front of the kettle doing nothing.",
           boil="accent", t="4 + 1 + 3 + 1 = 9 minutes", say="Everything in a row")
    s.step("So ask of every two steps: must one be finished before the other? Tea needs boiled water. Draw an arrow.",
           boil="ink", t="", say="A real must", **{"boil_pour": "on"})
    s.step("Buttering needs toasted bread. Eating needs both tea and toast. Four arrows, and that is all.",
           say="The precedence graph", toast_butter="on", pour_eat="on", butter_eat="on")
    s.step("There is no path between boiling and toasting. So they may run at the same time: switch on the kettle and the toaster together.",
           boil="accent", toast="accent", say="No path: at the same time")
    s.step("After 3 minutes the toast is ready and gets its butter. After 4 minutes the water boils and the tea is poured.",
           boil="ink", toast="ink", pour="accent", butter="accent", say="Each starts when its arrow allows")
    s.step("Breakfast is ready after 5 minutes instead of 9. The arrows say what must wait. Everything else is free to overlap.",
           pour="ink", butter="ink", eat="accent", t="4 + 1 = 5 minutes", say="5 minutes instead of 9")
    s.save()


SCENES = [seat, washroom, parking, shelf, breakfast]

if __name__ == "__main__":
    for f in SCENES:
        f()
    print(f"Chapter 3: {len(SCENES)} story scenes current")
