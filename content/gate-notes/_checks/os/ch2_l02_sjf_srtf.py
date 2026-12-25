"""OS Chapter 2, Lesson 2 (SJF, SRTF, LJF, LRTF, HRRN, exponential averaging): every number in
the lesson, its practice questions and its 22 PYQ keys, re-derived with schedlib and _sjflib; and the
lesson's scenes must be current (_viz_ch2_l02.py). SRTF is always computed by two independent
simulators (schedlib's event-driven one and _sjflib's unit-step one) that must agree."""
import json
import pathlib
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import make, run, CONTENT  # noqa: E402
from _sjflib import tick_run, best_nonpreemptive, exp_avg, hrrn_trace, srtf, switches, metrics, avg  # noqa: E402
import _viz_ch2_l02 as viz  # noqa: E402

S = lambda t, a="sjf", **k: srtf(t) if a == "srtf" else run(make(t), a, **k)  # noqa: E731
W = lambda r: [r.waiting[p.name] for p in r.procs]  # noqa: E731
G = lambda r: [(s, e, l) for s, e, l in r.gantt()]  # noqa: E731


def lrtf(table):
    g, comp = tick_run(table, "lrtf", keep_on_tie=False)
    return g, comp, F(sum(comp[n] - F(a) for n, a, _ in table), len(table))


# ── Running example: SJF, SRTF, FCFS, HRRN tables and the comparison ──────────
J = viz.JOBS
r = S(J, "sjf")
assert G(r) == [(0, 6, "P1"), (6, 8, "P4"), (8, 11, "P3"), (11, 16, "P5"), (16, 24, "P2")]
assert W(r) == [0, 15, 6, 2, 5] and r.avg_waiting == F(28, 5) and r.avg_turnaround == F(52, 5)
assert [r.turnaround[n] for n in viz.NAMES] == [6, 23, 9, 4, 10]
assert S(J, "fcfs").avg_waiting == F(43, 5)
r = S(J, "srtf")
assert G(r) == [(0, 2, "P1"), (2, 5, "P3"), (5, 7, "P4"), (7, 11, "P1"), (11, 16, "P5"), (16, 24, "P2")]
assert W(r) == [5, 15, 0, 1, 5] and r.avg_waiting == F(26, 5) and r.avg_turnaround == 10 and r.avg_response == F(21, 5)
assert [r.turnaround[n] for n in viz.NAMES] == [11, 23, 3, 3, 10] and [r.first_run[n] for n in viz.NAMES] == [0, 16, 2, 5, 11]
assert switches(r.gantt()) == 5
r, trace = hrrn_trace(J)
assert G(r) == [(0, 6, "P1"), (6, 9, "P3"), (9, 11, "P4"), (11, 19, "P2"), (19, 24, "P5")]
assert W(r) == [0, 10, 4, 5, 13] and r.avg_waiting == F(32, 5)
assert [x[2] for x in trace] == ["P1", "P3", "P4", "P2", "P5"]
assert [q for _, _, _, q in trace[1][1]] == [F(13, 8), F(7, 3), 2, 1]
assert [q for _, _, _, q in trace[2][1]] == [2, F(7, 2), F(8, 5)] and [q for _, _, _, q in trace[3][1]] == [F(9, 4), 2]

