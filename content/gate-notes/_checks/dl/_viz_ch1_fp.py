"""Generator for the floating-point Viz scenes of Digital Logic Chapter 1 (lessons 5–7).

Every number in a caption, label or bit row is computed here with fplib (exact IEEE-style
arithmetic), so the scenes cannot drift from the checked maths. Each scene has a wide canvas
and a `narrow` canvas for phones (the Viz engine's layout extension): wide bit rows are split
into stacked fields, and long labels get shorter narrow-only twins.

    python3 content/gate-notes/_checks/dl/_viz_ch1_fp.py      # write the JSON files
    python3 content/gate-notes/_checks/dl/viz_ch1_fp.py       # (check) files == generator output
"""
import json
import pathlib
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import fplib as fp  # noqa: E402

VIZ_DIR = pathlib.Path(__file__).resolve().parents[2] / "dl" / "viz"
SPECS = {}


def scene(fn):
    SPECS[fn.__name__.replace("_", "-")] = fn
    return fn


def spec(title, wide, narrow, intro, elements, steps):
    return {"version": 1, "title": title, "width": wide[0], "height": wide[1],
            "narrow": {"width": narrow[0], "height": narrow[1]}, "intro": intro,
            "elements": elements, "steps": steps}


def step(caption, *patches):
    return {"caption": caption, "patches": [{"id": i, "set": s} for i, s in patches]}


def el(id, type, n=None, **kw):
    """An element; `n` is its narrow-layout geometry override (dict) or the string 'wide'/'narrow' for `only`."""
    e = {"id": id, "type": type, **kw}
    if isinstance(n, dict):
        e["narrow"] = n
    elif n in ("wide", "narrow"):
        e["only"] = n
    return e


def text(id, x, y, t, n=None, **kw):
    return el(id, "text", n, x=x, y=y, text=t, **kw)


def box(id, x, y, w, h, label=None, n=None, **kw):
    e = el(id, "box", n, x=x, y=y, w=w, h=h, **kw)
    if label is not None:
        e["label"] = label
    return e


def bits(id, x, y, b, cell, n=None, **kw):
    return el(id, "bits", n, x=x, y=y, bits=b, cell=cell, **kw)


def line(id, pts, n=None, **kw):
    return el(id, "line", n, points=pts, **kw)


def heads(wide_text, narrow_text, W, NW=360, size=17, nsize=15, y=24):
    """A bold title, with a shorter twin for the narrow canvas."""
    return [text("head", W / 2, y, wide_text, "wide", anchor="middle", size=size, weight="bold"),
            text("headn", NW / 2, y, narrow_text, "narrow", anchor="middle", size=nsize, weight="bold")]


def frac_str(x):
    x = F(x)
    return str(x.numerator) if x.denominator == 1 else f"{x.numerator}/{x.denominator}"


# ── Lesson 5 ────────────────────────────────────────────────────────────────

@scene
def normalise_shift():
    raw, E0 = "0.0001011", 6
    v = F(int(raw[2:], 2), 2 ** 7) * 2 ** E0
    assert v == F(11, 2)
    M1, E1 = fp.normalise_fraction_form(v)
    M2, E2 = fp.normalise_hidden(v)
    assert (fp.frac_bits(M1, 7), E1) == ("1011000", 3) and (M2, E2) == (F(11, 8), 2) and fp.frac_bits(M2 - 1, 3) == "011"
    els = [
        *heads("Normalising 0.0001011 × 2⁶ (the value is 5.5)", "Normalising 0.0001011 × 2⁶", 640),
        bits("sig", 112, 84, raw, 46, {"x": 18, "y": 84, "cell": 36}, labels=[""] * 9),
        text("exp", 548, 107, f"× 2{fp_sup(E0)}", {"x": 180, "y": 152, "size": 22}, size=24, mono=True),
        text("val", 320, 176, "value = 11/128 × 64 = 5.5", {"x": 180, "y": 196, "size": 16}, anchor="middle", size=17, tone="muted"),
        box("form", 150, 214, 340, 44, "not normalised: three 0s after the point", {"x": 20, "y": 226, "w": 320, "h": 44, "size": 15}, size=16),
    ]
    steps = [
        step("Find the first 1. It sits in the 4th place after the point, so the significand starts with three wasted zeros.",
             ("sig", {"highlight": [5]})),
        step(f"Fraction form (0.1…): shift the significand 3 places left, so the first 1 sits just after the point. "
             f"A left shift by 3 multiplies by 2³, so the exponent drops by 3: 0.1011 × 2{fp_sup(E1)}.",
             ("sig", {"bits": "0.1011000", "highlight": [2]}), ("exp", {"text": f"× 2{fp_sup(E1)}"}),
             ("val", {"text": "value = 11/16 × 8 = 5.5"}), ("form", {"label": "fraction form: ½ ≤ M < 1", "tone": "info", "fill": "info"})),
        step(f"Hidden-bit form (1.f): shift one more place, so the first 1 sits before the point. The exponent drops once more: "
             f"1.011 × 2{fp_sup(E2)}.",
             ("sig", {"bits": "1.0110000", "highlight": [0]}), ("exp", {"text": f"× 2{fp_sup(E2)}"}),
             ("val", {"text": "value = 11/8 × 4 = 5.5"}), ("form", {"label": "hidden-bit form: 1 ≤ M < 2", "tone": "subject", "fill": "subject"})),
        step("In the hidden-bit form the bit before the point is always 1, so it is not stored. The fraction field keeps only 011 (then zeros), "
             "and every shift kept the value at 5.5.",
             ("sig", {"highlight": [2, 3, 4]}), ("form", {"label": "stored fraction field: 011 000…", "tone": "success", "fill": "success"})),
    ]
    return spec("Normalising a significand: shift left, lower the exponent", (640, 280), (360, 290),
                "The significand 0.0001011 times 2 to the 6 is 5.5, but it starts with three zeros after the point, which waste precision.",
                els, steps)


def fp_sup(n):
    return str(n).translate(str.maketrans("0123456789-", "⁰¹²³⁴⁵⁶⁷⁸⁹⁻"))


@scene
def bias_order():
    rows = [["field", "unsigned", "2's comp", "excess-4", "excess-3"]]
    for p in range(8):
        tw = p - 8 if p >= 4 else p
        rows.append([f"{p:03b}", str(p), f"{tw:+d}" if tw else "0", f"{p - 4:+d}" if p != 4 else "0", f"{p - 3:+d}" if p != 3 else "0"])
    assert rows[4][2] == "+3" and rows[5][2] == "-4" and [r[3] for r in rows[1:]] == ["-4", "-3", "-2", "-1", "0", "+1", "+2", "+3"]
    els = [
        *heads("A 3-bit exponent field read in three codes", "One 3-bit field, three codes", 560, y=22),
        el("tab", "table", {"x": 2, "cellW": 71, "cellH": 28}, x=30, y=46, cellW=100, cellH=28, rows=rows, header=True, mono=True),
        text("note", 280, 318, "Unsigned order runs top to bottom.", {"x": 180, "y": 318, "size": 14}, anchor="middle", size=15, tone="muted"),
    ]
    steps = [
        step("The fields 000 … 111 are listed in unsigned order, top to bottom. A comparator that reads them as unsigned numbers puts each row above the one before it.",
             ("tab", {"highlight": [[r, 1] for r in range(1, 9)]})),
        step("Read as 2's complement, the order breaks between 011 (+3) and 100 (−4): the bigger field holds the smaller exponent. A float with exponent −1 (111) would compare above one with exponent +3 (011).",
             ("tab", {"highlight": [[4, 2], [5, 2], [8, 2]]}), ("note", {"text": "2's complement: +3 then −4 (order broken)", "tone": "danger"})),
        step("Excess-4 (bias 2³⁻¹ = 4) subtracts 4 from the unsigned value: −4, −3, …, +3. The exponents now rise exactly as the fields rise.",
             ("tab", {"highlight": [[r, 3] for r in range(1, 9)]}), ("note", {"text": "excess-4: order kept, range −4 … +3", "tone": "success"})),
        step("Excess-3 (bias 2³⁻¹ − 1, the IEEE choice) gives −3 … +4, also in order. IEEE then reserves the end fields 000 and 111 for zero, denormals, infinity and NaN.",
             ("tab", {"highlight": [[r, 4] for r in range(1, 9)]}), ("note", {"text": "excess-3: order kept, range −3 … +4", "tone": "success"})),
    ]
    return spec("Biased exponents keep the unsigned order", (560, 336), (360, 336),
                "Eight 3-bit exponent fields with their unsigned value, their 2's-complement value, and their value in excess-4 and excess-3.",
                els, steps)


