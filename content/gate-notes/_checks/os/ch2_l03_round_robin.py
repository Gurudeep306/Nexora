"""OS Chapter 2, Lesson 3 (round robin): every number in the lesson, its practice
questions and its PYQ keys, re-derived with schedlib and the independent RR
simulator _rrlib (each checks the other); and the lesson's scenes must be current
(_viz_ch2_l03.py)."""
import json
import math
import pathlib
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import make, run, CONTENT  # noqa: E402
from _rrlib import rr, switches, pairs, processor_sharing  # noqa: E402
import _viz_ch2_l03 as viz  # noqa: E402

S = lambda t, a="fcfs", **k: run(make(t), a, **k)  # noqa: E731
G = lambda g: [(int(s), int(e), l) for s, e, l in g]  # noqa: E731


def R(table, q, tie="arrival-first"):
    """RR from _rrlib, cross-checked against schedlib whenever the convention is schedlib's."""
    r = rr(table, q, tie)
    if tie == "arrival-first":
        s = S(table, "rr", quantum=q)
        assert r.gantt() == s.gantt(), (table, q)
        assert r.completion == s.completion
    return r


def avgs(r):
    return r.avg("turnaround"), r.avg("waiting"), r.avg("response")


J = viz.JOBS
# ── Running example, q = 2 (scene 1 and the table) ──
r = R(J, 2)
assert G(r.gantt()) == [(0, 2, "P1"), (2, 4, "P2"), (4, 6, "P3"), (6, 8, "P1"), (8, 10, "P4"), (10, 11, "P2"), (11, 13, "P3"), (13, 14, "P1"), (14, 18, "P3")]
assert r.completion == {"P1": 14, "P2": 11, "P3": 18, "P4": 10}
assert [r.turnaround(n) for n in ("P1", "P2", "P3", "P4")] == [14, 10, 16, 6]
assert [r.waiting(n) for n in ("P1", "P2", "P3", "P4")] == [9, 7, 8, 4]
assert [r.response(n) for n in ("P1", "P2", "P3", "P4")] == [0, 1, 2, 4]
assert avgs(r) == (F(23, 2), 7, F(7, 4))
fc = S(J)
assert (fc.avg_turnaround, fc.avg_waiting, fc.avg_response) == (10, F(11, 2), F(11, 2))
# ── Same-instant rule on the running example (scene 2) ──
b = R(J, 2, "preempted-first")
assert (b.avg("turnaround"), b.avg("waiting")) == (F(43, 4), F(25, 4))
assert [s.end for s in r.slices if s.why == "expire" and any(r.arrival[m] == s.end for m in s.arrived)] == [2, 4]

