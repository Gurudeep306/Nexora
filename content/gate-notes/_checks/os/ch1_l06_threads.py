"""OS Chapter 1, Lesson 6 (threads): every number in the lesson, its practice
answers (only nx-os-01-06-*) and its PYQ keys re-derived with oslib_c1_06, the
two POSIX programs compiled with gcc -pthread and run, and the lesson's scenes
current (_viz_ch1_l06.py).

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
from oslib_c1_06 import (  # noqa: E402
    ITEMS, SHARED, PRIVATE, is_shared,
    PROC_CREATE_US, THREAD_CREATE_US, PROC_SWITCH_US, THREAD_SWITCH_US,
    create_ratio, switch_ratio, fork_page_table_bytes, page_table_entries,
    model_map, ult_block, klt_block, counter_run, good_schedule, bad_schedule,
    THREAD_CTX_SAVE, PROCESS_CTX_SAVE, saves_on_thread_switch,
    PTHREAD_PROG_1, PTHREAD_PROG_2, PTHREAD_PROG_1_OUT, PTHREAD_PROG_2_OUT,
)
import _viz_ch1_l06 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (CONTENT / "01-processes" / "06-threads.md").read_text()

# ── Shared/private split (drives the table, the scene and PYQ keys) ─────────
assert all(is_shared(n) for n, _ in SHARED)
assert not any(is_shared(n) for n, _ in PRIVATE)
assert is_shared("code (text) segment") and is_shared("heap")
assert is_shared("data segment (global variables)") and is_shared("open files (file-descriptor table)")
assert not is_shared("stack") and not is_shared("registers") and not is_shared("program counter")

# ── Cost model and the lesson's examples ────────────────────────────────────
assert create_ratio() == 20 and switch_ratio() == 5                       # ex-server-cost, ex-benefit-economy
assert F(1000 * PROC_CREATE_US, 1000) == 1000                             # 1000 forks = 1.0 s in ms
assert F(1000 * THREAD_CREATE_US, 1000) == 50                             # 1000 threads = 0.05 s in ms
assert F(5000 * PROC_SWITCH_US, 1000) == 50 and F(5000 * THREAD_SWITCH_US, 1000) == 10  # ex-benefit-economy
assert page_table_entries() == 1024 and fork_page_table_bytes() == 8192   # ex-fork-memory
assert 1000 * fork_page_table_bytes() == 8192000                          # ≈ 8 MB for 1000 forks
assert F(40, 4) == 10                                                     # ex-scalability: 40 s / 4 CPUs

# ── Models and blocking ─────────────────────────────────────────────────────
assert model_map("many-to-one", 8) == 1                                  # ex-ult-parallel, q04
assert model_map("one-to-one", 8) == 8 and min(model_map("one-to-one", 8), 4) == 4
assert model_map("many-to-one", 5) == 1 and model_map("one-to-one", 5) == 5
assert model_map("many-to-many", 5, 2) == 2 and model_map("many-to-many", 6, 2) == 2  # ex-model-map, q09
assert ult_block(3, 1) == [0, 1, 2]                                       # ex-ult-scenario, q03
assert klt_block(3, 1) == [1]                                             # ex-klt-scenario
# many-to-many block: U1 on LWP1 blocks -> only LWP1's group waits (ex-m2m-block)
assert model_map("many-to-many", 4, 2) == 2

# ── Lost update ─────────────────────────────────────────────────────────────
assert counter_run(good_schedule(1)) == (2, 0)
assert counter_run(bad_schedule()) == (1, 1)                              # ex-lost-update, q07

# ── Context switch save sets ────────────────────────────────────────────────
assert saves_on_thread_switch("program counter")
assert saves_on_thread_switch("stack pointer")
assert saves_on_thread_switch("general-purpose registers")
assert not saves_on_thread_switch("page-table base register")
assert len(THREAD_CTX_SAVE) == 4 and len(PROCESS_CTX_SAVE) == 7           # pyq-2023 scene caption

# ── PYQ keys (re-derived; questions.json is never edited) ───────────────────
Q = {q["id"]: q for q in json.loads((ROOT / "src" / "gate" / "questions.json").read_text())["questions"]}
# cse-2004-cs-11: stmt1 (kernel switch faster) FALSE, 2/3/4 TRUE -> "2, 3 and 4 only" = A
assert not (PROC_SWITCH_US < THREAD_SWITCH_US)          # kernel switch is NOT faster
assert ult_block(3, 0) == [0, 1, 2]                     # stmt 2 true
assert model_map("one-to-one", 3) == 3                  # stmt 3 true (independent kernel threads)
assert model_map("many-to-one", 3) == 1                 # stmt 4 true (transparent to kernel)
assert Q["cse-2004-cs-11"]["answer"] == "A" and "2, 3 and 4" in Q["cse-2004-cs-11"]["options"][0]["t"]
# cse-2007-cs-17: FALSE statement is D (blocking one kernel thread does NOT block all)
assert PROC_SWITCH_US > THREAD_SWITCH_US                # A true
assert klt_block(3, 1) == [1]                           # D false
assert Q["cse-2007-cs-17"]["answer"] == "D"
# cse-2011-cs-16: per-thread OS state has no virtual-memory part -> C
assert is_shared("address space / page table")           # VM state is per-process, not per-thread
assert Q["cse-2011-cs-16"]["answer"] == "C"
# cse-2014-1-cs-20: FALSE is D (kernel threads DO share the code segment)
assert is_shared("code (text) segment")
assert Q["cse-2014-1-cs-20"]["answer"] == "D"
# cse-2017-1-cs-18: heap and globals shared -> D
assert is_shared("heap") and is_shared("data segment (global variables)")
assert Q["cse-2017-1-cs-18"]["answer"] == "D"
# cse-2017-2-cs-7: of PC/stack/address space/registers only the address space is shared -> B
shared_of = [n for n in ("program counter", "stack", "address space / page table", "registers") if is_shared(n)]
assert shared_of == ["address space / page table"] and Q["cse-2017-2-cs-7"]["answer"] == "B"
# cse-2023-cs-12: save SP, PC, GPR; not PTBR -> B, C, D
saved = [i for i in ("stack pointer", "program counter", "general-purpose registers", "page-table base register")
         if saves_on_thread_switch(i)]
assert saved == ["stack pointer", "program counter", "general-purpose registers"]
assert Q["cse-2023-cs-12"]["answer"] == "B, C, D"
# cse-2024-1-cs-14: only D true (no protection by default)
assert not is_shared("stack") and is_shared("open files (file-descriptor table)")
assert Q["cse-2024-1-cs-14"]["answer"] == "D"
# it-2004-it-14: NOT shared = stack -> A
assert Q["it-2004-it-14"]["answer"] == "A"
for pid in ("cse-2004-cs-11", "cse-2007-cs-17", "cse-2011-cs-16", "cse-2014-1-cs-20",
            "cse-2017-1-cs-18", "cse-2017-2-cs-7", "cse-2023-cs-12", "cse-2024-1-cs-14", "it-2004-it-14"):
    assert f':::pyq{{id="{pid}"' in LESSON, pid

# ── Practice answers (ONLY this lesson's ids; the file is shared) ──────────
P = {q["id"]: q for q in json.loads((CONTENT / "01-processes" / "practice.json").read_text())
     if q["id"].startswith("nx-os-01-06-")}
assert len(P) == 14, len(P)
assert P["nx-os-01-06-q01"]["answer"] == "C" and not is_shared("stack")
assert P["nx-os-01-06-q02"]["answer"] == ["A", "B", "D"]
assert P["nx-os-01-06-q03"]["answer"] == "B" and ult_block(3, 0) == [0, 1, 2]
assert P["nx-os-01-06-q04"]["answer"] == "A" and model_map("many-to-one", 8) == 1
assert P["nx-os-01-06-q05"]["answer"] == ["B", "C", "D"]
assert P["nx-os-01-06-q06"]["answer"] == 20 and create_ratio() == 20
assert P["nx-os-01-06-q07"]["answer"] == 1 and counter_run(bad_schedule()) == (1, 1)
assert P["nx-os-01-06-q08"]["answer"] == ["A", "B"] and klt_block(3, 1) == [1] and PROC_SWITCH_US > THREAD_SWITCH_US
assert P["nx-os-01-06-q09"]["answer"] == "B" and min(model_map("many-to-many", 6, 2), 4) == 2
assert P["nx-os-01-06-q10"]["answer"] == "B"
assert P["nx-os-01-06-q11"]["answer"] == "B"
assert P["nx-os-01-06-q12"]["answer"] == 10 and F(5000 * THREAD_SWITCH_US, 1000) == 10
assert P["nx-os-01-06-q13"]["answer"] == ["A", "B", "C", "D"]
assert P["nx-os-01-06-q14"]["answer"] == "B" and model_map("many-to-many", 4, 2) == 2
for q in P.values():
    assert q["type"] in ("MCQ", "MSQ", "NAT") and q["marks"] in (1, 2)
    assert q["solution"] and q["common_wrong"]
    for blk in q["blocks"]:
        assert f"#{blk} " in LESSON or f"#{blk}}}" in LESSON, (q["id"], blk)
    assert f':::practice{{id="{q["id"]}"' in LESSON, q["id"]

# ── The POSIX programs: compiled with gcc -pthread and run ─────────────────
blocks = re.findall(r"```c\n(.*?)```", LESSON, re.S)
outputs = re.findall(r"```text\n(.*?)```", LESSON, re.S)
assert len(blocks) == 2 and len(outputs) == 2
assert blocks[0] == PTHREAD_PROG_1 and blocks[1] == PTHREAD_PROG_2
assert outputs[0] == PTHREAD_PROG_1_OUT and outputs[1] == PTHREAD_PROG_2_OUT
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        for i, (src_text, want) in enumerate(zip(blocks, outputs)):
            src = pathlib.Path(d, f"thr{i}.c")
            exe = pathlib.Path(d, f"thr{i}")
            src.write_text(src_text)
            subprocess.run(["gcc", "-Wall", "-Werror", "-pthread", "-o", str(exe), str(src)], check=True)
            out = subprocess.run([str(exe)], check=True, capture_output=True, text=True, timeout=30).stdout
            assert out == want, (i, out, want)
else:
    print("ch1_l06_threads: gcc not found, POSIX programs not compiled")

# ── Scenes are current ──────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    spec = fn()
    viz.save_viz(name, spec)
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(st["caption"]) <= 400 for st in spec["steps"]), name
    assert spec.get("narrow"), name
    assert len(name) <= 40 and name.startswith("os-threads-"), name
assert len(viz.SCENES) >= 12
used = set(re.findall(r'spec="([^"]+)"', LESSON))
assert used == set(viz.SCENES), used ^ set(viz.SCENES)

# ── Lesson shape ────────────────────────────────────────────────────────────
assert len(re.findall(r"::::example\{#", LESSON)) >= 15
assert len(re.findall(r":::viz\{#", LESSON)) >= 12
assert len(re.findall(r":::trick\{#", LESSON)) >= 3
assert len(re.findall(r":::trap\{#", LESSON)) >= 3
body = re.sub(r"^---.*?^---", "", LESSON, flags=re.S | re.M)
words = len(re.findall(r"[A-Za-z0-9$\\']+|-", body))
assert words >= 5000, words
print(f"ch1_l06_threads: ok ({words} body words, {len(viz.SCENES)} scenes, 9 PYQs, {len(P)} practice)")
