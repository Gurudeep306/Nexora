"""OS Chapter 6, Lesson 1 (demand paging and page faults): every number in the
lesson, its practice answers and its PYQ keys, re-derived with oslib_c6_01; the
POSIX fork demo is compiled with gcc and its output asserted; and the lesson's
scenes must be current (_viz_ch6_l01.py).

    python3 content/gate-notes/_checks/os/ch6_l01_demand-paging.py
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c6_01 as M  # noqa: E402
import _viz_ch6_l01 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = ROOT / "content/gate-notes/os/06-virtual-memory/01-demand-paging.md"
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/06-virtual-memory/practice.json").read_text()) if q["id"].startswith("nx-os-06-01-")}  # the chapter file holds every lesson's questions
LESSON_TEXT = LESSON.read_text()


def close(a, b, tol=1e-6):
    assert abs(a - b) <= tol, f"{a} != {b}"
    return True


# ── Lesson structure ─────────────────────────────────────────────────────────
words = len(re.sub(r"[-`>*#|:$\\{}\[\]()\"']", " ", LESSON_TEXT).split())
assert words >= 6000, f"lesson body too short: {words} words"
examples = re.findall(r"::::example\{#", LESSON_TEXT)
assert len(examples) >= 15, f"only {len(examples)} worked examples"
viz_specs = re.findall(r':::viz\{[^}]*spec="((?!os-story-)[^"]+)"', LESSON_TEXT)
assert len(set(viz_specs)) >= 12, f"only {len(set(viz_specs))} distinct scenes"
assert all(s.startswith("os-demand-paging-") and len(s) <= 40 for s in viz_specs)
pyq_ids = re.findall(r':::pyq\{id="([^"]+)"', LESSON_TEXT)
assert len(pyq_ids) == 14 and len(set(pyq_ids)) == 14

# ── Lesson examples ──────────────────────────────────────────────────────────
# Address splitting and the valid bit.
assert M.page_of(5000, 1024) == 4 and 5000 % 1024 == 904
assert 4 * 1024 + 904 == 5000
pager = M.DemandPager(8, present=[0, 1, 3, 5])
assert [pager.reference(v) for v in (1, 2, 3)] == ["hit", "fault", "hit"]
assert pager.faults == 1

# Pure demand paging, one frame (lesson example and GATE 1995's shape).
p1, rows1 = M.trace_addresses([500, 600, 500, 700, 600], 100, 1)
assert p1.faults == 5                                    # lesson ex-pure-1frame
p2, rows2 = M.trace_addresses(
    [100, 200, 430, 499, 510, 530, 560, 120, 220, 240, 260, 320, 370], 100, 1)
assert p2.faults == 7                                    # GATE 1995 trace
p3, _ = M.trace_addresses(
    [100, 200, 430, 499, 510, 530, 560, 120, 220, 240, 260, 320, 410], 100, 1)
assert p3.faults == 8                                    # GATE IT 2007 trace

# Reference string through 3 frames (lesson example, scene's victim rule).
pt, _ = M.trace_addresses([7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2], 1, 3)
assert pt.faults == 9 and pt.hits == 4

# EMAT with faults.
close(M.emat_fault(100, 8_000_000, 1e-5), 180, 1e-3)     # ex-emat-1e-5
close(M.emat_fault_additive(1, 10_000, 1e-4), 2.0)       # ex-emat-additive (µs)
assert M.emat_instruction(5, 8000, 1 / 1000) == 13        # ex-instr-time (µs)
assert M.emat_instruction(2, 10_000, 1 / 100) == 102      # GATE 1998 shape
close(M.emat_tlb_fault(10, 50, 0.9, 1_000_000, 0.01), 1065)   # ex-tlb-fault
close(M.emat_fault_dirty(20, 10_000_000, 1e-6, 0.5, 5_000_000), 32.5, 1e-3)  # ex-dirty-emat
close(M.fault_rate_from_emat(100, 10_000_000, 200), 100 / (10_000_000 - 100))  # ex-fault-rate
close(M.fault_rate_from_emat(100, 10_000_000, 200), 1.0001e-5, 1e-8)

# Dirty scene: 3 frames, writes set dirty, dirty victims pay write-backs.
pd = M.DemandPager(3)
wb = 0
for vpn, w in [(7, False), (2, False), (7, True), (3, False), (2, True), (9, False), (7, False), (3, True)]:
    before = pd.writebacks
    pd.reference(vpn, write=w)
    wb += pd.writebacks - before
assert pd.faults == 5 and pd.writebacks == 1

# Copy-on-write.
cow = M.CowSystem({1: "code", 2: "data", 3: "stack"})
cow.fork()
assert all(p.refcount == 2 and p.cow for p in cow.pages.values())
cow.write(2)
assert cow.copies == 1 and cow.faults == 1                # ex-cow-count
assert cow.pages[2].refcount == 1 and cow.pages[1].refcount == 2

# Frame allocation.
assert M.alloc_equal(100, 2) == [50, 50]                 # ex-alloc
assert M.alloc_proportional(100, [10, 30]) == [25, 75]
assert M.alloc_proportional(100, [10, 30, 60]) == [10, 30, 60]
assert sum(M.alloc_proportional(37, [10, 30, 5])) == 37

# Swap space and the 64-bit case.
assert (1 << 32) - (1 << 24) == 4080 * 2**20              # ex-swap-size: 4080 MB
assert M.page_table_size_bytes(32, 12, 8) == 8 * 2**20    # 8 MB
assert M.page_table_size_bytes(48, 12, 8) == 2**39       # 512 GB
assert M.page_table_size_bytes(64, 12, 8) == 2**55       # 32 PB
assert M.page_table_entries(64, 12) == 2**52
assert M.va_space_bytes(32) == 2**32 and M.va_space_bytes(64) == 2**64
assert (1 << 24) < (1 << 32) < (1 << 40)                 # ex-addr-order

# ── PYQ keys ─────────────────────────────────────────────────────────────────
def key(qid):
    return str(BANK[qid]["answer"]).strip()

def opt(qid, letter):
    return next(o["t"] for o in BANK[qid]["options"] if o["l"] == letter)

# cse-1995-a-32: 7 faults -> option C ("7").
assert p2.faults == 7 and key("cse-1995-a-32") == "C" and opt("cse-1995-a-32", "C") == "7"
# it-2007-cs-12: re-derived 8 faults -> option D ("8"); the stored key is C ("7") —
# the derivation disagrees (pages 1,2,4,4,5,5,5,1,2,2,2,3,4 -> 8 changes); recorded
# in content/gate-notes/_errata/os.md. We assert the re-derivation, not the stored key.
assert p3.faults == 8 and opt("it-2007-cs-12", "D") == "8"
assert key("it-2007-cs-12") == "C"  # stored key, flagged needsReview; see errata
# cse-1998-a-53: i + j/k -> option A.
assert key("cse-1998-a-53") == "A" and "i+\\frac{j}{k}" in opt("cse-1998-a-53", "A")
# cse-1995-a-41: larger than physical, smaller than secondary -> C.
assert key("cse-1995-a-41") == "C" and "larger, smaller" in opt("cse-1995-a-41", "C")
# cse-1991-a-3-iii: stored key A (MAR only); flagged needsReview — the textbooks also
# name the secondary storage as a limit; recorded in _errata/os.md.
assert key("cse-1991-a-3-iii") == "['A']"
# Conceptual keys.
assert key("cse-1997-a-20") == "B"       # likely one of the last few pages
assert key("cse-1999-a-36") == "['B', 'D']"  # protected spaces; programs > RAM
assert key("cse-2001-a-8") == "D"        # VM does NOT reduce context-switch overhead
assert key("cse-2001-a-20") == "B"       # swap space on disk
assert key("cse-2004-cs-21") == "A"      # min frames: instruction set architecture
assert key("cse-2005-cs-21") == "B"      # swap space: saving process data
assert key("cse-2005-cs-22") == "C"      # more RAM -> fewer page faults
assert key("cse-2006-cs-63") == "A"      # no VM -> no efficient multi-user support
# it-2008-it-56: Dirty->write-back (b), R/W->protection (c), Reference->replacement (d),
# Valid->page initialization (a): option D.
assert key("it-2008-it-56") == "D" and opt("it-2008-it-56", "D") == "I-b, II-c, III-d, IV-a"

# Every embedded PYQ is an os/virtual-memory question about this lesson's topic.
for qid in pyq_ids:
    q = BANK[qid]
    assert q["subject"] == "os" and q["topic"] == "virtual-memory", qid

# ── Practice answers ─────────────────────────────────────────────────────────
P = PRACTICE
assert P["nx-os-06-01-q01"]["answer"] == "B"
assert P["nx-os-06-01-q02"]["answer"] == "C"
assert P["nx-os-06-01-q03"]["answer"] == 4
pa, _ = M.trace_addresses([500, 600, 600, 700, 600], 100, 1)
assert pa.faults == 4 == P["nx-os-06-01-q03"]["answer"]
assert P["nx-os-06-01-q04"]["answer"] == "C"
close(M.emat_fault(100, 8_000_000, 1e-5), 180, 1e-3)
assert P["nx-os-06-01-q05"]["answer"] == "B" and M.emat_instruction(5, 8000, 1e-3) == 13
assert P["nx-os-06-01-q06"]["answer"] == "B"
assert P["nx-os-06-01-q07"]["answer"] == 1065
close(M.emat_tlb_fault(10, 50, 0.9, 1_000_000, 0.01), 1065)
assert P["nx-os-06-01-q08"]["answer"] == "B"
assert P["nx-os-06-01-q09"]["answer"] == 32.5
close(M.emat_fault_dirty(20, 10_000_000, 1e-6, 0.5, 5_000_000), 32.5, 1e-3)
assert P["nx-os-06-01-q10"]["answer"] == "C"
assert P["nx-os-06-01-q11"]["answer"] == "A"
assert P["nx-os-06-01-q12"]["answer"] == 25 and M.alloc_proportional(100, [10, 30]) == [25, 75]
assert P["nx-os-06-01-q13"]["answer"] == "B"
assert P["nx-os-06-01-q14"]["answer"] == "C" and M.page_table_size_bytes(64, 12, 8) == 2**55
assert P["nx-os-06-01-q15"]["answer"] == "B" and "(X - M) / (D - M)" in opt("cse-2018-cs-10", "B")
assert P["nx-os-06-01-q16"]["answer"] == "C"

# Every practice question OF THIS LESSON names blocks that exist in the lesson.
# (practice.json is shared by the whole chapter; other lessons' ids are skipped.)
block_ids = set(re.findall(r"\{#([a-z0-9-]+)", LESSON_TEXT))
for q in P.values():
    if not q["id"].startswith("nx-os-06-01-"):
        continue
    assert q["blocks"], q["id"]
    for b in q["blocks"]:
        assert b in block_ids, f"{q['id']}: block #{b} not in lesson"

# Every :::pyq tests= names blocks that exist in the lesson.
for m in re.finditer(r':::pyq\{id="([^"]+)" tests="([^"]+)"', LESSON_TEXT):
    for b in m.group(2).split(","):
        assert b.strip() in block_ids, f"{m.group(1)}: block #{b} not in lesson"

# ── The POSIX fork demo: compile and run ─────────────────────────────────────
c_blocks = re.findall(r"```c\n(.*?)```", LESSON_TEXT, re.S)
out_blocks = re.findall(r"```text\n(.*?)```", LESSON_TEXT, re.S)
assert len(c_blocks) == 1 and len(out_blocks) == 1
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        src, exe = pathlib.Path(d, "cow.c"), pathlib.Path(d, "cow")
        src.write_text(c_blocks[0])
        subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src)], check=True)
        out = subprocess.run([str(exe)], check=True, capture_output=True, text=True).stdout
        assert out == out_blocks[0], (out, out_blocks[0])
        assert "child:  x = 99" in out and "parent: x = 10" in out
else:
    print("ch6_l01_demand-paging: gcc not found, POSIX demo not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())

print("ch6_l01_demand-paging: ok")
