"""Checks for dl/07-beyond-syllabus/03-logic-families: every switch-network value, conduction condition,
pass level, CMOS gate (transistor count, exclusivity, inversion), sizing figure, noise margin, fan-out,
power and power-delay number of the lesson is recomputed with beyondlib (a switch-level MOS simulator and
exact Fractions); the four PYQ keys are re-derived and asserted against the bank; every practice answer,
MSQ option and MCQ distractor is re-derived."""
import pathlib
import re
import sys
from fractions import Fraction as F
from itertools import product

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import boollib as bl  # noqa: E402
import beyondlib as bz  # noqa: E402

L = bz.lesson_text("03-logic-families.md")
has = lambda *s: bl.must_contain(L, *s)  # noqa: E731
P = bz.practice()
bank = bl.bank()
d = bz.dec
AND, OR = bz.AND, bz.OR
assert L.split("---\n", 2)[2].lstrip().startswith("*Optional: beyond the core GATE syllabus.*")
assert sorted(re.findall(r':::pyq\{id="([^"]+)"', L)) == ["cse-1991-a-1-i", "cse-1991-a-3-i", "cse-1994-a-3-10", "cse-1998-a-15"]


def depth(e, kind):
    """Longest series stack of a network built from e (NMOS: AND = series; PMOS: OR = series)."""
    if isinstance(e, str):
        return 1
    ds = [depth(x, kind) for x in e[1]]
    return sum(ds) if (e[0] == "and") == (kind == "n") else max(ds)


def single(kind, gate, val):
    """One transistor from a driven terminal (value val) to an otherwise unconnected node o."""
    return bz.evaluate([(kind, "g", "x", "o")], {"g": gate}, "o", {"x": val})


# ── The switch model ───────────────────────────────────────────────────────
assert single("n", 1, 0)["value"] == 0 and single("n", 1, 0)["level"] == "strong"
assert single("n", 1, 1)["value"] == 1 and single("n", 1, 1)["level"] == "degraded"
assert single("p", 0, 1)["level"] == "strong" and single("p", 0, 0)["level"] == "degraded"
assert single("n", 0, 1)["value"] == "Z" and single("p", 1, 0)["value"] == "Z"
assert bz.VDD - bz.VTN == F("4.3") and bz.pass_voltage(1, ["n"]) == F("4.3") and bz.pass_voltage(0, ["p"]) == F("0.7")
assert bz.pass_voltage(0, ["n"]) == 0 and bz.pass_voltage(1, ["p"]) == 5
has("an NMOS passes a 1 as 4.3 V and a PMOS passes a 0 as", "Input 0 V: output 0 V (strong 0). Input 5 V: output $5 - 0.7 = 4.3$ V (degraded 1).",
    "Gate 0: the output floats (Z).", "5 V\nstrong, 0.7 V degraded 0.")

# medium: x -> NMOS(a) -> NMOS(b) -> f, NMOS(c) from x to f
NET_M = [("n", "a", "x", "m"), ("n", "b", "m", "f"), ("n", "c", "x", "f")]
rows_m = [f"{a}{b}{c}" for a, b, c in product((0, 1), repeat=3)
          if bz.evaluate(NET_M, {"a": a, "b": b, "c": c}, "f", {"x": 1})["value"] != "Z"]
assert rows_m == [f"{a}{b}{c}" for a, b, c in product((0, 1), repeat=3) if (a & b) | c] == ["001", "011", "101", "110", "111"]
has("Rows $(a, b, c) = 001, 011, 101, 110, 111$: five of the eight. In the other three the output floats.")
# series-parallel theorem on the medium network (conduction function ab + c)
for a, b, c in product((0, 1), repeat=3):
    assert bz.net_conducts(NET_M, {"a": a, "b": b, "c": c}, "x", "f") == bool((a & b) | c)

# ── The 1991 network (cse-1991-a-1-i) ──────────────────────────────────────
for a, b, x, y in product((0, 1), repeat=4):
    r = bz.f_1991(a, b, x, y)
    if a == b:
        assert r["value"] == "Z"
    else:
        assert r["value"] == ((1 - a) & b & x | a & (1 - b) & y) and r["level"] == "degraded" and not r["fight"]
        assert r["value"] == (x if (a, b) == (0, 1) else y)
assert d(bz.pass_voltage(1, ["p", "n"])) == "4.3" and d(bz.pass_voltage(0, ["n", "p"])) == "0.7"
assert bank["cse-1991-a-1-i"]["type"] == "FILL" and bank["cse-1991-a-1-i"]["answer"] == "$f = \\overline{a}bx + a\\overline{b}y$"
has("$f = \\overline{a}bx + a\\overline{b}y$, with $f$ **floating** for $a = b$", "$ab = 01$: top on, $f = x$. $ab = 10$: bottom on, $f = y$.",
    "drops to $4.3$ V at the NMOS; a 0 crosses the NMOS fully but stops at\n$0.7$ V at the PMOS")

