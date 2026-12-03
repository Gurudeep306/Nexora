"""OS Chapter 5, Lesson 3 (paging): every number in the lesson, its practice
questions and its PYQ keys, re-derived with memlib_03; and the lesson's scenes
must be current (_viz_ch5_l03.py)."""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_03 import (CONTENT, split, join, split_bits, binstr, table_entries,  # noqa: E402
                       table_bytes, frame_number_bits, pte_spare_bits, pte_bits_for,
                       internal_frag, make_table, PTE, emat, log2i)
import _viz_ch5_l03 as viz  # noqa: E402

# Running example: 16-bit VA, 1 KB pages, PTBR 0x4000, pages 0-7 in frames 5,2,7,0,3,1,6,4.
PAGE, VA_BITS, PTBR = 1024, 16, 0x4000
MAPPING = {0: 5, 1: 2, 2: 7, 3: 0, 4: 3, 5: 1, 6: 6, 7: 4}
PT = make_table(PTBR, MAPPING, npages=8, pte_size=8)
assert viz.PAGE == PAGE and viz.VA_BITS == VA_BITS and viz.MAPPING == MAPPING

# Address splitting (lesson examples).
assert split(3000, 256) == (11, 184)                      # ex-split-easy
assert split_bits(0x12345678, 32, 4096)[:2] == (0x12345, 0x678)  # ex-split-medium
assert 0x12345 * 4096 + 0x678 == 0x12345678
assert split_bits(5900, 16, 1024) == (5, 780, 6, 10)       # ex-split-gate / scene
assert binstr(5900, 16) == "0001011100001100"
assert split(4096, 1024) == (4, 0) and split(65535, 1024) == (63, 1023)  # edges
assert split(777777, 2048) == (379, 1585) and table_entries(20, 2048) == 512  # check block

# Translation (lesson examples and the scene).
r = PT.translate(200, PAGE, VA_BITS)
assert (r["page"], r["offset"], r["frame"], r["pa"], r["pte_addr"]) == (0, 200, 5, 5320, PTBR)
r = PT.translate(5900, PAGE, VA_BITS)
assert (r["page"], r["offset"], r["frame"], r["pa"], r["pte_addr"]) == (5, 780, 1, 1804, PTBR + 40)
assert PT.translate(viz.VA_EX, PAGE, VA_BITS)["pa"] == 1804
pt2k = make_table(0, {0: 1, 1: 3, 2: 2, 3: 0}, npages=4)
assert pt2k.translate(5000, 2048, 16)["pa"] == 5000        # ex-tr-gate
# Traps: page 7 invalid, page 0 read-only.
m = {p: PTE(frame=MAPPING[p], valid=True, read=True, write=(p not in (0, 2)), execute=(p in (0, 2))) for p in range(8)}
m[7] = PTE(valid=False)
pt3 = make_table(PTBR, m, npages=8)
try:
    pt3.translate(7268, PAGE, VA_BITS)
    raise SystemExit("page 7 should fault")
except Exception as e:
    assert "not valid" in str(e)
assert pt3.get(0).permits(write_access=True) == "fault-protection"
assert pt3.get(0).permits(write_access=False) == "ok"

# PTE bit budgets (lesson examples).
assert pte_spare_bits(16, 16, 1024) == 10                  # ex-pte-easy
assert pte_spare_bits(32, 30, 4096) == 14                  # ex-pte-medium (= it-2004-it-66 key D)
assert pte_spare_bits(32, 32, 8192) == 13                  # ex-pte-gate (= practice q07)
assert frame_number_bits(20, 4096) == 8                    # check block

