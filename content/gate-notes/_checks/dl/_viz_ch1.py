"""Generator for the Digital Logic Chapter 1 Viz scenes (content/gate-notes/dl/viz/*.json).

Every number in a caption, label or table is computed here with numlib, so the
scenes cannot drift from the checked maths.

    python3 content/gate-notes/_checks/dl/_viz_ch1.py          # write the JSON files
    python3 content/gate-notes/_checks/dl/viz_ch1.py           # (check) files == generator output

The leading underscore keeps scripts/gate-notes/run_checks.py from running this
file as a check; viz_ch1.py does that comparison instead.
"""
import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from fractions import Fraction  # noqa: E402
from fractions import Fraction as F  # noqa: E402

import numlib as nl  # noqa: E402

VIZ_DIR = nl.CONTENT / "viz"
SUP = str.maketrans("0123456789-", "⁰¹²³⁴⁵⁶⁷⁸⁹⁻")
SUB = str.maketrans("0123456789", "₀₁₂₃₄₅₆₇₈₉")


def sup(n):
    return str(n).translate(SUP)


def sub(n):
    return str(n).translate(SUB)


def spec(title, width, height, intro, elements, steps, narrow=None):
    """`narrow` = (width, height) adds a phone canvas; elements then carry their
    phone geometry in a `narrow` dict (see N), or `only` for phone/desktop twins."""
    out = {"version": 1, "title": title, "width": width, "height": height}
    if narrow:
        out["narrow"] = {"width": narrow[0], "height": narrow[1]}
    out.update({"intro": intro, "elements": elements, "steps": steps})
    return out


def N(el, **geom):
    """The element's geometry on the phone canvas."""
    el["narrow"] = geom
    return el


def step(caption, *patches):
    return {"caption": caption, "patches": [{"id": i, "set": s} for i, s in patches]}


def text(id, x, y, t, **kw):
    return {"id": id, "type": "text", "x": x, "y": y, "text": t, **kw}


def box(id, x, y, w, h, label=None, **kw):
    el = {"id": id, "type": "box", "x": x, "y": y, "w": w, "h": h, **kw}
    if label is not None:
        el["label"] = label
    return el


def arrow(id, frm, to, **kw):
    return {"id": id, "type": "arrow", "from": frm, "to": to, **kw}


SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn
    return fn


# ── Lesson 1 ────────────────────────────────────────────────────────────────

@scene
def place_value_strip():
    digits = "1201"
    cell, x0, y0 = 72, 136, 70
    els = [
        text("base", 280, 22, "Reading 1201 in base 3", anchor="middle", size=18, weight="bold"),
        {"id": "cells", "type": "bits", "x": x0, "y": y0, "bits": digits, "cell": cell,
         "labels": [f"3{sup(3 - i)}" for i in range(4)], "below": [str(3 ** (3 - i)) for i in range(4)]},
    ]
    for i in range(4):
        els.append(text(f"c{i}", x0 + cell * i + cell / 2, y0 + cell + 52, "", anchor="middle", size=16, mono=True, tone="subject"))
    els.append(box("total", 170, 236, 220, 46, "total = 0", mono=True, size=18))
    steps, total = [], 0
    for i, ch in enumerate(digits):
        d, p = int(ch), 3 ** (3 - i)
        total += d * p
        steps.append(step(
            f"The {ordinal(i)} digit is {d} and sits in the 3{sup(3 - i)} = {p} place, so it adds {d} × {p} = {d * p}. Running total: {total}.",
            ("cells", {"highlight": list(range(i + 1))}),
            (f"c{i}", {"text": f"{d}×{p}={d * p}"}),
            ("total", {"label": f"total = {total}"}),
        ))
    assert total == nl.value("1201", 3) == 46
    steps[-1]["caption"] += " So (1201)₃ = 46."
    steps[-1]["patches"].append({"id": "total", "set": {"tone": "success", "fill": "success"}})
    t5 = nl.value("1201", 5)
    steps.append(step(
        "Now keep the same four digits but switch the base to 5. Only the place values change: 125, 25, 5 and 1.",
        ("base", {"text": "Reading 1201 in base 5"}),
        ("cells", {"labels": [f"5{sup(3 - i)}" for i in range(4)], "below": [str(5 ** (3 - i)) for i in range(4)], "highlight": []}),
        *[(f"c{i}", {"text": ""}) for i in range(4)],
        ("total", {"label": "total = 0", "tone": "ink", "fill": "none"}),
    ))
    parts = [int(ch) * 5 ** (3 - i) for i, ch in enumerate(digits)]
    steps.append(step(
        f"Weighting each digit again: {' + '.join(str(p) for p in parts)} = {t5}. Same digits, larger base, larger value: (1201)₅ = {t5}.",
        ("cells", {"highlight": [0, 1, 2, 3]}),
        *[(f"c{i}", {"text": f"{digits[i]}×{5 ** (3 - i)}={parts[i]}"}) for i in range(4)],
        ("total", {"label": f"total = {t5}", "tone": "success", "fill": "success"}),
    ))
    return spec("Place value: the same digits in base 3 and base 5", 560, 300,
                "The digits 1 2 0 1 in four cells. Above each cell is its place value in base 3, a power of 3 that grows from right to left.",
                els, steps)


def ordinal(i):
    return ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"][i]


@scene
def odometer_rollover():
    x0, y0, w = 120, 70, 64
    els = [text("head", 280, 26, "A base-3 counter (each wheel shows 0, 1 or 2)", anchor="middle", size=17, weight="bold")]
    for i in range(4):
        els.append(box(f"w{i}", x0 + i * (w + 16), y0, w, 76, "0", mono=True, size=34))
        els.append(text(f"p{i}", x0 + i * (w + 16) + w / 2, y0 + 96, f"3{sup(3 - i)}", anchor="middle", size=15, tone="muted"))
    els.append(box("count", 160, 196, 240, 44, "count = 0", mono=True, size=17))
    els.append(arrow("carry", [x0 + 3 * (w + 16) + 4, y0 - 8], [x0 + 2 * (w + 16) + w - 4, y0 - 8], curve=-0.5, tone="warning", hidden=True, label="carry"))

    def show(n, *extra, tone_hi=()):
        s = nl.to_base(n, 3, 4)
        pats = [(f"w{i}", {"label": s[i], "tone": "subject" if i in tone_hi else "ink", "fill": "subject" if i in tone_hi else "none"}) for i in range(4)]
        return pats + [("count", {"label": f"count = {n}"})] + list(extra)

    assert nl.to_base(3, 3, 4) == "0010" and nl.to_base(26, 3, 4) == "0222" and nl.to_base(27, 3, 4) == "1000"
    steps = [
        step("One count: the right wheel moves from 0 to 1.", *show(1, tone_hi=(3,))),
        step("Two counts: the right wheel shows 2, the largest digit base 3 allows.", *show(2, tone_hi=(3,))),
        step("Three counts: the right wheel cannot show 3, so it rolls back to 0 and pushes the next wheel on by one. The display reads 10, which in base 3 means one three and no ones.",
             *show(3, ("carry", {"hidden": False}), tone_hi=(2, 3))),
        step("Jump ahead to 26 counts: the three right-hand wheels all show their largest digit, 0222. That is 2·9 + 2·3 + 2 = 26 = 3³ − 1.",
             *show(26, ("carry", {"hidden": True}), tone_hi=())),
        step("One more count rolls each of those three wheels over to 0 in turn, and the carry ripples into the fourth wheel: 1000 in base 3 is 3³ = 27. In any base, 1 followed by k zeros is b to the power k.",
             *show(27, ("count", {"tone": "success", "fill": "success"}), tone_hi=(0, 1, 2, 3))),
    ]
    return spec("An odometer that rolls over at 3", 560, 260,
                "Four counter wheels, all at 0. Under each wheel is the place value it stands for: 27, 9, 3 and 1.", els, steps)


@scene
def repeated_division_ladder():
    n, b = 2748, 16
    rows = nl.division_steps(n, b)
    assert [r[2] for r in rows] == [12, 11, 10] and nl.to_base(n, b) == "ABC"
    els = [text("head", 24, 26, f"Convert {n} to base {b}: divide by {b}, keep the remainder", size=17, weight="bold", only="wide"),
           text("headn", 14, 26, f"Convert {n} to base {b}", size=16, weight="bold", only="narrow")]
    y = 76
    ny, nstep = 70, 64  # phone: each remainder's note sits under its division
    for i, (dvd, q, r) in enumerate(rows):
        els.append(N(text(f"r{i}", 30, y + 54 * i, f"{dvd} = {b} × {q} + {r}", size=18, mono=True, hidden=True), x=14, y=ny + nstep * i, size=15))
        els.append(N(box(f"d{i}", 300, y + 54 * i - 21, 56, 42, nl.DIGITS[r], mono=True, size=22, hidden=True, tone="subject"), x=214, y=ny + nstep * i - 14, w=48, h=40))
        els.append(N(text(f"n{i}", 372, y + 54 * i, f"{r} is the hex digit {nl.DIGITS[r]}", size=15, tone="muted", hidden=True), x=14, y=ny + nstep * i + 24, size=13))
    els.append(arrow("up", [272, y + 54 * 2 + 32], [272, y - 32], tone="success", hidden=True, label="read up",
                     narrow={"from": [282, ny + nstep * 2 + 30], "to": [282, ny - 14]}))
    els.append(N(box("ans", 150, 250, 260, 44, f"{n} = (ABC)₁₆", mono=True, size=19, hidden=True, tone="success", fill="success"), x=14, y=ny + nstep * 3 + 4, w=260, h=42, size=17))
    steps = []
    for i, (dvd, q, r) in enumerate(rows):
        tail = (" This first remainder is the units digit." if i == 0 else
                " The quotient is now 0, so we stop." if q == 0 else " Carry on with the quotient.")
        steps.append(step(
            f"Divide {dvd} by {b}: quotient {q}, remainder {r}, which is written {nl.DIGITS[r]} in hex.{tail}",
            (f"r{i}", {"hidden": False}), (f"d{i}", {"hidden": False}), (f"n{i}", {"hidden": False}),
        ))
    steps.append(step("The first remainder is the lowest digit and the last remainder is the leading digit, so read the column from the bottom up: A, B, C.",
                      ("up", {"hidden": False})))
    check = 10 * 256 + 11 * 16 + 12
    assert check == n
    steps.append(step(f"So {n} = (ABC)₁₆. Check by expanding: 10·256 + 11·16 + 12 = 2560 + 176 + 12 = {check}.",
                      ("ans", {"hidden": False})))
    return spec("Repeated division: 2748 to hexadecimal", 560, 310,
                "We will divide by 16 again and again. Each remainder becomes one hex digit.", els, steps, narrow=(360, 330))


@scene
def horner_chain():
    num, b = "257", 8
    tr = nl.horner_trace(num, b)
    assert tr == [0, 2, 21, 175]
    els = [text("head", 280, 24, "Horner's chain for (257)₈: multiply by 8, add the next digit", anchor="middle", size=16, weight="bold", only="wide"),
           text("headn", 180, 24, "Horner's chain for (257)₈", anchor="middle", size=16, weight="bold", only="narrow")]
    xs = [30, 160, 290, 420]
    # Phone: the chain runs down the screen; each working sits left of its total.
    nys = [52 + 74 * i for i in range(4)]
    for i, v in enumerate(tr):
        els.append(N(box(f"t{i}", xs[i], 90, 110, 52, str(v) if i == 0 else "?", mono=True, size=22,
                         tone="ink", hidden=i > 0), x=150, y=nys[i], w=100, h=44, size=20))
    for i in range(3):
        els.append(arrow(f"a{i}", f"t{i}", f"t{i + 1}", label=f"×8, +{num[i]}", hidden=True, tone="subject"))
        els.append(N(text(f"w{i}", xs[i + 1] + 55, 172, f"{tr[i]}×8+{num[i]}", anchor="middle", size=15, mono=True, tone="muted", hidden=True),
                     x=136, y=nys[i + 1] + 27, anchor="end", size=14))
    els.append(N(text("note", 280, 220, "", anchor="middle", size=15), x=180, y=nys[3] + 74, size=14))
    steps = []
    for i in range(3):
        steps.append(step(
            f"Take the running total {tr[i]}, multiply by 8 and add the next digit {num[i]}: {tr[i]} × 8 + {num[i]} = {tr[i + 1]}.",
            (f"a{i}", {"hidden": False}), (f"t{i + 1}", {"hidden": False, "label": str(tr[i + 1]), "tone": "success" if i == 2 else "ink", "fill": "success" if i == 2 else "none"}),
            (f"w{i}", {"hidden": False}),
        ))
    steps.append(step("Every digit has been used, so the last total is the value: (257)₈ = 175. The same total comes from 2·64 + 5·8 + 7, but without writing any powers.",
                      ("note", {"text": "2·64 + 5·8 + 7 = 175 ✓"})))
    return spec("Horner's chain: (257)₈ to decimal", 560, 240,
                "Start with a running total of 0. Each arrow will multiply the total by the base 8 and add one digit.", els, steps, narrow=(360, 350))


