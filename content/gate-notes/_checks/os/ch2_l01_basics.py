"""OS Chapter 2, Lesson 1 (scheduling basics): every number in the lesson, its
practice questions and its PYQ keys, re-derived with schedlib; and the lesson's
scenes must be current (_viz_ch2_l01.py)."""
import json
import pathlib
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import make, run, CONTENT  # noqa: E402
import _viz_ch2_l01 as viz  # noqa: E402

S = lambda t, a="fcfs", **k: run(make(t), a, **k)  # noqa: E731
W = lambda r: [r.waiting[p.name] for p in r.procs]  # noqa: E731

# Running example (scenes, FCFS table, metrics).
r = S(viz.JOBS)
assert [(int(s), int(e), l) for s, e, l in r.gantt()] == [(0, 5, "P1"), (5, 8, "P2"), (8, 16, "P3"), (16, 18, "P4")]
assert W(r) == [0, 4, 6, 12] and r.avg_waiting == F(11, 2) and r.avg_turnaround == 10 and r.avg_response == F(11, 2)
# Burst cycle scene: 6 of 15 = 40 %.
a = S([("A", 0, viz.CYCLE)])
assert a.busy() == 6 and a.makespan == 15
# Context-switch example.
c = S(viz.JOBS, cs=1)
assert c.makespan == 21 and c.utilisation() == F(18, 21) and c.avg_turnaround == F(23, 2) and c.avg_waiting == 7
c1 = S(viz.JOBS, cs=1, cs_first=True)
assert c1.makespan == 22 and c1.avg_waiting == 8
# Convoy.
assert S(viz.CONVOY_LONG).avg_waiting == F(21, 2) and S(viz.CONVOY_SHORT).avg_waiting == 3
# I/O overlap scene.
assert S([viz.OVERLAP[0]]).utilisation() == F(1, 3) and S(viz.OVERLAP).utilisation() == F(16, 18)
# Idle-gap scene (P1 0-3, idle 3-5, P2 5-9, P3 9-11).
e = S(viz.IDLE)
assert [(int(s), int(e2), l) for s, e2, l in e.gantt()] == [(0, 3, "P1"), (3, 5, "idle"), (5, 9, "P2"), (9, 11, "P3")]
assert W(e) == [0, 0, 3] and e.avg_waiting == 1 and e.utilisation() == F(9, 11)
# Periodic-jobs scene: waits 0,3,3,6,6,9 in dispatch order, average 4.5.
e = S(viz.PERIODIC)
assert [e.waiting[n] for n, _, _ in sorted(viz.PERIODIC, key=lambda x: x[1])] == [0, 3, 3, 6, 6, 9]
assert e.avg_waiting == F(9, 2) and e.makespan == 27

# Worked examples.
# Preempted-process example (chart given): P1 0–2, P2 2–5, P1 5–9.
assert (9 - 0 - 6, 5 - 1 - 3, 2 - 1) == (3, 1, 1)
e = S([("A", 0, 4), ("B", 0, 9), ("C", 0, 2)])
assert W(e) == [0, 4, 13] and e.avg_turnaround == F(32, 3)
e = S([("P1", 0, 3), ("P2", 5, 4), ("P3", 6, 2)])
assert W(e) == [0, 0, 3] and e.utilisation() == F(9, 11)
e = S([("P1", 0, 4), ("P2", 4, 3), ("P3", 4, 1)])
assert W(e) == [0, 0, 3]
e = S(sorted([(f"X{i}", 6 * i, 4) for i in range(3)] + [(f"Y{i}", 6 * i + 1, 5) for i in range(3)], key=lambda x: x[1]))
assert e.avg_waiting == F(9, 2)
e = S(sorted([(f"X{i}", 8 * i, 4) for i in range(3)] + [(f"Y{i}", 8 * i + 1, 5) for i in range(3)], key=lambda x: x[1]))
assert W(e) == [0, 3, 1, 4, 2, 5] and e.avg_waiting == F(5, 2)
assert S([("J1", 0, 6), ("J2", 0, 3), ("J3", 0, 8), ("J4", 0, 1)]).avg_waiting == 8
assert S([("J4", 0, 1), ("J2", 0, 3), ("J1", 0, 6), ("J3", 0, 8)]).avg_waiting == F(15, 4)
e = S([("P", 0, [3, 4, 2])])
assert e.turnaround["P"] == 9 and e.waiting["P"] == 0 and e.utilisation() == F(5, 9)


def period(algo, q=None):
    """Long-run period of two processes alternating CPU 20 / I/O 80."""
    b = [20, 80] * 6 + [20]
    g = S([("P1", 0, b), ("P2", 0, b)], algo, quantum=q).gantt()
    starts = [s for s, _, l in g if l == "P1" and (not g.index((s, _, l)) or g[g.index((s, _, l)) - 1][2] == "idle")]
    return starts[3] - starts[2]


