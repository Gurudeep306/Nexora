"""Opening scenes of Chapter 6 (sequential circuits)."""
from _viz_world import hide, paint, put, say, scene, show, tint


def _arrow(s, id, a, b, **kw):
    return s.add(id=id, type="arrow", **{"from": a, "to": b}, **kw)


@scene
def bus_stop_request(s):
    W, NW = 640, 360
    s.head("One short press, and the lamp must stay on", "One press, and the lamp stays on", W, NW)
    ix = s.v(60, 34)
    y1, y2 = 90, 204
    s.icon("btn", ix, y1, 21, "hand", "passenger", tone="muted")
    s.icon("drv", ix, y2, 21, "bus", "driver", tone="muted")
    g1 = s.v(200, 104)
    p1, o1 = s.gate("or", g1, 78, s.v(66, 50), 48, "or")
    g2 = s.v(350, 206)
    p2, o2 = s.gate("and", g2, 90, s.v(66, 50), 48, "and")
    nx = s.v(220, 112)
    pn, on = s.gate("nt", nx, y2 - 16, s.v(42, 38), 32, "not")
    lx = s.v(550, 320)
    s.icon("lamp", lx, o2[1], s.v(28, 22), "bulb", "off", tone="muted")
    s.line("ws", [(ix + 27, p1[0][1]), p1[0]])
    s.wire("wo", o1, p2[0])
    s.line("wr", [(ix + 27, y2), pn[0]])
    s.line("wn", [on, (g2 - s.v(24, 16), on[1]), (g2 - s.v(24, 16), p2[1][1]), p2[1]], tone="success")
    s.line("wl", [o2, (lx - s.v(34, 27), o2[1])])
    fx, back = s.v(470, 276), s.v(160, 82)
    s.line("fb", [(fx, o2[1]), (fx, 160), (back, 160), (back, p1[1][1]), p1[1]], hidden=True)
    s.text("note", s.v(320, 180), 266, "The lamp says: please stop at the next stop", s.v(15, 13), anchor="middle", tone="muted")
    t = lambda v: "success" if v else "muted"

    def run(S, R, q, loop):
        """One settled evaluation: S = passenger presses, R = driver clears, q = the lamp before."""
        m = S | (q if loop else 0)
        n = m & (1 - R)
        out = [("btn", {"tone": "accent" if S else "muted"}), ("drv", {"tone": "accent" if R else "muted"}),
               *tint(t(S), "ws"), *tint(t(m), "wo"), *tint(t(R), "wr"), *tint(t(1 - R), "wn"), *tint(t(n), "wl"),
               ("lamp", {"tone": "success" if n else "muted", "label": "on" if n else "off"})]
        if loop:
            out += tint(t(n), "fb")
        return out, n

    o, q = run(1, 0, 0, False)
    assert q == 1
    s.step("A passenger presses the button. The signal runs through the gates, and the lamp goes on.", *o, *say("note", "Pressed: on"))
    o, q = run(0, 0, 1, False)
    assert q == 0
    s.step("The passenger lets go, and the lamp goes off at once. The driver looks up too late and drives past the stop.", *o, *[("lamp", {"tone": "danger"})], *say("note", "Released: forgotten", "danger"))
    o, q = run(0, 0, 0, True)
    assert q == 0
    s.step("Add one wire. It takes the lamp's own signal back to the first gate, beside the button.", *show("fb"), *o, *paint("accent", "or", fill=False), *say("note", "A wire from the output back to the input", "ink"))
    o, q = run(1, 0, 0, True)
    o2_, q2 = run(0, 0, q, True)
    assert q2 == 1
    s.step("Press and let go again. Now the lamp's own 1 comes back round the loop and keeps the lamp on. It remembers.", *o2_, *paint("ink", "or", fill=False), *say("note", "Released, and still on", "success"))
    o, q = run(0, 1, 1, True)
    assert q == 0
    s.step("At the stop the driver presses clear. That breaks the loop for a moment, and the lamp goes off.", *o, *say("note", "Clear: the 1 in the loop dies"))
    o, q = run(0, 0, 0, True)
    assert q == 0
    s.step("The driver lets go too, and the lamp stays off. Two buttons, one loop: this is one bit of memory.", *o, *say("note", "With no button pressed, the loop holds its value", "ink"))
    return s.done("A lamp that remembers", (W, 284), (NW, 284), "In a bus, a passenger presses “stop” and a lamp lights in front of the driver. This circuit has no loop yet.")


