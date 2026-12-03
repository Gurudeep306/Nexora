"""OS Chapter 2, Lesson 4 (priority scheduling, aging, multilevel queues): every number
in the lesson, its practice questions and its PYQ keys, re-derived with schedlib and
mlfqlib; and the lesson's scenes must be current (_viz_ch2_l04.py)."""
import json
import pathlib
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import make, run, CONTENT  # noqa: E402
from mlfqlib import mlq, prio_rr, aging, wait_priority, multi_cpu  # noqa: E402
import _viz_ch2_l04 as viz  # noqa: E402


def S(t, a="prio", **k):
    return run(make(t), a, **k)


def G(r):
    return [(int(s), int(e), l) for s, e, l in r.gantt()]


def W(r):
    return {p.name: r.waiting[p.name] for p in r.procs}


def C(r):
    return {k: int(v) for k, v in r.completion.items()}


# ── Non-preemptive priority ──────────────────────────────────────────────────
r = S([("A", 0, 4, 2), ("B", 0, 3, 1), ("C", 0, 6, 4), ("D", 0, 2, 3)])
assert G(r) == [(0, 3, "B"), (3, 7, "A"), (7, 9, "D"), (9, 15, "C")]
assert W(r) == {"A": 3, "B": 0, "C": 9, "D": 7} and r.avg_waiting == F(19, 4)
r = S(viz.JOBS)
assert G(r) == [(0, 5, "P1"), (5, 7, "P4"), (7, 10, "P2"), (10, 13, "P5"), (13, 17, "P3")]
assert W(r) == {"P1": 0, "P2": 6, "P3": 11, "P4": 2, "P5": 4} and r.avg_waiting == F(23, 5)

# ── Preemptive priority: running example, table and the other convention ──
r = S(viz.JOBS, preemptive=True)
assert G(r) == [(0, 1, "P1"), (1, 3, "P2"), (3, 5, "P4"), (5, 6, "P2"), (6, 9, "P5"), (9, 13, "P1"), (13, 17, "P3")]
assert C(r) == {"P1": 13, "P2": 6, "P3": 17, "P4": 5, "P5": 9}
assert W(r) == {"P1": 8, "P2": 2, "P3": 11, "P4": 0, "P5": 0}
assert r.avg_waiting == F(21, 5) and r.avg_turnaround == F(38, 5)
assert {k: int(v) for k, v in r.turnaround.items()} == {"P1": 13, "P2": 5, "P3": 15, "P4": 2, "P5": 3}
assert sum(r.completion.values()) == 50 and sum(a for _, a, _, _ in viz.JOBS) == 12 and sum(b for _, _, b, _ in viz.JOBS) == 17
r = S(viz.JOBS, preemptive=True, high_is_big=True)
assert G(r) == [(0, 2, "P1"), (2, 6, "P3"), (6, 9, "P1"), (9, 12, "P2"), (12, 15, "P5"), (15, 17, "P4")]
assert W(r) == {"P1": 4, "P2": 8, "P3": 0, "P4": 12, "P5": 6} and r.avg_waiting == 6
# Equal priority does not preempt.
r = S([("A", 0, 5, 2), ("B", 2, 3, 2), ("C", 6, 1, 1)], preemptive=True)
assert G(r) == [(0, 5, "A"), (5, 6, "B"), (6, 7, "C"), (7, 9, "B")] and W(r) == {"A": 0, "B": 4, "C": 0}
# IT 2005 style (larger = higher).
X = [("X", 0, 8, 1), ("Y", 2, 6, 5), ("Z", 4, 5, 9)]
r = S(X, preemptive=True, high_is_big=True)
assert G(r) == [(0, 2, "X"), (2, 4, "Y"), (4, 9, "Z"), (9, 13, "Y"), (13, 19, "X")] and r.turnaround["Y"] == 11
r = S(X, high_is_big=True)
assert G(r) == [(0, 8, "X"), (8, 13, "Z"), (13, 19, "Y")] and r.turnaround["Y"] == 17
# SJF = priority with priority = burst.
J = [("J1", 0, 7), ("J2", 1, 4), ("J3", 2, 1), ("J4", 3, 4)]
a, b = S(J, "sjf"), S([j + (j[2],) for j in J])
assert G(a) == G(b) == [(0, 7, "J1"), (7, 8, "J3"), (8, 12, "J2"), (12, 16, "J4")]
assert W(a) == {"J1": 0, "J2": 7, "J3": 5, "J4": 9} and a.avg_waiting == F(21, 4)
# FCFS = priority with priority = arrival; SRTF = preemptive priority on remaining time (spot checks).
T4 = [("A", 0, 7), ("B", 2, 4), ("C", 4, 1), ("D", 5, 4)]
assert G(S(T4, "fcfs")) == G(S([t + (t[1],) for t in T4]))
# Priority with I/O (IT 2006 style).
r = S(viz.IO_JOBS, preemptive=True)
assert C(r) == {"A": 9, "B": 15, "C": 7}
assert r.busy() == 13 and r.makespan == 15