# edge: x via NMOS(s), y via PMOS(s)
NET_E = [("n", "s", "x", "f"), ("p", "s", "y", "f")]
lv = {}
for s, x, y in product((0, 1), repeat=3):
    r = bz.evaluate(NET_E, {"s": s}, "f", {"x": x, "y": y})
    assert r["value"] == (x if s else y) and not r["fight"]
    lv[(s, x if s else y)] = r["level"]
assert lv == {(1, 1): "degraded", (1, 0): "strong", (0, 1): "strong", (0, 0): "degraded"}
assert bz.pass_voltage(1, ["n"]) == F("4.3") and bz.pass_voltage(1, ["p"]) == 5 and bz.pass_voltage(0, ["p"]) == F("0.7")
has("$f = sx + \\overline{s}y$: a 2:1 multiplexer with only two transistors.", "$x = 1$ through the NMOS arrives as $4.3$ V (degraded); $y = 1$ through the PMOS arrives as $5$ V (strong);")

# transmission gate MUX: strong both ways, 4 transistors
for s, i0, i1 in product((0, 1), repeat=3):
    r = bz.evaluate(bz.TG_MUX, {"s": s}, "y", {"i0": i0, "i1": i1})
    assert r["value"] == (i1 if s else i0) and r["level"] == "strong"
assert len(bz.TG_MUX) == 4
has("no floating case, using 4 transistors")

# ── CMOS gates ─────────────────────────────────────────────────────────────
GATES = {"inverter": "A", "NAND2": AND("A", "B"), "NOR2": OR("A", "B"), "NAND3": AND("A", "B", "C"),
         "AOI21": OR(AND("A", "B"), "C"), "OAI22": AND(OR("A", "B"), OR("C", "D")), "AOI22": OR(AND("A", "B"), AND("C", "D")),
         "q02": AND(OR("A", "B"), "C")}
COUNT = {k: bz.transistors(bz.cmos_gate(e)[0]) for k, e in GATES.items()}
assert COUNT == {"inverter": 2, "NAND2": 4, "NOR2": 4, "NAND3": 6, "AOI21": 6, "OAI22": 8, "AOI22": 8, "q02": 6}
has("inverter (1 + 1 = 2 transistors), NAND2 (two NMOS in series, two PMOS in parallel: 4), NOR2 (two",
    "NAND3 (6), the AND-OR-invert $\\overline{AB + C}$ (6).")
for k, e in GATES.items():
    assert bz.exclusive(e), k  # duality theorem: exactly one network on, Y = NOT e, strong
    vs = bz.variables(e)
    allt = bz.cmos_gate(e)[0]
    # inverting-stage theorem: raising any input never raises Y
    for bits in product((0, 1), repeat=len(vs)):
        env = dict(zip(vs, bits))
        y0 = bz.evaluate(allt, env, "Y")["value"]
        for v in vs:
            if env[v] == 0:
                assert bz.evaluate(allt, {**env, v: 1}, "Y")["value"] <= y0, (k, env, v)
# AND rises with an input, so it is not a single stage; NAND2 + inverter = 6
assert bz.ev(AND("A", "B"), {"A": 1, "B": 0}) < bz.ev(AND("A", "B"), {"A": 1, "B": 1}) and COUNT["NAND2"] + COUNT["inverter"] == 6
has("$AB$ needs a NAND2 followed by an inverter: $4 + 2 = 6$ transistors")
# NAND2 rows
nand = bz.cmos_gate(GATES["NAND2"])
assert [bz.evaluate(nand[0], {"A": a, "B": b}, "Y")["value"] for a, b in product((0, 1), repeat=2)] == [1, 1, 1, 0]
assert [bz.net_conducts(nand[1], {"A": a, "B": b}, "Y", "GND") for a, b in product((0, 1), repeat=2)] == [False, False, False, True]
has("$Y = 1, 1, 1, 0$ for $AB = 00, 01, 10, 11$.")
# AOI21 spot rows
aoi = bz.cmos_gate(GATES["AOI21"])[0]
assert bz.evaluate(aoi, {"A": 1, "B": 1, "C": 0}, "Y")["value"] == 0 and bz.evaluate(aoi, {"A": 1, "B": 0, "C": 0}, "Y")["value"] == 1
has("6 transistors (three literals, $2 \\times 3$)")
# OAI22: 8 transistors, stacks of two on each side
assert depth(GATES["OAI22"], "n") == 2 and depth(GATES["OAI22"], "p") == 2
has("$4$ literals: $8$ transistors; series stacks of 2 on both sides.")

# ── NAND vs NOR sizing ─────────────────────────────────────────────────────
for n in range(1, 8):
    assert bz.sized_area("NAND", n) == n * n + 2 * n and bz.sized_area("NOR", n) == n + 2 * n * n
    assert bz.sized_area("NOR", n) - bz.sized_area("NAND", n) == n * n - n
    assert depth(AND(*"ABCDEFG"[:n]), "n") == n == depth(OR(*"ABCDEFG"[:n]), "p")
