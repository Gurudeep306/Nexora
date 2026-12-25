"""Opening scenes of Chapter 4 (arithmetic circuits)."""
from _viz_world import hide, paint, put, say, scene, show, tint


def _columns(s, a, b, top, cw, x0):
    """Four desks, highest column on the left: the two bits, an empty answer box. Ids carry the weight (0 = right)."""
    for i in range(4):
        x = x0 + (3 - i) * cw
        s.box(f"a{i}", x, top, cw - s.v(34, 22), 32, a[3 - i], 17, mono=True)
        s.box(f"b{i}", x, top + 36, cw - s.v(34, 22), 32, b[3 - i], 17, mono=True)
        s.box(f"s{i}", x, top + 104, cw - s.v(34, 22), 34, "", 18, mono=True)


@scene
def clerks_and_a_chit(s):
    A, B = 7, 1
    a, b, tot = f"{A:04b}", f"{B:04b}", f"{A + B:04b}"
    W, NW = 640, 360
    s.head("Four clerks add 7 + 1, one column each", "Four clerks add 7 + 1", W, NW)
    cw, x0 = s.v(128, 76), s.v(82, 38)
    top = 72
    _columns(s, a, b, top, cw, x0)
    for i in range(4):
        s.text(f"w{i}", x0 + (3 - i) * cw + (cw - s.v(34, 22)) / 2, 54, ("ones", "twos", "fours", "eights")[i], s.v(14, 13), anchor="middle", tone="muted")
    for i in range(1, 4):
        s.box(f"c{i}", x0 + (3 - i) * cw + (cw - s.v(34, 22)) / 2 - 15, top + 72, 30, 28, "", 14, mono=True, hidden=True)
    s.text("clock", s.v(320, 180), 236, "turn 0", s.v(17, 15), anchor="middle", weight="bold")
    s.text("note", s.v(320, 180), 266, "Each clerk may write one digit and pass one chit", s.v(15, 13), anchor="middle", tone="muted")
    c, caps = 0, []
    caps = ["The ones clerk has 1 + 1 = 10. The clerk writes 0 and passes a chit “carry 1” to the left.",
            "Only now can the twos clerk start: 1 + 0, and the chit, is 10 again. Write 0, pass a chit.",
            "The fours clerk was ready from the start, but had to wait for the chit. 1 + 0 + 1 is 10 once more.",
            "The eights clerk gets the chit last: 0 + 0 + 1 = 1. The answer is 1000, which is 8."]
    for i in range(4):
        x, y = int(a[3 - i]), int(b[3 - i])
        t = x + y + c
        n = [*say("clock", f"turn {i + 1}"), *put(f"s{i}", str(t & 1), "success"), *paint("accent", f"a{i}", f"b{i}")]
        assert str(t & 1) == tot[3 - i]
        if i:
            n += paint("ink", f"a{i - 1}", f"b{i - 1}", fill=False) + paint("ink", f"c{i}", fill=False)
        c = t >> 1
        if i < 3:
            n += show(f"c{i + 1}") + put(f"c{i + 1}", str(c), "warning")
        s.step(caps[i], *n, *say("note", f"{x} + {y}" + (" + the chit" if i else "") + f" = {t:02b}: write {t & 1}, carry {c}"))
    s.step("Every clerk does the same small job, so one circuit copied four times will do. The price is the waiting line.", *paint("ink", "a3", "b3", fill=False), *say("clock", "4 columns, 4 turns"), *say("note", "64 columns would need 64 turns", "ink"))
    return s.done("One clerk for each column", (W, 284), (NW, 284), "Four clerks sit in a row to add 0111 and 0001. Each looks after one column, and works only on that column.")