# ── Aging ────────────────────────────────────────────────────────────────────
assert 127 * 10 == 1270 and (100 - 19) * 10 == 810 and (100 - 20) * 10 == 800
assert 100 * 10 == 1000 and (100 - 20 + 1) * 10 == 810
no = aging(viz.AGING_JOBS, horizon=viz.AGING_WINDOW)
yes = aging(viz.AGING_JOBS, every=viz.AGING_EVERY, horizon=viz.AGING_WINDOW)
assert "L" not in no["first_run"]
assert yes["first_run"]["L"] == 8 and yes["completion"]["L"] == 10
assert [yes["trace"][t][3]["L"] for t in (0, 2, 4, 6, 8)] == [5, 4, 3, 2, 1]
assert (5 - 1) * viz.AGING_EVERY == 8 and 5 * viz.AGING_EVERY == 10
# GATE 2013 style: waiting time as priority = round robin with quantum T.
wp = wait_priority([("P1", 0, 3), ("P2", 0, 5), ("P3", 0, 2)], 2)
assert wp == [(0, 2, "P1"), (2, 4, "P2"), (4, 6, "P3"), (6, 7, "P1"), (7, 10, "P2")]
assert wp == G(S([("P1", 0, 3), ("P2", 0, 5), ("P3", 0, 2)], "rr", quantum=2))

# ── Priority with round robin among equals ──────────────────────────────────
s = prio_rr(viz.PRR_JOBS, viz.PRR_Q)
assert s.completion == {"A": 9, "B": 14, "C": 8, "D": 13}
assert s.waiting == {"A": 4, "B": 11, "C": 3, "D": 9} and s.avg_waiting == F(27, 4)

# ── Priority inversion (arithmetic of the example) ──────────────────────────
L_left, M_burst = 3 - 1, 10
assert 1 + M_burst + L_left == 13 and 1 + L_left == 3

# ── Multilevel queue ─────────────────────────────────────────────────────────
s = mlq(viz.MLQ_JOBS, viz.MLQ_QUANTA)
assert s.completion == {"I2": 6, "I1": 7, "B1": 11, "B2": 15}
assert s.waiting == {"I1": 2, "I2": 1, "B1": 5, "B2": 10}
t = mlq(viz.MLQ_JOBS, viz.MLQ_QUANTA, pattern=viz.MLQ_PATTERN)
assert t.completion["B1"] == 11 and t.completion["I1"] == 9
assert F(30) / F(2, 10) == 150

# ── MLFQ ─────────────────────────────────────────────────────────────────────
s = mlq(viz.MLFQ_JOBS, viz.MLFQ_QUANTA, feedback=True)
assert s.completion == {"A": 15, "B": 12, "C": 6, "D": 8}
assert s.waiting == {"A": 6, "B": 8, "C": 0, "D": 0} and s.avg_waiting == F(7, 2)


def levels_used(burst, quanta):
    """Units a lone job receives in each queue (the theorem), checked by simulation."""
    sim = mlq([("A", 0, burst)], quanta, feedback=True)
    got = [0] * len(quanta)
    for tt, n, _, lv in sim.trace:
        if n == "A":
            got[lv["A"]] += 1
    return got


