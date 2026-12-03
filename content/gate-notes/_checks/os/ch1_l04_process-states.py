"""OS Chapter 1, Lesson 4 (process states, PCB, context switch): every number in
the lesson, its practice questions and its PYQ keys, re-derived with
oslib_c1_04; the POSIX demo is compiled with gcc and its output asserted; the
lesson's scenes must be current (_viz_ch1_l04.py)."""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c1_04 import (  # noqa: E402
    CONTENT, STATES5, TRANSITIONS5, VALID5, invalid_pairs, STATES7, TRANSITIONS7,
    valid5, valid7, lifecycle_trace, LIFE_GANTT, LIFE_T1, queue_sim, PCB_GROUPS,
    CONTEXT_SWITCH_STEPS, context_switch_us, MODE_SWITCH_US, overhead, CS_S_MS,
    OVERHEAD_QS, OVERHEADS, ready_entries, pyq_2025, statements_2009,
    statements_2020, not_possible_2024, events_2024_2, ready_max_2015,
    preemptive_from_edges, pyq_1996, pyq_it2006, diagram_2002,
)
import _viz_ch1_l04 as viz  # noqa: E402

LESSON = CONTENT / "01-processes" / "04-process-states.md"
LESSON_TEXT = LESSON.read_text()

# ── The five-state model ─────────────────────────────────────────────────────
assert STATES5 == ["new", "ready", "running", "waiting", "terminated"]
assert len(TRANSITIONS5) == 6 and len(VALID5) == 6
assert valid5("running", "ready") and valid5("waiting", "ready")
assert not valid5("waiting", "running") and not valid5("ready", "waiting")
bad = invalid_pairs()
assert len(bad) == 20 - 6 == 14, len(bad)
assert ("waiting", "running") in [(a, b) for a, b, _r in bad]
assert ("ready", "waiting") in [(a, b) for a, b, _r in bad]

# ── The seven-state model ────────────────────────────────────────────────────
assert len(STATES7) == 7 and len(TRANSITIONS7) == 11
assert valid7("waiting suspend", "ready suspend") and valid7("ready", "ready suspend")
assert not valid7("ready suspend", "running") and not valid7("waiting suspend", "ready")

# ── Lifecycle trace (lesson example ex-life-1 and scene os-process-states-lifecycle) ──
LIFE = lifecycle_trace()
assert len(LIFE) == 8
assert [e["to"] for e in LIFE] == ["ready", "running", "ready", "running",
                                    "waiting", "ready", "running", "terminated"]
assert LIFE[4]["t"] == 8 and LIFE[4]["dev"] == ["P"]
assert LIFE[5]["t"] == 13 and LIFE[5]["ready"] == ["Q", "P"]
# the gantt bars shown in the scene match the trace
assert LIFE_GANTT[0][:2] == (0, 4) and LIFE_GANTT[3][:2] == (8, 13)
assert LIFE_GANTT[-1][:2] == (19, 20) and LIFE_T1 == 20
assert sum(t - f for f, t, _l, _tone in LIFE_GANTT) == 20

# ── Queues simulation (scene os-process-states-queues) ──────────────────────
SIM = queue_sim()
assert SIM[0]["job"] == ["J1", "J2", "J3"] and SIM[0]["ready"] == []
assert SIM[2]["ready"] == ["J1", "J2"]
assert SIM[4]["dev"] == {"disk": ["J1"]}
assert SIM[6]["ready"] == ["J2", "J1"] and SIM[6]["dev"] == {"disk": []}

# ── PCB and context switch ───────────────────────────────────────────────────
assert len(PCB_GROUPS) == 12
fields = [f for _g, f, _v in PCB_GROUPS]
assert "process state" in fields and "program counter (PC)" in fields
assert len(CONTEXT_SWITCH_STEPS) == 7
assert context_switch_us() == 10 and MODE_SWITCH_US == 3 < context_switch_us()
# overhead numbers drawn in the scene os-process-states-ctx-cost and quoted in the lesson
assert OVERHEAD_QS == [5, 10, 20, 50, 100]
assert OVERHEADS == [9.09, 4.76, 2.44, 0.99, 0.5]
assert round(100 * overhead(20, CS_S_MS), 2) == 2.44   # ex-cost-1 (b)
assert round(100 * overhead(10, CS_S_MS), 2) == 4.76   # ex-cost-1 (a)
assert round(100 * overhead(20, 1), 4) == round(100 / 21, 4)  # ex-cost-1 variant in lesson text

# ── PYQ keys, re-derived ─────────────────────────────────────────────────────
Q = {q["id"]: q for q in json.loads((pathlib.Path(__file__).resolve().parents[4] / "src" / "gate" / "questions.json").read_text())["questions"]}
# cse-1996-a-18: the figure has RUNNING->READY -> preemptive scheduler. Key B.
assert pyq_1996() == "B" and preemptive_from_edges(
    [("new", "ready"), ("ready", "running"), ("running", "ready"),
     ("running", "waiting"), ("waiting", "ready"), ("running", "terminated")]) is True