@scene
def everyone_announces_first(s):
    A, B = 11, 6
    a, b = f"{A:04b}", f"{B:04b}"
    W, NW = 640, 360
    s.head("The same clerks, but nobody waits for a chit: 11 + 6", "Nobody waits: 11 + 6", W, NW)
    cw, x0 = s.v(128, 76), s.v(82, 38)
    top = 60
    _columns(s, a, b, top, cw, x0)
    mid = lambda i: x0 + (3 - i) * cw + (cw - s.v(34, 22)) / 2
    word = []
    for i in range(4):
        x, y = int(a[3 - i]), int(b[3 - i])
        word.append("make" if x & y else "pass" if x ^ y else "stop")
        s.text(f"p{i}", mid(i), top + 86, "", s.v(15, 13), anchor="middle", weight="bold")
    assert word == ["pass", "make", "pass", "pass"]
    c = [0]
    for i in range(4):
        c.append(1 if word[i] == "make" else c[i] if word[i] == "pass" else 0)
        s.text(f"c{i}", mid(i), top + 158, "", s.v(14, 13), anchor="middle", tone="muted")
    s.text("clock", s.v(320, 180), 248, "turn 0", s.v(17, 15), anchor="middle", weight="bold")
    s.text("note", s.v(320, 180), 278, "Who will send a carry to the left?", s.v(15, 13), anchor="middle", tone="muted")
    s.step("Every clerk looks at the own two bits and calls out at once: 1 and 1 “make” a carry, 1 and 0 “pass” one on.", *[p for i in range(4) for p in say(f"p{i}", word[i], "accent" if word[i] == "make" else "ink")], *say("clock", "turn 1"), *say("note", "Two 0s would call “stop”"))
    s.step("The eights clerk hears it all: the twos make a carry, and the fours pass it. So a carry is coming, no chit needed.", *paint("accent", "a1", "b1", "a2", "b2"), *say("c3", "carry 1", "warning"), *say("clock", "turn 2"), *say("note", "make, then pass: it reaches the eights"))
    s.step("In the same turn every other clerk works out the own carry too, from the same calls.", *paint("ink", "a1", "b1", "a2", "b2", fill=False), *[p for i in range(4) for p in say(f"c{i}", f"carry {c[i]}", "warning" if c[i] else "muted")], *say("note", "All four carries, at the same time"))
    tot = A + B
    s.step("Everyone adds and writes, together. The last carry leaves on the left, so the answer is 1 0001, which is 17.", *[p for i in range(4) for p in put(f"s{i}", str((int(a[3 - i]) + int(b[3 - i]) + c[i]) & 1), "success")], *say("clock", "turn 3"), *say("note", f"{A} + {B} = {tot}", "success"))
    assert "".join(str((int(a[3 - i]) + int(b[3 - i]) + c[i]) & 1) for i in (3, 2, 1, 0)) == f"{tot & 15:04b}" and c[4] == 1
    s.step("Three turns, and it stays three as long as everyone can hear everyone. In a big hall that gets hard.", *say("clock", "3 turns, not one per column"), *say("note", "The limit is how many can be heard at once", "ink"))
    return s.done("Announce first, then add together", (W, 296), (NW, 296), "The four clerks add 1011 and 0110. This time each one first calls out what the own column will do with a carry.")


@scene
def one_machine_two_jobs(s):
    W, NW = 640, 360
    s.head("One adding machine, and a switch that makes it subtract", "An adder with a subtract switch", W, NW)
    c = s.v(42, 38)
    x0 = s.v(190, 118)
    for r, (n, y) in enumerate((("A", 60), ("B", 112), ("B, after the switch", 164), ("answer", 224))):
        s.text(f"n{r}", s.v(24, 10), y + 18, n if s.wd else ("A", "B", "B switched", "answer")[r], s.v(15, 13), tone="muted")
        for k in range(4):
            s.box(f"r{r}{k}", x0 + k * c, y, c - 5, 36, "", 18, mono=True)
        s.text(f"v{r}", x0 + 4 * c + 12, y + 18, "", s.v(16, 14), weight="bold")
    s.box("sw", s.v(490, 300), s.v(112, 112), s.v(110, 50), 36, "+", 18, tone="muted")
    s.icon("lamp", s.v(545, 325), s.v(238, 238), s.v(22, 18), "bulb", tone="muted")
    s.text("note", s.v(320, 180), 288, "Four bits, with a minus sign: −8 to 7", s.v(15, 13), anchor="middle", tone="muted")
    val = lambda w: int(w, 2) - 16 if w[0] == "1" else int(w, 2)
    sg = lambda v: f"−{-v}" if v < 0 else str(v)

    def run(A, B, k):
        a, b = f"{A:04b}", f"{B:04b}"
        t = b if not k else "".join("10"[int(x)] for x in b)
        r = f"{(int(a, 2) + int(t, 2) + k) & 15:04b}"
        true = A - B if k else A + B
        out = []
        for row, w in enumerate((a, b, t, r)):
            tone = "ink" if row < 2 else ("accent" if k else "ink") if row == 2 else "success" if val(r) == true else "danger"
            for q in range(4):
                out += put(f"r{row}{q}", w[q]) + paint(tone, f"r{row}{q}", fill=tone != "ink")
        out += say("v0", str(A)) + say("v1", str(B)) + say("v2", "" if not k else "+ 1") + say("v3", sg(val(r)), "success" if val(r) == true else "danger")
        out += put("sw", "−" if k else "+", "accent" if k else "muted")
        out += [("lamp", {"tone": "danger" if val(r) != true else "muted"})]
        return out, val(r), true

    o, got, true = run(5, 2, 0)
    assert got == true == 7
    s.step("The switch is at plus. B goes through unchanged, and the machine adds: 5 + 2 = 7.", *o, *say("note", "Switch at +: B passes through"))
    o, got, true = run(5, 2, 1)
    assert got == true == 3
    s.step("Turn the switch to minus. Now each bit of B is flipped, and one extra 1 goes in at the right: 5 − 2 = 3.", *o, *say("note", "Switch at −: flip B, and add 1"))
    s.step("It is still only adding: 0101 + 1101 + 1. No second machine was needed, only a flip on four wires.", *paint("ink", *[f"r0{q}" for q in range(4)], fill=False), *say("note", "One switch does both: the flip and the + 1"))
    o, got, true = run(6, 3, 0)
    assert (got, true) == (-7, 9)
    s.step("Back to plus: 6 + 3. The answer reads −7! Nine does not fit, because the largest number here is 7.", *o, *say("note", "The bits are 1001, and a leading 1 means minus", "danger"))
    s.step("So the machine has a warning lamp. It lights when the last two carries differ, and then the answer is not trusted.", *say("note", "This lamp is the overflow flag", "ink"))
    return s.done("One machine that adds and subtracts", (W, 306), (NW, 306), "A small machine adds two 4-bit numbers. It has one switch and one warning lamp.")


