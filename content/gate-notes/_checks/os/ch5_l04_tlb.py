"""OS Chapter 5, Lesson 4 (the TLB and effective memory access time): every number
in the lesson, its practice answers and its PYQ keys, re-derived with memlib_04;
and the lesson's scenes must be current (_viz_ch5_l04.py).

    python3 content/gate-notes/_checks/os/ch5_l04_tlb.py
"""
import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import memlib_04 as M  # noqa: E402
import _viz_ch5_l04 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/05-memory-management/practice.json").read_text())}


def close(a, b, tol=1e-6):
    assert abs(a - b) <= tol, f"{a} != {b}"
    return True


# ── Lesson examples ──────────────────────────────────────────────────────────
# Address splitting.
vpn, off = M.split_va(0x3A2F, 16, 10)
assert (vpn, off) == (14, 559) and 14 * 1024 + 559 == 0x3A2F
vpn, off = M.split_va(0x00403ABC, 32, 12)
assert (vpn, off) == (0x403, 0xABC)
assert (0x403 >> 10) == 1 and (0x403 & 0x3FF) == 3
assert 1 * 2**22 + 3 * 2**12 + 0xABC == 0x00403ABC
assert M.va_fields(32, 12, levels=2) == (20, 12, [10, 10])

# No TLB: (levels+1) memory accesses.
assert M.emat_no_tlb(80, 1) == 160 and M.emat_no_tlb(80, 2) == 240

# TLB hit/miss costs and EMAT examples.
assert M.emat_tlb(10, 50, 1.0) == 60                    # all hits: 10 + 50
close(M.emat_tlb(10, 50, 0.9), 65)                      # IT 2008 example
close(M.emat_tlb(10, 80, 0.6), 122)                     # GATE 2014 example
close(M.emat_tlb(10, 40, 0.75), 60)                     # self-test in the lesson
assert M.emat_tlb(5, 100, 1.0, levels=2) == 105
assert M.emat_tlb(5, 100, 0.0, levels=2) == 5 + 3 * 100  # pure miss: tlb + 3 accesses
# Hardware vs software managed miss.
assert 5 + 3 * 100 == 305 and 305 + 400 == 705

# Tag bits.
assert M.tlb_tag_bits(32, 12, 128, ways=4) == 15         # GATE 2006 example
assert M.tlb_tag_bits(40, 13, 128, ways=4) == 22         # GATE 2015 example
assert M.tlb_tag_bits(16, 9, 16, ways=1) == 3            # GATE 1999 example
assert M.tlb_tag_bits(32, 12, 64, ways=64) == 20         # fully associative: whole VPN
assert M.tlb_tag_bits(32, 12, 64, ways=2) == 15          # practice q04

# EMAT with page faults.
close(M.emat_fault(20, 10_000_000, 1e-6), 30, 1e-4)      # GATE 2011 example
close(M.emat_fault(1, 10_000, 1e-4), 1.9999)             # GATE 2000 example (µs)
close(M.emat_fault(50, 5_000_000, 1e-5), 100, 1e-3)      # practice q03
close(M.emat_fault(100, 10_000_000, 1e-4), 1100, 1e-2)   # practice q10 (dirty folded in)
# Dirty-page fault cost: 8 ms + 0.25 x 8 ms = 10 ms.
close(M.emat_tlb_fault_dirty(20, 100, 0.95, 0.10, 0.20, 5000, 5000), 155)  # GATE 2020

# Fault rate from measurements.
close(M.fault_rate_from_emat(100, 10_000_000, 200), 100 / (10_000_000 - 100))  # GATE 2018
close(M.fault_rate_from_emat(100, 10_000_000, 200), 1.0001e-5, 1e-8)          # practice q09
# IT 2007 quadratic: 300 p^2 + 99 p - 2 = 0.
p_it07 = (-99 + math.sqrt(99**2 + 4 * 300 * 2)) / 600
close(p_it07, 0.0191, 1e-3)
assert 0 <= p_it07 <= 1

# Multilevel + cache (GATE 2003): translation + data.
close(M.emat_cache_tlb(1, 1, 10, 0.96, 0.90, levels=2), 3.7)
close(0.96 * 2.9 + 0.04 * 22.9, 3.7)
# Per-instruction time (GATE 2004): access = 0.9*150 + 0.1*300 = 165.
close(0.9 * 150 + 0.1 * 2 * 150, 165)
assert M.emat_instruction(100, 2, 165, 8_000_000, 1e-4) == 1230

