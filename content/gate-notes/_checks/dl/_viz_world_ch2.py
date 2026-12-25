"""Opening scenes of Chapter 2 (Boolean algebra and gates)."""
from _viz_world import hide, paint, put, say, scene, show, tint


@scene
def seat_belt_chime(s):
    W, NW = 640, 360
    s.head("Should the car's warning chime ring?", "Should the chime ring?", W, NW)
    rows = [("e", "key", "engine on", "engine on"), ("p", "seat", "someone in the seat", "person in seat"), ("b", "lock", "belt fastened", "belt fastened")]
    x, ys = s.v(60, 40), s.v((80, 150, 220), (74, 144, 214))
    for (i, ic, lab, short), y in zip(rows, ys):
        s.icon(f"i{i}", x, y - 6, s.v(22, 20), ic, tone="muted")
        s.text(f"t{i}", x + 34, y - 18, lab if s.wd else short, s.v(15, 13), tone="muted")
        s.box(f"v{i}", x + 34, y - 6, 34, 28, "0", 16, mono=True)
    nx = s.v(280, 126)
    pn, on = s.gate("gn", nx, ys[2] - 10, s.v(48, 40), 36, "not")
    pa, oa = s.gate("ga", s.v(400, 208), s.v(122, 116), s.v(70, 56), 72, "and", inputs=3)
    s.wire("we", (x + 68, ys[0] + 8), pa[0], s.v(370, 190))
    s.wire("wp", (x + 68, ys[1] + 8), pa[1], s.v(250, 126))
    s.wire("wb", (x + 68, ys[2] + 8), pn[0])
    s.wire("wn", on, pa[2], s.v(370, 190), tone="success")
    s.icon("bell", s.v(566, 324), s.v(150, 144), s.v(32, 24), "bell", "quiet", tone="muted")
    s.wire("wo", oa, (s.v(530, 298), oa[1]))
    s.text("note", s.v(320, 180), s.v(282, 278), "Three facts go in, one decision comes out", s.v(15, 13), anchor="middle", tone="muted")

    def situation(e, p, b):
        nb = 1 - b
        out = e & p & nb
        t = lambda v: "success" if v else "muted"
        r = []
        for i, v in zip("epb", (e, p, b)):
            r += put(f"v{i}", str(v), "accent" if v else "muted")
        r += tint(t(e), "we") + tint(t(p), "wp") + tint(t(b), "wb") + tint(t(nb), "wn") + tint(t(out), "wo")
        r += [("bell", {"tone": "danger" if out else "muted", "label": "ringing" if out else "quiet"})]
        return r, out

    r, o = situation(0, 1, 0)
    assert not o
    s.step("You sit down in a parked car. The engine is off, so nobody needs a warning. The chime stays quiet.", *r, *say("note", "engine 0, person 1, belt 0: quiet"))
    r, o = situation(1, 1, 0)
    assert o
    s.step("You start the engine without the belt. The small circle turns “belt 0” into 1, so all three wires are 1: it rings.", *r, *say("note", "engine 1, person 1, belt 0: ring", "danger"))
    r, o = situation(1, 1, 1)
    assert not o
    s.step("You fasten the belt. Its wire turns to 1, the circle makes that 0, and one 0 is enough to stop the chime.", *r, *say("note", "engine 1, person 1, belt 1: quiet", "muted"))
    r, o = situation(1, 0, 0)
    assert not o
    s.step("The seat beside you is empty. Its belt is open too, but there is no person to warn. Quiet again.", *r, *say("note", "engine 1, person 0, belt 0: quiet"))
    rings = sum(e & p & (1 - b) for e in (0, 1) for p in (0, 1) for b in (0, 1))
    assert rings == 1
    s.step("Three facts give 2 × 2 × 2 = 8 situations, and the chime rings in exactly one. A list of all 8 is a truth table.", *situation(1, 1, 0)[0], *say("note", "8 situations, 1 of them rings", "ink"))
    return s.done("The seat belt chime", (W, 300), (NW, 296), "A car must decide when to ring its seat belt chime. Three sensors each report one fact: yes is 1, no is 0.")


