"""Chapter 7 (beyond the syllabus): the scenes that open its three lessons."""
from _viz_world import hide, paint, put, say, scene, show, tint


@scene
def parcel_for_room_nine(s):
    W, NW = 640, 360
    ROOM, BLOCKS, ROOMS = 9, 4, 4
    b, r = divmod(ROOM, ROOMS)
    assert f"{ROOM:04b}" == f"{b:02b}{r:02b}" == "1001"
    s.head("A parcel for room 9, in a hostel of four blocks", "A parcel for room 9", W, NW)
    s.icon("p", s.v(190, 60), 70, 20, "box", tone="muted")
    s.text("num", s.v(230, 96), 70, "room 9", s.v(17, 16), weight="bold")
    c, g = s.v(58, 34), s.v(150, 86)
    if s.wd:
        at = lambda q: (28 + q * g, 122)
        cell = lambda q, k: (at(q)[0] + (k % 2) * 66, 146 + (k // 2) * 42)
        cw = 60
        end = 252
    else:
        at = lambda q: (16, 122 + q * 44)
        cell = lambda q, k: (100 + k * 62, 104 + q * 44)
        cw = 56
        end = 298
    for q in range(BLOCKS):
        x, y = at(q)
        s.text(f"b{q}", x, y, f"block {q:02b}", s.v(15, 14), tone="muted")
        for k in range(ROOMS):
            s.box(f"r{q}{k}", *cell(q, k), cw, 36, str(q * ROOMS + k), s.v(16, 15))
    s.text("note", s.v(320, 180), end + 6, "Sixteen rooms, numbered 0 to 15", s.v(15, 13), anchor="middle", tone="muted")
    mine = [f"r{b}{k}" for k in range(ROOMS)]
    others = [q for q in range(BLOCKS) if q != b]
    third = [f"r{q}{r}" for q in range(BLOCKS)]
    s.step("Write the room number in bits: 9 is 1001. Now cut it in the middle: 10 and 01.", *put_text("num", "9 = 10 01"), *say("note", "Two halves with two different jobs"))
    s.step("The first half names the block. Only block 10 opens its door; the other three stay closed.", *paint("accent", *mine), *paint("muted", *[f"r{q}{k}" for q in others for k in range(ROOMS)]), *say(f"b{b}", f"block {b:02b}", "accent"), *say("note", "10 picks the block"))
    s.step("The second half names the door inside a block. Every block has a door 01.", *paint("ink", *[f"r{q}{k}" for q in range(BLOCKS) for k in range(ROOMS)], fill=False), *paint("warning", *third), *say(f"b{b}", f"block {b:02b}", "muted"), *say("note", "01 fits one door in every block"))
    s.step("Both together leave exactly one door: room 9. Nobody searched through sixteen rooms.", *paint("muted", *[f"r{q}{r}" for q in others]), *paint("success", f"r{b}{r}"), *say("note", "10 and 01: room 9", "success"))
    s.step("Memory chips work the same way. A block is a chip: some address bits pick the chip, the others the place inside.", *paint("ink", *[f"r{q}{r}" for q in others], fill=False), *[p for q in range(BLOCKS) for p in say(f"b{q}", f"chip {q:02b}", "ink")], *say("note", "Four small chips make one bigger memory", "ink"))
    return s.done("One number, two jobs", (W, end + 26), (NW, end + 26), "Each block has four rooms. The porter has only the room number. Which way should he walk?")


def put_text(i, text):
    return [(i, {"text": text})]


@scene
def weighing_with_four_weights(s):
    W, NW = 640, 360
    LOAD, WEIGHTS = 11.4, (8, 4, 2, 1)
    s.head("Four weights: 8, 4, 2 and 1 kg. How heavy is the sack?", "How heavy is the sack?", W, NW)
    u, x0 = s.v(34, 19), s.v(48, 28)
    s.text("ls", x0, 62, "the sack", s.v(15, 13), tone="muted")
    s.box("sack", x0, 74, LOAD * u, 34, "? kg", s.v(16, 14), tone="info", fill="info")
    s.text("lw", x0, 132, "our weights", s.v(15, 13), tone="muted")
    # where each weight lies: after the weights that stayed
    total, bits, places = 0, [], []
    for w in WEIGHTS:
        places.append(total)
        keep = total + w <= LOAD
        bits.append(int(keep))
        total += w * keep
    assert bits == [1, 0, 1, 1] and total == 11 and sum(w * b for w, b in zip(WEIGHTS, bits)) == 11
    for w, p in zip(WEIGHTS, places):
        s.box(f"w{w}", x0 + p * u, 144, w * u, 34, str(w), s.v(16, 14), hidden=True)
    bw = s.v(64, 54)
    bx = s.v(320, 180) - 2 * bw
    for i, w in enumerate(WEIGHTS):
        s.text(f"h{w}", bx + i * bw + (bw - 6) / 2, 208, f"{w} kg", s.v(15, 13), anchor="middle", tone="muted")
        s.box(f"b{w}", bx + i * bw, 220, bw - 6, 38, "?", s.v(18, 17), mono=True)
    s.text("note", s.v(320, 180), 284, "Try the biggest weight first", s.v(15, 13), anchor="middle", tone="muted")
    s.step("Put on 8 kg. The sack is still heavier, so 8 stays. Write 1.", *show("w8"), *paint("success", "w8"), *put("b8", "1", "success"), *say("note", "8 is not too much: keep it"))
    s.step("Add 4 kg. That makes 12, which is more than the sack. Take it off again, and write 0.", *show("w4"), *paint("danger", "w4"), *put("b4", "0", "muted"), *say("note", "12 is too much: take 4 off", "danger"))
    s.step("Add 2 kg. That makes 10. The sack is still heavier, so 2 stays.", *hide("w4"), *show("w2"), *paint("success", "w2"), *put("b2", "1", "success"), *say("note", "8 + 2 = 10: keep it"))
    s.step("Add 1 kg. That makes 11, and it stays. Four tries gave four bits: 1011, which is 11.", *show("w1"), *paint("success", "w1"), *put("b1", "1", "success"), *say("note", "1011 = 8 + 2 + 1 = 11 kg", "success"))
    s.step("The sack weighs a little more, 11.4 kg. We have no smaller weight, so that rest is lost. More and smaller weights lose less.", *say("ls", "the sack, really 11.4 kg", "warning"), *put("sack", "11.4 kg", "warning"), *say("note", "Lost: 0.4 kg, always less than 1 kg", "warning"))
    s.step("And back again? Read 1011, put on 8, 2 and 1. That rebuilds 11 kg from the bits, but not the lost rest.", *paint("accent", "w8", "w2", "w1"), *put("sack", "11.4 kg", "muted"), *say("ls", "the sack, long gone", "muted"), *say("lw", "rebuilt from the bits: 11 kg", "ink"), *say("note", "Bits to weight is the easy direction", "ink"))
    return s.done("Weighing with a few weights", (W, 304), (NW, 304), "The seller has an old balance and four weights. He wants the weight of the sack as a number, in as few tries as he can.")


@scene
def tank_with_two_taps(s):
    W, NW = 640, 360
    s.head("One tank, one tap to fill it, one tap to empty it", "One tank and two taps", W, NW)
    cx = s.v(320, 180)
    s.text("sup", cx, 54, "supply", s.v(15, 13), anchor="middle", tone="muted")
    s.box("up", cx - 48, 66, 96, 34, "closed", s.v(15, 14))
    s.box("lv", cx - 66, 116, 132, 64)
    s.text("t", cx, 148, "0", s.v(24, 22), anchor="middle", weight="bold")
    s.box("dn", cx - 48, 196, 96, 34, "open", s.v(15, 14))
    s.text("gnd", cx, 244, "drain", s.v(15, 13), anchor="middle", tone="muted")
    s.line("l1", [(cx, 100), (cx, 116)])
    s.line("l2", [(cx, 180), (cx, 196)])
    lx = s.v(200, 100)
    s.text("lu", lx, 83, "fill tap", s.v(15, 13), anchor="end", tone="muted")
    s.text("lt", lx, 148, "tank", s.v(15, 13), anchor="end", tone="muted")
    s.text("ld", lx, 213, "empty tap", s.v(15, 13), anchor="end", tone="muted")
    s.text("note", cx, 276, "Empty tank means 0, full tank means 1", s.v(15, 13), anchor="middle", tone="muted")

    def at(up, dn, out, tone):
        tap = lambda i, on: put(i, "open" if on else "closed", "accent" if on else "muted")
        return [*tap("up", up), *tap("dn", dn), *paint(tone, "lv"), ("t", {"text": out, "tone": "ink"}),
                *tint("accent" if up else "muted", "l1"), *tint("accent" if dn else "muted", "l2")]

    s.step("Open the top tap and close the lower one. The tank fills up: that is a clean 1.", *at(1, 0, "1", "success"), *say("note", "Only the top tap is open: 1"))
    s.step("Now the other way round. The water runs out: a clean 0. Exactly one tap is open each time.", *at(0, 1, "0", "muted"), *say("note", "Only the lower tap is open: 0"))
    s.step("If both are closed, the tank holds whatever was left in it. Nobody can rely on that.", *at(0, 0, "?", "warning"), *say("note", "Both closed: the output floats", "warning"))
    s.step("If both are open, water runs straight from the supply to the drain. That is pure waste, and heat.", *at(1, 1, "?", "danger"), *say("note", "Both open: a short circuit", "danger"))
    s.step("So a good gate never opens both or none. Its two taps are always opposite, driven by the same input.", *at(1, 0, "1", "success"), *say("note", "One input moves both taps", "ink"))
    s.step("Even then, each change fills or empties a tank. Billions of changes a second make a phone warm.", *at(0, 1, "0", "muted"), *say("note", "Fewer changes and smaller tanks save battery", "ink"))
    return s.done("Inside a gate: a tank and two taps", (W, 298), (NW, 298), "The output wire of a gate is like a small tank. Full is read as 1, empty as 0. Two taps decide.")
