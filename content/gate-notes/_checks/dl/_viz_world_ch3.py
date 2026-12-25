"""Opening scenes of Chapter 3 (minimisation)."""
from _viz_world import hide, paint, put, say, scene, show, tint


@scene
def stair_lamp_table_folded(s):
    """f(D, M, S) = S + DM: the 1-rows are scattered in the list and touch in the folded table."""
    W, NW = 640, 360
    s.head("Dark? Movement? Switch? When is the stair lamp on?", "When is the stair lamp on?", W, NW)
    f = lambda i: (i & 1) or (i >> 2 & 1 and i >> 1 & 1)
    ones = [i for i in range(8) if f(i)]
    assert ones == [1, 3, 5, 6, 7]
    lx, ly = s.v(260, 126), 74
    s.text("lh", lx + s.v(60, 54), s.v(56, 56), "D M S", s.v(15, 13), anchor="middle", tone="muted", mono=True)
    bw, bh = s.v(120, 108), 26
    for i in range(8):
        s.box(f"r{i}", lx, ly + i * 30, bw, bh, f"{i:03b}", 16, mono=True)
    gx, gy = s.v(194, 96), s.v(112, 124)
    cw, ch = s.v(66, 45), s.v(60, 52)
    col = {0: 0, 1: 1, 3: 2, 2: 3}
    for c, t in enumerate(("00", "01", "11", "10")):
        s.text(f"ch{c}", gx + c * cw + cw / 2, gy - 12, t, s.v(15, 13), anchor="middle", tone="muted", mono=True, hidden=True)
    s.text("cm", gx + 2 * cw, gy - 34, "M S", s.v(15, 13), anchor="middle", tone="muted", mono=True, hidden=True)
    for r in range(2):
        s.text(f"rh{r}", gx - s.v(14, 12), gy + r * ch + ch / 2, s.v(f"D={r}", str(r)), s.v(15, 13), anchor=s.v("end", "middle"), tone="muted", mono=True, hidden=True)
    s.text("note", s.v(320, 180), s.v(338, 338), "Eight situations, in counting order", s.v(15, 13), anchor="middle", tone="muted")
    s.text("t1", s.v(326, 186), s.v(262, 256), "", s.v(16, 14), anchor="middle", weight="bold", tone="success")
    s.text("t2", s.v(326, 186), s.v(292, 282), "", s.v(16, 14), anchor="middle", weight="bold", tone="success")
    s.step("The lamp must be on in five of the eight situations. One detector for each would cost five gates.", *paint("success", *[f"r{i}" for i in ones]), *say("note", "On in rows 001, 011, 101, 110, 111"))
    s.step("Four of them agree on one thing: the switch S is 1. But in the list they lie apart, so the eye misses it.", *paint("accent", "r1", "r3", "r5", "r7"), *say("note", "Rows 1, 3, 5, 7 belong together"))

    def cell(i):
        r, c = i >> 2, col[i & 3]
        return {"x": round(gx + c * cw + 2, 2), "y": gy + r * ch + 2, "w": cw - 4, "h": ch - 4}

    s.step("Fold the list into a grid. Order the columns 00, 01, 11, 10, so that each step changes only one fact.",
           *[(f"r{i}", cell(i)) for i in range(8)], *paint("success", *[f"r{i}" for i in ones]), *hide("lh"), *show("cm", "rh0", "rh1", *[f"ch{c}" for c in range(4)]), *say("note", "Same eight rows, new places"))
    s.step("Now the four rows with S = 1 form one block. The block says “the switch is on”, and D and M drop out.", *paint("accent", "r1", "r3", "r5", "r7"), *say("t1", "4 cells: S"), *say("note", "One block, one short term"))
    s.step("Row 110 is left. Join it with its neighbour 111: “dark and movement”, and S drops out.", *paint("success", "r1", "r3", "r5"), *paint("accent", "r6", "r7"), *say("t2", "2 cells: D M"), *say("note", "A cell may be used twice"))
    s.step("Five detectors became two short terms: the switch is on, or it is dark and someone moves.", *paint("success", *[f"r{i}" for i in ones]), *say("note", "lamp = S + D M", "success"))
    return s.done("The folded truth table", (W, 354), (NW, 354), "A stair lamp knows three facts: D, it is dark. M, something moves. S, the switch is on. This is its truth table.")