@scene
def one_press_one_count(s):
    W, NW = 640, 360
    s.head("The button is pressed once. How often does the display count?", "Pressed once: how many counts?", W, NW)
    n = 7
    c = s.v(68, 48)
    x0 = s.v(140, 12)
    press = [0, 1, 1, 1, 1, 0, 0]
    win, cam = [5], [5]
    for k in range(1, n):
        win.append(win[-1] + 1 if press[k] else win[-1])
        cam.append(cam[-1] + 1 if press[k] and not press[k - 1] else cam[-1])
    assert win[-1] == 9 and cam[-1] == 6
    rows = s.v((62, 122, 182), (74, 146, 218))
    for r, (lab, vals) in enumerate((("button", press), ("open window", win), ("camera", cam))):
        s.text(f"l{r}", s.v(20, 12), s.v(rows[r] + 19, rows[r] - 12), lab, s.v(15, 13), tone="muted")
        for k in range(n):
            s.box(f"b{r}{k}", x0 + k * c, rows[r], c - 6, 38, str(vals[k]) if r == 0 else "", 17, mono=True)
    s.text("note", s.v(320, 180), s.v(250, 284), "The finger stays on the button for four moments", s.v(15, 13), anchor="middle", tone="muted")
    row = lambda r, vals, upto, tone: [p for k in range(upto) for p in put(f"b{r}{k}", str(vals[k]), tone(k))]
    s.step("Time runs from left to right. The finger is down for four moments. Four, because a machine is much faster than a finger.", *paint("accent", *[f"b0{k}" for k in range(1, 5)]))
    s.step("First design: “while the button is down, add 1”. It adds again in every moment: 6, 7, 8, 9.", *row(1, win, n, lambda k: "danger" if press[k] else "muted"), *say("note", "One press counted as four", "danger"))
    s.step("It works like an open window. As long as it is open, everything gets through, also its own new value.", *say("note", "Open window: it listens the whole time"))
    s.step("Second design: “act only at the moment when the button goes down”. That moment comes once.", *paint("muted", "b00", "b02", "b03", "b04", "b05", "b06"), *row(2, cam, 2, lambda k: "success" if k == 1 else "muted"), *say("note", "Only the change from 0 to 1 counts"))
    s.step("5 becomes 6, and then nothing more happens, however long the finger stays. One press, one count.", *row(2, cam, n, lambda k: "success" if k else "muted"), *say("note", "Camera: one picture at the click", "success"))
    return s.done("Count once for each press", (W, 270), (NW, 304), "A token display shows 5. Someone presses the “next” button once, and it should show 6.")


