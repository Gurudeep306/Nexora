"""Chapter 7, Lesson 3 scenes (logic families and switch-level circuits). Every value comes from
beyondlib: the switch-level simulation of the CMOS inverter and of the 1991 pass-transistor network,
the pass voltages, and the switching energy and power."""
import pathlib
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import beyondlib as bz  # noqa: E402
from _viz_ch7_base import S, scene  # noqa: E402


def tone_of(v):
    return "danger" if v in ("Z", "X") else "success" if v == 1 else "accent"


@scene
def cmos_inverter_switch(L):
    """A CMOS inverter as two switches with a 10 pF load: A = 0, the rising input, A = 1, the falling
    input, then the energy per cycle and the power at 10 MHz."""
    s = S(L)
    W, NW = 640, 360
    inv, pdn, pun = bz.cmos_gate("A")
    C, V, f = F(10, 10 ** 12), bz.VDD, 10 ** 7
    e_cycle = C * V ** 2
    p = bz.dyn_power(C, V, f)
    assert e_cycle == F(250, 10 ** 12) and p == F(25, 10 ** 4)
    res = {a: bz.evaluate(inv, {"A": a}, "Y") for a in (0, 1)}
    assert [(res[a]["value"], res[a]["level"], res[a]["fight"]) for a in (0, 1)] == [(1, "strong", False), (0, "strong", False)]
    on = {a: {"p": bz.net_conducts(pun, {"A": a}, "VDD", "Y"), "n": bz.net_conducts(pdn, {"A": a}, "Y", "GND")} for a in (0, 1)}
    assert on == {0: {"p": True, "n": False}, 1: {"p": False, "n": True}}
    pj = lambda x: bz.dec(x * 10 ** 12)  # noqa: E731

    s.head("A CMOS inverter: two switches and a load", "CMOS inverter: two switches", W, NW)
    cx = s.v(300, 150)
    bw, bh = s.v(80, 70), 44
    yp, yn = 80, 196
    ym = (yp + bh + yn) / 2
    s.text("vdd", cx, 48, "VDD = 5 V", s.v(14, 12), anchor="middle", weight="bold")
    s.line("rail", [[cx, 60], [cx, yp]])
    s.box("pm", cx - bw / 2, yp, bw, bh, label="pMOS", size=s.v(14, 12))
    s.line("midp", [[cx, yp + bh], [cx, ym]])
    s.line("midn", [[cx, ym], [cx, yn]])
    s.box("nm", cx - bw / 2, yn, bw, bh, label="nMOS", size=s.v(14, 12))
    xl = s.v(500, 280)
    lw = s.v(64, 60)
    s.line("out", [[cx, ym], [xl + lw / 2, ym], [xl + lw / 2, ym + 24]])
    s.box("cl", xl, ym + 24, lw, 36, label="10 pF", size=s.v(14, 12))
    yg = yn + bh + 22
    s.line("gnd", [[cx, yn + bh], [cx, yg], [xl + lw / 2, yg], [xl + lw / 2, ym + 60]])
    s.text("gl", cx, yg + 14, "GND", s.v(13, 12), anchor="middle", tone="muted")
    s.text("yv", (cx + xl) / 2 + s.v(0, 4), ym - 13, "Y", s.v(14, 12), anchor="middle", mono=True, weight="bold")
    xg = cx - bw / 2 - s.v(50, 36)
    s.line("gin", [[cx - bw / 2, yp + bh / 2], [xg, yp + bh / 2], [xg, yn + bh / 2], [cx - bw / 2, yn + bh / 2]])
    xa = xg - s.v(54, 26)
    s.line("ain", [[xa, ym], [xg, ym]])
    s.text("av", xa - 6, ym, "A", s.v(14, 12), anchor="end", mono=True, weight="bold")
    xs = cx + bw / 2 + 10
    s.text("ps", xs, yp + bh / 2, "", s.v(13, 12), anchor="start")
    s.text("ns", xs, yn + bh / 2, "", s.v(13, 12), anchor="start")
    yb = yg + s.v(46, 46)
    s.text("en", s.v(W / 2, NW / 2), yb, "", s.v(14, 12), anchor="middle")
    s.text("st", s.v(W / 2, NW / 2), yb + 24, "", s.v(15, 13), anchor="middle", weight="bold")

    def state(a, p_on, n_on, ptext, ntext, ytext, ytone, extra=()):
        return [("av", {"text": f"A = {a}", "tone": "success" if a == 1 else "muted"}),
                ("ain", {"tone": "success" if a == 1 else "muted"}), ("gin", {"tone": "success" if a == 1 else "muted"}),
                ("pm", {"tone": p_on, "fill": "accent" if p_on == "accent" else "none"}),
                ("nm", {"tone": n_on, "fill": "accent" if n_on == "accent" else "none"}),
                ("ps", {"text": ptext, "tone": p_on}), ("ns", {"text": ntext, "tone": n_on}),
                ("yv", {"text": ytext, "tone": ytone})] + list(extra)

    r0, r1 = res[0], res[1]
    s.step(f"A = 0: the pMOS is on and the nMOS off, so Y connects to VDD only: Y = {r0['value']}, strong. "
           "No path joins VDD to ground, so no current flows.",
           *state(0, "accent", "muted", "on", "off", f"Y = {r0['value']}", "success",
                  [("rail", {"tone": "accent"}), ("out", {"tone": "success"}), ("midp", {"tone": "success"}), ("midn", {"tone": "muted"}), ("gnd", {"tone": "muted"})]))
    s.step("A rises through the middle: for a moment both transistors are partly on and a small short-circuit current "
           "flows from VDD to ground.",
           *state("↑", "warning", "warning", "partly on", "partly on", "Y falling", "warning",
                  [("rail", {"tone": "warning"}), ("midp", {"tone": "warning"}), ("midn", {"tone": "warning"}), ("gnd", {"tone": "warning"}), ("out", {"tone": "warning"})]))
    s.step(f"A = 1: the nMOS is on and the pMOS off, Y = {r1['value']}. The load empties through the nMOS: "
           f"the {pj(e_cycle / 2)} pJ it stored becomes heat.",
           *state(1, "muted", "accent", "off", "on", f"Y = {r1['value']}", "muted",
                  [("rail", {"tone": "muted"}), ("midp", {"tone": "muted"}), ("midn", {"tone": "accent"}), ("out", {"tone": "accent"}), ("gnd", {"tone": "accent"})]),
           ("en", {"text": f"discharge: {pj(e_cycle / 2)} pJ lost in the nMOS"}))
    s.step(f"A falls to 0: the pMOS refills the load. The supply gives C·V² = {pj(e_cycle)} pJ: "
           f"{pj(e_cycle / 2)} pJ stored in C, {pj(e_cycle / 2)} pJ lost in the pMOS.",
           *state(0, "accent", "muted", "on", "off", f"Y = {r0['value']}", "success",
                  [("rail", {"tone": "accent"}), ("midp", {"tone": "success"}), ("midn", {"tone": "muted"}), ("out", {"tone": "success"}), ("gnd", {"tone": "muted"})]),
           ("en", {"text": f"one full cycle draws C·V² = {pj(e_cycle)} pJ"}))
    s.step("For every input exactly one transistor conducts, so Y is always driven at full strength and, at rest, "
           "no current flows: static power 0.",
           ("st", {"text": "exactly one network on · no static current", "tone": "success"}))
    s.step(f"At 10 MHz with one full cycle per clock: P = C·V²·f = {pj(e_cycle)} pJ × 10⁷ = {bz.dec(p * 1000)} mW. "
           f"Halving V would cut it to a quarter.",
           ("st", {"text": f"P = C·V²·f = {bz.dec(p * 1000)} mW", "tone": "accent"}))
    H = int(yb + 24 + 20)
    return s.done("A CMOS inverter as two complementary switches", (W, H), (NW, H),
                  "A pMOS from VDD to the output Y and an nMOS from Y to ground share the input A; Y drives a 10 pF load. "
                  "The steps switch A and follow the current and the energy.")