@scene
def radix_solutions_grid():
    # (123)_5 = (x8)_y  →  xy + 8 = 38  →  xy = 30.
    rows_a = [["x", "y", "valid?"]]
    hi_a = []
    for x in range(1, 31):
        if 30 % x == 0:
            y = 30 // x
            ok = y >= 9 and 1 <= x < y
            why = "✓" if ok else ("y=1 ✗" if y == 1 else "y<9 ✗")
            rows_a.append([str(x), str(y), why])
            if ok:
                hi_a += [[len(rows_a) - 1, c] for c in range(3)]
    assert sum(1 for r in rows_a[1:] if r[2] == "✓") == 3 == len(hi_a) // 3
    assert nl.value("123", 5) == 38
    # (43)_x = (y3)_8  →  4x + 3 = 8y + 3  →  x = 2y.
    rows_b = [["y", "x", "valid?"]]
    hi_b = []
    for y in range(0, 8):
        x = 2 * y
        ok = x >= 5
        rows_b.append([str(y), str(x), "✓" if ok else "x<5 ✗"])
        if ok:
            hi_b += [[len(rows_b) - 1, c] for c in range(3)]
    assert len(hi_b) // 3 == 5
    els = [
        text("ha", 140, 18, "(123)₅ = (x8)ᵧ, so xy = 30", anchor="middle", size=15, weight="bold"),
        {"id": "ta", "type": "table", "x": 14, "y": 34, "cellW": 84, "cellH": 30, "rows": rows_a, "header": True, "highlight": hi_a, "mono": True},
        text("hb", 420, 18, "(43)ₓ = (y3)₈, so x = 2y", anchor="middle", size=15, weight="bold"),
        {"id": "tb", "type": "table", "x": 294, "y": 34, "cellW": 84, "cellH": 30, "rows": rows_b, "header": True, "highlight": hi_b, "mono": True},
        text("fa", 140, 326, "3 solutions", anchor="middle", size=16, weight="bold", tone="success"),
        text("fb", 420, 326, "5 solutions", anchor="middle", size=16, weight="bold", tone="success"),
    ]
    return spec("Counting radix solutions: every candidate pair, with the invalid ones explained", 560, 344,
                "Two tables of candidate pairs. A tick marks a pair that satisfies the equation and every digit limit. A cross names the rule the pair breaks: y = 1 is not a base, the digit 8 needs y ≥ 9, and the digit 4 needs x ≥ 5.",
                els, [])


@scene
def power_brackets():
    # How many bits does N = 1000 need? Bracket it: 2^9 = 512 <= 1000 < 1024 = 2^10, so 10 bits.
    n = 1000
    lo = 9  # floor(log2 n)
    assert 2 ** lo <= n < 2 ** (lo + 1) and nl.digit_count(n, 2) == lo + 1 == 10
    bars = 11  # powers 2^0 .. 2^10
    x0, y0, cw, ch = 60, 300, 44, 14
    # Each power is a bar that doubles, its value written beside it (a label
    # inside a short bar would spill out of it). Phone: the same, under a
    # wrapped title, with the verdict below the bars.
    nx0, ny0, nstep = 24, 316, 25
    els = [text("head", 300, 24, f"How many bits does {n} need? Bracket it between two powers of 2.", anchor="middle", size=17, weight="bold", only="wide"),
           text("headn", 180, 30, f"How many bits does {n} need?", anchor="middle", size=16, weight="bold", only="narrow")]
    for k in range(bars):
        v = 2 ** k
        w = 26 + 9 * k
        y, ny = y0 - k * (ch + 8), ny0 - k * nstep
        els.append(N(box(f"p{k}", x0, y, w, ch, tone="muted"), x=nx0, y=ny, h=18))
        els.append(N(text(f"pl{k}", x0 + w + 10, y + ch / 2 + 5, f"2{sup(k)} = {v}", mono=True, size=14, tone="muted"), x=nx0 + w + 10, y=ny + 14))
    els.append(N(box("mark", x0 - 6, y0 - lo * (ch + 8) - 5, 26 + 9 * lo + 120, ch + 10, "", tone="accent", fill="none", hidden=True),
                 x=nx0 - 6, y=ny0 - lo * nstep - 4, h=26))
    els.append(N(text("verdict", 300, 70, "", anchor="middle", size=18, weight="bold"), x=180, y=ny0 + 50, size=16))
    steps = [
        step(f"Write down the powers of two: each bar is twice the one below it. The values are 1, 2, 4, … up to 2{sup(10)} = {2**10}.",
             *[ (f"p{k}", {"tone": "ink"}) for k in range(bars) ], *[ (f"pl{k}", {"tone": "ink"}) for k in range(bars) ]),
        step(f"Find the largest power of two that fits in {n}: 2{sup(lo)} = {2**lo} fits, because {2**lo} ≤ {n}. The next power, 2{sup(lo+1)} = {2**(lo+1)}, is already bigger than {n}.",
             (f"p{lo}", {"tone": "accent", "fill": "accent"}), (f"p{lo+1}", {"tone": "warning", "fill": "warning"}),
             (f"pl{lo}", {"tone": "accent", "weight": "bold"}), (f"pl{lo+1}", {"tone": "warning"}),
             ("mark", {"hidden": False})),
        step(f"So 2{sup(lo)} ≤ {n} < 2{sup(lo+1)}, which is exactly the bracket for having {lo+1} digits: a k-digit binary number runs from 2^(k−1) up to 2^k − 1. Here k = {lo+1}.",
             ("verdict", {"text": f"2^{lo} ≤ {n} < 2^{lo+1}   →   {lo+1} bits"}),
        ),
        step(f"Check by writing it out: {n} = ({nl.to_base(n, 2)})₂, which has {nl.digit_count(n, 2)} bits — 1 followed by {lo} zeros would be only {lo} bits if the leading 1 were dropped. Use ⌊log₂ N⌋ + 1, never ⌈log₂ N⌉ (that gives {lo} here, one short at exact powers).",
             ("verdict", {"text": f"{n} = ({nl.to_base(n, 2)})₂  →  {nl.digit_count(n, 2)} bits ✓", "tone": "success"})),
    ]
    assert nl.to_base(n, 2) == "1111101000"
    return spec("Bracketing a number between powers of two: the digit count", 600, 340,
                "Eleven bars, one per power of two from 2⁰ = 1 up to 2¹⁰ = 1024. We will find which two bars the number 1000 falls between.",
                els, steps, narrow=(360, 400))


# ── Lesson 2 ────────────────────────────────────────────────────────────────

@scene
def grouping_slider():
    bits = "1011010"
    n = int(bits, 2)
    assert n == 90 and nl.to_base(n, 8) == "132" and nl.to_base(n, 16) == "5A"
    cells = "00" + bits            # two padding cells on the left
    cw, x0, y0 = 50, 55, 70
    els = [text("head", 280, 24, "Grouping the bits of (1011010)₂ from the right", anchor="middle", size=17, weight="bold")]
    for i, c in enumerate(cells):
        pad = i < 2
        els.append(box(f"b{i}", x0 + i * cw, y0, cw, 50, c, mono=True, size=22, hidden=pad, dashed=pad, tone="muted" if pad else "ink"))
    els.append(text("pt", x0 + 9 * cw + 6, y0 + 36, "•", size=26, weight="bold", tone="danger"))
    els.append(text("ptl", x0 + 9 * cw - 4, y0 + 74, "point", size=14, tone="danger"))
    # octal groups (cells 6-8, 3-5, 0-2) and hex groups (cells 5-8, 1-4)
    def bracket(id, a, b, label, tone):
        xa, xb = x0 + a * cw + 4, x0 + (b + 1) * cw - 4
        return [{"id": id, "type": "line", "points": [[xa, y0 + 60], [xa, y0 + 70], [xb, y0 + 70], [xb, y0 + 60]], "tone": tone, "hidden": True},
                text(id + "t", (xa + xb) / 2, y0 + 98, label, anchor="middle", size=22, mono=True, weight="bold", tone=tone, hidden=True)]
    oct_groups = [(6, 8), (3, 5), (0, 2)]
    for k, (a, b) in enumerate(oct_groups):
        g = cells[a:b + 1]
        els += bracket(f"o{k}", a, b, str(int(g, 2)), "subject")
    hex_groups = [(5, 8), (1, 4)]
    for k, (a, b) in enumerate(hex_groups):
        g = cells[a:b + 1]
        els += bracket(f"h{k}", a, b, nl.DIGITS[int(g, 2)], "info")
    els.append(box("ans", 130, 236, 300, 44, "", mono=True, size=18, hidden=True, tone="success", fill="success"))
    steps = [
        step("Start at the radix point (here, just right of the last bit) and cut off three bits: 010. Three bits make one octal digit, and 010 is 2.",
             ("o0", {"hidden": False}), ("o0t", {"hidden": False})),
        step("The next three bits to the left, 011, are the octal digit 3.", ("o1", {"hidden": False}), ("o1t", {"hidden": False})),
        step("Only one bit, 1, is left. Pad it on the left with two zeros (that adds nothing to the value) to make 001 = 1.",
             ("b0", {"hidden": False}), ("b1", {"hidden": False}), ("o2", {"hidden": False}), ("o2t", {"hidden": False})),
        step(f"Read the groups left to right: (1011010)₂ = (132)₈. Check: 64 + 24 + 2 = {n}.",
             ("ans", {"hidden": False, "label": "(1011010)₂ = (132)₈"})),
        step("Now regroup in fours for hexadecimal, again starting at the point: 1010 is A.",
             *[(f"o{k}", {"hidden": True}) for k in range(3)], *[(f"o{k}t", {"hidden": True}) for k in range(3)],
             ("b0", {"hidden": True}), ("ans", {"hidden": True}), ("h0", {"hidden": False}), ("h0t", {"hidden": False})),
        step(f"The last three bits 101 need one padding zero: 0101 = 5. So (1011010)₂ = (5A)₁₆ = 5·16 + 10 = {n}.",
             ("h1", {"hidden": False}), ("h1t", {"hidden": False}), ("ans", {"hidden": False, "label": "(1011010)₂ = (5A)₁₆"})),
    ]
    return spec("Grouping bits into octal and hex digits", 560, 300,
                "The seven bits 1011010. The red dot marks the radix point at the right end. Dashed cells on the left are padding zeros that will appear when a group runs short.",
                els, steps)


@scene
def octal_hex_bridge():
    oc = "546"
    n = int(oc, 8)
    b = "".join(nl.to_base(int(c), 2, 3) for c in oc)
    assert b == "101100110" and nl.to_base(n, 16) == "166" and n == 358
    cw, x0 = 40, 60
    els = [text("head", 280, 22, "Octal → binary → hexadecimal, never through decimal", anchor="middle", size=17, weight="bold")]
    for k, c in enumerate(oc):
        els.append(box(f"oc{k}", x0 + (3 + 3 * k) * cw, 44, 3 * cw - 6, 40, c, mono=True, size=22, tone="subject"))
    padded = "000" + b  # 12 cells, 3 padding zeros in front
    for i, c in enumerate(padded):
        els.append(box(f"c{i}", x0 + i * cw - 3 * cw + 3 * cw, 120, cw, 44, c, mono=True, size=20, hidden=True, dashed=i < 3, tone="muted" if i < 3 else "ink"))
    for k in range(3):
        g = padded[4 * k:4 * k + 4]
        xa = x0 + 4 * k * cw
        els.append({"id": f"hb{k}", "type": "line", "points": [[xa + 4, 172], [xa + 4, 180], [xa + 4 * cw - 4, 180], [xa + 4 * cw - 4, 172]], "tone": "info", "hidden": True})
        els.append(box(f"hx{k}", xa + 30, 196, 4 * cw - 60, 42, nl.DIGITS[int(g, 2)], mono=True, size=22, tone="info", hidden=True))
    els.append(text("lab1", 18, 64, "8", size=15, tone="muted"))
    els.append(text("lab2", 18, 142, "2", size=15, tone="muted"))
    els.append(text("lab3", 14, 217, "16", size=15, tone="muted"))
    els.append(text("note", 280, 268, "", anchor="middle", size=16, tone="success", weight="bold"))
    steps = [
        step("Write each octal digit as exactly three bits: 5 → 101, 4 → 100, 6 → 110. Each digit is replaced on its own; nothing carries between digits.",
             *[(f"c{i}", {"hidden": False}) for i in range(3, 12)]),
        step("Now forget the old boundaries. Cut the bit string into fours, starting from the right end (the radix point).",
             *[(f"hb{k}", {"hidden": False}) for k in range(3)]),
        step("The leftmost group has only one bit, so pad it with three zeros on the left: 0001.",
             *[(f"c{i}", {"hidden": False}) for i in range(3)]),
        step("Read each four-bit group as one hex digit: 0001 → 1, 0110 → 6, 0110 → 6.",
             *[(f"hx{k}", {"hidden": False}) for k in range(3)]),
        step(f"So (546)₈ = (166)₁₆. Both equal {n}: 5·64 + 4·8 + 6 = {n} and 1·256 + 6·16 + 6 = {n}.",
             ("note", {"text": f"(546)₈ = (166)₁₆ = {n}"})),
    ]
    assert 5 * 64 + 4 * 8 + 6 == 256 + 96 + 6 == n
    return spec("The binary bridge from octal to hex", 560, 290,
                "The octal numeral 546, one box per digit. Binary and hex rows will appear under it.", els, steps)


