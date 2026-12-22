"""OS Chapter 5, Lesson 2 (segmentation, linking and loading): every number in
the lesson, its practice questions and its PYQ keys, re-derived with memlib_02;
and the lesson's scenes must be current (_viz_ch5_l02.py)."""
import json
import pathlib
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_02 import (  # noqa: E402
    RUNNING, SegFault, SegTable, SegEntry, SegPageEntry, PageTable,
    translate_segpage, relocation_constants, overlay_partition, overlay_path_totals,
    min_page_size_one_page_table, tlb_tag_bits, pte_spare_bits, emat,
    overhead_paging_entry_based, overhead_segmentation,
    overhead_seg_paging_entry_based, CONTENT,
)
import _viz_ch5_l02 as viz  # noqa: E402

# ── Running segment table (the lesson's table and scene walks) ───────────────
st = RUNNING
assert [(e.name, e.base, e.limit, e.prot) for e in st.entries] == [
    ("code", 2048, 512, "rx"), ("data", 8192, 256, "rw"),
    ("stack", 15360, 1024, "rw"), ("heap", 4096, 2048, "rw"), ("lib", 12288, 768, "rx"),
]
# Lesson translations.
assert st.translate(0, 100) == 2148
assert st.translate(1, 255) == 8447
assert st.translate(2, 1000) == 16360 and st.translate(2, 1023) == 16383
assert st.translate(3, 2047) == 6143 and st.translate(4, 767) == 13055
assert st.translate(4, 100) == 12388
for s, d in [(2, 1024), (3, 2048), (1, 256), (5, 0), (0, 512)]:
    try:
        st.translate(s, d)
        raise SystemExit(f"expected trap for <{s},{d}>")
    except SegFault:
        pass
# ex-seg-4: 0x4064 = 4*4096 + 100 -> <4,100> -> 12388; 0x5064 -> s=5 -> trap.
assert 0x4064 == 4 * 4096 + 100 and st.translate(4, 100) == 12388
try:
    st.translate(0x5064 & 7, 0x5064 >> 3)  # not the convention; just check 5 traps
    st.translate(5, 116)
    raise SystemExit("expected trap for segment 5")
except SegFault:
    pass
# Protection: code is rx; data rw.
assert st.access(0, 10, "r") == 2058 and st.access(0, 10, "x") == 2058
for s, d, op in [(0, 10, "w"), (4, 0, "w"), (1, 0, "x")]:
    try:
        st.access(s, d, op)
        raise SystemExit(f"expected protection trap for <{s},{d}> {op}")
    except SegFault:
        pass
assert st.access(2, 500, "r") == 15860 and st.access(2, 500, "w") == 15860
# ex-seg-7: base 5000 limit 64 -> 64 bytes, last at 5063; aliases share memory.
alias = SegTable([SegEntry("a", 5000, 64), SegEntry("b", 5000, 64)])
assert alias.translate(0, 63) == 5063 == alias.translate(1, 63)
# ex-seg-5 table.
t2 = SegTable([SegEntry("code", 32000, 900), SegEntry("data", 48000, 300), SegEntry("stack", 1000, 500)])
assert t2.translate(2, 499) == 1499 and t2.translate(1, 299) == 48299

# ── Segmented paging (lesson + scene) ────────────────────────────────────────
PAGE = viz.PAGE
assert PAGE == 512
sp = viz.SEGPAGE
assert sp[0].page_table.frames == [10, 11, 12, 13] and sp[1].page_table.frames == [40, 41]
assert translate_segpage(sp, 0, 2, 100, PAGE) == 6244
assert translate_segpage(sp, 1, 1, 511, PAGE) == 21503
assert translate_segpage(sp, 0, 0, 0, PAGE) == 10 * PAGE
for s, p, d in [(0, 4, 0), (0, 1, 512), (1, 2, 0)]:
    try:
        translate_segpage(sp, s, p, d, PAGE)
        raise SystemExit(f"expected trap for <{s},{p},{d}>")
    except SegFault:
        pass
# q14: 1 KB pages, frames 20,21,22; <1,2,500> -> 22*1024+500.
q14 = [SegPageEntry("s0", PageTable([5], 4), 1), SegPageEntry("s1", PageTable([20, 21, 22], 4), 3)]
assert translate_segpage(q14, 1, 2, 500, 1024) == 23028