@scene
def two_delivery_rules(s):
    W, NW = 640, 360
    s.head("Free delivery: members, or non-members who spend over ₹500", "Who gets free delivery?", W, NW)
    cust = [(0, 0), (0, 1), (1, 0), (1, 1)]
    cw, ch = s.v(96, 82), 30
    x, y = s.v(28, 16), s.v(54, 44)
    hdr = ["member", "over 500", "long rule", "short rule"]
    for c, h in enumerate(hdr):
        s.text(f"h{c}", x + c * cw + cw / 2, y + 10, h, s.v(14, 13), anchor="middle", tone="muted")
    for r, (m, b) in enumerate(cust):
        for c, v in enumerate((m, b, "", "")):
            s.box(f"c{r}{c}", x + c * cw + 3, y + 26 + r * (ch + 6), cw - 6, ch, "yes" if v == 1 else "no" if v == 0 else "", 14)
    gx, gy = s.v(470, 30), s.v(76, 232)
    for k, (kind, lab) in enumerate((("not", "NOT"), ("and", "AND"), ("or", "OR"))):
        dx, dy = s.v((k % 2) * 80, k * 108), s.v((k // 2) * 70, 0)
        s.gate(f"g{k}", gx + dx, gy + dy, 50, 36, kind)
        s.text(f"gt{k}", gx + dx + 25, gy + dy + 50, lab, 13, anchor="middle", tone="muted")
    s.text("note", s.v(320, 180), s.v(250, 312), "The shop's rule needs three gates", s.v(15, 13), anchor="middle", tone="muted")
    word = lambda v: "yes" if v else "no"
    long = [int(m or ((not m) and b)) for m, b in cust]
    short = [int(m or b) for m, b in cust]
    assert long == short
    s.step("The rule as written needs a NOT for “non-member”, an AND for “who spend over ₹500”, and an OR to join the two.", *paint("warning", "g0", "g1", "g2", fill=False))
    s.step("Only four kinds of customer exist. Work out the rule for each: three get free delivery, one does not.", *[p for r in range(4) for p in put(f"c{r}2", word(long[r]), "success" if long[r] else "danger")], *say("note", "Four customers cover every case"))
    s.step("Now drop the words “for non-members”. The rule becomes: members, or anyone who spends over ₹500.", *[p for r in range(4) for p in put(f"c{r}3", word(short[r]), "success" if short[r] else "danger")], *say("note", "member OR over 500"))
    s.step("Every row agrees. The dropped words said nothing new: a person who fails the first part is a non-member already.", *[p for r in range(4) for p in paint("accent", f"c{r}2", f"c{r}3")], *say("note", "Same answers for all four: the same rule", "success"))
    s.step("So two of the three gates can go. This lesson finds such savings by rules, with no table to fill.", *hide("g0", "g1", "gt0", "gt1"), *paint("success", "g2", fill=False), *say("note", "x + x′y = x + y: one gate instead of three", "success"))
    return s.done("One rule, said long and said short", (W, 270), (NW, 330), "An online shop has a delivery rule. The table lists the four kinds of customer it can meet.")


@scene
def lost_disk(s):
    A, B = "1011", "0110"
    P = "".join(str(int(a) ^ int(b)) for a, b in zip(A, B))
    back = "".join(str(int(a) ^ int(p)) for a, p in zip(A, P))
    assert back == B and P == "1101"
    W, NW = 640, 360
    s.head("Three disks. One will fail. Nothing may be lost.", "One disk will fail", W, NW)
    c = s.v(44, 40)
    x0 = s.v(200, 116)
    ys = [s.v(74, 70), s.v(148, 142), s.v(222, 214)]
    for d, (lab, bits) in enumerate((("disk 1", A), ("disk 2", B), ("spare disk", ""))):
        s.icon(f"d{d}", s.v(100, 56), ys[d] - 6, s.v(22, 20), "disk", lab, tone="muted")
        for k in range(4):
            s.box(f"b{d}{k}", x0 + k * c, ys[d] - 22, c - 5, 38, bits[k] if bits else "", 18, mono=True)
    s.text("r0", s.v(400, 180), s.v(72, 262), "photos", s.v(15, 13), anchor=s.v("start", "middle"), tone="muted", hidden=not s.wd)
    s.text("r1", s.v(400, 180), s.v(146, 262), "messages", s.v(15, 13), anchor=s.v("start", "middle"), tone="muted", hidden=not s.wd)
    s.text("r2", s.v(400, 180), s.v(220, 262), "", s.v(15, 13), anchor=s.v("start", "middle"), tone="muted", hidden=not s.wd)
    s.text("note", s.v(320, 180), s.v(284, 276), "Two disks of data, one spare", s.v(15, 13), anchor="middle", tone="muted")
    s.step("A full copy of both disks would need two spare disks. We have only one, so we cannot copy everything.", *paint("warning", *[f"b2{k}" for k in range(4)]), *say("note", "One spare disk for two disks of data"))
    s.step("Compare the disks column by column. Write 1 on the spare where they differ, and 0 where they agree.", *[p for k in range(4) for p in put(f"b2{k}", P[k], "accent" if P[k] == "1" else "info")], *say("note", f"differ? {A} and {B} give {P}"))
    s.step("Disk 2 fails, and its four bits are gone.", *[p for k in range(4) for p in put(f"b1{k}", "?", "danger")], *[("d1", {"tone": "danger"})], *say("note", "Disk 2 cannot be read", "danger"))
    s.step("Do the same comparison again, now between disk 1 and the spare. Where they differ write 1, else 0.", *[p for k in range(4) for p in put(f"b1{k}", back[k], "warning")], *say("note", f"differ? {A} and {P} give {back}", "ink"))
    s.step(f"{back} is exactly what disk 2 held. “Do they differ?”, asked twice, gives the lost bits back.", *paint("success", *[f"b1{k}" for k in range(4)]), *[("d1", {"tone": "success"})], *say("note", "x ⊕ y ⊕ x = y: the x cancels", "success"))
    return s.done("A lost disk comes back", (W, 306), (NW, 296), "Two disks hold four bits each. A third disk is empty. It must be enough to survive the loss of any one disk.")


@scene
def vault_with_three_keys(s):
    W, NW = 640, 360
    s.head("The vault opens when two of the three officers turn their keys", "The vault: two of three keys", W, NW)
    ones = [i for i in range(8) if bin(i).count("1") >= 2]
    assert ones == [3, 5, 6, 7]
    bw = s.v(66, 78)
    for i in range(8):
        x = s.v(28 + i * 74, 14 + (i % 4) * 84)
        y = s.v(72, 60 + (i // 4) * 44)
        s.box(f"r{i}", x, y, bw, 34, f"{i:03b}", 17, mono=True)
    s.text("cap", s.v(320, 180), s.v(56, 46), "officers A, B, C: 1 means the key is turned", s.v(14, 13), anchor="middle", tone="muted")
    det = {3: "A′BC", 5: "AB′C", 6: "ABC′", 7: "ABC"}
    dx = {}
    for k, i in enumerate(ones):
        x = s.v(100 + k * 116, 14 + k * 84)
        dx[i] = x
        s.box(f"d{k}", x, s.v(144, 172), s.v(96, 78), 36, det[i], 16, mono=True, hidden=True)
    gx, gy = s.v(292, 152), s.v(212, 240)
    s.box("or", gx, gy, 56, 34, "OR", 15, hidden=True)
    s.icon("door", s.v(440, 290), gy + 15, s.v(24, 22), "lock", tone="muted")
    s.text("st", s.v(474, 320), gy + 15, "shut", s.v(15, 13), tone="muted")
    s.text("note", s.v(320, 180), s.v(284, 304), "Eight situations, and a rule in words", s.v(15, 13), anchor="middle", tone="muted")
    s.step("There are only 8 situations. Mark the ones where the vault must open: two or three keys are turned.", *paint("success", *[f"r{i}" for i in ones]), *say("note", "Open on rows 011, 101, 110 and 111"))
    s.step("Build a detector for row 011 alone: “A is not turned, B is turned, C is turned”. It is silent on the other 7 rows.", *show("d0"), *paint("accent", "d0", "r3"), *say("note", "A′BC is 1 on row 011 and nowhere else"))
    s.step("Build one such detector for each marked row. That is four small AND gates, copied from the list.", *paint("success", "r3"), *show("d1", "d2", "d3"), *paint("accent", "d1", "d2", "d3"), *say("note", "One detector for each marked row"))
    s.step("Join them with an OR. If any detector fires, the door opens; if none does, it stays shut.", *show("or"), *paint("success", "or"), *say("note", "f = A′BC + AB′C + ABC′ + ABC"))
    s.step("Officers A and C turn their keys: row 101. One detector fires, and the vault opens.", *paint("muted", "d0", "d2", "d3"), *paint("ink", "r3", "r6", "r7", fill=False), *paint("accent", "r5"), *paint("accent", "d1"), *[("door", {"icon": "unlock", "tone": "success"})], *say("st", "open", "success"), *say("note", "Any list of rows becomes a circuit this way"))
    return s.done("A list of rows becomes a circuit", (W, 306), (NW, 326), "A bank gives you a rule in words and no formula. The boxes are the eight ways three keys can stand.")


@scene
def one_chip_in_the_drawer(s):
    W, NW = 640, 360
    s.head("The repair needs an OR gate. The drawer has only NAND gates.", "Needed: OR. In the drawer: NANDs", W, NW)
    x0 = s.v(56, 32)
    ya, yb = s.v(104, 96), s.v(204, 196)
    s.icon("ia", x0, ya, s.v(24, 20), "door", "front", tone="muted")
    s.icon("ib", x0, yb, s.v(24, 20), "door", "back", tone="muted")
    gx = s.v(170, 96)
    w, h = s.v(64, 54), s.v(46, 42)
    p1, o1 = s.gate("n1", gx, ya - h / 2, w, h, "nand")
    p2, o2 = s.gate("n2", gx, yb - h / 2, w, h, "nand")
    p3, o3 = s.gate("n3", s.v(340, 208), (ya + yb) / 2 - h / 2, w, h, "nand")
    ic = s.v(84, 56)
    for k, (src, p) in enumerate(((ya, p1), (yb, p2))):
        s.line(f"s{k}", [(ic, src), (gx - 18, src)], hidden=True)
        s.line(f"t{k}", [(gx - 18, src), (gx - 18, p[0][1]), p[0]], hidden=True)
        s.line(f"u{k}", [(gx - 18, src), (gx - 18, p[1][1]), p[1]], hidden=True)
    s.wire("m1", o1, p3[0], hidden=True)
    s.wire("m2", o2, p3[1], hidden=True)
    ye = (ya + yb) / 2
    s.icon("bell", s.v(540, 324), ye, s.v(28, 22), "bell", "quiet", tone="muted")
    s.line("o", [o3, (s.v(506, 298), ye)], hidden=True)
    s.text("va", s.v(110, 66), ya - 16, "", 15, anchor="middle", mono=True, weight="bold")
    s.text("vb", s.v(110, 66), yb - 16, "", 15, anchor="middle", mono=True, weight="bold")
    s.text("ma", s.v(286, 178), ya - 14, "", 15, anchor="middle", mono=True, weight="bold")
    s.text("mb", s.v(286, 178), yb + 16, "", 15, anchor="middle", mono=True, weight="bold")
    s.text("note", s.v(320, 180), s.v(268, 262), "A NAND gives 0 only when both inputs are 1", s.v(15, 13), anchor="middle", tone="muted")
    nand = lambda a, b: 1 - (a & b)
    s.step("The alarm must ring if the front door or the back door is open. That is an OR, and the drawer has none.", *paint("muted", "n1", "n2", "n3", fill=False))
    s.step("Feed one wire to both inputs of a NAND. Now it only sees 0,0 or 1,1, so it turns 0 into 1 and 1 into 0: a NOT.", *show("s0", "t0", "u0", "s1", "t1", "u1"), *paint("accent", "n1", "n2", fill=False), *say("note", "Two NANDs work as two NOT gates"))
    s.step("Join the two results with a third NAND. Its output is 0 only when both sides say “closed”.", *show("m1", "m2", "o"), *paint("accent", "n3", fill=False), *paint("ink", "n1", "n2", fill=False), *say("note", "Three NANDs, no other part"))
    for (a, b, cap) in ((0, 0, "Test it. Both doors closed, 0 and 0: the last gate sees 1 and 1, and gives 0. Quiet."),
                        (1, 0, "Open the front door. Its NAND gives 0, and a 0 at the last gate forces 1. The alarm rings, as an OR would.")):
        na, nb = nand(a, a), nand(b, b)
        o = nand(na, nb)
        assert o == (a | b)
        t = lambda v: "success" if v else "muted"
        s.step(cap, *say("va", str(a)), *say("vb", str(b)), *say("ma", str(na)), *say("mb", str(nb)),
               *tint(t(a), "s0", "t0", "u0"), *tint(t(b), "s1", "t1", "u1"), *tint(t(na), "m1"), *tint(t(nb), "m2"), *tint(t(o), "o"),
               *[("bell", {"tone": "danger" if o else "muted", "label": "ringing" if o else "quiet"})], *paint("ink", "n3", fill=False),
               *say("note", f"{a} OR {b} = {o}"))
    s.step("One kind of gate did the work of another. This lesson shows that NAND alone can build every circuit there is.", *say("note", "x + y = (x′ · y′)′, all in NANDs", "success"))
    return s.done("An OR gate made of NANDs", (W, 288), (NW, 280), "A two-door alarm needs repair. The NAND gates below are the only parts left in the drawer.")


@scene
def pump_board_without_manual(s):
    W, NW = 640, 360
    s.head("A water pump's control board. The manual is lost.", "A pump board, manual lost", W, NW)
    x, ys = s.v(30, 14), s.v((90, 150, 230), (84, 140, 214))
    labs = ("tank is low", "well has water", "motor is hot")
    for k, (l, y) in enumerate(zip(labs, ys)):
        s.text(f"l{k}", x, y - 16, l, s.v(15, 13), tone="muted")
        s.box(f"i{k}", x, y - 4, 34, 28, "LWM"[k], 16, mono=True)
    g1x, g2x, g3x = s.v(200, 116), s.v(260, 128), s.v(400, 216)
    pa, oa = s.gate("g2", g2x, s.v(104, 98), s.v(62, 50), 46, "and")
    pn, on = s.gate("g1", g1x, ys[2] - 8, s.v(48, 40), 36, "not")
    pf, of = s.gate("g3", g3x, s.v(150, 146), s.v(62, 50), 46, "and")
    s.wire("w0", (x + 34, ys[0] + 10), pa[0], s.v(230, 121))
    s.wire("w1", (x + 34, ys[1] + 10), pa[1], s.v(230, 121))
    s.wire("w2", (x + 34, ys[2] + 10), pn[0])
    s.wire("wa", oa, pf[0], s.v(366, 198))
    s.wire("wn", on, pf[1], s.v(366, 198))
    s.icon("pump", s.v(556, 324), of[1], s.v(28, 22), "fan", "pump", tone="muted")
    s.wire("wo", of, (s.v(520, 298), of[1]))
    s.text("n2", s.v(300, 172), s.v(88, 82), "", s.v(15, 13), anchor="middle", tone="accent", weight="bold")
    s.text("n1", s.v(290, 170), s.v(270, 254), "", s.v(15, 13), anchor="middle", tone="accent", weight="bold")
    s.text("n3", s.v(470, 262), s.v(218, 212), "", s.v(15, 13), anchor="middle", tone="accent", weight="bold")
    s.text("note", s.v(320, 180), s.v(306, 284), "When does this pump run?", s.v(15, 13), anchor="middle", tone="muted")
    s.step("Start at the left, with a gate whose inputs you know. This one is an AND of L and W. Write its name on its output.", *paint("accent", "g2", fill=False), *say("n2", "LW"), *say("note", "LW: tank is low and the well has water"))
    s.step("The next gate has a small circle: it is a NOT. Its output is M′, “the motor is not hot”.", *paint("ink", "g2", fill=False), *paint("accent", "g1", fill=False), *say("n1", "M′"), *say("note", "M′: the motor is not hot"))
    s.step("Now both inputs of the last gate have names. It is an AND, so the output is LWM′.", *paint("ink", "g1", fill=False), *paint("accent", "g3", fill=False), *say("n3", "LWM′"), *say("note", "LWM′: all three together"))
    s.step("Read it aloud: the pump runs when the tank is low, the well has water, and the motor is not hot.", *paint("ink", "g3", fill=False), *[("pump", {"tone": "success"})], *say("note", "The manual, recovered from the drawing", "success"))
    d = 10
    s.step(f"One question is left: how fast? If each gate needs {d} ns, news passes two gates and reaches the pump after {2 * d} ns.", *paint("warning", "g2", "g3", fill=False), *tint("warning", "w0", "wa", "wo"), *say("note", f"2 gates × {d} ns = {2 * d} ns", "ink"))
    return s.done("Reading a board without its manual", (W, 326), (NW, 304), "A farm's pump board has three inputs, three gates and no manual. You have only the drawing.")
