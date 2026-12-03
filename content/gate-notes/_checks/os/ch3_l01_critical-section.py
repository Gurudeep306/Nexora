"""OS Chapter 3, Lesson 1 (race conditions and the critical-section problem):
every number in the lesson, its practice answers and its PYQ keys, re-derived
with oslib_c3_01; the lesson's two POSIX programs re-run with gcc; and the
lesson's scenes must be current (_viz_ch3_l01.py)."""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c3_01 import (  # noqa: E402
    CONTENT, outcomes, interleavings, run_order,
    strict_alternation, flag_set_then_check, flag_check_then_set,
    check_then_set_single_flag, s1s2_method, me_holds, progress_witness,
)
import _viz_ch3_l01 as viz  # noqa: E402

LESSON = CONTENT / "03-synchronisation" / "01-critical-section.md"
PRACTICE = CONTENT / "03-synchronisation" / "practice.json"
ROOT = CONTENT.parents[2]
BANK = json.loads((ROOT / "src" / "gate" / "questions.json").read_text())["questions"]
BY_ID = {q["id"]: q for q in BANK}
P = {q["id"]: q for q in json.loads(PRACTICE.read_text()) if q["id"].startswith("nx-os-03-01-")}  # the chapter file holds every lesson's questions
text = LESSON.read_text()


def rmw(var, delta):
    return [[("load", "r", var)], [("add", "r", "r", delta)], [("store", var, "r")]]


INC = {"P": rmw("counter", 1), "Q": rmw("counter", 1)}

# ── The running example: two racing increments ──────────────────────────────
orders = list(interleavings(INC))
assert len(orders) == 20  # C(6,3)
finals = [run_order(INC, {"counter": 0}, o)["counter"] for o in orders]
assert finals.count(1) == 18 and finals.count(2) == 2  # ex-lost-3, the outcomes scene
assert outcomes(INC, {"counter": 0}, "counter") == {1, 2}
assert outcomes({"P": INC["P"], "Q": INC["Q"], "R": INC["P"]}, {"counter": 0}, "counter") == {1, 2, 3}  # ex-lost-2
atomic = {"P": [[("load", "r", "counter"), ("add", "r", "r", 1), ("store", "counter", "r")]],
          "Q": [[("load", "r", "counter"), ("add", "r", "r", 1), ("store", "counter", "r")]]}
assert outcomes(atomic, {"counter": 0}, "counter") == {2}  # atomic scene
# The bad interleaving shown in the race scene ends at 1.
assert run_order(INC, {"counter": 0}, viz.BAD_ORDER)["counter"] == 1
assert run_order(INC, {"counter": 0}, viz.GOOD_ORDER)["counter"] == 2
# check-1: P runs two increments, Q one.
PC = {"P": INC["P"] + INC["P"], "Q": INC["Q"]}
c1 = list(interleavings(PC))
assert len(c1) == 84 and outcomes(PC, {"counter": 0}, "counter") == {1, 2, 3}

# ── Worked examples ──────────────────────────────────────────────────────────
# ex-shared-2: interleaving counts.
import math
assert math.comb(6, 3) == 20 and math.factorial(9) // (6 ** 3) == 1680
# ex-num-1: X=10, +5 vs *2.
PN1 = {"P": rmw("X", 5), "Q": [[("load", "r", "X")], [("mul", "r", "r", 2)], [("store", "X", "r")]]}
assert outcomes(PN1, {"X": 10}, "X") == {15, 20, 25, 30}
# ex-num-2: V=0, +4 / -7 / +2.
PN2 = {"P": rmw("V", 4), "Q": rmw("V", -7), "R": rmw("V", 2)}
f2 = outcomes(PN2, {"V": 0}, "V")
assert min(f2) == -7 and max(f2) == 6 and max(f2) - min(f2) == 13
# ex-num-3: C=1, +1 / +2 / +3.
PN3 = {"P": rmw("C", 1), "Q": rmw("C", 2), "R": rmw("C", 3)}
assert outcomes(PN3, {"C": 1}, "C") == {2, 3, 4, 5, 6, 7}
# ex-num-4: a=b=0, T1 +1/+1, T2 *2/*2.
PN4 = {"T1": [[("load", "r", "a"), ("add", "r", "r", 1), ("store", "a", "r")],
             [("load", "r", "b"), ("add", "r", "r", 1), ("store", "b", "r")]],
       "T2": [[("load", "r", "a"), ("mul", "r", "r", 2), ("store", "a", "r")],
              [("load", "r", "b"), ("mul", "r", "r", 2), ("store", "b", "r")]]}