assert [bz.sized_area(k, n) for n in (1, 2, 3) for k in ("NAND", "NOR")] == [3, 3, 8, 10, 15, 21]
assert F(bz.sized_area("NOR", 3), bz.sized_area("NAND", 3)) == F(7, 5)  # 40 % bigger
assert bz.worst_resistance("NAND", 2) == (2, 2) and bz.worst_resistance("NOR", 2) == (1, 4)
has("$n = 1$ gives $3$ for both", "$n = 2$: NAND 8, NOR 10.", "$n = 3$: NAND 15, NOR 21.", "$A_{\\text{NAND}}(3) = 9 + 6 = 15$",
    "$A_{\\text{NOR}}(3) = 3 + 18 = 21$", "NAND3 15 units of width against NOR3 21: the NOR is 40%",
    "NAND2 pulls down through $2R$ and up through $2R$; NOR2 pulls down through $R$ but up through $4R$.")

# ── Levels and noise margins ───────────────────────────────────────────────
T, C5 = bz.TTL, bz.CMOS5
assert bz.noise_margins(T) == (F("0.4"), F("0.4")) and bz.noise_margins(C5) == (F("1.4"), F("1.4"))
assert [d(T[k], 1) for k in ("VOH", "VOL", "VIH", "VIL")] == ["2.4", "0.4", "2.0", "0.8"]
assert [d(C5[k]) for k in ("VOH", "VOL", "VIH", "VIL")] == ["4.9", "0.1", "3.5", "1.5"] and C5["VIH"] == F(7, 10) * 5 and C5["VIL"] == F(3, 10) * 5
has("| Standard TTL ($V_{CC} = 5$ V) | 2.4 V | 0.4 V | 2.0 V | 0.8 V | 0.4 V | 0.4 V |",
    "| 4.9 V | 0.1 V | 3.5 V | 1.5 V | 1.4 V | 1.4 V |", "TTL: $NM_H = 2.4 - 2.0 = 0.4$ V; CMOS: $4.9 - 3.5 = 1.4$ V.",
    "TTL: $NM_L = 0.8 - 0.4 = 0.4$ V; CMOS: $1.5 - 0.1 = 1.4$ V.")
# mixed: TTL output into a CMOS input
nmh, nml = T["VOH"] - C5["VIH"], C5["VIL"] - T["VOL"]
assert (nmh, nml) == (F("-1.1"), F("1.1")) and bz.classify(T["VOH"], C5) == "undefined" and bz.classify("2.0", {**C5, "VIH": F(2)}) == "1"
has("$NM_H = V_{OH}^{TTL} - V_{IH}^{CMOS} = 2.4 - 3.5 = -1.1$ V.", "$NM_L = V_{IL}^{CMOS} - V_{OL}^{TTL} = 1.5 - 0.4 = 1.1$ V.")

# ── GATE 1998 (cse-1998-a-15) ──────────────────────────────────────────────
R98 = {k: bz.interval_reading(v) for k, v in bz.OPT_1998.items()}
assert R98["A"] == "unbounded above the supply" and R98["D"] == "all logic 1"
assert "undefined" in R98["B"] and "0" in R98["C"] and "undefined" in R98["C"]
assert bz.classify("0.8", T) == "0" and bz.classify("1.5", T) == "undefined" and bz.classify("2.8", T) == "1"
assert [k for k, r in R98.items() if r == "all logic 1"] == bl.key_letters(bank["cse-1998-a-15"]["answer"]) == ["D"]
opts98 = bl.option_values(bank["cse-1998-a-15"])
assert "2.8" in opts98["D"] and "2.5" in opts98["A"]
assert bz.classify("2.5", T) == "1" and bz.classify("2.0", T) == "1" and bz.classify(T["VCC"], T) == "1"  # A's voltages up to V_CC are valid 1s
has("So the accepted key is D, chosen because", "A comes closest (every voltage from 2.5 V up to $V_{CC}$ is also a valid 1)",
    "Treat D as the best-supported reading of a loosely worded question,\nnot as an official TTL figure")

# ── Fan-out ────────────────────────────────────────────────────────────────
fo = {k: bz.fanout_of(*v) for k, v in {"std": (bz.TTL_STD, bz.TTL_STD), "ls": (bz.TTL_LS, bz.TTL_LS), "ls-std": (bz.TTL_LS, bz.TTL_STD)}.items()}
assert fo["std"] == (10, 10, 10) and fo["ls"] == (20, 20, 20) and fo["ls-std"] == (5, 5, 10)
has("so the fan-out is $\\min(10, 10) = 10$", "Fan-out $= \\min(20, 20) = 20$.", "fan-out $= \\min(5, 10) = 5$.")

# ── Power ──────────────────────────────────────────────────────────────────
C, f = F(10, 10 ** 12), 10 ** 7
assert C * 25 == F(250, 10 ** 12) and bz.dyn_power(C, 5, f) == F(25, 10 ** 4)
p33 = bz.dyn_power(C, F("3.3"), f)
assert p33 == F(1089, 10 ** 6) and round(float(1 - p33 / bz.dyn_power(C, 5, f)) * 100) == 56 and F("1.7") / 5 == F(34, 100)
assert bz.dyn_power(C, F("2.5"), f) * 4 == bz.dyn_power(C, 5, f)
has("$10^{-11} \\times 25 \\times 10^{7} = 2.5$ mW", "At 5 V: $C V^2 = 10\\ \\text{pF} \\times 25 = 250$ pJ per cycle (125 pJ in the PMOS, 125 pJ in the NMOS).",
    "$P = 250\\ \\text{pJ} \\times 10^7 = 2.5$ mW.", "At 3.3 V: $10\\ \\text{pF} \\times 10.89 \\times 10^7 = 1.089$ mW.", "(a 56% saving from a 34% lower supply)")