@scene
def brightness_times_weight(s):
    M, Q = 13, 11
    m, q = f"{M:04b}", f"{Q:04b}"
    W, NW = 640, 360
    s.head("A photo filter multiplies: brightness 13 × weight 11", "Photo filter: 13 × 11", W, NW)
    c = s.v(44, 38)
    x0, y0 = s.v(150, 80), s.v(64, 64)
    X = lambda w: x0 + (6 - w) * c
    for i in range(4):
        bit = q[3 - i]
        s.text(f"q{i}", s.v(40, 10), y0 + i * 42 + 17, s.v(f"bit {bit} of 11", f"bit {bit}"), s.v(15, 13), tone="muted")
        for j in range(4):
            s.box(f"p{i}{j}", X(i + j), y0 + i * 42, c - 5, 34, str(int(bit) & int(m[3 - j])), 17, mono=True, hidden=True)
    s.text("sum", s.v(320, 180), 252, "", s.v(17, 15), anchor="middle", weight="bold")
    s.text("note", s.v(320, 180), 284, "13 is 1101, and 11 is 1011", s.v(15, 13), anchor="middle", tone="muted")
    row = lambda i: [f"p{i}{j}" for j in range(4)]
    parts = [(M << i) * int(q[3 - i]) for i in range(4)]
    assert sum(parts) == M * Q == 143
    s.step("Take the last bit of 11. It is 1, so write a copy of 1101. No times table is needed.", *show(*row(0)), *paint("accent", *row(0)), *say("sum", "13"), *say("note", "1 × 1101 is a copy"))
    s.step("The next bit is 1 too: another copy, one place to the left. The total is 13 + 26 = 39.", *paint("ink", *row(0), fill=False), *show(*row(1)), *paint("accent", *row(1)), *say("sum", "13 + 26 = 39"), *say("note", "One place left means twice as much"))
    s.step("This bit is 0, so the row is all zeros and nothing is added.", *paint("ink", *row(1), fill=False), *show(*row(2)), *paint("muted", *row(2)), *say("note", "0 × 1101 is a row of zeros"))
    s.step("The last bit is 1: a copy three places to the left, worth 104. The total is 143.", *show(*row(3)), *paint("accent", *row(3)), *say("sum", "39 + 104 = 143", "success"), *say("note", "One adder did this in four turns"))
    s.step("Or put a small circuit on every square, and let all sixteen work at once. That is faster, and needs far more hardware.", *paint("success", *[p for i in range(4) for p in row(i)]), *say("note", "One adder, four turns; or a whole grid at once", "ink"))
    return s.done("Multiplying with copies and shifts", (W, 304), (NW, 304), "Making a photo sharper means many small multiplications like this one. The machine writes numbers in bits.")