@scene
def hex_nibble_table():
    rows_l = [["hex", "bits", "1s", "dec"]]
    rows_r = [["hex", "bits", "1s", "dec"]]
    for d in range(16):
        r = [nl.DIGITS[d], nl.to_base(d, 2, 4), str(bin(d).count("1")), str(d)]
        (rows_l if d < 8 else rows_r).append(r)
    els = [
        {"id": "tl", "type": "table", "x": 8, "y": 8, "cellW": 64, "cellH": 30, "rows": rows_l, "header": True, "mono": True},
        {"id": "tr", "type": "table", "x": 280, "y": 8, "cellW": 64, "cellH": 30, "rows": rows_r, "header": True, "mono": True},
    ]
    return spec("The sixteen hex digits as 4-bit groups, with their count of 1s", 548, 290,
                "Two tables. Left: hex digits 0 to 7, right: 8 to F. Each row gives the digit, its four bits, how many of those bits are 1, and its decimal value. For example 7 is 0111 with three 1s, and F is 1111 with four 1s.",
                els, [])


@scene
def base_carry_column():
    a, b = "37", "45"
    s = nl.to_base(int(a, 8) + int(b, 8), 8)
    assert s == "104" and 7 + 5 == 12 == 8 + 4 and 3 + 4 + 1 == 8
    xs = [220, 290, 360]   # columns: 64s, 8s, 1s
    els = [text("head", 280, 22, "Adding (37)₈ + (45)₈: a column that reaches 8 carries", anchor="middle", size=17, weight="bold")]
    for k, ch in enumerate(" " + a):
        els.append(text(f"a{k}", xs[k], 78, ch, anchor="middle", size=28, mono=True))
    for k, ch in enumerate(" " + b):
        els.append(text(f"b{k}", xs[k], 122, ch, anchor="middle", size=28, mono=True))
    els.append(text("plus", 170, 122, "+", anchor="middle", size=28, mono=True))
    els.append({"id": "bar", "type": "line", "points": [[180, 146], [390, 146]]})
    for k in range(3):
        els.append(text(f"s{k}", xs[k], 176, "", anchor="middle", size=28, mono=True, tone="success", weight="bold"))
        els.append(text(f"cy{k}", xs[k], 44, "", anchor="middle", size=18, mono=True, tone="warning"))
    els.append(text("work", 280, 226, "", anchor="middle", size=16))
    els.append(text("chk", 280, 258, "", anchor="middle", size=15, tone="muted"))
    steps = [
        step("Units column: 7 + 5 = 12. In base 8, twelve is one eight and four units, so write 4 and carry 1 into the eights column.",
             ("s2", {"text": "4"}), ("cy1", {"text": "1"}), ("work", {"text": "7 + 5 = 12 = 1·8 + 4"})),
        step("Eights column: 3 + 4 + the carry 1 = 8. That is exactly one 64 and no eights, so write 0 and carry 1 again.",
             ("s1", {"text": "0"}), ("cy0", {"text": "1"}), ("work", {"text": "3 + 4 + 1 = 8 = 1·8 + 0"})),
        step("Nothing is left to add except the carry, so it becomes the leading digit: (37)₈ + (45)₈ = (104)₈.",
             ("s0", {"text": "1"}), ("work", {"text": "(37)₈ + (45)₈ = (104)₈"})),
        step("Check in decimal: 31 + 37 = 68, and (104)₈ = 64 + 4 = 68.", ("chk", {"text": "31 + 37 = 68 = 64 + 0·8 + 4 ✓"})),
    ]
    assert int(a, 8) == 31 and int(b, 8) == 37 and int(s, 8) == 68
    return spec("Column addition in base 8", 560, 280,
                "Two octal numbers lined up by place: 37 above 45. Carries will appear above the columns.", els, steps)


@scene
def fraction_group_pad():
    b = "11"
    hx = "1011"
    v1 = nl.value("0." + b, 2)
    v2 = nl.value("0." + hx, 2)
    assert v1 == F(3, 4) and v2 == F(11, 16)
    assert nl.value("0.110", 2) == v1 and nl.value("0.011", 2) == F(3, 8) and nl.value("0.B", 16) == v2
    cw, ch = 48, 48
    x0, y1, y2 = 200, 80, 230
    # Phone: the same two rows, narrower cells, each answer on its own line under its group.
    nx0, ncw, ny1, ny2 = 138, 44, 56, 206
    els = [N(text("head", 280, 26, "Grouping fractions: pad on the right", anchor="middle", size=24, weight="bold"), x=180, y=26, size=15)]
    els.append(N(text("l1", 16, y1 + 32, "(0.11)₂", size=24, mono=True), x=10, y=ny1 + 30, size=15))
    els.append(N(text("d1", 152, y1 + 34, "0.", size=26, mono=True, weight="bold"), x=112, y=ny1 + 31, size=18))
    for i, c in enumerate(b):
        els.append(N(box(f"c{i}", x0 + i * cw, y1, cw - 4, ch, c, mono=True, size=26, hidden=True), x=nx0 + i * ncw, y=ny1, w=ncw - 4, h=44, size=22))
    els.append(N(box("p2", x0 + 2 * cw, y1, cw - 4, ch, "0", mono=True, size=26, hidden=True, dashed=True, tone="muted"), x=nx0 + 2 * ncw, y=ny1, w=ncw - 4, h=44, size=22))
    els.append(N({"id": "g1", "type": "line", "points": [[x0 + 4, y1 + ch + 10], [x0 + 4, y1 + ch + 20], [x0 + 3 * cw - 8, y1 + ch + 20], [x0 + 3 * cw - 8, y1 + ch + 10]], "tone": "subject", "hidden": True},
                 points=[[nx0 + 4, ny1 + 52], [nx0 + 4, ny1 + 60], [nx0 + 3 * ncw - 8, ny1 + 60], [nx0 + 3 * ncw - 8, ny1 + 52]]))
    els.append(N(text("g1t", x0 + 1.5 * cw - 2, y1 + ch + 50, "110 → 6", anchor="middle", size=22, mono=True, weight="bold", tone="subject", hidden=True), x=nx0 + 1.5 * ncw - 2, y=ny1 + 84, size=17))
    els.append(N(text("a1", 552, y1 + 34, "", anchor="end", size=22, mono=True, tone="success", weight="bold"), x=nx0 + 1.5 * ncw - 2, y=ny1 + 112, anchor="middle", size=16))
    els.append(N(text("l2", 16, y2 + 32, "(0.1011)₂", size=24, mono=True), x=10, y=ny2 + 30, size=15))
    els.append(N(text("d2", 152, y2 + 34, "0.", size=26, mono=True, weight="bold"), x=112, y=ny2 + 31, size=18))
    for i, c in enumerate(hx):
        els.append(N(box(f"h{i}", x0 + i * cw, y2, cw - 4, ch, c, mono=True, size=26, hidden=True), x=nx0 + i * ncw, y=ny2, w=ncw - 4, h=44, size=22))
    els.append(N({"id": "g2", "type": "line", "points": [[x0 + 4, y2 + ch + 10], [x0 + 4, y2 + ch + 20], [x0 + 4 * cw - 8, y2 + ch + 20], [x0 + 4 * cw - 8, y2 + ch + 10]], "tone": "info", "hidden": True},
                 points=[[nx0 + 4, ny2 + 52], [nx0 + 4, ny2 + 60], [nx0 + 4 * ncw - 8, ny2 + 60], [nx0 + 4 * ncw - 8, ny2 + 52]]))
    els.append(N(text("g2t", x0 + 2 * cw, y2 + ch + 50, "1011 → B", anchor="middle", size=22, mono=True, weight="bold", tone="info", hidden=True), x=nx0 + 2 * ncw, y=ny2 + 84, size=17))
    els.append(N(text("a2", 552, y2 + 34, "", anchor="end", size=22, mono=True, tone="success", weight="bold"), x=nx0 + 2 * ncw, y=ny2 + 112, anchor="middle", size=16))
    els.append(N(text("trap", 280, 356, "", anchor="middle", size=20, tone="danger"), x=180, y=ny2 + 168, size=15))
    steps = [
        step("Fraction groups start at the radix point and run right. (0.11)₂ has two fraction bits — one short of an octal group of three.",
             ("c0", {"hidden": False}), ("c1", {"hidden": False})),
        step("Pad on the RIGHT, away from the point: .110. The added 0·2⁻³ term changes nothing, so the value stays 3/4.",
             ("p2", {"hidden": False}), ("g1", {"hidden": False}), ("g1t", {"hidden": False})),
        step("The full group 110 reads as the octal digit 6: (0.11)₂ = (0.6)₈ = 6/8 = 0.75.",
             ("a1", {"text": "= (0.6)₈ = 0.75"})),
        step("Hex groups are fours from the point: (0.1011)₂ already has one full group, 1011.",
             *[(f"h{i}", {"hidden": False}) for i in range(4)]),
        step("1011 = B, so (0.1011)₂ = (0.B)₁₆ = 11/16 = 0.6875.",
             ("g2", {"hidden": False}), ("g2t", {"hidden": False}), ("a2", {"text": "= (0.B)₁₆"})),
        step("Never pad toward the point: (0.011)₂ = 0.375 = (0.3)₈, not 0.75. Left-padding a fraction moves every bit one place right and shrinks the value.",
             ("trap", {"text": "Left-padding .11 → .011 gives (0.3)₈ = 0.375, half the value. Pad away from the point."})),
    ]
    return spec("Grouping binary fractions: pad on the right", 560, 380,
                "Two binary fractions, 0.11 and 0.1011, bits in cells just right of the point. A dashed cell is the padding zero.", els, steps, narrow=(360, 420))


@scene
def octal_multiply():
    a, m = "26", "7"
    n = nl.value(a, 8) * int(m, 8)
    prod = nl.to_base(n, 8)
    assert prod == "232" and n == 154 and 6 * 7 == 5 * 8 + 2 and 2 * 7 + 5 == 2 * 8 + 3
    xs = [270, 340]   # columns: 8s, 1s
    y = 90
    els = [text("head", 280, 22, "Multiplying (26)₈ × (7)₈: carries can be bigger than 1", anchor="middle", size=17, weight="bold")]
    els.append(text("a0", xs[0], y, a[0], anchor="middle", size=28, mono=True))
    els.append(text("a1", xs[1], y, a[1], anchor="middle", size=28, mono=True))
    els.append(text("b1", xs[1], y + 44, m, anchor="middle", size=28, mono=True))
    els.append(text("plus", xs[0] - 44, y + 44, "×", anchor="middle", size=28, mono=True))
    els.append({"id": "bar", "type": "line", "points": [[220, y + 68], [390, y + 68]]})
    for k in range(2):
        els.append(text(f"s{k}", xs[k], y + 102, "", anchor="middle", size=28, mono=True, tone="success", weight="bold"))
        els.append(text(f"cy{k}", xs[k] - 20, y - 26, "", anchor="middle", size=18, mono=True, tone="warning"))
    els.append(text("s2", xs[0] - 56, y + 102, "", anchor="middle", size=28, mono=True, tone="success", weight="bold"))
    els.append(text("cy2", xs[0] - 56, y - 26, "", anchor="middle", size=18, mono=True, tone="warning"))
    els.append(text("work", 280, y + 152, "", anchor="middle", size=16))
    els.append(text("chk", 280, y + 184, "", anchor="middle", size=15, tone="muted"))
    steps = [
        step("Units: 6 × 7 = 42. In base 8, 42 = 5·8 + 2, so write 2 and carry 5 — the carry is bigger than 1.",
             ("s1", {"text": "2"}), ("cy0", {"text": "5"}), ("work", {"text": "6 × 7 = 42 = 5·8 + 2"})),
        step("Eights: 2 × 7 + the carry 5 = 19 = 2·8 + 3, so write 3 and carry 2.",
             ("s0", {"text": "3"}), ("cy2", {"text": "2"}), ("work", {"text": "2 × 7 + 5 = 19 = 2·8 + 3"})),
        step("The last carry becomes the leading digit: (26)₈ × (7)₈ = (232)₈.",
             ("s2", {"text": "2"}), ("work", {"text": "(26)₈ × (7)₈ = (232)₈"})),
        step("Check in decimal: 22 × 7 = 154, and (232)₈ = 2·64 + 3·8 + 2 = 154.", ("chk", {"text": "22 × 7 = 154 = 2·64 + 3·8 + 2 ✓"})),
    ]
    assert nl.value(a, 8) == 22
    return spec("Column multiplication in base 8", 560, 320,
                "The octal numbers 26 and 7 lined up for multiplication, with carries above the columns and the product below the bar.", els, steps)


