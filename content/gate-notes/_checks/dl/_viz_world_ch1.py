"""Opening scenes of Chapter 1 (number systems)."""
import struct
from fractions import Fraction

from _viz_world import hide, paint, put, say, scene, show, tint


@scene
def sticks_in_bundles(s):
    n, W, NW = 46, 640, 360
    s.head("46 sticks on a table: how do you write that down?", "46 sticks: how do you write that?", W, NW)
    w, h = s.v(5, 4), s.v(30, 26)

    def loose(k):
        per = s.v(46, 23)
        return s.v(48, 28) + (k % per) * s.v(12, 13.4), s.v(80, 58) + (k // per) * 40

    def packed(k, b):
        g, i = divmod(k, b)
        full = n // b
        gx = s.v(40, 14) + g * s.v(100, 56 if b == 10 else 50)
        if g == full:
            gx += s.v(16, 6)
        return gx + i * s.v(8, 4.9), s.v(80, 78)

    for k in range(n):
        x, y = loose(k)
        s.box(f"st{k}", x, y, w, h)
    s.text("lab", s.v(320, 180), s.v(150, 146), "||||| ||||| ||||| … 46 marks, one per stick", s.v(15, 12.5), anchor="middle", tone="muted")
    s.box("num", s.v(240, 90), s.v(180, 172), s.v(160, 180), 50, "?", 26, mono=True)
    s.text("note", s.v(320, 180), s.v(254, 246), "No digits yet", s.v(15, 13), anchor="middle", tone="muted")

    def pack(b):
        out = []
        for k in range(n):
            x, y = packed(k, b)
            t = "accent" if k < n // b * b else "warning"
            out.append((f"st{k}", {"x": round(x, 2), "y": y, "tone": t, "fill": t}))
        return out

    s.step("One mark for each stick works, but 46 marks are slow to read, and a crowd of 40,000 would fill pages.", *tint("danger", "lab"))
    s.step("Tie the sticks in bundles of ten. Four bundles, and 6 sticks are left loose.", *pack(10), *say("lab", "4 bundles of ten + 6 loose", "ink"))
    s.step("Write only the two counts, 4 and 6. The place of the digit says which size it counts.", *put("num", "46", "success"), *say("note", "4 tens and 6 ones"))
    q, r = divmod(n, 8)
    s.step("Untie them and use bundles of eight instead. The sticks are the same; now there are 5 bundles and 6 loose.", *pack(8), *say("lab", f"{q} bundles of eight + {r} loose"), *put("num", "?", "muted"), *say("note", "Same sticks, new bundle size"))
    s.step(f"Written with bundles of eight, the same 46 sticks read {q}{r}. The bundle size is called the base.", *put("num", f"{q}{r}", "success"), *say("note", f"{q} eights and {r} ones: base 8"))
    return s.done("The same sticks, two bundle sizes", (W, 280), (NW, 270), "Forty-six sticks lie on a table, side by side. Under them is an empty box for the number.")


@scene
def saffron_in_hex(s):
    rgb = (0xFF, 0x99, 0x33)
    bits = "".join(f"{v:08b}" for v in rgb)
    hexs = "".join(f"{v:02X}" for v in rgb)
    W, NW = 640, 360
    s.head("The colour of a web page, as the machine stores it", "A web page's colour, as stored", W, NW)
    for k, b in enumerate(bits):
        g = k // 4
        if s.wd:
            x, y = 22 + k * 23 + g * 8, 56
        else:
            x, y = 22 + (k % 8) * 36 + (k % 8 // 4) * 16, 48 + k // 8 * 74
        s.box(f"b{k}", x, y, s.v(22, 32), 28, b, 15, mono=True, tone="muted")
    for g, c in enumerate(hexs):
        if s.wd:
            x, y = 22 + g * 100 + 28, 104
        else:
            x, y = 22 + (g % 2) * 160 + 54, 80 + g // 2 * 74
        s.box(f"h{g}", x, y, s.v(34, 32), s.v(34, 28), c, 18, mono=True, tone="accent", fill="accent", hidden=True)
    names = ("red", "green", "blue")
    for i, (nm, v) in enumerate(zip(names, rgb)):
        s.text(f"c{i}", s.v(22 + i * 200 + 96, 60 + i * 120), s.v(168, 288), s.v(f"{nm}: {v} of 255", f"{nm} {v}"), s.v(15, 13), anchor="middle", hidden=True)
    s.text("note", s.v(320, 180), s.v(206, 318), "24 bits. Could you read this out over the phone?", s.v(15, 12.5), anchor="middle", tone="muted")
    s.step("A screen mixes red, green and blue light. This orange is stored as 24 bits, and one wrong bit is another colour.", *tint("danger", "note"))
    s.step("Cut the row into groups of four. Four bits can only count from 0 to 15.", *[p for g in range(6) for p in paint("accent" if g % 2 == 0 else "info", *[f"b{4 * g + j}" for j in range(4)])], *say("note", "6 groups of 4 bits", "muted"))
    s.step("Give each group one symbol: 0 to 9, then A to F for ten to fifteen. 1111 is F, 1001 is 9, 0011 is 3.", *show(*[f"h{g}" for g in range(6)]), *say("note", "One symbol for each group"))
    s.step(f"Now it is six symbols: {hexs}. Designers write exactly this, #{hexs}, in the code of a web page.", *paint("success", *[f"h{g}" for g in range(6)]), *say("note", f"#{hexs}", "ink"))
    s.step(f"Each pair is one colour amount: FF is {rgb[0]}, 99 is {rgb[1]} and 33 is {rgb[2]}. No bit was lost, and no division was done.", *show("c0", "c1", "c2"), *say("note", "Short for people, exact for the machine"))
    return s.done("A colour in 24 bits and in 6 symbols", (W, 230), (NW, 340), "One colour of a web page, drawn as the 24 bits that store it.")


@scene
def halving_weights(s):
    target = Fraction(3, 10)
    ws = [Fraction(1, 2 ** k) for k in range(1, 7)]
    W, NW = 640, 360
    s.head("Weigh 0.3 kg when every weight is half the last one", "Weigh 0.3 kg with halving weights", W, NW)
    x0, x1, y = s.v(50, 26), s.v(590, 334), s.v(206, 222)
    X = lambda v: round(x0 + float(v) / 0.6 * (x1 - x0), 2)  # noqa: E731
    for k, wt in enumerate(ws):
        cx = s.v(50 + k * 92, 22 + (k % 3) * 108)
        cy = s.v(48, 44 + (k // 3) * 44)
        s.box(f"w{k}", cx, cy, s.v(80, 100), 36, f"1/{2 ** (k + 1)} kg", s.v(15, 14), tone="muted")
    s.text("pan", s.v(320, 180), s.v(118, 146), "On the pan: nothing", s.v(15, 13), anchor="middle")
    s.box("bar", x0, y - 24, 2, 24, tone="accent", fill="accent")
    s.line("axis", [[x0, y], [x1, y]], tone="muted")
    s.line("goal", [[X(target), y - 34], [X(target), y + 10]], tone="success")
    s.text("gl", X(target), y + 22, "0.3 kg", s.v(14, 13), anchor="middle", tone="success")
    s.text("sum", x1, y + 22, "total 0", s.v(14, 13), anchor="end", mono=True)
    tot, used, digits = Fraction(0), [], ""
    for k, wt in enumerate(ws):
        d = float(tot + wt)
        if tot + wt <= target:
            tot += wt
            used.append(f"1/{2 ** (k + 1)}")
            digits += "1"
            cap = f"Add 1/{2 ** (k + 1)} kg: the total is {float(tot):g} kg, still not over 0.3. Keep it, and note a 1."
            tone, w = "success", float(tot)
        else:
            digits += "0"
            cap = f"Try 1/{2 ** (k + 1)} kg: that makes {d:g} kg, too heavy. Take it off, and note a 0."
            tone, w = "danger", float(tot)
        s.step(cap, *paint(tone, f"w{k}"), ("bar", {"w": max(2, round(X(tot) - x0, 2))}), *say("pan", f"On the pan: {' + '.join(used) or 'nothing'}"), *say("sum", f"total {w:g}"))
    left = target - tot
    s.step(f"Six weights give {float(tot):g} kg, short by {float(left):g}. The notes 0.{digits} are 0.3 in binary, cut after six places.", *say("pan", f"0.3 is about 0.{digits} in binary"))
    return s.done("Weighing 0.3 kg with halves of halves", (W, 250), (NW, 260), "Six weights: a half, a quarter, an eighth and so on. The green line marks the 0.3 kg to be weighed.")


@scene
def meter_below_zero(s):
    W, NW = 640, 360
    s.head("What does a 3-digit meter show below 000?", "What comes before 000?", W, NW)
    s.icon("m", s.v(70, 180), s.v(120, 80), s.v(38, 30), "gauge", "electricity meter", tone="muted")
    x0, y0, w = s.v(180, 84), s.v(82, 144), s.v(70, 60)
    for i in range(3):
        s.box(f"d{i}", x0 + i * (w + 4), y0, w, s.v(76, 64), "0", 30, mono=True)
    s.text("eq", s.v(530, 180), s.v(104, 236), "reads 002", s.v(17, 16), anchor="middle", mono=True)
    s.text("mean", s.v(530, 180), s.v(134, 262), "", s.v(17, 16), anchor="middle", weight="bold")
    s.text("note", s.v(320, 180), s.v(206, 296), "Three wheels, and no minus sign anywhere", s.v(15, 13), anchor="middle", tone="muted")

    def wheels(v, tone="accent", prev=None):
        t, p = f"{v % 1000:03d}", None if prev is None else f"{prev % 1000:03d}"
        out = []
        for i, c in enumerate(t):
            hot = p is None or p[i] != c
            out.append((f"d{i}", {"label": c, "tone": tone if hot else "ink", "fill": tone if hot else "none"}))
        return out

    s.els = [e if not e["id"].startswith("d") else {**e, "label": "002"[int(e["id"][1])]} for e in s.els]
    s.step("Turn the meter back one step at a time. From 2 it goes to 1.", *wheels(1, prev=2), *say("eq", "reads 001"), *say("mean", "1"))
    s.step("One step more and all wheels show 0.", *wheels(0, prev=1), *say("eq", "reads 000"), *say("mean", "0"))
    s.step("One step below zero, every wheel rolls back to 9. The meter shows 999, so here 999 means −1.", *wheels(-1, prev=0), *say("eq", "reads 999"), *say("mean", "stands for −1", "accent"), *say("note", "One step before 000 is 999"))
    s.step("Is that only a name? Add 5 to it. 999 + 5 is 1004, but the meter has three wheels and loses the 1.", *wheels(999, "ink"), *say("eq", "999 + 5 = 1004"), *say("mean", "−1 + 5", "ink"), *say("note", "The fourth digit has no wheel, so it is dropped"))
    s.step("It shows 004, and −1 + 5 is 4. Adding works with no minus sign and no special rule.", *wheels(999 + 5, "success"), *say("eq", "reads 004"), *say("mean", "4, correct", "success"), *say("note", "In binary, one step before 0000 is 1111"))
    return s.done("A meter turned back past zero", (W, 230), (NW, 316), "An electricity meter with three number wheels, showing 002.")


@scene
def sun_and_hair(s):
    sun, hair = "149600000000", "00007"
    W, NW = 640, 360
    s.head("Two lengths in metres, one display", "Two lengths, one display", W, NW)
    c = s.v(31, 18.6)
    x0 = s.v(50, 12)
    ys = (s.v(98, 92), s.v(186, 166))
    names = ("To the Sun", "A human hair")
    rows = (sun + "00000", "0" * 12 + hair)
    for r in range(2):
        s.icon(f"i{r}", s.v(66, 30), ys[r] - 24, s.v(17, 15), ("sun", "ruler")[r], bare=True)
        s.text(f"n{r}", s.v(90, 52), ys[r] - 23, names[r], s.v(15, 14), anchor="start")
        s.text(f"v{r}", s.v(590, 346), ys[r] - 23, "", s.v(17, 15), anchor="end", mono=True)
        for k, ch in enumerate(rows[r]):
            x = x0 + k * c + (s.v(10, 6) if k >= 12 else 0)
            if s.wd:
                s.box(f"c{r}-{k}", round(x, 2), ys[r], c - 2, 32, ch, 17, mono=True)
            else:
                s.text(f"c{r}-{k}", round(x + 8, 2), ys[r] + 14, ch, 17, anchor="middle", mono=True)
        s.node(f"dot{r}", round(x0 + 12 * c + s.v(4, 2), 2), ys[r] + s.v(27, 24), s.v(3, 2), fill="ink")
    s.text("note", s.v(320, 180), s.v(252, 226), "12 places before the point and 5 after it", s.v(15, 13), anchor="middle", tone="muted")
    useful = [(0, k) for k in range(4)] + [(1, 16)]
    zeros = [(r, k) for r in range(2) for k in range(17) if (r, k) not in useful]
    s.step("Written with the point in one place, the two numbers need 17 boxes each: 12 before the point, 5 after.", *say("note", "17 boxes for each number"))
    s.step(f"Look at what the boxes hold. Of 34 boxes, {len(zeros)} hold a zero that only keeps a place.", *tint("muted", *[f"c{r}-{k}" for r, k in zeros]), *(paint if s.wd else tint)("accent", *[f"c{r}-{k}" for r, k in useful]), *say("note", f"{len(useful)} digits matter, {len(zeros)} zeros only fill places"))
    s.step("Keep the digits that matter, with the point after the first one. For the Sun they are 1.496.", *say("v0", "1.496"), *say("note", "But where was the point? The size is lost"))
    s.step("Say how far the point moved: 11 places to the left. 1.496 and 11 are the whole number again.", *say("v0", "1.496 × 10¹¹"), *say("note", "Digits and an exponent"))
    s.step("The hair is 7, with the point moved 5 places to the right, so its exponent is −5.", *say("v1", "7 × 10⁻⁵"), *say("note", "A few digits and an exponent, for any size"))
    return s.done("Very far and very thin on one display", (W, 274), (NW, 246), "The distance to the Sun and the width of a hair, in metres, each written in a row of 17 boxes.")


@scene
def same_word_two_machines(s):
    word = 0x41C80000
    ieee = (1 + (word & 0x7FFFFF) / 2 ** 23) * 2 ** ((word >> 23 & 0xFF) - 127)
    ibm = (word & 0xFFFFFF) / 2 ** 24 * 16 ** ((word >> 24 & 0x7F) - 64)
    assert (ieee, ibm) == (25.0, 12.5)
    W, NW = 640, 360
    s.head("One file, opened on two computers", "One file, two computers", W, NW)
    s.icon("a", s.v(80, 180), s.v(110, 78), s.v(32, 26), "server", "sender")
    s.icon("b", s.v(560, 82), s.v(80, 224), s.v(28, 26), "desktop", "machine B")
    s.icon("c", s.v(560, 278), s.v(200, 224), s.v(28, 26), "server", "machine C")
    s.box("w", s.v(190, 40), s.v(96, 134), s.v(260, 280), 32, "41C80000", 17, mono=True)
    s.add(id="ar", type="arrow", **{"from": "w"}, to="b", tone="muted")
    s.add(id="as", type="arrow", **{"from": "w"}, to="c", tone="muted")
    s.text("ra", s.v(80, 262), s.v(174, 72), "25.0 °C", s.v(16, 15), anchor="middle", weight="bold")
    s.text("rb", s.v(560, 82), s.v(144, 288), "?", s.v(16, 15), anchor="middle", weight="bold")
    s.text("rc", s.v(560, 278), s.v(264, 288), "?", s.v(16, 15), anchor="middle", weight="bold")
    s.text("note", s.v(320, 180), s.v(296, 322), "32 bits, written as 8 hex digits", s.v(15, 13), anchor="middle", tone="muted")
    s.step("A weather station stores 25.0 °C as 32 bits and sends the file to two computers.", *paint("accent", "a"))
    s.step(f"Machine B cuts the bits as 1 + 8 + 23, with powers of 2. It reads {ieee}, as it was sent.", *paint("ink", "a", fill=False), *paint("success", "b"), *say("rb", f"{ieee}", "success"), *say("note", "sign 1 · exponent 8 · fraction 23, powers of 2"))
    s.step(f"Machine C is an old IBM mainframe: it cuts 1 + 7 + 24, with powers of 16. The same bits read {ibm}.", *paint("danger", "c"), *say("rc", f"{ibm}", "danger"), *say("note", "sign 1 · exponent 7 · fraction 24, powers of 16"))
    s.step("No bit was damaged, and no error appeared. The two machines only disagreed on where the fields are.", *say("note", "25.0 on one machine, 12.5 on the other"))
    s.step("The cure is one layout that every maker follows. That agreement is IEEE-754, from 1985.", *paint("success", "c"), *say("rc", f"{ieee}", "success"), *say("note", "One standard: the same bits mean the same number"))
    return s.done("The same 32 bits on two machines", (W, 316), (NW, 340), "A weather station's computer, a file of 32 bits, and two computers that will read it.")


def f32(x):
    """x rounded to single precision."""
    return struct.unpack(">f", struct.pack(">f", x))[0]


@scene
def counter_that_stops(s):
    W, NW = 640, 360
    s.head("A stadium counter that keeps its total in a float", "A counter that keeps a float", W, NW)
    s.icon("p", s.v(80, 60), s.v(110, 82), s.v(34, 28), "users", "at the gate", tone="muted")
    s.box("t", s.v(190, 118), s.v(82, 56), s.v(260, 226), 56, "16777214", s.v(28, 26), mono=True)
    s.text("real", s.v(320, 231), s.v(160, 130), "really inside: 16777214", s.v(15, 13), anchor="middle", tone="muted")
    s.text("add", s.v(540, 60), s.v(110, 146), "", s.v(20, 18), anchor="middle", mono=True)
    x0, dx, y = s.v(80, 36), s.v(160, 96), s.v(222, 206)
    s.line("ax", [[s.v(50, 20), y], [s.v(590, 340), y]], tone="muted")
    vals = [16777214, 16777215, 16777216, 16777218]
    X = lambda v: x0 + (v - 16777214) * dx * 0.75  # noqa: E731
    for v in vals:
        assert f32(v) == v
        s.line(f"k{v}", [[X(v), y - 8], [X(v), y + 8]], tone="ink")
        s.text(f"kt{v}", X(v), y + 24, f"…{v % 1000}", s.v(14, 13), anchor="middle", mono=True)
    s.node("now", X(16777214), y, 7, tone="accent", fill="accent")
    s.text("note", s.v(320, 180), s.v(284, 266), "The marks are the values a float can hold", s.v(15, 13), anchor="middle", tone="muted")
    tot, people = f32(16777214), 16777214
    caps = {
        1: "One person walks in. 16777215 can be stored, so the total is right.",
        2: "One more: 16777216. Every person so far has been counted.",
        3: "One more. The exact sum 16777217 has no mark here. It is halfway, and the tie goes back to 16777216.",
        4: "The next person is lost in the same way. The program adds 1 for ever and the total stays where it is.",
    }
    for k, cap in caps.items():
        tot, people = f32(tot + 1), people + 1
        ok = int(tot) == people
        s.step(cap, *say("add", "+ 1"), *put("t", str(int(tot)), "success" if ok else "danger"), ("now", {"cx": round(X(int(tot)), 2)}), *say("real", f"really inside: {people}", "muted" if ok else "danger"))
    two = f32(f32(16777216) + 2)
    s.step(f"Add 2 people in one go and it works: {int(two)} has a mark. Up here the marks are 2 apart.", *say("add", "+ 2"), *put("t", str(int(two)), "success"), ("now", {"cx": round(X(int(two)), 2)}), *say("real", "really inside: 16777218", "muted"), *say("note", "From 16777216 on, neighbours are 2 apart"))
    return s.done("The stadium counter that stops", (W, 306), (NW, 286), "People walk through a gate, and a 32-bit float keeps the count. It shows 16777214.")


@scene
def one_byte_four_codes(s):
    b = "01000001"
    n = int(b, 2)
    gray, acc = "", 0
    for c in b:
        acc ^= int(c)
        gray += str(acc)
    pos = int(gray, 2)
    bcd = f"{int(b[:4], 2)}{int(b[4:], 2)}"
    assert (n, chr(n), bcd, pos) == (65, "A", "41", 126)
    W, NW = 640, 360
    s.head("One byte, four readers", "One byte, four readers", W, NW)
    c = s.v(40, 36)
    x0 = s.v(320, 180) - 4 * c - 4
    for i, ch in enumerate(b):
        s.box(f"b{i}", x0 + i * c + (8 if i >= 4 else 0), s.v(48, 46), c - 4, 38, ch, 19, mono=True)
    readers = [("calculator", "calculator", "65", "number"), ("chat", "text message", "A", "letter"),
               ("clock", "clock display", "41", "two digits"), ("gauge", "angle sensor", "126", "position")]
    for k, (ic, nm, val, what) in enumerate(readers):
        cx = s.v(92 + k * 152, 95 + (k % 2) * 170)
        cy = s.v(150, 142 + (k // 2) * 118)
        s.icon(f"r{k}", cx, cy, s.v(26, 24), ic, nm, tone="muted")
        s.text(f"v{k}", cx, cy + s.v(66, 58), "", s.v(20, 18), anchor="middle", weight="bold", mono=True)
    s.text("note", s.v(320, 180), s.v(258, 354), "Which reader is right?", s.v(15, 13), anchor="middle", tone="muted")
    bits = [f"b{i}" for i in range(8)]
    calm = [p for i in bits for p in [(i, {"tone": "ink", "fill": "none"})]]

    def on(k):
        return [p for j in range(4) for p in paint("accent" if j == k else "muted", f"r{j}", fill=j == k)] + say(f"v{k}", readers[k][2], "success")

    s.step("The calculator reads plain binary: the 1s are worth 64 and 1, so this is the number 65.", *on(0), *paint("info", "b1", "b7"), *say("note", "binary: 64 + 1"))
    s.step("A text message looks 65 up in the ASCII table and shows the letter A.", *on(1), *calm, *say("note", "ASCII: 65 is A"))
    s.step("A clock display reads four bits for each digit: 0100 is 4 and 0001 is 1. It shows 41.", *on(2), *paint("info", *bits[:4]), *paint("warning", *bits[4:]), *say("note", "BCD: 0100 is 4, 0001 is 1"))
    s.step("An angle sensor uses Gray code, where neighbours differ in one bit. This pattern is position 126.", *on(3), *calm, *say("note", f"Gray code: 01000001 is binary {gray}"))
    s.step("All four are right. The bits never say what they mean; the writer and the reader must share a code.", *[p for j in range(4) for p in paint("ink", f"r{j}", fill=False)], *say("note", "Same bits, four dictionaries"))
    return s.done("One byte in four codes", (W, 280), (NW, 374), "The byte 0100 0001 in the middle, and four devices that will each read it in their own way.")


@scene
def clock_at_59(s):
    W, NW = 640, 360
    s.head("The seconds of a clock, one digit in each group of 4 bits", "A clock's seconds, digit by digit", W, NW)
    s.icon("ck", s.v(80, 180), s.v(110, 76), s.v(34, 26), "clock", "seconds", tone="muted")
    c = s.v(40, 36)
    x0, y0 = s.v(180, 32), s.v(76, 134)

    def bits(v):
        return f"{v:08b}"

    for i, ch in enumerate(bits(0x58)):
        s.box(f"b{i}", x0 + i * c + (s.v(16, 10) if i >= 4 else 0), y0, c - 4, 40, ch, 19, mono=True)
    for d in range(2):
        s.text(f"d{d}", x0 + d * (4 * c + s.v(16, 10)) + 2 * c - 2, y0 + 62, "58"[d], 22, anchor="middle", weight="bold", mono=True)
    s.box("disp", s.v(548, 144), s.v(82, 214), 72, 46, "58", 24, mono=True)
    s.text("note", s.v(320, 180), s.v(182, 284), "Two groups of bits, two digits", s.v(15, 13), anchor="middle", tone="muted")

    def load(v, tens, ones, shown, tone):
        return [p for i, ch in enumerate(bits(v)) for p in put(f"b{i}", ch)] + say("d0", tens) + say("d1", ones) + put("disp", shown, tone)

    ones = [f"b{i}" for i in range(4, 8)]
    s.step("One tick: 1000 becomes 1001. The display shows 59, as it should.", *load(0x59, "5", "9", "59", "success"))
    s.step("One more tick. Binary adding makes 1001 into 1010. That is ten, and ten is not a digit.", *load(0x5A, "5", "?", "5?", "danger"), *paint("danger", *ones), *say("note", "1010 is ten: too big for one digit"))
    v = 0x5A + 6
    assert v == 0x60
    s.step("A group of 4 bits rolls over after 15, but a digit must roll over after 9. The difference is 6.", *paint("warning", *ones), *say("note", "Six patterns, 1010 to 1111, stand for no digit"))
    s.step("So add 6 to skip them. The group becomes 0000 and a carry goes into the tens: 0110 0000.", *load(v, "6", "0", "60", "success"), *paint("success", *ones), *say("note", "0101 1010 + 0110 = 0110 0000"))
    s.step("The clock turns 60 into a new minute. This +6 repair is how all BCD adding works.", *paint("ink", *ones, fill=False), *say("note", "Add in binary, then +6 where a digit passed 9"))
    return s.done("A clock goes past 59", (W, 210), (NW, 300), "A clock keeps its seconds in two groups of four bits, one group for each digit. It shows 58.")


@scene
def thirty_boxes(s):
    price, qty = 25, 30
    parts = [(16, price * 16), (8, price * 8), (4, price * 4), (2, price * 2)]
    assert sum(p for _, p in parts) == price * qty == price * 32 - price * 2
    W, NW = 640, 360
    s.head(f"{qty} notebooks at ₹{price} each, with doubling and adding only", f"{qty} notebooks at ₹{price} each", W, NW)
    s.icon("sh", s.v(66, 180), s.v(100, 76), s.v(30, 26), "shop", "the shop", tone="muted")
    for k, (n, v) in enumerate(parts):
        s.box(f"p{k}", s.v(140 + k * 122, 14 + (k % 2) * 170), s.v(64, 126 + (k // 2) * 44), s.v(112, 160), 36, f"{n} × {price} = {v}", s.v(14, 14), hidden=True)
    s.text("sum1", s.v(380, 180), s.v(122, 226), "", s.v(16, 14), anchor="middle", mono=True)
    for k, t in enumerate((f"32 × {price} = {32 * price}", f"2 × {price} = {2 * price}")):
        s.box(f"q{k}", s.v(200 + k * 184, 14 + k * 170), s.v(160, 252), s.v(168, 160), 36, t, s.v(15, 14), hidden=True)
    s.text("sum2", s.v(380, 180), s.v(218, 310), "", s.v(16, 14), anchor="middle", mono=True)
    s.text("note", s.v(320, 180), s.v(252, 342), "30 in binary is 11110", s.v(15, 13), anchor="middle", tone="muted")
    s.step("Doubling is free for a machine: it is one shift. 30 is 16 + 8 + 4 + 2, so make those four amounts.", *show("p0", "p1", "p2", "p3"), *say("note", "30 = 11110 in binary: four 1s, four amounts"))
    s.step(f"Add them all: 400 + 200 + 100 + 50 is {price * qty}. It is correct, but it took four additions.", *paint("warning", "p0", "p1", "p2", "p3"), *say("sum1", f"400 + 200 + 100 + 50 = {price * qty}"), *say("note", "One addition for every 1"))
    s.step("A shopkeeper sees that 30 is just 2 short of 32. So take 32 notebooks, and give 2 back.", *show("q0", "q1"), *paint("accent", "q0"), *say("note", "30 = 32 − 2"))
    s.step(f"800 − 50 is {price * qty}: one addition and one subtraction, however long the row of 1s is.", *paint("success", "q0", "q1"), *say("sum2", f"800 − 50 = {price * qty}", "success"), *say("note", "A run of 1s costs just two operations"))
    return s.done("Thirty notebooks in two steps", (W, 274), (NW, 358), "A shop sells 30 notebooks at 25 rupees each. The machine can only double, add and subtract.")
