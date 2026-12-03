"""OS Chapter 5, Lesson 5 (multilevel, hashed and inverted page tables): every
number in the lesson, its worked examples, its PYQ keys, its practice answers,
and the lesson's scenes must be current (_viz_ch5_l05.py)."""
import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_05 import (  # noqa: E402
    split_va, single_table_bytes, entries_per_table, entries_bits, tables_used,
    k_level_memory, levels_needed, table_base_bits, frame_bits, pte_free_bits,
    off_bits, emat, HashedPageTable, InvertedPageTable, CONTENT,
)
import _viz_ch5_l05 as viz  # noqa: E402

# ── Lesson numbers ────────────────────────────────────────────────────────────
# Single-level sizes.
assert single_table_bytes(32, 4096, 4) == 4 * 2**20          # ex-ptsize-easy: 2^20 entries, 4 MB
assert single_table_bytes(32, 2048, 4) == 8 * 2**20           # practice q02: 8 MB
assert single_table_bytes(32, 4096, 2) == 2 * 2**20           # ex-ptsize-phys / cse-2001-a-46: 2 MB
assert single_table_bytes(40, 16384, 6) == 384 * 2**20        # ex-ptsize-medium / cse-2016-1-cs-47: 384 MB
assert single_table_bytes(39, 4096, 8) == 1024 * 2**20        # 39-bit space: 1 GB
assert single_table_bytes(32, 1024, 4) == 16 * 2**20          # cse-2003-cs-26: 16 MB with 1 KB pages
assert (1 << (64 - 12)) * 8 == 32 * 2**50                     # 64-bit: 2^52 x 8 B = 32 PiB
assert frame_bits(26, 4096) == 14                             # 64 MB RAM -> 14-bit frame number

# Address splits.
assert [x[2] for x in split_va(0x00401ABC, [10, 10], 4096)] == [1, 1, 0xABC]   # ex-split-easy
assert [x[2] for x in split_va(0xFFFFF000, [10, 10], 4096)] == [1023, 1023, 0]
f39 = split_va(viz.VA39, [9, 9, 9], 4096)
assert sum(x[1] for x in f39) == 39 and f39[3][2] == viz.VA39 & 0xFFF

# Entries per table.
assert entries_per_table(4096, 4) == 1024 and entries_bits(4096, 4) == 10     # cse-2002-b-67-b
assert entries_per_table(4096, 8) == 512 and entries_bits(4096, 8) == 9
assert 32 - off_bits(4096) - entries_bits(4096, 8) == 11                       # cse-2025-2-cs-48: b = 11

# Tables used.
pages = [0x00000000 >> 12, 0x00001000 >> 12, 0x00400000 >> 12, 0x00401000 >> 12, 0xFFFFF000 >> 12]
counts, total, nbytes = tables_used(pages, [10, 10], 4096, 4)
assert counts == [1, 3] and total == 4 and nbytes == 16 * 1024                # cse-2003-cs-79: 16 KB
counts, total, nbytes = tables_used([5, 6], [10, 10], 4096, 4)
assert counts == [1, 1] and nbytes == 8 * 1024                                 # ex-tables-easy: 8 KB
counts, total, nbytes = tables_used([0, 1, 1024, 2048, 3072], [10, 10], 4096, 4)
assert counts == [1, 4] and nbytes == 20 * 1024                                # practice q06: 20 KB
# cse-2024-2-cs-54: min/max inner tables for 2000 unique pages.
assert 1 + math.ceil(2000 / 1024) + 1 + min(2000, 1024) == 1028                # X + Y = 1028

# Three levels.
assert table_base_bits(36, 2048) == 25 and frame_bits(36, 4096) == 24          # cse-2008-cs-67: 25, 25, 24
assert table_base_bits(40, 2048) == 29 and frame_bits(40, 4096) == 28          # practice q12: 29, 29, 28
assert levels_needed(57, 4096, 8) == 5                                         # cse-2023-cs-48: L = 5
assert levels_needed(42, 4096, 8) == 4                                         # practice q07: L = 4
counts, nbytes = k_level_memory(2 * 1024**3, 39, [9, 9, 9], 4096, 8)
assert counts == [1, 2, 1024] and nbytes == 4108 * 1024                        # cse-2021-2-cs-48: 4108 KB
counts, nbytes = k_level_memory(512 * 1024**2, 39, [9, 9, 9], 4096, 8)
assert counts == [1, 1, 256] and nbytes == 1032 * 1024                         # practice q08: 1032 KB
# 64-bit case: 48-bit effective width -> 4 levels.
assert levels_needed(48, 4096, 8) == 4 and levels_needed(64, 4096, 8) == 6

# PTE bit budgets.
assert pte_free_bits(32, frame_bits(32, 4096)) == 12                           # cse-2002-b-67-c: 12
assert pte_free_bits(16, frame_bits(16, 512) + 1 + 3 + 1) == 4                 # cse-1999-b-67-c: 4 aging bits
assert pte_free_bits(32, frame_bits(30, 4096)) == 14                           # it-2004-it-66: 14
assert pte_free_bits(32, frame_bits(36, 8192)) == 9                            # practice q04: 9
pte_bits = frame_bits(32, 8192) + 5
assert pte_bits == 24 and (24 * 2**20) // (pte_bits // 8) == 2**23             # cse-2015-2-cs-47: 36-bit VA
assert 23 + off_bits(8192) == 36

# EMAT.
assert emat(0.9, 2, 10, 100) == 130                                            # ex-emat-easy / practice q11
assert emat(0.9, 3, 10, 100) == 140                                            # ex-emat-gate
assert emat(0.0, 1, 0, 100) == 200 and emat(0.0, 2, 0, 100) == 300            # sanity: k+1 accesses