@scene
def pass_transistor_paths(L):
    """The GATE 1991 network: x → pMOS(a) → nMOS(b) → f and y → nMOS(a) → pMOS(b) → f, for each (a, b),
    with x = 1 and y = 0 so the passed levels can be read."""
    s = S(L)
    W, NW = 640, 360
    net = bz.NET_1991
    X, Y = 1, 0
    rows = [(0, 0), (0, 1), (1, 0), (1, 1)]
    res = {ab: bz.f_1991(ab[0], ab[1], X, Y) for ab in rows}
    assert [res[ab]["value"] for ab in rows] == ["Z", X, Y, "Z"]
    assert all(res[ab]["level"] == "degraded" for ab in ((0, 1), (1, 0)))
    v01 = bz.pass_voltage(X, ["p", "n"])
    v10 = bz.pass_voltage(Y, ["n", "p"])
    assert (v01, v10) == (F("4.3"), F("0.7"))
    names = {0: ("pMOS a", "nMOS b"), 1: ("nMOS a", "pMOS b")}
    s.head("GATE 1991: which path reaches f?", "GATE 1991: which path reaches f?", W, NW)
    yt, yb_ = s.v(80, 76), s.v(170, 156)
    bh = 40
    if s.wd:
        xi, b1, b2, bw, xn, xo = 60, 90, 210, 90, 340, 372
    else:
        xi, b1, b2, bw, xn, xo = 34, 50, 144, 76, 250, 272
    tid = {}
    for k, (yy, inp) in enumerate(((yt, "x"), (yb_, "y"))):
        cyy = yy + bh / 2
        s.text(f"in{k}", xi - 6, cyy, s.v(f"{inp} = {X if k == 0 else Y}", f"{inp}={X if k == 0 else Y}"), s.v(14, 12), anchor="end", mono=True, weight="bold")
        s.line(f"w{k}a", [[xi, cyy], [b1, cyy]])
        s.box(f"t{k}0", b1, yy, bw, bh, label=names[k][0], size=s.v(14, 12))
        s.line(f"w{k}b", [[b1 + bw, cyy], [b2, cyy]])
        s.box(f"t{k}1", b2, yy, bw, bh, label=names[k][1], size=s.v(14, 12))
        s.line(f"w{k}c", [[b2 + bw, cyy], [xn, cyy]])
        tid[k] = (f"t{k}0", f"t{k}1")
    s.line("node", [[xn, yt + bh / 2], [xn, yb_ + bh / 2]])
    ymid = (yt + yb_ + bh) / 2
    s.line("fo", [[xn, ymid], [xo, ymid]])
    s.text("fv", xo + 6, ymid, "f", s.v(14, 12), anchor="start", mono=True, weight="bold")
    s.text("fl", xo + 6, ymid + 20, "", s.v(14, 12), anchor="start")
    ty = yb_ + bh + 28
    cw = s.v(92, 84)
    tx = s.v((W - 4 * 92) / 2, (NW - 4 * 84) / 2)
    head = ["a b", "top ā·b", "bot a·b̅", "f"] if s.wd else ["a b", "top", "bottom", "f"]
    tab = [head] + [[f"{a} {b}", "", "", ""] for a, b in rows]
    s.table("tt", tx, ty, cw, 26, tab)
    s.text("st", s.v(W / 2, NW / 2), ty + 5 * 26 + 24, "", s.v(15, 13), anchor="middle", weight="bold")
    cur = [list(r) for r in tab]
    for i, (a, b) in enumerate(rows):
        env = {"a": a, "b": b}
        ons = [[bz.conducts(t, env) for t in net[:2]], [bz.conducts(t, env) for t in net[2:]]]
        r = res[(a, b)]
        pats = []
        for k in (0, 1):
            path_on = all(ons[k])
            for j in (0, 1):
                pats.append((tid[k][j], {"tone": "accent" if ons[k][j] else "muted", "fill": "accent" if ons[k][j] else "none"}))
            pats += [(f"w{k}{c}", {"tone": "accent" if path_on else "muted"}) for c in "abc"]
            cur[i + 1][1 + k] = "on" if path_on else "off"
        v = r["value"]
        if v == "Z":
            ftxt, cell, vtxt, ltxt = "f = Z", "Z (float)" if not s.wd else "Z (floats)", "no path", "floats"
        else:
            src = "x" if (a, b) == (0, 1) else "y"
            volts = v01 if src == "x" else v10
            ftxt, cell, vtxt = f"f = {src} = {v}", f"{src} = {v}", f"{bz.dec(volts)} V"
            ltxt = vtxt + (" degraded" if s.wd else "")
        cur[i + 1][3] = cell
        pats += [("node", {"tone": "accent" if v != "Z" else "muted"}), ("fo", {"tone": tone_of(v)}),
                 ("fv", {"text": ftxt, "tone": tone_of(v)}), ("fl", {"text": ltxt, "tone": tone_of(v)}), ("tt", {"rows": [list(x) for x in cur], "highlight": [[i + 1, 1], [i + 1, 2], [i + 1, 3]]})]
        offs = [n for k in (0, 1) for j, n in enumerate(names[k]) if not ons[k][j]]
        if v == "Z":
            cap = (f"a b = {a}{b}: {', '.join(offs)} are off, so neither path conducts. f is connected to nothing: it floats (Z).")
        else:
            src = "x" if (a, b) == (0, 1) else "y"
            k = 0 if src == "x" else 1
            cap = (f"a b = {a}{b}: {names[k][0]} and {names[k][1]} are both on, so f = {src} = {v}; "
                   f"it arrives degraded at {vtxt} (one transistor of each type).")
        s.step(cap, *pats)
    s.step("So f = a̅·b·x + a·b̅·y. The two paths are never on together, but for a = b neither is: there f floats.",
           ("st", {"text": "f = a̅bx + ab̅y,  Z when a = b", "tone": "accent"}), ("tt", {"highlight": [[1, 3], [4, 3]]}))
    H = int(ty + 5 * 26 + 44)
    return s.done("The 1991 pass-transistor network, input pair by input pair", (W, H), (NW, H),
                  "Input x reaches f through a pMOS gated by a and an nMOS gated by b; y through an nMOS gated by a and a pMOS "
                  "gated by b. Here x = 1 and y = 0.")