assert levels_used(15, [4, 8, None]) == [4, 8, 3]
assert levels_used(3, [4, 8, None]) == [3, 0, 0] and levels_used(12, [4, 8, None]) == [4, 8, 0]
assert levels_used(25, [5, 10, None]) == [5, 10, 10]
# Interactive job against a CPU-bound one.
s = mlq([("I", 0, [1, 3, 1, 3, 1, 3, 1]), ("C", 0, 12)], viz.MLFQ_QUANTA, feedback=True)
assert [a for a, b, l in s.segments if l == "I"] == [0, 4, 8, 12]
assert s.completion == {"I": 13, "C": 16} and s.waiting == {"I": 0, "C": 4}
# Gaming: old rule against better accounting, share of the first 20 units.
GAME = [("G", 0, [2, 1] * 6 + [2]), ("C", 0, 20)]


def share(sim, name, upto=20):
    return sum(min(e, upto) - a for a, e, l in sim.segments if l == name and a < upto)


assert share(mlq(GAME, [3, 6, None], feedback=True, reset_on_io=True), "G") == 12
assert share(mlq(GAME, [3, 6, None], feedback=True), "G") == 8
# Boost.
a = mlq(viz.BOOST_JOBS, viz.MLFQ_QUANTA, feedback=True)
b = mlq(viz.BOOST_JOBS, viz.MLFQ_QUANTA, feedback=True, boost=viz.BOOST_S)
assert [(x, y) for x, y, l in a.segments if l == "A"] == [(0, 2), (24, 34)]
assert [(x, y) for x, y, l in b.segments if l == "A"] == [(0, 2), (12, 14), (24, 26), (28, 34)]
assert a.completion["A"] == b.completion["A"] == 34

# ── Two processors ───────────────────────────────────────────────────────────
m = multi_cpu(viz.TWO_JOBS, viz.TWO_RANKS)
assert m["waiting"] == {"P1": 15, "P2": 0, "P3": 0, "P4": 9, "P5": 16} and sum(m["waiting"].values()) == 40
assert max(e for _, e, _ in m["lanes"]["M1"]) == 27 and max(e for _, e, _ in m["lanes"]["M2"]) == 24
m = multi_cpu([("A", 0, 7), ("B", 1, 4), ("C", 2, 3), ("D", 3, 5), ("E", 5, 2)], {"A": 3, "B": 1, "C": 4, "D": 2, "E": 1})
assert m["lanes"] == {"M1": [(0, 7, "A"), (7, 12, "D")], "M2": [(1, 5, "B"), (5, 7, "E"), (7, 10, "C")]}
assert m["waiting"] == {"A": 0, "B": 0, "C": 5, "D": 4, "E": 0}

