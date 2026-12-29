"""OS Chapter 1, Lesson 1 (kinds of operating systems): every number in the
lesson, its practice answers and its PYQ keys re-derived with oslib_c1_01, the
two POSIX programs compiled with gcc and run, and the lesson's scenes current
(_viz_ch1_l01.py).

    python3 scripts/gate-notes/run_checks.py os     # runs this among the others
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import CONTENT  # noqa: E402
from oslib_c1_01 import (  # noqa: E402
    simulate, util, util_model, spooling, lpt, single_cpu_makespan, split_work,
    rms_bound, rms_schedule, battery, JOB_A, JOB_B, JOB_C, fmt, pct,
)
import _viz_ch1_l01 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (CONTENT / "01-processes" / "01-os-types.md").read_text()

# ── Multiprogramming simulator: the running examples ────────────────────────
seg, mk, busy, idle = simulate([JOB_A])
assert seg == [(0, 30, "A"), (30, 100, "idle"), (100, 130, "A")]
assert (mk, busy, idle) == (130, 60, 70) and util(seg, mk) == F(6, 13) and pct(util(seg, mk)) == 46.2
seg, mk, busy, idle = simulate([JOB_B])
assert (mk, busy, idle) == (120, 100, 20) and pct(util(seg, mk)) == 83.3
seg, mk, busy, idle = simulate([JOB_A, JOB_B])
assert seg == [(0, 30, "A"), (30, 110, "B"), (110, 140, "A"), (140, 160, "B")]
assert (mk, busy, idle) == (160, 160, 0) and util(seg, mk) == 1  # ex-sim-1, q06
seg, mk, busy, idle = simulate([JOB_A, JOB_B, JOB_C])
assert (mk, busy, idle) == (220, 180, 40) and util(seg, mk) == F(9, 11) and pct(util(seg, mk)) == 81.8  # ex-sim-2

# ── Utilisation model U(n) = 1 − p^n ─────────────────────────────────────────
assert [pct(util_model(n, F(1, 2))) for n in range(1, 7)] == [50.0, 75.0, 87.5, 93.8, 96.9, 98.4]
assert [pct(util_model(n, F(4, 5))) for n in (1, 4)] == [20.0, 59.0]
assert pct(util_model(3, F(1, 2))) == 87.5                      # q04
assert round(pct(util_model(4, F(4, 5)), 2), 2) == 59.04         # q05
assert util_model(4, F(1, 2)) == F(15, 16) and pct(F(15, 16)) == 93.8  # ex-util-1
assert F(4, 5) ** 10 > F(1, 10) and F(4, 5) ** 11 <= F(1, 10)     # ex-util-2: 11 jobs

# ── Spooling ────────────────────────────────────────────────────────────────
assert spooling(3, 300, 150, 1) == (3, 6, 6, 6)                  # ex-spool
assert spooling(4, 300, 200, 2) == (8, 6, 8, 6)                  # q10

# ── Multiprocessing ─────────────────────────────────────────────────────────
JOBS = [("A", 12), ("B", 8), ("C", 6), ("D", 4)]
c1, c2, mk2 = lpt(JOBS)
assert c1 == [("A", 12), ("D", 4)] and c2 == [("B", 8), ("C", 6)] and mk2 == 16  # q12
assert single_cpu_makespan(JOBS) == 30
assert F(30, 16) == F(15, 8) and round(float(F(15, 8)), 3) == 1.875          # ex-multiproc
assert F(30, 32) == F(15, 16) and pct(F(15, 16)) == 93.8                     # efficiency

# ── Distributed ─────────────────────────────────────────────────────────────
assert split_work(120, 3, 8) == 56 and round(float(F(120, 56)), 2) == 2.14   # ex-distributed

# ── Real-time ───────────────────────────────────────────────────────────────
assert abs(rms_bound(2) - 0.8284271) < 1e-6 and pct(rms_bound(2)) == 82.8     # trick-rms
seg, missed = rms_schedule([("T1", 3, 10), ("T2", 4, 20)], 20)
assert seg == [(0, 3, "T1"), (3, 7, "T2"), (7, 10, "idle"), (10, 13, "T1"), (13, 20, "idle")] and missed == []  # ex-rt-ok
assert F(3, 10) + F(4, 20) == F(1, 2)                                          # 50 %
seg, missed = rms_schedule([("T1", 9, 10), ("T2", 4, 20)], 40)
assert missed == [(20, "T1"), (30, "T1")] and F(9, 10) + F(4, 20) == F(11, 10)  # ex-rt-miss
assert F(2, 8) + F(3, 12) == F(1, 2) and pct(F(1, 2)) == 50.0                  # q13

# ── Embedded and mobile ─────────────────────────────────────────────────────
assert F(2 + 4 + 2, 10) == F(4, 5) and pct(F(4, 5)) == 80.0                   # ex-embedded
avg, life = battery(4000, [("active", 200), ("idle", 20), ("sleep", F(1, 2))], [F(2, 100), F(8, 100), F(9, 10)])
assert avg == F(121, 20) and round(float(avg), 2) == 6.05                     # ex-mobile
assert life == F(80000, 121) and round(float(life)) == 661 and round(float(life) / 24, 1) == 27.5
avg2 = F(2, 100) * 250 + F(1, 10) * 10 + F(88, 100) * 1
assert avg2 == F(172, 25) and round(float(avg2), 2) == 6.88 and round(float(F(5000) / avg2), 1) == 726.7  # q14

# ── Time sharing ────────────────────────────────────────────────────────────
seg, T, first = viz.rr_simple([("U1", 40), ("U2", 40), ("U3", 40)], 20)
assert T == 120 and first == {"U1": 0, "U2": 20, "U3": 40} and (3 - 1) * 20 == 40  # ex-ts-sim
assert (6 - 1) * 15 == 75                                                      # q09

# ── Interrupts ──────────────────────────────────────────────────────────────
assert 100 + 3 == 103                                                          # ex-interrupt-count

# ── PYQ keys (re-derived; questions.json is never edited) ───────────────────
Q = {q["id"]: q for q in json.loads((ROOT / "src" / "gate" / "questions.json").read_text())["questions"]}
assert Q["cse-1993-ii-a-7-7"]["answer"] == ["D"]          # loader is always resident
assert Q["cse-1998-a-25"]["answer"] == "C"                # loader in a resident-OS computer
assert Q["cse-1996-a-20"]["answer"] == "A"                # spooled device: line printer
assert Q["cse-1998-a-29"]["answer"] == "B"                # spooled device: printer for many jobs
assert Q["cse-1997-a-23"]["answer"] == "D"                # OS *may* block and schedule another
assert Q["cse-2001-a-45"]["answer"] == "C"                # the scheduler process does not interrupt
assert Q["cse-2002-a-46"]["answer"] == "B"                # features (a) and (b)
assert Q["cse-2002-a-46"]["options"][1]["t"] == "(a) and (b)"
assert Q["cse-1999-a-9"]["answer"] == "C"                 # A-3 thread-CPU, B-2 vas-memory, C-4 fs-disk, D-1 signal-interrupt
assert Q["cse-1999-a-9"]["options"][2]["t"] == "A-3, B-2, C-4, D-1"
for pid in ("cse-1993-ii-a-7-7", "cse-1996-a-20", "cse-1997-a-23", "cse-1998-a-25",
            "cse-1998-a-29", "cse-1999-a-9", "cse-2001-a-45", "cse-2002-a-46"):
    assert f':::pyq{{id="{pid}"' in LESSON, pid

# ── Practice answers ────────────────────────────────────────────────────────
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "01-processes" / "practice.json").read_text())
     if q["id"].startswith("nx-os-01-01-")}  # practice.json is shared by the whole chapter
assert len(P) == 14
assert P["q01"]["answer"] == "D" and P["q02"]["answer"] == "B"
assert P["q03"]["answer"] == ["A", "B"]
assert P["q04"]["answer"] == [87.5, 87.5] and pct(util_model(3, F(1, 2))) == 87.5
assert P["q05"]["answer"] == [59.04, 59.04] and round(pct(util_model(4, F(4, 5)), 2), 2) == 59.04
assert P["q06"]["answer"] == [100, 100] and util(simulate([JOB_A, JOB_B])[0], 160) == 1
assert P["q07"]["answer"] == "D" and P["q08"]["answer"] == "C"
assert P["q09"]["answer"] == [75, 75] and (6 - 1) * 15 == 75
assert P["q10"]["answer"] == [8, 8] and spooling(4, 300, 200, 2)[0] == 8
assert P["q11"]["answer"] == ["A", "C"]
assert P["q12"]["answer"] == [16, 16] and lpt(JOBS)[2] == 16
assert P["q13"]["answer"] == [50, 50] and F(2, 8) + F(3, 12) == F(1, 2)
assert P["q14"]["answer"] == [6.88, 6.88] and avg2 == F(172, 25)
for q in P.values():
    for blk in q["blocks"]:
        assert f"#{blk} " in LESSON or f"#{blk}}}" in LESSON, (q["id"], blk)
    assert f':::practice{{id="{q["id"]}"' in LESSON, q["id"]

# ── The POSIX programs: compiled with gcc and run ───────────────────────────
blocks = re.findall(r"```c\n(.*?)```", LESSON, re.S)
outputs = re.findall(r"```text\n(.*?)```", LESSON, re.S)
assert len(blocks) == 2 and len(outputs) == 2
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        for i, (src_text, want) in enumerate(zip(blocks, outputs)):
            src = pathlib.Path(d, f"sig{i}.c")
            exe = pathlib.Path(d, f"sig{i}")
            src.write_text(src_text)
            subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src)], check=True)
            out = subprocess.run([str(exe)], check=True, capture_output=True, text=True, timeout=30).stdout
            assert out == want, (i, out, want)
    assert outputs[0] == "main: before the interrupt\nISR: caught the signal\nmain: after the interrupt\n"
    assert outputs[1] == "main: arming a 1-second timer\nISR: timer interrupt\nmain: resumed after the timer\n"
else:
    print("ch1_l01_kinds-of-os: gcc not found, POSIX programs not compiled")

# ── Scenes are current ──────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    spec = fn()
    viz.save_viz(name, spec)
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(st["caption"]) <= 400 for st in spec["steps"]), name
    assert spec.get("narrow"), name
    assert len(name) <= 40 and name.startswith("os-kinds-of-os-"), name
assert len(viz.SCENES) >= 12
used = set(re.findall(r':::viz\{[^}]*spec="((?!os-story-)[^"]+)"', LESSON))
assert used == set(viz.SCENES), used ^ set(viz.SCENES)

# ── Lesson shape ────────────────────────────────────────────────────────────
assert len(re.findall(r"::::example\{#", LESSON)) >= 15
assert len(re.findall(r":::viz\{#", LESSON)) >= 12
body = re.sub(r"^---.*?^---", "", LESSON, flags=re.S | re.M)
words = len(re.findall(r"[A-Za-z0-9$\\']+|-", body))
assert words >= 4500, words
print(f"ch1_l01_kinds-of-os: ok ({words} body words, {len(viz.SCENES)} scenes, 8 PYQs, {len(P)} practice)")
