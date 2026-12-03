"""OS Chapter 1, Lesson 3 (the process): every number in the lesson, its practice
questions and its PYQ keys, re-derived with oslib_c1_03; the two POSIX demo
programs are compiled with gcc and their output asserted; the lesson's scenes
must be current (_viz_ch1_l03.py)."""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c1_03 import (  # noqa: E402
    CONTENT, segments, address_space, PCB_GROUPS, fork_loop, fork_values,
    bursts, SAVED_ON_SWITCH, NOT_SAVED_ON_SWITCH, TEXT_BASE, STACK_TOP_32, align_up,
)
from oslib_c1_01 import simulate  # noqa: E402
import _viz_ch1_l03 as viz  # noqa: E402

LESSON = CONTENT / "01-processes" / "03-the-process.md"
LESSON_TEXT = LESSON.read_text()

# ── The 32-bit sample image used in the lesson and scene os-the-process-image ──
SIZES = {"text": 0x2000, "data": 0x1000, "bss": 0x800, "heap": 0x3000, "stack": 0x1000}
L = segments(SIZES)
assert L["text_start"] == 0x00400000 and L["text_end"] == 0x00402000
assert L["data_start"] == 0x00402000 and L["data_end"] == 0x00403000
assert L["bss_start"] == 0x00403000 and L["bss_end"] == 0x00403800
assert L["heap_start"] == 0x00404000 and L["heap_end"] == 0x00407000
assert L["sp"] == 0x7FFFF000 and L["stack_top"] == STACK_TOP_32
assert L["free_gap"] == 0x7FFFF000 - 0x00407000 == 0x7FBF8000
assert L["used"] == 0x7800 == 30720
assert align_up(0x00403800, 4096) == 0x00404000
# growth numbers used in the scene
assert L["heap_end"] + 0x800 == 0x00407800 and L["sp"] - 0x400 == 0x7FFFEC00

# ── The toy 16-bit layout of the worked example / scene os-the-process-layout-calc ──
TOY_SIZES = {"text": 0x200, "data": 0x100, "bss": 0x80, "heap": 0x300, "stack": 0x100}
T = segments(TOY_SIZES, text_base=0x0400, stack_top=0x10000, page=0x10)
assert T["text_start"] == 0x0400 and T["text_end"] == 0x0600
assert T["data_start"] == 0x0600 and T["data_end"] == 0x0700
assert T["bss_start"] == 0x0700 and T["bss_end"] == 0x0780
assert T["heap_start"] == 0x0780 and T["heap_end"] == 0x0A80 == 2688
assert T["sp"] == 0xFF00 == 65280 and T["free_gap"] == 0xF480 == 62592
assert T["used"] == 0x780 == 1920 and address_space(16) == 65536 == 0x10000

# ── Address-space sizes ──
assert address_space(16) == 65536 and address_space(32) == 4 * 2**30 == 4294967296
assert address_space(64) == 18446744073709551616

# ── PCB contents ──
fields = [f for _g, f, _v in PCB_GROUPS]
assert len(fields) == 12 and "process id (PID)" in fields and "program counter" in fields and "page-table base" in fields
assert "TLB" not in " ".join(fields) and any("TLB" in x for x in NOT_SAVED_ON_SWITCH)

# ── fork ──
assert fork_loop(3) == {"children": 7, "total": 8}
assert fork_loop(4) == {"children": 15, "total": 16}
fv = fork_values(0)
assert fv["parent_a"] == -5 and fv["child_a"] == 5 and fv["parent_a"] + 10 == fv["child_a"]
assert fv["same_virtual_address"] is True

# ── CPU-bound vs I/O-bound (lesson example and scene os-the-process-cpu-io) ──
BA = bursts([("cpu", 30), ("io", 10), ("cpu", 30)])
BB = bursts([("cpu", 5), ("io", 50), ("cpu", 5)])
assert BA["total_cpu"] == 60 and BA["total_io"] == 10 and BA["lifetime"] == 70
assert abs(BA["cpu_utilisation"] - 60 / 70) < 1e-12 and round(100 * BA["cpu_utilisation"], 1) == 85.7
assert BB["total_cpu"] == 10 and BB["total_io"] == 50 and BB["lifetime"] == 60
assert abs(BB["cpu_utilisation"] - 1 / 6) < 1e-12 and round(100 * BB["cpu_utilisation"], 1) == 16.7
assert bursts([("cpu", 60), ("io", 40)])["cpu_utilisation"] == 0.6
JOBS = [("A", [("cpu", 30), ("io", 10), ("cpu", 30)]), ("B", [("cpu", 5), ("io", 50), ("cpu", 5)])]
SEG, MAKESPAN, BUSY, IDLE = simulate(JOBS)
assert SEG == [(0, 30, "A"), (30, 35, "B"), (35, 40, "idle"), (40, 70, "A"), (70, 85, "idle"), (85, 90, "B")]
assert MAKESPAN == 90 and BUSY == 70 and IDLE == 20 and round(100 * BUSY / MAKESPAN, 1) == 77.8
assert viz.SEG == SEG and viz.MAKESPAN == 90  # the scene shows the same timeline