assert Q["cse-1996-a-18"]["answer"] == "B"
# cse-2002-b-66-a (DESC): non-preemptive five-state diagram has 5 edges, no running->ready.
assert len(diagram_2002()) == 5 and ("running", "ready") not in diagram_2002()
assert Q["cse-2002-b-66-a"]["answer"].startswith("created") and "no running" in Q["cse-2002-b-66-a"]["answer"]
# cse-2009-cs-32: figure edges A:start->ready B:ready->running C:running->ready
# D:running->terminated E:blocked->ready F:running->blocked. I false (D leads to B, not A),
# II true, III true (preemptive), IV false -> key C.
s09 = statements_2009()
assert (s09["I"], s09["II"], s09["III"], s09["IV"], s09["key"]) == (False, True, True, False, "C")
assert Q["cse-2009-cs-32"]["answer"] == "C"
# cse-2015-3-cs-1: ready count independent of n. Key D.
assert ready_max_2015() == "D" and Q["cse-2015-3-cs-1"]["answer"] == "D"
# cse-2020-cs-12: I,II,IV true; III (blocked->running) false -> key C.
s20 = statements_2020()
assert (s20["I"], s20["II"], s20["III"], s20["IV"], s20["key"]) == (True, True, False, True, "C")
assert Q["cse-2020-cs-12"]["answer"] == "C"
# it-2006-cs-13: no running->ready edge -> non-preemptive; "uses preemptive scheduling" must be FALSE. Key B.
assert pyq_it2006() == "B" and preemptive_from_edges(
    [("new", "ready"), ("ready", "running"), ("running", "terminated"),
     ("running", "waiting"), ("waiting", "ready")]) is False
assert Q["it-2006-cs-13"]["answer"] == "B"
# cse-2024-1-cs-15: NOT possible = waiting->running, ready->waiting. Key B;C.
np24 = not_possible_2024()
assert (np24["A"], np24["B"], np24["C"], np24["D"], np24["key"]) == (True, False, False, True, "B;C")
assert Q["cse-2024-1-cs-15"]["answer"] == "B;C"
# cse-2024-2-cs-15: always move P out of running = blocking read + blocking page fault. Key A;B.
e24 = events_2024_2()
assert (e24["A"], e24["B"], e24["C"], e24["D"], e24["key"]) == (True, True, False, False, "A;B")
assert Q["cse-2024-2-cs-15"]["answer"] == "A;B"
# cse-2025-1-cs-19 (NAT): 1 scanf + 20 printf = 21 I/O ops -> 21 ready-queue entries. Key 21.
p25 = pyq_2025()
assert p25["io_ops"] == 21 and ready_entries(21) == 21
assert Q["cse-2025-1-cs-19"]["answer"] in ("21", "21 to 21")

# every :::pyq in the lesson names blocks that exist
block_ids = set(re.findall(r"\{#([\w-]+)[^}]*\}", LESSON_TEXT))
pyq_ids = []
for m in re.finditer(r':::pyq\{id="([^"]+)" tests="([^"]+)"', LESSON_TEXT):
    pyq_ids.append(m.group(1))
    for b in m.group(2).split(","):
        assert b.strip() in block_ids, f"{m.group(1)}: block #{b} not in lesson"
assert len(pyq_ids) == 9 and len(set(pyq_ids)) == 9

# every scene generated by the chapter is embedded in the lesson
for name in viz.SCENES:
    assert f'spec="{name}"' in LESSON_TEXT, f"scene {name} not embedded in the lesson"

# ── Practice answers (only nx-os-01-04-*) ────────────────────────────────────
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "01-processes" / "practice.json").read_text()) if q["id"].startswith("nx-os-01-04-")}
assert len(P) == 14, f"only {len(P)} practice questions"
assert P["q01"]["answer"] == "C" and valid5("running", "ready")
assert P["q02"]["answer"] == ["A", "C"] and valid5("running", "waiting") and valid5("waiting", "ready")
assert P["q03"]["answer"] == "B" and valid5("waiting", "ready") and not valid5("waiting", "running")
assert P["q04"]["answer"] == 8 and len(LIFE) == 8
assert P["q05"]["answer"] == "C" and valid7("waiting suspend", "ready suspend")
assert P["q06"]["answer"] == "A"
assert P["q07"]["answer"] == "B"
assert P["q08"]["answer"] == 2.44 and round(100 * overhead(20, 0.5), 2) == 2.44
assert P["q09"]["answer"] == ["A", "B"] and events_2024_2()["key"] == "A;B"
assert P["q10"]["answer"] == "D" and ready_max_2015() == "D"
assert P["q11"]["answer"] == 8 and ready_entries(3 + 5) == 8
assert P["q12"]["answer"] == "B" and pyq_it2006() == "B"
assert P["q13"]["answer"] == ["A", "B", "C"]
assert P["q14"]["answer"] == 3  # boundaries at 3, 6, 9
for q in P.values():
    assert q["type"] in ("MCQ", "MSQ", "NAT")
    assert q["solution"] and q["common_wrong"]
    for blk in q["blocks"]:
        assert blk in block_ids, f"{q['id']}: block #{blk} not in lesson"

# ── The POSIX demo (GATE 2025's program): compile and run with gcc ──────────
c_blocks = re.findall(r"```c\n(.*?)```", LESSON_TEXT, re.S)
out_blocks = re.findall(r"```text\n(.*?)```", LESSON_TEXT, re.S)
assert len(c_blocks) == 1 and len(out_blocks) == 1, (len(c_blocks), len(out_blocks))
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        src, exe = pathlib.Path(d, "io_loop.c"), pathlib.Path(d, "io_loop")
        src.write_text(c_blocks[0])
        subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src)], check=True)
        r = subprocess.run([str(exe)], input="7\n", check=True, capture_output=True, text=True)
        expected = "\n".join(str(7 + 20 * (i + 1)) for i in range(20)) + "\n"
        assert r.stdout == expected == out_blocks[0], (r.stdout, out_blocks[0])
        assert len(r.stdout.strip().splitlines()) == 20  # 20 printf I/O operations
else:
    print("ch1_l04_process-states: gcc not found, POSIX demo not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())

print("ch1_l04_process-states: ok")