# TLB reach and size.
assert M.tlb_reach_bytes(128, 8192) == 2**20                      # GATE 2019: 1 MB of pages
assert M.tlb_reach_bytes(128, 8192) // 4 == 262144 == 256 * 2**10  # word-addressable: 4 B words
assert M.tlb_reach_bytes(64, 16 * 1024) == 2**20                  # 1 MB, practice ex
assert 2**20 // 8 == 131072 == 2**17                              # words
assert M.tlb_reach_bytes(256, 16 * 1024) == 4 * 2**20              # practice q06: 4 MB
assert M.tlb_size_bytes(256, 4096, 36, 30, asid_bits=4) == 1536    # GATE 2026-2

# ── PYQ keys ─────────────────────────────────────────────────────────────────
def key(qid):
    return str(BANK[qid]["answer"]).strip()

assert M.tlb_tag_bits(16, 9, 16, 1) == 3 and key("cse-1999-b-67-b") == "3"
assert close(M.emat_fault(1, 10_000, 1e-4), 1.9999) and key("cse-2000-a-2-22") == "D"
assert close(M.emat_cache_tlb(1, 1, 10, 0.96, 0.90, levels=2), 3.7, 1e-9) and key("cse-2003-cs-78") == "D"
assert M.emat_instruction(100, 2, 165, 8_000_000, 1e-4) == 1230 and key("cse-2004-cs-47") == "D"
assert M.tlb_tag_bits(32, 12, 128, 4) == 15 and key("cse-2006-cs-62") == "C"
assert abs(M.emat_fault(20, 10_000_000, 1e-6) - 30) < 1e-4 and key("cse-2011-cs-20") == "B"
assert M.emat_tlb(10, 80, 0.6) == 122 and key("cse-2014-3-cs-33") == "122"
assert M.tlb_tag_bits(40, 13, 128, 4) == 22 and key("cse-2015-2-cs-25") == "22"
assert key("cse-2018-cs-10") == "B" and "(X - M) / (D - M)" in BANK["cse-2018-cs-10"]["options"][1]["t"]
assert key("cse-2019-cs-33") == "B"
assert abs(M.emat_tlb_fault_dirty(20, 100, 0.95, 0.10, 0.20, 5000, 5000) - 155) < 1e-9 and key("cse-2020-cs-53") == "154.5 to 155.5"  # official range
# IT 2007: derived root ~0.0191; the paper's option A prints 0.194 (decimal misprint of 0.0194) —
# recorded in content/gate-notes/_errata/os.md; the stored key A is kept.
assert key("it-2007-cs-58") == "A" and 0.018 < p_it07 < 0.020
assert M.emat_tlb(10, 50, 0.9) == 65 and key("it-2008-it-16") == "C"
assert key("cse-2022-cs-28") == "C"  # "inverted page table access time always the same" is false
assert key("cse-2026-1-cs-44") == "B, C"
assert M.tlb_size_bytes(256, 4096, 36, 30, asid_bits=4) == 1536 and "1536" in key("cse-2026-2-cs-44")

# ── Practice answers ─────────────────────────────────────────────────────────
P = PRACTICE
assert P["nx-os-05-04-q01"]["answer"] == "C"
assert close(M.emat_tlb(20, 100, 0.8), float(P["nx-os-05-04-q02"]["answer"]))
assert round(M.emat_fault(50, 5_000_000, 1e-5)) == P["nx-os-05-04-q03"]["answer"] == 100
assert M.tlb_tag_bits(32, 12, 64, 2) == 15 and P["nx-os-05-04-q04"]["answer"] == "B"
assert P["nx-os-05-04-q05"]["answer"] == "B"
assert M.tlb_reach_bytes(256, 16 * 1024) == P["nx-os-05-04-q06"]["answer"] * 2**20 == 4 * 2**20
assert P["nx-os-05-04-q07"]["answer"] == ["A", "B", "D"]
assert close(M.emat_tlb(5, 50, 0.9, levels=2), float(P["nx-os-05-04-q08"]["answer"])) and P["nx-os-05-04-q08"]["answer"] == 65
assert abs(M.fault_rate_from_emat(100, 10_000_000, 200) - 1e-5) < 1e-8 and P["nx-os-05-04-q09"]["answer"] == "A"
assert round(M.emat_fault(100, 10_000_000, 1e-4)) == P["nx-os-05-04-q10"]["answer"] == 1100
assert P["nx-os-05-04-q11"]["answer"] == "B"
assert M.emat_no_tlb(80, 2) == P["nx-os-05-04-q12"]["answer"] == 240

# Every one of this lesson's practice questions names the blocks it tests.
for q in P.values():
    if q["id"].startswith("nx-os-05-04-"):
        assert q["blocks"], q["id"]

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())

print("ch5_l04_tlb: ok")