@scene
def signal_after_100_ticks(s):
    nxt = {(a, b): ((1 - a) & b, (1 - a) & (1 - b)) for a in (0, 1) for b in (0, 1)}
    names = {(0, 0): "red", (0, 1): "green", (1, 0): "yellow", (1, 1): "?"}
    assert nxt[0, 0] == (0, 1) and nxt[0, 1] == (1, 0) and nxt[1, 0] == (0, 0) and nxt[1, 1] == (0, 0)
    W, NW = 640, 360
    s.head("Two flip-flops drive a traffic signal. What will it show?", "A signal with two flip-flops", W, NW)
    r = s.v(36, 32)
    P = {(0, 0): s.v((170, 110), (90, 100)), (0, 1): s.v((330, 110), (250, 100)), (1, 0): s.v((250, 226), (170, 216)), (1, 1): s.v((60, 226), (48, 216))}
    for q, (x, y) in P.items():
        i = f"s{q[0]}{q[1]}"
        s.node(i, x, y, r, f"{q[0]}{q[1]}", s.v(18, 16), mono=True)
        if q != (1, 1):
            s.text("n" + i, x, y + (-(r + 14) if q[0] == 0 else r + 14), names[q], s.v(15, 13), anchor="middle", tone="muted")
    for q in P:
        t = nxt[q]
        _arrow(s, f"a{q[0]}{q[1]}", f"s{q[0]}{q[1]}", f"s{t[0]}{t[1]}", hidden=True)
    s.text("tick", s.v(500, 180), s.v(130, 296), "tick 0", s.v(22, 18), anchor="middle", weight="bold", mono=True)
    s.text("note", s.v(500, 180), s.v(166, 324), "Where will it be?", s.v(14, 13), anchor="middle", tone="muted")
    s.step("Work it out once for each pattern. From 00 the gates give 01 next, so one arrow goes from red to green.", *show("a00"), *paint("accent", "s00", "s01"), *say("note", "00 → 01"))
    s.step("From 01 comes 10, and from 10 comes 00 again. Three patterns make a ring.", *show("a01", "a10"), *paint("success", "s00", "s01", "s10"), *say("note", "red, green, yellow, red, …"))
    s.step("One pattern is left: 11. No arrow leads to it. If a fault ever puts the signal there, the next tick leads back.", *show("a11"), *paint("warning", "s11"), *say("note", "11 never comes by itself"))
    q = (0, 0)
    for _ in range(100):
        q = nxt[q]
    assert q == (0, 1) and 100 % 3 == 1
    s.step("Now a hard question is easy. After 100 ticks: 99 ticks are 33 full rounds, and 1 more tick goes to green.", *paint("ink", "s00", "s10", "s11", fill=False), *paint("accent", "s01"), *say("tick", "tick 100"), *say("note", "100 = 33 × 3 + 1", "success"))
    s.step("That is the whole method: find the next pattern for each pattern, draw the arrows, and walk along them.", *say("note", "Table, then map, then answer", "ink"))
    return s.done("The map of a traffic signal", (W, 300), (NW, 344), "A traffic signal keeps its colour in two bits. A few gates work out the next colour. It starts at red, 00.")


@scene
def turnstile_three_to_four(s):
    W, NW = 640, 360
    s.head("The fourth visitor goes through the gate", "The fourth visitor arrives", W, NW)
    s.icon("v", s.v(80, 40), 118, 22, "user", "visitor", tone="muted")
    c = s.v(110, 84)
    x0 = s.v(170, 84)
    for i, w in enumerate((4, 2, 1)):
        s.text(f"w{i}", x0 + i * c + (c - 16) / 2, 66, s.v(f"worth {w}", str(w)), s.v(15, 13), anchor="middle", tone="muted")
        s.box(f"b{i}", x0 + i * c, 84, c - 16, 60, "011"[i], 26, mono=True)
    s.box("d", s.v(530, 140), s.v(88, 168), s.v(80, 80), 52, "3", 26, mono=True)
    s.text("t", s.v(320, 180), s.v(182, 246), "", s.v(16, 14), anchor="middle", weight="bold")
    s.text("note", s.v(320, 180), s.v(214, 274), "3 visitors so far: 2 + 1", s.v(15, 13), anchor="middle", tone="muted")
    seq = ["011"]
    v = list("011")
    for i in (2, 1, 0):
        v[i] = "10"[int(v[i])]
        seq.append("".join(v))
        if v[i] == "1":
            break
    assert seq == ["011", "010", "000", "100"] and [int(x, 2) for x in seq] == [3, 2, 0, 4]
    s.step("The visitor pushes the gate. The push goes to the last wheel only, and it flips from 1 to 0.", *put("b2", "0", "accent"), ("v", {"tone": "accent"}), *put("d", "2", "danger"), *say("t", "after 1 delay"), *say("note", "For a moment the display says 2!", "danger"))
    s.step("A wheel that falls from 1 to 0 pushes its neighbour. The middle one flips too, also to 0.", *paint("ink", "b2", fill=False), *put("b1", "0", "accent"), *put("d", "0", "danger"), *say("t", "after 2 delays"), *say("note", "Now the display says 0!", "danger"))
    s.step("That is another fall, so the first wheel gets its push and turns to 1. The count is right at last: 4.", *paint("ink", "b1", fill=False), *put("b0", "1", "accent"), *put("d", "4", "success"), *say("t", "after 3 delays"), *say("note", "4 visitors", "success"))
    s.step("Each wheel is just one flip-flop, pushed by the one beside it. Nothing could be cheaper.", *paint("ink", "b0", fill=False), *[("v", {"tone": "muted"})], *say("t", "3 flip-flops, no other gates"), *say("note", "The push runs along like a ripple", "ink"))
    s.step("The price: every wheel adds a delay, and on the way false numbers appear. Between 3 and 4 it showed 2 and 0.", *put("d", "4", "warning"), *say("t", "3 → 2 → 0 → 4", "warning"), *say("note", "Read it only after it has settled", "ink"))
    return s.done("A push that runs along the wheels", (W, 232), (NW, 292), "A museum gate counts its visitors with three small wheels. Each wheel can show only 0 or 1.")


