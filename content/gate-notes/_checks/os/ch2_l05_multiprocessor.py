"""OS Chapter 2, Lesson 5 (multiprocessor and multicore scheduling): every number in the
lesson, its practice answers and its PYQ key, re-derived with mplib (and schedlib for the
single-CPU comparison); and the lesson's scenes must be current (_viz_ch2_l05.py)."""
import json
import pathlib
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import mplib as mp  # noqa: E402
from schedlib import make, run, CONTENT, ROOT  # noqa: E402
import _viz_ch2_l05 as viz  # noqa: E402

LESSON = (CONTENT / "02-cpu-scheduling" / "05-multiprocessor-scheduling.md").read_text()


def seg(r, c):
    return [(int(s), int(e), l) for s, e, l in r.segments[c]]


# AMP master and the run-queue lock.
assert mp.lock_busy(7, F(2, 10), 2) == F(7, 10) and mp.lock_busy(15, F(2, 10), 2) == F(3, 2)
assert [mp.lock_busy(m, 2, 100) for m in (8, 32, 64)] == [F(16, 100), F(64, 100), F(128, 100)]

# Shared queue, FCFS and SJF (example + scene).
g = mp.global_queue(viz.GLOBAL_JOBS, 2, "fcfs")
assert seg(g, 0) == [(0, 6, "P1"), (6, 11, "P4")] and seg(g, 1) == [(0, 1, "idle"), (1, 5, "P2"), (5, 8, "P3"), (8, 10, "P5")]
assert list(g.waiting.values()) == [0, 0, 3, 3, 3] and g.avg_waiting == F(9, 5) and g.avg_turnaround == F(29, 5) and g.makespan == 11
assert list(g.turnaround.values()) == [6, 4, 6, 8, 5]
s = mp.global_queue(viz.GLOBAL_JOBS, 2, "sjf")
assert seg(s, 0) == [(0, 6, "P1"), (6, 9, "P3")] and seg(s, 1) == [(0, 1, "idle"), (1, 5, "P2"), (5, 7, "P5"), (7, 12, "P4")]
assert s.avg_waiting == F(8, 5) and s.makespan == 12

# Affinity (example + scene).
stay = mp.per_cpu(viz.AFF_JOBS, 2, viz.AFF_HOME)
assert stay.completion["A"] == 13
assert mp.per_cpu(viz.AFF_JOBS, 2, viz.AFF_HOME, "pull", mig_cost=4).completion["A"] == 14
assert mp.per_cpu(viz.AFF_JOBS, 2, viz.AFF_HOME, "pull", mig_cost=2).completion["A"] == 12

# Pull and push migration.
n = mp.per_cpu(viz.PERCPU_JOBS, 3, viz.PERCPU_HOME)
assert n.makespan == 14 and n.avg_waiting == F(26, 6) and list(n.waiting.values()) == [0, 5, 9, 12, 0, 0]
p = mp.per_cpu(viz.PERCPU_JOBS, 3, viz.PERCPU_HOME, "pull")
assert p.makespan == 8 and p.avg_waiting == F(3, 2) and [(int(t), j, a, b) for t, j, a, b, _ in p.migrated] == [(2, "D", 0, 2), (3, "C", 0, 1), (4, "B", 0, 2)]
assert sum(b for _, _, b in viz.PERCPU_JOBS) == 19
pc = mp.per_cpu(viz.PERCPU_JOBS, 3, viz.PERCPU_HOME, "pull", mig_cost=1)
assert pc.makespan == 9 and pc.avg_waiting == F(10, 6) and pc.cpu_of["B"] == 0
assert seg(pc, 2) == [(0, 2, "F"), (2, 3, "cold"), (3, 5, "D")] and seg(pc, 1) == [(0, 3, "E"), (3, 4, "cold"), (4, 7, "C")]
ps = mp.per_cpu(viz.PERCPU_JOBS, 3, viz.PERCPU_HOME, "push", push_every=4)
assert ps.makespan == 9 and [(j, a, b) for _, j, a, b, _ in ps.migrated] == [("D", 0, 1), ("C", 0, 2)]
assert mp.MPResult.loads(ps) == [9, 5, 5]

# Hardware threads.
assert [mp.smt_util(k, 2, 6) for k in (1, 2, 4)] == [F(1, 4), F(1, 2), 1]
assert [mp.smt_util(k, 2, 6, 1) for k in (2, 3, 4)] == [F(4, 9), F(2, 3), F(2, 3)]
for k in (1, 2, 4):
    assert mp.smt(k, 2, 6, 16)[2] == 16 * mp.smt_util(k, 2, 6)