@scene
def transmission_gate_levels(L):
    """A transmission gate (nMOS c in parallel with pMOS c-bar): c = 0 floats, c = 1 passes a 1 at 5 V
    and a 0 at 0 V, both at full strength (computed with beyondlib)."""
    s = S(L)
    W, NW = 640, 360
    tg = bz.tgate("c", "x", "y")
    r_off = bz.evaluate(tg, {"c": 0}, "y", {"x": 1})
    r_1 = bz.evaluate(tg, {"c": 1}, "y", {"x": 1})
    r_0 = bz.evaluate(tg, {"c": 1}, "y", {"x": 0})
    assert (r_off["value"], r_1["value"], r_1["level"], r_0["value"], r_0["level"]) == ("Z", 1, "strong", 0, "strong")
    assert bz.pass_voltage(1, ["p"]) == bz.VDD and bz.pass_voltage(0, ["n"]) == 0  # the good path of the pair carries full level
    s.head("Transmission gate: full levels", "Transmission gate", W, NW)
    if s.wd:
        xi, b1, b2, bw, xn, xo = 40, 60, 170, 90, 370, 420
    else:
        xi, b1, b2, bw, xn, xo = 40, 66, 162, 90, 280, 318
    yt, yb = 90, 170
    bh = 40
    s.text("xv", xi - 8, (yt + yb + bh) / 2, "x=1", s.v(14, 12), anchor="end", mono=True, weight="bold")
    s.line("lnode", [[xi, yt + bh / 2], [xi, yb + bh / 2]])
    for k, yy in ((0, yt), (1, yb)):
        cy = yy + bh / 2
        s.line(f"w{k}a", [[xi, cy], [b1, cy]])
        s.box(f"t{k}0", b1, yy, bw, bh, label="nMOS c", size=s.v(14, 12))
        s.line(f"w{k}b", [[b1 + bw, cy], [b2, cy]])
        s.box(f"t{k}1", b2, yy, bw, bh, label="pMOS \u0304c", size=s.v(14, 12))
        s.line(f"w{k}c", [[b2 + bw, cy], [xn, cy]])
    s.line("rnode", [[xn, yt + bh / 2], [xn, yb + bh / 2]])
    ym = (yt + yb + bh) / 2
    s.line("fo", [[xn, ym], [xo, ym]])
    s.text("yv", xo + 6, ym - 4, "y=1", s.v(14, 12), anchor="start", mono=True, weight="bold")
    s.text("yl", xo + 6, ym + 18, s.v("5 V strong", "5V"), s.v(14, 12), anchor="start")
    s.text("st", s.v(W / 2, NW / 2), 260, "", s.v(15, 13), anchor="middle", weight="bold")

    def state(c, x, ytxt, ytone, ltxt, ltone, on):
        t = "accent" if on else "muted"
        f = "accent" if on else "none"
        return [("xv", {"text": f"x={x}", "tone": "success" if x else "accent"}),
                ("yv", {"text": f"y={ytxt}", "tone": ytone}),
                ("yl", {"text": ltxt, "tone": ltone}),
                ("lnode", {"tone": t}), ("rnode", {"tone": t}), ("fo", {"tone": ytone})] + \
               [(f"w{k}{ch}", {"tone": t}) for k in (0, 1) for ch in "abc"] + \
               [(f"t{k}{j}", {"tone": t, "fill": f}) for k in (0, 1) for j in (0, 1)]

    s.step("c = 0: both transistors of the pair are off, so y has no conducting path to x: it floats (Z).",
           *state(0, 1, "Z", "danger", s.v("float", "float"), "danger", False))
    s.step("c = 1, x = 1: both are on and the 1 crosses the pMOS at full strength: y = 5 V, a strong 1.",
           *state(1, 1, "1", "success", s.v("5 V strong", "5V"), "success", True))
    s.step("c = 1, x = 0: the 0 crosses the nMOS fully: y = 0 V, a strong 0. Neither level is degraded.",
           *state(1, 0, "0", "accent", s.v("0 V strong", "0V"), "accent", True),
           ("st", {"text": "TG: both levels strong", "tone": "accent"}))
    s.step("Two TGs make a 2:1 multiplexer passing full levels with 4 transistors (plus one inverter for s-bar).",
           ("st", {"text": "2 TGs = full mux, 4 transistors", "tone": "success"}))
    H = 290
    return s.done("Transmission gate: c = 0 floats, c = 1 passes 1 and 0 at full strength", (W, H), (NW, H),
                  "An nMOS gated by c and a pMOS gated by c-bar in parallel between x and y. The steps switch c and x and "
                  "read y's value and level from the switch-level simulation.")