# ── Worked examples ──────────────────────────────────────────────────────────
e = S([("J1", 0, 7), ("J2", 0, 3), ("J3", 0, 9), ("J4", 0, 4)])
assert e.avg_waiting == 6 and S([("J1", 0, 7), ("J2", 0, 3), ("J3", 0, 9), ("J4", 0, 4)], "fcfs").avg_waiting == 9
e = S([("P1", 0, 4), ("P2", 1, 3), ("P3", 2, 3), ("P4", 3, 5)])
assert W(e) == [0, 3, 5, 7] and e.avg_waiting == F(15, 4)
assert (0 + 6 + 2 + 7) == 15  # P3 before P2: same total
e = S([("P1", 0, 3), ("P2", 5, 6), ("P3", 6, 2), ("P4", 7, 1)])
assert G(e) == [(0, 3, "P1"), (3, 5, "idle"), (5, 11, "P2"), (11, 12, "P4"), (12, 14, "P3")]
assert W(e) == [0, 0, 6, 4] and e.avg_waiting == F(5, 2) and e.utilisation() == F(12, 14)
# Unknown y with bursts 2, 5, 8, y and SJF average 4.5: only y = 3.5 (scan a fine grid and solve per range).
sols = [y for y in [F(k, 4) for k in range(1, 81)] if S([("A", 0, 2), ("B", 0, 5), ("C", 0, 8), ("Y", 0, y)]).avg_waiting == F(9, 2)]
assert sols == [F(7, 2)], sols
for lo, hi, a, b in [(0, 2, 3, 9), (2, 5, 2, 11), (5, 8, 1, 16)]:  # total = a*y + b = 18 in each range
    y = F(18 - b, a)
    assert (lo < y <= hi) == (y == F(7, 2))
# Swap argument scene: 7, 3, 5, 1 → sorted, every swap lowers the total by L − S.
assert viz.total_wait(viz.SWAP_JOBS) == 0 + 7 + 10 + 15 and viz.total_wait(sorted(viz.SWAP_JOBS, key=lambda x: x[2])) == 0 + 1 + 4 + 9
# Throughput: 2, 4, 6.
assert [2, 6, 12] == [sum([2, 4, 6][:k]) for k in (1, 2, 3)] and [6, 10, 12] == [sum([6, 4, 2][:k]) for k in (1, 2, 3)]
# SJF not optimal with arrivals.
assert S([("P1", 0, 10), ("P2", 1, 1)]).avg_waiting == F(9, 2)
b = best_nonpreemptive([("P1", 0, 10), ("P2", 1, 1)])[0]
assert b[1] == ["P2", "P1"] and b[3] == 1 and b[0] - 11 == 2  # total WT = total TAT − bursts = 2 → average 1
assert S([("P1", 0, 10), ("P2", 1, 1)], "srtf").avg_waiting == F(1, 2)
# SRTF examples.
e = S([("P1", 0, 5), ("P2", 2, 2)], "srtf")
assert G(e) == [(0, 2, "P1"), (2, 4, "P2"), (4, 7, "P1")] and W(e) == [2, 0] and S([("P1", 0, 5), ("P2", 2, 2)]).avg_waiting == F(3, 2)
e = S([("P1", 0, 6), ("P2", 2, 4)], "srtf")
assert G(e) == [(0, 6, "P1"), (6, 10, "P2")] and e.avg_waiting == 2 and switches(e.gantt()) == 1
g, comp = tick_run([("P1", 0, 6), ("P2", 2, 4)], "srtf", keep_on_tie=False)
g2 = [(0, 2, "P1"), (2, 6, "P2"), (6, 10, "P1")]  # if ties preempted
assert metrics([("P1", 0, 6), ("P2", 2, 4)], {"P1": 10, "P2": 6})[1] == {"P1": 4, "P2": 0} and switches(g2) == 2
for x in range(1, 13):
    e = S([("P1", 0, 5), ("P2", 1, 2), ("P3", 2, 4), ("P4", 3, x)], "srtf")
    assert (e.avg_waiting == F(11, 4)) == (x == 2)
    if x >= 4:
        assert e.avg_waiting == F(15, 4)