@scene
def all_wheels_at_once(s):
    W, NW = 640, 360
    s.head("The same count, but all wheels hear the same whistle", "All wheels on one whistle", W, NW)
    c = s.v(150, 108)
    x0 = s.v(110, 22)
    for i in range(3):
        s.box(f"b{i}", x0 + i * c, 60, c - 24, 54, "011"[i], 25, mono=True)
        s.text(f"n{i}", x0 + i * c + (c - 24) / 2, 134, "", s.v(15, 13), anchor="middle", weight="bold")
    s.text("t", s.v(320, 180), 174, "3 visitors", s.v(18, 16), anchor="middle", weight="bold")
    s.text("note", s.v(320, 180), 206, "The next number is 4, which is 100", s.v(15, 13), anchor="middle", tone="muted")
    q = "011"
    flips = [q[1] == "1" and q[2] == "1", q[2] == "1", True]
    assert "".join("10"[int(b)] if f else b for b, f in zip(q, flips)) == "100"
    s.step("Before the whistle, each wheel gets a note: flip, or stay. The last wheel always flips.", *say("n2", "flip", "accent"), *paint("accent", "b2"), *say("note", "Rule for the last wheel: always flip"))
    s.step("A wheel flips when every wheel on its right shows 1. Here that is true for both others as well.", *say("n1", "flip", "accent"), *say("n0", "flip", "accent"), *paint("accent", "b0", "b1"), *say("note", "Right of it: 1, or 1 and 1. So flip"))
    s.step("Whistle! All three flip together. 011 becomes 100 in one move, and no false number is seen in between.", *[p for i in range(3) for p in put(f"b{i}", "100"[i], "success")], *say("t", "4 visitors", "success"), *say("note", "One delay, however many wheels there are"))
    order = [1, 4, 2, 3]
    s.step("And the notes can say anything. Write other notes, and the wheels run in any order you like.", *[p for i in range(3) for p in put(f"b{i}", f"{order[0]:03b}"[i], "ink") + paint("ink", f"b{i}", fill=False) + say(f"n{i}", "")], *say("t", "1 → 4 → 2 → 3 → 1", "accent"), *say("note", "Festival lights: lamp 1, then 4, then 2, then 3"))
    a, b = f"{order[0]:03b}", f"{order[1]:03b}"
    s.step("From 1 to 4 the notes say: flip, stay, flip. To design a counter is to write these notes.", *[p for i in range(3) for p in put(f"b{i}", b[i], "accent" if a[i] != b[i] else "ink") + ([] if a[i] != b[i] else paint("ink", f"b{i}", fill=False)) + say(f"n{i}", "flip" if a[i] != b[i] else "stay", "accent" if a[i] != b[i] else "muted")], *say("note", "001 to 100: the notes for one step", "ink"))
    return s.done("One whistle for all", (W, 224), (NW, 224), "The museum counter stands at 3 again. This time the wheels do not push each other. One whistle moves them all.")