# ── Worked examples ──
e = R([("A", 0, 4), ("B", 0, 2), ("C", 0, 3)], 2)  # ex-rr-basic
assert e.completion == {"A": 8, "B": 4, "C": 9} and e.avg("turnaround") == 7 and e.avg("response") == 2
e = R([("P1", 0, 4), ("P2", 1, 5), ("P3", 3, 2)], 2)  # ex-rr-arrivals
assert G(e.gantt()) == [(0, 2, "P1"), (2, 4, "P2"), (4, 6, "P1"), (6, 8, "P3"), (8, 11, "P2")]
assert [s.after for s in e.slices][:2] == [["P2", "P1"], ["P1", "P3", "P2"]]
assert [e.turnaround(n) for n in ("P1", "P2", "P3")] == [6, 10, 5] and e.avg("turnaround") == 7
assert [e.waiting(n) for n in ("P1", "P2", "P3")] == [2, 5, 3] and e.avg("waiting") == F(10, 3)
assert switches(e.gantt()) == 4 and len(e.slices) == 6  # P2's last two slices merge: no switch
ta, tb = R([("P1", 0, 4), ("P2", 2, 2)], 2), R([("P1", 0, 4), ("P2", 2, 2)], 2, "preempted-first")  # ex-rr-tie
assert ta.completion == {"P1": 6, "P2": 4} and tb.completion == {"P1": 4, "P2": 6}
assert (ta.response("P2"), tb.response("P2")) == (0, 2) and ta.avg("turnaround") == tb.avg("turnaround") == 4
assert (5 - 1) * 20 == 80  # ex-rr-response
assert F(100 - 6 * 2, 6 - 1) == F(88, 5)  # ex-rr-bound-switch: 17.6
assert F(8, 10) == F(4, 5) and round(float(100 * F(16, 18)), 1) == 88.9 and round(float(100 * F(4, 6)), 1) == 66.7  # ex-rr-util
assert F(3, 4) * 100 == 75  # ex-rr-short-bursts (q irrelevant)
# ex-rr-choose-q
qmin = next(q for q in (F(k, 10) for k in range(1, 200)) if F(1, 2) / (q + F(1, 2)) <= F(1, 10))
assert qmin == F(9, 2) and F(60 - 5, 9) == F(55, 9) and round(float(F(55, 9)), 2) == 6.11
assert F(60 - F(13, 2), 12) < F(9, 2)  # 13 processes: no quantum works
assert R(J, 8).gantt() == fc.gantt() and R(J, 7).gantt() != fc.gantt()  # ex-rr-fcfs-limit
assert all(R(J, q).gantt() == fc.gantt() for q in range(8, 15))
# Quantum sweep (scene 5, table and text).
sweep = {q: R(J, q) for q in range(1, 9)}
assert [sweep[q].avg("turnaround") for q in range(1, 9)] == [11, F(23, 2), F(41, 4), F(45, 4), F(39, 4), 10, F(41, 4), 10]
assert [switches(sweep[q].gantt()) for q in range(1, 9)] == [13, 8, 5, 5, 4, 4, 4, 3]
# Equal jobs: nL − (n − 1)q/2.
e = R([("J1", 0, 6), ("J2", 0, 6), ("J3", 0, 6)], 2)
assert e.completion == {"J1": 14, "J2": 16, "J3": 18} and e.avg("turnaround") == 16 == 3 * 6 - F(2 * 2, 2)
assert S([("J1", 0, 6), ("J2", 0, 6), ("J3", 0, 6)]).avg_turnaround == 12 and e.avg("response") == 2
for n, L, q in [(3, 6, 2), (4, 6, 3), (5, 4, 1), (2, 10, 5)]:
    assert R([(f"J{i}", 0, L) for i in range(n)], q).avg("turnaround") == n * L - F((n - 1) * q, 2)
# ex-rr-sweep
J0 = [(f"J{i + 1}", 0, x) for i, x in enumerate((3, 5, 2, 6))]
assert [R(J0, q).avg("turnaround") for q in range(1, 7)] == [F(23, 2), F(45, 4), 10, F(21, 2), F(37, 4), F(37, 4)]
assert R(J0, 1).completion == {"J1": 9, "J2": 14, "J3": 7, "J4": 16}
assert R(J0, 4).completion == {"J1": 3, "J2": 14, "J3": 9, "J4": 16}
# ex-ps: processor sharing and RR with q = 1 next to it.
assert processor_sharing([2, 5, 8]) == [6, 12, 15]
assert [R([("a", 0, 2), ("b", 0, 5), ("c", 0, 8)], 1).completion[n] for n in "abc"] == [4, 11, 15]
assert [rr([("a", 0, 2), ("b", 0, 5), ("c", 0, 8)], F(1, 10)).completion[n] for n in "abc"] == [F(29, 5), F(119, 10), 15]
small = rr([("a", 0, 2), ("b", 0, 5), ("c", 0, 8)], F(1, 100))
assert all(abs(small.completion[n] - x) <= F(3, 100) for n, x in zip("abc", [6, 12, 15]))


# Quantum-1 shortcut, checked against simulation on many orders.
def shortcut(bursts, p):
    return sum(min(b, bursts[p]) for b in bursts[:p]) + bursts[p] + sum(min(b, bursts[p] - 1) for b in bursts[p + 1:])


import itertools  # noqa: E402
for bs in itertools.product(range(1, 6), repeat=4):
    sim = R([(f"j{i}", 0, x) for i, x in enumerate(bs)], 1)
    assert all(sim.completion[f"j{i}"] == shortcut(list(bs), i) for i in range(4)), bs