@scene
def ulp_precision():
    f = 2
    vals = sorted({fp.decode(n, 4, f) for n in range(0, 0x3C) if fp.F(1, 2) <= fp.decode(n, 4, f) < 8})
    assert vals[:4] == [F(1, 2), F(5, 8), F(3, 4), F(7, 8)] and len(vals) == 16
    binades = [(F(1, 2), "1/8"), (F(1), "1/4"), (F(2), "1/2"), (F(4), "1")]
    for lo, g in binades:
        assert fp.ulp(lo, 4, f) == F(g)
    x0, sc, y = 40, 72, 120          # wide: 0 … 8 at 72 px per unit
    els = [*heads("A toy float with 2 fraction bits: 4 values in every binade", "4 values in every binade", 680),
           line("axis", [[x0, y], [x0 + 8 * sc + 8, y]], "wide", tone="muted")]
    for i, v in enumerate(vals + [F(8)]):
        X = x0 + float(v) * sc
        els.append(line(f"t{i}", [[X, y - 12], [X, y + 12]], "wide", tone="info"))
    for k in (0, 1, 2, 4, 8):
        els.append(text(f"l{k}", x0 + k * sc, y + 32, str(k), "wide", anchor="middle", size=18, mono=True, tone="muted"))
    els.append(text("l0half", x0 + 0.5 * sc, y + 32, "½", "wide", anchor="middle", size=18, mono=True, tone="muted"))
    gap_y = [y - 30, y - 30, y - 30, y - 30]
    for j, (lo, g) in enumerate(binades):
        cx = x0 + float(lo) * 1.5 * sc
        els.append(text(f"g{j}", cx, gap_y[j] - 6, f"gap {g}", "wide", anchor="middle", size=17, weight="bold", tone="subject", hidden=True))
    # Narrow: one row per binade, each stretched to the same width (same 4 ticks, different labels).
    for j, (lo, g) in enumerate(binades):
        ry = 78 + j * 64
        els.append(line(f"na{j}", [[40, ry], [320, ry]], "narrow", tone="muted"))
        for t in range(5):
            els.append(line(f"nt{j}_{t}", [[40 + 70 * t, ry - 10], [40 + 70 * t, ry + 10]], "narrow", tone="info"))
        els.append(text(f"nl{j}", 40, ry + 24, f"{frac_str(lo)} … {frac_str(2 * lo)}", "narrow", size=13, mono=True, tone="muted"))
        els.append(text(f"ng{j}", 320, ry + 24, f"gap {g}", "narrow", anchor="end", size=13, tone="subject", hidden=True))
    els.append(box("rel", 150, 196, 380, 40, "relative gap: gap ÷ start of binade", {"x": 20, "y": 334, "w": 320, "h": 40, "size": 14}, size=15))
    ticks = lambda lo: [i for i, v in enumerate(vals) if lo <= v < 2 * lo]
    steps = []
    order = [1, 2, 3, 0]
    for j in order:
        lo, g = binades[j]
        ids = ticks(lo)
        steps.append(step(
            f"Binade [{frac_str(lo)}, {frac_str(2 * lo)}): the exponent is fixed and the 2 fraction bits give 4 values, {', '.join(frac_str(vals[i]) for i in ids)}. "
            f"Neighbours are {g} apart: one ulp = 2^(E − 2) with E = {fp.floor_log2(lo)}.",
            *[(f"t{i}", {"tone": "subject"}) for i in ids], (f"g{j}", {"hidden": False}), (f"ng{j}", {"hidden": False}),
            *[(f"nt{j}_{t}", {"tone": "subject"}) for t in range(4)],
        ))
    steps.append(step("Every binade holds the same 4 values, so each step up doubles the gap: 1/8, 1/4, 1/2, 1. The largest gap is in the top binade.",
                      *[(f"t{i}", {"tone": "info"}) for i in range(len(vals))]))
    steps.append(step("Divide each gap by the start of its binade: (1/8)/(1/2) = (1/4)/1 = (1/2)/2 = 1/4 = 2⁻². The relative gap is the same everywhere: that is floating point's promise.",
                      ("rel", {"label": "relative gap = 2⁻² in every binade", "tone": "success", "fill": "success"})))
    return spec("The gap between neighbours doubles every binade", (680, 250), (360, 390),
                "Positive values of a toy floating-point format with a hidden bit and 2 fraction bits, from 1/2 up to 8, marked on a number line.",
                els, steps)


@scene
def encode_walk():
    # Encode −0.375 in a toy 8-bit format: 1 sign, 3 exponent bits (bias 3), 4 fraction bits, hidden bit.
    k, f = 3, 4
    v = F(-3, 8)
    n = fp.encode(v, k=k, f=f)
    s, e, fr = fp.split_fields(n, k, f)
    M, E = fp.normalise_hidden(-v)
    assert (s, e, fr) == ("1", "001", "1000") and n == 0x98 and fp.decode(n, k, f) == v
    assert fp.bias(k) == 3 and int(e, 2) - 3 == E == -2 and M == F(3, 2)
    els = [
        *heads("Encoding −0.375 in an 8-bit toy format (1+3+4, hidden bit)", "Encoding −0.375, toy 8-bit format", 640),
        text("v0", 60, 66, "value: −0.375 = −3/8", {"x": 24, "y": 56, "size": 15}, size=18, mono=True),
        bits("bin", 60, 104, "0.011", 44, {"x": 24, "y": 76, "cell": 38}, labels=[""] * 5),
        text("v1", 60, 146, "binary: 0.011 × 2⁰", {"x": 24, "y": 134, "size": 15}, size=18, mono=True),
        bits("norm", 60, 184, "1.100", 44, {"x": 24, "y": 154, "cell": 38}, labels=[""] * 5, hidden=True),
        text("v2", 60, 226, "normalised: 1.100 × 2⁻²", {"x": 24, "y": 212, "size": 15}, size=18, mono=True, hidden=True),
        bits("word", 60, 280, s + e + fr, 40, {"x": 24, "y": 256, "cell": 36}, labels=["31", "", "", "", "", "", "", "0"], hidden=True),
        text("fields", 60, 330, "s=1   e=001 (E=−2, bias 3)   f=1000", {"x": 24, "y": 310, "size": 13}, size=16, mono=True, hidden=True),
        box("hex", 470, 268, 130, 52, "0x98", {"x": 24, "y": 330, "w": 110, "h": 44, "size": 20}, mono=True, size=22, tone="success", hidden=True),
    ]
    steps = [
        step("Write the value in binary: −3/8 = −0.011₂. The sign bit is 1 because the value is negative.",
             ("v0", {"tone": "danger"})),
        step("Normalise to the hidden-bit form 1.f: 0.011 = 1.100 × 2⁻². The significand is 1.5 and the true exponent is −2.",
             ("bin", {"highlight": [4]}), ("norm", {"hidden": False}), ("v2", {"hidden": False})),
        step("Encode the exponent with the bias: stored e = E + bias = −2 + 3 = 1 = 001₂. The fraction field keeps the bits after the point: 1000.",
             ("fields", {"hidden": False})),
        step("Pack the fields in order — sign, exponent, fraction: 1 001 1000. As a byte that is 10011000₂ = 0x98.",
             ("word", {"hidden": False}), ("hex", {"hidden": False})),
        step("Decode to check: 0x98 → s=1, e=001 → E=1−3=−2, f=1000 → 1.100₂ × 2⁻² = 1.5/4 = 3/8, with the sign: −3/8 = −0.375 ✓.",
             ("word", {"tone": "success", "fill": "success"}), ("hex", {"fill": "success"})),
    ]
    return spec("Encoding a value field by field: −0.375 → 0x98", (640, 360), (360, 390),
                "The value −0.375 is converted to binary, normalised, and packed into the 8-bit toy format: 1 sign bit, 3 exponent bits (bias 3), 4 fraction bits with a hidden leading 1.",
                els, steps)


@scene
def range_ladder():
    # Toy format k=3 (bias 3), f=4, hidden bit: E runs −2..3, largest 15.5, smallest normal 1/4.
    k, f = 3, 4
    lo, hi = fp.smallest_normal(k, f), fp.largest(k, f)
    assert (lo, hi) == (F(1, 4), F(31, 2))
    g_lo, g_hi = fp.ulp(lo, k, f), fp.ulp(hi, k, f)
    assert (g_lo, g_hi) == (F(1, 64), F(1, 2))
    rows = [("smallest normal", lo, g_lo), ("1", F(1), fp.ulp(1, k, f)), ("largest", hi, g_hi)]
    els = [*heads("Range of the toy format: 1/4 to 15.5, gaps 1/64 to 1/2", "Range 1/4 … 15.5", 640)]
    y0 = 90
    for i, (name, v, g) in enumerate(rows):
        y = y0 + i * 64
        w = 40 + 24 * float(v)
        els.append(text(f"nm{i}", 30, y + 24, name, {"x": 24, "y": y + 24, "size": 14}, size=16, tone="muted"))
        els.append(box(f"bar{i}", 170, y, w, 34, "", {"x": 130, "y": y, "w": min(300, 40 + 60 * float(v)), "h": 34}, fill="subject" if i == 2 else "info", tone="ink"))
        els.append(text(f"vl{i}", 180 + w, y + 24, frac_str(v), {"x": 140 + min(300, 40 + 60 * float(v)), "y": y + 24, "size": 15}, size=17, mono=True))
        els.append(text(f"gp{i}", 30, y + 56, f"gap here = {frac_str(g)}", {"x": 24, "y": y + 56, "size": 14}, size=15, tone="subject", hidden=(i == 0)))
    els.append(box("sum", 150, y0 + 3 * 64 + 10, 340, 44, "", {"x": 20, "y": y0 + 3 * 64 + 10, "w": 320, "h": 44, "size": 15}, size=16, hidden=True))
    steps = [
        step(f"The smallest normal value has the smallest exponent, E = −2 (field 001, bias 3), and significand 1.0000: 1 × 2⁻² = {frac_str(lo)}.",
             ("gp0", {"hidden": False})),
        step(f"At 1 the exponent is 0 and the gap is 2^(0−4) = {frac_str(fp.ulp(1, k, f))}: the 4 fraction bits give 16 values per binade."),
        step(f"The largest value has the largest exponent, E = +3 (field 110), and the all-ones fraction: (2 − 2⁻⁴) × 2³ = {frac_str(hi)}. Its gap is 2^(3−4) = {frac_str(g_hi)}.",
             ("gp2", {"hidden": False})),
        step(f"So the same 8 bits cover {frac_str(lo)} to {frac_str(hi)} — a ratio of {frac_str(hi/lo)} — while the gap grows from {frac_str(g_lo)} to {frac_str(g_hi)}, a factor {frac_str(g_hi/g_lo)}. Range and precision trade off inside one word.",
             ("sum", {"hidden": False, "label": f"ratio largest/smallest = {frac_str(hi/lo)}; gap ×{frac_str(g_hi/g_lo)}", "tone": "success", "fill": "success"})),
    ]
    return spec("The range of a toy 8-bit float: smallest to largest, and the gap at each end", (640, 330), (360, 340),
                "Three bars on one scale: the smallest normal value, 1, and the largest value of the toy format (3 exponent bits, bias 3, 4 fraction bits, hidden bit), with the gap between neighbours at each.",
                els, steps)


