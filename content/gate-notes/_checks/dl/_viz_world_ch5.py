"""Opening scenes of Chapter 5 (combinational circuits)."""
from _viz_world import hide, paint, put, say, scene, show, tint


@scene
def token_to_counter(s):
    f = lambda n: (n >> 3 & 1) | (n >> 2 & 1) & ((n >> 1 & 1) | (n & 1))
    assert [n for n in range(10) if f(n)] == [5, 6, 7, 8, 9]
    W, NW = 640, 360
    s.head("“Tokens that end in 5 or more go to counter 2”", "Token ends in 5 or more?", W, NW)
    c, per = s.v(74, 66), s.v(8, 5)
    x0 = s.v(28, 18)
    for n in range(16):
        s.box(f"n{n}", x0 + (n % per) * c, 52 + (n // per) * 44, c - 6, 36, f"{n:04b}", 15, mono=True, hidden=n > 9)
    y = s.v(164, 250)
    s.text("eq", s.v(320, 180), y, "", s.v(17, 15), anchor="middle", weight="bold", mono=True)
    s.icon("tk", s.v(180, 60), y + 52, 20, "ticket", tone="muted")
    s.text("tv", s.v(180, 60), y + 90, "token", s.v(15, 13), anchor="middle", tone="muted")
    s.box("out", s.v(340, 170), y + 34, s.v(180, 160), 40, "?", s.v(16, 14))
    s.text("note", s.v(320, 180), y + 122, "Ten digits, four wires each", s.v(15, 13), anchor="middle", tone="muted")
    s.step("The last digit arrives on four wires. Go through the ten digits, and mark each one that must go to counter 2.", *paint("success", *[f"n{n}" for n in range(5, 10)]), *say("note", "5, 6, 7, 8 and 9 give 1; the others give 0"))
    s.step("Four wires can make 16 patterns, but the last six are no digit. They never arrive, so we may choose their answer.", *show(*[f"n{n}" for n in range(10, 16)]), *paint("muted", *[f"n{n}" for n in range(10, 16)]), *say("note", "Six patterns that never come: don't care"))
    s.step("Now find the short rule. If the first bit is 1, the answer is yes. That covers 8, 9 and the free ones.", *paint("accent", "n8", "n9"), *say("eq", "D + …"), *say("note", "D = 1: eight or more"))
    s.step("If the second bit is 1, any later 1 makes it 5, 6 or 7. That finishes the rule.", *paint("success", "n8", "n9"), *paint("accent", "n5", "n6", "n7"), *say("eq", "D + C(B + A)"), *say("note", "Three small gates, no list needed"))
    assert f(7) and not f(4)
    s.step("Check it with a real token. 7 is 0111: C is 1 and B is 1, so the light says counter 2.", *paint("success", "n5", "n6"), *say("tv", "token 7", "ink"), *put("out", "counter 2", "success"), *say("note", "0111 gives 0 + 1·(1 + 1) = 1"))
    s.step("4 is 0100: C is 1, but B and A are 0. The light says counter 1. The sentence has become a circuit.", *paint("success", "n7"), *paint("accent", "n4"), *say("tv", "token 4"), *put("out", "counter 1", "info"), *say("note", "0100 gives 0 + 1·(0 + 0) = 0"))
    return s.done("From a sentence to a circuit", (W, y + 140), (NW, y + 140), "A hospital has two counters and one sentence for a rule. The boxes are the digits 0 to 9, as the machine sees them.")


@scene
def one_screen_four_sources(s):
    W, NW = 640, 360
    s.head("Four boxes, one screen, and a remote with two bits", "Four boxes, one screen", W, NW)
    src = (("radio", "TV aerial"), ("game", "game box"), ("laptop", "laptop"), ("usb", "pen drive"))
    ys = [70 + k * 62 for k in range(4)]
    ix = s.v(60, 40)
    mx, mw = s.v(270, 168), s.v(90, 80)
    for k, (ic, lab) in enumerate(src):
        s.icon(f"i{k}", ix, ys[k] - 6, 18, ic, lab, tone="muted")
        s.line(f"w{k}", [(ix + s.v(40, 34), ys[k] - 6), (mx, ys[k] - 6)])
        s.text(f"n{k}", mx - 8, ys[k] - 17, f"{k:02b}", 13, anchor="end", mono=True, tone="muted")
    s.box("mux", mx, 44, mw, 230, "chooser", s.v(15, 13))
    s.icon("tv", s.v(540, 312), 158, s.v(34, 24), "desktop", "no picture", tone="muted")
    s.line("o", [(mx + mw, 158), (s.v(502, 284), 158)])
    s.box("sel", mx + mw / 2 - s.v(28, 26), 302, s.v(56, 52), 34, "––", 17, mono=True)
    s.line("sl", [(mx + mw / 2, 302), (mx + mw / 2, 274)])
    s.text("note", s.v(320, 180), 362, "Only one box may use the screen", s.v(15, 13), anchor="middle", tone="muted")

    def pick(k):
        out = put("sel", f"{k:02b}", "accent")
        for j in range(4):
            out += tint("success" if j == k else "muted", f"w{j}") + [(f"i{j}", {"tone": "success" if j == k else "muted"})]
        return out + tint("success", "o") + [("tv", {"tone": "success", "label": src[k][1]})]

    s.step("Joining all four wires to the screen would mix four pictures. Something must connect exactly one of them.", *paint("warning", "mux", fill=False), *say("note", "One at a time: which one?"))
    s.step("Number the boxes 00, 01, 10 and 11. The remote sends 01, so the game box gets through, and nobody else.", *paint("ink", "mux", fill=False), *pick(1), *say("note", "Select 01: input 1 reaches the screen"))
    s.step("Send 10, and the laptop gets through. The other boxes keep playing, but their signal stops at the chooser.", *pick(2), *say("note", "Select 10: input 2 reaches the screen"))
    s.step("Two select bits are enough for four boxes. Three would do for eight, and ten for 1,024.", *say("note", "n select bits choose one of 2ⁿ inputs", "ink"))
    s.step("Now fix the four inputs to 0, 1, 1, 0. The select bits read a table: this chooser has become an XOR gate.", *[p for k in range(4) for p in [(f"i{k}", {"label": f"always {k in (1, 2):d}"})]], *[("tv", {"label": "XOR"})], *say("note", "A chooser is also a table that you can look up", "success"))
    return s.done("One of four gets through", (W, 380), (NW, 380), "Four boxes want the same screen. Between them sits a chooser, and a remote sends it a two-bit number.")


@scene
def nurse_call_panel(s):
    W, NW = 640, 360
    s.head("Four beds, two wires to the nurses' desk", "Four beds, two wires", W, NW)
    c = s.v(112, 84)
    bx = [s.v(150, 54) + k * c for k in range(4)]
    for k in range(4):
        s.icon(f"b{k}", bx[k], 74, 20, "bed", f"bed {k}", tone="muted")
        s.icon(f"l{k}", bx[k], 290, 17, "bulb", tone="muted", hidden=True)
    s.box("enc", s.v(110, 20), 138, s.v(420, 320), 40, "call buttons to a number", s.v(15, 13))
    s.box("num", s.v(280, 140), 194, 80, 34, "––", 18, mono=True)
    s.box("dec", s.v(110, 20), 238, s.v(420, 320), 28, "a number to one lamp", s.v(15, 13), hidden=True)
    s.text("note", s.v(320, 180), 334, "One wire per bed would need four wires", s.v(15, 13), anchor="middle", tone="muted")
    call = lambda *on: [(f"b{k}", {"tone": "accent" if k in on else "muted"}) for k in range(4)]
    s.step("Bed 2 calls. Instead of its own long wire, it sends its number, 10. Two wires are enough for four beds.", *call(2), *put("num", "10", "accent"), *say("note", "One button in, its number out: an encoder"))
    s.step("The nurse answers. The number 10 goes back the other way, and exactly one lamp lights, above bed 2.", *show("dec", "l0", "l1", "l2", "l3"), *[("l2", {"tone": "success"})], *say("note", "A number in, one lamp on: a decoder"))
    wrong = 1 | 2
    assert wrong == 3
    s.step("Now beds 1 and 2 call together. The simple circuit mixes 01 and 10 into 11, and the desk shows bed 3!", *call(1, 2), *put("num", f"{wrong:02b}", "danger"), *[("l2", {"tone": "muted"}), ("l3", {"tone": "danger"})], *say("note", "01 or 10 gives 11: nobody in bed 3 called", "danger"))
    s.step("So give the beds an order. The highest number wins, and the others wait. The desk shows bed 2.", *put("num", "10", "success"), *[("l3", {"tone": "muted"}), ("l2", {"tone": "success"}), ("b2", {"tone": "success"}), ("b1", {"tone": "warning"})], *say("note", "This one is a priority encoder", "success"))
    s.step("When bed 2 has been helped, its button is off, and bed 1 comes through. Nobody is lost.", *[("b2", {"tone": "muted"}), ("b1", {"tone": "success"}), ("l2", {"tone": "muted"}), ("l1", {"tone": "success"})], *put("num", "01", "success"), *say("note", "Then the next one in order"))
    return s.done("The nurse call panel", (W, 352), (NW, 352), "Each bed in a small ward has a call button. Long wires cost money, so only two run to the nurses' desk.")


@scene
def which_number_is_bigger(s):
    A, B = 0b1011, 0b1001
    W, NW = 640, 360
    s.head("Which number is bigger? And did it arrive unharmed?", "Bigger? And unharmed?", W, NW)
    c = s.v(56, 44)
    x0 = s.v(180, 94)
    for r, (n, v) in enumerate((("first", A), ("second", B))):
        s.text(f"t{r}", s.v(60, 14), 76 + r * 56, n, s.v(16, 14), tone="muted")
        for k in range(4):
            s.box(f"b{r}{k}", x0 + k * c, 56 + r * 56, c - 8, 40, f"{v:04b}"[k], 19, mono=True)
        s.box(f"p{r}", x0 + 4 * c + 16, 56 + r * 56, c - 8, 40, "", 19, mono=True, hidden=True)
    s.text("res", s.v(320, 180), 186, "", s.v(18, 16), anchor="middle", weight="bold")
    s.text("note", s.v(320, 180), 218, "Two numbers, four bits each", s.v(15, 13), anchor="middle", tone="muted")
    s.step("Start at the left, where a bit is worth the most. Both have 1. Nothing is decided yet.", *paint("accent", "b00", "b10"), *say("note", "Equal so far: look at the next place"))
    s.step("Next place: both have 0. Still equal, so go on.", *paint("muted", "b00", "b10"), *paint("accent", "b01", "b11"))
    s.step("Here they differ: 1 against 0. The first number is bigger, and the last bits do not matter any more.", *paint("muted", "b01", "b11"), *paint("success", "b02"), *paint("warning", "b12"), *paint("muted", "b03", "b13"), *say("res", f"{A} is bigger than {B}", "success"), *say("note", "The first difference decides"))
    par = bin(A).count("1") % 2
    assert par == 1
    s.step("Now send the first number down a noisy wire. It has three 1s, so add one more bit to make the count even.", *paint("ink", *[f"b0{k}" for k in range(4)], fill=False), *say("t0", "sent"), *say("t1", "arrived"), *show("p0"), *put("p0", str(par), "accent"), *[p for k in range(4) for p in put(f"b1{k}", "") + paint("muted", f"b1{k}")], *say("res", ""), *say("note", "Rule: the number of 1s is always even"))
    bad = f"{A ^ 0b0100:04b}"
    assert (bad.count("1") + par) % 2 == 1
    s.step("On the way one bit flips. The receiver counts five 1s. Five is odd, so something went wrong: ask again.", *[p for k in range(4) for p in put(f"b1{k}", bad[k]) + paint("danger" if k == 1 else "ink", f"b1{k}", fill=k == 1)], *show("p1"), *put("p1", str(par)), *say("res", "5 ones: not even", "danger"), *say("note", "It knows that a bit flipped, but not which one"))
    return s.done("Two questions about bits", (W, 236), (NW, 236), "A machine keeps asking two things about numbers: which one is bigger, and is this still what was sent?")


@scene
def fare_chart_on_the_wall(s):
    fares = [10, 10, 20, 20, 30, 40, 40, 50]
    W, NW = 640, 360
    s.head("The metro fare for each number of stops", "The metro fare chart", W, NW)
    x0, w1, w2 = s.v(90, 60), s.v(110, 90), s.v(110, 90)
    s.text("h1", x0 + w1 / 2, 54, "stops", s.v(15, 13), anchor="middle", tone="muted")
    s.text("h2", x0 + w1 + 12 + w2 / 2, 54, "fare", s.v(15, 13), anchor="middle", tone="muted")
    for n, f in enumerate(fares):
        s.box(f"a{n}", x0, 68 + n * 32, w1, 27, str(n), 15, mono=True)
        s.box(f"f{n}", x0 + w1 + 12, 68 + n * 32, w2, 27, f"₹{f}", 15)
    s.icon("tr", s.v(480, 306), 110, s.v(30, 20), "train", tone="muted")
    s.text("side", s.v(480, 306), s.v(164, 152), "", s.v(17, 13), anchor="middle", weight="bold")
    s.text("note", s.v(320, 180), 346, "No formula fits these fares", s.v(15, 13), anchor="middle", tone="muted")
    s.step("The steps are uneven, so no simple formula gives the fare. A clerk does not calculate. The clerk looks it up.", *paint("warning", *[f"f{n}" for n in range(8)]))
    s.step("You travel 5 stops. Put a finger on row 5, read across, and there is the answer: ₹40.", *paint("ink", *[f"f{n}" for n in range(8)], fill=False), *paint("accent", "a5"), *paint("success", "f5"), *say("side", "5 → ₹40"), *say("note", "Find the row, read the answer"))
    s.step("In a chip the number of stops arrives as bits. 5 is 101. This is the address, and it switches on one row.", *[p for n in range(8) for p in put(f"a{n}", f"{n:03b}")], *say("side", "101"), *say("h1", "address"), *say("note", "3 address bits: 2³ = 8 rows"))
    bits = [f"{f // 10:03b}" for f in fares]
    assert max(fares) // 10 <= 7
    s.step("The answers are stored as bits as well. Every fare is some tens, and 3 bits hold the numbers up to 7.", *[p for n in range(8) for p in put(f"f{n}", bits[n])], *say("h2", "tens"), *say("side", "100: 4 tens"), *say("note", "8 rows × 3 bits = 24 stored bits"))
    s.step("When the fares change next year, only the stored bits change. The circuit around them stays as it is.", *paint("ink", "a5", fill=False), *paint("success", *[f"f{n}" for n in range(8)]), *say("side", ""), *say("note", "A stored table: this is a ROM", "success"))
    return s.done("A table instead of a formula", (W, 364), (NW, 364), "A ticket machine must show the fare. The chart lists it for a ride of 0 to 7 stops.")


@scene
def silent_fire_alarm(s):
    W, NW = 640, 360
    s.head("Is this fire alarm working?", "Is this alarm working?", W, NW)
    ix = s.v(70, 40)
    ya, yb = 92, 192
    s.icon("sm", ix, ya, 22, "cloud", "smoke", tone="muted")
    s.icon("bt", ix, yb, 22, "hand", "button", tone="muted")
    gx = s.v(300, 170)
    pins, out = s.gate("or", gx, 110, s.v(78, 60), 64, "or")
    bxw = s.v(180, 100)
    s.line("wa", [(ix + 28, ya), (bxw, ya)])
    s.line("wa2", [(bxw + s.v(26, 20), ya), (gx - s.v(40, 24), ya), (gx - s.v(40, 24), pins[0][1]), pins[0]])
    s.line("wa1", [(bxw, ya), (bxw + s.v(26, 20), ya)])
    s.line("wb", [(ix + 28, yb), (gx - s.v(40, 24), yb), (gx - s.v(40, 24), pins[1][1]), pins[1]])
    s.icon("bell", s.v(530, 320), 142, s.v(30, 22), "bell", "quiet", tone="muted")
    s.line("wo", [out, (s.v(494, 294), out[1])])
    s.text("cut", bxw + s.v(13, 10), ya - 18, "", 13, anchor="middle", tone="danger", weight="bold")
    s.text("note", s.v(320, 180), 262, "Quiet for a whole year", s.v(15, 13), anchor="middle", tone="muted")
    t = lambda v: "success" if v else "muted"

    def run(a, b, broken=True):
        got = (0 if broken else a) | b
        return [("sm", {"tone": "warning" if a else "muted"}), ("bt", {"tone": "warning" if b else "muted"}),
                *tint(t(a), "wa"), *tint(t(a and not broken), "wa2"), *tint(t(b), "wb"), *tint(t(got), "wo"),
                ("bell", {"tone": "success" if got else "muted", "label": "ringing" if got else "quiet"})], got, a | b

    s.step("Nobody knows it, but the wire from the smoke sensor is broken. The gate always sees 0 there.", *hide("wa1"), *say("cut", "cut", "danger"), *say("note", "Stuck at 0", "danger"))
    p, got, want = run(0, 0)
    assert got == want
    s.step("No smoke, no button: the alarm is quiet, exactly like a good one. A quiet year proves nothing.", *p, *say("note", "Should be quiet, is quiet: no information", "muted"))
    p, got, want = run(0, 1)
    assert got == want
    s.step("The inspector presses the button, and it rings. The inspector is happy, but the broken wire was not tested at all.", *p, *say("note", "Should ring, rings: the button works"))
    p, got, want = run(1, 1)
    assert got == want
    s.step("Smoke and button together: it rings again. The button hides the fault, because one 1 is enough for this gate.", *p, *say("note", "Should ring, rings: the fault is hidden"))
    p, got, want = run(1, 0)
    assert got != want
    s.step("Smoke alone, with the button off: it should ring, and it stays quiet. Only this test finds the broken wire.", *p, *[("bell", {"tone": "danger", "label": "still quiet"})], *say("note", "Should ring, is quiet: fault found", "danger"))
    s.step("A good test does two things: it tries to put a 1 on the broken wire, and it keeps the other input out of the way.", *say("note", "Try the wire, and let its value be seen", "ink"))
    return s.done("The test that finds the broken wire", (W, 282), (NW, 282), "The alarm must ring for smoke or for the button. It has been quiet for a year. Is that good news?")
