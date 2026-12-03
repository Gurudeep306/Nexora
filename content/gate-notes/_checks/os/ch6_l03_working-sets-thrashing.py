"""OS Chapter 6, Lesson 3 (working sets and thrashing): every number in the
lesson, its practice answers and its PYQ keys, re-derived with oslib_c6_03;
the array-stride C demo is compiled with gcc and its output asserted; and the
lesson's scenes must be current (_viz_ch6_l03.py).

    python3 content/gate-notes/_checks/os/ch6_l03_working-sets-thrashing.py
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c6_03 as M  # noqa: E402
import _viz_ch6_l03 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = ROOT / "content/gate-notes/os/06-virtual-memory/03-working-sets-thrashing.md"
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/06-virtual-memory/practice.json").read_text())}
LESSON_TEXT = LESSON.read_text()


def close(a, b, tol=1e-6):
    assert abs(a - b) <= tol, f"{a} != {b}"
    return True


# ── Lesson structure ─────────────────────────────────────────────────────────
words = len(re.sub(r"[-`>*#|:$\\{}\[\]()\"']", " ", LESSON_TEXT).split())
assert words >= 6000, f"lesson body too short: {words} words"
examples = re.findall(r"::::example\{#", LESSON_TEXT)
assert len(examples) >= 15, f"only {len(examples)} worked examples"
viz_specs = re.findall(r':::viz\{[^}]*spec="([^"]+)"', LESSON_TEXT)
assert len(set(viz_specs)) >= 12, f"only {len(set(viz_specs))} distinct scenes"
assert all(s.startswith("os-working-sets-thrashing-") and len(s) <= 40 for s in viz_specs)
pyq_ids = re.findall(r':::pyq\{id="([^"]+)"', LESSON_TEXT)
assert pyq_ids == ["cse-1992-b-12-b", "cse-1997-a-20", "cse-1997-a-24",
                   "it-2006-cs-12", "cse-2023-cs-47"], pyq_ids

# ── Working-set model: lesson examples and the PYQ ───────────────────────────
# ex-ws-small: 1 2 3 1, Delta = 3 -> 3 faults, sizes 1,2,3,3, average 2.25.
ws, _ = M.working_set_trace(["1", "2", "3", "1"], 3)
assert ws.faults == 3 and ws.hits == 1 and ws.sizes == [1, 2, 3, 3]
close(ws.avg_frames, 2.25)
# ex-ws-window-shrink: 5 5 5 5 6, Delta = 2 -> 2 faults, sizes 1,1,1,1,2, avg 1.2.
ws2, _ = M.working_set_trace(["5", "5", "5", "5", "6"], 2)
assert ws2.faults == 2 and ws2.sizes == [1, 1, 1, 1, 2]
close(ws2.avg_frames, 1.2)
# GATE 1992 (cse-1992-b-12-b): refs c c d b c e c e a d, Delta = 4,
# initial WS {a, d, e} (a@0, d@-1, e@-2) -> 5 faults, average 3.2 frames.
ws3, _ = M.working_set_trace(list("ccdbcecead"), 4,
                             initial=[(-2, "e"), (-1, "d"), (0, "a")])
assert ws3.faults == 5 and ws3.hits == 5
close(ws3.avg_frames, 3.2)
assert sum(ws3.sizes) == 32 and len(ws3.sizes) == 10
# The scene's own numbers are the same object; the pyq key is the stored answer.

# ── Degree of multiprogramming and the knee ──────────────────────────────────
assert M.thrashing_point(10, 100) == 10          # ex-knee: knee 10
assert M.thrashing_point(8, 96) == 12            # ex-dmp-frames / q05: knee 12
assert 96 // 12 == 8 and 96 // 13 == 7           # thrashing from d = 13
curve = M.thrashing_curve(10, 100, 20, io_share=0.5, fault_factor=1000)
assert len(curve) == 20
assert curve[0] == (1, 0.5) and curve[1] == (2, 1.0) and curve[9] == (10, 1.0)
assert curve[10][1] < 0.06 and all(u < 0.11 for _, u in curve[10:])  # collapsed tail
assert max(u for _, u in curve) == 1.0

# ── Cause scene: 8 pages in 3 frames, FIFO, refs 0..7,0..3 -> 12 faults ──────
frames = []
nf = 0
for r in list(range(8)) + list(range(4)):
    if r not in frames:
        nf += 1
        if len(frames) >= 3:
            frames.pop(0)
        frames.append(r)
assert nf == 12

# ── PFF examples ─────────────────────────────────────────────────────────────
assert M.pff_decision(0.55, 0.40, 0.10) == "too-high"     # ex-pff-1 / q06
assert M.pff_decision(0.05, 0.40, 0.10) == "too-low"      # ex-pff-2
assert M.pff_decision(0.20, 0.40, 0.10) == "ok"
assert M.pff_frames(0.55, 0.40, 0.10, 5, 2, 8) == (6, "needs more frames")
assert M.pff_frames(0.05, 0.40, 0.10, 5, 2, 8) == (4, "can give one back")
assert M.pff_frames(0.20, 0.40, 0.10, 5, 2, 8) == (5, "keep")
close(300 / 10000, 0.03)                                 # ex-pff-measure / q07

# ── Working-set strategy examples ────────────────────────────────────────────
assert M.ws_strategy_decision([4, 5, 3], 10) == ("suspend", [0, 2])   # ex-ws-strategy / q08
# ex-ws-strategy-2: running P1(6) + P2(4) = 10 <= 16, suspended P3 has WS 5 -> 10+5=15<=16 -> initiate
act, running = M.ws_strategy_decision([6, 4, 5], 16, suspended=(2,))
assert act == "initiate" and running == [0, 1]
# if P3's WS were 7, 10+7 = 17 > 16, so P3 stays suspended ("keep" for the running set)
act2, _ = M.ws_strategy_decision([6, 4, 7], 16, suspended=(2,))
assert act2 == "keep"

# ── Minimum frames example ───────────────────────────────────────────────────
assert 2050 // 1024 == 2 and 2050 % 1024 == 2             # ex-minframes: page 2, off 2
assert 4098 // 1024 == 4 and 4098 % 1024 == 2             # page 4, off 2 -> min 2 frames

# ── Array traversal: mini example, GATE 2023, practice q10/q11/q14 ───────────
fr8, hr8, dr8 = M.array_faults(8, 8, 8, 6, "row")
fc8, hc8, dc8 = M.array_faults(8, 8, 8, 6, "col")
assert (fr8, fc8, dc8) == (8, 64, 8)                      # ex-array-mini, q10, q11
f23c, _, d23 = M.array_faults(128, 128, 512, 30, "col")
f23r, _, _ = M.array_faults(128, 128, 512, 30, "row")
assert (f23c, f23r, d23) == (4096, 32, 32)                # GATE 2023 (cse-2023-cs-47)
assert f23c == 128 * 32                                   # 32 faults per column x 128 columns
fc64, _, dc64 = M.array_faults(64, 64, 256, 14, "col")
fr64, _, _ = M.array_faults(64, 64, 256, 14, "row")
assert (fc64, fr64, dc64) == (1024, 16, 16)               # q14
# stride arithmetic from the C demo: 128 ints = 512 B; 512/128 = 4 accesses per page
assert 128 * 4 == 512 and 512 // 128 == 4 and 128 * 128 // 512 == 32

# ── TLB reach ────────────────────────────────────────────────────────────────
assert M.tlb_reach(128, 4096) == 512 * 1024               # 512 KB (q13)
assert not M.tlb_covers_ws(128, 4096, 200)                # ex-tlb-ws: 800 KB > 512 KB
assert M.tlb_covers_ws(256, 4096, 200)
assert 200 * 4096 == 800 * 1024

# ── PYQ keys ─────────────────────────────────────────────────────────────────
def key(qid):
    return str(BANK[qid]["answer"]).strip()

def opt(qid, letter):
    return next(o["t"] for o in BANK[qid]["options"] if o["l"] == letter)

# cse-1992-b-12-b: re-derived 5 faults, average 3.2 frames (stored descriptive answer).
assert ws3.faults == 5 and abs(ws3.avg_frames - 3.2) < 1e-12
assert "5 page faults" in key("cse-1992-b-12-b") and "3.2" in key("cse-1992-b-12-b")
# cse-1997-a-20: locality -> "likely one of the last few pages" (B).
assert key("cse-1997-a-20") == "B" and "likely" in opt("cse-1997-a-20", "B")
# cse-1997-a-24: thrashing -> excessive page I/O (C).
assert key("cse-1997-a-24") == "C" and "excessive page I/O" in opt("cse-1997-a-24", "C")
# it-2006-cs-12: both 1 and 2 (D).
assert key("it-2006-cs-12") == "D" and "Both" in opt("it-2006-cs-12", "D")
# cse-2023-cs-47: NAT 4096; re-derived 4096 column faults.
assert f23c == 4096 and "4096" in key("cse-2023-cs-47")

# Every embedded PYQ is an os/virtual-memory question about this lesson's topic.
for qid in pyq_ids:
    q = BANK[qid]
    assert q["subject"] == "os" and q["topic"] == "virtual-memory", qid

# ── Practice answers ─────────────────────────────────────────────────────────
P = PRACTICE
assert P["nx-os-06-03-q01"]["answer"] == "B"
assert P["nx-os-06-03-q02"]["answer"] == 3 and ws.faults == 3
assert P["nx-os-06-03-q03"]["answer"] == 5
wsq3, _ = M.working_set_trace(list("abcab"), 2)
assert wsq3.faults == 5 and P["nx-os-06-03-q03"]["answer"] == wsq3.faults
assert P["nx-os-06-03-q04"]["answer"] == "C"
assert P["nx-os-06-03-q05"]["answer"] == 13 and M.thrashing_point(8, 96) == 12 and 96 // 13 == 7
assert P["nx-os-06-03-q06"]["answer"] == "B"
assert P["nx-os-06-03-q07"]["answer"] == 0.03
assert P["nx-os-06-03-q08"]["answer"] == "B"
assert P["nx-os-06-03-q09"]["answer"] == ["A", "B"]
assert P["nx-os-06-03-q10"]["answer"] == 64 and fc8 == 64
assert P["nx-os-06-03-q11"]["answer"] == 8 and fr8 == 8
assert P["nx-os-06-03-q12"]["answer"] == "A"
assert P["nx-os-06-03-q13"]["answer"] == 512 and M.tlb_reach(128, 4096) == 512 * 1024
assert P["nx-os-06-03-q14"]["answer"] == 1024 and fc64 == 1024

# Every practice question names blocks that exist in the lesson.
block_ids = set(re.findall(r"\{#([a-z0-9-]+)", LESSON_TEXT))
for q in P.values():
    if not q["id"].startswith("nx-os-06-03-"):
        continue
    assert q["blocks"], q["id"]
    for b in q["blocks"]:
        assert b in block_ids, f"{q['id']}: block #{b} not in lesson"

# Every :::pyq tests= names blocks that exist in the lesson.
for m in re.finditer(r':::pyq\{id="([^"]+)" tests="([^"]+)"', LESSON_TEXT):
    for b in m.group(2).split(","):
        assert b.strip() in block_ids, f"{m.group(1)}: block #{b} not in lesson"

# ── The array-stride C demo: compile and run ─────────────────────────────────
c_blocks = re.findall(r"```c\n(.*?)```", LESSON_TEXT, re.S)
out_blocks = re.findall(r"```text\n(.*?)```", LESSON_TEXT, re.S)
assert len(c_blocks) == 1 and len(out_blocks) == 1
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        src, exe = pathlib.Path(d, "stride.c"), pathlib.Path(d, "stride")
        src.write_text(c_blocks[0])
        subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src)], check=True)
        out = subprocess.run([str(exe)], check=True, capture_output=True, text=True).stdout
        assert out == out_blocks[0], (out, out_blocks[0])
        assert "row stride = 512 bytes = 128 elements" in out
        assert "4 column accesses share one page" in out and "array pages = 32" in out
else:
    print("ch6_l03_working-sets-thrashing: gcc not found, C demo not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())

print("ch6_l03_working-sets-thrashing: ok")