@scene
def nmos_nand_static(L):
    """The nMOS NAND2 (always-on depletion load + series nMOS pull-down): Y on all four rows, but a static
    VDD-to-GND current exactly on AB = 11 (computed with beyondlib)."""
    s = S(L)
    W, NW = 640, 360
    nm = bz.nmos_gate(bz.AND("A", "B"))
    rows = {}
    for a, b in ((0, 0), (0, 1), (1, 0), (1, 1)):
        r = bz.evaluate(nm, {"A": a, "B": b}, "Y")
        rows[(a, b)] = r
        assert r["value"] == 1 - (a & b) and r["fight"] == bool(a & b)
    assert bz.transistors(nm) == 3
    s.head("nMOS NAND2: static current", "nMOS NAND2", W, NW)
    if s.wd:
        cx, bx, bw = 140, 100, 80
        tx, ty, cw, chh = 180, 330, 88, 30
        st_y = 520
    else:
        cx, bx, bw = 100, 60, 80
        tx, ty, cw, chh = 15, 330, 110, 26
        st_y = 500
    s.text("vdd", cx, 40, "VDD", s.v(14, 12), anchor="middle", weight="bold")
    s.line("rail", [[cx, 52], [cx, 80]])
    s.box("load", bx, 80, bw, 44, label="load", size=s.v(14, 12))
    s.line("mid", [[cx, 124], [cx, 150]])
    s.box("na", bx, 150, bw, 44, label="nMOS A", size=s.v(14, 12))
    s.line("mid2", [[cx, 194], [cx, 220]])
    s.box("nb", bx, 220, bw, 44, label="nMOS B", size=s.v(14, 12))
    s.line("gnd", [[cx, 264], [cx, 290]])
    s.text("gl", cx, 306, "GND", s.v(13, 12), anchor="middle", tone="muted")
    s.line("out", [[cx, 137], [cx + 180, 137]])
    s.text("yv", cx + 188, 137, "Y", s.v(14, 12), anchor="start", mono=True, weight="bold")
    s.text("yl", cx + 180, 160, "", s.v(13, 12), anchor="end")
    gx0, gxl = s.v(40, 30), s.v(32, 22)
    s.line("ga", [[gx0, 172], [bx, 172]])
    s.text("av", gxl, 172, s.v("A=0", "A0"), s.v(14, 12), anchor="end", mono=True, weight="bold")
    s.line("gb", [[gx0, 242], [bx, 242]])
    s.text("bv", gxl, 242, s.v("B=0", "B0"), s.v(14, 12), anchor="end", mono=True, weight="bold")
    head = ["AB", "Y", "static I"] if s.wd else ["AB", "Y", "static I"]
    tab = [head] + [[f"{a}{b}", "", ""] for a, b in rows]
    s.table("tt", tx, ty, cw, chh, tab)
    s.text("st", s.v(W / 2, NW / 2), st_y, "", s.v(15, 13), anchor="middle", weight="bold")
    cur = [list(r) for r in tab]
    for i, (a, b) in enumerate(rows):
        r = rows[(a, b)]
        cur[i + 1][1] = str(r["value"])
        cur[i + 1][2] = "yes" if r["fight"] else "no"
        on = (a, b) == (1, 1)
        pdn = "accent" if on else "muted"
        cur_tone = "warning" if on else "success"
        s.step(f"AB = {a}{b}: the pull-down {'conducts (both nMOS on)' if on else 'is open'}; Y = {r['value']}, "
               + ("a static current flows VDD to GND through the load!" if on else "no static current."),
               ("av", {"text": s.v(f"A={a}", f"A{a}"), "tone": "success" if a else "accent"}), ("bv", {"text": s.v(f"B={b}", f"B{b}"), "tone": "success" if b else "accent"}),
               ("na", {"tone": pdn, "fill": "accent" if a else "none"}), ("nb", {"tone": pdn, "fill": "accent" if b else "none"}),
               ("load", {"tone": "warning" if on else "info", "fill": "warning" if on else "none"}),
               ("rail", {"tone": "warning" if on else "info"}), ("gnd", {"tone": "warning" if on else "muted"}),
               ("mid", {"tone": "accent"}), ("mid2", {"tone": pdn}),
               ("yv", {"text": f"Y={r['value']}", "tone": "success" if r["value"] else "accent"}),
               ("yl", {"text": "0 V" if on else "1 V (weak)", "tone": cur_tone}),
               ("tt", {"rows": [list(x) for x in cur], "highlight": [[i + 1, 0], [i + 1, 1], [i + 1, 2]]}),
               ("st", {"text": "static current: YES" if on else "static current: no", "tone": "danger" if on else "success"}))
    s.step("The load is always on: static current flows exactly when the pull-down conducts (Y = 0). CMOS: never.",
           ("st", {"text": "nMOS: static I iff Y = 0 · CMOS: never", "tone": "accent"}),
           ("tt", {"highlight": [[4, 2]]}))
    H = int(st_y + 30)
    return s.done("nMOS NAND2: output low exactly when static current flows", (W, H), (NW, H),
                  "A depletion load from VDD to Y (always on) and two series nMOS A, B from Y to GND. The steps try all four "
                  "input pairs and mark Y and whether a VDD-to-GND path exists.")


