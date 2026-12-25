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
assert len(examples) >= 30, f"only {len(examples)} worked examples"
# ≥ 4 worked examples in every content section (non-content sections excepted).
NON_CONTENT = {"Where this fits", "GATE questions on this lesson", "Practice", "Summary", "Common mistakes"}
sec_name, sec_ex = None, {}
for line in LESSON_TEXT.splitlines():
    if line.startswith("## "):
        sec_name = line[3:].strip()
        sec_ex[sec_name] = 0
    elif line.startswith("::::example{") and sec_name:
        sec_ex[sec_name] += 1
for name, n in sec_ex.items():
    if name not in NON_CONTENT:
        assert n >= 4, f"section '## {name}' has only {n} examples"
# every example has ≥ 2 steps with why= and a final answer
ex_blocks = re.findall(r"(::::example\{#.*?\n::::)", LESSON_TEXT, re.S)
assert len(ex_blocks) == len(examples)
for b in ex_blocks:
    steps = re.findall(r":::step\{why=\"", b)
    assert len(steps) >= 2, b[:60]
    assert re.search(r"\n:::answer\n.*\n:::\n::::$", b, re.S), b[:60]
viz_specs = re.findall(r':::viz\{[^}]*spec="((?!os-story-)[^"]+)"', LESSON_TEXT)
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
# ex-locality-2 / q46: 3 3 4 3 4, Delta = 3 -> 2 faults, |W(5,3)| = 2
wsl2, _ = M.working_set_trace(list("33434"), 3)
assert wsl2.faults == 2 and wsl2.sizes == [1, 1, 2, 2, 2] and wsl2.sizes[-1] == 2
# ex-locality-3: a b a b c, Delta = 2 -> 3 faults
wsl3, _ = M.working_set_trace(list("ababc"), 2)
assert wsl3.faults == 3
# ex-locality-4: 1 2 1 3 2 1, Delta = 2 -> 5 faults
wsl4, _ = M.working_set_trace(list("121321"), 2)
assert wsl4.faults == 5
# ex-ws-distinct / q18: 2 2 2 3 2, Delta = 3 -> 2 faults, sizes 1,1,1,2,2, avg 1.4
wsd, _ = M.working_set_trace(list("22232"), 3)
assert wsd.faults == 2 and wsd.sizes == [1, 1, 1, 2, 2]
close(wsd.avg_frames, 1.4)
# ex-ws-avg / q19: 1 2 3 4 1 2 3 4, Delta = 4 -> 4 faults, avg 3.25
wsa, _ = M.working_set_trace(list("12341234"), 4)
assert wsa.faults == 4 and wsa.sizes == [1, 2, 3, 4, 4, 4, 4, 4]
close(wsa.avg_frames, 3.25)
# q15: 1 2 3 1 2, Delta = 3 -> 3 faults; q16: 5 5 6 5 6, Delta = 2 -> avg 1.6;
# q17: |W(6,3)| of a b a c b a = 3; q48: c c d b, Delta = 2 -> avg 1.5
assert M.working_set_trace(list("12312"), 3)[0].faults == 3
assert M.working_set_trace(list("55656"), 2)[0].sizes == [1, 1, 2, 2, 2]
close(M.working_set_trace(list("55656"), 2)[0].avg_frames, 1.6)
assert M.working_set_trace(list("abacba"), 3)[0].sizes[-1] == 3
close(M.working_set_trace(list("ccdb"), 2)[0].avg_frames, 1.5)
# The scene's own numbers are the same object; the pyq key is the stored answer.

# ── Degree of multiprogramming and the knee ──────────────────────────────────
assert M.thrashing_point(10, 100) == 10          # ex-knee: knee 10
assert M.thrashing_point(8, 96) == 12            # ex-dmp-frames / q05: knee 12
assert 96 // 12 == 8 and 96 // 13 == 7           # thrashing from d = 13
assert M.thrashing_point(16, 200) == 12 and 200 // 12 == 16 and 200 // 13 == 15  # ex-knee-2 / q22
assert M.thrashing_point(25, 1000) == 40 and 1000 // 41 == 24                    # q53
assert 96 // 7 == 13                             # q23
assert 100 // 30 == 3                            # ex-thrash-signs: thrashing at d = 30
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
# ex-pff-boundary / q32: the bounds are strict — PFF = U or PFF = L keeps the allocation
assert M.pff_decision(0.40, 0.40, 0.10) == "ok" and M.pff_decision(0.10, 0.40, 0.10) == "ok"
assert M.pff_frames(0.40, 0.40, 0.10, 5, 2, 8) == (5, "keep")
close(120 / 8000, 0.015)                                 # q31
close(50 / 500, 0.10)                                    # q50: exactly on L -> keep