@scene
def cameras_over_counters(s):
    W, NW = 640, 360
    s.head("Which cameras must the shop buy?", "Which cameras to buy?", W, NW)
    c = s.v(78, 47)
    x0 = s.v(48, 16)
    y = 66
    for k in range(7):
        s.box(f"c{k + 1}", x0 + k * c, y, c - 6, 38, str(k + 1), 17)
    cams = {"A": (1, 2), "B": (2, 3), "C": (3, 4), "D": (4, 5), "E": (5, 7)}
    lane = {"A": 0, "B": 1, "C": 0, "D": 1, "E": 0}
    for n, (a, b) in cams.items():
        s.box(f"k{n}", x0 + (a - 1) * c + 2, 130 + lane[n] * 50, (b - a + 1) * c - 10, 36, s.v(f"camera {n}", f"cam {n}"), s.v(15, 13))
    s.text("note", s.v(320, 180), 254, "Each bar shows what one camera can see", s.v(15, 13), anchor="middle", tone="muted")
    over = lambda k: [n for n, (a, b) in cams.items() if a <= k <= b]
    assert over(1) == ["A"] and over(6) == ["E"] and over(3) == ["B", "C"] and over(4) == ["C", "D"]
    s.step("Counters 1 to 6 are open and must be watched. Counter 7 is closed: a camera may see it, but none has to.", *paint("muted", "c7", fill=False), *say("note", "Counter 7: we don't care"))
    s.step("Look at counter 1. Only camera A sees it, so A must be bought, whatever else you choose.", *paint("accent", "c1", "kA"), *say("note", "Counter 1 has one choice: A is essential"))
    s.step("Counter 6 is seen only by camera E. So E is forced too. Together they already watch 1, 2, 5 and 6.", *paint("success", "c1", "c2", "kA"), *paint("accent", "c6", "kE"), *paint("success", "c5"), *say("note", "Counter 6 has one choice: E is essential"))
    s.step("Counters 3 and 4 are left. B and D would do it, but that is two more cameras.", *paint("success", "c6", "kE"), *paint("warning", "c3", "c4", "kB", "kD"), *say("note", "B and D: 4 cameras in all"))
    s.step("Camera C sees both at once. Three cameras watch everything: the two forced ones, and one good choice.", *paint("success", "c3", "c4", "kC"), *paint("muted", "kB", "kD"), *say("note", "A, C and E: 3 cameras", "success"))
    return s.done("The fewest cameras", (W, 274), (NW, 274), "A shop has seven counters in a row, and five places where a camera could hang. Every open counter must be watched.")


@scene
def door_codes_with_dashes(s):
    codes = ["0100", "0101", "0110", "0111", "1101", "1111"]
    fits = lambda p, w: all(a in ("-", b) for a, b in zip(p, w))
    pats = ["01--", "-1-1"]
    assert sorted(w for w in (f"{i:04b}" for i in range(16)) if any(fits(p, w) for p in pats)) == codes
    W, NW = 640, 360
    s.head("Six door codes are allowed. Can the list be shorter?", "Six door codes: a shorter list?", W, NW)
    bw = s.v(110, 88)
    xs = s.v((70, 265, 460), (16, 136, 256))
    for c, t in enumerate(("the list", "pairs", "fours")):
        s.text(f"h{c}", xs[c] + bw / 2, 56, t, s.v(15, 13), anchor="middle", tone="muted")
    for k, w in enumerate(codes):
        s.box(f"a{k}", xs[0], 72 + k * 36, bw, 30, w, 17, mono=True)
    pairs = [("010-", 0, 1), ("011-", 2, 3), ("01-1", 1, 3), ("11-1", 4, 5)]
    for k, (p, a, b) in enumerate(pairs):
        assert fits(p, codes[a]) and fits(p, codes[b])
        s.box(f"b{k}", xs[1], 84 + k * 50, bw, 32, p, 17, mono=True, hidden=True)
    for k, p in enumerate(pats):
        s.box(f"c{k}", xs[2], 109 + k * 100, bw, 34, p, 18, mono=True, hidden=True)
    s.text("note", s.v(320, 180), 312, "The lock compares each code, one by one", s.v(15, 13), anchor="middle", tone="muted")
    s.step("0100 and 0101 differ only in the last bit. So the last bit does not matter here. Write a dash: 010-.", *paint("accent", "a0", "a1"), *show("b0"), *paint("accent", "b0"), *say("note", "One dash: this bit may be 0 or 1"))
    s.step("0110 and 0111 also differ in the last bit only. They become 011-.", *paint("ink", "a0", "a1", "b0", fill=False), *paint("accent", "a2", "a3"), *show("b1"), *paint("accent", "b1"), *say("note", "A second pair"))
    s.step("The same trick works on pairs. 010- and 011- differ in one bit, so they join as 01--: four codes in one.", *paint("ink", "a2", "a3", fill=False), *paint("accent", "b0", "b1"), *show("c0"), *paint("success", "c0"), *say("note", "01-- stands for the first four codes"))
    s.step("0101 with 0111 gives 01-1, and 1101 with 1111 gives 11-1. A code may be used in more than one pair.", *paint("ink", "b0", "b1", fill=False), *paint("accent", "a1", "a3", "a4", "a5"), *show("b2", "b3"), *paint("accent", "b2", "b3"), *say("note", "Two more pairs"))
    s.step("These two differ in the first bit only, so they join as -1-1. Nothing else can be joined.", *paint("ink", "a1", "a3", "a4", "a5", fill=False), *show("c1"), *paint("success", "c1"), *say("note", "-1-1 stands for 0101, 0111, 1101, 1111"))
    s.step("Six codes became two patterns. No picture was needed, only comparing rows, so a program can do it.", *paint("muted", *[f"b{k}" for k in range(4)], fill=False), *paint("success", *[f"a{k}" for k in range(6)]), *say("note", "6 comparisons became 2", "success"))
    return s.done("Six codes, two patterns", (W, 332), (NW, 332), "An office door accepts six 4-bit codes. Its lock checks them one after another, so a long list is slow.")


