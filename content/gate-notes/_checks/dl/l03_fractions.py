"""Checks for dl/01-number-systems/03-fractions-fixed-point: fraction expansions (with cycle
detection), the termination test, truncation errors, fixed-point ranges and representability,
PYQ keys and practice answers. Exact arithmetic with Fraction only."""
import json
import pathlib
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import numlib as nl  # noqa: E402

L = nl.lesson_text("03-fractions-fixed-point.md")
has = lambda *s: nl.must_contain(L, *s)
v = lambda s, b: nl.value(s, b)
exp = nl.expand_fraction

# Repeated multiplication.
assert exp(F(5, 8), 2) == ("101", "") and [r[1] for r in nl.frac_steps(F(5, 8), 2)[0]] == [F(5, 4), F(1, 2), 1]
assert v("0.1101", 2) == F(13, 16) and v("0.1011", 2) == F(11, 16)
has("$0.8125 = (0.1101)_2$", "$(0.1011)_2 = 0.6875$")
assert exp(F(13, 32), 2) == ("01101", "") and [r[2] for r in nl.frac_steps(F(13, 32), 2)[0]] == [0, 1, 1, 0, 1]
assert nl.to_base_mixed(F(107, 8), 2, 3) == "1101.011" and exp(F(3, 8), 2) == ("011", "")
assert exp(F(3, 10), 2) == ("0", "1001") and nl.frac_digits(F(3, 10), 2, 6) == "010011"
assert v("0.010011", 2) == F(19, 64) and F(3, 10) - F(19, 64) == F(1, 320) == F(3125, 10 ** 6) and F(1, 64) == F(15625, 10 ** 6)
has("$0.3 - 0.296875 = 0.003125 < 2^{-6} = 0.015625$")
assert nl.to_base_mixed(F(733, 16), 16, 1) == "2D.D" and F(733, 16) == F(458125, 10000)
assert exp(F(7, 10), 8) == ("5", "4631")
has("$(0.5\\overline{4631})_8$", "(0.0\\overline{1001})_2", "$0.40625 = (0.01101)_2$", "$13.375 = (1101.011)_2$", "$45.8125 = (2D.D)_{16}$")
assert exp(F(1, 10), 2) == ("0", "0011")

# Termination theorem and examples.
for p in range(1, 60):
    for q in range(1, 60):
        for b in (2, 3, 5, 6, 8, 10, 16):
            x = F(p, q) - int(F(p, q))
            assert (exp(x, b, 400)[1] == "") == nl.terminates(x, b), (p, q, b)
assert nl.terminates(F(3, 8), 2) and not nl.terminates(F(1, 5), 2) and exp(F(1, 5), 2) == ("", "0011")
assert nl.terminates(F(1, 5), 10) and exp(F(1, 5), 5) == ("1", "")
assert exp(F(7, 12), 6) == ("33", "") and F(3, 6) + F(3, 36) == F(7, 12)
assert exp(F(1, 3), 3) == ("1", "") and exp(F(1, 3), 2) == ("", "01")
assert exp(F(1, 7), 2) == ("", "001")
assert not nl.terminates(F(1, 20), 2) and F(5, 10) == F(1, 2)

# Fixed point.
assert nl.fixed_range(5, 3) == (0, F(255, 8), F(1, 8), 256) and F(255, 8) == 31 + F(7, 8)
assert nl.fixed_range(8, 4)[1] == F(4095, 16) == 256 - F(1, 16)
assert v("1111.11", 2) == F(63, 4) == 16 - F(1, 4)
for i in range(1, 9):
    for f in range(0, 9):
        mn, mx, res, cnt = nl.fixed_range(i, f)
        assert mx == 2 ** i - res and cnt == 2 ** (i + f)
assert nl.fixed_representable(F(19, 8), 4, 4) and nl.fixed_bits(F(19, 8), 4, 4) == "0010.0110" and F(19, 8) * 16 == 38
reps = {x: nl.fixed_representable(x, 5, 3) for x in (F(165, 8), F(73, 10), F(40), F(1, 16))}
assert [x for x, ok in reps.items() if ok] == [F(165, 8)] and F(165, 8) == F(20625, 1000)
assert all(not nl.fixed_representable(F(1, 10), i, f) for i in range(1, 10) for f in range(0, 30))
assert nl.fixed_representable(F(255, 8), 5, 3) and not nl.fixed_representable(F(319, 10), 5, 3)
assert nl.q_range(4, 4) == (-8, F(127, 16), F(1, 16)) and F(127, 16) == F(79375, 10000)
assert nl.fixed_bits(F(45, 4), 5, 3) == "01011.010"
assert F(2, 16) + F(5, 256) == F(14453125, 10 ** 8)
has("0.14453125", "$255.9375$", "31.875 = 32 - \\tfrac18$")