assert shortcut([3, 1, 5, 2], 0) == 8 == R([("J1", 0, 3), ("J2", 0, 1), ("J3", 0, 5), ("J4", 0, 2)], 1).completion["J1"]
e = R([("J1", 0, 5), ("J2", 0, 2), ("J3", 0, 7), ("J4", 0, 3)], 2)  # ex-rr-q2-shortcut
assert e.completion["J1"] == 14 and G(e.gantt())[-1] == (14, 17, "J3")
# Context switches.
c = R(viz.CS_JOBS, viz.CS_Q)
assert switches(c.gantt()) == 7 and len(c.gantt()) == 8 == sum(math.ceil(b / viz.CS_Q) for _, _, b in viz.CS_JOBS)
e = R([("A", 0, 5), ("B", 0, 3), ("C", 0, 4)], 2)  # ex-rr-count-cs
assert switches(e.gantt()) == 6 and switches(e.gantt(), count_first=True) == 7


def pattern_ok(bx, by, bz):  # ex-rr-reverse
    g = R([("X", 0, bx), ("Y", 0, by), ("Z", 0, bz)], 3).gantt()
    p = pairs(g)
    into_x = sum(v for (a, z), v in p.items() if z == "X")
    return p.get(("Y", "Z"), 0) == 2 and p.get(("Z", "Y"), 0) == 1 and into_x == 0


assert [pattern_ok(*o) for o in [(2, 5, 5), (3, 6, 9), (1, 4, 4), (3, 7, 5)]] == [True, True, True, False]
assert [l for *_, l in R([("X", 0, 3), ("Y", 0, 6), ("Z", 0, 9)], 3).gantt()] == ["X", "Y", "Z", "Y", "Z"]
# Response bound scene.
rb = S(viz.BOUND, "rr", quantum=viz.BQ, cs=viz.BS)
assert rb.makespan == 31 and rb.utilisation() == F(24, 31)
# Overhead scene.
o2 = S(viz.OVER, "rr", quantum=2, cs=1)
o4 = S(viz.OVER, "rr", quantum=4, cs=1)
assert (o2.makespan, o4.makespan) == (17, 14) and (switches(o2.gantt()), switches(o4.gantt())) == (5, 2)
assert [round(float(100 * F(q, q + 1)), 1) for q in viz.UTIL_Q] == [50.0, 66.7, 80.0, 88.9, 94.1]
# RR with I/O scene.
io = S(viz.IO_JOBS, "rr", quantum=viz.IO_Q)
assert io.completion == {"A": 12, "B": 20, "C": 16} and io.busy() == 19 and io.makespan == 20
assert [(int(a), int(b)) for a, b, l in io.gantt() if l == "idle"] == [(13, 14)]
# ex-rr-io (our GATE 2014 style example).
loop = lambda tc, k=4: [tc, 60] * (k - 1) + [tc]  # noqa: E731
e = S([("A", 0, loop(20)), ("B", 2, loop(50)), ("C", 4, loop(30))], "rr", quantum=10)


def first_burst_end(res, name, need):
    got = 0
    for s, t, l in res.segments:
        if l == name:
            got += t - s
            if got == need:
                return t


assert first_burst_end(e, "C", 30) == 80 and first_burst_end(e, "A", 20) == 40 and first_burst_end(e, "B", 50) == 100
# Virtual round robin example: B's long-run CPU share.


def share(vrr, horizon=600):
    """Three CPU-bound processes and B (CPU 2, I/O 3, repeating), q = 10, free switches."""
    main, aux, t, b_cpu = ["B", "A1", "A2", "A3"], [], 0, 0
    b_back = None
    while t < horizon:
        if b_back is not None and b_back <= t:
            (aux if vrr else main).append("B")
            b_back = None
        n = aux.pop(0) if aux else main.pop(0)
        run_for = 2 if n == "B" else 10
        end = t + run_for
        if b_back is not None and b_back <= end and n != "B":
            # B returns during this slice: it is queued at its return time, before the slice ends.
            (aux if vrr else main).append("B")
            b_back = None
        if n == "B":
            b_cpu += 2 if t >= horizon / 2 else 0
            b_back = end + 3
        else:
            main.append(n)
        t = end
    return F(b_cpu, int(horizon / 2))