assert period("fcfs") == 100 and period("rr", 10) == 110 and period("rr", 5) == 115
# The 2003 walkthrough scene shows one stretched period of each policy.
gf = S([("P1", 0, viz.B2003), ("P2", 0, viz.B2003)], "fcfs").gantt()
gr = S([("P1", 0, viz.B2003), ("P2", 0, viz.B2003)], "rr", quantum=5).gantt()
assert [x for x in gf if x[1] <= 120] == [(0, 10, "P1"), (10, 20, "P2"), (20, 100, "idle"), (100, 110, "P1"), (110, 120, "P2")]
assert [x for x in gr if x[1] <= 120] == [(0, 5, "P1"), (5, 10, "P2"), (10, 15, "P1"), (15, 20, "P2"), (20, 105, "idle"), (105, 110, "P1"), (110, 115, "P2"), (115, 120, "P1")]
# New worked examples: response time of an interactive process, and the average identity.
assert (14 - 5 - 4, 9 - 5, 14 - 5) == (5, 4, 9)  # ex-rt-interactive: WT, RT, TAT
r = S(viz.JOBS)
assert r.avg_turnaround - r.avg_waiting == F(18, 4)  # ex-avg-identity: avg TAT − avg WT = avg BT

# PYQ keys.
A = [(f"A{i}", 10 * i, 6) for i in range(1, 6)]
C = [(f"C{i}", 11 * i, 8) for i in range(1, 6)]
e = S(sorted(A + C, key=lambda x: x[1]))
assert e.avg_waiting == F(19, 2)  # cse-2026-1-cs-54: 9.5
# ... its walkthrough scene's numbers: dispatch order, gantt, per-job waits.
order = sorted(A + C, key=lambda x: x[1])
assert [(int(s), int(en), l) for s, en, l in e.gantt() if l != "idle"] == [
    (10, 16, "A1"), (16, 24, "C1"), (24, 30, "A2"), (30, 38, "C2"), (38, 44, "A3"),
    (44, 52, "C3"), (52, 58, "A4"), (58, 66, "C4"), (66, 72, "A5"), (72, 80, "C5")]
assert [e.waiting[n] for n, _, _ in order] == [0, 5, 4, 8, 8, 11, 12, 14, 16, 17]
assert sum(e.waiting[n] for n, _, _ in order) == 95 and e.makespan == 80
b = [10, 90] * 6 + [10]


def util(algo, q=None):
    g = S([("P1", 0, b), ("P2", 0, b)], algo, quantum=q).gantt()
    idle = [s for s, _, l in g if l == "idle"]
    return F(20, idle[3] - idle[2])


assert util("fcfs") == F(20, 100) and util("rr", 5) == F(20, 105) and util("sjf") == F(20, 100)  # cse-2003-cs-77: D

# Practice answers.
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "02-cpu-scheduling" / "practice.json").read_text()) if q["id"].startswith("nx-os-02-01-")}
e = S([("P1", 0, 7), ("P2", 2, 4), ("P3", 3, 1), ("P4", 9, 3)])
assert e.avg_turnaround == F(31, 4) and P["q03"]["answer"] == [7.75, 7.75] and e.avg_waiting == 4
e = S([("P1", 0, 2), ("P2", 6, 3), ("P3", 7, 4)])
lo, hi = P["q04"]["answer"]
assert lo <= 100 * float(e.utilisation()) <= hi
e = S([("P1", 0, 4), ("P2", 1, 6), ("P3", 2, 2)], cs=1)
lo, hi = P["q05"]["answer"]
assert e.avg_waiting == F(14, 3) and lo <= float(e.avg_waiting) <= hi + 0.005
assert S([("P1", 0, 4), ("P2", 1, 6), ("P3", 2, 2)]).avg_waiting == F(11, 3)
e = S([("A", 0, [2, 3, 2]), ("B", 0, 4)])
assert e.completion["A"] == 8 and P["q06"]["answer"] == "B"
d = S([("J1", 0, 10), ("J2", 0, 2), ("J3", 0, 4), ("J4", 0, 1)]).avg_waiting - S([("J4", 0, 1), ("J2", 0, 2), ("J3", 0, 4), ("J1", 0, 10)]).avg_waiting
assert d == F(27, 4) and P["q07"]["answer"] == [6.75, 6.75]
e = S(sorted([(f"X{i}", 5 * i, 3) for i in range(4)] + [(f"Y{i}", 5 * i + 1, 3) for i in range(4)], key=lambda x: x[1]))
assert e.avg_waiting == F(5, 2) and P["q08"]["answer"] == [2.5, 2.5]
assert F(4, 5) * 100 == P["q10"]["answer"][0]
assert [round(100 * q / (q + 0.5), 1) for q in (2, 10, 50)] == [80.0, 95.2, 99.0]

# Scenes are current, and every scene has 8-25 steps (the upgrade bar).
for name, fn in viz.SCENES.items():
    spec = fn()
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(s["caption"]) <= 400 for s in spec["steps"]), name
    viz.save_viz(name, spec)
print("ch2_l01_basics: ok")