# PYQ keys.
bank = {q["id"]: q for q in json.loads((nl.ROOT / "src" / "gate" / "questions.json").read_text())["questions"]}
key = lambda i: str(bank[i]["answer"])
assert exp(F(1, 4), 2) == ("01", "") and key("cse-2002-a-14") == "B"
x = v("0.1101", 2)
assert x == F(8125, 10000) and 1 + 2 == 3 and key("cse-2021-2-cs-18") in ("3 to 3", "3")
assert key("cse-2017-1-cs-7") == "D"
fx = lambda val: nl.fixed_representable(val, 5, 3)
assert [fx(F(315, 10)), fx(F(875, 1000)), fx(F(121, 10)), fx(F(3001, 1000))] == [True, True, False, False] and key("cse-2018-cs-33") == "C"
diff = v("C012.25", 16) - v("10111001110.101", 2)
assert nl.to_base(int(diff), 8) == "135103" and exp(diff - int(diff), 8) == ("412", "") and key("it-2007-cs-42") == "A"

# Practice.
P = nl.practice()
nl.assert_nat(P["nx-dl-01-03-q01"], exp(F(11, 16), 2)[0].count("1"))
q = P["nx-dl-01-03-q02"]
vals = {"A": F(1, 2), "B": F(1, 5), "C": F(3, 8), "D": F(1, 20)}
nl.assert_msq(q, [k for k, x in vals.items() if nl.terminates(x, 2)])
nl.assert_nat(P["nx-dl-01-03-q03"], nl.fixed_range(6, 4)[1])
assert nl.fixed_range(6, 4)[1] == F(1023, 16)
q = P["nx-dl-01-03-q04"]
vals = {"A": F(159375, 10000), "B": F(71, 10), "C": F(1, 16), "D": F(16)}
nl.assert_msq(q, [k for k, x in vals.items() if nl.fixed_representable(x, 4, 4)])
q = P["nx-dl-01-03-q05"]
nl.assert_mcq(q, [k for k, t in nl.option_values(q).items() if F(t.strip("$")) == v("0.101", 2) + v("0.3", 8)][0])
err = F(7, 10) - v("0." + nl.frac_digits(F(7, 10), 2, 4), 2)
nl.assert_nat(P["nx-dl-01-03-q06"], err)
assert exp(F(7, 10), 2) == ("1", "0110") and F(7, 10) - F(5, 8) == F(75, 1000)
q = P["nx-dl-01-03-q07"]
lo, hi, res = nl.q_range(8, 8)
assert lo == -128 and hi == F(12799609375, 10 ** 8) and res == F(1, 256)
nl.assert_mcq(q, "A")
nl.assert_nat(P["nx-dl-01-03-q08"], len(exp(F(1, 5), 2)[1]))
x = v("0.11", 2)
nl.assert_nat(P["nx-dl-01-03-q09"], int(str(float(x))[2]) + int(str(float(x))[3]))
qt = lambda i: json.dumps(P[i], ensure_ascii=False)
nl.must_contain(qt("nx-dl-01-03-q06"), "= 0.6875", "= 0.0125", where="q06")
nl.must_contain(qt("nx-dl-01-03-q04"), "= 255", "= 113.6", "= 256", where="q04")