@scene
def base16_normalise():
    # Normalise 0.00AB₁₆ × 16² (= 171/256) in base 16: two hex-digit shifts, exponent 2 → 0.
    v = F(0xAB, 16 ** 4) * 16 ** 2
    M, E = fp.normalise_fraction_form(v, base=16)
    assert v == F(171, 256) and M == F(171, 256) and E == 0 and fp.frac_bits(M, 8) == "10101011"
    raw = "0.00AB"
    els = [
        *heads("Normalising in base 16: 0.00AB₁₆ × 16²", "Base-16 normalise: 0.00AB × 16²", 640),
        bits("sig", 92, 90, raw, 52, {"x": 30, "y": 90, "cell": 40}, labels=[""] * 6),
        text("exp", 420, 113, "× 16²", {"x": 278, "y": 113, "size": 18}, size=22, mono=True),
        text("val", 320, 170, "value = 171/65536 × 256 = 171/256 ≈ 0.668", {"x": 180, "y": 170, "size": 15}, anchor="middle", size=17, tone="muted"),
        box("form", 150, 210, 340, 44, "not normalised: first hex digit is 0", {"x": 20, "y": 210, "w": 320, "h": 44, "size": 15}, size=16),
        bits("sig2", 92, 260, "0.AB00", 52, {"x": 30, "y": 260, "cell": 40}, labels=[""] * 6, hidden=True),
        text("exp2", 420, 283, "× 16⁰", {"x": 278, "y": 283, "size": 18}, size=22, mono=True, hidden=True),
    ]
    steps = [
        step("In base 16 normalisation is about the first hex digit, not the first bit: 0.00AB starts with two zero hex digits, which waste 8 bit positions.",
             ("sig", {"highlight": [2, 3]}), ("form", {"tone": "warning", "fill": "warning"})),
        step("Shift the significand two hex digits (8 bits) left: 0.00AB → 0.AB00. Each hex-digit shift multiplies by 16, so the exponent drops by 2: 16² → 16⁰.",
             ("sig2", {"hidden": False, "highlight": [2]}), ("exp2", {"hidden": False}), ("exp", {"tone": "muted"}),
             ("form", {"label": "two hex-digit shifts: exponent 2 → 0", "tone": "info", "fill": "info"})),
        step(f"Check exactly: 0.AB00₁₆ × 16⁰ = {frac_str(M)} = {frac_str(v)} ✓. The first hex digit is now A ≠ 0, so 1/16 ≤ M < 1: normalised. In base 16 the stored fraction may still start with up to three 0 bits (A = 1010 starts with one), which is why base-16 formats guarantee fewer bits of precision.",
             ("sig2", {"highlight": [2]}), ("form", {"label": f"normalised: 0.AB × 16⁰, value {frac_str(v)} ✓", "tone": "success", "fill": "success"})),
    ]
    return spec("Base-16 normalisation: shift by hex digits, not bits", (640, 320), (360, 320),
                "The significand 0.00AB in base 16 times 16 squared equals 171/256. The first hex digit is 0, so the value is not normalised; shifting by two hex digits fixes it and lowers the exponent by two.",
                els, steps)


# ── Lesson 6 ────────────────────────────────────────────────────────────────

def idx_labels(n, first, marks):
    """Bit-index labels for a field: only the indexes in `marks` are shown."""
    return [str(first - i) if (first - i) in marks else "" for i in range(n)]


@scene
def ieee_layout():
    v = F(-27, 4)
    n = fp.encode(v)
    s, e, f = fp.split_fields(n)
    assert (fp.hexs(n), s, e, f[:4]) == ("C0D80000", "1", "10000001", "1011") and int(e, 2) - 127 == 2
    d = fp.encode(v, *fp.DOUBLE)
    assert fp.hexs(d, 64) == "C01B000000000000" and fp.split_fields(d, *fp.DOUBLE)[1] == "10000000001"
    allbits = s + e + f
    c, x0 = 50, 20
    els = [*heads("IEEE-754 layouts: −6.75 in single, then in double", "IEEE-754: −6.75", 560),
           text("sgl", x0, 48, "single precision: 32 bits", {"x": 12, "y": 44, "size": 15}, size=20, tone="muted")]
    for r in range(4):
        row = allbits[r * 8:(r + 1) * 8]
        for i, b in enumerate(row):
            tone = "danger" if r == 0 and i == 0 else ("info" if r == 0 else "success")
            els.append(box(f"c{r}_{i}", x0 + i * c, 84 + r * 62, c - 4, 50, b, mono=True, size=24, tone=tone))
    els += [text("i31", x0 + c / 2, 74, "31", anchor="middle", size=22, mono=True, tone="muted"),
            text("i30", x0 + c + c / 2, 74, "30", anchor="middle", size=22, mono=True, tone="muted"),
            text("i23", x0 + 8 * c + c / 2 - 25, 74, "23", anchor="middle", size=22, mono=True, tone="muted"),
            text("i22", x0 + 9 * c - 25, 136, "22", anchor="middle", size=22, mono=True, tone="muted"),
            text("i0", x0 + 8 * c - 25, 74 + 3 * 62, "0", anchor="middle", size=22, mono=True, tone="muted"),
            text("tsg", x0 + c / 2, 352, "s", anchor="middle", size=20, tone="danger"),
            text("tex", x0 + 6 * c, 352, "e: 8 bits, bias 127", anchor="middle", size=20, tone="info"),
            text("tfr", 280, 384, "fraction f: 23 bits (hidden 1 not stored)", {"x": 180, "y": 380, "size": 14}, anchor="middle", size=20, tone="success"),
            text("val", 280, 420, "value = −1.1011₂ × 2^(129 − 127) = −6.75", {"x": 180, "y": 416, "size": 14}, anchor="middle", size=21, mono=True, hidden=True),
            text("dbl", x0, 456, "double precision: 64 bits", {"x": 12, "y": 452, "size": 15}, size=20, tone="muted", hidden=True),
            box("dsg", x0, 474, 26, 44, None, {"x": 12, "y": 470, "w": 20, "h": 40}, fill="danger", hidden=True),
            box("dex", x0 + 30, 474, 190, 44, "e: 11 bits", {"x": 36, "y": 470, "w": 150, "h": 40, "size": 15}, fill="info", size=20, hidden=True),
            box("dfr", x0 + 224, 474, 316, 44, "f: 52 bits", {"x": 190, "y": 470, "w": 158, "h": 40, "size": 15}, fill="success", size=20, hidden=True),
            text("dv1", 280, 542, "bias 1023: e = 2 + 1023 = 1025", {"x": 180, "y": 538, "size": 14}, anchor="middle", size=20, mono=True, hidden=True),
            text("dv2", 280, 574, "−6.75 = 0xC01B000000000000", {"x": 180, "y": 568, "size": 15}, anchor="middle", size=22, mono=True, hidden=True, tone="success"),
            ]
    steps = [
        step("The sign bit (bit 31) comes first. It is 1, so the number is negative. The significand is stored as a magnitude: sign-magnitude, not 2's complement.",
             ("c0_0", {"fill": "danger"})),
        step(f"Bits 30–23 hold the biased exponent e = {e} = {int(e, 2)}. Subtracting the bias 127 gives the true exponent E = 2.",
             ("c0_0", {"fill": "none"}), *[(f"c0_{i}", {"fill": "info"}) for i in range(1, 8)]),
        step("Bits 22–0 hold the fraction f = 1011 followed by zeros. The leading 1 of the significand is hidden, so the significand is 1.1011₂ = 1.6875.",
             *[(f"c0_{i}", {"fill": "none"}) for i in range(1, 8)], ("c1_0", {"fill": "success"}), ("c1_1", {"fill": "success"}), ("c1_2", {"fill": "success"}), ("c1_3", {"fill": "success"})),
        step("Put it together: (−1)¹ × 1.1011₂ × 2² = −110.11₂ = −6.75. In hex the word is 0xC0D80000.",
             ("val", {"hidden": False})),
        step("Double precision keeps the same three fields, only wider: 1 sign bit, an 11-bit exponent with bias 1023, and a 52-bit fraction.",
             ("dbl", {"hidden": False}), ("dsg", {"hidden": False}), ("dex", {"hidden": False}), ("dfr", {"hidden": False})),
        step("The same −6.75 as a double: the true exponent is still 2, so e = 1025; the fraction 1011 is padded with 48 zeros. The word is 0xC01B000000000000.",
             ("dv1", {"hidden": False}), ("dv2", {"hidden": False})),
    ]
    return spec("IEEE-754 single and double layouts", (560, 600), (360, 610),
                "The 32 bits of −6.75 in single precision in four rows of eight cells, coloured by field.",
                els, steps)