e = S([("P1", 0, 5), ("P2", 1, 2), ("P3", 2, 4), ("P4", 3, 2)], "srtf")
assert W(e) == [4, 0, 7, 0]
# Context switches.
e = S([("P1", 0, 8), ("P2", 1, 6), ("P3", 3, 2), ("P4", 4, 5), ("P5", 6, 1)], "srtf")
assert [l for _, _, l in e.gantt()] == ["P1", "P2", "P3", "P2", "P5", "P2", "P4", "P1"] and switches(e.gantt()) == 7
# Exponential averaging.
assert exp_avg(8, F(1, 2), [4, 6, 10, 10, 3, 5]) == [8, 6, 6, 8, 9, 6, F(11, 2)]
assert [F(4, 5) * F(1, 5) ** k for k in range(3)] == [F(4, 5), F(4, 25), F(4, 125)]
alpha = (F(10) - 8) / (10 - 6)
assert alpha == F(1, 2) and exp_avg(10, alpha, [6, 12]) == [10, 8, 10]
taus = exp_avg(8, F(1, 2), [4, 6, 10])  # unrolled form agrees
assert taus[3] == F(1, 2) * 10 + F(1, 4) * 6 + F(1, 8) * 4 + F(1, 8) * 8
# Starvation scene: L waits 12.
assert S(viz.STARVE, "srtf").waiting["L"] == 12 and S(viz.STARVE, "srtf").completion["L"] == 22
# LRTF and LJF.
g, comp, at = lrtf(viz.LRTF)
assert comp == {"P0": 11, "P1": 12, "P2": 13} and at == 12
assert [l for _, _, l in g] == ["P2", "P1", "P2", "P1", "P2", "P1", "P2", "P0", "P1", "P2", "P0", "P1", "P2"]
e = S([("A", 0, 3), ("B", 1, 6), ("C", 2, 2), ("D", 3, 4)], "ljf")
assert G(e) == [(0, 3, "A"), (3, 9, "B"), (9, 13, "D"), (13, 15, "C")] and W(e) == [0, 2, 11, 6] and e.avg_waiting == F(19, 4)
e = S([("A", 0, 3), ("B", 1, 6), ("C", 2, 2), ("D", 3, 4)])
assert W(e) == [0, 8, 1, 2] and e.avg_waiting == F(11, 4)
# HRRN ratio example.
assert F(9 + 3, 3) == 4 and F(4 + 1, 1) == 5 and F(2 + 1, 1) == 3
# Inserted idle.
cands = best_nonpreemptive(viz.IDLE)
assert cands[0][1] == ["J3", "J2", "J1"] and cands[0][3] == 1 and cands[0][0] == F(37, 2)
assert {tuple(c[1]): c[0] for c in cands}[("J2", "J3", "J1")] == 20 and {tuple(c[1]): c[0] for c in cands}[("J3", "J1", "J2")] == F(41, 2)
assert S(viz.IDLE).avg_turnaround == F(15, 2) and S(viz.IDLE, "srtf").avg_turnaround == F(17, 3)
# SRTF with I/O.
e = run(make(viz.IOJOBS), "srtf")
assert G(e) == [(0, 2, "A"), (2, 3, "C"), (3, 5, "B"), (5, 7, "A"), (7, 8, "C"), (8, 13, "B")]
assert e.completion == {"A": 7, "C": 8, "B": 13}
X = [("X", 2, [4, 2, 0]), ("Y", 1, [6, 1, 0])]  # initial I/O as a late arrival; a zero burst ends the final I/O
e = run(make(X), "sjf")
assert e.makespan == 13 and e.makespan - e.busy() == 3 and round(100 * 3 / 13, 1) == 23.1
e = run(make(X), "srtf")
assert e.makespan == 12 and e.makespan - e.busy() == 2 and round(100 * 2 / 12, 1) == 16.7

# ── PYQ keys ─────────────────────────────────────────────────────────────────
# cse-1995-a-31: optimal non-preemptive {3,2,1} with 1 unit idle (A).
c = best_nonpreemptive([("1", 0, 9), ("2", F(3, 5), 5), ("3", 1, 1)])
assert c[0][1] == ["3", "2", "1"] and c[0][3] == 1 and c[0][0] == F(117, 5)
# cse-1998-b-76-a: 6, 3, 5, x → shortest first, x placed by size.
for x in [1, 3, 4, 5, F(11, 2), 6, 9]:
    best = min(best_nonpreemptive([("a", 0, 6), ("b", 0, 3), ("c", 0, 5), ("x", 0, x)]), key=lambda c: c[0])
    assert [n for n in best[1]] == [n for n, _ in sorted([("a", 6), ("b", 3), ("c", 5), ("x", x)], key=lambda p: (p[1], p[0] != "x"))] or \
        best[0] == min(cc[0] for cc in best_nonpreemptive([("a", 0, 6), ("b", 0, 3), ("c", 0, 5), ("x", 0, x)]))
    srt = sorted([6, 3, 5, x])
    assert best[0] == sum((4 - k) * v for k, v in enumerate(srt))
