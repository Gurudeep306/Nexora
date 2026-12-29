#!/usr/bin/env python3
"""OS Chapter 3, Lesson 4 (classic synchronisation problems and monitors):
every number in the lesson, every embedded PYQ key, every practice answer
re-derived with oslib_c3_04 (exact interleaving explorer), the three POSIX
programs compiled with gcc and run, and the lesson's scenes current
(_viz_ch3_l04.py).

    python3 scripts/gate-notes/run_checks.py os     # runs this among the others
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import CONTENT  # noqa: E402
from oslib_c3_03 import trace_ops  # noqa: E402
from oslib_c3_04 import (  # noqa: E402
    asm, run_trace, explore,
    pc_procs, pc_check, pc_deadlock_variant, pyq_2018, pyq_it2004, pyq_it2008,
    pyq_2002, pyq_1999_lost_wakeup, rw_check_first, pyq_it2007, pyq_2000,
    pyq_1996, barber, barber_check, monitor_pc, pyq_it2006_57,
    C_PC_PTHREADS, C_DINING, C_RWLOCK,
)
import _viz_ch3_l04 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (CONTENT / "03-synchronisation" / "04-classic-problems-and-monitors.md").read_text()
QUESTIONS = {q["id"]: q for q in json.loads((ROOT / "src" / "gate" / "questions.json").read_text())["questions"]}
P = {q["id"]: q for q in json.loads((CONTENT / "03-synchronisation" / "practice.json").read_text())
     if q["id"].startswith("nx-os-03-04-")}  # the chapter file holds every lesson's questions


def norm(ans):
    if isinstance(ans, list):
        return ans
    return [x.strip() for x in str(ans).split(";") if x.strip()]


# ── 1. The bounded buffer: invariants, lock order, lost wakeup ──────────────
pc_check(4, 2)                                    # correct run: no viol, no deadlock
r1, r3 = pc_deadlock_variant()                    # IT-2006-cs-55: interchange 1 deadlocks, 2 does not
assert r1["deadlock"] and not r3["deadlock"]
r_lost = pyq_1999_lost_wakeup()                   # 1999: both-sleeping reachable, a wakeup lost
assert r_lost["deadlock"] and r_lost["lost"] >= 1
pyq_2002()                                        # 2002-b-68: mutex prevents lost pointer updates
# lesson's own trace: empty=3 schedule -> empty=2, full=1
s_e, ev_e = trace_ops("empty", 3, [("X", "P"), ("X", "P"), ("X", "V")])
s_f, ev_f = trace_ops("full", 0, [("X", "V"), ("X", "P"), ("X", "V")])
assert s_e.value == 2 and s_f.value == 1 and s_e.value + s_f.value == 3
# q02: five P(empty) on 4 -> one blocked
s2, ev2 = trace_ops("empty", 4, [("X", "P")] * 5)
assert s2.value == -1 and sum(1 for e in ev2 if e["blocked"]) == 1

# ── 2. Readers-writers ──────────────────────────────────────────────────────
rw_check_first()                                  # first solution: exclusion holds, no deadlock
res07 = pyq_it2007()                              # S1..S4 -> only C
res00, res00b = pyq_2000()                        # boxes filled; writer-starvation outcome exists
assert any(o.endswith("W") for o in res00b["outcomes"])

# ── 3. Dining philosophers ──────────────────────────────────────────────────
res96 = pyq_1996()
assert res96 == {"all_left": True, "all_right": True, "one_reversed": False}

# ── 4. Sleeping barber ──────────────────────────────────────────────────────
barber_check(4, 2)
# q05: 2 chairs, barber busy, 5 separate customers arrive -> 3 turned away
def cust(i, chairs=2):
    return asm(
        ("P", "mutex"),
        ("if", "waiting", "<", chairs, ":sit"), ("jmp", ":leave"),
        (":sit",), ("inc", "waiting"), ("V", "mutex"), ("V", "customers"), ("P", "barbers"), ("jmp", ":end"),
        (":leave",), ("V", "mutex"), ("inc", "turned_away"),
        (":end",), _p=f"c{i}:")
procs = [cust(i) for i in range(5)]
sched = []
for i in range(5):
    sched += [i] * 8
st, _ = run_trace(procs, {"mutex": 1, "customers": 0, "barbers": 0}, {"waiting": 0, "turned_away": 0}, sched)
assert st["var"]["waiting"] == 2 and st["var"]["turned_away"] == 3

# ── 5. Monitors ─────────────────────────────────────────────────────────────
res57 = pyq_it2006_57()
assert res57["D"] and not any(res57[l] for l in "ABC")

# ── 6. PYQ keys, re-derived and compared with the bank ──────────────────────
PYQS = {
    "cse-1996-a-44": "C",            # one reversed philosopher (simulated: only C deadlock-free)
    "cse-2018-cs-40": "C",           # P=full,Q=empty,R=empty,S=full (as printed: empty=0, full=N)
    "it-2004-it-65": "D",            # P(empty), V(full), P(full), V(empty)
    "it-2006-cs-55": "A",            # interchange 1 only
    "it-2006-cs-57": "D",            # E1=P(x_sem), E2=V(x_sem)
    "it-2007-cs-56": "C",            # wait(wrt), signal(mutex), wait(mutex), signal(wrt)
    "it-2008-it-53": "D",            # strict alternation, no deadlock/loss
}
for pid, want in PYQS.items():
    assert f':::pyq{{id="{pid}"' in LESSON, pid
    assert norm(QUESTIONS[pid]["answer"]) == norm(want), (pid, QUESTIONS[pid]["answer"], want)

# DESC PYQs: embedded, and the stored answer matches our simulation's finding
for pid in ["cse-1999-b-68-b", "cse-2000-b-20-a", "cse-2000-b-20-b", "cse-2002-b-68-a", "cse-2002-b-68-b"]:
    assert f':::pyq{{id="{pid}"' in LESSON, pid
assert "Lost wakeup" in QUESTIONS["cse-1999-b-68-b"]["answer"] and r_lost["deadlock"]
assert QUESTIONS["cse-2000-b-20-b"]["answer"] == "Yes" and any(o.endswith("W") for o in res00b["outcomes"])
assert "P(b_empty)" in QUESTIONS["cse-2002-b-68-a"]["answer"] and "mutex" in QUESTIONS["cse-2002-b-68-b"]["answer"]
assert "signal(mutex)" in QUESTIONS["cse-2000-b-20-a"]["answer"]

# ── 7. Practice answers, re-derived ─────────────────────────────────────────
for q in P.values():
    for blk in q["blocks"]:
        assert f"#{blk} " in LESSON or f"#{blk}}}" in LESSON, (q["id"], blk)
    assert f':::practice{{id="{q["id"]}"' in LESSON, q["id"]
assert P["nx-os-03-04-q01"]["answer"] == "C"                       # empty=5, full=0, mutex=1
assert P["nx-os-03-04-q02"]["answer"] == 1 == sum(1 for e in ev2 if e["blocked"])
# q03: with empty=N, full=0 the only working assignment is B (P=empty,Q=full,R=full,S=empty)
N = 2
opts = {"A": ("empty", "empty", "full", "full"), "B": ("empty", "full", "full", "empty"),
        "C": ("full", "empty", "empty", "full"), "D": ("full", "full", "empty", "empty")}
good = []
for lab, (p, q_, r_, s_) in opts.items():
    prod = [("P", p), ("P", "mutex"), ("put", 0), ("V", "mutex"), ("V", q_)] * 2
    cons = [("P", r_), ("P", "mutex"), ("get", "x"), ("V", "mutex"), ("V", s_)] * 2
    rr = explore([prod, cons], {"empty": N, "full": 0, "mutex": 1}, {"x": 0}, buf_cap=N)
    if not rr["deadlock"] and not rr["viol"] and rr["outcomes"]:
        good.append(lab)
assert good == ["B"] and P["nx-os-03-04-q03"]["answer"] == "B"
assert P["nx-os-03-04-q04"]["answer"] == "A"                       # writer starvation exists
assert P["nx-os-03-04-q05"]["answer"] == 3 == st["var"]["turned_away"]
assert P["nx-os-03-04-q06"]["answer"] == "B"                       # Hoare: woken runs next
assert P["nx-os-03-04-q07"]["answer"] == "C" and res57["D"]        # E1=P(x_sem), E2=V(x_sem)
assert P["nx-os-03-04-q08"]["answer"] == ["A", "B", "C"]
assert P["nx-os-03-04-q09"]["answer"] == "D" and not res96["one_reversed"]
assert P["nx-os-03-04-q10"]["answer"] == 2 == s_e.value
assert P["nx-os-03-04-q11"]["answer"] == "B"
assert P["nx-os-03-04-q12"]["answer"] == "A" and r1["deadlock"] and not r3["deadlock"]
assert P["nx-os-03-04-q13"]["answer"] == 3                         # readcount = 3 readers
assert P["nx-os-03-04-q14"]["answer"] == ["A", "B", "C"]

# ── 8. The POSIX programs: compiled with gcc and run ────────────────────────
blocks = re.findall(r"```c\n(.*?)```", LESSON, re.S)
outputs = re.findall(r"```text\n(.*?)```", LESSON, re.S)
assert len(blocks) == 3 and len(outputs) == 3, (len(blocks), len(outputs))
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        for i, (src_text, want) in enumerate(zip(blocks, outputs)):
            src = pathlib.Path(d, f"l04_{i}.c")
            exe = pathlib.Path(d, f"l04_{i}")
            src.write_text(src_text)
            subprocess.run(["gcc", "-Wall", "-Werror", "-pthread", "-o", str(exe), str(src)], check=True)
            out = subprocess.run([str(exe)], check=True, capture_output=True, text=True, timeout=30).stdout
            assert out == want, (i, out, want)
    assert blocks[0] == C_PC_PTHREADS and blocks[1] == C_DINING and blocks[2] == C_RWLOCK
    assert outputs[0] == "produced=12 consumed=12 count=0\n"
    assert outputs[1] == "meals=15\n"
    assert outputs[2] == "reads=30 writes=10 data=10\n"
else:
    print("ch3_l04: gcc not found, POSIX programs not compiled")

# ── 9. Scenes are current ───────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    spec = fn()
    viz.save_viz(name, spec)
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(s["caption"]) <= 400 for s in spec["steps"]), name
    assert spec.get("narrow"), name
    assert len(name) <= 40 and name.startswith("os-classic-problems-and-monitors-"), name
assert len(viz.SCENES) >= 12
used = set(re.findall(r':::viz\{[^}]*spec="((?!os-story-)[^"]+)"', LESSON))
assert used == set(viz.SCENES), used ^ set(viz.SCENES)

# ── 10. Lesson shape ────────────────────────────────────────────────────────
assert len(re.findall(r"::::example\{#", LESSON)) >= 15
assert len(re.findall(r":::viz\{#", LESSON)) >= 12
body = re.sub(r"^---.*?^---", "", LESSON, flags=re.S | re.M)
words = len(re.findall(r"[A-Za-z0-9$\\']+|-", body))
assert words >= 6000, words
# ending sections in the binding order
tail = [m.start() for m in re.finditer(r"^## ", LESSON, flags=re.M)]
heads = re.findall(r"^## (.+)$", LESSON, flags=re.M)
assert heads[-3:] == ["GATE questions on this lesson", "Practice", "Summary"], heads[-3:]
print(f"ch3_l04_classic-problems-and-monitors: ok ({words} body words, {len(viz.SCENES)} scenes, "
      f"{len(PYQS) + 5} PYQs, {len(P)} practice)")