assert abs(share(False) - F(2, 32)) < F(1, 100) and abs(share(True) - F(2, 12)) < F(1, 100)
# RR against SJF (ex-rr-vs-sjf) and the comparison scene.
JS = [("P1", 0, 6), ("P2", 0, 3), ("P3", 0, 9), ("P4", 0, 2)]
assert S(JS, "sjf").avg_turnaround == F(19, 2) and R(JS, 3).avg("turnaround") == F(51, 4)
assert R(JS, 3).completion == {"P1": 14, "P2": 6, "P3": 20, "P4": 11}
cmp = {a: S(J, a) for a in ("fcfs", "sjf", "srtf")}
assert [(x.avg_waiting, x.avg_response) for x in cmp.values()] == [(F(11, 2), F(11, 2)), (F(15, 4), F(15, 4)), (F(13, 4), 2)]
# ex-rr-orders
JO = [("P1", 0, 6), ("P2", 2, 8), ("P3", 4, 3)]
assert S(JO).completion == {"P1": 6, "P2": 14, "P3": 17}
assert R(JO, 3).order() == ["P1", "P3", "P2"] == rr(JO, 3, "preempted-first").order()
# check-rr
assert round(float(100 * F(5, 6)), 1) == 83.3 and 3 * 5 + 4 * 1 == 19

# ── PYQ keys ──
Q = {q["id"]: q for q in json.loads((pathlib.Path(__file__).resolve().parents[4] / "src" / "gate" / "questions.json").read_text())["questions"]}
assert R([("p", 0, 4), ("q", 0, 1), ("r", 0, 8), ("s", 0, 1), ("t", 0, 2)], 1).completion["p"] == 11 == shortcut([4, 1, 8, 1, 2], 0)
assert Q["cse-1993-ii-a-7-10"]["answer"] == ["C"]
assert R([("A", 0, 4), ("B", 0, 1), ("C", 0, 8), ("D", 0, 1)], 1).completion["A"] == 9 and Q["cse-1996-a-45"]["answer"] == "D"
assert Q["cse-1997-a-21"]["answer"] == "C"  # A-2 (SCAN), B-4 (FIFO), C-1 (RR), D-3 (LIFO): option C "2 4 1 3"
assert Q["cse-1997-a-21"]["options"][2]["t"].split() == ["2", "4", "1", "3"]
# cse-1998-a-52: (n − 1)q + ns ≤ t, checked numerically by simulation for n = 4, s = 1, q = 3.
p1 = [(x, y) for x, y, l in rb.gantt() if l == "P1"]
assert p1[1][0] - p1[0][1] == (4 - 1) * 3 + 4 * 1 == 13 and p1[1][0] - p1[0][0] == 4 * (3 + 1)
assert True and Q["cse-1998-a-52"]["answer"] == "A"
JP = [("P1", 0, 5), ("P2", 1, 7), ("P3", 3, 4)]
fco = sorted(S(JP).completion, key=S(JP).completion.get)
assert fco == ["P1", "P2", "P3"] and R(JP, 2).order() == ["P1", "P3", "P2"] == rr(JP, 2, "preempted-first").order()
assert Q["cse-2012-cs-31"]["answer"] == "C"
e = S([("A", 0, [100, 500] * 99 + [100]), ("B", 5, [350, 500] * 99 + [350]), ("C", 10, [200, 500] * 99 + [200])], "rr", quantum=50)
assert first_burst_end(e, "C", 200) + 500 == 1000 == Q["cse-2014-2-cs-32"]["answer"]
J20 = [("P1", 0, 8), ("P2", 0, 7), ("P3", 0, 2), ("P4", 0, 4)]
assert abs(S(J20, "sjf").avg_turnaround - R(J20, 4).avg("turnaround")) == F(21, 4) and Q["cse-2020-cs-50"]["answer"] == 5.25


def gate22(p, q, r_, s):
    pr = pairs(R([("P", 0, p), ("Q", 0, q), ("R", 0, r_), ("S", 0, s)], 4).gantt())
    return pr.get(("S", "Q"), 0) == 1 and pr.get(("R", "Q"), 0) == 1 and pr.get(("Q", "R"), 0) == 2 and pr.get(("S", "P"), 0) == 0


assert [gate22(*o) for o in [(4, 10, 6, 2), (2, 9, 5, 1), (4, 12, 5, 4), (3, 7, 7, 3)]] == [True, True, True, False]
assert Q["cse-2022-cs-32"]["answer"] == "D"
assert Q["it-2008-it-55"]["answer"] == "C"  # q > every burst: rr-large-q, checked above