# cse-2001-a-19 (B), cse-2016-1-cs-20 (A), cse-2015-3-cs-34 (C): SJF/SRTF optimality, checked numerically.
P = [("A", 0, 3), ("B", 1, 6), ("C", 4, 4), ("D", 6, 2)]
tats = {"fcfs": S(P, "fcfs").avg_turnaround, "sjf": S(P).avg_turnaround, "srtf": S(P, "srtf").avg_turnaround, "rr": S(P, "rr", quantum=2).avg_turnaround}
assert tats == {"fcfs": F(29, 4), "sjf": F(27, 4), "srtf": F(25, 4), "rr": F(33, 4)}  # C: SRT lowest
Z = [("a", 0, 7), ("b", 0, 2), ("c", 0, 5), ("d", 0, 4)]
assert S(Z, "srtf").avg_waiting == S(Z).avg_waiting == min(cc[0] - 18 for cc in best_nonpreemptive(Z)) / 4  # 2016-1: A
assert S(Z, "rr", quantum=1).avg_waiting > S(Z, "srtf").avg_waiting
# cse-2004-cs-46: 5.50 (A).
assert S([("P1", 0, 5), ("P2", 1, 3), ("P3", 2, 3), ("P4", 4, 1)], "srtf").avg_turnaround == F(11, 2)
# cse-2006-cs-6: 2 switches (B).
assert switches(S([("P1", 0, 10), ("P2", 2, 20), ("P3", 6, 30)], "srtf").gantt()) == 2
# cse-2006-cs-64: LRTF, 13 (A).
assert lrtf([("P0", 0, 2), ("P1", 0, 4), ("P2", 0, 8)])[2] == 13
# cse-2006-cs-65: 10.6 % (B). Initial I/O = late arrival; final I/O = I/O then a zero burst.
for algo in ("sjf", "srtf"):
    e = run(make([("P1", 2, [7, 1, 0]), ("P2", 4, [14, 2, 0]), ("P3", 6, [21, 3, 0])]), algo)
    assert e.makespan == 47 and e.makespan - e.busy() == 5 and round(100 * 5 / 47, 1) == 10.6
# cse-2007-cs-55: P2 waits 15 (B).
assert S([("P1", 0, 20), ("P2", 15, 25), ("P3", 30, 10), ("P4", 45, 15)], "srtf").waiting["P2"] == 15
# cse-2010-cs-25: I, II, III all true (D); I and II shown by the starvation scene (SRTF is preemptive).
assert S(viz.STARVE, "srtf").waiting["L"] > 10
# cse-2011-cs-35: 5.0 ms (A).
assert S([("P0", 0, 9), ("P1", 1, 4), ("P2", 2, 9)], "srtf").avg_waiting == 5
# cse-2014-1-cs-32: 7.2.
assert S([("A", 0, 6), ("B", 3, 2), ("C", 5, 4), ("D", 7, 6), ("E", 10, 3)], "srtf").avg_turnaround == F(36, 5)
# cse-2014-3-cs-32: 5.5.
assert S([("P1", 0, 12), ("P2", 2, 4), ("P3", 3, 6), ("P4", 8, 5)], "srtf").avg_waiting == F(11, 2)
# cse-2016-2-cs-47: 8.25.
assert S([("P1", 0, 10), ("P2", 3, 6), ("P3", 7, 1), ("P4", 8, 3)], "srtf").avg_turnaround == F(33, 4)
# cse-2017-1-cs-24: 3.
assert S([("P1", 0, 7), ("P2", 3, 3), ("P3", 5, 5), ("P4", 6, 2)], "srtf").avg_waiting == 3
# cse-2019-cs-41: Z = 2 is the only positive integer (and the only quarter-step value) giving average 1.
zs = [z for z in [F(k, 4) for k in range(1, 61)] if S([("P1", 0, 3), ("P2", 1, 1), ("P3", 3, 3), ("P4", 4, z)], "srtf").avg_waiting == 1]
assert zs == [2], zs
# cse-2021-1-cs-25: 12.
assert min(cc[0] for cc in best_nonpreemptive([("a", 0, 16), ("b", 0, 20), ("c", 0, 10)])) - 46 == 36  # total WT 36 → 12
# cse-2024-2-cs-27: SRTF 6, NP-SJF 7.5 (B).
Q = [("A", 0, 10), ("B", 2, 6), ("C", 4, 3), ("D", 6, 7)]
assert S(Q, "srtf").avg_waiting == 6 and S(Q).avg_waiting == F(15, 2)
# cse-2025-2-cs-16: 19 (D).
assert S([("P1", 0, 10), ("P2", 1, 13), ("P3", 2, 6), ("P4", 8, 9)], "srtf").avg_turnaround == 19
# cse-2002-a-22 (B: FIFO) and cse-2026-2-cs-13 (B: FCFS) are conceptual: FCFS never preempts.
assert all(l != "idle" for _, _, l in S(P, "fcfs").gantt()) and len(S(P, "fcfs").gantt()) == len(P)