@scene
def lamps_on_one_wire(s):
    W, NW = 640, 360
    s.head("Four lamps, and only one data wire", "Four lamps, one data wire", W, NW)
    want = "1011"
    c = s.v(100, 66)
    x0 = s.v(170, 84)
    s.box("in", s.v(40, 12), 72, s.v(70, 50), 44, "", 20, mono=True)
    s.text("il", s.v(75, 37), 132, "wire", s.v(15, 13), anchor="middle", tone="muted")
    for k in range(4):
        s.box(f"b{k}", x0 + k * c, 72, c - 14, 44, "0", 20, mono=True)
        s.icon(f"l{k}", x0 + k * c + (c - 14) / 2, 142, 17, "bulb", tone="muted")
    s.text("t", s.v(320, 180), 188, "wanted: 1 0 1 1", s.v(17, 15), anchor="middle", weight="bold", mono=True)
    s.text("note", s.v(320, 180), 218, "A cable with one wire per lamp would be thick", s.v(15, 13), anchor="middle", tone="muted")
    state = ["0"] * 4

    def disp(tone_in="muted"):
        return [p for k in range(4) for p in put(f"b{k}", state[k]) + paint("accent" if state[k] == "1" else "ink", f"b{k}", fill=state[k] == "1") + [(f"l{k}", {"tone": "success" if state[k] == "1" else "muted"})]]

    caps = ["Tick 1. The bit for the last lamp goes in first: a 1 enters the first box.",
            "Tick 2. Every box copies its left neighbour at the same moment, and the next bit enters: another 1.",
            "Tick 3. All move one place again, and a 0 enters."]
    for t, b in enumerate(reversed(want)):
        state = [b] + state[:3]
        cap = caps[t] if t < 3 else "Tick 4. The last bit enters, and every bit has reached its lamp: 1 0 1 1, over a single wire."
        s.step(cap, *put("in", b, "warning"), *disp(), *say("note", f"tick {t + 1} of 4" if t < 3 else "4 bits, 4 ticks", "muted" if t < 3 else "success"))
    assert "".join(state) == want
    state = [state[3]] + state[:3]
    s.step("Now join the last box to the first one. The pattern runs round and round for ever, like the lights at a fair.", *put("in", "↺", "muted"), *say("il", "loop"), *disp(), *say("t", "a ring: no new bits needed"), *say("note", "A register that feeds itself is a counter", "ink"))
    return s.done("Bits that move along a row", (W, 236), (NW, 236), "A sign has four lamps, but the cable to it has only one wire for data. Under the boxes are the lamps.")