@scene
def guards_at_shift_change(s):
    W, NW = 640, 360
    s.head("One gate, and never a minute without a guard", "Never a minute without a guard", W, NW)
    x0, x1 = s.v(150, 20), s.v(600, 340)
    # minutes 7:50 … 8:10 on the axis
    px = lambda m: round(x0 + (m + 10) * (x1 - x0) / 20, 2)
    for m, t in ((-10, "7:50"), (0, "8:00"), (10, "8:10")):
        s.text(f"t{m + 10}", px(m), 58, t, s.v(14, 13), anchor={-10: "start", 0: "middle", 10: "end"}[m], tone="muted")
    rows = s.v((78, 128, 178, 232), (96, 158, 220, 282))
    names = ("night guard", "day guard", "third guard", "the gate")
    for k, (n, y) in enumerate(zip(names, rows)):
        s.text(f"n{k}", s.v(20, 20), s.v(y + 17, y - 12), n, s.v(15, 13), tone="muted", hidden=k == 2)
    h = 34

    def bar(i, k, a, b, lab, **kw):
        s.box(i, px(a), rows[k], round(px(b) - px(a), 2), h, lab, s.v(14, 13), **kw)

    bar("ng", 0, -10, 0, "on duty")
    bar("dg", 1, 0, 10, "on duty")
    bar("dl", 1, 1, 10, "on duty", hidden=True)
    bar("tg", 2, -5, 5, "7:55 to 8:05", hidden=True)
    bar("g1", 3, -10, 0, "guarded")
    bar("gap", 3, 0, 1, "", hidden=True)
    bar("g2", 3, 0, 10, "guarded")
    bar("g3", 3, 1, 10, "guarded", hidden=True)
    s.text("note", s.v(320, 180), s.v(292, 340), "Two guards cover the whole day", s.v(15, 13), anchor="middle", tone="muted")
    s.step("Two guards are the cheapest plan: one until 8:00, the other from 8:00. On paper the gate is never empty.", *paint("success", "g1", "g2"), *say("note", "Two guards, no gap on paper"))
    s.step("Really, the day guard needs one minute to walk from the office to the gate.", *hide("dg"), *show("dl"), *paint("warning", "dl"), *say("note", "Nobody can take over in zero time"))
    s.step("So from 8:00 to 8:01 the gate is empty. The plan was correct, and the gap is there all the same.", *hide("g2"), *show("gap", "g3"), *paint("success", "g3"), *paint("danger", "gap"), *say("note", "One minute without a guard", "danger"))
    s.step("Hire a third guard for 7:55 to 8:05 only. This guard adds no new hours, but holds the gate during the change.", *show("tg", "n2"), *paint("accent", "tg"), *hide("gap", "g3"), *show("g2"), *paint("success", "g2"), *say("note", "One more guard, and the gap is gone", "success"))
    s.step("Gates do the same. When one term hands over to another, the output can dip. One extra term holds it up.", *paint("ink", "tg", "dl", fill=False), *say("note", "Cheapest is not always safest", "ink"))
    return s.done("The gap at the shift change", (W, 312), (NW, 360), "A gate must be guarded day and night. The picture shows the twenty minutes around the change of shift at 8:00.")