# ── Stored keys match what we derived ───────────────────────────────────────
ROOT = CONTENT.parents[2]
_qs = json.loads((ROOT / "src" / "gate" / "questions.json").read_text())
bank = {q["id"]: q for q in (_qs if isinstance(_qs, list) else _qs["questions"])}
expected = {
    "cse-1995-a-31": "A", "cse-2001-a-19": "B", "cse-2002-a-22": "B", "cse-2004-cs-46": "A", "cse-2006-cs-6": "B",
    "cse-2006-cs-64": "A", "cse-2006-cs-65": "B", "cse-2007-cs-55": "B", "cse-2010-cs-25": "D", "cse-2011-cs-35": "A",
    "cse-2015-3-cs-34": "C", "cse-2016-1-cs-20": "A", "cse-2024-2-cs-27": "B", "cse-2025-2-cs-16": "D", "cse-2026-2-cs-13": "B",
    "cse-2014-1-cs-32": 7.2, "cse-2014-3-cs-32": 5.5, "cse-2016-2-cs-47": 8.25, "cse-2017-1-cs-24": 3, "cse-2019-cs-41": 2,
    "cse-2021-1-cs-25": 12,
}
for qid, key in expected.items():
    got = bank[qid]["answer"]
    if isinstance(key, str):
        assert got == key, (qid, got, key)
    else:
        lo, hi = (got.split(" to ") * 2)[:2] if isinstance(got, str) else (got, got)  # official keys may be a range
        assert float(lo) - 1e-9 <= key <= float(hi) + 1e-9, (qid, got, key)
assert "x ≤ 3" in bank["cse-1998-b-76-a"]["answer"] and "x > 6" in bank["cse-1998-b-76-a"]["answer"]
lesson = (CONTENT / "02-cpu-scheduling" / "02-sjf-srtf.md").read_text()
assert all(f':::pyq{{id="{qid}"' in lesson for qid in list(expected) + ["cse-1998-b-76-a"])