# ── Worked examples in the lesson ──
# ex: stack pointer after pushing a 0x40-byte frame onto the sample image
assert L["sp"] - 0x40 == 0x7FFFEFC0
# ex: heap end after malloc of 0x800 more bytes
assert L["heap_end"] + 0x800 == 0x00407800
# ex: a 24-bit address space
assert address_space(24) == 16 * 2**20 == 16777216
# ex-multiprog: U = 1 - p^n with p = 0.9
assert round(100 * (1 - 0.9), 1) == 10.0 and round(100 * (1 - 0.9**2), 1) == 19.0
assert round(100 * (1 - 0.9**5), 1) == 41.0
# ex-seg-fixed: heap 12 KB + 100 KB = 112 KB; text/data/bss fixed
assert 12 + 100 == 112

# ── PYQ keys, re-derived ──
Q = {q["id"]: q for q in json.loads((pathlib.Path(__file__).resolve().parents[4] / "src" / "gate" / "questions.json").read_text())["questions"]}
# cse-1999-a-37: a context switch saves registers/PC in the PCB (A), switches address
# translation tables (B), invalidates the TLB (D); it never swaps the whole memory
# image to disk (C) — swapping is a separate operation. Key: C.
assert SAVED_ON_SWITCH[:2] == ["program counter", "CPU registers"]
assert Q["cse-1999-a-37"]["answer"] == ["C"]
# cse-2000-a-1-20: PC and general registers must be saved (they are the execution
# state, stored in the PCB); the TLB is a cache and can simply be flushed. Key: B.
assert "TLB entries" in NOT_SAVED_ON_SWITCH[0]
assert Q["cse-2000-a-1-20"]["answer"] == "B"
# cse-2005-cs-72: child a+5, parent a-5 -> u+10 = x; fork copies the address space so
# the virtual address of a is identical -> v = y. Key: C. Verified by gcc below.
assert fv["parent_a"] + 10 == fv["child_a"] and fv["same_virtual_address"]
assert Q["cse-2005-cs-72"]["answer"] == "C"

# every :::pyq in the lesson names blocks that exist
block_ids = set(re.findall(r"\{#([\w-]+)[^}]*\}", LESSON_TEXT))
for m in re.finditer(r':::pyq\{id="([^"]+)" tests="([^"]+)"', LESSON_TEXT):
    for b in m.group(2).split(","):
        assert b.strip() in block_ids, f"{m.group(1)}: block #{b} not in lesson"

# ── Practice answers ──
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "01-processes" / "practice.json").read_text()) if q["id"].startswith("nx-os-01-03-")}
assert len(P) >= 12, f"only {len(P)} practice questions"
assert P["q01"]["answer"] == "A"
assert P["q02"]["answer"] == ["A", "B"]
assert P["q03"]["answer"] == "C"
assert P["q04"]["answer"] == 4 and address_space(32) / 2**30 == 4
assert P["q05"]["answer"] == 2688 and T["heap_end"] == 2688
assert P["q06"]["answer"] == 65280 and T["sp"] == 65280
assert P["q07"]["answer"] == "B"
assert P["q08"]["answer"] == 15 and fork_loop(4)["children"] == 15
assert P["q09"]["answer"] == "A"
assert P["q10"]["answer"] == 60 and bursts([("cpu", 60), ("io", 40)])["cpu_utilisation"] == 0.6
assert P["q11"]["answer"] == ["C", "D"]
assert P["q12"]["answer"] == "B"
assert P["q13"]["answer"] == 62592 and T["free_gap"] == 62592
assert P["q14"]["answer"] == "D"
for q in P.values():
    for blk in q["blocks"]:
        assert blk in block_ids, f"{q['id']}: block #{blk} not in lesson"

# ── The two POSIX demo programs: compile and run with gcc ────────────────────
c_blocks = re.findall(r"```c\n(.*?)```", LESSON_TEXT, re.S)
out_blocks = re.findall(r"```text\n(.*?)```", LESSON_TEXT, re.S)
assert len(c_blocks) == 2 and len(out_blocks) == 2, (len(c_blocks), len(out_blocks))
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        # 1. exit/wait (first c block in the lesson): child exits 42, parent reaps it
        src, exe = pathlib.Path(d, "exitwait.c"), pathlib.Path(d, "exitwait")
        src.write_text(c_blocks[0])
        subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src)], check=True)
        out = subprocess.run([str(exe)], check=True, capture_output=True, text=True).stdout
        assert out == out_blocks[0] == "child: exiting with status 42\nparent: child exited with status 42\n", out
        # 2. fork values (second c block): child a=5, parent a=-5, SAME virtual address
        src2, exe2 = pathlib.Path(d, "forkvals.c"), pathlib.Path(d, "forkvals")
        src2.write_text(c_blocks[1])
        subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe2), str(src2)], check=True)
        out2 = subprocess.run([str(exe2)], check=True, capture_output=True, text=True).stdout
        pairs = re.findall(r"(child|parent) +a=(-?\d+) addr=(0x[0-9a-f]+)", out2)
        lines = {role: val for role, val, _a in pairs}
        assert lines == {"child": "5", "parent": "-5"}, out2
        addrs = re.findall(r"addr=(0x[0-9a-f]+)", out2)
        assert len(addrs) == 2 and addrs[0] == addrs[1], out2  # same virtual address
else:
    print("ch1_l03_the-process: gcc not found, POSIX demos not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())

print("ch1_l03_the-process: ok")