@scene
def metro_gate_remembers(s):
    W, NW = 640, 360
    s.head("What must a metro gate remember?", "What must the gate remember?", W, NW)
    r = s.v(48, 42)
    xl, xo, y = s.v(210, 86), s.v(430, 274), 118
    s.node("L", xl, y, r, "locked", s.v(15, 13))
    s.node("O", xo, y, r, "open", s.v(15, 13))
    d = 16
    s.line("lo", [(xl + r - 6, y - d), (xo - r + 6, y - d)])
    s.line("ol", [(xo - r + 6, y + d), (xl + r - 6, y + d)])
    s.text("tlo", (xl + xo) / 2, y - d - 13, "card →", s.v(15, 13), anchor="middle")
    s.text("tol", (xl + xo) / 2, y + d + 14, "← walk", s.v(15, 13), anchor="middle")
    s.icon("g", s.v(80, 60), 222, 22, "doorclosed", tone="muted")
    s.text("ev", s.v(130, 100), 222, "nobody here", s.v(16, 14), weight="bold")
    s.text("note", s.v(320, 180), 270, "It has seen nothing yet", s.v(15, 13), anchor="middle", tone="muted")

    def at(st, ev, line=None, tone="ink"):
        return [*paint("accent", st), *paint("ink", "O" if st == "L" else "L", fill=False), *tint("ink", "lo", "ol"), *(tint("success", line) if line else []),
                ("g", {"icon": "door" if st == "O" else "doorclosed", "tone": "success" if st == "O" else "muted"}), *say("ev", ev, tone)]

    s.step("Someone pushes the gate without a card. It is locked, and it stays locked.", *at("L", "push, no card", tone="danger"), *say("note", "locked + walk: still locked"))
    s.step("A card is shown. The same gate is now in another state: open.", *at("O", "card shown", "lo", "success"), *say("note", "locked + card: go to open"))
    s.step("Now a push goes through, and the gate locks behind the person. The same push had another result before.", *at("L", "walks through", "ol", "success"), *say("note", "open + walk: go to locked"))
    s.step("A person shows the card twice by mistake. The first makes it open, the second changes nothing.", *at("O", "card, card again", tone="warning"), *say("note", "open + card: still open"))
    s.step("It need not remember names, times or how many people passed. One of two words is enough: that is a state.", *paint("success", "L", "O"), *say("ev", "two states: one flip-flop", "ink"), *say("note", "What it must remember is its state", "ink"))
    return s.done("The gate with two states", (W, 290), (NW, 290), "A metro gate gets two signals: a valid card was shown, or somebody walks through. It must know what to do.")


@scene
def two_notes_that_say_the_same(s):
    W, NW = 640, 360
    s.head("A designer gave the metro gate three states. Are all needed?", "Three states: are all needed?", W, NW)
    rows = [("A", "locked", "A", "B"), ("B", "paid", "A", "C"), ("C", "paid twice", "A", "C")]
    xs = s.v((40, 220, 400), (12, 138, 252))
    ws = s.v((170, 170, 170), (118, 106, 96))
    for c, h in enumerate(("state", "walk", "card")):
        s.text(f"h{c}", xs[c] + ws[c] / 2, 58, h, s.v(15, 13), anchor="middle", tone="muted")
    out = {"A": "bump, ", "B": "pass, ", "C": "pass, "}
    for r, (n, lab, w, k) in enumerate(rows):
        for c, t in enumerate((f"{n}: {lab}", out[n] + w, k)):
            s.box(f"c{r}{c}", xs[c], 72 + r * 50, ws[c], 40, t, s.v(16, 13.5))
    s.text("note", s.v(320, 180), 244, "Each row: what happens, and the next state", s.v(15, 13), anchor="middle", tone="muted")
    row = lambda r: [f"c{r}{c}" for c in range(3)]
    s.step("Compare A with B. On a walk, A stops the person and B lets the person pass. So they are really different.", *paint("accent", "c01"), *paint("warning", "c11"), *say("note", "One walk shows the difference"))
    s.step("Compare B with C. On a walk both let the person pass, and both go to A.", *paint("ink", "c01", "c11", fill=False), *paint("accent", "c11", "c21"), *say("note", "Same result, same next state"))
    s.step("On a card, both go to C. So whatever comes next, nobody outside could ever tell B from C.", *paint("accent", "c12", "c22"), *say("note", "No test can tell them apart"))
    s.step("Keep one of them. Cross out C, and write B wherever C stood.", *paint("muted", *row(2)), *put("c12", "B", "success"), *paint("ink", "c11", fill=False), *say("note", "Three states become two"))
    s.step("Three states need two flip-flops, two need only one. The gate behaves exactly as before.", *hide(*row(2)), *paint("success", *row(0), *row(1)), *say("note", "Same behaviour, half the memory", "success"))
    return s.done("Two states that are really one", (W, 262), (NW, 262), "The table says what the gate does in each state when somebody walks, or shows a card.")