# Hashed / inverted structures.
h = HashedPageTable(4)
h.insert(1, 5, 100)
h.insert(1, 9, 101)
h.insert(2, 2, 50)
assert h.lookup(1, 5) == (1, 100) and h.lookup(1, 9) == (2, 101)               # ex-hashed-easy
inv = InvertedPageTable(8)
inv.map(3, 7, 42)
inv.map(6, 7, 43)
assert inv.lookup(7, 42) == (4, 3) and inv.lookup(7, 43) == (7, 6)             # ex-inverted-medium
assert (16 * 1024**3) // 4096 == 2**22                                         # practice q10: 2^22 entries

# ── PYQ keys re-derived ───────────────────────────────────────────────────────
bank = {q["id"]: q for q in json.loads((CONTENT.parent.parent.parent / "src" / "gate" / "questions.json").read_text())["questions"]}
PYQS = ["cse-2003-cs-26", "cse-2001-a-46", "cse-2015-1-cs-12", "cse-2016-1-cs-47",
        "cse-2002-b-67-a", "cse-2002-b-67-b", "cse-2002-b-67-c", "cse-1999-b-67-c",
        "it-2004-it-66", "cse-2015-2-cs-47", "cse-2003-cs-79", "cse-2024-2-cs-54",
        "cse-2009-cs-34", "cse-2025-2-cs-48", "cse-2008-cs-67", "cse-2023-cs-48",
        "cse-2021-2-cs-48", "cse-2022-cs-28"]
for pid in PYQS:
    assert pid in bank, pid
assert bank["cse-2003-cs-26"]["answer"] == "C" and single_table_bytes(32, 1024, 4) == 16 * 2**20
assert bank["cse-2001-a-46"]["answer"] == "C" and single_table_bytes(32, 4096, 2) == 2 * 2**20
assert bank["cse-2015-1-cs-12"]["answer"] == 4 and single_table_bytes(32, 4096, 4) == 4 * 2**20
assert bank["cse-2016-1-cs-47"]["answer"] == 384 and single_table_bytes(40, 16384, 6) == 384 * 2**20
assert bank["cse-2002-b-67-b"]["answer"] == 1024 and entries_per_table(4096, 4) == 1024
assert bank["cse-2002-b-67-c"]["answer"] == 12 and pte_free_bits(32, frame_bits(32, 4096)) == 12
assert bank["cse-1999-b-67-c"]["answer"] == "4" and pte_free_bits(16, frame_bits(16, 512) + 5) == 4
assert bank["it-2004-it-66"]["answer"] == "D" and pte_free_bits(32, frame_bits(30, 4096)) == 14
assert bank["cse-2015-2-cs-47"]["answer"] == 36
assert bank["cse-2003-cs-79"]["answer"] == "C" and tables_used(pages, [10, 10], 4096, 4)[2] == 16 * 1024
assert bank["cse-2024-2-cs-54"]["answer"] == "1028 to 1028"
assert bank["cse-2009-cs-34"]["answer"] == "B"
assert bank["cse-2025-2-cs-48"]["answer"] == "11 to 11" and 32 - 12 - entries_bits(4096, 8) == 11
assert bank["cse-2008-cs-67"]["answer"] == "D" and (table_base_bits(36, 2048), table_base_bits(36, 2048), frame_bits(36, 4096)) == (25, 25, 24)
assert bank["cse-2023-cs-48"]["answer"] == "5 to 5" and levels_needed(57, 4096, 8) == 5
assert bank["cse-2021-2-cs-48"]["answer"] == "4108 to 4108"
assert bank["cse-2022-cs-28"]["answer"] == "C"  # inverted table access time is NOT always the same

# ── Practice answers ──────────────────────────────────────────────────────────
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "05-memory-management" / "practice.json").read_text())
     if q["id"].startswith("nx-os-05-05-")}
assert len(P) == 12
assert P["q01"]["answer"] == "C"
assert P["q02"]["answer"] == 8 and single_table_bytes(32, 2048, 4) == 8 * 2**20
assert P["q03"]["answer"] == 1024
assert P["q04"]["answer"] == 9 and pte_free_bits(32, frame_bits(36, 8192)) == 9
assert P["q05"]["answer"] == "B"
assert P["q06"]["answer"] == 20 and tables_used([0, 1, 1024, 2048, 3072], [10, 10], 4096, 4)[2] == 20 * 1024
assert P["q07"]["answer"] == 4 and levels_needed(42, 4096, 8) == 4
assert P["q08"]["answer"] == 1032 and k_level_memory(512 * 1024**2, 39, [9, 9, 9], 4096, 8)[1] == 1032 * 1024
assert P["q09"]["answer"] == ["A", "C"]
assert P["q10"]["answer"] == 4194304 and (16 * 1024**3) // 4096 == 4194304
assert P["q11"]["answer"] == 130 and emat(0.9, 2, 10, 100) == 130
assert P["q12"]["answer"] == "B" and (table_base_bits(40, 2048), table_base_bits(40, 2048), frame_bits(40, 4096)) == (29, 29, 28)

# Lesson check-block answers.
assert single_table_bytes(36, 8192, 4) == 32 * 2**20          # check-ptsize: 32 MB
assert tables_used([2048, 2049], [10, 10], 4096, 4)[2] == 8 * 1024   # check-tables: 2 tables, 8 KB
assert (1 << (32 - 12)) == 2**20                               # check-inverted: 2^20 entries

# ── Scenes are current ────────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())
print("ch5_l05_multilevel-paging: ok")