# New worked examples (quality pass).
assert exp(F(5, 9), 3) == ("12", "") and F(1, 3) + F(2, 9) == F(5, 9)
assert exp(F(1, 10), 8) == ("0", "6314")
assert exp(F(11, 16), 16) == ("B", "") and F(11, 16) == F(6875, 10000)
assert nl.to_base_mixed(F(13, 5), 8, 8) == "2.46314631" and exp(F(3, 5), 8) == ("", "4631")
assert exp(F(1, 5), 4) == ("", "03")
assert len(exp(F(1, 7), 2)[1]) == 3 and len(exp(F(1, 10), 2)[1]) == 4
assert nl.value("0.01010", 2) == F(5, 16) and F(1, 3) - F(5, 16) == F(1, 48) and F(1, 48) < F(1, 32)
assert nl.value("0.0101", 2) == F(5, 16) and F(5, 16) - F(3, 10) == F(1, 80) and F(3, 10) - F(1, 4) == F(1, 20)
_d8 = nl.frac_digits(F(85, 100), 2, 8)
assert _d8 == "11011001" and nl.value("0." + _d8, 2) == F(217, 256) and F(85, 100) - F(217, 256) == F(3, 1280) < F(1, 256)
assert abs(F(1, 3) - F(5, 16)) == F(1, 48) and abs(F(1, 3) - F(3, 8)) == F(1, 24) and F(1, 48) <= F(1, 32)
assert nl.fixed_range(8, 8) == (0, F(65535, 256), F(1, 256), 65536)
assert nl.fixed_range(10, 10)[1] == F(1048575, 1024) and 2 ** 10 - F(1, 1024) == F(1048575, 1024)
assert int(nl.to_twos(-40, 8), 2) == 216 and nl.from_twos("11011000") == -40
assert nl.q_range(4, 4) == (-8, F(127, 16), F(1, 16)) and nl.to_twos(-40, 8)[:4] + "." + nl.to_twos(-40, 8)[4:] == "1101.1000"
assert F(2, 16) + F(5, 256) == F(37, 256) and F(37, 256) == F(14453125, 10 ** 8)
d8 = v("0.5", 8) - v("0.25", 8)
assert d8 == F(19, 64) and exp(d8, 8) == ("23", "") and F(2, 8) + F(3, 64) == F(19, 64)
has("$5/9 = (0.12)_3$", "$(0.0\\overline{6314})_8$", "$(0.B)_{16}$", "$(2.\\overline{4631})_8$",
    "$(0.\\overline{03})_4$", "$\\tfrac1{48} \\approx 0.0208 < 2^{-5}$", "$0.0125 \\le \\tfrac12 \\cdot 2^{-4} = 0.03125$",
    "$[0, 255.99609375]$", "1023.9990234375", "$1101.1000$", "$0.14453125$", "$(0.23)_8$")

