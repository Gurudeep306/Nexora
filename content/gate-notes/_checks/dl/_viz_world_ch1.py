"""Opening scenes of Chapter 1 (number systems)."""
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
        s.box(f"st{k}", x, y, w, h, tone="muted", fill="muted")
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