for k in (2, 3, 4):
    w = mp.smt(k, 2, 6, 9000, sw=1)[2]
    assert abs(w / 9000 - mp.smt_util(k, 2, 6, 1)) < F(1, 100), k

# NUMA.
assert mp.numa_avg(100, 250, 0) == 100 and mp.numa_avg(100, 250, 1) == 250 and mp.numa_avg(100, 250, F(1, 4)) == F(275, 2)

# Gang scheduling.
rows = mp.ousterhout(viz.GANG_JOBS, 4)
assert rows == [["A1", "A2", "A3", "A4"], ["B1", "B2", "D1", ""], ["C1", "C2", "C3", ""], ["E1", "E2", "", ""]]
assert sum(1 for r in rows for x in r if x) == 12
assert mp.gang_progress(viz.SPIN_LOOSE, viz.SPIN_JOBS) == ({"A": 0, "B": 0}, 8)
assert mp.gang_progress(viz.SPIN_GANG, viz.SPIN_JOBS) == ({"A": 2, "B": 2}, 0)

# Fair share.
assert F(1, 2) / 4 == F(1, 8) and F(1, 4) / 3 * 3 + F(1, 4) + F(1, 2) == 1

# CFS.
ran, hist, cpu = mp.cfs(viz.CFS_TASKS[:3], 1, 8)
assert ran == ["A", "B", "C", "C", "A", "B", "C", "C"] and cpu == {"A": 2, "B": 2, "C": 4} and hist[-1] == {"A": 2, "B": 2, "C": 2}
ran, hist, cpu = mp.cfs(viz.CFS_TASKS, 1, 12)
assert hist[8]["D"] == 2 and ran[8:] == ["A", "B", "C", "D"]
sh = mp.share([1024, 335])
assert round(100 * float(sh[0]), 1) == 75.3 and round(100 * float(sh[1]), 1) == 24.7
assert round(10 * 1024 / 335, 2) == 30.57
assert round(100 * float(mp.share([1024, 820])[0]), 1) == 55.5
assert [12 * F(w, 4096) for w in (1024, 1024, 2048)] == [3, 3, 6] and 40 * F(3, 4) == 30 and F(12, 40) < F(3, 4)
assert mp.NICE_WEIGHT[5] == 335 and mp.NICE_WEIGHT[-5] == 3121 and mp.NICE_WEIGHT[1] == 820

# List scheduling, LPT, SPT.
L = viz.LPT_JOBS
ls, lp, sp = (mp.list_schedule(L, 3, r) for r in ("list", "lpt", "spt"))
assert ls.makespan == 11 and ls.cpu_end(1) == 5 and lp.makespan == 9 and sp.makespan == 10
assert mp.lower_bound(L, 3) == 8 and mp.brute_opt(L, 3) == 9
assert [lp.completion[f"J{i}"] for i in range(1, 7)] == [8, 7, 4, 6, 9, 7]
assert [ls.completion[f"J{i}"] for i in range(1, 7)] == [2, 3, 4, 8, 5, 11]
assert sum(ls.completion.values()) == 33 and sum(lp.completion.values()) == 41 and sum(sp.completion.values()) == 31
assert ls.avg_turnaround == F(11, 2) and round(float(lp.avg_turnaround), 2) == 6.83 and round(float(sp.avg_turnaround), 2) == 5.17
t = mp.list_schedule(viz.TIGHT_JOBS, 3, "lpt")
assert t.makespan == 11 and mp.brute_opt(viz.TIGHT_JOBS, 3) == 9 and F(11, 9) == mp.lpt_bound(3)
t2 = [("a", 3), ("b", 3), ("c", 2), ("d", 2), ("e", 2)]
assert mp.list_schedule(t2, 2, "lpt").makespan == 7 and mp.brute_opt(t2, 2) == 6 and F(7, 6) == mp.lpt_bound(2)
b = [("a", 9), ("b", 4), ("c", 6), ("d", 3), ("e", 5), ("f", 7)]
lb = mp.list_schedule(b, 4, "lpt")
assert mp.lower_bound(b, 4) == 9 and lb.makespan == 9 and sorted(lb.loads()) == [7, 9, 9, 9]
# Graham's bounds hold on every small instance we try (a sanity check, not a proof).
import itertools  # noqa: E402
for m in (2, 3):
    for ps in itertools.product(range(1, 6), repeat=5):
        jobs = [(f"j{i}", x) for i, x in enumerate(ps)]
        opt = mp.brute_opt(jobs, m)
        assert mp.list_schedule(jobs, m, "list").makespan <= mp.graham_bound(m) * opt
        assert mp.list_schedule(jobs, m, "lpt").makespan <= mp.lpt_bound(m) * opt

