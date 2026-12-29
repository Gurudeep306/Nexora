"""OS Chapter 2, Lesson 6 (real-time scheduling): every number in the lesson, its
practice answers and its PYQ keys, re-derived with rtlib (and schedlib for the
SCHED_FIFO / SCHED_RR example); the POSIX programs compile and the first one prints
exactly what the lesson shows; and the lesson's scenes are current (_viz_ch2_l06.py)."""
import json
import math
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from rtlib import tasks, simulate, utilisation, hyperperiod, ll_bound, LN2, rta  # noqa: E402
from schedlib import make, run, CONTENT, ROOT  # noqa: E402
import _viz_ch2_l06 as viz  # noqa: E402

LESSON = (CONTENT / "02-cpu-scheduling" / "06-real-time-scheduling.md").read_text()


def G(r):
    return [(int(s) if s == int(s) else float(s), int(e) if e == int(e) else float(e), l) for s, e, l in r.gantt()]


def finish(r):
    return {j.name: j.finish for j in r.jobs}


# ── Latency ──────────────────────────────────────────────────────────────────
assert sum(d for _, d, _ in viz.LATENCY) == 15 and 6 + 2 == 8
assert 4 + 3 + viz.LATENCY_PREEMPTIBLE_CONFLICT + 2 == 10
assert 8 + 6 + 30 + 4 == 48 > 40 and 8 + 6 + 5 + 4 == 23 <= 40 and 48 - 40 == 8 and 40 - 23 == 17
assert [d for _, d in viz.BUDGET] == [8, 6, 30, 4] and viz.BUDGET_FAST_CONFLICT == 5 and viz.BUDGET_DEADLINE == 40