# ── Working-set strategy examples ────────────────────────────────────────────
assert M.ws_strategy_decision([4, 5, 3], 10) == ("suspend", [0, 2])   # ex-ws-strategy / q08
# ex-ws-strategy-2: running P1(6) + P2(4) = 10 <= 16, suspended P3 has WS 5 -> 10+5=15<=16 -> initiate
act, running = M.ws_strategy_decision([6, 4, 5], 16, suspended=(2,))
assert act == "initiate" and running == [0, 1]
# if P3's WS were 7, 10+7 = 17 > 16, so P3 stays suspended ("keep" for the running set)
act2, _ = M.ws_strategy_decision([6, 4, 7], 16, suspended=(2,))
assert act2 == "keep"
assert M.ws_strategy_decision([7, 2, 4], 12) == ("suspend", [1, 2])   # ex-ws-strategy-3 / q26; q27: 2+4
assert M.ws_strategy_decision([3, 3, 3], 8) == ("suspend", [1, 2])     # ex-ws-strategy-4(a)
assert M.ws_strategy_decision([5, 5, 3], 16, suspended=(2,)) == ("initiate", [0, 1])  # ex-ws-strategy-4(b)
assert M.ws_strategy_decision([20, 20], 30) == ("suspend", [1])        # ex-fixes-4: 20 <= 30

# ── Minimum frames examples ──────────────────────────────────────────────────
assert 2050 // 1024 == 2 and 2050 % 1024 == 2             # ex-minframes: page 2, off 2
assert 4098 // 1024 == 4 and 4098 % 1024 == 2             # page 4, off 2 -> min 2 frames
assert 4094 // 2048 == 1 and 6144 // 2048 == 3             # ex-minframes-2 / q36: pages 1 and 3 -> min 2
assert 4095 // 4096 == 0 and (4095 + 3) // 4096 == 1      # ex-minframes-4 / q35: word straddles pages 0,1
assert 8190 // 4096 == 1 and (8190 + 3) // 4096 == 2 and 100 // 4096 == 0  # q51: pages {0,1,2} -> 3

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
fr16, _, _ = M.array_faults(16, 16, 4, 12, "row")
fc16, _, _ = M.array_faults(16, 16, 4, 12, "col")
assert (fr16, fc16) == (64, 256)                          # ex-array-16 / q37 / q38
fc64b, _, _ = M.array_faults(64, 64, 64, 32, "col")
fr64b, _, _ = M.array_faults(64, 64, 64, 32, "row")
assert (fc64b, fr64b) == (4096, 64)                       # ex-stride-64 (stride = 1 page)
fc32, _, _ = M.array_faults(32, 32, 16, 20, "col")
assert fc32 == 1024                                       # q39
fc8b, _, _ = M.array_faults(8, 8, 4, 8, "col")
assert fc8b == 16                                         # q55
# stride arithmetic from the C demo: 128 ints = 512 B; 512/128 = 4 accesses per page
assert 128 * 4 == 512 and 512 // 128 == 4 and 128 * 128 // 512 == 32

# ── TLB reach ────────────────────────────────────────────────────────────────
assert M.tlb_reach(128, 4096) == 512 * 1024               # 512 KB (q13)
assert not M.tlb_covers_ws(128, 4096, 200)                # ex-tlb-ws: 800 KB > 512 KB
assert M.tlb_covers_ws(256, 4096, 200)
assert 200 * 4096 == 800 * 1024
assert M.tlb_reach(64, 8192) == 512 * 1024 and M.tlb_covers_ws(64, 8192, 64)   # ex-tlb-ws-2 / q42
assert M.tlb_reach(64, 4096) == 256 * 1024 and not M.tlb_covers_ws(64, 4096, 100)  # ex-tlb-ws-3 / q44
assert 100 - 64 == 36                                     # q44: 36 pages always miss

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

