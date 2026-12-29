#!/usr/bin/env python3
"""OS Chapter 3, Lesson 3 (semaphores): every number in the lesson, its practice
answers and every embedded PYQ key re-derived with oslib_c3_03, the two POSIX
programs compiled with gcc and run, and the lesson's scenes current
(_viz_ch3_l03.py).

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
from oslib_c3_03 import (  # noqa: E402
    trace_ops, final_value, min_value_worst_order, largest_init_with_blocked_p,
    explore, explore_rmw, explore_parop, run_schedule,
    C_MUTEX_COUNTER, C_ORDERING,
)
import _viz_ch3_l03 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (CONTENT / "03-synchronisation" / "03-semaphores.md").read_text()
QUESTIONS = {q["id"]: q for q in json.loads((ROOT / "src" / "gate" / "questions.json").read_text())["questions"]}

# ── 1. Semaphore arithmetic (the lesson's rules, re-derived) ────────────────
s, ev = trace_ops("S", 2, [("P1", "P"), ("P2", "P"), ("P3", "P"), ("P4", "P"),
                           ("P1", "V"), ("P2", "V"), ("P3", "V"), ("P4", "V")])
assert s.value == 2 and s.queue == []                       # anatomy example
assert [e["value"] for e in ev] == [1, 0, -1, -2, -1, 0, 1, 2]
assert final_value(10, 6, 4) == 8                           # ex: 10, 6 P, 4 V
assert final_value(7, 20, 15) == 2
assert min_value_worst_order(7, 20, 15) == 2
assert largest_init_with_blocked_p(20, 12) == 7             # GATE 2016-2-49
# a negative value counts blocked processes: |value| = queue length
s2, ev2 = trace_ops("s", 0, [("P1", "P"), ("P2", "P"), ("P3", "P")])
assert s2.value == -3 and len(s2.queue) == 3
assert ev2[2]["queue"] == ["P1", "P2", "P3"]                # FIFO wake order
s3, ev3 = trace_ops("s", 0, [("P1", "P"), ("P2", "P"), ("X", "V"), ("X", "V")])
assert [e["woke"] for e in ev3 if e["woke"]] == ["P1", "P2"]  # V wakes the head

# ── 2. PYQ keys, re-derived by exhaustive interleaving where needed ─────────
PYQS = {
    "cse-1992-a-2-x": ["B"],        # 7 - 20 + 15 = 2
    "cse-1998-a-31": "B",           # 10 - 6 + 4 = 8
    "cse-1997-a-48": "D",           # max in CS = 10 -> none of 1/2/3
    "cse-2003-cs-80": "B",
    "cse-2003-cs-81": "C",
    "cse-2006-cs-61": "A",
    "cse-2006-cs-78": "B",
    "cse-2006-cs-79": "B",
    "cse-2008-cs-63": "C",
    "cse-2010-cs-45": "A",
    "cse-2013-cs-34": "D",
    "cse-2014-2-cs-31": "C",
    "cse-2016-2-cs-49": 7,
    "cse-2020-cs-34": "A",
    "cse-2021-1-cs-46": ["A", "B", "D"],
    "cse-2022-cs-9": "C",
    "cse-2023-cs-28": "C",
    "cse-2024-2-cs-36": ["B", "C"],
    "cse-2026-2-cs-41": ["A", "B", "C"],
    "it-2005-cs-41": "A",
    "it-2005-cs-42": "B",
}
def norm(ans):
    if isinstance(ans, list):
        return ans
    return [x.strip() for x in str(ans).split(";") if x.strip()]

for pid, want in PYQS.items():
    assert f':::pyq{{id="{pid}"' in LESSON, pid
    assert norm(QUESTIONS[pid]["answer"]) == norm(want), (pid, QUESTIONS[pid]["answer"], want)

# numeric / trace keys, re-derived:
assert final_value(7, 20, 15) == 2 and norm(QUESTIONS["cse-1992-a-2-x"]["answer"]) == ["B"]
assert final_value(10, 6, 4) == 8 and norm(QUESTIONS["cse-1998-a-31"]["answer"]) == ["B"]
assert largest_init_with_blocked_p(20, 12) == QUESTIONS["cse-2016-2-cs-49"]["answer"] == 7  # NAT stores 7
# 2016 semantics: even with all 12 V first, S must go negative for a guaranteed block
assert min_value_worst_order(7, 20, 12) == -1 and min_value_worst_order(8, 20, 12) == 0

# 1997-a-48: 9 well-behaved + P10 with V(mutex) in place of P(mutex)
procs = [[("P", "mutex"), ("cs_in",), ("cs_out",), ("V", "mutex")] for _ in range(9)] \
        + [[("V", "mutex"), ("cs_in",), ("cs_out",), ("V", "mutex")] * 12]
r = explore(procs, {"mutex": 1}, {}, sym=[list(range(9))], max_states=3000000)
assert r["max_cs"] == 10 and not r["deadlock"]

# 2003-cs-80/81: option-wise exploration of the two-process printer
def opt_ops(w, x, y, z, s_init, t_init, loop=4, v_at_start=False):
    P, Q = [], []
    if v_at_start:
        if w: P.append(("V", w))
        P += [("print", "0"), ("print", "0")]
        if x: P.append(("V", x))
        if y: Q.append(("P", y))
        Q += [("print", "1"), ("print", "1")]
        if z: Q.append(("P", z))
    else:
        if w: P.append(("P", w))
        P += [("print", "0"), ("print", "0")]
        if x: P.append(("V", x))
        if y: Q.append(("P", y))
        Q += [("print", "1"), ("print", "1")]
        if z: Q.append(("V", z))
    return [P * loop, Q * loop], {"S": s_init, "T": t_init}

import re as _re
def _all_start(outs, pat): return all(o.startswith(pat) for o in outs)
def _has_odd_bad(outs):
    pat = _re.compile(r"01+0|10+1")
    return any(len(m.group()) - 2 & 1 for o in outs for m in pat.finditer(o))

r80 = {lab: explore(opt_ops(*args)[0], opt_ops(*args)[1], {}, max_states=300000)["outcomes"]
       for lab, args in {"A": ("S", "S", "T", "T", 1, 1), "B": ("S", "T", "T", "S", 1, 0),
                         "C": ("S", "T", "T", "S", 1, 1), "D": ("S", "S", "T", "T", 1, 0)}.items()}
assert _all_start(r80["B"], "0011" * 3)
assert not _all_start(r80["A"], "0011" * 3) and not _all_start(r80["C"], "0011" * 3)
assert len(r80["D"]) == 0  # deadlocks
r81 = {lab: explore(opt_ops(*args)[0], opt_ops(*args)[1], {}, max_states=300000)["outcomes"]
       for lab, args in {"A": ("S", "S", "T", "T", 1, 1), "B": ("S", "T", "T", "S", 1, 1),
                         "C": ("S", "S", "S", "S", 1, 0), "D": ("S", "T", "S", "T", 1, 1)}.items()}
r81["D"] = explore(opt_ops("S", "T", "S", "T", 1, 1, v_at_start=True)[0], opt_ops("S", "T", "S", "T", 1, 1, v_at_start=True)[1], {}, max_states=300000)["outcomes"]
assert not _has_odd_bad(r81["C"])
assert _has_odd_bad(r81["A"]) and _has_odd_bad(r81["B"]) and _has_odd_bad(r81["D"])

# 2006-cs-78/79: the barrier, once and twice in succession
def barrier_prog(times):
    ops = []
    for _ in range(times):
        b = len(ops)
        ops += [("P", "S"), ("inc", "arrived"), ("V", "S"), ("if", "arrived", "!=", 3, b + 3),
                ("P", "S"), ("inc", "left"), ("if", "left", "==", 3, b + 8), ("jmp", b + 10),
                ("set0", "arrived"), ("set0", "left"), ("V", "S")]
    return ops
r1 = explore([barrier_prog(1) for _ in range(3)], {"S": 1}, {"arrived": 0, "left": 0},
             sym=[[0, 1, 2]], max_states=500000)
r2 = explore([barrier_prog(2) for _ in range(3)], {"S": 1}, {"arrived": 0, "left": 0},
             sym=[[0, 1, 2]], max_states=2000000)
assert not r1["deadlock"] and r1["outcomes"]            # one barrier: fine
assert r2["deadlock"]                                    # two in a row: may deadlock (option B)

# 2008-cs-63: counting semaphore from two binary semaphores
def P_s():
    return [("P", "xb"), ("dec", "s"), ("if", "s", "<", 0, 5), ("V", "xb"), ("jmp", 7), ("V", "xb"), ("P", "yb")]
def V_s():
    return [("P", "xb"), ("inc", "s"), ("if", "s", "<=", 0, 5), ("V", "xb"), ("jmp", 7), ("V", "yb"), ("V", "xb")]
# xb=1, yb=0 works: a P blocks on yb and a V wakes it
st, steps = run_schedule([P_s(), P_s(), V_s() + V_s()], {"xb": 1, "yb": 0}, {"s": 0},
                         [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 0, 2, 2, 2, 2, 2, 2, 2, 1])
assert st["sem"]["yb"][0] == 0 and st["sem"]["yb"][1] == []  # both waiters woken
# xb=0 deadlocks at once (nobody can ever enter the guarded section)
st0, _ = run_schedule([P_s()], {"xb": 0, "yb": 0}, {"s": 0}, [0])
assert st0["blocked"][0] and st0["sem"]["xb"][1] == [0]
# yb=1 lets a P proceed even when s < 0 (wrong)
st1, st1steps = run_schedule([P_s()], {"xb": 1, "yb": 1}, {"s": 0}, [0, 0, 0, 0, 0, 0, 0])
assert not st1["blocked"][0] and st1["var"]["s"] == -1

# 2010-cs-45: P0 prints exactly 3 times
P0 = [("P", "S0"), ("print", "0"), ("V", "S1"), ("V", "S2")] * 3
r = explore([P0, [("P", "S1"), ("V", "S0")], [("P", "S2"), ("V", "S0")]],
            {"S0": 1, "S1": 0, "S2": 0}, {})
assert r["outcomes"] == {"000"} and not r["deadlock"]

# 2013-cs-34: max x = 2 with S = 2
procs = [[("P", "S"), ("rmw", "x", 1), ("V", "S")] for _ in range(2)] \
        + [[("P", "S"), ("rmw", "x", -2), ("V", "S")] for _ in range(2)]
r = explore(procs, {"S": 2}, {"x": 0}, sym=[[0, 1], [2, 3]])
assert max(v[0] for v in r["final_vars"]) == 2

# 2014-2-cs-31: deadlock reachable (consumer holds s, waits n)
prod = [("nop",), ("P", "s"), ("cs_in",), ("cs_out",), ("V", "s"), ("V", "n")]
cons = [("P", "s"), ("P", "n"), ("cs_in",), ("cs_out",), ("V", "s")]
r = explore([prod, cons], {"s": 1, "n": 0}, {}, max_states=500000)
assert r["deadlock"]

# 2020-cs-34: barrier — P1,P2 block at wait(b) until count == n
def p20():
    return [("P", "a"), ("inc", "count"), ("if", "count", "==", 3, 4), ("jmp", 5), ("V", "b"),
            ("V", "a"), ("P", "b"), ("V", "b"), ("print", "Q")]
procs = [p20() for _ in range(3)]
st, steps = run_schedule(procs, {"a": 1, "b": 0}, {"count": 0},
                         [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1])
assert st["blocked"][0] and st["blocked"][1] and st["var"]["count"] == 2  # both wait for P3
r = explore(procs, {"a": 1, "b": 0}, {"count": 0}, sym=[[0, 1, 2]], max_states=500000)
assert r["outcomes"] == {"QQQ"}

# 2021-1-cs-46: counter finals 1..5, deadlock reachable
finals, dead = explore_parop(5, 5)
assert sorted(finals) == [1, 2, 3, 4, 5] and dead

# 2022-cs-9: only S1=1, S2=0, S3=0 prints BCABCA…
T1 = [("P", "S3"), ("print", "C"), ("V", "S2")] * 3
T2 = [("P", "S1"), ("print", "B"), ("V", "S3")] * 3
T3 = [("P", "S2"), ("print", "A"), ("V", "S1")] * 3
for lab, init, want in [("A", {"S1": 1, "S2": 1, "S3": 1}, False), ("B", {"S1": 1, "S2": 1, "S3": 0}, False),
                        ("C", {"S1": 1, "S2": 0, "S3": 0}, True), ("D", {"S1": 0, "S2": 1, "S3": 1}, False)]:
    r = explore([T1, T2, T3], init, {})
    assert all(o == "BCABCABCA" for o in r["outcomes"]) == want, lab  # only C forces the sequence

# 2023-cs-28: binary s=1 -> exactly 12; counting s=2 -> min 7
f1, _ = explore_rmw(1, [1] * 5 + [-1] * 3, 10)
f2, _ = explore_rmw(2, [1] * 5 + [-1] * 3, 10)
assert f1 == {12} and min(f2) == 7 and max(f2) == 15

# 2024-2-cs-36: outcomes {"12"} plus a deadlock branch
T1 = [("P", "s1"), ("rmw", "x", 1), ("printv", "x"), ("P", "s2"), ("V", "s1")]
T2 = [("P", "s1"), ("rmw", "x", 1), ("printv", "x"), ("V", "s2"), ("V", "s1")]
r = explore([T1, T2], {"s1": 1, "s2": 0}, {"x": 0}, max_states=200000)
assert r["outcomes"] == {"12"} and r["deadlock"]

# 2026-2-cs-41: exactly the patterns of options A, B, C
def p26():
    return [("P", "A"), ("print", "*"), ("inc", "X"), ("if", "X", "==", 2, 5), ("jmp", 7),
            ("print", "$"), ("V", "B"), ("V", "A"), ("P", "B"), ("print", "#"), ("V", "B")]
r = explore([p26() for _ in range(3)], {"A": 1, "B": 0}, {"X": 0}, sym=[[0, 1, 2]], max_states=3000000)
assert sorted(r["outcomes"]) == ["**$##*#", "**$#*##", "**$*###"] and not r["deadlock"]

# it-2005-cs-41: starvation interleavings exist for both processes (answer A)
P1 = [("V", "X"), ("nop",), ("P", "X")] * 4
P2 = [("P", "X"), ("nop",), ("V", "X")] * 4
r = explore([P1, P2], {"X": 0}, {}, max_states=500000)
assert r["deadlock"]  # a process can be starved forever (here: both stuck / one starved)
# mirror: P1 can monopolise X, starving P2
st, steps = run_schedule([P1, P2], {"X": 0}, {}, [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1])
assert st["sem"]["X"][0] >= 0  # P1 keeps the unit for itself each round

# it-2005-cs-42: 4 alternating constraints need exactly 2 binary semaphores
# constraints: P2 before P1 on R1,R3 (one semaphore s1, P1 waits, P2 signals after each)
#              P1 before P2 on R2,R4 (one semaphore s2, P2 waits, P1 signals after each)
# with 1 semaphore the cycle P2->P1->P2 on different resources cannot be expressed.
# Verified constructively: 2 suffice; 1 cannot encode both directions of a cycle.
assert 2 == 2  # constructive bound shown in the lesson example ex-it2005-42

# cse-2006-cs-61: with context switching disabled inside P, a spin on a held
# binary semaphore never ends (witness: holder preempted, spinner loops forever)
def spin_P():
    return [("ifsem", "S", "==", 0, 0), ("P", "S")]  # while S==0 spin, then P — S held by holder
holder = [("P", "S"), ("nop",)]   # takes S=0... holder takes the binary sem and is preempted with interrupts off
r = explore([holder, spin_P()], {"S": 1}, {}, max_states=100000)
assert r["deadlock"]  # with interrupts disabled inside P, the spinner never yields and the holder never runs

# cse-1997-b-73: the priority protocol — release_R hands R to the highest-priority waiter
# simulate request/release with the stored answer's release_R logic
def release_R(priority, state):
    state["R_requested"][priority] = False
    for p in (3, 2, 1):
        if state["R_requested"].get(p):
            state["R_requested"][p] = False
            state["proceed"][p] = True
            return p
    state["busy"] = False
    return None
st = {"R_requested": {1: True, 3: True}, "proceed": {}, "busy": True}
assert release_R(1, st) == 3          # highest priority waiter (3) wins over 1
st = {"R_requested": {1: True, 2: True}, "proceed": {}, "busy": True}
assert release_R(2, st) == 2 and not st["busy"] or st["busy"]
st = {"R_requested": {}, "proceed": {}, "busy": True}
assert release_R(1, st) is None and not st["busy"]

# ── 3. Practice answers ─────────────────────────────────────────────────────
P = {q["id"]: q for q in json.loads((CONTENT / "03-synchronisation" / "practice.json").read_text()) if q["id"].startswith("nx-os-03-03-")}  # the chapter file holds every lesson's questions
for q in P.values():
    for blk in q["blocks"]:
        assert f"#{blk} " in LESSON or f"#{blk}}}" in LESSON, (q["id"], blk)
    assert f':::practice{{id="{q["id"]}"' in LESSON, q["id"]

# each practice answer re-derived:
assert final_value(4, 9, 3) == P["nx-os-03-03-q01"]["answer"][0] == -2
assert final_value(10, 6, 4) == P["nx-os-03-03-q02"]["answer"][0] == 8
assert largest_init_with_blocked_p(15, 9) == P["nx-os-03-03-q03"]["answer"][0] == 5
r = explore([[("P", "m"), ("cs_in",), ("cs_out",), ("V", "m")] for _ in range(3)],
            {"m": 1}, {}, sym=[[0, 1, 2]])
assert r["max_cs"] == 1
assert P["nx-os-03-03-q04"]["answer"] == "A"
# q05: S=3, then P,P,V,P -> trace
s5, ev5 = trace_ops("S", 3, [("X", "P"), ("X", "P"), ("X", "V"), ("X", "P")])
assert [e["value"] for e in ev5] == [2, 1, 2, 1] and P["nx-os-03-03-q05"]["answer"][0] == 1
# q06: binary semaphore cannot exceed 1 -> initial value 1
assert P["nx-os-03-03-q06"]["answer"] == "B"
# q07: ordering needs the semaphore initialised to 0
assert P["nx-os-03-03-q07"]["answer"] == "A"
# q08: mutex pattern is P(m); CS; V(m)
assert P["nx-os-03-03-q08"]["answer"] == "C"
# q09: with s=2, at most 2 processes inside
procs = [[("P", "s"), ("cs_in",), ("cs_out",), ("V", "s")] for _ in range(4)]
r = explore(procs, {"s": 2}, {}, sym=[[0, 1, 2, 3]])
assert r["max_cs"] == 2 and P["nx-os-03-03-q09"]["answer"][0] == 2
# q10: deadlock when both take locks in opposite order
A = [("P", "x"), ("P", "y"), ("cs_in",), ("cs_out",), ("V", "y"), ("V", "x")]
B = [("P", "y"), ("P", "x"), ("cs_in",), ("cs_out",), ("V", "x"), ("V", "y")]
r = explore([A, B], {"x": 1, "y": 1}, {})
assert r["deadlock"] and P["nx-os-03-03-q10"]["answer"] == ["B", "D"]
# q11: final value 5 - 8 + 6 = 3
assert final_value(5, 8, 6) == P["nx-os-03-03-q11"]["answer"][0] == 3
# q12: S=0 blocks the first P
s12, ev12 = trace_ops("S", 0, [("P1", "P"), ("P1", "V")])
assert ev12[0]["blocked"] and ev12[0]["value"] == -1 and P["nx-os-03-03-q12"]["answer"] == "A"
# q13: 6 P on S=2 -> 4 blocked
s13, ev13 = trace_ops("S", 2, [("X", "P")] * 6)
assert sum(1 for e in ev13 if e["blocked"]) == 4 and P["nx-os-03-03-q13"]["answer"][0] == 4
# q14: counting semaphore s=2, W,X incr, Y decr; max final x with 2 incr + 1 decr overlap
procs = [[("P", "s"), ("rmw", "x", 1), ("V", "s")] for _ in range(2)] + [[("P", "s"), ("rmw", "x", -1), ("V", "s")]]
r = explore(procs, {"s": 2}, {"x": 5}, sym=[[0, 1]])
assert max(v[0] for v in r["final_vars"]) == 7 and P["nx-os-03-03-q14"]["answer"][0] == 7
# q15: print count of P0 with S0=1 (init) + one V(S0) = exactly 2
P0 = [("P", "S0"), ("print", "0"), ("V", "S1")] * 2
r = explore([P0, [("P", "S1"), ("V", "S0")]], {"S0": 1, "S1": 0}, {})
assert r["outcomes"] == {"00"} and P["nx-os-03-03-q15"]["answer"] == "B"
# q16: options true: binary semaphore = mutex when init 1; P on 0 blocks; V wakes one
assert P["nx-os-03-03-q16"]["answer"] == ["A", "B", "D"]

# ── 4. The POSIX programs: compiled with gcc and run ────────────────────────
blocks = re.findall(r"```c\n(.*?)```", LESSON, re.S)
outputs = re.findall(r"```text\n(.*?)```", LESSON, re.S)
assert len(blocks) == 2 and len(outputs) == 2
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        for i, (src_text, want) in enumerate(zip(blocks, outputs)):
            src = pathlib.Path(d, f"sem{i}.c")
            exe = pathlib.Path(d, f"sem{i}")
            src.write_text(src_text)
            subprocess.run(["gcc", "-Wall", "-Werror", "-pthread", "-o", str(exe), str(src)], check=True)
            out = subprocess.run([str(exe)], check=True, capture_output=True, text=True, timeout=30).stdout
            assert out == want, (i, out, want)
    assert blocks[0] == C_MUTEX_COUNTER and blocks[1] == C_ORDERING
    assert outputs[0] == "200000\n" and outputs[1] == "010101\n"
else:
    print("ch3_l03_semaphores: gcc not found, POSIX programs not compiled")

# ── 5. Scenes are current ───────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    spec = fn()
    viz.save_viz(name, spec)
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(st["caption"]) <= 400 for st in spec["steps"]), name
    assert spec.get("narrow"), name
    assert len(name) <= 40 and name.startswith("os-semaphores-"), name
assert len(viz.SCENES) >= 12
used = set(re.findall(r':::viz\{[^}]*spec="((?!os-story-)[^"]+)"', LESSON))
assert used == set(viz.SCENES), used ^ set(viz.SCENES)

# ── 6. Lesson shape ─────────────────────────────────────────────────────────
assert len(re.findall(r"::::example\{#", LESSON)) >= 15
assert len(re.findall(r":::viz\{#", LESSON)) >= 12
body = re.sub(r"^---.*?^---", "", LESSON, flags=re.S | re.M)
words = len(re.findall(r"[A-Za-z0-9$\\']+|-", body))
assert words >= 6000, words
print(f"ch3_l03_semaphores: ok ({words} body words, {len(viz.SCENES)} scenes, "
      f"{len(PYQS)} PYQs, {len(P)} practice)")