# Page-table sizes (lesson examples).
assert table_bytes(20, 1024, 4) == 4096                   # ex-ptsize-easy
assert table_bytes(36, 4096, 8) == 128 * 2 ** 20           # ex-ptsize-medium
# ex-ptsize-gate: 4 segments of 2^14 B, 2 B PTEs, table fits one page -> page size 256.
p = next(p for p in range(1, 17) if (2 ** 14 // 2 ** p) * 2 <= 2 ** p)
assert p == 8 and 2 ** p == 256
# ex-ptsize-valength: 8 KB pages, 32-bit PA, 5 flag bits, 12 MB cap -> 35-bit VA.
pte_b = pte_bits_for(32, 8192, flags=5)
assert pte_b == 24 and (12 * 2 ** 20) // (pte_b // 8) == 2 ** 22
assert 22 + log2i(8192) == 35
assert table_bytes(32, 1024, 4) == 16 * 2 ** 20            # ex-ptsize-why (1 KB pages: 16 MB)

# Address-space example and contiguous-allocation contrast.
assert table_entries(32, 2048) == 2 ** 21 and 2 ** (20 - 11) == 512   # ex-addr-spaces
assert internal_frag(12 * 1024, 4096) == (3, 0)                      # ex-contig-fail: 25 KB free in holes 10+5+10

# Fragmentation (lesson examples).
assert internal_frag(10 * 1024, 4096) == (3, 2048)         # ex-frag-easy / scene
assert internal_frag(5000, 1024) == (5, 120)               # ex-frag-medium
assert internal_frag(8192, 4096) == (2, 0)                 # ex-frag-gate
s = 4096
assert sum((s - (b % s)) % s for b in range(s)) / s == (s - 1) / 2  # avg-frag theorem

# Shared pages and hardware (lesson examples).
assert 3 * 8 * 1024 == 24 * 1024 and 4 * 3 * 8 * 1024 - 24 * 1024 == 72 * 1024  # ex-shared
assert emat(100) == 200                                    # ex-emat / practice q11
assert join(5, 0, 1024) == 5120 and join(7, 0, 1024) == 7168  # ex-ptbr-switch

# PYQ keys (all re-derived).
assert split(2500, 2048) == (1, 452) and join(3, 452, 2048) == 6596          # cse-2024-1-cs-52
assert table_entries(32, 2048) == 2 ** 21                                     # cse-2025-1-cs-4: A
assert table_bytes(32, 4096, 4) == 4 * 2 ** 20                                # cse-2015-1-cs-12: 4 MB
assert table_bytes(40, 16384, 6) == 384 * 2 ** 20                             # cse-2016-1-cs-47: 384 MB
# cse-2001-a-46: 2^20 entries, frame number 14 bits -> ~2 B per entry -> 2 MB (option C).
assert table_entries(32, 4096) == 2 ** 20 and frame_number_bits(26, 4096) == 14
assert 2 ** 20 * 2 == 2 * 2 ** 20                                             # 2 MB
assert table_entries(32, 1024) * 4 == 16 * 2 ** 20                            # cse-2003-cs-26: overhead, C
# cse-2015-2-cs-47: 36-bit VA (derived above).
# cse-1999-b-67-a: 8 segments of 2^13 B, 2 B PTEs -> p >= 7 -> 128 bytes.
p = next(p for p in range(1, 17) if (2 ** 13 // 2 ** p) * 2 <= 2 ** p)
assert p == 7 and 2 ** p == 128
# cse-1999-b-67-c: 16-bit PTE, 512 B pages in 2^16 B: 7 frame + 5 flags -> 4 spare.
assert pte_spare_bits(16, 16, 512) - 5 == 4
# MCQ/MSQ keys are conceptual; verified against the bank's solutions:
QS = {q["id"]: q for q in json.loads(pathlib.Path("src/gate/questions.json").read_text())["questions"]}
CHOICES = {  # MCQ/MSQ keys: conceptual, verified against the bank's solutions
    "cse-1995-a-7": "A", "cse-1997-a-25": "A", "cse-2009-cs-10": "B", "cse-2021-1-cs-11": ["A", "C"],
    "cse-2024-2-cs-14": ["B", "C", "D"], "cse-2001-a-46": "C", "cse-2003-cs-26": "C",
    "cse-2025-1-cs-4": "A", "it-2004-it-66": "D",
}
NUMERIC = {  # NAT/DESC keys, re-derived above
    "cse-1999-b-67-a": 128, "cse-1999-b-67-c": 4, "cse-2015-1-cs-12": 4,
    "cse-2016-1-cs-47": 384, "cse-2015-2-cs-47": 36, "cse-2024-1-cs-52": 6596,
}
def norm(a):
    return a.split(";") if isinstance(a, str) and ";" in a else a
for qid, ans in CHOICES.items():
    assert norm(QS[qid]["answer"]) == ans, (qid, QS[qid]["answer"], ans)
for qid, ans in NUMERIC.items():
    got = QS[qid]["answer"]
    if isinstance(got, str):  # NAT/DESC stored as "lo to hi" or "N bytes"
        num = float(got.split(" to ")[0].split()[0])
        assert num == ans, (qid, got, ans)
    else:
        assert got == ans, (qid, got, ans)

# Practice answers.
P = {q["id"]: q for q in json.loads((CONTENT / "05-memory-management" / "practice.json").read_text())}
assert len([k for k in P if k.startswith("nx-os-05-03-")]) == 13
assert P["nx-os-05-03-q01"]["answer"] == "B"
assert table_entries(16, 256) == P["nx-os-05-03-q02"]["answer"] == 256
assert table_bytes(24, 4096, 2) == P["nx-os-05-03-q03"]["answer"] == 8192
pt = make_table(0, {0: 2, 1: 0, 2: 3, 3: 1}, npages=4)
assert pt.translate(3200, 1024, 16)["pa"] == P["nx-os-05-03-q04"]["answer"] == 1152
assert P["nx-os-05-03-q05"]["answer"] == "A"
assert P["nx-os-05-03-q06"]["answer"] == ["A", "B", "C"]
assert pte_spare_bits(32, 32, 8192) == P["nx-os-05-03-q07"]["answer"] == 13
assert internal_frag(5000, 1024)[1] == P["nx-os-05-03-q08"]["answer"] == 120
assert table_bytes(32, 2048, 4) == 8 * 2 ** 20 and P["nx-os-05-03-q09"]["answer"] == "C"
assert P["nx-os-05-03-q10"]["answer"] == ["A", "C", "D"]
assert emat(100) == P["nx-os-05-03-q11"]["answer"] == 200
assert P["nx-os-05-03-q12"]["answer"] == "A"
assert P["nx-os-05-03-q13"]["answer"] == "B"

# Numbers used by the new scenes and PYQ walkthroughs (all derived, none typed).
assert 0x70C == 1804 and format(1804, "016b") == binstr(1804, 16)      # translate scene PA hex/binary
assert table_entries(32, 2048) == 2 ** 21 == 2097152                    # pyq-2025 scene
assert table_entries(20, 2048) == 512                                   # pyq-2025 frames
assert table_entries(32, 4096) == 2 ** 20 == 1048576                    # pyq-2015 scene
assert table_bytes(32, 4096, 4) == 4194304                              # pyq-2015 bytes
assert table_entries(40, 16384) == 2 ** 26 == 67108864                  # pyq-2016 scene
assert table_bytes(40, 16384, 6) == 402653184 == 384 * 2 ** 20          # pyq-2016 bytes/MB
assert pte_bits_for(32, 8192, flags=5) == 24 and (24 * 2 ** 20) // 3 == 2 ** 23  # pyq-2015b
assert 23 + log2i(8192) == 36                                           # pyq-2015b key: 36-bit VA
seg = 2 ** 16 // 8
assert seg == 2 ** 13 == 8192                                           # pyq-1999a segment size
assert seg // 64 == 128 and 128 * 2 == 256 and 256 > 64                 # p=6 row: does not fit
assert seg // 128 == 64 and 64 * 2 == 128 and 128 <= 128                # p=7 row: fits exactly
assert frame_number_bits(16, 512) == 7 and pte_spare_bits(16, 16, 512) == 9  # pyq-1999c
assert 9 - 5 == 4                                                       # pyq-1999c key

# Scenes are current.
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())
assert len(viz.SCENES) == 20
print("ch5_l03_paging: ok")