# ── Practice answers ──
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "02-cpu-scheduling" / "practice.json").read_text()) if q["id"].startswith("nx-os-02-03-")}
assert len(P) == 12
assert P["q01"]["answer"] == "B"
assert R([("a", 0, 3), ("b", 0, 2), ("c", 0, 6), ("d", 0, 1), ("e", 0, 4)], 1).completion["e"] == 14 == shortcut([3, 2, 6, 1, 4], 4)
assert P["q02"]["answer"] == [14, 14]
assert P["q03"]["answer"] == "A"
assert F(45 - 5 * 1, 5 - 1) == 10 and P["q04"]["answer"] == [10, 10]
assert sorted(S(JO).completion, key=S(JO).completion.get) == ["P1", "P2", "P3"] and R(JO, 3).order() == ["P1", "P3", "P2"] and P["q05"]["answer"] == "C"
e = S([("A", 0, [30, 40] * 3 + [30]), ("B", 5, [20, 40] * 3 + [20]), ("C", 10, [40, 40] * 3 + [40])], "rr", quantum=10)
assert first_burst_end(e, "C", 40) == 90 and P["q06"]["answer"] == [130, 130]
J7 = [("P1", 0, 5), ("P2", 0, 9), ("P3", 0, 3), ("P4", 0, 6)]
assert S(J7, "sjf").avg_turnaround == 12 and R(J7, 4).avg("turnaround") == 18 and P["q07"]["answer"] == [6, 6]


def pattern8(a, b_, c_):
    p = pairs(R([("A", 0, a), ("B", 0, b_), ("C", 0, c_)], 2).gantt())
    return p.get(("B", "C"), 0) == 2 and p.get(("C", "B"), 0) == 1


assert [pattern8(*o) for o in [(2, 3, 5), (1, 4, 4), (2, 5, 3), (1, 3, 4)]] == [True, True, False, True] and P["q08"]["answer"] == "C"
assert F(12, F(25, 2)) * 100 == 96 and P["q09"]["answer"] == [96, 96]
e = R([("P1", 0, 7), ("P2", 0, 4), ("P3", 0, 9), ("P4", 0, 3)], 3)
assert switches(e.gantt()) == 8 and len(e.gantt()) == 9 and P["q10"]["answer"] == [8, 8]
assert P["q11"]["answer"] == ["A", "D"] and sweep[2].avg("turnaround") > sweep[1].avg("turnaround")
J12 = [("P1", 0, 3), ("P2", 1, 4), ("P3", 2, 2)]
a12 = R(J12, 2).avg("waiting")
assert a12 == F(10, 3) and rr(J12, 2, "preempted-first").avg("waiting") == 3
lo, hi = P["q12"]["answer"]
assert lo <= float(a12) <= hi

# Every practice question points at blocks that exist in the lesson.
lesson = (CONTENT / "02-cpu-scheduling" / "03-round-robin.md").read_text()
for q in P.values():
    for blk in q["blocks"]:
        assert f"#{blk} " in lesson or f"#{blk}}}" in lesson, (q["id"], blk)

# PYQ walkthrough scenes: every number they show.
assert rr(viz.P93, 1).completion["p"] == 11                      # pyq-1993
assert rr(viz.P96, 1).completion["A"] == 9                       # pyq-1996
assert rr(viz.P12, 2).order() == ["P1", "P3", "P2"]               # pyq-2012
assert abs(S(viz.P20, "sjf").avg_turnaround - rr(viz.P20, 4).avg("turnaround")) == F(21, 4)  # pyq-2020


def p22_ok(p, q_, r_, s_):  # pyq-2022
    pr = pairs(rr([("P", 0, p), ("Q", 0, q_), ("R", 0, r_), ("S", 0, s_)], viz.P22_Q).gantt())
    return pr.get(("S", "Q"), 0) == 1 and pr.get(("R", "Q"), 0) == 1 and pr.get(("Q", "R"), 0) == 2 and pr.get(("S", "P"), 0) == 0


assert [p22_ok(*o[1:]) for o in viz.P22_OPTS] == [True, True, True, False]
e1 = S(viz.P14, "rr", quantum=viz.P14_Q)                         # pyq-2014, first iteration only
got = 0
for s, t, l in e1.segments:
    if l == "C":
        got += t - s
        if got == 200:
            assert t + viz.P14_TIO == 1000
            break
assert rr(J, 10).gantt() == fc.gantt()                           # pyq-2008

# Scenes are current, and each meets the animation bar (8–25 steps, captions ≤ 400 chars).
for name, fn in viz.SCENES.items():
    spec = fn()
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(s["caption"]) <= 400 for s in spec["steps"]), name
    viz.save_viz(name, spec)
print("ch2_l03_round_robin: ok")