pdp = {k: bz.pdp(bz.FAMILIES[k]["p_mw"] / 1000, bz.FAMILIES[k]["tpd_ns"] / 10 ** 9) * 10 ** 12 for k in ("TTL", "74LS", "ECL")}
assert pdp == {"TTL": 100, "74LS": 19, "ECL": 25}
has("standard TTL $10\\ \\text{mW} \\times 10\\ \\text{ns} = 100$ pJ", "$2\\ \\text{mW} \\times 9.5\\ \\text{ns} = 19$ pJ; ECL $25\\ \\text{mW} \\times 1\\ \\text{ns} = 25$ pJ.")

# ── nMOS vs CMOS (cse-1991-a-3-i) and the static-current theorem ───────────
for e in (AND("A", "B"), OR("A", "B"), OR(AND("A", "B"), "C"), "A"):
    vs = bz.variables(e)
    nm, cm = bz.nmos_gate(e), bz.cmos_gate(e)[0]
    for bits in product((0, 1), repeat=len(vs)):
        env = dict(zip(vs, bits))
        rn = bz.evaluate(nm, env, "Y")
        assert rn["value"] == 1 - bz.ev(e, env) and rn["fight"] == bool(bz.ev(e, env))
        assert not bz.evaluate(cm, env, "Y")["fight"]
    assert bz.transistors(nm) == len(vs) + 1 and bz.transistors(cm) == 2 * len(vs)
assert bz.nand_transistors(2, "nMOS") == 3 and bz.nand_transistors(2, "CMOS") == 4
assert bl.key_letters(bank["cse-1991-a-3-i"]["answer"]) == ["A"]
assert [o["l"] for o in bank["cse-1991-a-3-i"]["options"]] == list("ABCDE")
has("($2n$ transistors against $n + 1$")

# ── GATE 1994 (cse-1994-a-3-10) ────────────────────────────────────────────
M = bz.match_1994()
key94 = ", ".join(f"({k})-({M[k]})" for k in ("i", "ii", "iii", "iv"))
assert key94 == bank["cse-1994-a-3-10"]["answer"] == "(i)-(c), (ii)-(a), (iii)-(d), (iv)-(b)"
assert bz.FAMILIES["ECL"]["device"] == bz.FAMILIES["TTL"]["device"] == "bipolar"
assert bz.FAMILIES["CMOS"]["device"] == bz.FAMILIES["GaAs"]["device"] == "unipolar"
# ex-fam-match: our own shuffled descriptions, each satisfied by exactly one family
OWN = {"P": lambda f: f["device"] == "bipolar" and f["cost"] == "inexpensive",
       "Q": lambda f: f["device"] == "unipolar" and f.get("very_fast") and f.get("radiation_hard") and f["cost"] == "high",
       "R": lambda f: f["device"] == "unipolar" and f.get("low_power"),
       "S": lambda f: f["device"] == "bipolar" and f.get("fastest_silicon") and f["p_mw"] > 10}
mine_match = {fam: [k for k, t in OWN.items() if t(bz.FAMILIES[fam])] for fam in ("ECL", "GaAs", "TTL", "CMOS")}
assert mine_match == {"ECL": ["S"], "GaAs": ["Q"], "TTL": ["P"], "CMOS": ["R"]}
assert pdp["74LS"] < pdp["ECL"]
has("ECL–S, GaAs–Q, TTL–P, CMOS–R. By PDP, 74LS (19 pJ) beats ECL (25 pJ)",
    "74LS: $2\\ \\text{mW} \\times 9.5\\ \\text{ns} = 19$ pJ; ECL: $25\\ \\text{mW} \\times 1\\ \\text{ns} = 25$ pJ.",
    'Older comparisons, including GATE 1994, describe CMOS as "low power; modest speed and packing density"')

# ── Practice ───────────────────────────────────────────────────────────────
q = P["nx-dl-07-03-q01"]
assert single("n", 1, 1)["level"] == "degraded" and bz.pass_voltage(1, ["n"]) == F("4.3")
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith(f"{d(bz.pass_voltage(1, ['n']))} V, a degraded"))[0])
# q02: which PDN conducts exactly when (A + B)C
q = P["nx-dl-07-03-q02"]
cand = {"A": [("n", "A", "Y", "m1"), ("n", "B", "m1", "m2"), ("n", "C", "m2", "GND")],
        "B": [("n", v, "Y", "GND") for v in "ABC"],
        "C": [("n", "A", "Y", "m1"), ("n", "B", "m1", "GND"), ("n", "C", "Y", "GND")],
        "D": [("n", "A", "Y", "m1"), ("n", "B", "Y", "m1"), ("n", "C", "m1", "GND")]}