@scene
def ttl_levels_map(L):
    """The TTL input bands on a voltage scale (0-5 V): reads 0 up to V_IL = 0.8, undefined to V_IH = 2.0,
    reads 1 up to V_CC; output promises V_OL = 0.4, V_OH = 2.4 and the 0.4 V noise margins (beyondlib)."""
    s = S(L)
    W, NW = 640, 360
    T = bz.TTL
    nmh, nml = bz.noise_margins(T)
    assert (nmh, nml) == (F("0.4"), F("0.4"))
    assert [bz.classify(v, T) for v in ("0.5", "1.5", "2.8")] == ["0", "undefined", "1"]
    s.head("TTL input levels and the noise margins", "TTL levels and margins", W, NW)
    bx0, bx1 = (90, 540) if s.wd else (50, 310)
    yv = lambda v: 70 + (5 - v) * 34  # noqa: E731
    assert yv(5) == 70 and yv(0) == 240
    s.box("b1", bx0, int(yv(5)), bx1 - bx0, int(yv(2.0) - yv(5)), fill="success", hidden=True)
    s.box("bU", bx0, int(yv(2.0)), bx1 - bx0, int(yv(0.8) - yv(2.0)), fill="warning", hidden=True)
    s.box("b0", bx0, int(yv(0.8)), bx1 - bx0, int(yv(0) - yv(0.8)), fill="accent", hidden=True)
    tx0 = bx0 + 10
    s.text("t1", tx0, 90, "reads 1  (V \u2265 2.0 V)", s.v(14, 12), hidden=True)
    s.text("tU", tx0, 192, "undefined (0.8\u20132.0 V)", s.v(14, 12), hidden=True)
    s.text("t0", bx1 - 20, 233, "reads 0  (V \u2264 0.8 V)", s.v(14, 12), anchor="end", hidden=True)
    s.line("voh", [[bx0, int(yv(2.4))], [bx1, int(yv(2.4))]], tone="info", hidden=True)
    s.line("vol", [[bx0, int(yv(0.4))], [bx1, int(yv(0.4))]], tone="info", hidden=True)
    s.text("vohL", bx1 - 10, int(yv(2.4)) - 8, "V_OH=2.4", s.v(14, 12), anchor="end", tone="info", hidden=True)
    s.text("volL", bx0 + 8, 220, "V_OL=0.4", s.v(14, 12), anchor="start", tone="info", hidden=True)
    xnm = bx1 - 12
    s.line("nmh", [[xnm, int(yv(2.0))], [xnm, int(yv(2.4))]], tone="info", hidden=True)
    s.line("nml", [[xnm, int(yv(0.8))], [xnm, int(yv(0.4))]], tone="info", hidden=True)
    for v, lab in ((5, "5"), (2.0, "2.0"), (0.8, "0.8"), (0, "0")):
        s.text(f"tk{v}".replace(".", ""), bx0 - 6, int(yv(v)), lab, s.v(14, 12), anchor="end", tone="muted")
    s.text("st", s.v(W / 2, NW / 2), 280, "", s.v(15, 13), anchor="middle", weight="bold")
    s.step("Inputs at or below V_IL = 0.8 V are read as logic 0.",
           ("b0", {"hidden": False}), ("t0", {"hidden": False}))
    s.step("Between V_IL = 0.8 V and V_IH = 2.0 V the receiver promises nothing: the undefined band.",
           ("bU", {"hidden": False}), ("tU", {"hidden": False}))
    s.step("From V_IH = 2.0 V up to V_CC = 5 V the input is read as logic 1.",
           ("b1", {"hidden": False}), ("t1", {"hidden": False}))
    s.step("Outputs promise V_OL \u2264 0.4 V and V_OH \u2265 2.4 V. The gaps NM_L = 0.8\u22120.4 and NM_H = 2.4\u22122.0 "
           "are the noise margins: 0.4 V each.",
           ("voh", {"hidden": False}), ("vol", {"hidden": False}), ("vohL", {"hidden": False}), ("volL", {"hidden": False}),
           ("nmh", {"hidden": False}), ("nml", {"hidden": False}))
    s.step("Reading voltages against the bands: 0.5 V \u2192 0, 1.5 V \u2192 undefined, 2.8 V \u2192 1 (GATE 1998 option D).",
           ("st", {"text": "0.5 V\u21920 \u00b7 1.5 V\u2192undef \u00b7 2.8 V\u21921", "tone": "accent"}))
    s.step("5 V CMOS instead: V_IH = 3.5 V, V_IL = 1.5 V, V_OH = 4.9 V, V_OL = 0.1 V, so both margins are 1.4 V.",
           ("st", {"text": "CMOS 5 V: margins 1.4 V each", "tone": "success"}))
    H = 300
    return s.done("TTL voltage levels, the undefined band and the 0.4 V noise margins", (W, H), (NW, H),
                  "A voltage scale from 0 to 5 V with the three TTL input bands (reads 0, undefined, reads 1), the output "
                  "guarantees V_OL and V_OH, and the noise-margin brackets NM_L and NM_H.")