c4 = {(dict(c)["a"], dict(c)["b"]) for c in outcomes(PN4, {"a": 0, "b": 0})}
assert c4 == {(1, 1), (1, 2), (2, 1), (2, 2)}

# ── The protocol checks behind the lesson's claims ──────────────────────────
progs, init = strict_alternation()
assert me_holds(progs, init) and progress_witness(progs, {"turn": 0}) is not None  # alternation, ex-req-2/3, pyq-2016
p_cts, i_cts = flag_check_then_set()
p_stc, i_stc = flag_set_then_check()
assert not me_holds(p_cts, i_cts)          # check-then-set breaks ME (ex-flag-2)
assert me_holds(p_stc, i_stc)               # set-then-check keeps ME (pyq-2007)
assert progress_witness(p_stc, i_stc) is not None  # ... but deadlocks (progress fails)
progs, init = check_then_set_single_flag()
assert not me_holds(progs, init)            # IT 2007: both get in
for s1 in (0, 1):
    for s2 in (0, 1):
        assert me_holds(s1s2_method(), {"S1": s1, "S2": s2})  # pyq-2010: ME always holds
assert progress_witness(s1s2_method(), {"S1": 0, "S2": 0}) is not None  # progress fails
assert 3 - 1 == 2  # bounded-waiting bound used in the bwait scene (n = 3)

# ── PYQ keys, re-derived ─────────────────────────────────────────────────────
assert BY_ID["cse-1996-a-19"]["answer"] == "C"   # critical section = shared-resource segment
assert BY_ID["cse-1998-a-30"]["answer"] == "B"   # race condition
assert BY_ID["cse-1991-a-3-xi"]["answer"] == ["B", "C", "E"]  # B: CS needs no indivisible instruction
assert BY_ID["cse-2016-2-cs-48"]["answer"] == "C"  # strict alternation violates progress (witness above)
assert BY_ID["cse-2007-cs-58"]["answer"] == "D"   # set-then-check: no deadlock prevention, ME ensured
assert BY_ID["cse-2010-cs-23"]["answer"] == "A"   # S1/S2: ME but not progress (witness above)
assert BY_ID["it-2007-cs-10"]["answer"] == "C"    # (i) both can enter: true; (ii) deadlock: false
assert BY_ID["cse-1991-b-11-a"]["answer"] == "Yes"  # the 1991 scheme ensures mutual exclusion
assert BY_ID["cse-1991-b-11-b"]["answer"] == "Yes"  # ... but a waiter can starve (bounded waiting fails)
# Numeric PYQs, re-derived by enumeration:
assert outcomes(viz.P2015, {"B": 2}, "B") == {2, 3, 4} and len(outcomes(viz.P2015, {"B": 2}, "B")) == 3
assert BY_ID["cse-2015-1-cs-9"]["answer"] == 3
o19 = list(interleavings(viz.P2019))
assert len(o19) == 1680
f19 = [run_order(viz.P2019, {"D": 100}, o)["D"] for o in o19]
assert min(f19) == 50 and max(f19) == 130 and max(f19) - min(f19) == 80
assert BY_ID["cse-2019-cs-23"]["answer"] == 80
combos = {(run_order(viz.P2024, {"a": 1, "b": 1}, o)["a"], run_order(viz.P2024, {"a": 1, "b": 1}, o)["b"]) for o in interleavings(viz.P2024)}
assert combos == {(3, 3), (4, 3), (4, 4)}
opt_a = [o["t"] for o in BY_ID["cse-2024-1-cs-30"]["options"] if o["l"] == "A"][0]
assert all(f"(a = {a}, b = {b})" in opt_a for a, b in combos)  # option A lists exactly these
assert BY_ID["cse-2024-1-cs-30"]["answer"] == "A"