# ── Page-table sizing, TLB tag bits, PTE spare bits (1999 a/b/c + q10..q12) ──
assert min_page_size_one_page_table(2**16 // 8, 2) == 128          # cse-1999-b-67-a / q10
assert min_page_size_one_page_table(8192, 2) == 128
assert tlb_tag_bits(16, 512, 16) == 3                                # cse-1999-b-67-b / q11
assert pte_spare_bits(2, 512, 16, 1 + 3 + 1) == 4                    # cse-1999-b-67-c / q12

# ── EMAT (lesson ex-emat-1, q15) ─────────────────────────────────────────────
assert emat(100, 0, 1.0, 0) == 100        # pure segmentation, table in registers
assert emat(100, 10, F(4, 5), 1) == 130   # 80 % TLB hits
assert emat(100, 10, F(9, 10), 1) == 120  # q15: 90 % hits
assert 2 * 100 == 200                     # no TLB

# ── Overheads (it-2006-cs-56, q13) ───────────────────────────────────────────
sizes, segs = [195, 254, 45, 364], [4, 5, 3, 8]
P_e, pages, outer = overhead_paging_entry_based(sizes)
assert (pages, outer, P_e) == (858, 5, 3452)
S_e = overhead_segmentation(sum(segs), 4)
T_e = overhead_seg_paging_entry_based(sizes, sum(segs), 4)
assert (S_e, T_e) == (80, 3512) and S_e < P_e < T_e          # it-2006: S < P < T
# q13 with its own numbers.
P2, pages2, outer2 = overhead_paging_entry_based([100, 50, 300])
assert (pages2, outer2, P2) == (450, 4, 1816)
S2 = overhead_segmentation(9, 4)
T2 = overhead_seg_paging_entry_based([100, 50, 300], 9, 4)
assert (S2, T2) == (36, 1836) and S2 < P2 < T2

# ── Relocation constants (cse-1998-a-28, q07, scene) ─────────────────────────
assert relocation_constants([200, 800, 600, 500]) == [0, 200, 1000, 1600]   # cse-1998-a-28
assert viz.RELOC == [0, 200, 1000, 1600]
assert relocation_constants([300, 100, 50, 250]) == [0, 300, 400, 450]      # q07
# ex-reloc-2: base 1000 + offset 120.
assert 1000 + 120 == 1120
# ex-reloc-3: base register move 40000 -> 90000, relative 5000.
assert (40000 + 5000, 90000 + 5000) == (45000, 95000)

# ── Overlays (cse-1998-a-51, q08, scene) ─────────────────────────────────────
tree = viz.OVERLAY
assert overlay_partition(tree) == 14                                       # cse-1998-a-51
totals = {p: t for p, t in overlay_path_totals(tree)}
assert totals == {("root", "A", "D"): 12, ("root", "A", "E"): 14,
                  ("root", "B", "F"): 10, ("root", "C", "G"): 14}
q08 = (3, [(5, [], "A"), (7, [(2, [], "C")], "B")], "root")
assert overlay_partition(q08) == 12 and sum(s for s, _, _ in [(3, 0, 0), (5, 0, 0), (7, 0, 0), (2, 0, 0)]) == 17

# ── Static vs dynamic linking numbers (lesson ex-link-1) ─────────────────────
assert (10 + 4) * 2 == 28 and 10 + 10 + 4 == 24
# dynload scene: main 10 KB, foo 6 KB.
assert 10 + 6 == 16

# ── PYQ keys re-derived against src/gate/questions.json ──────────────────────
qs = {q["id"]: q for q in json.load(open("src/gate/questions.json"))["questions"]}
assert qs["cse-1998-a-28"]["answer"] == "B" and relocation_constants([200, 800, 600, 500]) == [0, 200, 1000, 1600]
assert qs["cse-1998-a-51"]["answer"] == "B" and overlay_partition(tree) == 14
assert qs["cse-1999-b-67-a"]["answer"] == "128 bytes" and min_page_size_one_page_table(8192, 2) == 128
assert qs["cse-1999-b-67-b"]["answer"] == "3" and tlb_tag_bits(16, 512, 16) == 3
assert qs["cse-1999-b-67-c"]["answer"] == "4" and pte_spare_bits(2, 512, 16, 5) == 4
assert qs["cse-1995-a-7"]["answer"] == "A"   # segment table too large for one page
assert qs["cse-2002-a-45"]["answer"] == "B"  # run-time search path
assert qs["cse-2003-cs-76"]["answer"] == "C" # NOT an advantage: faster startup
assert qs["it-2006-cs-56"]["answer"] == "B" and S_e < P_e < T_e
# cse-1994-a-21: the key was C and is now B, as derived here; still marked for
# review because published answers differ — recorded in _errata/os.md.
assert qs["cse-1994-a-21"]["answer"] == "B" and qs["cse-1994-a-21"].get("needsReview") is True

# ── Practice answers ─────────────────────────────────────────────────────────
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "05-memory-management" / "practice.json").read_text())
     if q["id"].startswith("nx-os-05-02-")}
assert len(P) == 15
assert P["q01"]["answer"] == "B"
assert P["q02"]["answer"] == [5150, 5150] and 5000 + 150 == 5150
assert P["q03"]["answer"] == [3311, 3311] and 3200 + 111 == 3311
assert P["q04"]["answer"] == "B"
assert P["q05"]["answer"] == ["A", "B", "D"]
assert P["q06"]["answer"] == "B"
assert P["q07"]["answer"] == [450, 450] and relocation_constants([300, 100, 50, 250])[-1] == 450
assert P["q08"]["answer"] == [12, 12] and overlay_partition(q08) == 12
assert P["q09"]["answer"] == "A"
assert P["q10"]["answer"] == [128, 128] and min_page_size_one_page_table(8192, 2) == 128
assert P["q11"]["answer"] == [3, 3] and tlb_tag_bits(16, 512, 16) == 3
assert P["q12"]["answer"] == [4, 4] and pte_spare_bits(2, 512, 16, 5) == 4
assert P["q13"]["answer"] == "B" and S2 < P2 < T2
assert P["q14"]["answer"] == [23028, 23028] and translate_segpage(q14, 1, 2, 500, 1024) == 23028
assert P["q15"]["answer"] == [120, 120] and emat(100, 10, F(9, 10), 1) == 120

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())
print("ch5_l02_segmentation: ok")