@scene
def ieee_encode():
    v = F(109, 8)
    n = fp.encode(v)
    s, e, f = fp.split_fields(n)
    assert fp.hexs(n) == "415A0000" and fp.binary(v, 3) == "1101.101" and fp.normalise_hidden(v) == (F(109, 64), 3)
    assert fp.frac_bits(F(5, 8), 3) == "101" and e == "10000010" and f.startswith("101101") and f[6:] == "0" * 17
    lines = [
        ("l1", "sign: + so s = 0"),
        ("l2", "13 = 1101₂ (repeated division by 2)"),
        ("l3", "0.625 = 0.101₂ (doubling: 1.25, 0.5, 1.0)"),
        ("l4", "13.625 = 1101.101₂ = 1.101101₂ × 2³"),
        ("l5", "e = 3 + 127 = 130 = 1000 0010₂"),
        ("l6", "f = 101101, then 17 zeros"),
    ]
    els = [*heads("Encoding 13.625 in single precision", "Encode 13.625 (single)", 560)]
    for i, (id, t) in enumerate(lines):
        els.append(text(id, 20, 56 + 30 * i, t, {"x": 12, "y": 50 + 25 * i, "size": 13}, size=20, mono=True, hidden=True))
    allbits = s + e + f
    c, x0 = 50, 20
    nc = 40  # phone: smaller cells, everything on one screen
    els.append(text("framet", x0, 258, "the 32-bit word:  sign | exponent | fraction", {"x": 20, "y": 210, "size": 13}, size=20, tone="muted"))
    for r in range(4):
        row = allbits[r * 8:(r + 1) * 8]
        for i, b in enumerate(row):
            els.append(box(f"w{r}_{i}", x0 + i * c, 276 + r * 62, c - 4, 50, b, {"x": 20 + i * nc, "y": 224 + r * 46, "w": nc - 4, "h": 40, "size": 20}, mono=True, size=24, hidden=True))
    els += [text("hex", 280, 540, "0100 0001 0101 1010 0000 … 0000 = 0x415A0000", {"x": 180, "y": 430, "size": 13}, anchor="middle", size=20, mono=True, hidden=True, tone="success"),
            text("chk", 280, 572, "check: +1.703125 × 2³ = 13.625", {"x": 180, "y": 476, "size": 13}, anchor="middle", size=20, tone="muted", hidden=True)]
    steps = [
        step("Step 1, the sign: 13.625 is positive, so the sign bit is 0.", ("l1", {"hidden": False})),
        step("Step 2, the integer part in binary: 13 = 8 + 4 + 1 = 1101₂.", ("l2", {"hidden": False})),
        step("Step 3, the fraction part by repeated doubling: 0.625 × 2 = 1.25 (bit 1), 0.25 × 2 = 0.5 (bit 0), 0.5 × 2 = 1.0 (bit 1). So 0.625 = 0.101₂, and it terminates.",
             ("l3", {"hidden": False})),
        step("Step 4, normalise: move the point 3 places left so exactly one 1 is before it. 1101.101₂ = 1.101101₂ × 2³.", ("l4", {"hidden": False})),
        step("Step 5, bias the exponent: e = 3 + 127 = 130 = 10000010₂.", ("l5", {"hidden": False})),
        step("Step 6, the fraction field holds the bits after the point (the leading 1 is hidden): 101101, padded with 17 zeros to 23 bits.", ("l6", {"hidden": False})),
        step("Step 7, assemble sign | exponent | fraction into the 32 bits (four rows of eight).",
             *[(f"w{r}_{i}", {"hidden": False}) for r in range(4) for i in range(8)]),
        step("Step 8, regroup the 32 bits in fours to get hex: 0x415A0000. Decoding it gives 1.703125 × 8 = 13.625 exactly, because 13.625 = 109/8 has a power-of-two denominator.",
             ("hex", {"hidden": False}), ("chk", {"hidden": False})),
    ]
    return spec("Decimal to IEEE-754: encoding 13.625", (560, 590), (360, 500),
                "We will turn 13.625 into a 32-bit single-precision word, one decision at a time.", els, steps)


@scene
def ieee_special_values():
    assert fp.classify(0) == "+0" and fp.classify(0x80000000) == "-0" and fp.classify(1) == "denormal"
    assert fp.classify(0x3F800000) == "normal" and fp.classify(0x7F800000) == "+inf" and fp.classify(0x7FC00000) == "nan"
    assert fp.decode(0x00400000) == F(2) ** -127 and fp.decode(0xFF800000) == fp.NINF
    rows = [("0000 0000", "0", "zero", "±0"),
            ("0000 0000", "≠ 0", "denormal", "±0.f × 2⁻¹²⁶"),
            ("1 … 254", "any", "normal", "±1.f × 2^(e−127)"),
            ("1111 1111", "0", "infinity", "±∞"),
            ("1111 1111", "≠ 0", "NaN", "not a number")]
    els = [*heads("How IEEE-754 single precision reads the exponent field", "Special values (single)", 560)]
    els.append(text("hh", 20, 52, "exponent e      fraction f    meaning     value", size=20, mono=True, tone="muted"))
    for r, (e, f, m, val) in enumerate(rows):
        y = 84 + r * 40
        els.append(text(f"r{r}", 20, y, f"{e}   {f}   {m}   {val}", size=20, mono=True, hidden=True))
    ex = ["0x00000000 is +0 and 0x80000000 is −0. They compare equal, but 1/(+0) = +∞ and 1/(−0) = −∞.",
          "0x00400000 has e = 0 and f = 100…0: a denormal, 0.1₂ × 2⁻¹²⁶ = 2⁻¹²⁷. No hidden 1, and the exponent is fixed at −126.",
          "Every field from 1 to 254 is an ordinary number with a hidden 1: 0x3F800000 has e = 127, so it is 1.0.",
          "0x7F800000 is +∞ and 0xFF800000 is −∞: the results of overflow or of dividing a non-zero number by zero.",
          "0x7FC00000 has e = 255 and a non-zero fraction: NaN, from 0/0, ∞ − ∞ or √−1. NaN is unequal even to itself."]
    steps = [step(c, (f"r{r}", {"hidden": False}), (f"r{r}", {"tone": "subject"})) for r, c in enumerate(ex)]
    steps.append(step("Only the two end rows are special. The 254 fields in between hold every normal number, from 2⁻¹²⁶ up to about 3.4 × 10³⁸.",
                      *[(f"r{r}", {"tone": "ink"}) for r in range(5)]))
    return spec("IEEE-754 special values", (560, 300), (360, 300),
                "The five ways IEEE-754 single precision reads a word, one row each, chosen by the exponent field and whether the fraction is zero.",
                els, steps)