@scene
def families_pdp(L):
    """Power-delay product bars for standard TTL, 74LS and ECL (100, 19, 25 pJ), computed with beyondlib."""
    s = S(L)
    W, NW = 640, 360
    pdp = {k: bz.pdp(bz.FAMILIES[k]["p_mw"] / 1000, bz.FAMILIES[k]["tpd_ns"] / 10 ** 9) * 10 ** 12 for k in ("TTL", "74LS", "ECL")}
    assert pdp == {"TTL": 100, "74LS": 19, "ECL": 25}
    s.head("Energy per switching event: the power-delay product", "PDP of TTL, 74LS, ECL", W, NW)
    s.text("sub", s.v(W / 2, NW / 2), 48, s.v("PDP = P \u00b7 t_pd  (pJ per switching event)", "PDP = P\u00b7t_pd (pJ)"),
           s.v(14, 12), anchor="middle", tone="muted")
    base = 280
    if s.wd:
        xs, bw = [110, 260, 410], 95
    else:
        xs, bw = [40, 140, 240], 70
    s.line("axis", [[xs[0] - 40, base], [xs[-1] + bw + 40, base]], tone="muted")
    meta = [("TTL", 100, "accent", "10 ns, 10 mW", "10ns 10mW"), ("74LS", 19, "success", "9.5 ns, 2 mW", "9.5ns 2mW"),
            ("ECL", 25, "warning", "1 ns, 25 mW", "1ns 25mW")]
    for i, (name, pj, tone, subw, subn) in enumerate(meta):
        h = pj / 100 * 180
        assert abs(h - pj * 1.8) < 1e-9
        s.box(f"b{i}", xs[i], base - h, bw, h, fill=tone, tone=tone, hidden=True)
        s.text(f"v{i}", xs[i] + bw / 2, base - h - 10, f"{pj} pJ", s.v(14, 12), anchor="middle", weight="bold", hidden=True)
        s.text(f"n{i}", xs[i] + bw / 2, base + 20, name, s.v(15, 13), anchor="middle", weight="bold")
        s.text(f"t{i}", xs[i] + bw / 2, base + 40, s.v(subw, subn), s.v(14, 12), anchor="middle", tone="muted")
    s.step("Standard TTL: 10 mW \u00d7 10 ns = 100 pJ per switching event.",
           ("b0", {"hidden": False}), ("v0", {"hidden": False}))
    s.step("74LS (low-power Schottky): 2 mW \u00d7 9.5 ns = 19 pJ, the least energy per switch of the three.",
           ("b1", {"hidden": False}), ("v1", {"hidden": False}), ("b1", {"tone": "success"}))
    s.step("ECL: 25 mW \u00d7 1 ns = 25 pJ. It is the fastest silicon family (1 ns) but burns 25 mW standing still.",
           ("b2", {"hidden": False}), ("v2", {"hidden": False}))
    s.step("By PDP the order is 74LS (19 pJ) < ECL (25 pJ) < TTL (100 pJ): ECL wins on raw speed only.",
           ("sub", {"text": s.v("74LS 19 < ECL 25 < TTL 100 pJ", "74LS<ECL<TTL"), "tone": "accent"}))
    H = 340
    return s.done("Power-delay products: 74LS 19 pJ, ECL 25 pJ, TTL 100 pJ", (W, H), (NW, H),
                  "Three bars comparing P = P_gate \u00d7 t_pd for standard TTL, 74LS and ECL, with each family's typical "
                  "power and delay written under its bar.")