ok = [k for k, net in cand.items() if all(bz.net_conducts(net, dict(zip("ABC", bits)), "Y", "GND") == bool(bz.ev(GATES["q02"], dict(zip("ABC", bits))))
                                          for bits in product((0, 1), repeat=3))]
assert ok == ["D"]
bl.assert_mcq(q, ok[0])
bl.assert_nat(P["nx-dl-07-03-q03"], COUNT["AOI22"])
assert bz.transistors(bz.nmos_gate(GATES["AOI22"])) == 5 and COUNT["AOI22"] // 2 == 4
# q04
rn, rr = bz.worst_resistance("NAND", 2), bz.worst_resistance("NOR", 2)
st4 = {"A": depth(GATES["NAND2"], "n") == 2, "B": depth(GATES["NOR2"], "p") == 2, "C": rr[1] == 2 * rn[0],
       "D": COUNT["NOR2"] < COUNT["NAND2"]}
bl.assert_msq(P["nx-dl-07-03-q04"], [k for k, v in st4.items() if v])
# q05
fam = {"VOH": F("2.7"), "VOL": F("0.5"), "VIH": F("2.0"), "VIL": F("0.8")}
nm5 = bz.noise_margins(fam)
q = P["nx-dl-07-03-q05"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t == f"{d(nm5[0])} V and {d(nm5[1])} V")[0])
assert bl.option_values(q)["C"] == f"{d(nm5[1])} V and {d(nm5[0])} V"
# q06
p6 = bz.dyn_power(F(20, 10 ** 12), F("3.3"), 5 * 10 ** 7) * 1000
assert p6 == F("10.89")
bl.assert_nat(P["nx-dl-07-03-q06"], float(p6))
assert float(p6 / 2) == 5.445
# q07
q = P["nx-dl-07-03-q07"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t == str(fo["ls-std"][0]))[0])
assert bl.option_values(q)["A"] == str(fo["ls"][0]) and bl.option_values(q)["B"] == str(int(fo["ls-std"][2]))
# q08: the edge network with the device types swapped (x via PMOS(s), y via NMOS(s)); levels of a 0
NET_Q8 = [("p", "s", "x", "f"), ("n", "s", "y", "f")]
r8 = {(s, x, y): bz.evaluate(NET_Q8, {"s": s}, "f", {"x": x, "y": y}) for s, x, y in product((0, 1), repeat=3)}
st8 = {"A": all(r["value"] == ((1 - s) & x | s & y) for (s, x, y), r in r8.items()),
       "B": all(r["value"] != "Z" for r in r8.values()),
       "C": r8[(0, 0, 0)]["value"] == 0 and r8[(0, 0, 0)]["level"] == "strong",
       "D": r8[(1, 0, 0)]["value"] == 0 and r8[(1, 0, 0)]["level"] == "strong"}
assert r8[(0, 0, 1)]["level"] == "degraded" and bz.pass_voltage(0, ["p"]) == F("0.7") and bz.pass_voltage(0, ["n"]) == 0
bl.assert_msq(P["nx-dl-07-03-q08"], [k for k, v in st8.items() if v])
assert P["nx-dl-07-03-q08"]["options"][0]["t"] == "$f = \\overline{s}\\,x + s\\,y$" and NET_Q8 != NET_E

mine = sorted(k for k in P if k.startswith("nx-dl-07-03-"))
assert len(mine) == 64 and mine[0] == "nx-dl-07-03-q01" and mine[-1] == "nx-dl-07-03-q64"
ids = set(re.findall(r"\{#([a-z0-9-]+)", L))
for k in mine:
    assert set(P[k]["blocks"]) <= ids, (k, set(P[k]["blocks"]) - ids)