# ── PYQ keys ─────────────────────────────────────────────────────────────────
Q = {q["id"]: q for q in json.loads((CONTENT.parents[2] / "src" / "gate" / "questions.json").read_text())["questions"]}
# cse-2017-2-cs-51: 29.
r = S([("P1", 0, 11, 2), ("P2", 5, 28, 0), ("P3", 12, 2, 3), ("P4", 2, 10, 1), ("P5", 9, 16, 4)], preemptive=True)
assert G(r) == [(0, 2, "P1"), (2, 5, "P4"), (5, 33, "P2"), (33, 40, "P4"), (40, 49, "P1"), (49, 51, "P3"), (51, 67, "P5")]
assert W(r) == {"P1": 38, "P2": 0, "P3": 37, "P4": 28, "P5": 42} and C(r) == {"P2": 33, "P4": 40, "P1": 49, "P3": 51, "P5": 67}
assert r.avg_waiting == 29 == Q["cse-2017-2-cs-51"]["answer"]
assert r.makespan == 67 and G(r) == G(S(viz.PYQ17, preemptive=True))
# it-2005-cs-60: 30 s and 42 s (D); 10 is the highest priority.
I5 = [("P3", 0, 15, 8), ("P2", 3, 10, 9), ("P1", 5, 20, 10)]
assert S(I5, preemptive=True, high_is_big=True).turnaround["P2"] == 30 and S(I5, high_is_big=True).turnaround["P2"] == 42
assert G(S(I5, preemptive=True, high_is_big=True)) == [(0, 3, "P3"), (3, 5, "P2"), (5, 25, "P1"), (25, 33, "P2"), (33, 45, "P3")]
assert G(S(I5, high_is_big=True)) == [(0, 15, "P3"), (15, 35, "P1"), (35, 45, "P2")]
assert G(S(viz.PYQ05, preemptive=True, high_is_big=True)) == [(0, 3, "P3"), (3, 5, "P2"), (5, 25, "P1"), (25, 33, "P2"), (33, 45, "P3")]
assert Q["it-2005-cs-60"]["answer"] == "D"
# it-2006-cs-54: 10, 15, 9 (B).
r = S([("P1", 0, [1, 5, 3], 2), ("P2", 2, [3, 3, 1], 3), ("P3", 3, [2, 3, 1], 1)], preemptive=True)
assert C(r) == {"P1": 10, "P2": 15, "P3": 9} and Q["it-2006-cs-54"]["answer"] == "B"
assert G(r) == [(0, 1, "P1"), (1, 2, "idle"), (2, 3, "P2"), (3, 5, "P3"), (5, 6, "P2"), (6, 8, "P1"), (8, 9, "P3"), (9, 10, "P1"), (10, 11, "P2"), (11, 14, "idle"), (14, 15, "P2")]
assert G(S(viz.PYQ06, preemptive=True)) == G(r)
# cse-2013-cs-10: round robin (B), on several all-at-zero workloads.
for jobs in ([("P1", 0, 3), ("P2", 0, 5), ("P3", 0, 2)], [("A", 0, 7), ("B", 0, 1), ("C", 0, 4), ("D", 0, 6)]):
    for T in (1, 2, 3):
        assert wait_priority(jobs, T) == G(S(jobs, "rr", quantum=T))
        assert wait_priority(jobs, T) != G(S(jobs, "fcfs")) or T >= max(j[2] for j in jobs)
assert Q["cse-2013-cs-10"]["answer"] == "B"
# cse-2023-cs-17: priority and SJF can starve (a stream of better arrivals keeps a job waiting);
# FIFO and RR bound the wait. The official key accepts "C, D" and "A, C, D".
stream = sorted([("L", 0, 8), ("S0", 0, 2)] + [(f"S{i}", 2 * i - 1, 2) for i in range(1, 31)], key=lambda x: x[1])
r = S(stream, "sjf")
assert r.first_run["L"] > 60          # L waits until the stream ends
r = S(stream, "rr", quantum=2)
assert r.first_run["L"] == 0 and r.completion["L"] < 40
assert Q["cse-2023-cs-17"]["answer"] == "A, C, D or C, D"
# cse-2025-1-cs-28: 9.00 (A).
m = multi_cpu([("P1", 0, 20), ("P2", 0, 16), ("P3", 0, 25), ("P4", 0, 10)],
              [{"P1": 1, "P3": 2, "P2": 3, "P4": 4}, {"P2": 1, "P3": 2, "P4": 3, "P1": 4}])
assert F(sum(m["waiting"].values()), 4) == 9 and Q["cse-2025-1-cs-28"]["answer"] == "A"
assert m["lanes"] == {"M1": [(0, 20, "P1"), (20, 30, "P4")], "M2": [(0, 16, "P2"), (16, 41, "P3")]}
assert m["waiting"] == {"P1": 0, "P2": 0, "P3": 16, "P4": 20}
m = multi_cpu(viz.PYQ25, viz.PYQ25_RANKS)
assert m["waiting"] == {"P1": 0, "P2": 0, "P3": 16, "P4": 20} and m["lanes"]["M2"] == [(0, 16, "P2"), (16, 41, "P3")]