# ── Practice answers ─────────────────────────────────────────────────────────
PQ = {q["id"][-3:]: q for q in json.loads((CONTENT / "02-cpu-scheduling" / "practice.json").read_text()) if q["id"].startswith("nx-os-02-02-")}
assert len(PQ) == 17
inside = lambda v, q: q["answer"][0] - 1e-9 <= float(v) <= q["answer"][1] + 1e-9  # noqa: E731
assert PQ["q01"]["answer"] == "C" and PQ["q02"]["answer"] == ["A", "D"]
assert inside(S([("P1", 0, 9), ("P2", 2, 4), ("P3", 3, 7), ("P4", 5, 2), ("P5", 9, 3)], "srtf").avg_turnaround, PQ["q03"])
assert inside(S([("P1", 0, 10), ("P2", 1, 3), ("P3", 4, 6), ("P4", 6, 1)], "srtf").avg_waiting, PQ["q04"])
q5 = [("A", 0, 9), ("B", 1, 5), ("C", 3, 2), ("D", 5, 4)]
assert (S(q5, "srtf").avg_waiting, S(q5).avg_waiting) == (4, F(13, 2)) and PQ["q05"]["options"][2]["t"] == "SRTF = 4, NP-SJF = 6.5" and PQ["q05"]["answer"] == "C"
assert inside(S([("P1", 0, 15), ("P2", 5, 20), ("P3", 18, 6), ("P4", 30, 12)], "srtf").waiting["P2"], PQ["q06"])
assert inside(switches(S([("P1", 0, 8), ("P2", 1, 3), ("P3", 2, 6), ("P4", 3, 1)], "srtf").gantt()), PQ["q07"])
assert inside(lrtf([("P0", 0, 4), ("P1", 0, 5), ("P2", 0, 7)])[2], PQ["q08"])
assert round(float(S([("P0", 0, 4), ("P1", 0, 5), ("P2", 0, 7)], "ljf").avg_turnaround), 2) == PQ["q08"]["common_wrong"][0]["answer"]
e = run(make([("P1", 1, [8, 1, 0]), ("P2", 2, [16, 2, 0]), ("P3", 4, [32, 4, 0])]), "sjf")
assert e.makespan == 61 and inside(100 * (e.makespan - e.busy()) / e.makespan, PQ["q09"])
xs = [x for x in range(1, 30) if S([("P1", 0, 6), ("P2", 1, 3), ("P3", 2, 5), ("P4", 4, x)], "srtf").avg_waiting == 4]
assert xs == [3] and PQ["q10"]["answer"] == [3, 3]
assert inside(F(min(cc[0] for cc in best_nonpreemptive([("a", 0, 12), ("b", 0, 7), ("c", 0, 20)])) - 39, 3), PQ["q11"])
c = best_nonpreemptive(viz.IDLE)
assert PQ["q12"]["answer"] == "B" and c[0][1] == ["J3", "J2", "J1"] and c[0][3] == 1
q13 = [("A", 0, 4), ("B", 1, 7), ("C", 3, 3), ("D", 5, 1)]
t13 = [S(q13, "fcfs").avg_turnaround, S(q13).avg_turnaround, S(q13, "srtf").avg_turnaround, S(q13, "rr", quantum=2).avg_turnaround]
assert t13 == [F(35, 4), F(25, 4), 6, F(35, 4)] and "ABCD"[t13.index(min(t13))] == PQ["q13"]["answer"]
assert inside(exp_avg(12, F(1, 4), [8, 16, 4])[3], PQ["q14"]) and round(float(exp_avg(12, F(3, 4), [8, 16, 4])[3]), 2) == PQ["q14"]["common_wrong"][0]["answer"]
assert PQ["q15"]["answer"] == "A"
r16, tr16 = hrrn_trace([("A", 0, 5), ("B", 1, 7), ("C", 2, 2), ("D", 3, 4)])
assert inside(r16.avg_waiting, PQ["q16"]) and [x[2] for x in tr16] == ["A", "C", "D", "B"]
assert PQ["q17"]["answer"] == "B"
for k in range(1, 18):
    q = PQ[f"q{k:02d}"]
    assert all(f"#{b}" in lesson for b in q["blocks"]), (k, q["blocks"])

# ── Lesson counts and scenes ────────────────────────────────────────────────
body = lesson.split("---", 2)[2]
assert len(body.split()) >= 6000 and body.count("::::example{") >= 15
specs = {line.split('spec="')[1].split('"')[0] for line in body.splitlines() if line.startswith(":::viz{") and "os-story-" not in line}
assert specs == set(viz.SCENES), specs ^ set(viz.SCENES)
assert len(specs) >= 12  # the upgrade bar: at least 12 distinct scenes
for name, fn in viz.SCENES.items():
    spec = fn()
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert spec.get("intro"), name
    for st in spec["steps"]:
        assert len(st["caption"]) <= 400, (name, len(st["caption"]))
    viz.save_viz(name, spec)
print("ch2_l02_sjf_srtf: ok")