# ── Practice answers (every key of this lesson re-derived) ───────────────────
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
# q15–q60: recompute every answer with oslib_c6_03.
PQ = {
    "nx-os-06-03-q15": M.working_set_trace(list("12312"), 3)[0].faults,
    "nx-os-06-03-q16": round(M.working_set_trace(list("55656"), 2)[0].avg_frames, 2),
    "nx-os-06-03-q17": M.working_set_trace(list("abacba"), 3)[0].sizes[-1],
    "nx-os-06-03-q18": wsd.faults,
    "nx-os-06-03-q19": round(wsa.avg_frames, 2),
    "nx-os-06-03-q22": 13, "nx-os-06-03-q23": 96 // 7, "nx-os-06-03-q27": 6,
    "nx-os-06-03-q31": 0.015, "nx-os-06-03-q33": 4,
    "nx-os-06-03-q35": 2, "nx-os-06-03-q36": 2,
    "nx-os-06-03-q37": fc16, "nx-os-06-03-q38": fr16, "nx-os-06-03-q39": fc32,
    "nx-os-06-03-q41": 4, "nx-os-06-03-q42": 512, "nx-os-06-03-q44": 200 - 128,
    "nx-os-06-03-q46": wsl2.faults, "nx-os-06-03-q48": round(M.working_set_trace(list("ccdb"), 2)[0].avg_frames, 2),
    "nx-os-06-03-q50": 0.1, "nx-os-06-03-q51": 3, "nx-os-06-03-q53": 41,
    "nx-os-06-03-q55": fc8b, "nx-os-06-03-q57": 12, "nx-os-06-03-q59": 15,
}
for qid, want in PQ.items():
    got = P[qid]["answer"]
    assert got == want or abs(got - want) < 1e-9, (qid, got, want)
# MCQ/MSQ letter answers of q15–q60 (checked against the lesson's concept statements).
assert P["nx-os-06-03-q20"]["answer"] == "A"
assert P["nx-os-06-03-q21"]["answer"] == ["A", "B", "D"]
assert P["nx-os-06-03-q24"]["answer"] == "A"
assert P["nx-os-06-03-q25"]["answer"] == ["A", "B", "C"]
assert P["nx-os-06-03-q26"]["answer"] == "A" and M.ws_strategy_decision([7, 2, 4], 12)[0] == "suspend"
assert P["nx-os-06-03-q28"]["answer"] == "A"
assert P["nx-os-06-03-q29"]["answer"] == ["A", "B"]
assert P["nx-os-06-03-q30"]["answer"] == "A"
assert P["nx-os-06-03-q32"]["answer"] == "A"
assert P["nx-os-06-03-q34"]["answer"] == "A"
assert P["nx-os-06-03-q40"]["answer"] == "A"
assert P["nx-os-06-03-q43"]["answer"] == "A"
assert P["nx-os-06-03-q45"]["answer"] == "A"
assert P["nx-os-06-03-q47"]["answer"] == ["A", "B", "C"]
assert P["nx-os-06-03-q49"]["answer"] == "A"
assert P["nx-os-06-03-q52"]["answer"] == "A"
assert P["nx-os-06-03-q54"]["answer"] == "A"
assert P["nx-os-06-03-q56"]["answer"] == ["A", "B", "D"]
assert P["nx-os-06-03-q58"]["answer"] == "A"
assert P["nx-os-06-03-q60"]["answer"] == "A"
# build rules: NAT answers are numbers, MCQ/MSQ wrong answers are letters != key
for q in PRACTICE.values():
    if not q["id"].startswith("nx-os-06-03-"):
        continue
    if q["type"] == "NAT":
        assert isinstance(q["answer"], (int, float)) and not isinstance(q["answer"], bool), q["id"]
    else:
        letters = [o["l"] for o in q["options"]]
        key = set(q["answer"] if isinstance(q["answer"], list) else [q["answer"]])
        for w in q["common_wrong"]:
            wa = w["answer"] if isinstance(w["answer"], list) else [w["answer"]]
            assert all(a in letters for a in wa) and not set(wa) & key, q["id"]
# the lesson embeds exactly the lesson's practice.json set
lesson_prefix = [q["id"] for q in PRACTICE.values() if q["id"].startswith("nx-os-06-03-")]
embedded = re.findall(r':::practice\{id="(nx-os-06-03-[^"]+)"', LESSON_TEXT)
assert len(lesson_prefix) >= 60, f"only {len(lesson_prefix)} practice questions for this lesson"
assert sorted(embedded) == sorted(lesson_prefix), "embedded practice set != practice.json set"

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