# Practice q10–q60: every key re-derived.
Q = {q["id"]: q for q in json.loads((nl.ROOT / "content/gate-notes/dl/01-number-systems/practice.json").read_text())}
assert int(nl.frac_digits(F(11, 16), 2, 4), 2) == Q["nx-dl-01-03-q10"]["answer"] == 11
assert int(nl.frac_digits(F(7, 10), 8, 4), 8) == Q["nx-dl-01-03-q11"]["answer"] == 2867
assert int(nl.frac_digits(F(59, 64), 16, 1), 16) == Q["nx-dl-01-03-q12"]["answer"] == 14
assert int("11011", 2) == Q["nx-dl-01-03-q13"]["answer"] == 27
nl.assert_msq(Q["nx-dl-01-03-q14"], [k for k, x in zip("ABCD", (F(3, 8), F(7, 10), F(1, 16), F(5, 12))) if nl.terminates(x, 2)])
assert int(nl.frac_digits(F(5, 12), 6, 2), 6) == Q["nx-dl-01-03-q15"]["answer"] == 15
_t = v("0." + nl.frac_digits(F(7, 10), 2, 4), 2)
nl.assert_nat(Q["nx-dl-01-03-q16"], round(float((F(7, 10) - _t) * 1000)))
nl.assert_mcq(Q["nx-dl-01-03-q17"], "B")
nl.assert_mcq(Q["nx-dl-01-03-q18"], "B")
assert int(nl.fixed_range(10, 6)[1] * 64) == Q["nx-dl-01-03-q19"]["answer"] == 65535
assert int(F(1, 32) * 1000) == Q["nx-dl-01-03-q20"]["answer"] == 31
nl.assert_mcq(Q["nx-dl-01-03-q21"], "B")
nl.assert_msq(Q["nx-dl-01-03-q22"], [k for k, x in zip("ABCD", (F(159375, 10000), F(71, 10), F(1, 16), F(16))) if nl.fixed_representable(x, 4, 4)])
nl.assert_mcq(Q["nx-dl-01-03-q23"], "A")
_f = 0
while F(1, 2 ** _f) > F(1, 20): _f += 1
_i = 0
while 2 ** _i - F(1, 2 ** _f) < 200: _i += 1
assert (_i, _f) == (8, 5)
nl.assert_nat(Q["nx-dl-01-03-q24"], _i + _f)
nl.assert_mcq(Q["nx-dl-01-03-q25"], "C")
nl.assert_nat(Q["nx-dl-01-03-q26"], int(nl.to_twos(-40, 8), 2))
nl.assert_nat(Q["nx-dl-01-03-q27"], 37)
_d = v("0.5", 8) - v("0.25", 8)
nl.assert_nat(Q["nx-dl-01-03-q28"], int(nl.frac_digits(_d, 8, 2), 8))
nl.assert_nat(Q["nx-dl-01-03-q29"], len(exp(F(1, 10), 2)[1]))
nl.assert_nat(Q["nx-dl-01-03-q30"], int(nl.frac_digits(F(5, 9), 3, 2), 3))
nl.assert_nat(Q["nx-dl-01-03-q31"], int(v("0.1011", 2) * 16))
assert int(nl.fixed_range(8, 8)[1] * 256) == Q["nx-dl-01-03-q32"]["answer"] == 65535
_f = 0
while F(1, 2 ** _f) > F(1, 10): _f += 1
_i = 0
while 2 ** _i - F(1, 2 ** _f) < 50: _i += 1
assert (_i, _f) == (6, 4)
nl.assert_nat(Q["nx-dl-01-03-q33"], _i + _f)
nl.assert_nat(Q["nx-dl-01-03-q34"], 63)
nl.assert_msq(Q["nx-dl-01-03-q35"], [k for k, x in zip("ABCD", (F(1, 8), F(1, 3), F(5, 16), F(1, 6))) if nl.terminates(x, 8)])
_th = v("0." + nl.frac_digits(F(7, 10), 16, 3), 16)
nl.assert_nat(Q["nx-dl-01-03-q36"], int((F(7, 10) - _th) * 4096))
nl.assert_mcq(Q["nx-dl-01-03-q37"], "C")
nl.assert_mcq(Q["nx-dl-01-03-q38"], "B")
nl.assert_nat(Q["nx-dl-01-03-q39"], 155 + 16 * int(nl.frac_digits(F(625, 1000), 16, 1), 16))
assert int(nl.q_range(8, 8)[1] * 256) == Q["nx-dl-01-03-q40"]["answer"] == 32767
nl.assert_msq(Q["nx-dl-01-03-q41"], [k for k, x in zip("ABCD", (F(165, 8), F(73, 10), F(40), F(1, 16))) if nl.fixed_representable(x, 5, 3)])
nl.assert_nat(Q["nx-dl-01-03-q42"], len(exp(F(1, 7), 2)[1]))
nl.assert_nat(Q["nx-dl-01-03-q43"], len(exp(F(1, 5), 4)[1]))
nl.assert_nat(Q["nx-dl-01-03-q44"], nl.frac_digits(F(85, 100), 2, 8).count("1"))
nl.assert_mcq(Q["nx-dl-01-03-q45"], "D")
_t = v("0." + nl.frac_digits(F(1, 3), 2, 8), 2)
nl.assert_nat(Q["nx-dl-01-03-q46"], int((F(1, 3) - _t) * 256))
nl.assert_msq(Q["nx-dl-01-03-q47"], [chr(65 + i) for i, b in enumerate((2, 6, 12, 10)) if nl.terminates(F(1, 6), b)])
_f = 0
while F(1, 2 ** _f) > F(1, 1000): _f += 1
_i = 0
while 2 ** _i - F(1, 2 ** _f) < 10: _i += 1
assert (_i, _f) == (4, 10)
nl.assert_mcq(Q["nx-dl-01-03-q48"], "B")
nl.assert_nat(Q["nx-dl-01-03-q49"], int(v("0.8", 16) * 16))
nl.assert_msq(Q["nx-dl-01-03-q50"], ["A", "C"])
nl.assert_nat(Q["nx-dl-01-03-q51"], int("".join(f"{int(c, 8):03b}" for c in "24"), 2))
nl.assert_nat(Q["nx-dl-01-03-q52"], int(nl.frac_digits(F(3, 8), 16, 1), 16))
nl.assert_mcq(Q["nx-dl-01-03-q53"], "B")
nl.assert_mcq(Q["nx-dl-01-03-q54"], "C")
nl.assert_nat(Q["nx-dl-01-03-q55"], int(nl.to_twos(56, 8), 2))
nl.assert_msq(Q["nx-dl-01-03-q56"], [chr(65 + i) for i, x in enumerate((F(1, 2), F(1, 4), F(1, 5), F(1, 8), F(1, 16))) if nl.terminates(x, 2)])
nl.assert_nat(Q["nx-dl-01-03-q57"], int(v("101.11", 2) * 4))
_f = 0
while F(1, 2 ** _f) > F(1, 100): _f += 1
_i = 0
while 2 ** _i - F(1, 2 ** _f) < F(39, 10): _i += 1
assert (_i, _f) == (2, 7)
nl.assert_mcq(Q["nx-dl-01-03-q58"], "C")
nl.assert_nat(Q["nx-dl-01-03-q59"], int(v("0.7", 8) * 8))
nl.assert_msq(Q["nx-dl-01-03-q60"], ["A", "C"])
assert sum(1 for q in P if q.startswith("nx-dl-01-03")) == 60

print("l03_fractions: every value in the lesson, its PYQ keys and its practice answers check out")