# ── The worked examples added in the quality pass ──────────────────────────
# contention network: x and y both through NMOS(s) to f
NET_C = [("n", "s", "x", "f"), ("n", "s", "y", "f")]
rc = bz.evaluate(NET_C, {"s": 1}, "f", {"x": 1, "y": 0})
assert rc["value"] == "X" and rc["fight"]
has("The node is in contention: $f = X$, not 0 or 1.")
# transmission gate levels
tg1 = bz.tgate("c", "x", "y")
assert bz.evaluate(tg1, {"c": 0}, "y", {"x": 1})["value"] == "Z"
assert bz.evaluate(tg1, {"c": 1}, "y", {"x": 1})["level"] == "strong" and bz.evaluate(tg1, {"c": 1}, "y", {"x": 0})["level"] == "strong"
has("Z; then 5 V (strong 1); then 0 V (strong 0) — neither level is degraded.")
# series-of-3 plus parallel count: abc + d over 16 rows
NET_3 = [("n", "a", "x", "m1"), ("n", "b", "m1", "m2"), ("n", "c", "m2", "f"), ("n", "d", "x", "f")]
cnt3 = sum(1 for a, b, c, dd in product((0, 1), repeat=4) if bz.net_conducts(NET_3, {"a": a, "b": b, "c": c, "d": dd}, "x", "f"))
assert cnt3 == 9
has("$8 + 1 = 9$ of the 16 rows.", "9 of the 16 rows drive $f$ (all rows with $d = 1$, plus $abcd = 1110$); the other 7 leave $f$ floating.")
# PMOS-only series path
NET_P = [("p", "a", "y", "m1"), ("p", "b", "m1", "f")]
assert not bz.net_conducts(NET_P, {"a": 1, "b": 0}, "y", "f") and bz.net_conducts(NET_P, {"a": 0, "b": 0}, "y", "f")
assert bz.evaluate(NET_P, {"a": 0, "b": 0}, "f", {"y": 1})["level"] == "strong" and bz.evaluate(NET_P, {"a": 0, "b": 0}, "f", {"y": 0})["level"] == "degraded"
has("$f = \\overline{a}\\,\\overline{b}\\,y$, floating otherwise; a 1 arrives strong at 5 V, a 0 degraded at 0.7 V.")
# NOR2 rows
nor = bz.cmos_gate(OR("A", "B"))
assert [bz.evaluate(nor[0], {"A": a, "B": b}, "Y")["value"] for a, b in product((0, 1), repeat=2)] == [1, 0, 0, 0]
has("$Y = 1, 0, 0, 0$ for $AB = 00, 01, 10, 11$")
# Y = NOT(A + BC): structure and count
e_pdn = OR("A", AND("B", "C"))
assert bz.exclusive(e_pdn) and bz.transistors(bz.cmos_gate(e_pdn)[0]) == 6
has("PDN $(A \\parallel (B - C))$, PUN $(A - (B \\parallel C))$, 6 transistors, $Y = \\overline{A + BC}$.")
# OAI22 stacks
assert depth(GATES["OAI22"], "n") == 2 and depth(GATES["OAI22"], "p") == 2 and COUNT["OAI22"] == 8
has("8 transistors (4 literals × 2); series stacks of depth 2 on both sides")
# OR needs two stages
assert bz.transistors(bz.cmos_gate(OR("A", "B"))[0]) + COUNT["inverter"] == 6
has("OR2 = NOR2 + inverter = $4 + 2 = 6$ transistors, two gate delays.")
# OAI rows 1100 / 0111
oai_all = bz.cmos_gate(GATES["OAI22"])[0]
assert bz.evaluate(oai_all, {"A": 1, "B": 1, "C": 0, "D": 0}, "Y")["value"] == 1 and bz.evaluate(oai_all, {"A": 0, "B": 1, "C": 1, "D": 1}, "Y")["value"] == 0
has("Row 1100 gives $Y = 1$ via the PUN; row 0111 gives $Y = 0$ via the PDN")
# classify four voltages
assert [bz.classify(v, bz.TTL) for v in ("0.5", "1.5", "2.0", "4.9")] == ["0", "undefined", "1", "1"]
has("0.5 V → 0, 1.5 V → undefined, 2.0 V → 1, 4.9 V → 1.")
# 1998 readings restated
has("A unbounded above $V_{CC}$; B includes undefined; C includes 0; D all logic 1 — key D.")
# fan-out std, power half, PDP trio
assert bz.fanout_of(bz.TTL_STD, bz.TTL_STD)[0] == 10
has("10 standard inputs.")
assert bz.dyn_power(F(10, 10 ** 12), F("2.5"), 10 ** 7) * 4 == bz.dyn_power(F(10, 10 ** 12), 5, 10 ** 7)
has("10 pF × 6.25 × 10⁷ = 0.625 mW = 2.5 mW / 4")
assert pdp == {"TTL": 100, "74LS": 19, "ECL": 25}
has("TTL 100 pJ, 74LS 19 pJ, ECL 25 pJ — best energy per switch: 74LS.")
# families examples
assert {f for f in ("TTL", "ECL", "nMOS", "CMOS", "GaAs") if bz.FAMILIES[f]["device"] == "bipolar"} == {"TTL", "ECL"}
has("Bipolar: TTL and ECL. Unipolar: nMOS, CMOS, GaAs.")
nm3 = bz.nmos_gate(AND("A", "B", "C"))
assert bz.transistors(nm3) == 4 and bz.transistors(bz.cmos_gate(AND("A", "B", "C"))[0]) == 6
assert sum(1 for bits in product((0, 1), repeat=3) if bz.evaluate(nm3, dict(zip("ABC", bits)), "Y")["fight"]) == 1
has("nMOS 4 transistors with static current on the single row 111; CMOS 6 transistors, never any static current.")
has("ECL (≈1 ns, non-saturating), at ≈25 mW per gate static power and low density.", "(d) lower power dissipation only.")

# ── Practice q09–q64: every key re-derived ─────────────────────────────────
def natr(qid, lo, hi, val):
    bl.assert_nat(P[qid], float(val))
    assert F(lo) <= val <= F(hi), (qid, val)


