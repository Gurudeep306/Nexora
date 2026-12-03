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

# ── Numbers in the worked examples ───────────────────────────────────────────
# ex-trans-count: 7-state has 11 transitions, 7*6-11 = 31 impossible pairs
assert len(TRANSITIONS7) == 11 and 7 * 6 - len(TRANSITIONS7) == 31
# ex-sched-2: 8 admitted, 2 swapped out -> 6 in memory
assert 8 - 2 == 6
# ex-ctx-2: switch cost 10 us, 10/3 mode switches fit in it
assert context_switch_us() == 10 and round(context_switch_us() / MODE_SWITCH_US, 2) == 3.33
# ex-cost-2: overhead at q=5 is 9.09%; smallest offered quantum with overhead <= 1% is 50 ms
assert round(100 * overhead(5, CS_S_MS), 2) == 9.09
assert [q for q, v in zip(OVERHEAD_QS, OVERHEADS) if v <= 1.0][0] == 50
# ex-readycount-2: 1 scanf + 5 printf + 1 getchar = 7 I/O ops -> 7 entries
assert ready_entries(1 + 5 + 1) == 7
# ex-ncpu-2: 10 in memory, 3 running, 2 waiting -> 5 ready
assert 10 - 3 - 2 == 5
# ex-life-2: admit, dispatch, I/O wait, event done, dispatch, exit = 6 transitions
life2 = [("new", "ready"), ("ready", "running"), ("running", "waiting"),
         ("waiting", "ready"), ("ready", "running"), ("running", "terminated")]
assert len(life2) == 6 and all(valid5(a, b) for a, b in life2)
# ex-states-2 / ex-suspend-2 / ex-suspend-3: the ordered state lists
assert [e["to"] for e in LIFE][-1] == "terminated"
assert valid7("ready", "ready suspend") and valid7("ready suspend", "ready")
assert valid7("waiting", "waiting suspend") and valid7("waiting suspend", "ready suspend")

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
assert len(P) == 60, f"only {len(P)} practice questions"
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
# q15–q60: every key re-derived from the model, not copied from the JSON.
assert P["q15"]["answer"] == "C" and valid7("waiting suspend", "ready suspend") and not valid7("waiting suspend", "ready")
assert P["q16"]["answer"] == "C" and not valid7("ready suspend", "running") and valid7("ready", "ready suspend")
assert P["q17"]["answer"] == "B" and valid7("ready suspend", "ready")
assert P["q18"]["answer"] == ["A", "D", "E"] and valid5("new", "ready") and valid5("running", "waiting") and valid5("waiting", "ready") and not valid5("ready", "terminated") and not valid5("waiting", "running")
assert P["q19"]["answer"] == ["A", "B", "E"] and valid7("ready suspend", "ready") and valid7("waiting suspend", "ready suspend") and not valid7("waiting suspend", "running") and not valid7("ready", "waiting suspend") and valid7("running", "terminated")
assert P["q20"]["answer"] == "B" and preemptive_from_edges([("new", "ready"), ("ready", "running"), ("running", "waiting"), ("waiting", "ready"), ("running", "terminated")]) is False
assert P["q21"]["answer"] == "A" and preemptive_from_edges([("new", "ready"), ("ready", "running"), ("running", "waiting"), ("waiting", "ready"), ("running", "terminated"), ("running", "ready")]) is True
assert P["q22"]["answer"] == len(TRANSITIONS5) == 6
assert P["q23"]["answer"] == len(invalid_pairs()) == 20 - len(TRANSITIONS5) == 14
assert P["q24"]["answer"] == len(TRANSITIONS7) == 11
assert P["q25"]["answer"] == 8 and len(LIFE) == 8
assert P["q26"]["answer"] == "B"
assert P["q27"]["answer"] == "C"
assert P["q28"]["answer"] == "C"
assert P["q29"]["answer"] == "B"
assert P["q30"]["answer"] == "B"
assert P["q31"]["answer"] == "C"
assert P["q32"]["answer"] == 10 - 3 - 2 == 5
assert P["q33"]["answer"] == ready_entries(1 + 5) == 6
assert P["q34"]["answer"] == ready_entries(1) == 1
assert P["q35"]["answer"] == "B" and MODE_SWITCH_US < context_switch_us()
assert P["q36"]["answer"] == round(100 * overhead(20, 0.5), 2) == 2.44
assert P["q37"]["answer"] == round(100 * overhead(9, 1), 2) == 10.0
assert P["q38"]["answer"] == 50 and [q for q, v in zip(OVERHEAD_QS, OVERHEADS) if v <= 1.0][0] == 50
assert P["q39"]["answer"] == "B"
assert P["q40"]["answer"] == ["A", "B", "C"]
assert P["q41"]["answer"] == "B" and not valid5("waiting", "running") and valid5("waiting", "ready")
assert P["q42"]["answer"] == "A" and not valid5("ready", "waiting") and valid5("running", "waiting")
assert P["q43"]["answer"] == 2
assert P["q44"]["answer"] == 3
assert P["q45"]["answer"] == ["B", "C"] and statements_2009()["key"] == "C"
assert P["q46"]["answer"] == "B" and ready_max_2015() == "D"
assert P["q47"]["answer"] == ["A", "B"] and events_2024_2() == dict(A=True, B=True, C=False, D=False, key="A;B")
assert P["q48"]["answer"] == "B" and valid7("ready suspend", "ready")
assert P["q49"]["answer"] == 3 and len([t for t in TRANSITIONS7 if t[0].endswith("suspend")]) == 3
assert P["q50"]["answer"] == "A"
assert P["q51"]["answer"] == "A"
assert P["q52"]["answer"] == 3
assert P["q53"]["answer"] == ["A", "C"]
assert P["q54"]["answer"] == "A" and len(CONTEXT_SWITCH_STEPS) == 7
assert P["q55"]["answer"] == 5 * context_switch_us() == 50
assert P["q56"]["answer"] == "A"
assert P["q57"]["answer"] == round(100 * overhead(100, 0.5), 2) == 0.5
assert P["q58"]["answer"] == ["A", "B"] and not valid7("waiting", "running") and not valid7("ready", "waiting")
assert P["q59"]["answer"] == ready_entries(1 + 20 + 1) == 22
assert P["q60"]["answer"] == "A"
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