# ── The model ────────────────────────────────────────────────────────────────
s = tasks([("A", 10, 2), ("B", 15, 3), ("C", 30, 6)])
assert [t.u for t in s] == [F(1, 5)] * 3 and utilisation(s) == F(3, 5)
assert simulate(s, "rms").ok and F(3, 5) <= ll_bound(3) and 0.6 <= LN2
h = tasks([("A", 4, 1), ("B", 6, 1), ("C", 10, 1)])
assert hyperperiod(h) == 60 and sum(60 // t.period for t in h) == 31
o = tasks([("A", 2, 1), ("B", 3, 2)])
assert utilisation(o) == F(7, 6) and hyperperiod(o) == 6 and 3 * 1 + 2 * 2 == 7
ro, eo = simulate(o, "rms"), simulate(o, "edf")
assert [(t, j.name) for t, j in ro.misses][0] == (3, "B.1") and G(ro)[:3] == [(0, 1, "A"), (1, 2, "B"), (2, 3, "A")]
assert [(t, j.name) for t, j in eo.misses] == [(6, "B.2")] and G(eo) == [(0, 1, "A"), (1, 3, "B"), (3, 5, "A"), (5, 6, "B")]
one = simulate(tasks(viz.ONE), "rms", until=15)
assert [(j.release, j.finish, j.deadline) for j in one.jobs] == [(0, 2, 5), (5, 7, 10), (10, 12, 15)]

# ── Set A under RMS ──────────────────────────────────────────────────────────
A = tasks(viz.SET_A)
assert utilisation(A) == F(5, 6) and round(float(utilisation(A)), 3) == 0.833 and hyperperiod(A) == 12
ra = simulate(A, "rms")
assert ra.ok and G(ra) == [(0, 1, "T1"), (1, 3, "T2"), (3, 4, "T3"), (4, 5, "T1"), (5, 6, "T3"), (6, 8, "T2"),
                           (8, 9, "T1"), (9, 10, "T3"), (10, 12, "idle")]
fa = finish(ra)
assert [fa[n] for n in ("T1.1", "T2.1", "T3.1", "T1.2", "T2.2", "T1.3")] == [1, 3, 10, 5, 8, 9]
assert ra.busy() == 10 and F(10, 12) == utilisation(A)
R, its = rta(A)
assert R == [1, 3, 10] and its[2] == [6, 7, 9, 10]
assert utilisation(A) > ll_bound(3)

# ── The bound ────────────────────────────────────────────────────────────────
table = re.findall(r"^\| (\d) \| ([0-9.]+) \|$", LESSON, re.M)
assert [(int(n), float(v)) for n, v in table] == [(n, round(ll_bound(n), 3)) for n in range(1, 7)], table
assert round(LN2, 3) == 0.693 and abs(ll_bound(10 ** 6) - LN2) < 1e-6
assert all(ll_bound(n) > ll_bound(n + 1) > LN2 for n in range(1, 50))
assert round(2 * (math.sqrt(2) - 1), 3) == round(ll_bound(2), 3) == 0.828
# U(r) = r + 2/r − 2 is minimal at r = √2.
assert min(r / 1000 + 2000 / r - 2 for r in range(1001, 2000)) >= 2 * math.sqrt(2) - 2 - 1e-9


def max_c2(p1, c1, p2):
    """Largest integer c2 such that the pair (p1, c1) > (p2, c2) is RMS-schedulable (exact test)."""
    lo, hi = 0, p2
    while lo < hi:
        mid = (lo + hi + 1) // 2
        r, _ = rta(tasks([("T1", p1, c1), ("T2", p2, mid)]))
        lo, hi = (mid, hi) if None not in r else (lo, mid - 1)
    return lo


# Brute force over pairs that just fit: the least utilisation is ≈ 2(√2 − 1).
best = min(F(c1, 100) + F(max_c2(100, c1, p2), p2) for p2 in range(101, 400, 3) for c1 in range(1, 100, 3))
assert abs(float(best) - ll_bound(2)) < 0.005, float(best)

# Below the bound, harmonic, exact test for (8,3),(12,4),(24,6).
hs = tasks([("T1", 5, 2), ("T2", 10, 3), ("T3", 20, 5)])
rh = simulate(hs, "rms")
assert utilisation(hs) == F(19, 20) and rh.ok and G(rh) == [(0, 2, "T1"), (2, 5, "T2"), (5, 7, "T1"), (7, 10, "T3"), (10, 12, "T1"),
                                                             (12, 15, "T2"), (15, 17, "T1"), (17, 19, "T3"), (19, 20, "idle")]
assert simulate(tasks([("A", 4, 2), ("B", 8, 4)]), "rms").ok
e3 = tasks([("T1", 8, 3), ("T2", 12, 4), ("T3", 24, 6)])
assert round(float(utilisation(e3)), 3) == 0.958 and simulate(e3, "edf").ok
re3 = simulate(e3, "rms")
assert re3.ok and re3.job("T3.1").finish == 23

# RMS priorities example.
pr = tasks([("A", 25, 5), ("B", 10, 2), ("C", 40, 10)])
assert [t.name for t in sorted(pr, key=lambda t: t.period)] == ["B", "A", "C"] and utilisation(pr) == F(13, 20)

# GATE-2015-style example in the lesson.
rp = simulate(tasks([("T1", 4, 1), ("T2", 5, 2), ("T3", 20, 5)]), "rms")
assert rp.job("T3.1").finish == 15 and G(rp)[:12] == [(0, 1, "T1"), (1, 3, "T2"), (3, 4, "T3"), (4, 5, "T1"), (5, 7, "T2"), (7, 8, "T3"),
                                                      (8, 9, "T1"), (9, 10, "T3"), (10, 12, "T2"), (12, 13, "T1"), (13, 15, "T3"), (15, 16, "T2")]

# ── Set B: RMS misses, EDF does not ──────────────────────────────────────────
B = tasks(viz.SET_B)
assert utilisation(B) == F(34, 35) and round(float(utilisation(B)), 3) == 0.971 and hyperperiod(B) == 35
rb = simulate(B, "rms", until=14)
assert [(t, j.name) for t, j in rb.misses] == [(7, "T2.1")] and G(rb)[:3] == [(0, 2, "T1"), (2, 5, "T2"), (5, 7, "T1")]
assert F(34, 35) > ll_bound(2)
eb = simulate(B, "edf")
fb = finish(eb)
assert eb.ok and len(eb.jobs) == 12 and G(eb)[-1] == (34, 35, "idle") and eb.busy() == 34
assert [fb[n] for n in ("T1.1", "T2.1", "T1.2", "T2.2", "T1.3")] == [2, 6, 8, 12, 14]
assert [eb.job(n).deadline for n in ("T1.1", "T2.1", "T1.2", "T2.2", "T1.3")] == [5, 7, 10, 14, 15]

# ── Admission ────────────────────────────────────────────────────────────────
adm = tasks(viz.ADMIT)
us = [utilisation(adm[:k]) for k in range(1, 6)]
assert [round(float(u), 3) for u in us] == [0.25, 0.583, 0.833, 0.958, 1.083]
assert us[0] <= ll_bound(1) and us[1] <= ll_bound(2) and us[2] > ll_bound(3) and us[3] > ll_bound(4) and us[4] > 1
R4, it4 = rta(adm[:4])
assert R4 == [1, 3, 10, 23] and it4[3] == [9, 13, 19, 22, 23]
assert simulate(adm[:4], "rms").ok and simulate(adm[:4], "edf").ok

# ── Proportional share, FIFO/RR, inversion ───────────────────────────────────
assert 100 - (40 + 25 + 20) == 15 < 20
assert F(30, 100) == F(3, 10) and 50 * F(3, 10) == 15
# Stride scheduling (the scene's numbers): strides 10/20/60, exact shares over 60 draws.
_strides, _seq = viz.stride_seq(viz.STRIDE_DRAWS)
assert _strides == {"A": 10, "B": 20, "C": 60}
assert [(d, w) for d, w, _ in _seq] == [(1, "A"), (2, "B"), (3, "C"), (4, "A"), (5, "A"), (6, "B"), (7, "A"), (8, "A"), (9, "B"), (10, "A")]
from collections import Counter as _C
assert _C(w for _, w, _ in viz.stride_seq(60)[1]) == {"A": 36, "B": 18, "C": 6}
# Overload scene: demand 7 > capacity 6 in H = 6; RMS misses B.1 at 3, EDF misses B.2 at 6.
assert utilisation(tasks(viz.OVERLOAD)) == F(7, 6) and hyperperiod(tasks(viz.OVERLOAD)) == 6 and int(6 * F(7, 6)) == 7
fifo = run(make(viz.FIFO_RR), "fcfs")
rr = run(make(viz.FIFO_RR), "rr", quantum=viz.RR_Q)
assert fifo.completion == {"X": 6, "Y": 10} and rr.completion == {"X": 10, "Y": 8}
assert [(int(s), int(e), l) for s, e, l in rr.gantt()] == [(0, 2, "X"), (2, 4, "Y"), (4, 6, "X"), (6, 8, "Y"), (8, 10, "X")]


def inversion(inherit):
    """L (lock, 3 ms) from 0; H at 1 needs the lock then 2 ms; M at 2 needs 5 ms. Unit-step simulation."""
    left = {"L": 3, "H": 2, "M": 5}
    arrive = {"L": 0, "H": 1, "M": 2}
    base = {"H": 3, "M": 2, "L": 1}
    done, t = {}, 0
    while len(done) < 3:
        ready = [p for p in left if arrive[p] <= t and p not in done]
        lock_held = "L" not in done
        prio = dict(base)
        if inherit and lock_held and "H" in ready:
            prio["L"] = base["H"]
        runnable = [p for p in ready if not (p == "H" and lock_held)]
        p = max(runnable, key=lambda x: prio[x])
        left[p] -= 1
        t += 1
        if left[p] == 0:
            done[p] = t
    return done


assert inversion(False) == {"L": 8, "M": 7, "H": 10} and inversion(True) == {"L": 3, "H": 5, "M": 10}
assert 8 - 1 == 7 and 7 - 2 == 5 and 3 - 1 == 2

# ── PYQ keys ─────────────────────────────────────────────────────────────────
bank = {q["id"]: q for q in json.loads((ROOT / "src" / "gate" / "questions.json").read_text())["questions"]}
q15 = simulate(tasks(viz.PYQ15), "rms")
assert q15.job("T3.1").finish == 12 == bank["cse-2015-1-cs-46"]["answer"]
assert G(simulate(tasks(viz.PYQ15), "rms", until=12)) == [(0, 1, "T1"), (1, 3, "T2"), (3, 4, "T1"), (4, 6, "T3"), (6, 7, "T1"),
                                                         (7, 9, "T2"), (9, 10, "T1"), (10, 12, "T3")]
assert q15.ok  # the whole hyperperiod (420) is safe too
# 2007 matching: gang → thread scheduling (3), rate monotonic → real-time (2), fair share → guaranteed (1).
key07 = {"P": 3, "Q": 2, "R": 1}
opt = {o["l"]: dict((a.split("-")[0].strip(), int(a.split("-")[1])) for a in o["t"].split(";")) for o in bank["cse-2007-cs-16"]["options"]}
assert [l for l, m in opt.items() if m == key07] == [bank["cse-2007-cs-16"]["answer"]] == ["A"]

# ── Practice answers ─────────────────────────────────────────────────────────
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "02-cpu-scheduling" / "practice.json").read_text()) if q["id"].startswith("nx-os-02-06-")}
assert len(P) >= 10
assert simulate(tasks([("T1", 5, 1), ("T2", 8, 2), ("T3", 20, 6)]), "rms").job("T3.1").finish == P["q02"]["answer"][0] == 13
lo, hi = P["q03"]["answer"]
assert lo <= round(100 * ll_bound(3), 1) <= hi
q4 = [[("A", 3, 1), ("B", 6, 2), ("C", 12, 3)], [("A", 4, 2), ("B", 6, 3)], [("A", 6, 2), ("B", 8, 2), ("C", 12, 3)], [("A", 5, 1), ("B", 10, 4), ("C", 20, 5)]]
assert ["ABCD"[i] for i, s4 in enumerate(q4) if not simulate(tasks(s4), "rms").ok] == [P["q04"]["answer"]]
assert hyperperiod(tasks(q4[2])) == 24 and round(float(utilisation(tasks(q4[0]))), 3) == 0.917
x6 = tasks([("A", 6, 1), ("B", 10, 1), ("C", 15, 1)])
assert hyperperiod(x6) == 30 and sum(30 // t.period for t in x6) == P["q06"]["answer"][0]
q8 = tasks([("T1", 5, 2), ("T2", 8, 3), ("T3", 20, 4)])
assert simulate(q8, "edf").job("T3.1").finish == P["q08"]["answer"][0] == 16
assert not simulate(q8, "rms").ok and utilisation(q8) == F(39, 40)
assert 5 + 4 + 12 + 3 == P["q09"]["answer"][0]
t10 = max(t for t in range(26) if utilisation(tasks([("A", 10, 3), ("B", 20, 6), ("C", 25, t)])) <= 1)
assert t10 == 10 and P["q10"]["answer"] == "B" and [o["t"] for o in P["q10"]["options"] if o["l"] == "B"] == ["10"]
assert 100 * F(200 - (70 + 50 + 45), 200) == F(35, 2) == F(str(P["q11"]["answer"][0]))

# ── The POSIX programs ───────────────────────────────────────────────────────
blocks = re.findall(r"```c\n(.*?)```", LESSON, re.S)
outputs = re.findall(r"```text\n(.*?)```", LESSON, re.S)
assert len(blocks) == 2 and len(outputs) == 1
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        src, exe = pathlib.Path(d, "prio.c"), pathlib.Path(d, "prio")
        src.write_text(blocks[0])
        subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src)], check=True)
        out = subprocess.run([str(exe)], check=True, capture_output=True, text=True).stdout
        assert out == outputs[0], (out, outputs[0])
        src2 = pathlib.Path(d, "rt.c")
        src2.write_text(blocks[1])
        subprocess.run(["gcc", "-Wall", "-Werror", "-pthread", "-c", "-o", str(pathlib.Path(d, "rt.o")), str(src2)], check=True)
else:
    print("ch2_l06_real_time: gcc not found, POSIX programs not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    spec = fn()
    viz.save_viz(name, spec)
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(st["caption"]) <= 400 for st in spec["steps"]), name
    assert spec.get("narrow"), name  # every scene has a phone layout
assert len(viz.SCENES) >= 12
used = set(re.findall(r':::viz\{[^}]*spec="((?!os-story-)[^"]+)"', LESSON))
assert used == set(viz.SCENES), used ^ set(viz.SCENES)
print("ch2_l06_real_time: ok")