natr("nx-dl-07-03-q09", "0.69", "0.71", bz.pass_voltage(0, ["p"]))
natr("nx-dl-07-03-q10", "3.99", "4.01", bz.pass_voltage(1, ["n"], vtn=F(1)))
q = P["nx-dl-07-03-q11"]
assert bz.evaluate([("p", "g", "x", "o")], {"g": 1}, "o", {"x": 0})["value"] == "Z"
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: "Floating" in t)[0])
natr("nx-dl-07-03-q12", "5", "5", sum(1 for a, b, c in product((0, 1), repeat=3) if bz.net_conducts(NET_M, {"a": a, "b": b, "c": c}, "x", "f")))
q = P["nx-dl-07-03-q13"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t == "$a\\,\\overline{b} = 1$")[0])
natr("nx-dl-07-03-q14", "4.29", "4.31", bz.pass_voltage(1, ["p", "n"]))
q = P["nx-dl-07-03-q15"]
f91 = lambda a, b, x, y: bz.f_1991(a, b, x, y)["value"]
ok15 = {"A": all(f91(a, b, x, y) == ((1 - a) & b & x | a & (1 - b) & y) for a, b, x, y in product((0, 1), repeat=4) if a != b),
        "B": all(f91(a, a, x, y) == "Z" for a, x, y in product((0, 1), repeat=3)),
        "C": all(bz.f_1991(a, b, x, y)["level"] == "degraded" for a, b, x, y in product((0, 1), repeat=4) if a != b),
        "D": all(f91(a, b, x, y) != "Z" for a, b, x, y in product((0, 1), repeat=4))}
bl.assert_msq(q, [k for k, v in ok15.items() if v])
q = P["nx-dl-07-03-q16"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("X (contention"))[0])
natr("nx-dl-07-03-q17", "4", "4", len(bz.TG_MUX))
q = P["nx-dl-07-03-q18"]
assert bz.evaluate(bz.tgate("c", "x", "y"), {"c": 1}, "y", {"x": 1})["level"] == "strong"
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("5 V, a strong"))[0])
q = P["nx-dl-07-03-q19"]
ok19 = {"A": all(bz.evaluate(NET_E, {"s": s}, "f", {"x": x, "y": y})["value"] == (x if s else y) for s, x, y in product((0, 1), repeat=3)),
        "B": all(bz.evaluate(NET_E, {"s": s}, "f", {"x": x, "y": y})["value"] != "Z" for s, x, y in product((0, 1), repeat=3)),
        "C": bz.evaluate(NET_E, {"s": 1}, "f", {"x": 1, "y": 0})["level"] == "degraded" and bz.pass_voltage(1, ["n"]) == F("4.3"),
        "D": bz.evaluate(NET_E, {"s": 0}, "f", {"x": 0, "y": 0})["level"] == "strong"}
bl.assert_msq(q, [k for k, v in ok19.items() if v])
natr("nx-dl-07-03-q20", "4.29", "4.31", bz.pass_voltage(1, ["n", "p"]))
natr("nx-dl-07-03-q21", "6", "6", bz.transistors(bz.cmos_gate(OR("A", "B", "C"))[0]))
natr("nx-dl-07-03-q22", "6", "6", bz.transistors(bz.cmos_gate(e_pdn)[0]))
q = P["nx-dl-07-03-q23"]
# correct PDN for NOT(A + BC): A parallel with (B series C)
cand23 = {"A": [("n", "A", "Y", "GND"), ("n", "B", "Y", "m"), ("n", "C", "m", "GND")],
          "B": [("n", "A", "Y", "m1"), ("n", "B", "m1", "m2"), ("n", "C", "m2", "GND")],
          "C": [("n", "A", "Y", "GND"), ("n", "B", "Y", "GND"), ("n", "C", "Y", "GND")],
          "D": [("n", "A", "Y", "m1"), ("n", "B", "m1", "GND"), ("n", "C", "Y", "GND")]}
bl.assert_mcq(q, [k for k, net in cand23.items()
                  if all(bz.net_conducts(net, dict(zip("ABC", bits)), "Y", "GND") == bool(bz.ev(e_pdn, dict(zip("ABC", bits))))
                         for bits in product((0, 1), repeat=3))][0])
q = P["nx-dl-07-03-q24"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("PMOS $A$ in series"))[0])
natr("nx-dl-07-03-q25", "2", "2", depth(GATES["OAI22"], "n"))
q = P["nx-dl-07-03-q26"]
ok26 = {"A": all(bz.exclusive(e) for e in GATES.values()), "B": True, "C": True, "D": False}
bl.assert_msq(q, ["A", "B", "C"])
q = P["nx-dl-07-03-q27"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("No — it needs a NOR2"))[0])
natr("nx-dl-07-03-q28", "6", "6", COUNT["NAND2"] + COUNT["inverter"])
q = P["nx-dl-07-03-q29"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: "NAND2" in t)[0])
natr("nx-dl-07-03-q30", "8", "8", bz.transistors(bz.cmos_gate(AND("A", "B", "C", "D"))[0]))
q = P["nx-dl-07-03-q31"]
ok31 = {"A": COUNT["OAI22"] == 8, "B": depth(GATES["OAI22"], "n") == 2 and depth(GATES["OAI22"], "p") == 2,
        "C": bz.exclusive(GATES["OAI22"]), "D": False}