# ── PYQ walkthrough scene data (GATE 2023 stream, priority inversion) ────────
assert int(run(make(viz.STREAM23), "fcfs").waiting["L"]) == 0
assert int(run(make(viz.STREAM23), "rr", quantum=2).waiting["L"]) == 18
assert int(run(make(viz.STREAM23), "sjf").waiting["L"]) == 62
assert int(run(make(viz.STREAM23), "srtf").waiting["L"]) == 62
assert int(run(make(viz.STREAM23_PRIO), "prio", preemptive=True).waiting["L"]) == 62
# Inversion: H arrives at 1; without inheritance it gets the lock at 13, with it at 3.
assert viz.INV_NO == [(0, 1, "L"), (1, 11, "M"), (11, 13, "L"), (13, 15, "H")]
assert viz.INV_YES == [(0, 3, "L"), (3, 5, "H"), (5, 15, "M")]
assert 13 - 1 == 12 and 3 - 1 == 2 and (13 - 1) - (3 - 1) == 10  # the gap is M's burst

# ── Practice answers ─────────────────────────────────────────────────────────
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "02-cpu-scheduling" / "practice.json").read_text()) if q["id"].startswith("nx-os-02-04-")}
assert len(P) == 12
r = S([("P1", 0, 4, 1), ("P2", 1, 3, 4), ("P3", 2, 2, 2)], high_is_big=True)
assert G(r)[1][2] == "P2" and P["q01"]["answer"] == "B"
r = S([("P1", 0, 9, 2), ("P2", 3, 5, 0), ("P3", 4, 3, 3), ("P4", 6, 4, 1)], preemptive=True)
assert r.avg_waiting == F(25, 4) and P["q02"]["answer"] == [6.25, 6.25]
assert F(sum(r.first_run[n] - a for n, a in (("P1", 0), ("P2", 3), ("P3", 4), ("P4", 6))), 4) == 4  # the common wrong answer
R3 = [("R", 0, 10, 2), ("S", 2, 4, 6), ("T", 5, 6, 4)]
a, b = S(R3, preemptive=True, high_is_big=True), S(R3, high_is_big=True)
assert (a.turnaround["T"], b.turnaround["T"]) == (7, 15) and (a.waiting["T"], b.waiting["T"]) == (1, 9) and P["q03"]["answer"] == "A"
r = S([("P1", 0, [2, 4, 1], 3), ("P2", 1, [3, 1, 2], 1), ("P3", 2, [1, 2, 3], 2)], preemptive=True)
assert C(r) == {"P1": 16, "P2": 7, "P3": 10} and P["q04"]["answer"] == "A"
assert P["q05"]["answer"] == ["A", "D"]
assert P["q06"]["answer"] == "C"
assert (80 - 30) * 25 == 1250 and P["q07"]["answer"] == [1250, 1250]
s = mlq([("X", 0, 10), ("Y", 2, 4), ("Z", 5, 2)], [3, 6, None], feedback=True)
assert s.completion["X"] == 16 and P["q08"]["answer"] == [16, 16]
m = multi_cpu([("A", 0, 10), ("B", 0, 6), ("C", 0, 8), ("D", 0, 4)], [{"A": 1, "C": 2, "D": 3, "B": 4}, {"B": 1, "C": 2, "A": 3, "D": 4}])
assert m["waiting"] == {"A": 0, "B": 0, "C": 6, "D": 10} and P["q09"]["answer"] == [4, 4]
assert levels_used(25, [5, 10, None])[2] == 10 and P["q10"]["answer"] == "B"
s = prio_rr([("P1", 0, 4, 2), ("P2", 0, 3, 1), ("P3", 1, 5, 1), ("P4", 2, 2, 2)], 2)
assert s.avg_waiting == F(11, 2) and P["q11"]["answer"] == [5.5, 5.5]
f = mlq([("P1", 0, 4, 1), ("P2", 0, 3, 0), ("P3", 1, 5, 0), ("P4", 2, 2, 1)], [None, None])
assert f.avg_waiting == 5  # the common wrong answer (FCFS inside each level)
assert P["q12"]["answer"] == ["A", "B", "C"]

# ── Scenes are current, in the 8–25 step / ≤400 char bar ────────────────────
for name, fn in viz.SCENES.items():
    spec = fn()
    viz.save_viz(name, spec)
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(s["caption"]) <= 400 and s["caption"].strip() for s in spec["steps"]), name
    assert spec["intro"].strip() and spec["title"].strip(), name
print("ch2_l04_priority: ok")