@scene
def ieee_hex_fields():
    n = 0x3F800000
    hx = fp.hexs(n)
    b = fp.binstr(n)
    s, e, f = fp.split_fields(n)
    val = fp.decode(n)
    assert hx == "3F800000" and s == "0" and int(e, 2) == 127 and val == 1
    cw, x0, y0 = 60, 30, 96
    els = [*heads("Reading a hex word field by field: 0x3F800000", "Read 0x3F800000", 560)]
    # Phone: the eight hex digits in two rows of four, each with its four bits under it.
    ncw, nbw = 84, 21

    def nxy(i):
        return 12 + (i % 4) * ncw, 52 + (i // 4) * 112
    for i, ch in enumerate(hx):
        nx, ny = nxy(i)
        els.append(box(f"h{i}", x0 + i * cw, y0, cw - 8, 48, ch, {"x": nx, "y": ny, "w": ncw - 8, "h": 40, "size": 22}, mono=True, size=26, tone="subject"))
    for i in range(8):
        nx, ny = nxy(i)
        for j in range(4):
            els.append(box(f"b{i}_{j}", x0 + i * cw + j * (cw / 4), y0 + 76, cw / 4 - 2, 44, b[i * 4 + j],
                           {"x": nx + j * nbw, "y": ny + 48, "w": nbw - 2, "h": 36, "size": 16}, mono=True, size=18, hidden=True))
    els.append(text("cap", 280, y0 + 152, "", {"x": 180, "y": 290, "size": 15}, anchor="middle", size=21, mono=True, tone="success", weight="bold"))
    els.append(text("note", 280, y0 + 186, "", {"x": 180, "y": 322, "size": 14}, anchor="middle", size=20, tone="muted"))
    steps = [
        step("Write the 8 hex digits of 0x3F800000. Each hex digit is exactly 4 bits, so the 32 bits appear by lookup: 3 = 0011, F = 1111, 8 = 1000, 0 = 0000.",
             *[(f"b{i}_{j}", {"hidden": False}) for i in range(8) for j in range(4)]),
        step("Field 1, the sign: the first bit of the first hex digit. Here it is 0, so the number is positive.",
             ("b0_0", {"tone": "danger", "fill": "danger"})),
        step("Field 2, the exponent: the remaining 3 bits of the first digit plus all 4 bits of the second minus its last: 0111111₂ = 127. True exponent 127 − 127 = 0.",
             *[("b0_1", {"tone": "info"}), ("b0_2", {"tone": "info"}), ("b0_3", {"tone": "info"}),
               ("b1_0", {"tone": "info"}), ("b1_1", {"tone": "info"}), ("b1_2", {"tone": "info"})]),
        step("Field 3, the fraction: the last 23 bits, all zero here. The hidden leading 1 makes the significand 1.0.",
             *[(f"b{i}_{j}", {"tone": "success"}) for i in range(1, 8) for j in range(4) if not (i == 1 and j == 3)]),
        step("So 0x3F800000 = (+1) × 1.0₂ × 2⁰ = 1.0 exactly.", ("cap", {"text": "0x3F800000 = +1.0 × 2⁰ = 1.0"})),
        step("The same word with the top bit set, 0xBF800000, is −1.0: only the sign bit changed.", ("note", {"text": "0xBF800000 = −1.0 (only bit 31 flipped)"})),
    ]
    assert fp.decode(0xBF800000) == -1
    return spec("Hex word to value: 0x3F800000 is 1.0", (560, 320), (360, 350),
                "The eight hex digits of 0x3F800000; under them their 32 bits will appear, then the three fields.", els, steps)


@scene
def ieee_range():
    lo_d = F(2) ** -149
    lo_n = fp.smallest_normal()
    mx = fp.largest()
    assert lo_n == F(2) ** -126 and mx == (2 - F(2) ** -23) * F(2) ** 127
    marks = [(lo_d, "2⁻¹⁴⁹ smallest denormal"), (lo_n, "2⁻¹²⁶ smallest normal"), (F(1), "1"), (mx, "max ≈ 3.4 × 10³⁸")]
    x0, S, Y = 30, 500, 120

    def px(v):
        return x0 + (fp.floor_log2(v) + 149) / 277 * S

    els = [*heads("The range of IEEE-754 single precision (log scale)", "Single range (log scale)", 560, size=24, nsize=16),
           line("axis", [[x0 - 6, Y], [x0 + S + 6, Y]], {"points": [[20, Y], [340, Y]]}, tone="muted")]
    for k, (v, lab) in enumerate(marks):
        els.append(line(f"t{k}", [[px(v), Y - 14], [px(v), Y + 14]], {"points": [[20 + (px(v) - x0) * 0.64, Y - 12], [20 + (px(v) - x0) * 0.64, Y + 12]]}, tone="info", hidden=True))
        # Phone: the two tiny values sit close on the axis, so their labels stack
        # on the left; 1 goes above the axis and the maximum at the right end.
        nlab = [{"x": 14, "y": Y + 34, "anchor": "start", "size": 13}, {"x": 14, "y": Y + 56, "anchor": "start", "size": 13},
                {"x": 20 + (px(v) - x0) * 0.64, "y": Y - 24, "size": 13}, {"x": 346, "y": Y + 34, "anchor": "end", "size": 13}][k]
        els.append(text(f"l{k}", px(v), Y + 36 + (k % 2) * 30, lab, nlab, anchor="middle", size=20, mono=True, tone="muted", hidden=True))
    els.append(box("den", px(lo_d) + 4, Y - 34, max(px(lo_n) - px(lo_d) - 8, 20), 68, None, {"x": 22, "y": Y - 30, "w": 24, "h": 60}, fill="warning", tone="warning", dashed=True, hidden=True))
    els.append(text("cap", 280, Y + 110, "", {"x": 180, "y": Y + 104, "size": 15}, anchor="middle", size=20, weight="bold", tone="success"))
    steps = [
        step("Smallest positive denormal: e = 0, f = 00…01, value 2⁻¹⁴⁹ ≈ 1.4 × 10⁻⁴⁵.", ("t0", {"hidden": False}), ("l0", {"hidden": False}), ("den", {"hidden": False})),
        step("Smallest normal: e = 1, f = 0, value 2⁻¹²⁶ ≈ 1.2 × 10⁻³⁸. Denormals fill the band between 0 and here.", ("t1", {"hidden": False}), ("l1", {"hidden": False})),
        step("The middle of the range is 1: exponent field 127 means true exponent 0.", ("t2", {"hidden": False}), ("l2", {"hidden": False})),
        step("Largest normal: e = 254, f = all 1s, value (2 − 2⁻²³) × 2¹²⁷ ≈ 3.4 × 10³⁸. One step past it overflows to infinity.", ("t3", {"hidden": False}), ("l3", {"hidden": False})),
        step("So single precision spans 2⁻¹⁴⁹ to about 3.4 × 10³⁸ — 87 orders of magnitude on each side of 1.", ("cap", {"text": "2⁻¹⁴⁹ … 3.4 × 10³⁸, and ±∞ beyond"})),
    ]
    return spec("The range of single precision on a log scale", (560, 260), (360, 260),
                "A logarithmic number line for single precision, from the smallest denormal 2⁻¹⁴⁹ to the largest normal ≈ 3.4 × 10³⁸.", els, steps)


def ieee_range():
    lo_d = F(2) ** -149
    lo_n = fp.smallest_normal()
    mx = fp.largest()
    assert lo_n == F(2) ** -126 and mx == (2 - F(2) ** -23) * F(2) ** 127
    marks = [(lo_d, "2⁻¹⁴⁹", "smallest denormal"), (lo_n, "2⁻¹²⁶", "smallest normal"), (F(1, 2), "2⁻¹", ""),
             (F(1), "1", ""), (F(2), "2", ""), (F(2) ** 127, "2¹²⁷", ""), (mx, "max ≈ 3.4 × 10³⁸", "largest")]
    x0, S, Y = 30, 500, 120

    def px(v):
        return x0 + (fp.floor_log2(v) + 149) / (127 + 149 + 1) * S

    els = [*heads("The range of IEEE-754 single precision (log scale)", "Single range (log scale)", 560, size=24, nsize=16),
           line("axis", [[x0 - 6, Y], [x0 + S + 6, Y]], {"points": [[20, Y], [340, Y]]}, tone="muted")]
    for v, lab, _ in marks:
        els.append(line(f"t{lab}", [[px(v), Y - 12], [px(v), Y + 12]], {"points": [[px(v) * 340 / 560 + 20 - (px(v) - x0) * 0 + 20, Y - 10], [20, Y + 10]]}, tone="info", hidden=True))
    for v, lab, _ in marks:
        els.append(text(f"l{lab}", px(v), Y + 34, lab, {"x": 20 + (px(v) - x0) * 340 / 500, "size": 12}, anchor="middle", size=15, mono=True, tone="muted", hidden=True))
    els.append(box("den", px(lo_d), Y - 30, px(lo_n) - px(lo_d), 60, "denormals", {"x": 20, "y": Y - 26, "w": 30, "h": 52, "size": 12}, fill="warning", tone="warning", hidden=True))
    els.append(text("cap", 280, Y + 76, "", anchor="middle", size=16, weight="bold", tone="success"))
    steps = [
        step("Smallest positive denormal: e = 0, f = 00…01, value 2⁻¹⁴⁹ ≈ 1.4 × 10⁻⁴⁵.", ("t2⁻¹⁴⁹", {"hidden": False}), ("l2⁻¹⁴⁹", {"hidden": False}), ("den", {"hidden": False})),
        step("Smallest normal: e = 1, f = 0, value 2⁻¹²⁶ ≈ 1.2 × 10⁻³⁸. Denormals fill the band between 0 and here.", ("t2⁻¹²⁶", {"hidden": False}), ("l2⁻¹²⁶", {"hidden": False})),
        step("Powers of two 2⁻¹, 1 and 2 sit in the middle of the range; the exponent field 127 means E = 0 at 1.", *[("t" + l, {"hidden": False}) for l in ("2⁻¹", "1", "2")], *[("l" + l, {"hidden": False}) for l in ("2⁻¹", "1", "2")]),
        step("Largest normal: e = 254, f = all 1s, value (2 − 2⁻²³) × 2¹²⁷ ≈ 3.4 × 10³⁸. One step past it overflows to infinity.", ("t2¹²⁷", {"hidden": False}), ("l2¹²⁷", {"hidden": False}), ("tmax ≈ 3.4 × 10³⁸", {"hidden": False}), ("lmax ≈ 3.4 × 10³⁸", {"hidden": False})),
        step("So single precision spans 2⁻¹⁴⁹ to about 3.4 × 10³⁸ — 87 orders of magnitude on each side of 1.", ("cap", {"text": "2⁻¹⁴⁹ … 3.4 × 10³⁸, and ±∞ beyond"})),
    ]
    return spec("The range of single precision on a log scale", (560, 230), (360, 230),
                "A logarithmic number line for single precision, from the smallest denormal 2⁻¹⁴⁹ to the largest normal ≈ 3.4 × 10³⁸.", els, steps)


@scene
def gradual_underflow():
    vals = [fp.decode(n, 3, 2) for n in range(0, 0x11) if fp.decode(n, 3, 2) <= 1]
    assert vals == [0, F(1, 16), F(1, 8), F(3, 16), F(1, 4), F(5, 16), F(3, 8), F(7, 16), F(1, 2), F(5, 8), F(3, 4), F(7, 8), F(1)]
    assert fp.smallest_normal(3, 2) == F(1, 4) and fp.smallest_denormal(3, 2) == F(1, 16) and fp.ulp(F(1, 4), 3, 2) == F(1, 16)
    x, y = F(5, 16), F(1, 4)
    assert x - y == F(1, 16) and fp.round_to(x - y, 3, 2) == F(1, 16)
    X0, S, NX0, NS, Y = 40, 560, 20, 320, 130

    def px(v, narrow=False):
        return (NX0 + float(v) * NS) if narrow else (X0 + float(v) * S)

    els = [*heads("A toy float (3-bit exponent, 2 fraction bits) between 0 and 1", "Toy float between 0 and 1", 640),
           line("axis", [[X0 - 10, Y], [X0 + S + 10, Y]], {"points": [[NX0 - 8, Y], [NX0 + NS + 8, Y]]}, tone="muted")]
    for i, v in enumerate(vals):
        den = 0 < v < F(1, 4)
        els.append(line(f"t{i}", [[px(v), Y - 14], [px(v), Y + 14]], {"points": [[px(v, True), Y - 12], [px(v, True), Y + 12]]},
                        tone="warning" if den else "info", hidden=den))
    for v, lab in ((0, "0"), (F(1, 4), "1/4"), (F(1, 2), "1/2"), (F(1), "1")):
        els.append(text(f"l{lab.replace('/', '_')}", px(v), Y + 36, lab, {"x": px(v, True), "size": 15}, anchor="middle", size=19, mono=True, tone="muted"))
    els += [box("hole", px(0) + 3, Y - 30, px(F(1, 4)) - px(0) - 6, 60, None, {"x": px(0, True) + 2, "w": px(F(1, 4), True) - px(0, True) - 4}, fill="danger", tone="danger", dashed=True, hidden=True),
            text("xl", px(x), Y - 36, "x", {"x": px(x, True)}, anchor="middle", size=15, tone="subject", hidden=True),
            text("yl", px(y), Y - 36, "y", {"x": px(y, True)}, anchor="middle", size=15, tone="subject", hidden=True),
            box("note", 120, 196, 400, 44, "normals only: nothing between 0 and 1/4", {"x": 10, "y": 196, "w": 340, "h": 44, "size": 13}, size=15)]
    den_ticks = [i for i, v in enumerate(vals) if 0 < v < F(1, 4)]
    steps = [
        step("With normal numbers only, the smallest positive value is 1/4 (1.00 × 2⁻²) and the next one down is 0. Just above 1/4 the values are 1/16 apart, but below it there is a hole four times wider.",
             ("hole", {"hidden": False})),
        step("Take x = 5/16 and y = 4/16, two different normal numbers. Their difference 1/16 falls in the hole, so a flush-to-zero machine returns x − y = 0 even though x ≠ y.",
             ("xl", {"hidden": False}), ("yl", {"hidden": False}), ("note", {"label": "flush to zero: x − y = 0", "tone": "danger", "fill": "danger"})),
        step("Denormals use the exponent field 0 with no hidden 1: 0.f × 2⁻², giving 1/16, 2/16 and 3/16. They fill the hole with the same 1/16 spacing as the first normal binade.",
             ("hole", {"hidden": True}), *[(f"t{i}", {"hidden": False}) for i in den_ticks],
             ("note", {"label": "with denormals: evenly spaced down to 0", "tone": "success", "fill": "success"})),
        step("Now x − y = 1/16 is the denormal 0.01 × 2⁻², stored exactly. With denormals, x ≠ y always gives x − y ≠ 0.",
             (f"t{den_ticks[0]}", {"tone": "success"}), ("note", {"label": "x − y = 1/16, exact", "tone": "success", "fill": "success"})),
        step("The largest denormal, 3/16, is exactly one step below the smallest normal, 1/4. In IEEE single precision the same picture holds with 2⁻¹⁴⁹ steps up to 2⁻¹²⁶.",
             ("note", {"label": "largest denormal 3/16, smallest normal 1/4", "tone": "info", "fill": "info"})),
    ]
    return spec("Gradual underflow: denormals fill the hole around zero", (640, 260), (360, 260),
                "The values from 0 to 1 of a toy IEEE-style format with a 3-bit exponent (bias 3) and 2 fraction bits. At first only the normal numbers are drawn.",
                els, steps)


# ── Lesson 7 ────────────────────────────────────────────────────────────────

def sig_row(id, x, y, sig, extra, c, nx, ny, nc, hidden=False, **kw):
    """A significand row: the kept bits, then the extra (guard/round/sticky) bits in a warning tone."""
    return [bits(id, x, y, sig, c, {"x": nx, "y": ny, "cell": nc}, hidden=hidden, **kw),
            bits(id + "g", x + c * len(sig) + 6, y, extra or "  ", c, {"x": nx + nc * len(sig) + 4, "y": ny, "cell": nc}, fill="warning", hidden=hidden or not extra.strip())]


@scene
def fp_align_add():
    f = 4
    A, B = F(7), F(13, 8)
    assert fp.normalise_hidden(A) == (F(7, 4), 2) and fp.normalise_hidden(B) == (F(13, 8), 0)
    exact = A + B
    assert exact == F(69, 8) and fp.add(A, B, 4, f) == F(17, 2) and fp.binary(exact, 3) == "1000.101"
    assert fp.grs("0001" + "010", 4) == ("0001", 0, 1, 0)
    c, x0 = 34, 200
    nc, nx0 = 24, 96
    els = [*heads("Adding 7 + 1.625 with 4 fraction bits", "7 + 1.625, 4 fraction bits", 640)]
    rows = [("a", 60, "01.1100", "00", "A = 7", "× 2²"), ("b", 112, "01.1010", "00", "B = 1.625", "× 2⁰"),
            ("s", 196, "10.0010", "10", "sum", "× 2²"), ("n", 248, "01.0001", "01", "normalise", "× 2³"),
            ("r", 300, "01.0001", "", "round", "× 2³")]
    for id, y, sig, extra, lab, ex in rows:
        hid = id in ("s", "n", "r")
        ny = y + 10
        els += sig_row(id, x0, y, sig, extra, c, nx0, ny, nc, hidden=hid)
        els.append(text(id + "l", x0 - 16, y + c / 2, lab, {"x": nx0 - 8, "y": ny + nc / 2, "size": 13}, anchor="end", size=15, hidden=hid))
        els.append(text(id + "e", x0 + 10 * c, y + c / 2, ex, {"x": nx0 + 9 * nc + 6, "y": ny + nc / 2, "size": 13}, size=16, mono=True, hidden=hid, tone="info"))
    els.append(line("bar", [[x0 - 4, 170], [x0 + 9 * c + 10, 170]], {"points": [[nx0 - 4, 166], [nx0 + 9 * nc + 6, 166]]}, hidden=True))
    els.append(text("gl", x0 + 7 * c + 6 + c, 44, "G R", {"x": nx0 + 7 * nc + 4 + nc, "y": 50, "size": 12}, anchor="middle", size=13, tone="warning"))
    els.append(text("res", 320, 362, "", {"x": 180, "y": 370, "size": 13}, anchor="middle", size=16, tone="success"))
    steps = [
        step("Write both significands with their hidden 1 and two extra guard positions. A = 1.1100 × 2², B = 1.1010 × 2⁰. The exponents differ by 2.",
             ("a", {"highlight": [3, 4]}), ("b", {"highlight": [3, 4]})),
        step("Align: shift the smaller number right by 2 and raise its exponent to 2. B becomes 0.0110 × 2², and the bits shifted out (1 0) land in the guard and round positions instead of being lost.",
             ("b", {"bits": "00.0110", "highlight": []}), ("bg", {"bits": "10"}), ("be", {"text": "× 2²"}), ("a", {"highlight": []})),
        step("Add the aligned significands: 1.1100 00 + 0.0110 10 = 10.0010 10. The sum overflowed into a second integer bit.",
             ("bar", {"hidden": False}), ("s", {"hidden": False}), ("sg", {"hidden": False}), ("sl", {"hidden": False}), ("se", {"hidden": False})),
        step("Normalise: 10.0010 10 has two bits before the point, so shift right by 1 and add 1 to the exponent: 1.0001 010 × 2³. The bit shifted out joins the extra bits: G = 0, R = 1.",
             ("n", {"hidden": False}), ("ng", {"hidden": False}), ("nl", {"hidden": False}), ("ne", {"hidden": False})),
        step("Round to nearest even: the guard bit is 0, so the extra bits are less than half an ulp and are dropped. Result 1.0001 × 2³ = 8.5.",
             ("r", {"hidden": False}), ("rl", {"hidden": False}), ("re", {"hidden": False}),
             ("res", {"text": "stored 8.5; exact sum 8.625 (error 0.125, under half an ulp = 0.25)"})),
    ]
    return spec("Floating-point addition: align, add, normalise, round", (640, 380), (360, 390),
                "Two numbers in a toy format with 4 fraction bits: A = 7 = 1.1100 × 2² and B = 1.625 = 1.1010 × 2⁰.",
                els, steps)


@scene
def round_nearest_even():
    f = 4
    cases = [("1.0110", "011", "1.0110", "G = 0: less than half an ulp, round down (truncate)."),
             ("1.0110", "101", "1.0111", "G = 1 and R or S = 1: more than half an ulp, round up."),
             ("1.0110", "100", "1.0110", "G = 1, R = S = 0: exactly half. Tie: keep the even last bit (0), so round down."),
             ("1.0111", "100", "1.1000", "Exactly half again, but the last kept bit is 1 (odd): round up to make it even.")]
    for kept, ex, res, _ in cases:
        v = F(int((kept + ex).replace(".", ""), 2), 2 ** (4 + len(ex)))
        assert fp.round_to(v, 4, f) == F(int(res.replace(".", ""), 2), 2 ** 4), (kept, ex)
        g, r, s = int(ex[0]), int(ex[1]), int(ex[2])
        assert fp.rne_from_grs(kept.replace(".", ""), g, r, s) == (res != kept)
    c, x0 = 46, 120
    els = [*heads("Round to nearest, ties to even, from the G, R and S bits", "Rounding with G, R, S", 600),
           bits("k", x0, 70, cases[0][0], c, {"x": 14, "y": 70, "cell": 34}, labels=["", "", "", "", "", "LSB"]),
           bits("x", x0 + 6 * c + 10, 70, cases[0][1], c, {"x": 14 + 6 * 34 + 6, "y": 70, "cell": 34}, fill="warning", labels=["G", "R", "S"]),
           text("arrow", 300, 156, "↓ round", {"x": 180, "y": 140}, anchor="middle", size=15, tone="muted"),
           bits("out", x0, 180, cases[0][0], c, {"x": 14, "y": 162, "cell": 34}, fill="success", hidden=True),
           text("why", 300, 250, "", {"x": 180, "y": 232, "size": 12}, anchor="middle", size=14)]
    steps = []
    for kept, ex, res, why in cases:
        steps.append(step(f"Kept bits {kept}, extra bits G R S = {' '.join(ex)}. {why} Result {res}.",
                          ("k", {"bits": kept, "highlight": [5]}), ("x", {"bits": ex}), ("out", {"bits": res, "hidden": False}),
                          ("why", {"text": why.split(':')[0] if ':' in why else why})))
    return spec("Round to nearest, ties to even", (600, 270), (360, 250),
                "A significand with 4 kept fraction bits, followed by the guard (G), round (R) and sticky (S) bits that the hardware keeps while it computes.",
                els, steps)


@scene
def absorption():
    f = 4
    assert fp.add(32, 1, 4, f) == 32 and fp.add(fp.add(32, 1, 4, f), 1, 4, f) == 32 and fp.add(32, 2, 4, f) == 34 and fp.add(1, 1, 4, f) == 2
    assert fp.ulp(32, 4, f) == 2
    c, x0 = 40, 150
    els = [*heads("Absorption: a small number added to a large one (4 fraction bits)", "Absorption (4 fraction bits)", 640),
           text("xl", x0 - 14, 80, "x = 32", {"x": 52, "y": 80, "size": 13}, anchor="end", size=15),
           bits("x", x0, 60, "1.0000", c, {"x": 60, "y": 60, "cell": 30}),
           text("xe", x0 + 6 * c + 70, 80, "× 2⁵", {"x": 312, "y": 80, "size": 13}, size=16, mono=True, tone="info"),
           text("yl", x0 - 14, 140, "y = 1", {"x": 52, "y": 140, "size": 13}, anchor="end", size=15),
           bits("y", x0, 120, "1.0000", c, {"x": 60, "y": 120, "cell": 30}),
           bits("yg", x0 + 6 * c + 6, 120, "  ", c, {"x": 60 + 6 * 30 + 4, "y": 120, "cell": 30}, fill="warning", hidden=True, labels=["G", "R"]),
           text("ye", x0 + 6 * c + 70, 140, "× 2⁰", {"x": 312, "y": 140, "size": 13}, size=16, mono=True, tone="info"),
           box("res", 120, 190, 400, 46, "", {"x": 10, "y": 190, "w": 340, "h": 46, "size": 13}, size=15),
           text("note", 320, 262, "ulp(32) = 2 here, so half an ulp is 1", {"x": 180, "y": 262, "size": 13}, anchor="middle", size=14, tone="muted")]
    steps = [
        step("Align y to x's exponent 5: shift its significand right 5 places. The 1 lands just past the 4 kept bits: 0.0000 with guard bit 1 and round bit 0.",
             ("y", {"bits": "0.0000"}), ("yg", {"bits": "10", "hidden": False}), ("ye", {"text": "× 2⁵"})),
        step("The extra bits are exactly half an ulp (G = 1, R = S = 0): a tie. Ties go to the even neighbour, and 1.0000 is even, so x + y rounds to 32. y has been absorbed.",
             ("res", {"label": "32 + 1 = 32 (tie, rounds to even)", "tone": "danger", "fill": "danger"})),
        step("Add 1 again: the same thing happens, so (32 + 1) + 1 = 32.",
             ("res", {"label": "(32 + 1) + 1 = 32", "tone": "danger", "fill": "danger"})),
        step("Now add the small numbers first: 1 + 1 = 2 exactly. Aligning 2 = 1.0000 × 2¹ to exponent 5 shifts it 4 places: 0.0001, with nothing left over. 32 + 2 = 1.0001 × 2⁵ = 34 exactly.",
             ("yl", {"text": "y = 2"}), ("y", {"bits": "0.0001"}), ("yg", {"bits": "00"}),
             ("res", {"label": "32 + (1 + 1) = 34", "tone": "success", "fill": "success"})),
        step("So (32 + 1) + 1 ≠ 32 + (1 + 1): floating-point addition is not associative. Adding the small terms first keeps them from being absorbed.",
             ("note", {"text": "order matters: add small numbers first", "tone": "subject"})),
    ]
    return spec("Absorption and the loss of associativity", (640, 280), (360, 280),
                "A toy format with 4 fraction bits: x = 32 = 1.0000 × 2⁵ and y = 1 = 1.0000 × 2⁰. The next float above 32 is 34 (ulp = 2).",
                els, steps)


@scene
def fp_mul_fields():
    A, B = 0x40400000, 0xC0E00000
    sa, ea, fa = fp.split_fields(A)
    sb, eb, fb = fp.split_fields(B)
    ea, eb = int(ea, 2), int(eb, 2)
    sa, sb = int(sa), int(sb)
    assert (sa, ea, fa[:4]) == (0, 128, "1000") and (sb, eb, fb[:4]) == (1, 129, "1100")
    assert fp.decode(A) == 3 and fp.decode(B) == -7
    e_raw = ea + eb - 127
    e_fin = e_raw + 1
    assert (e_raw, e_fin) == (130, 131)
    prod = fp.f32_bits(fp.mul(3.0, -7.0))
    assert prod == 0xC1A80000 and fp.decode(prod) == -21

    def word_row(id, y, b, lab, hidden=False, **kw):
        return [bits(id + "a", 44, y, b[:16], 36, only="wide", hidden=hidden, **kw),
                bits(id + "b", 44, y + 40, b[16:], 36, only="wide", hidden=hidden),
                text(id + "h", 180, y + 22, f"0x{b:08X}" if isinstance(b, int) else "0x" + "".join(f"{int(c,2):X}" for c in [b[i:i+4] for i in range(0,32,4)]),
                     {"x": 180, "y": y + 22, "size": 15}, only="narrow", anchor="middle", size=17, mono=True, hidden=hidden, tone="subject"),
                text(id + "l", 44, y - 10, lab, {"x": 20, "y": y - 10, "size": 14}, size=16, mono=True, hidden=hidden, tone="info" if hidden else "muted")]

    els = [*heads("Multiplying 0x40400000 by 0xC0E00000: sign, exponent, significand", "Multiply two IEEE words", 640, NW=360),
           text("fields", 44, 54, "s | exponent (8) | fraction (23)", {"x": 20, "y": 54, "size": 14}, size=16, mono=True, tone="muted"),
           *word_row("A", 82, fp.binstr(A), "A = 0x40400000 = 3 = 1.1 × 2¹"),
           *word_row("B", 168, fp.binstr(B), "B = 0xC0E00000 = −7 = −1.11 × 2²"),
           *word_row("S", 254, f"{sa ^ sb}" + "0" * 31, "sign 0 ⊕ 1 = 1", hidden=True),
           *word_row("E", 340, f"{e_fin:08b}" + "0" * 24, "e = 128 + 129 − 127 + 1 = 131", hidden=True),
           *word_row("R", 426, fp.binstr(prod), "result 0xC1A80000 = −21", hidden=True),
           text("res", 320, 522, "", {"x": 180, "y": 526, "size": 14}, anchor="middle", size=16, tone="success", weight="bold")]
    steps = [
        step("Decode the words: A = 0x40400000 is 0 | 10000000 | 1000… = 1.1 × 2¹ = 3; B = 0xC0E00000 is 1 | 10000001 | 1100… = −1.11 × 2² = −7.",
             ("Aa", {"highlight": [1, 9]}), ("Ba", {"highlight": [0, 10]})),
        step("Sign of the product: 0 ⊕ 1 = 1 (negative).",
             ("Sa", {"hidden": False, "highlight": [0]}), ("Sb", {"hidden": False}), ("Sh", {"hidden": False}), ("Sl", {"hidden": False})),
        step("Exponent field: e = e_x + e_y − bias = 128 + 129 − 127 = 130. The fields carry the bias twice, so one 127 is removed.",
             ("Ea", {"hidden": False, "bits": f"{e_raw:08b}" + "0" * 8, "highlight": list(range(1, 9))}), ("Eb", {"hidden": False, "bits": "0" * 16}),
             ("Eh", {"hidden": False, "text": f"0x{e_raw:02X}000000"}), ("El", {"hidden": False, "text": "e = 128 + 129 − 127 = 130"})),
        step("Significands: 1.1 × 1.11 = 10.101 ≥ 2, so normalise with one right shift and e = 131. Fraction kept: 0101.",
             ("Ea", {"bits": f"{e_fin:08b}" + "0" * 8}), ("Eh", {"text": f"0x{e_fin:02X}000000"}), ("El", {"text": "normalise: e = 131, fraction 0101…"})),
        step("Assemble 1 | 10000011 | 0101 0000… = 0xC1A80000 = −1.0101 × 2⁴ = −21. Check: 3 × (−7) = −21. ✓",
             ("Ra", {"hidden": False, "fill": "success"}), ("Rb", {"hidden": False}), ("Rh", {"hidden": False, "text": "0xC1A80000"}), ("Rl", {"hidden": False}),
             ("res", {"text": "0xC1A80000 = −21 exactly"})),
    ]
    return spec("Multiplication: XOR signs, e_x + e_y − bias, one shift at most", (640, 555), (360, 555),
                "The 32-bit words of 3.0 (0x40400000) and −7.0 (0xC0E00000), then the sign, exponent and result rows of their product.",
                els, steps)


@scene
def fp_div_fields():
    A, B = 0x42C80000, 0x41200000
    sa, ea, fa = fp.split_fields(A)
    sb, eb, fb = fp.split_fields(B)
    ea, eb = int(ea, 2), int(eb, 2)
    assert fp.decode(A) == 100 and fp.decode(B) == 10
    e_fin = ea - eb + 127
    assert e_fin == 130
    q = fp.f32_bits(fp.div(100.0, 10.0))
    assert q == 0x41200000 and fp.decode(q) == 10

    def word_row(id, y, b, lab, hidden=False, **kw):
        hx = "0x" + "".join(f"{int(b[i:i+4], 2):X}" for i in range(0, 32, 4))
        return [bits(id + "a", 44, y, b[:16], 36, only="wide", hidden=hidden, **kw),
                bits(id + "b", 44, y + 40, b[16:], 36, only="wide", hidden=hidden),
                text(id + "h", 180, y + 22, hx, {"x": 180, "y": y + 22, "size": 15}, only="narrow", anchor="middle", size=17, mono=True, hidden=hidden, tone="subject"),
                text(id + "l", 44, y - 10, lab, {"x": 20, "y": y - 10, "size": 14}, size=16, mono=True, hidden=hidden, tone="info" if hidden else "muted")]

    els = [*heads("Dividing 0x42C80000 by 0x41200000: the bias is added back", "Divide two IEEE words", 640, NW=360),
           text("fields", 44, 54, "s | exponent (8) | fraction (23)", {"x": 20, "y": 54, "size": 14}, size=16, mono=True, tone="muted"),
           *word_row("A", 82, fp.binstr(A), "A = 0x42C80000 = 100 = 1.1001 × 2⁶"),
           *word_row("B", 168, fp.binstr(B), "B = 0x41200000 = 10 = 1.01 × 2³"),
           *word_row("E", 254, f"{e_fin:08b}" + "0" * 24, "e = 133 − 130 + 127 = 130", hidden=True),
           *word_row("R", 340, fp.binstr(q), "result 0x41200000 = 10", hidden=True),
           text("res", 320, 428, "", {"x": 180, "y": 432, "size": 14}, anchor="middle", size=16, tone="success", weight="bold")]
    steps = [
        step("Decode: A = 0 10000101 1001… = 1.1001 × 2⁶ = 100; B = 0 10000010 0100… = 1.01 × 2³ = 10.",
             ("Aa", {"highlight": [1, 10]}), ("Ba", {"highlight": [1, 10]})),
        step("Exponent field of the quotient: e = e_x − e_y + bias = 133 − 130 + 127 = 130. The two fields' biases cancel in the subtraction, so one bias is added back.",
             ("Ea", {"hidden": False, "highlight": list(range(1, 9))}), ("Eb", {"hidden": False}), ("Eh", {"hidden": False}), ("El", {"hidden": False})),
        step("Significands: 1.1001 ÷ 1.01 = 1.01, already in [1, 2), so no shift is needed. Fraction 0100…, sign 0.",
             ("res", {"text": "1.01 × 2³ = 10"})),
        step("Assemble 0 | 10000010 | 0100 0… = 0x41200000. Check: 100 ÷ 10 = 10. ✓",
             ("Ra", {"hidden": False, "fill": "success"}), ("Rb", {"hidden": False}), ("Rh", {"hidden": False}), ("Rl", {"hidden": False}),
             ("res", {"text": "0x41200000 = 10 exactly"})),
    ]
    return spec("Division: e_x − e_y + bias, at most one left shift", (640, 470), (360, 470),
                "The words of 100.0 (0x42C80000) and 10.0 (0x41200000), the exponent row and the result of their quotient.",
                els, steps)


@scene
def overflow_threshold():
    xmax = fp.largest()
    mid = (2 - F(1, 2 ** 24)) * 2 ** 127
    sm_den = fp.smallest_denormal()
    assert xmax == (2 - F(1, 2 ** 23)) * 2 ** 127 and sm_den == F(1, 2 ** 149)
    assert fp.round_to(2.0 ** 128) == "inf" and fp.round_to(F(1, 2 ** 150)) == 0
    assert fp.round_to(F(3, 2 ** 150)) == 2 * sm_den and fp.round_to(F(5, 2 ** 151)) == sm_den
    # Zoomed axis: the three interesting values all sit within 2⁻²³ of 2¹²⁸, so a
    # linear 0…2¹²⁸ axis would put their ticks on top of each other. Draw a broken
    # axis that jumps straight to just below 2¹²⁸ and spread the ticks evenly.
    X0, X1, Y = 60, 600, 120
    NX0, NX1 = 24, 336
    Y = 120
    # wide tick x positions: x_max, midpoint, 2¹²⁸; narrow likewise
    tx = {"txm": 330, "tmid": 455, "t128": 575}
    ntx = {"txm": 165, "tmid": 250, "t128": 322}
    els = [*heads("Single precision: what overflows to +∞, what underflows to 0", "Overflow and underflow edges", 640, NW=360),
           line("axis", [[X0 - 8, Y], [X1, Y]], {"points": [[NX0 - 6, Y], [NX1, Y]]}, tone="muted"),
           line("brk1", [[X0 + 6, Y - 7], [X0 + 16, Y + 7]], {"points": [[NX0 + 4, Y - 6], [NX0 + 13, Y + 6]]}, tone="muted"),
           line("brk2", [[X0 + 14, Y - 7], [X0 + 24, Y + 7]], {"points": [[NX0 + 11, Y - 6], [NX0 + 20, Y + 6]]}, tone="muted"),
           text("brklab", 120, Y + 26, "axis broken: 0 … 2¹²⁷ skipped", "wide", anchor="middle", size=16, tone="muted"),
           text("brklabn", 110, Y + 24, "axis broken", "narrow", anchor="middle", size=13, tone="muted")]
    for tid, lab, tone in (("txm", "x_max", "info"), ("tmid", "(2−2⁻²⁴)·2¹²⁷", "warning"), ("t128", "2¹²⁸ → +∞", "danger")):
        els.append(line(tid, [[tx[tid], Y - 14], [tx[tid], Y + 14]], {"points": [[ntx[tid], Y - 12], [ntx[tid], Y + 12]]}, tone=tone))
        els.append(text("l" + tid, tx[tid], Y + 36, lab, {"x": ntx[tid], "y": Y + 34, "size": 13}, anchor="middle", size=16, tone=tone))
    els += [box("ovf", tx["tmid"], Y - 52, X1 - tx["tmid"], 40,
                None,
                {"x": ntx["tmid"], "w": NX1 - ntx["tmid"], "y": Y - 48, "h": 36},
                fill="danger", tone="danger", dashed=True, hidden=True),
            text("unf", 320, 210, "", {"x": 180, "y": 214, "size": 13}, anchor="middle", size=16, tone="warning"),
            text("res", 320, 248, "", {"x": 180, "y": 252, "size": 14}, anchor="middle", size=16, tone="success", weight="bold")]
    steps = [
        step("The largest finite single-precision value is x_max = (2 − 2⁻²³)·2¹²⁷ ≈ 3.4028235 × 10³⁸, stored with exponent field 254. The next representable step would be 2¹²⁸.",
             ("ltxm", {"tone": "subject"})),
        step("An exact result at or above the midpoint (2 − 2⁻²⁴)·2¹²⁷ rounds past x_max. The midpoint is a tie and x_max has an odd last bit, so the tie rounds up: the result is +∞ (0x7F800000), not x_max.",
             ("ovf", {"hidden": False}), ("ltmid", {"tone": "danger"})),
        step("So 2¹²⁷ × 2 overflows to +∞ even though 2¹²⁷ itself is fine. In round-toward-zero mode the same result would saturate to x_max instead.",
             ("res", {"text": "2¹²⁸ → +∞   (round to nearest)"})),
        step("At the bottom: the smallest denormal is 2⁻¹⁴⁹. An exact result of 2⁻¹⁵⁰ is a tie between 0 and 2⁻¹⁴⁹ and rounds to the even 0; 3·2⁻¹⁵⁰ is a tie between 2⁻¹⁴⁹ and 2⁻¹⁴⁸ and rounds to the even 2⁻¹⁴⁸ (0x00000002); 5·2⁻¹⁵¹ is below that half and rounds to 2⁻¹⁴⁹ (0x00000001).",
             ("unf", {"text": "underflow: 2⁻¹⁵⁰ → 0;  5·2⁻¹⁵¹ → 2⁻¹⁴⁹;  3·2⁻¹⁵⁰ → 2⁻¹⁴⁸"})),
    ]
    return spec("Overflow to infinity, underflow to zero", (640, 285), (360, 285),
                "A number line at the top of the single-precision range: x_max, the rounding threshold that overflows to +∞, and a note on the underflow edge at 2⁻¹⁵⁰.",
                els, steps)


@scene
def pow2_hex_add():
    w = 0x3F800000
    assert fp.decode(w) == 1.0
    w16 = w + 4 * 0x00800000
    assert w16 == 0x41800000 and fp.decode(w16) == 16.0

    def word_row(id, y, b, lab, hidden=False, **kw):
        hx = "0x" + "".join(f"{int(b[i:i+4], 2):X}" for i in range(0, 32, 4))
        return [bits(id + "a", 44, y, b[:16], 36, only="wide", hidden=hidden, **kw),
                bits(id + "b", 44, y + 40, b[16:], 36, only="wide", hidden=hidden),
                text(id + "h", 180, y + 22, hx, {"x": 180, "y": y + 22, "size": 15}, only="narrow", anchor="middle", size=17, mono=True, hidden=hidden, tone="subject"),
                text(id + "l", 44, y - 10, lab, {"x": 20, "y": y - 10, "size": 14}, size=16, mono=True, hidden=hidden, tone="info" if hidden else "muted")]

    els = [*heads("Multiplying a float by 2ᵏ: add k to the exponent field", "×2ᵏ on the hex word", 640, NW=360),
           text("fields", 44, 54, "s | exponent (8) | fraction (23)", {"x": 20, "y": 54, "size": 14}, size=16, mono=True, tone="muted"),
           *word_row("w", 82, fp.binstr(w), "1.0  (e = 127)"),
           *word_row("k", 168, fp.binstr(4 * 0x00800000), "+ 4 × 0x00800000", hidden=True),
           *word_row("r", 254, fp.binstr(w16), "16.0  (e = 131)", hidden=True),
           text("res", 320, 342, "", {"x": 180, "y": 346, "size": 14}, anchor="middle", size=16, tone="success", weight="bold"),
           text("lim", 320, 376, "", {"x": 180, "y": 380, "size": 13}, anchor="middle", size=15, tone="warning")]
    steps = [
        step("1.0 is 0x3F800000: sign 0, exponent field 127, fraction all zeros. The significand of 2ᵏ is 1.0, so multiplying by 2ᵏ changes only the exponent.",
             ("wa", {"highlight": list(range(1, 9))})),
        step("Multiply by 2⁴ = 16: add k = 4 to the exponent field, i.e. add 4 × 0x00800000 = 0x02000000 to the word.",
             ("ka", {"hidden": False}), ("kb", {"hidden": False}), ("kh", {"hidden": False}), ("kl", {"hidden": False})),
        step("0x3F800000 + 0x02000000 = 0x41800000: exponent field 131 = 127 + 4, so the value is 1.0 × 2⁴ = 16. ✓",
             ("ra", {"hidden": False, "fill": "success", "highlight": list(range(1, 9))}), ("rb", {"hidden": False}), ("rh", {"hidden": False}),
             ("rl", {"hidden": False}), ("res", {"text": "0x41800000 = 16.0"})),
        step("The trick works only while the exponent field stays in 1…254. ∞ stays ∞; a denormal × 2 shifts the fraction left instead, because there is no hidden 1.",
             ("lim", {"text": "only while 1 ≤ e ≤ 254; denormals shift the fraction instead"})),
    ]
    return spec("Multiplying by a power of two on the hex word", (640, 410), (360, 410),
                "The 32-bit word of 1.0, the constant 4 × 0x00800000, and their sum 0x41800000 = 16.0.",
                els, steps)


def build_all():
    return {name: fn() for name, fn in SPECS.items()}


def dump(s):
    return json.dumps(s, ensure_ascii=False, indent=1) + "\n"


if __name__ == "__main__":
    VIZ_DIR.mkdir(parents=True, exist_ok=True)
    for name, s in build_all().items():
        (VIZ_DIR / f"{name}.json").write_text(dump(s))
        print(f"wrote viz/{name}.json ({len(s['steps'])} steps)")