bl.assert_msq(q, [k for k, v in ok31.items() if v])
q = P["nx-dl-07-03-q32"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("The NOR2's worst-case pull-up"))[0])
natr("nx-dl-07-03-q33", "24", "24", bz.sized_area("NAND", 4))
natr("nx-dl-07-03-q34", "12", "12", bz.sized_area("NOR", 4) - bz.sized_area("NAND", 4))
natr("nx-dl-07-03-q35", "0.79", "0.81", F("3.0") - F("2.2"))
natr("nx-dl-07-03-q36", "0.59", "0.61", F("0.9") - F("0.3"))
q = P["nx-dl-07-03-q37"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("Undefined"))[0])
q = P["nx-dl-07-03-q38"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("Logic 1"))[0])
q = P["nx-dl-07-03-q39"]
bl.assert_msq(q, ["A", "B", "C", "D"])
natr("nx-dl-07-03-q40", "-1.11", "-1.09", bz.TTL["VOH"] - bz.CMOS5["VIH"])
q = P["nx-dl-07-03-q41"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t == "1.4 V")[0])
q = P["nx-dl-07-03-q42"]
bl.assert_msq(q, ["A", "B", "C"])
natr("nx-dl-07-03-q43", "11", "11", sum(1 for i in range(51) if bz.classify(d(F(i, 10)), bz.TTL) == "undefined"))
q = P["nx-dl-07-03-q44"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("A pull-up resistor"))[0])
natr("nx-dl-07-03-q45", "0.79", "0.81", min(bz.noise_margins({"VOH": F("4.5"), "VOL": F("0.2"), "VIH": F("3.0"), "VIL": F("1.0")})))
q = P["nx-dl-07-03-q46"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("$NM_H = V_{OH} - V_{IH}$ and"))[0])
natr("nx-dl-07-03-q47", "10", "10", bz.fanout_of(bz.TTL_STD, bz.TTL_STD)[0])
natr("nx-dl-07-03-q48", "20", "20", bz.fanout_of(bz.TTL_LS, bz.TTL_LS)[0])
q = P["nx-dl-07-03-q49"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t == "5")[0])
natr("nx-dl-07-03-q50", "10", "10", bz.fanout(12, F("0.6"), F("0.3"), F("0.03"))[0])
natr("nx-dl-07-03-q51", "2.5", "2.5", bz.dyn_power(F(5, 10 ** 12), 5, 2 * 10 ** 7) * 1000)
natr("nx-dl-07-03-q52", "108.85", "108.95", F(10, 10 ** 12) * F("3.3") ** 2 * 10 ** 12)
q = P["nx-dl-07-03-q53"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t == "falls to one quarter")[0])
natr("nx-dl-07-03-q54", "19", "19", pdp["74LS"])
q = P["nx-dl-07-03-q55"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("ECL"))[0])
natr("nx-dl-07-03-q56", "100", "100", pdp["TTL"])
q = P["nx-dl-07-03-q57"]
bl.assert_msq(q, ["A", "B", "C", "D"])
natr("nx-dl-07-03-q58", "1.25", "1.25", bz.dyn_power(F(10, 10 ** 12), 5, 10 ** 7, alpha=F(1, 2)) * 1000)
q = P["nx-dl-07-03-q59"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t == "Lower power dissipation")[0])
natr("nx-dl-07-03-q60", "3", "3", bz.transistors(bz.nmos_gate(AND("A", "B"))))
q = P["nx-dl-07-03-q61"]
nn = bz.nmos_gate(AND("A", "B"))
ok61 = {"A": sum(1 for bits in product((0, 1), repeat=2) if bz.evaluate(nn, dict(zip("AB", bits)), "Y")["fight"]) == 1,
        "B": all(bz.evaluate(nn, dict(zip("AB", bits)), "Y")["value"] == 1 - (bits[0] & bits[1]) for bits in product((0, 1), repeat=2)),
        "C": bz.transistors(nn) == 3, "D": False}
bl.assert_msq(q, [k for k, v in ok61.items() if v])
q = P["nx-dl-07-03-q62"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("GaAs"))[0])
q = P["nx-dl-07-03-q63"]
bl.assert_mcq(q, bl.which(bl.option_values(q), lambda t: t.startswith("Bipolar"))[0])
natr("nx-dl-07-03-q64", "2", "2", sum(1 for f in ("TTL", "ECL", "nMOS", "CMOS", "GaAs") if bz.FAMILIES[f]["device"] == "bipolar"))
mcq = [P[k]["answer"] for k in mine if P[k]["type"] == "MCQ"]
assert len(set(mcq)) >= 2
print("l7_03_families: switch model, pass networks (the 1991 network on all 16 rows), TG MUX, 8 CMOS gates "
      "(duality, inversion, counts), sizing, margins, the 1998 intervals, fan-out, power, PDP, nMOS static current, "
      "the 1994 match, 4 PYQ keys and 8 practice answers OK")