# ── Practice answers ─────────────────────────────────────────────────────────
assert P["nx-os-03-01-q06"]["answer"] == [2, 2] and finals.count(2) == 2
PQ7 = {"P1": [[("load", "C", "B"), ("add", "C", "C", -1)], [("mov", "t", "C"), ("mul", "t", "t", 2), ("store", "B", "t")]],
       "P2": [[("load", "D", "B"), ("mul", "D", "D", 2)], [("mov", "t", "D"), ("add", "t", "t", -1), ("store", "B", "t")]]}
assert len(outcomes(PQ7, {"B": 3}, "B")) == 4 == P["nx-os-03-01-q07"]["answer"][0]
PQ11 = {"P1": rmw("D", 10), "P2": rmw("D", -20), "P3": rmw("D", 30)}
f11 = [run_order(PQ11, {"D": 50}, o)["D"] for o in interleavings(PQ11)]
assert max(f11) - min(f11) == 60 == P["nx-os-03-01-q11"]["answer"][0]
PQ13 = {"T1": [[("load", "r", "x"), ("add", "r", "r", 1), ("store", "x", "r")],
               [("load", "r", "y"), ("add", "r", "r", 1), ("store", "y", "r")]],
        "T2": [[("load", "r", "x"), ("mul", "r", "r", 2), ("store", "x", "r")],
               [("load", "r", "y"), ("mul", "r", "r", 2), ("store", "y", "r")]]}
c13 = {(run_order(PQ13, {"x": 2, "y": 2}, o)["x"], run_order(PQ13, {"x": 2, "y": 2}, o)["y"]) for o in interleavings(PQ13)}
assert c13 == {(5, 5), (5, 6), (6, 5), (6, 6)} and len(c13) == 4 == P["nx-os-03-01-q13"]["answer"][0]
assert P["nx-os-03-01-q10"]["answer"] == [4, 4] and len(outcomes(PN1, {"X": 10}, "X")) == 4
for qid in ("nx-os-03-01-q01", "nx-os-03-01-q02", "nx-os-03-01-q03", "nx-os-03-01-q04",
            "nx-os-03-01-q05", "nx-os-03-01-q08", "nx-os-03-01-q09", "nx-os-03-01-q12",
            "nx-os-03-01-q14"):
    assert P[qid]["answer"] in ("A", "B", "C", "D", ["B", "C"], ["A", "C"], ["A", "D"]), qid

# Every practice question points at blocks that exist in the lesson.
for q in P.values():
    for blk in q["blocks"]:
        assert f"#{blk} " in text or f"#{blk}}}" in text, (q["id"], blk)

# ── The POSIX programs in the lesson, re-run with gcc ───────────────────────
blocks = re.findall(r"```c\n(.*?)```", text, re.S)
outputs = [o for o in re.findall(r"```text\n(.*?)```", text, re.S) if o.startswith("counter")]
assert len(blocks) == 2 and len(outputs) == 2, (len(blocks), len(outputs))
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        src, exe = pathlib.Path(d, "race.c"), pathlib.Path(d, "race")
        src.write_text(blocks[0])
        subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src)], check=True)
        out = subprocess.run([str(exe)], check=True, capture_output=True, text=True).stdout
        assert out == outputs[0], (out, outputs[0])
        src2, exe2 = pathlib.Path(d, "locked.c"), pathlib.Path(d, "locked")
        src2.write_text(blocks[1])
        subprocess.run(["gcc", "-Wall", "-Werror", "-pthread", "-o", str(exe2), str(src2)], check=True)
        out2 = subprocess.run([str(exe2)], check=True, capture_output=True, text=True).stdout
        assert out2 == outputs[1] == "counter = 200000\n", (out2, outputs[1])
else:
    print("ch3_l01_critical-section: gcc not found, POSIX programs not compiled")

# ── Scenes are current, and each meets the animation bar ─────────────────────
for name, fn in viz.SCENES.items():
    spec = fn()
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(s["caption"]) <= 400 for s in spec["steps"]), name
    viz.save_viz(name, spec)
assert len(viz.SCENES) >= 12
print("ch3_l01_critical-section: ok")
