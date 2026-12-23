"""OS Chapter 7, Lesson 2 (file allocation: contiguous, linked, indexed and
inodes; free-space management): every number in the lesson, its practice
answers and its PYQ keys, re-derived with oslib_c7_02; the lesson's POSIX
program compiled with gcc and its output asserted; and the lesson's scenes
must be current (_viz_ch7_l02.py).

    python3 content/gate-notes/_checks/os/ch7_l02_file-allocation.py
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_02 as F  # noqa: E402
import _viz_ch7_l02 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (ROOT / "content/gate-notes/os/07-files-disks-io/02-file-allocation.md").read_text()
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/07-files-disks-io/practice.json").read_text())}


def key(qid):
    return BANK[qid]["answer"]


# ── Lesson numbers: contiguous ───────────────────────────────────────────────
d = F.ContiguousDisk(20)
assert (d.allocate("A", 4), d.allocate("B", 6), d.allocate("C", 5),
        d.allocate("D", 2), d.allocate("E", 3)) == (0, 4, 10, 15, 17)
d.blocks[4:10] = [None] * 6
d.blocks[15:17] = [None] * 2
assert d.free_space() == 8 and d.largest_free_run() == 6
assert d.external_fragmentation() == 2                     # ex-contig-2
assert F.contiguous_accesses(500) == 1                     # practice q03
assert F.contiguous_insert_accesses(10, 5) == 11           # ex-contig-3
assert F.contiguous_insert_accesses(50, 20) == 61          # practice q13

# ── Lesson numbers: linked and FAT ───────────────────────────────────────────
ld = F.LinkedDisk(50)
assert ld.chain(ld.allocate_chain("f", 5, [7, 3, 19, 42, 8])) == [7, 3, 19, 42, 8]
assert F.linked_accesses_to_block(4) == 5                  # ex-linked-1
assert F.linked_accesses_to_block(99) == 100               # practice q04
assert F.linked_insert_accesses(50) == 52                  # PYQ 2022 n_B
assert F.linked_internal_fragmentation(2 ** 20, 2 ** 16, 4) == 65468   # ex-linked-2 / PYQ 2025
assert F.linked_internal_fragmentation(1000, 512, 4) == 16            # practice q16
fat = {0: 5, 5: 9, 9: -1, 2: 4, 4: -1}
assert F.fat_chain(fat, 0) == [0, 5, 9]                    # ex-fat-1
assert F.fat_max_file_bytes(8 * 10 ** 6, 10 ** 3, 4) == 7_968_000      # practice q06

# ── Lesson numbers: indexed ──────────────────────────────────────────────────
assert F.addrs_per_block(1024, 4) == 256                   # everywhere
assert F.indexed_max_blocks(1, 1024, 4) == 256             # ex-indexed-1
assert F.indexed_max_blocks(2, 512, 4) == 256              # practice q08: 2*128 blocks
assert 256 * 512 == 131072                                 # practice q08 answer
assert F.indexed_max_blocks(1, 512, 4) ** 2 * 512 == 8_388_608 // 1  # ex-indexed-2: 128^2*512
assert F.indexed_accesses(1) == 2 and F.indexed_accesses(2) == 3

# ── Lesson numbers: inode ────────────────────────────────────────────────────
assert F.inode_accesses(300, 10, 256) == 3                 # ex-inode-1 / practice q11
assert F.inode_accesses(9, 10, 256) == 1
assert F.inode_accesses(10, 10, 256) == 2
assert F.inode_accesses(10 + 256, 10, 256) == 3
assert F.inode_accesses(10 + 256 + 256 ** 2, 10, 256) == 4
assert F.inode_max_blocks(8, 1, 0, 0, 256) == 264          # ex-inode-2 / practice q09
assert 264 * 1024 == 270336 and 270336 // 1024 == 264      # 264 KiB
assert F.inode_max_blocks(10, 1, 1, 0, 256) == 65802       # ex-inode-3 / practice q10
assert 65802 * 1024 == 67381248

# ── Lesson numbers: free space ───────────────────────────────────────────────
assert F.bitmap_bits(2000) == 2000
assert F.free_list_bits(100, 16) == 1600                  # practice q14
assert F.free_list_smaller(100, 16, 2000)                 # 1600 < 2000
assert not F.free_list_smaller(5, 3, 13) and F.free_list_smaller(4, 3, 13)
assert F.free_list_blocks(8 * 2 ** 30, 4096, 8) == 4105    # practice q15
assert F.grouping_counts(100, 100) == 2                   # ex-free-2
assert F.counting_pairs(20) == 40                          # ex-free-2

# ── PYQ keys, re-derived ─────────────────────────────────────────────────────
assert key("cse-1998-b-77-a") == "F·D < 13 (in general F·D < B for B blocks)"
p = F.pyq2004_cs49()
assert key("cse-2004-cs-49") == "C" and p["blocks"] == 16843018 and p["bytes"] == 17247250432
assert 2 ** 34 <= p["bytes"] < 2 ** 35
assert key("cse-2002-a-47") == "C"                         # block size + #index blocks + address size
assert key("cse-2003-cs-25") == "A"                        # throughput up, utilisation down
assert key("cse-2008-cs-20") == "D"                        # Unix: extension of indexed
p = F.pyq2012_cs41()
assert key("cse-2012-cs-41") == "B" and p["blocks"] == 280 and p["bytes"] == 35840  # 35 KB
p = F.pyq2014_2_cs20()
ans14 = key("cse-2014-2-cs-20")
assert ans14 == "99.55 to 99.65" and p["in_1e6"] == 99.6
assert key("cse-2017-2-cs-8") == "D"                       # linked + indexed: no external fragmentation
p = F.pyq2019_cs42()
assert key("cse-2019-cs-42") == "3.7 to 3.8 or 4.0 to 4.1" and p["blocks"] == 1049612 and round(p["gb"], 1) == 4.0
p = F.pyq2022_cs53()
assert key("cse-2022-cs-53") == "153 to 153" and (p["n_A"], p["n_B"], p["sum"]) == (101, 52, 153)
p = F.pyq2025_1_cs41()
assert key("cse-2025-1-cs-41") == "65468 to 65468" and p["frag"] == 65468 and p["blocks"] == 17
p = F.pyq2026_2_cs43()
assert key("cse-2026-2-cs-43") == "16417 to 16417" and p["list_blocks"] == 16417
p = F.pyq_it2004_it67()
assert key("it-2004-it-67") == "B" and p["blocks"] == 2113674 and round(p["gb"], 1) == 2.0
p = F.pyq_it2005_cs63()
assert key("it-2005-cs-63") == "C" and (p["b100"], p["b200"]) == (35600, 35400)

# ── Practice answers ─────────────────────────────────────────────────────────
P = {k: v for k, v in PRACTICE.items() if k.startswith("nx-os-07-02-")}
assert len(P) == 16
assert P["nx-os-07-02-q01"]["answer"] == "B"
assert P["nx-os-07-02-q02"]["answer"] == "C"
assert P["nx-os-07-02-q03"]["answer"] == [1, 1] and F.contiguous_accesses(500) == 1
assert P["nx-os-07-02-q04"]["answer"] == [100, 100] and F.linked_accesses_to_block(99) == 100
assert P["nx-os-07-02-q05"]["answer"] == "B"
assert P["nx-os-07-02-q06"]["answer"] == [7968, 7968] and F.fat_max_file_bytes(8 * 10 ** 6, 10 ** 3, 4) == 7968000
assert P["nx-os-07-02-q07"]["answer"] == "C"
assert P["nx-os-07-02-q08"]["answer"] == [131072, 131072] and F.indexed_max_blocks(2, 512, 4) * 512 == 131072
assert P["nx-os-07-02-q09"]["answer"] == "B" and F.inode_max_blocks(8, 1, 0, 0, 256) * 1024 == 270336
assert P["nx-os-07-02-q10"]["answer"] == [67381248, 67381248] and F.inode_max_blocks(10, 1, 1, 0, 256) * 1024 == 67381248
assert P["nx-os-07-02-q11"]["answer"] == [3, 3] and F.inode_accesses(300, 10, 256) == 3
assert P["nx-os-07-02-q12"]["answer"] == ["D"]
assert P["nx-os-07-02-q13"]["answer"] == [61, 61] and F.contiguous_insert_accesses(50, 20) == 61
assert P["nx-os-07-02-q14"]["answer"] == [1600, 1600] and min(F.bitmap_bits(2000), F.free_list_bits(100, 16)) == 1600
assert P["nx-os-07-02-q15"]["answer"] == [4105, 4105] and F.free_list_blocks(8 * 2 ** 30, 4096, 8) == 4105
assert P["nx-os-07-02-q16"]["answer"] == [16, 16] and F.linked_internal_fragmentation(1000, 512, 4) == 16
for q in P.values():
    assert q["blocks"] and q["solution"] and q["common_wrong"] and q["concept"], q["id"]

# ── The POSIX program ───────────────────────────────────────────────────────
blocks = re.findall(r"```c\n(.*?)```", LESSON, re.S)
outputs = re.findall(r"```text\n(.*?)```", LESSON, re.S)
assert len(blocks) == 1 and len(outputs) == 1, (len(blocks), len(outputs))
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as td:
        spath = pathlib.Path(td, "prog.c")
        exe = pathlib.Path(td, "prog")
        spath.write_text(blocks[0])
        subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(spath)], check=True)
        out = subprocess.run([str(exe)], cwd=td, check=True, capture_output=True, text=True).stdout
        assert out == outputs[0], (out, outputs[0])
else:
    print("ch7_l02_file-allocation: gcc not found, POSIX program not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    assert name.startswith("os-file-allocation-") and len(name) <= 40, name
    spec = fn()
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    viz.F.save_viz(name, spec)

print("ch7_l02_file-allocation: ok")