@scene
def popcount_hex():
    hx = "50C7"
    bits = "".join(nl.to_base(nl.digit(c), 2, 4) for c in hx)
    counts = [bin(int(c, 2)).count("1") for c in [bits[i:i + 4] for i in range(0, 16, 4)]]
    total = bin(int(hx, 16)).count("1")
    assert bits == "0101000011000111" and counts == [2, 0, 2, 3] and total == 7 and sum(counts) == total
    cw, gap = 30, 16
    x0, y0 = 56, 90
    els = [text("head", 280, 22, "Counting the 1s of (50C7)₁₆ one hex digit at a time", anchor="middle", size=17, weight="bold", only="wide"),
           text("headn", 180, 22, "Counting the 1s of (50C7)₁₆", anchor="middle", size=16, weight="bold", only="narrow")]
    ncw = 36  # phone: two groups to a row
    for gi, c in enumerate(hx):
        gx = x0 + gi * (4 * cw + gap)
        ngx, ny = 24 + (gi % 2) * (4 * ncw + 24), 84 + (gi // 2) * 132
        els.append(N(text(f"d{gi}", gx + 2 * cw, y0 - 28, c, anchor="middle", size=20, mono=True, weight="bold", tone="info", hidden=True), x=ngx + 2 * ncw, y=ny - 24, size=18))
        for i in range(4):
            els.append(N(box(f"b{gi}_{i}", gx + i * cw, y0, cw - 4, 44, bits[gi * 4 + i], mono=True, size=20, hidden=True), x=ngx + i * ncw, y=ny, w=ncw - 4, h=42, size=18))
        els.append(N(text(f"n{gi}", gx + 2 * cw, y0 + 76, "", anchor="middle", size=17, mono=True, tone="subject", weight="bold"), x=ngx + 2 * ncw, y=ny + 64, size=15))
    els.append(N(text("tot", 280, y0 + 118, "", anchor="middle", size=18, weight="bold", tone="success"), x=180, y=346, size=15))
    steps = [
        step("Each hex digit is its own 4-bit group. First digit 5 = 0101, which has two 1s.",
             *[(f"b0_{i}", {"hidden": False}) for i in range(4)], ("d0", {"hidden": False}), ("n0", {"text": "5 → 2 ones"})),
        step("Second digit 0 = 0000: zero 1s.",
             *[(f"b1_{i}", {"hidden": False}) for i in range(4)], ("d1", {"hidden": False}), ("n1", {"text": "0 → 0 ones"})),
        step("Third digit C = 1100: two 1s.",
             *[(f"b2_{i}", {"hidden": False}) for i in range(4)], ("d2", {"hidden": False}), ("n2", {"text": "C → 2 ones"})),
        step("Fourth digit 7 = 0111: three 1s.",
             *[(f"b3_{i}", {"hidden": False}) for i in range(4)], ("d3", {"hidden": False}), ("n3", {"text": "7 → 3 ones"})),
        step(f"Add the per-digit counts: 2 + 0 + 2 + 3 = {total}. So (50C7)₁₆ = {bits} in binary has {total} ones.",
             ("tot", {"text": f"2 + 0 + 2 + 3 = {total} ones ({bits})"})),
    ]
    return spec("Popcount: counting 1s hex digit by hex digit", 560, 250,
                "The sixteen bits of (50C7)₁₆ in four groups of four cells; above each group its hex digit, below its count of 1s.", els, steps, narrow=(360, 380))


# ── Lesson 3 ────────────────────────────────────────────────────────────────

def _peel_rows(x, base, n):
    rows, cyc = nl.frac_steps(x, base, n)
    return rows, cyc


def fmt_dec(fr):
    """Exact short decimal for a Fraction with a terminating decimal expansion."""
    s = nl.to_base_mixed(fr, 10, 8).rstrip("0").rstrip(".")
    assert nl.value(s, 10) == fr, fr
    return s


@scene
def doubling_peel():
    x = F(5, 8)
    rows, cyc = _peel_rows(x, 2, 10)
    assert cyc is None and [r[2] for r in rows] == [1, 0, 1]
    els = [text("head", 280, 24, "0.625 to binary: double, peel off the integer part", anchor="middle", size=17, weight="bold")]
    for i, (xb, p, d, xa) in enumerate(rows):
        y = 70 + 48 * i
        els.append(text(f"r{i}", 40, y, f"{fmt_dec(xb)} × 2 = {fmt_dec(p)}", size=19, mono=True, hidden=True))
        els.append(box(f"d{i}", 300, y - 19, 44, 38, str(d), mono=True, size=20, tone="subject", hidden=True))
        els.append(text(f"k{i}", 356, y, f"keep {fmt_dec(xa)}", size=15, tone="muted", hidden=True))
    els.append(arrow("down", [272, 40], [272, 70 + 48 * 2 + 30], tone="success", hidden=True))
    els.append(text("downlab", 272, 52, "read top to bottom", size=14, tone="success", anchor="end", hidden=True))
    els.append(text("bits", 28, 238, "0.", size=24, mono=True, weight="bold"))
    for i in range(3):
        els.append(box(f"b{i}", 62 + 40 * i, 218, 38, 40, "", mono=True, size=22, tone="success"))
    els.append(text("ans", 220, 238, "", size=17, tone="success", weight="bold"))
    steps = []
    for i, (xb, p, d, xa) in enumerate(rows):
        tail = " The fraction left is 0, so the expansion stops: 0.625 has a finite binary form." if xa == 0 else ""
        steps.append(step(
            f"{fmt_dec(xb)} × 2 = {fmt_dec(p)}. The integer part {d} is the next bit after the point; keep the fraction {fmt_dec(xa)} for the next round.{tail}",
            (f"r{i}", {"hidden": False}), (f"d{i}", {"hidden": False}), (f"k{i}", {"hidden": False}), (f"b{i}", {"label": str(d)})))
    steps.append(step("The bits come out first-to-last from the top, so read the column downward: 0.625 = (0.101)₂ = 1/2 + 1/8.",
                      ("down", {"hidden": False}), ("downlab", {"hidden": False}), ("ans", {"text": "= 1/2 + 1/8 = 0.625"})))
    assert nl.value("0.101", 2) == x
    return spec("Repeated doubling: 0.625 to binary", 560, 270,
                "We will double the fraction again and again. Each integer part that pops out is one bit after the point.", els, steps)


@scene
def recurring_loop():
    x = F(1, 10)
    rows, cyc = _peel_rows(x, 2, 20)
    assert cyc == 1 and len(rows) == 5 and [r[2] for r in rows] == [0, 0, 0, 1, 1]
    assert nl.expand_fraction(x, 2) == ("0", "0011")
    els = [text("head", 280, 22, "0.1 to binary never stops: the fraction comes back", anchor="middle", size=17, weight="bold")]
    for i, (xb, p, d, xa) in enumerate(rows):
        y = 62 + 40 * i
        els.append(text(f"r{i}", 40, y, f"{fmt_dec(xb)} × 2 = {fmt_dec(p)}", size=18, mono=True, hidden=True))
        els.append(box(f"d{i}", 270, y - 16, 36, 32, str(d), mono=True, size=18, tone="subject", hidden=True))
        els.append(text(f"k{i}", 320, y, f"keep {fmt_dec(xa)}", size=15, tone="muted", hidden=True))
    els.append(arrow("loop", [440, 62 + 40 * 4], [440, 62 + 40 * 1], curve=-0.5, tone="danger", hidden=True))
    els.append(text("looplab", 500, 62 + 40 * 2.5, "repeats", size=15, tone="danger", hidden=True))
    els.append(text("ans", 280, 278, "", anchor="middle", size=18, mono=True, weight="bold", tone="success"))
    steps = []
    for i, (xb, p, d, xa) in enumerate(rows):
        steps.append(step(f"{fmt_dec(xb)} × 2 = {fmt_dec(p)}: bit {d}, keep {fmt_dec(xa)}.",
                          (f"r{i}", {"hidden": False}), (f"d{i}", {"hidden": False}), (f"k{i}", {"hidden": False})))
    steps.append(step("The fraction left over is 0.2 again, the same as after the first row. From here the same four rows repeat for ever, so the bits 0011 repeat for ever.",
                      ("k4", {"tone": "danger"}), ("k0", {"tone": "danger"}), ("loop", {"hidden": False}), ("looplab", {"hidden": False})))
    steps.append(step("So 0.1 = (0.0 0011 0011 0011 …)₂, a recurring binary fraction. Any finite number of bits only approximates it.",
                      ("ans", {"text": "0.1 = (0.0 0011 0011 …)₂"})))
    return spec("Why 0.1 recurs in binary", 560, 300,
                "The same doubling method as for 0.625, applied to 0.1. Watch the fraction that is kept after each row.", els, steps)


@scene
def fixed_point_ruler():
    n = 4
    x0, x1, y = 40, 520, 140
    scale = (x1 - x0) / 16  # pixels per unit, axis 0 … 16
    els = [text("head", 280, 22, "4 bits, point moved: range shrinks, steps get finer", anchor="middle", size=17, weight="bold"),
           {"id": "axis", "type": "line", "points": [[x0, y], [x1, y]]}]
    for k in range(0, 17, 4):
        els.append(text(f"ax{k}", x0 + k * scale, y + 30, str(k), anchor="middle", size=15, tone="muted"))
    for t in range(16):
        els.append({"id": f"t{t}", "type": "line", "points": [[x0 + t * scale, y - 18], [x0 + t * scale, y]], "tone": "subject"})
    els.append(text("info", 280, 210, "", anchor="middle", size=17, mono=True))
    els.append(text("fmt", 280, 70, "", anchor="middle", size=18, mono=True, weight="bold"))
    steps = []
    for f in range(0, 4):
        i = n - f
        mn, mx, res, cnt = nl.fixed_range(i, f)
        assert cnt == 16
        pats = [(f"t{t}", {"points": [[round(x0 + float(t * res) * scale, 2), y - 18], [round(x0 + float(t * res) * scale, 2), y]]}) for t in range(16)]
        bits = "b" * i + ("." + "b" * f if f else "")
        steps.append(step(
            f"With {f} fraction bit{'s' if f != 1 else ''} ({i}.{f} format) the 16 patterns are the multiples of {fmt_dec(res)} from 0 to {fmt_dec(mx)}: resolution {fmt_dec(res)}, largest value {fmt_dec(mx)} = 2{sup(i)} − {fmt_dec(res)}.",
            *pats, ("info", {"text": f"step {fmt_dec(res)}, max {fmt_dec(mx)}"}), ("fmt", {"text": f"{bits}   (i = {i}, f = {f})"})))
    steps.append(step("The count of values never changes: n bits always give 2ⁿ = 16 patterns. Moving the point only trades range for resolution.",
                      ("info", {"tone": "success"})))
    return spec("Fixed point: the range–resolution trade-off", 560, 240,
                "A number line from 0 to 16 with sixteen tick marks, one for each 4-bit pattern. Each step moves the binary point one place left.",
                els, steps)


@scene
def fixed_point_bits():
    labels = ["b₇", "b₆", "b₅", "b₄", "b₃", "b₂", "b₁", "b₀"]
    weights = ["16", "8", "4", "2", "1", "½", "¼", "⅛"]
    x = F(45, 4)   # 11.25
    pat = nl.fixed_bits(x, 5, 3).replace(".", "")
    assert pat == "01011010"
    els = [text("head", 280, 22, "Unsigned 5.3 fixed point: b₇ … b₃ . b₂ b₁ b₀", anchor="middle", size=17, weight="bold"),
           {"id": "cells", "type": "bits", "x": 90, "y": 72, "bits": pat, "cell": 48, "labels": labels, "below": weights,
            "highlight": [i for i, c in enumerate(pat) if c == "1"]},
           text("pt", 90 + 5 * 48, 118, "•", anchor="middle", size=30, weight="bold", tone="danger"),
           text("val", 280, 184, "01011.010 = 8 + 2 + 1 + ¼ = 11.25", anchor="middle", size=18, mono=True, tone="success"),
           text("rng", 280, 220, "range 0 … 31.875 in steps of ⅛ (2⁸ = 256 values)", anchor="middle", size=16, tone="muted")]
    mn, mx, res, cnt = nl.fixed_range(5, 3)
    assert mx == F(255, 8) and res == F(1, 8) and cnt == 256 and 8 + 2 + 1 + F(1, 4) == x
    return spec("Bit weights in a 5.3 fixed-point byte", 560, 240,
                "Eight bit cells b7 to b0 with the binary point between b3 and b2. Weights above the point are 16, 8, 4, 2, 1; below it ½, ¼, ⅛. The pattern 01011.010 is 8 + 2 + 1 + ¼ = 11.25. The format covers 0 to 31.875 in steps of ⅛.",
                els, [])


@scene
def truncation_error():
    x = F(3, 10)
    k = 6
    digits = nl.frac_digits(x, 2, k)
    assert digits == "010011"
    trunc = nl.value("0." + digits, 2)
    err = x - trunc
    assert trunc == F(19, 64) and err == F(1, 320)
    x0, x1, y = 60, 500, 150
    scale = (x1 - x0)  # maps 0…1 to the axis
    px = lambda val: x0 + float(val) * scale
    els = [text("head", 280, 22, "Truncating 0.3 to six binary digits: how big is the error?", anchor="middle", size=17, weight="bold"),
           {"id": "axis", "type": "line", "points": [[x0, y], [x1, y]]},
           text("z", x0, y + 32, "0", anchor="middle", size=15, tone="muted"),
           text("o", x1, y + 32, "1", anchor="middle", size=15, tone="muted"),
           {"id": "tickT", "type": "line", "points": [[px(trunc), y - 14], [px(trunc), y + 14]], "tone": "subject"},
           text("labT", px(trunc), y + 32, f"(0.{digits})₂ = 0.296875", anchor="middle", size=15, tone="subject"),
           {"id": "tickX", "type": "line", "points": [[px(x), y - 14], [px(x), y + 14]], "tone": "danger", "hidden": True},
           text("labX", px(x), y - 26, "0.3", size=15, tone="danger", anchor="middle", hidden=True),
           {"id": "errbar", "type": "line", "points": [[px(trunc), y - 60], [px(x), y - 60]], "tone": "warning", "hidden": True},
           text("errlab", (px(trunc) + px(x)) / 2, y - 72, "", size=15, tone="warning", anchor="middle", hidden=True),
           text("bound", 280, 236, "", size=16, mono=True, anchor="middle", hidden=True)]
    steps = [
        step("Double and peel six times: the digits of 0.3 in binary begin 010011, so the 6-bit truncation is (0.010011)₂ = 19/64 = 0.296875.",
             ("tickT", {}), ("labT", {}), ("tickX", {"hidden": False}), ("labX", {"hidden": False})),
        step(f"The dropped tail is worth less than the last kept place: error = 0.3 − 0.296875 = 0.003125 < 2⁻⁶ = 0.015625. Drawn as the gap between the two marks.",
             ("errbar", {"hidden": False}), ("errlab", {"text": "error 0.003125 < 2⁻⁶"}),
             ("bound", {"hidden": False, "text": "0 ≤ 0.3 − (0.010011)₂ < 2⁻⁶"})),
        step("General rule: truncating to k digits after the point in base b leaves an error in [0, b⁻ᵏ). Rounding to nearest halves it: at most ½·b⁻ᵏ.",
             ("bound", {"text": "truncate: < b⁻ᵏ      round: ≤ ½·b⁻ᵏ"})),
    ]
    assert err < F(1, 64) and err >= 0
    return spec("Truncation error of 0.3 in six bits", 560, 260,
                "A number line from 0 to 1. The 6-bit truncation of 0.3 is the mark at 0.296875; the true value 0.3 is slightly right of it; the gap between them is the truncation error, always smaller than 2⁻⁶.",
                els, steps)


@scene
def format_design():
    M, r = F(100), F(1, 100)
    f = 0
    while F(1, 2 ** f) > r:
        f += 1
    i = 0
    while 2 ** i - F(1, 2 ** f) < M:
        i += 1
    assert (i, f) == (7, 7)
    mn, mx, res, cnt = nl.fixed_range(i, f)
    assert mx == F(16383, 128) and res == F(1, 128)
    els = [N(text("head", 280, 22, "Design: store 0…100 with steps of at most 0.01", anchor="middle", size=17, weight="bold"), x=180, y=36, size=16),
           N(text("req1", 40, 70, "", size=17, mono=True), x=12, y=88, size=14),
           N(text("req2", 40, 104, "", size=17, mono=True), x=12, y=118, size=14),
           N(text("res1", 40, 150, "", size=16), x=12, y=160, size=15),
           N(text("res2", 40, 182, "", size=16), x=12, y=196, size=15),
           N(text("ans", 280, 232, "", anchor="middle", size=18, mono=True, weight="bold", tone="success"), x=180, y=262, size=15)]
    steps = [
        step(f"Resolution first: the step is 2⁻ᶠ, so we need 2⁻ᶠ ≤ 0.01. 2⁻⁶ = 0.015625 is too coarse; 2⁻⁷ = 0.0078125 works. So f = 7 fraction bits.",
             ("req1", {"text": "need 2⁻ᶠ ≤ 0.01:  2⁻⁶ = 0.015625 ✗"}),
             ("res1", {"text": "→ f = 7, step 2⁻⁷ = 0.0078125", "tone": "subject"})),
        step(f"Range next: the largest value is 2ⁱ − 2⁻⁷ and must reach 100. 2⁶ − 2⁻⁷ = 63.9921875 is too small; 2⁷ − 2⁻⁷ = 127.9921875 works. So i = 7 integer bits.",
             ("req2", {"text": "need 2ⁱ − 2⁻⁷ ≥ 100:  2⁶ − 2⁻⁷ ✗"}),
             ("res2", {"text": "→ i = 7, max 2⁷ − 2⁻⁷ = 127.9921875", "tone": "subject"})),
        step("The word is i + f = 14 bits, format 7.7: it holds 0 to 127.9921875 in steps of 0.0078125, with 2¹⁴ = 16384 values. Nothing smaller meets both requirements.",
             ("ans", {"text": "14-bit unsigned 7.7 fixed point (2¹⁴ = 16384 values)"})),
    ]
    assert i + f == 14 and cnt == 16384
    return spec("Choosing i and f for a sensor spec", 560, 260,
                "A design worksheet: given a required maximum of 100 and a required resolution of 0.01, pick the fraction bits first, then the integer bits, then the word length.",
                els, steps, narrow=(360, 310))


# ── Lesson 4 ────────────────────────────────────────────────────────────────

WC, WR = (280, 292), 150   # wheel centre and node radius


def polar(cx, cy, r, deg):
    """Same convention as client/src/viz/geometry.ts: degrees clockwise from 12 o'clock."""
    a = math.radians(deg)
    return round(cx + r * math.sin(a), 2), round(cy - r * math.cos(a), 2)


def _wheel(values, title):
    cx, cy = WC
    els = [text("head", 280, 24, title, anchor="middle", size=18, weight="bold"),
           {"id": "pos", "type": "arc", "cx": cx, "cy": cy, "r": WR + 78, "r0": WR + 64, "start": -11.25, "end": 168.75,
            "fill": "success", "tone": "success", "hidden": True},
           {"id": "neg", "type": "arc", "cx": cx, "cy": cy, "r": WR + 78, "r0": WR + 64, "start": 168.75, "end": 348.75,
            "fill": "danger", "tone": "danger", "hidden": True},
           {"id": "path", "type": "arc", "cx": cx, "cy": cy, "r": 112, "r0": 100, "start": 0, "end": 22.5,
            "fill": "warning", "tone": "warning", "emphasis": "strong", "hidden": True}]
    for k in range(16):
        x, y = polar(cx, cy, WR, 22.5 * k)
        els.append({"id": f"n{k}", "type": "node", "cx": x, "cy": y, "r": 24, "label": nl.to_base(k, 2, 4), "mono": True, "size": 15})
        vx, vy = polar(cx, cy, WR + 44, 22.5 * k)
        els.append(text(f"v{k}", vx, vy, str(values[k]), anchor="middle", size=17, mono=True))
    els.append(arrow("ptr", [cx, cy], "n0", tone="accent"))
    els.append(text("lab", cx, 566, "", anchor="middle", size=17, weight="bold"))
    return els


def _vals(kind):
    f = {"unsigned": lambda p: int(p, 2), "twos": nl.from_twos, "sm": nl.from_sm, "ones": nl.from_ones}[kind]
    out = []
    for k in range(16):
        p = nl.to_base(k, 2, 4)
        val = f(p)
        neg_zero = kind in ("sm", "ones") and val == 0 and p[0] == "1"
        out.append("−0" if neg_zero else (f"+{val}" if val > 0 and kind != "unsigned" else str(val).replace("-", "−")))
    return out


def _relabel(kind):
    return [(f"v{k}", {"text": t}) for k, t in enumerate(_vals(kind))]


@scene
def twos_complement_wheel():
    els = _wheel(_vals("unsigned"), "4-bit patterns on a wheel")
    tw = _vals("twos")
    assert tw[7] == "+7" and tw[8] == "−8" and tw[15] == "−1"
    assert _vals("sm")[8] == "−0" and _vals("ones")[15] == "−0" and _vals("sm")[15] == "−7" and _vals("ones")[8] == "−7"
    hi = lambda ks, tone="subject": [(f"n{k}", {"fill": tone, "tone": tone}) for k in ks]
    clear = [(f"n{k}", {"fill": "none", "tone": "ink"}) for k in range(16)]
    steps = [
        step("Each clockwise step adds 1. From 0000 to 0111 the patterns count 0 to 7, exactly as unsigned numbers.",
             *hi(range(8)), ("ptr", {"to": "n7"})),
        step("Now step backwards from 0000: one step anticlockwise lands on 1111. A step back means −1, so it is natural to read 1111 as −1, not 15.",
             *clear, *hi([15], "danger"), ("ptr", {"to": "n15"}), ("v15", {"text": "−1"})),
        step("Reading every pattern with a leading 1 as (unsigned value − 16) gives 2's complement: 1111 = −1, 1110 = −2, …, 1000 = −8. The top bit now says the sign.",
             *clear, *_relabel("twos"), ("pos", {"hidden": False}), ("neg", {"hidden": False}), ("lab", {"text": "2's complement"})),
        step("The only jump is the seam at the bottom: 0111 (+7) is followed by 1000 (−8). Crossing it is overflow. 4-bit 2's complement covers −8 … +7, sixteen different values, one zero.",
             *hi([7, 8], "warning"), ("ptr", {"to": "n8"})),
        step("Sign-magnitude reads the top bit as a sign and the other three as a size: 1000 is −0 and 1111 is −7. Two patterns mean zero, so only 15 values fit (−7 … +7).",
             *clear, *_relabel("sm"), *hi([0, 8], "danger"), ("lab", {"text": "sign-magnitude"}), ("ptr", {"to": "n8"})),
        step("1's complement negates by flipping every bit: 1111 is −0 and 1000 is −7. Again two zeros and the range −7 … +7.",
             *clear, *_relabel("ones"), *hi([0, 15], "danger"), ("lab", {"text": "1's complement"}), ("ptr", {"to": "n15"})),
        step("Back to 2's complement: one zero, no gaps, and the wheel's clockwise steps are ordinary addition. That is why every modern machine uses it.",
             *clear, *_relabel("twos"), ("lab", {"text": "2's complement"}), ("ptr", {"to": "n0"})),
    ]
    return spec("The 2's-complement wheel", 560, 590,
                "Sixteen 4-bit patterns arranged clockwise in counting order, 0000 at the top. The number inside the ring next to each pattern is its unsigned value, 0 to 15.",
                els, steps)


@scene
def overflow_wheel():
    els = _wheel(_vals("twos"), "Adding on the wheel: overflow is crossing the seam")
    els = [dict(e, hidden=False) if e["id"] in ("pos", "neg") else e for e in els]
    s = lambda a, b: nl.from_twos(nl.to_base((int(nl.to_twos(a, 4), 2) + int(nl.to_twos(b, 4), 2)) % 16, 2, 4))
    assert s(5, 4) == -7 and s(-6, -3) == 7 and s(5, -3) == 2
    k = lambda v: int(nl.to_twos(v, 4), 2)
    steps = [
        step("Start at 0101 = +5. Adding a positive number means stepping clockwise.",
             ("ptr", {"to": f"n{k(5)}"}), (f"n{k(5)}", {"fill": "subject", "tone": "subject"})),
        step("Add +4: four steps clockwise pass 0111 (+7) and cross the seam into 1001. The pattern reads −7, but 5 + 4 = 9 does not fit in 4 bits. Overflow.",
             ("path", {"hidden": False, "start": 22.5 * 5, "end": 22.5 * 9}), ("ptr", {"to": f"n{k(-7)}"}),
             (f"n{k(-7)}", {"fill": "danger", "tone": "danger"}), ("lab", {"text": "5 + 4 → −7 ✗"})),
        step("Start at 1010 = −6 and add −3: three steps anticlockwise cross the seam backwards to 0111 = +7. The true sum −9 is below −8. Overflow again.",
             (f"n{k(5)}", {"fill": "none", "tone": "ink"}), (f"n{k(-7)}", {"fill": "none", "tone": "ink"}),
             ("path", {"start": 22.5 * 7, "end": 22.5 * 10}), ("ptr", {"to": f"n{k(7)}"}),
             (f"n{k(7)}", {"fill": "danger", "tone": "danger"}), ("lab", {"text": "−6 + (−3) → +7 ✗"})),
        step("Now 0101 (+5) + 1101 (−3). As unsigned steps that is 13 clockwise, which lands in the same place as 3 steps back (13 = 16 − 3): 0010 = +2. The band shows the short way round. The 13-step route only passes 0000 (a carry out of 4 bits, dropped); the seam is not crossed, so +2 is right.",
             (f"n{k(7)}", {"fill": "none", "tone": "ink"}), ("path", {"start": 22.5 * 2, "end": 22.5 * 5}),
             ("ptr", {"to": f"n{k(2)}"}), (f"n{k(2)}", {"fill": "success", "tone": "success"}), ("lab", {"text": "5 + (−3) → +2 ✓"})),
        step("Rule: a sum overflows exactly when it crosses the +7 / −8 seam. That can only happen when both operands have the same sign. (Chapter 5 turns this into a gate: carry into the sign bit ≠ carry out of it.)",
             ("path", {"hidden": True}), ("lab", {"text": "overflow = crossing the seam"})),
    ]
    return spec("Overflow on the 2's-complement wheel", 560, 590,
                "The 4-bit wheel with 2's-complement values inside. The green band marks the non-negative patterns, the red band the negative ones; they meet at the seam between 0111 (+7) and 1000 (−8).",
                els, steps)


@scene
def negate_invert_plus_one():
    x = "01011000"
    xb = nl.invert(x)
    r = nl.add_one(xb)
    assert nl.from_twos(x) == 88 and r == nl.copy_first_one(x) == "10101000" and nl.from_twos(r) == -88
    cell, x0 = 52, 74
    els = [text("head", 280, 22, "Negating +88 in 8 bits: invert, then add 1", anchor="middle", size=17, weight="bold")]
    rows = [("x", x, 64, "x = +88"), ("xb", xb, 134, "~x (every bit flipped)"), ("r", r, 204, "~x + 1 = −88")]
    for id, b, y, lab in rows:
        els.append({"id": id, "type": "bits", "x": x0, "y": y, "bits": b, "cell": cell, "hidden": id != "x"})
        els.append(text(id + "l", x0 - 8, y + cell / 2, {"x": "x", "xb": "~x", "r": "−x"}[id], anchor="end", size=16, mono=True, hidden=id != "x"))
    els.append(text("note", 280, 286, "x = +88", anchor="middle", size=17))
    els.append(text("carry", x0 + cell * 5, 196, "", size=14, tone="warning"))
    steps = [
        step("Flip every bit of 01011000. The result 10100111 is x̄, and x + x̄ = 11111111 = 2⁸ − 1.",
             ("xb", {"hidden": False}), ("xbl", {"hidden": False}), ("note", {"text": "x + x̄ = 2⁸ − 1"})),
        step("Add 1 to x̄. The three trailing 1s of x̄ turn into 0s as the carry ripples left, and the first 0 it meets becomes 1.",
             ("xb", {"highlight": [4, 5, 6, 7]}), ("r", {"hidden": False, "highlight": [4, 5, 6, 7]}), ("rl", {"hidden": False}),
             ("carry", {"text": "carry ripples ←"}), ("note", {"text": "x̄ + 1 = 2⁸ − x, which is −x mod 2⁸"})),
        step("Compare x and −x: the rightmost 1 of x and everything to its right (1000) are copied unchanged; every bit to its left is flipped. That is the copy-to-the-first-1 shortcut.",
             ("x", {"highlight": [4, 5, 6, 7]}), ("xb", {"highlight": []}), ("carry", {"text": ""}), ("note", {"text": "copy …1000, flip 0101 → 1010"})),
        step("Check: 10101000 read with the −128 weight is −128 + 32 + 8 = −88.", ("note", {"text": "−128 + 32 + 8 = −88 ✓", "tone": "success"})),
    ]
    assert -128 + 32 + 8 == -88
    return spec("Invert and add 1, and the copy-to-the-first-1 shortcut", 560, 310,
                "The 8-bit pattern of +88: 01011000. We will build the pattern of −88 underneath.", els, steps)


@scene
def sign_extension_stretch():
    a = nl.to_twos(-3, 4)
    b8, b16 = nl.sign_extend(a, 8), nl.sign_extend(a, 16)
    p = nl.to_twos(5, 4)
    assert a == "1101" and b8 == "11111101" and b16 == "1111111111111101" and nl.from_twos(b16) == -3 and nl.sign_extend(p, 8) == "00000101"
    cell = 30
    els = [text("head", 250, 22, "Sign extension: copy the sign bit into every new place", anchor="middle", size=17, weight="bold"),
           text("l4", 10, 52, "4 bits", size=15, tone="muted"),
           {"id": "w4", "type": "bits", "x": 10 + 12 * cell, "y": 62, "bits": a, "cell": cell, "highlight": [0]},
           text("l8", 10, 114, "8 bits", size=15, tone="muted", hidden=True),
           {"id": "w8", "type": "bits", "x": 10 + 8 * cell, "y": 124, "bits": b8, "cell": cell, "hidden": True, "highlight": [0, 1, 2, 3, 4]},
           text("l16", 10, 176, "16 bits", size=15, tone="muted", hidden=True),
           {"id": "w16", "type": "bits", "x": 10, "y": 186, "bits": b16, "cell": cell, "hidden": True, "highlight": list(range(13))},
           text("val", 250, 250, "1101 = −8 + 4 + 1 = −3", anchor="middle", size=17, mono=True),
           text("bad", 250, 282, "", anchor="middle", size=15, tone="danger")]
    steps = [
        step("−3 in 4 bits is 1101: the sign bit (weight −8) is 1.", ("val", {"text": "1101 = −8 + 4 + 1 = −3"})),
        step("To widen to 8 bits, copy the sign bit 1 into the four new places: 1111 1101. The value is still −3 (−128 + 64 + 32 + 16 + 8 + 4 + 1 = −3).",
             ("w8", {"hidden": False}), ("l8", {"hidden": False}), ("val", {"text": "1111 1101 = −3"})),
        step("Widen again to 16 bits: twelve copies of the sign bit in front of 1101. Still −3.",
             ("w16", {"hidden": False}), ("l16", {"hidden": False}), ("val", {"text": "1111 1111 1111 1101 = −3"})),
        step("Padding with zeros instead (0000 1101) would give +13: zero-padding is right only for unsigned and for non-negative numbers, e.g. +5 = 0101 → 0000 0101.",
             ("bad", {"text": "0000 1101 = +13 ✗   ·   +5: 0101 → 0000 0101 ✓"})),
    ]
    assert -128 + 64 + 32 + 16 + 8 + 4 + 1 == -3 and int("00001101", 2) == 13
    return spec("Sign extension keeps the value", 500, 300,
                "The 4-bit pattern 1101 at the right. Wider copies of it will appear underneath, lined up on the right.", els, steps)


@scene
def msb_weight_bar():
    pat = nl.to_base(0xB4, 2, 8)
    ws = [-128, 64, 32, 16, 8, 4, 2, 1]
    assert pat == "10110100" and nl.from_twos(pat) == sum(w for w, c in zip(ws, pat) if c == "1") == -76
    els = [text("head", 280, 22, "8-bit 2's complement: the top bit weighs −128", anchor="middle", size=17, weight="bold"),
           {"id": "b", "type": "bits", "x": 64, "y": 74, "bits": pat, "cell": 54, "labels": [str(w).replace("-", "−") for w in ws],
            "highlight": [i for i, c in enumerate(pat) if c == "1"]},
           box("neg", 64, 74, 54, 54, None, tone="danger", fill="danger", emphasis="soft", dashed=True),
           text("sum", 280, 168, "−128 + 32 + 16 + 4 = −76", anchor="middle", size=19, mono=True, tone="success"),
           text("rng", 280, 204, "range: −128 (1000 0000) … +127 (0111 1111)", anchor="middle", size=16, tone="muted")]
    return spec("Place values of an 8-bit 2's-complement number", 560, 230,
                "Eight bit cells with weights −128, 64, 32, 16, 8, 4, 2, 1; the leftmost weight is negative. The pattern 10110100 has 1s under −128, 32, 16 and 4, so it is worth −76. The range is −128 to +127.",
                els, [])


@scene
def arithmetic_shift():
    x = nl.to_twos(-7, 8)
    a, l = nl.asr(x), nl.lsr(x)
    sl, over = nl.asl(x)
    assert (x, a, l, sl, over) == ("11111001", "11111100", "01111100", "11110010", False)
    assert nl.from_twos(a) == -4 and int(l, 2) == 124 and nl.from_twos(sl) == -14
    cell, x0 = 50, 110
    # Phone: narrower cells; each row's name and value sit just above it.
    nc, nx0 = 34, 44
    ny = [70 + 70 * k for k in range(4)]
    def row(id_, bits_, y, ky, name, value, hidden, hl, vtone=None):
        out = [N({"id": id_, "type": "bits", "x": x0, "y": y, "bits": bits_, "cell": cell, **({"hidden": True} if hidden else {}), **({"highlight": hl} if hl else {})},
                 x=nx0, y=ny[ky], cell=nc),
               N(text(id_ + "l" if id_ != "x" else "xl", x0 - 10, y + 25, name, anchor="end", size=16 if id_ == "x" else 15, mono=True, **({"hidden": True} if hidden else {})),
                 x=nx0, y=ny[ky] - 12, anchor="start", size=14),
               N(text(id_ + "v", x0 + 8 * cell + 10, y + 25, value, size=16, mono=True, **({"hidden": True} if hidden else {}), **({"tone": vtone} if vtone else {})),
                 x=nx0 + 8 * nc, y=ny[ky] - 12, anchor="end", size=14)]
        return out
    els = [N(text("head", 280, 22, "Shifting −7 (8 bits): arithmetic vs logical", anchor="middle", size=17, weight="bold"), x=180, y=26, size=16),
           *row("x", x, 52, 0, "x", "−7", False, None),
           *row("a", a, 122, 1, "asr", "−4", True, [0], "success"),
           *row("l", l, 192, 2, "lsr", "124", True, [0], "danger"),
           *row("s", sl, 262, 3, "asl", "−14", True, [7], "success")]
    steps = [
        step("Arithmetic shift right: every bit moves one place right, the last bit falls off, and the sign bit is copied into the empty top place. 11111001 → 11111100 = −4.",
             ("a", {"hidden": False}), ("al", {"hidden": False}), ("av", {"hidden": False})),
        step("−7 ÷ 2 = −3.5, and the shift gave −4: an arithmetic right shift divides by 2 and rounds down (towards −∞), not towards zero.",
             ("av", {"text": "−4 = ⌊−3.5⌋"})),
        step("A logical shift right fills the top with 0 instead. 01111100 = 124: fine for unsigned numbers, wrong for negative ones.",
             ("l", {"hidden": False}), ("ll", {"hidden": False}), ("lv", {"hidden": False})),
        step("Shift left (arithmetic and logical are the same): a 0 enters at the right. 11110010 = −14 = 2 × (−7). It is exact because the top two bits of x were equal, so no significant bit was lost.",
             ("s", {"hidden": False}), ("sl", {"hidden": False}), ("sv", {"hidden": False})),
    ]
    return spec("Arithmetic and logical shifts", 560, 330,
                "The 8-bit pattern of −7, 11111001. Shifted copies will appear underneath.", els, steps, narrow=(360, 340))


# ── Lesson 5 ────────────────────────────────────────────────────────────────

@scene
def gray_reflect():
    g1, g2, g3 = nl.reflected_gray(1), nl.reflected_gray(2), nl.reflected_gray(3)
    assert g3 == [nl.gray_bits(i, 3) for i in range(8)]
    cw, ch = 64, 30
    els = [text("head", 280, 22, "Building Gray codes by reflection", anchor="middle", size=17, weight="bold")]
    cols = {1: 40, 2: 210, 3: 380}
    for w, lst in ((1, g1), (2, g2), (3, g3)):
        els.append(text(f"t{w}", cols[w] + cw / 2, 52, f"{w} bit{'s' if w > 1 else ''}", anchor="middle", size=15, tone="muted", hidden=w > 1))
        for i, c in enumerate(lst):
            els.append(box(f"c{w}_{i}", cols[w], 64 + i * ch, cw + (10 if w == 3 else 0), ch - 2, c, mono=True, size=16,
                           hidden=w > 1, tone="info" if (w > 1 and i >= len(lst) // 2) else "ink"))
    els.append({"id": "m2", "type": "line", "points": [[cols[2] - 10, 64 + 2 * ch - 1], [cols[2] + cw + 10, 64 + 2 * ch - 1]], "tone": "danger", "dashed": True, "hidden": True})
    els.append({"id": "m3", "type": "line", "points": [[cols[3] - 10, 64 + 4 * ch - 1], [cols[3] + cw + 20, 64 + 4 * ch - 1]], "tone": "danger", "dashed": True, "hidden": True})
    els.append(text("mirror", 300, 330, "", anchor="middle", size=15, tone="danger"))
    steps = [
        step("Start with the 1-bit Gray code: 0, 1. The two codes differ in one bit.", ),
        step("Copy the list, then append its mirror image (1, 0) underneath. Put 0 in front of the top half and 1 in front of the bottom half: 00, 01, 11, 10.",
             ("t2", {"hidden": False}), *[(f"c2_{i}", {"hidden": False}) for i in range(4)], ("m2", {"hidden": False}),
             ("mirror", {"text": "dashed line = mirror"})),
        step("Do it again: the 2-bit list, then its mirror, with prefixes 0 and 1. The result is the 3-bit reflected Gray code: 000 001 011 010 110 111 101 100.",
             ("t3", {"hidden": False}), *[(f"c3_{i}", {"hidden": False}) for i in range(8)], ("m3", {"hidden": False})),
        step("Across the mirror line the two neighbours are the same code with only the new front bit changed (010 → 110). And the last code 100 differs from the first 000 in one bit too, so the list wraps round.",
             ("c3_3", {"fill": "warning"}), ("c3_4", {"fill": "warning"}), ("c3_0", {"fill": "success"}), ("c3_7", {"fill": "success"})),
    ]
    steps[0] = {"caption": steps[0]["caption"], "patches": [{"id": "c1_0", "set": {"fill": "subject"}}, {"id": "c1_1", "set": {"fill": "subject"}}]}
    return spec("Reflected Gray code, built by mirroring", 560, 340,
                "The 1-bit Gray code, 0 and 1. Longer codes will be built to its right, each from the one before.", els, steps)


@scene
def gray_xor_ladder():
    b = "1011"
    g = nl.gray_bits(int(b, 2), 4)
    assert g == "1110"
    gb = "101100"
    bb = nl.to_base(nl.gray_inv(int(gb, 2)), 2, 6)
    assert bb == "110111"
    cell, x0 = 56, 140
    els = [text("head", 280, 22, "Binary → Gray: XOR each bit with its left neighbour", anchor="middle", size=17, weight="bold"),
           {"id": "b", "type": "bits", "x": x0, "y": 52, "bits": b, "cell": cell},
           text("bl", x0 - 12, 80, "binary", anchor="end", size=15, tone="muted"),
           {"id": "g", "type": "bits", "x": x0, "y": 172, "bits": "????", "cell": cell},
           text("gl", x0 - 12, 200, "Gray", anchor="end", size=15, tone="muted")]
    els.append(arrow("a0", [x0 + cell / 2, 112], [x0 + cell / 2, 168], tone="subject", hidden=True))
    for i in range(1, 4):
        els.append(text(f"x{i}", x0 + cell * i, 140, "⊕", anchor="middle", size=24, tone="subject", hidden=True))
    els.append(text("note", 280, 262, "", anchor="middle", size=16, mono=True))
    steps = [step("The first Gray bit is the first binary bit, copied: 1.", ("a0", {"hidden": False}), ("g", {"bits": "1???", "highlight": [0]}), ("b", {"highlight": [0]}))]
    for i in range(1, 4):
        cur = g[:i + 1] + "?" * (3 - i)
        steps.append(step(
            f"The {ordinal(i)} Gray bit (from the left) = {ordinal(i - 1)} binary bit ⊕ {ordinal(i)} binary bit = {b[i - 1]} ⊕ {b[i]} = {g[i]}. (⊕ gives 1 exactly when the two bits differ.)",
            (f"x{i}", {"hidden": False}), ("b", {"highlight": [i - 1, i]}), ("g", {"bits": cur, "highlight": [i]})))
    steps.append(step("So binary 1011 (eleven) has Gray code 1110. In one line: Gray = b ⊕ (b shifted right by 1).",
                      ("b", {"highlight": []}), ("g", {"highlight": []}), ("note", {"text": "1011 ⊕ 0101 = 1110"})))
    steps.append(step("Going back, each binary bit is the XOR of all Gray bits from the left down to it, a running XOR: Gray 101100 gives binary 1, 1, 0, 1, 1, 1 = 110111.",
                      ("note", {"text": "Gray 101100 → running XOR → 110111"})))
    assert int(b, 2) ^ (int(b, 2) >> 1) == int(g, 2)
    return spec("The XOR ladder between binary and Gray", 560, 290,
                "The binary number 1011 on top and an empty Gray row underneath.", els, steps)


@scene
def gray_wheel():
    cx, cy = 250, 260
    rings = [(60, 110), (110, 160), (160, 210)]   # inner ring = MSB, outer ring = LSB
    els = [text("head", 250, 22, "A 3-bit Gray-coded rotary disc", anchor="middle", size=17, weight="bold")]
    for k in range(8):
        code = nl.gray_bits(k, 3)
        for bit, (r0, r) in enumerate(rings):
            if code[bit] == "1":
                els.append({"id": f"s{k}_{bit}", "type": "arc", "cx": cx, "cy": cy, "r": r, "r0": r0, "start": 45 * k, "end": 45 * (k + 1),
                            "fill": "subject", "emphasis": "strong", "tone": "ink"})
            else:
                els.append({"id": f"s{k}_{bit}", "type": "arc", "cx": cx, "cy": cy, "r": r, "r0": r0, "start": 45 * k, "end": 45 * (k + 1), "tone": "muted"})
        x, y = polar(cx, cy, 228, 45 * k + 22.5)
        els.append(text(f"l{k}", x, y, code, anchor="middle", size=15, mono=True))
    els.append(text("key", 250, 492, "inner ring = first bit, outer ring = last bit; shaded = 1", anchor="middle", size=15, tone="muted"))
    for k in range(8):
        assert nl.hamming_distance(nl.gray_bits(k, 3), nl.gray_bits((k + 1) % 8, 3)) == 1
    return spec("Rotary encoder disc in Gray code", 500, 510,
                "A disc cut into 8 sectors and 3 rings. Reading clockwise from the top, the sectors are coded 000, 001, 011, 010, 110, 111, 101, 100. At every boundary between neighbouring sectors only one ring changes between clear and shaded, so a sensor sitting on a boundary can misread at most one bit and is never more than one position wrong.",
                els, [])


@scene
def hamming_74_venn():
    d = "1011"
    w = nl.hamming74_encode(d)
    bad = nl.flip(w, 6)
    syn, (s4, s2, s1) = nl.hamming74_syndrome(bad)
    assert w == "0110011" and syn == 6 and (s4, s2, s1) == (1, 1, 0)
    C = {"p1": (210, 150), "p2": (330, 150), "p4": (270, 250)}
    R = 100
    K = 0.66  # phone: the same picture, scaled about its centre

    def tx(x):
        return round(180 + (x - 270) * K, 1)

    def ty(y):
        return round(46 + (y - 50) * K, 1)
    els = [N(text("head", 270, 22, "Hamming (7,4): three parity circles", anchor="middle", size=17, weight="bold"), x=180, y=22, size=16)]
    for name, (x, y) in C.items():
        els.append(N({"id": name, "type": "circle", "cx": x, "cy": y, "r": R, "tone": "info"}, cx=tx(x), cy=ty(y), r=round(R * K, 1)))
    els += [N(text("lp1", 120, 70, "circle 1", size=15, tone="info"), x=14, y=ty(70), size=13),
            N(text("lp2", 380, 70, "circle 2", size=15, tone="info"), x=346, y=ty(70), anchor="end", size=13),
            N(text("lp4", 300, 368, "circle 4", size=15, tone="info"), x=tx(300) + 30, y=ty(368) + 4, size=13)]
    pos = {7: (270, 192), 3: (270, 110), 5: (220, 228), 6: (320, 228), 1: (160, 130), 2: (380, 130), 4: (270, 302)}
    for p, (x, y) in pos.items():
        els.append(N(box(f"b{p}", x - 22, y - 16, 44, 32, "?" if p in (1, 2, 4) else w[p - 1], mono=True, size=17,
                         tone="ink" if p in (3, 5, 6, 7) else "muted"), x=tx(x) - 16, y=ty(y) - 13, w=32, h=26, size=15))
        els.append(N(text(f"n{p}", x, y + 26, f"pos {p}", anchor="middle", size=12, tone="muted"), x=tx(x), y=ty(y) + 21, size=11))
    els.append(N(text("info", 270, 400, "data 1011 in positions 3, 5, 6, 7", anchor="middle", size=16, mono=True), x=180, y=ty(400) + 12, size=14))
    steps = [
        step("Each parity bit makes its circle hold an even number of 1s. Circle 1 holds positions 3, 5, 7 = 1, 0, 1: two 1s already, so p1 = 0.",
             ("b1", {"label": w[0], "tone": "success"}), ("p1", {"fill": "info"})),
        step("Circle 2 holds positions 3, 6, 7 = 1, 1, 1: three 1s, so p2 = 1 to make four.",
             ("p1", {"fill": "none"}), ("b2", {"label": w[1], "tone": "success"}), ("p2", {"fill": "info"})),
        step("Circle 4 holds positions 5, 6, 7 = 0, 1, 1: two 1s, so p4 = 0. The codeword (positions 1–7) is 0110011.",
             ("p2", {"fill": "none"}), ("b4", {"label": w[3], "tone": "success"}), ("p4", {"fill": "info"}), ("info", {"text": "sent: 0110011"})),
        step("Noise flips position 6 (1 → 0). The received word is 0110001.",
             ("p4", {"fill": "none"}), ("b6", {"label": bad[5], "tone": "danger", "fill": "danger"}), ("info", {"text": "received: 0110001"})),
        step("Recount each circle. Circle 1 is still even (it does not contain position 6). Circles 2 and 4 are now odd: they fail.",
             ("p2", {"tone": "danger", "fill": "danger"}), ("p4", {"tone": "danger", "fill": "danger"}), ("p1", {"tone": "success"})),
        step("Add the numbers of the failing circles: 2 + 4 = 6. The only position inside circles 2 and 4 but outside circle 1 is 6, so flip it back. Syndrome 6, corrected word 0110011.",
             ("b6", {"label": w[5], "tone": "success", "fill": "success"}), ("info", {"text": "syndrome = 4·1 + 2·1 + 1·0 = 6 → fix position 6"})),
    ]
    return spec("Hamming (7,4) as three overlapping parity circles", 540, 420,
                "Three overlapping circles named 1, 2 and 4. The seven regions hold bit positions 1 to 7: position 7 is in all three circles, 3 in circles 1 and 2, 5 in circles 1 and 4, 6 in circles 2 and 4, and 1, 2, 4 each in one circle only. The data bits 1, 0, 1, 1 sit in positions 3, 5, 6, 7.",
                els, steps, narrow=(360, 340))


@scene
def bcd_vs_binary():
    n = 59
    bcd = nl.bcd(n).replace(" ", "")
    bn = nl.to_base(n, 2)
    assert bcd == "01011001" and bn == "111011" and int(bcd, 2) == 89
    # Phone: each row's name above it, narrower cells, the binary row right-aligned under the BCD one.
    nc, nx = 36, 36
    els = [N(text("head", 280, 22, "59 in BCD and in pure binary", anchor="middle", size=17, weight="bold"), x=180, y=22, size=16),
           N(text("t1", 30, 66, "BCD (8 bits)", size=15, tone="muted"), x=nx, y=56, size=14),
           N({"id": "bcd", "type": "bits", "x": 150, "y": 46, "bits": bcd, "cell": 44, "below": ["8", "4", "2", "1", "8", "4", "2", "1"]}, x=nx, y=70, cell=nc),
           N(text("d5", 150 + 88, 126, "digit 5", anchor="middle", size=15, tone="subject"), x=nx + 2 * nc, y=144, size=14),
           N(text("d9", 150 + 264, 126, "digit 9", anchor="middle", size=15, tone="subject"), x=nx + 6 * nc, y=144, size=14),
           N(text("t2", 30, 176, "binary (6 bits)", size=15, tone="muted"), x=nx, y=184, size=14),
           N({"id": "bin", "type": "bits", "x": 238, "y": 156, "bits": bn, "cell": 44, "below": ["32", "16", "8", "4", "2", "1"]}, x=nx + 2 * nc, y=198, cell=nc),
           N(text("note", 280, 250, "read as binary, the BCD pattern 0101 1001 would be 89, not 59", anchor="middle", size=15, tone="danger"), x=180, y=282, size=14)]
    return spec("BCD versus binary", 560, 270,
                "Top: 59 in BCD, two 4-bit groups 0101 (5) and 1001 (9), each with weights 8 4 2 1. Bottom: 59 in pure binary, 111011, six bits with weights 32 to 1. BCD spends 8 bits where binary needs 6, and reading the BCD pattern as plain binary gives 89.",
                els, [], narrow=(360, 310))


@scene
def code_tables():
    rows = [["digit", "8421", "XS-3", "2421", "Gray"]]
    for d in range(10):
        rows.append([str(d), nl.to_base(d, 2, 4), nl.to_base(d + 3, 2, 4), nl.WEIGHTED_2421[d], nl.gray_bits(d, 4)])
    assert rows[10] == ["9", "1001", "1100", "1111", "1101"]
    els = [{"id": "t", "type": "table", "x": 30, "y": 10, "cellW": 100, "cellH": 30, "rows": rows, "header": True, "mono": True}]
    return spec("Decimal digits in four codes", 560, 350,
                "A table of the digits 0 to 9 in 8421 BCD, excess-3, 2421 and 4-bit Gray code. For example 5 is 0101 in BCD, 1000 in excess-3, 1011 in 2421 and 0111 in Gray; 9 is 1001, 1100, 1111 and 1101.",
                els, [])


@scene
def bcd_pack():
    n = 59
    digits = [int(c) for c in str(n)]
    nibbles = [nl.to_base(d, 2, 4) for d in digits]
    packed = "".join(nibbles)
    assert packed == "01011001" and nl.bcd(n).replace(" ", "") == packed
    cell, x0 = 44, 150
    # Phone: narrower cells, the 16 patterns in four rows of four, each line of text on its own.
    nc, nx0 = 34, 82
    els = [N(text("head", 280, 22, "Packing 59 into BCD, one digit per 4-bit box", anchor="middle", size=17, weight="bold"), x=180, y=30, size=15)]
    for i, d in enumerate(digits):
        els.append(N(box(f"d{i}", x0 + i * 4 * cell + 30, 52, 60, 40, str(d), size=24, hidden=True), x=nx0 + i * 4 * nc + 40, y=60, w=56, h=38, size=22))
        els.append(arrow(f"da{i}", f"d{i}", f"n{i}", tone="subject", hidden=True))
    for i in range(2):
        els.append(N({"id": f"n{i}", "type": "bits", "x": x0 + i * 4 * cell, "y": 140, "bits": "????", "cell": cell, "below": ["8", "4", "2", "1"]}, x=nx0 + i * 4 * nc, y=136, cell=nc))
    els.append(N(text("dec", x0 - 12, 78, "decimal", anchor="end", size=15, tone="muted", hidden=True), x=nx0 + 32, y=79, size=13))
    els.append(N(text("bcdl", x0 - 12, 168, "BCD", anchor="end", size=15, tone="muted", hidden=True), x=nx0 - 8, y=153, size=13))
    els.append(N(text("note", 280, 226, "", anchor="middle", size=16, mono=True), x=180, y=214, size=13))
    # validity strip: all 16 nibbles in two rows of 8, 0-9 valid, 10-15 invalid
    vx, vw, vgap = 14, 52, 8
    nvw, nvgap = 76, 8
    els.append(N(text("vt", 255, 244, "All 16 four-bit patterns: which are valid BCD digits?", anchor="middle", size=16, tone="muted"), x=180, y=248, size=14))
    for p in range(16):
        valid = p <= 9
        row, col = divmod(p, 8)
        nrow, ncol = divmod(p, 4)
        els.append(N(box(f"v{p}", vx + col * (vw + vgap), 258 + row * 40, vw, 32, nl.to_base(p, 2, 4), mono=True, size=22,
                         tone="ink" if valid else "muted", fill="none" if valid else "danger", hidden=True),
                     x=14 + ncol * (nvw + nvgap), y=280 + nrow * 38, w=nvw, h=30, size=17))
    steps = [
        step("The decimal number 59 has two digits: 5 and 9.", ("d0", {"hidden": False}), ("d1", {"hidden": False}), ("dec", {"hidden": False})),
        step("Digit 5 goes into its own 4-bit box as 0101 (5 = 4 + 1), with weights 8 4 2 1 shown above each bit.",
             ("da0", {"hidden": False}), ("n0", {"bits": nibbles[0], "highlight": [0, 1, 2, 3]}), ("bcdl", {"hidden": False})),
        step("Digit 9 goes into the next box as 1001 (9 = 8 + 1). The packed BCD word is 0101 1001 — read as binary it would be 89, not 59.",
             ("da1", {"hidden": False}), ("n1", {"bits": nibbles[1], "highlight": [0, 1, 2, 3]}),
             ("note", {"text": "BCD 0101 1001 ≠ binary 59 = 111011"})),
        step("Only the patterns 0000 to 1001 (values 0 to 9) are valid BCD digits. The six patterns 1010 to 1111 (10 to 15) are invalid: a real BCD number never contains them.",
             *[(f"v{p}", {"hidden": False, "fill": "none" if p <= 9 else "danger", "tone": "ink" if p <= 9 else "danger"}) for p in range(16)],
             ("note", {"text": "1010 … 1111 (10–15): invalid in BCD"})),
    ]
    return spec("Packing a decimal number into BCD nibbles", 560, 360,
                "The decimal number 59 will be packed into two 4-bit BCD boxes, one per digit. Below, all sixteen 4-bit patterns will be revealed and marked valid or invalid.",
                els, steps, narrow=(360, 440))


@scene
def xs3_complement():
    n = 27
    comp = 99 - n
    xs = nl.xs3(n).replace(" ", "")
    inv = nl.invert(xs)
    assert xs == "01011010" and inv == nl.xs3(comp).replace(" ", "") == "10100101" and comp == 72
    cell, x0 = 44, 140
    els = [text("head", 280, 24, "Excess-3: inverting the bits gives the 9's complement", anchor="middle", size=18, weight="bold")]
    els += [text("t1", 280, 62, f"decimal {n}, digit by digit in excess-3", anchor="middle", size=16, tone="muted"),
            {"id": "a", "type": "bits", "x": x0, "y": 76, "bits": xs, "cell": cell, "below": ["8", "4", "2", "1"] * 2},
            text("t2", 280, 160, "invert every bit", anchor="middle", size=16, tone="muted", hidden=True),
            {"id": "b", "type": "bits", "x": x0, "y": 192, "bits": "????????", "cell": cell, "below": ["8", "4", "2", "1"] * 2},
            text("note", 280, 282, "", anchor="middle", size=16, mono=True)]
    els.append(arrow("mid", [x0 - 30, 128], [x0 - 30, 184], tone="subject", hidden=True))
    steps = [
        step(f"{n}: digit 2 → 2 + 3 = 5 → 0101, digit 7 → 7 + 3 = 10 → 1010. The excess-3 word is 0101 1010.",
             ("a", {"highlight": [0, 1, 2, 3, 4, 5, 6, 7]}),),
        step("Invert every bit: 0101 1010 becomes 1010 0101. Because each digit d was stored as d + 3, its complement stores 15 − (d + 3) = 9 − d + 3: exactly the code of 9 − d.",
             ("mid", {"hidden": False}), ("t2", {"hidden": False}), ("b", {"bits": inv, "highlight": [0, 1, 2, 3, 4, 5, 6, 7], "tone": "subject"})),
        step(f"Read the inverted word as excess-3: 1010 = 7, 0101 = 2, so the number is 72 — exactly 99 − 27, the 9's complement. Bit inversion alone did decimal subtraction.",
             ("a", {"highlight": [], "tone": "muted"}), ("b", {"highlight": [], "tone": "success"}),
             ("note", {"text": "0101 1010 → invert → 1010 0101 = XS-3 of 72"})),
    ]
    return spec("Excess-3 9's complement by bit inversion", 560, 315,
                "The number 27 in excess-3, 0101 1010. Inverting the bits will be shown to give the excess-3 code of 72, the 9's complement of 27.",
                els, steps)


@scene
def parity_detect():
    data = "1101001"
    p = nl.parity_bit(data)
    w = data + p
    one = nl.flip(w, 2)
    two = nl.flip(nl.flip(w, 2), 5)
    assert w == "11010010" and w.count("1") % 2 == 0
    assert one.count("1") % 2 == 1 and two.count("1") % 2 == 0
    cell, x0 = 46, 120
    nc, nx0 = 38, 28  # phone: narrower cells, each row's name above it
    els = [text("head", 280, 22, "One parity bit: odd errors caught, even errors missed", anchor="middle", size=16, weight="bold", only="wide"),
           text("headn", 180, 22, "Odd errors caught, even missed", anchor="middle", size=16, weight="bold", only="narrow"),
           N({"id": "w", "type": "bits", "x": x0, "y": 60, "bits": w, "cell": cell}, x=nx0, y=70, cell=nc),
           N(text("wl", x0 - 12, 88, "sent", anchor="end", size=15, tone="muted"), x=nx0, y=58, anchor="start", size=14),
           N({"id": "r", "type": "bits", "x": x0, "y": 150, "bits": "????????", "cell": cell}, x=nx0, y=152, cell=nc),
           N(text("rl", x0 - 12, 178, "received", anchor="end", size=15, tone="muted"), x=nx0, y=140, anchor="start", size=14),
           N(text("verdict", 280, 232, "", anchor="middle", size=17, weight="bold"), x=180, y=232, size=15)]
    steps = [
        step(f"Data {data} has four 1s — already even — so the even-parity bit is {p}. The sent word is {w}: an even number of 1s overall.",
             ("w", {"highlight": [0, 1, 2, 3, 4, 5, 6, 7]}),),
        step(f"Noise flips one bit (position 2, the 1 that became 0). The received word {one} has three 1s — odd. The recount fails: an odd number of errors is DETECTED.",
             ("r", {"bits": one, "highlight": [1], "tone": "danger"}), ("w", {"tone": "muted"}),
             ("verdict", {"text": "1 error → odd count → DETECTED", "tone": "danger"})),
        step(f"Now two bits flip (positions 2 and 5). The received word {two} has four 1s again — even. The recount passes: an even number of errors is MISSED, and parity cannot say which bits moved.",
             ("r", {"bits": two, "highlight": [1, 4], "tone": "warning"}),
             ("verdict", {"text": "2 errors → even count → MISSED", "tone": "warning"})),
        step("So a single parity bit detects any odd number of flipped bits and no even number, and it can never correct: it does not know where the error is. Correction needs Hamming's extra parity bits.",
             ("r", {"highlight": [], "tone": "muted"}), ("verdict", {"text": "detect odd only — correct nothing", "tone": "info"})),
    ]
    return spec("Parity detects odd errors, misses even ones", 560, 270,
                "A sent 8-bit word with even parity, 11010010. One flipped bit will be shown to be caught, then two flipped bits to be missed.",
                els, steps, narrow=(360, 260))


# ── Writer ──────────────────────────────────────────────────────────────────

def build_all():
    return {name: fn() for name, fn in SPECS.items()}


def dump(s):
    return json.dumps(s, ensure_ascii=False, indent=1) + "\n"


if __name__ == "__main__":
    VIZ_DIR.mkdir(parents=True, exist_ok=True)
    for name, s in build_all().items():
        (VIZ_DIR / f"{name}.json").write_text(dump(s))
        print(f"wrote viz/{name}.json ({len(s['steps'])} steps)")