@scene
def nand_nor_sizing(L):
    """Sized total transistor width of n-input CMOS NAND vs NOR (unit inverter nMOS 1, pMOS 2), for n = 2, 3:
    8/10 and 15/21 (beyondlib sized_area)."""
    s = S(L)
    W, NW = 640, 360
    data = [("NAND2", bz.sized_area("NAND", 2), "success"), ("NOR2", bz.sized_area("NOR", 2), "warning"),
            ("NAND3", bz.sized_area("NAND", 3), "success"), ("NOR3", bz.sized_area("NOR", 3), "warning")]
    assert [d[1] for d in data] == [8, 10, 15, 21]
    s.head("Sized transistor area: NAND beats NOR", "NAND vs NOR area", W, NW)
    s.text("sub", s.v(W / 2, NW / 2), 48, s.v("total width vs unit inverter (nMOS 1, pMOS 2)", "width vs unit inverter"),
           s.v(14, 12), anchor="middle", tone="muted")
    base = 280
    mx = 21
    if s.wd:
        xs, bw = [70, 190, 310, 430], 80
    else:
        xs, bw = [30, 112, 194, 276], 64
    s.line("axis", [[xs[0] - s.v(30, 20), base], [xs[-1] + bw + s.v(30, 10), base]], tone="muted")
    for i, (name, val, tone) in enumerate(data):
        h = val / mx * 180
        s.box(f"b{i}", xs[i], base - h, bw, h, fill=tone, tone=tone, hidden=True)
        s.text(f"v{i}", xs[i] + bw / 2, base - h - 10, str(val), s.v(14, 12), anchor="middle", weight="bold", hidden=True)
        s.text(f"n{i}", xs[i] + bw / 2, base + 20, name, s.v(14, 13), anchor="middle", weight="bold")
    s.step("NAND2 sized to a unit inverter: series nMOS width 2 each, parallel pMOS width 2 each: 2\u00b72 + 2\u00b72 = 8.",
           ("b0", {"hidden": False}), ("v0", {"hidden": False}))
    s.step("NOR2: parallel nMOS width 1 each, series pMOS width 4 each: 2 + 2\u00b74 = 10. The series stack is on the slow pMOS side.",
           ("b1", {"hidden": False}), ("v1", {"hidden": False}))
    s.step("NAND3: 3\u00b73 + 3\u00b72 = 15.",
           ("b2", {"hidden": False}), ("v2", {"hidden": False}))
    s.step("NOR3: 3 + 3\u00b76 = 21, 40% larger than NAND3; the gap n\u00b2\u2212n grows with fan-in. That is why CMOS designers reach for NAND first.",
           ("b3", {"hidden": False}), ("v3", {"hidden": False}),
           ("sub", {"text": s.v("gap = n\u00b2 \u2212 n: NOR is bigger and slower", "gap n\u00b2\u2212n"), "tone": "accent"}))
    H = 340
    return s.done("Sized area: NAND2 8, NOR2 10, NAND3 15, NOR3 21 units", (W, H), (NW, H),
                  "Four bars of the total transistor width of n-input CMOS NAND and NOR gates sized to match a unit inverter "
                  "(nMOS width 1, pMOS width 2), for n = 2 and n = 3.")