# Numbers that appear in the lesson text.
for txt in ["$7 \\times 0.2 / 2 = 0.7$", "$15 \\times 0.2 / 2 = 1.5$", "Average $= 9/5 = 1.8$", "Average $= 29/5 = 5.8$",
            "Average $= 8/5 = 1.6$", "$m = 64$: 128 %", "average $26/6 \\approx 4.33$", "average $9/6 = 1.5$",
            "average $10/6 \\approx 1.67$", "$4/9 \\approx 44.4\\%$", "$137.5$ ms", "1024/1359 \\approx 75.3\\%",
            "$11/9 \\approx 1.222$", "Sum 31, average about 5.17", "sum 41, average about 6.83"]:
    assert txt in LESSON, txt

# PYQ key: cse-2007-cs-16 (gang → thread scheduling 3, rate monotonic → real-time 2, fair share → guaranteed 1).
bank = {q["id"]: q for q in json.loads((ROOT / "src" / "gate" / "questions.json").read_text())["questions"]}
q = bank["cse-2007-cs-16"]
match = {"P": "3", "Q": "2", "R": "1"}
key = next(o["l"] for o in q["options"] if o["t"] == "; ".join(f"{k}-{v}" for k, v in match.items()))
assert key == q["answer"] == "A"
sol = json.loads((ROOT / "src" / "gate" / "solutions" / "cse-2007.json").read_text())["solutions"]["cse-2007-cs-16"]
assert sol["answer"]["choice"] == ["A"]

# Practice answers.
P = {x["id"][-3:]: x for x in json.loads((CONTENT / "02-cpu-scheduling" / "practice.json").read_text()) if x["id"].startswith("nx-os-02-05")}
assert len(P) == 15
assert P["q01"]["options"][2]["t"] == "P-2, Q-4, R-1, S-3" and P["q01"]["answer"] == "C"
r = mp.global_queue([("P1", 0, 5), ("P2", 0, 3), ("P3", 2, 4), ("P4", 3, 2), ("P5", 4, 3)], 2)
assert r.avg_waiting == F(6, 5) and P["q03"]["answer"] == [1.2, 1.2]
one = run(make([("P1", 0, 5), ("P2", 0, 3), ("P3", 2, 4), ("P4", 3, 2), ("P5", 4, 3)]), "fcfs")
assert one.avg_waiting == 6 == P["q03"]["common_wrong"][0]["answer"]
J = [(f"J{i}", x) for i, x in enumerate([8, 7, 6, 5, 4, 3, 3], 1)]
assert mp.list_schedule(J, 3, "lpt").makespan == 14 == P["q04"]["answer"] and mp.brute_opt(J, 3) == 12
assert mp.lower_bound(b, 4) == P["q05"]["answer"]
assert mp.smt_util(3, 2, 6) * 100 == P["q06"]["answer"]
lo, hi = P["q07"]["answer"]
assert lo <= 100 * float(mp.share([1024, 335])[0]) <= hi
assert 6 * F(1024, 2048) == P["q08"]["answer"]
assert F(1, 2) / 3 == F(1, 6) and P["q09"]["options"][1]["t"] == "1/6" and P["q09"]["answer"] == "B"
assert mp.numa_avg(80, 200, F(3, 10)) == P["q10"]["answer"]
a11 = [("B", 0, 5), ("A", 0, 8)]
assert mp.per_cpu(a11, 2, {"A": 0, "B": 0}).completion["A"] == 13 and mp.per_cpu(a11, 2, {"A": 0, "B": 0}, "pull", mig_cost=3).completion["A"] == 11 and P["q11"]["answer"] == "B"
j12 = [("A", 0, 6), ("B", 0, 4), ("C", 0, 2), ("D", 0, 3), ("E", 0, 1)]
h12 = {"A": 0, "B": 0, "C": 0, "D": 1, "E": 1}
assert mp.per_cpu(j12, 2, h12, "pull").makespan == P["q12"]["answer"] == 10 and mp.per_cpu(j12, 2, h12).makespan == 12
assert mp.lpt_bound(4) == F(5, 4) and P["q14"]["answer"] == [1.25, 1.25] and mp.graham_bound(4) == F(7, 4)
r15 = mp.list_schedule([(f"J{x}", x) for x in range(1, 7)], 2, "spt")
lo, hi = P["q15"]["answer"]
assert sum(r15.completion.values()) == 34 and lo <= float(r15.avg_turnaround) <= hi + 0.005
assert round(float(mp.list_schedule([(f"J{x}", x) for x in range(1, 7)], 2, "lpt").avg_turnaround), 2) == P["q15"]["common_wrong"][0]["answer"]

# Scenes are current.
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())
print("ch2_l05_multiprocessor: ok")
