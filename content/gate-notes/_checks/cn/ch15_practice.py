"""Chapter 15: every practice answer, and every wrong number we explain, worked out from the words of the question."""
import json
import os
import sys
from fractions import Fraction as F

sys.path.insert(0, os.path.dirname(__file__))
from _lib_signals import bits_for, boxes, critical, crossing, fdm, fit, frames, nyquist, ratio, shannon, sines
from cnlib import ROOT

P = {q["id"][-6:]: q for q in json.load(open(os.path.join(ROOT, "content/gate-notes/cn/15-physical-layer/practice.json"), encoding="utf-8"))}
M = 10**6
got, wrong = {}, {}

# Lesson 1.
got["01-q01"], wrong["01-q01"] = 1 / F(4, 8), [F(1, 4), F(4, 8)]
got["01-q02"] = "ABCD"[[2, 4, 8, 16].index(sines([1, 0], 8 * M)[0] / M)]
assert sines([1, 1, 0, 0], 8 * M)[0] == 2 * M
got["01-q03"] = next(m for m in range(2, 999) if 6000 * bits_for(m + 1) > 36_000)
wrong["01-q03"] = [6, 2 * 6]
got["01-q04"], wrong["01-q04"] = round(40 * ratio(-14) * ratio(4) * ratio(-10), 9), [4, 40 - 20]
got["01-q05"], wrong["01-q05"] = sines([1] * 4 + [0] * 4, 2400)[0], [sines([1, 0], 2400)[0], F(2400, 4)]

# Lesson 2.
got["02-q01"], wrong["02-q01"] = nyquist(6, 8), [6 * 3, 2 * 6 * 8]
got["02-q02"], wrong["02-q02"] = shannon(2, 63), [2 * shannon(2, 63)]
now = shannon(1, 1000)
grown = dict(A=shannon(2, 1000), B=shannon(1, 2000), C=shannon(1, 1000 / 0.5), D=now)
got["02-q03"] = [k for k, v in grown.items() if abs(v / now - 2) < 1e-9][0]
got["02-q04"], wrong["02-q04"] = min(nyquist(4, 4), shannon(4, 255)), [shannon(4, 255)]
got["02-q05"], wrong["02-q05"] = max(m for m in range(2, 100) if nyquist(1, m) <= shannon(1, 63) + 1e-9), [64]

# Lesson 3. A symbol of QPSK is (amplitude, frequency, phase, start); only what is the same in all four stays.
symbols = [(1, 1, a, a) for a in (45, 135, 225, 315)]
got["03-q01"] = [k for k, values in zip("ABCD", zip(*symbols)) if len(set(values)) == 1]
got["03-q02"], wrong["03-q02"] = F(36, bits_for(16)), [F(36, 16), 36 * 4]
got["03-q03"] = {("PSK", 3): "C"}[("PSK", bits_for(8))]
got["03-q04"], wrong["03-q04"] = 2 * 10 * bits_for(500), [10 * bits_for(500), 20 * 8]
got["03-q05"], wrong["03-q05"] = F(bits_for(64), bits_for(16)), [F(64, 16), bits_for(64) - bits_for(16)]

# Lesson 4.
got["04-q01"], wrong["04-q01"] = fdm(12, 4, F(1, 2)), [12 * F(9, 2), 48]
got["04-q02"] = ["A", "C"]
got["04-q03"], wrong["04-q03"] = frames(32_000, 8) * (8 * 8 + 2) / 1000, [8 * 32, F(8000 * 66, 1000)]
bits = F(2_048_000) * F(125, M)
got["04-q04"], wrong["04-q04"] = bits / 8, [bits, bits / 8 - 2]
got["04-q05"], wrong["04-q05"] = fit(500, 9, 1), [500 // 9]

# Lesson 5.
got["05-q01"], wrong["05-q01"] = F(600_000 * 3, 2 * 3 * 10**8) * 1000, [crossing(600) * 1000]
held = {k: n1 > n2 and a > critical(n1, n2) for k, (n1, n2, a) in dict(A=(1.5, 1.5, 80), B=(1.45, 1.5, 80), C=(1.5, 1.3, 70), D=(1.5, 1.3, 50)).items() if n1 > n2 or k in "AB"}
got["05-q02"] = [k for k, ok in held.items() if ok][0]
assert round(critical(1.5, 1.3), 1) == 60.1
up = F(10_000, 10 * M) * 1000 + crossing(36_000) * 1000
got["05-q03"], wrong["05-q03"] = 2 * up, [up, 2 * up - 1]
layer = dict(A="physical", B="physical", C="data link", D="physical")
got["05-q04"] = [k for k, v in layer.items() if v == "physical"]
got["05-q05"], wrong["05-q05"] = boxes(1050, 200), [boxes(1050, 200) + 1]

assert set(got) == set(P), set(got) ^ set(P)
for q, want in got.items():
    assert P[q]["answer"] == want, (q, P[q]["answer"], want)
for q, numbers in wrong.items():
    assert sorted(float(w["answer"]) for w in P[q]["common_wrong"]) == sorted(map(float, numbers)), (q, list(map(float, numbers)))
print(f"{len(got)} practice answers hold; wrong numbers explained: {len(wrong)}")
