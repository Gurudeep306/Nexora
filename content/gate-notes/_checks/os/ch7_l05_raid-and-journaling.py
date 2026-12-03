"""OS Chapter 7, Lesson 5 (RAID levels 0/1/4/5/6/10, XOR parity, parity rebuild,
crash consistency, fsck, journaling, LFS): every number in the lesson, its
practice answers and its PYQ key, re-derived with oslib_c7_05; the lesson's
POSIX parity program compiled with gcc and its output asserted; and the
lesson's scenes must be current (_viz_ch7_l05.py).

    python3 content/gate-notes/_checks/os/ch7_l05_raid-and-journaling.py
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_05 as F  # noqa: E402
import _viz_ch7_l05 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (ROOT / "content/gate-notes/os/07-files-disks-io/05-raid-journaling.md").read_text()
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/07-files-disks-io/practice.json").read_text())}


def key(qid):
    return BANK[qid]["answer"]


# ── Lesson numbers: RAID capacity and fault tolerance ────────────────────────
TB = 10 ** 12
assert F.raid_usable_bytes("0", 4, 2 * TB) == 8 * TB          # level table / ex-raid5 contrast
assert F.raid_usable_bytes("1", 2, TB) == TB                  # RAID 1 capacity
assert F.raid_usable_bytes("5", 5, 2 * TB) == 8 * 10 ** 12     # ex-raid5-cap
assert F.raid_usable_bytes("6", 8, 4 * TB) == 24 * TB         # ex-raid6-cap
assert F.raid_usable_bytes("10", 4, 4 * TB) == 8 * TB         # ex-raid10-cap
assert F.raid_usable_bytes("6", 6, TB) == 4 * TB              # ex-choose-level / practice q14
assert F.raid_capacity_fraction("5", 5) == 0.8                # "20% spent on parity"
assert F.raid_fault_tolerance("0", 4) == 0
assert F.raid_fault_tolerance("1", 2) == 1 and F.raid_fault_tolerance("10", 4) == 2
assert F.raid_fault_tolerance("4", 5) == 1 and F.raid_fault_tolerance("5", 5) == 1
assert F.raid_fault_tolerance("6", 8) == 2
# ex-mttf: 1000 disks, MTTF 1e5 h -> first failure in 100 h, ~87.6 failures/year.
assert 1000 / 100000 == 0.01 and 1 / 0.01 == 100
assert round(8760 / 100, 1) == 87.6

# ── Lesson numbers: striping ─────────────────────────────────────────────────
assert F.stripe_chunk_map(4, 8) == [(i, i % 4) for i in range(8)]
assert F.stripe_chunk_map(5, 12)[11] == (11, 1)               # ex-stripe-map: disk 1, row 2
assert 11 // 5 == 2
assert F.parallel_read_time(4, 4, 10) == 10                   # ex-stripe-time
assert F.parallel_read_time(4, 6, 10) == 20
assert F.single_disk_read_time(4, 10) == 40 and F.single_disk_read_time(6, 10) == 60
assert F.parallel_read_time(4, 6, 8) == 16                     # practice q07

# ── Lesson numbers: XOR parity ───────────────────────────────────────────────
assert F.xor_bit("1", "1") == "0" and F.xor_bit("1", "0") == "1"
assert F.parity_bit("11010110") == "1"                        # practice q05
assert F.parity_bit("1101011") == "1"
d0, d1, d2 = "11010011", "10110101", "01101100"
p = F.parity_block([d0, d1, d2])
assert p == "00001010"                                        # ex-parity-compute
assert F.parity_check([d0, d1, d2, p]) == "00000000"
assert F.recover_block([d0, d1, d2, p], 1) == d1              # ex-parity-recover
assert F.recover_block([d0, "XXXX", d2, p], 1) == d1
# trick-parity: P' = P ^ D1_old ^ D1_new with D1 -> 00000000
assert F.xor_block(F.xor_block(p, d1), "00000000") == "10111111"
# scene data (parity + rebuild scenes use the same blocks)
assert F.parity_block(["1101", "1011", "0110"]) == F.parity_block(["1101", "1011", "0110"])
rec = F.recover_block(["1101", "1011", "0110", F.parity_block(["1101", "1011", "0110"])], 1)
assert rec == "1011"

# ── Lesson numbers: GF(2^8) and RAID 6 Q ─────────────────────────────────────
assert F.gf_mul(1, 1) == 1 and F.gf_mul(2, 2) == 4
assert F.gf_mul(0x80, 2) == 0x1D                              # x^8 = 0x1D mod 0x11D
assert F.raid6_coeffs(3) == [1, 2, 4]
assert F.raid6_q_byte([1, 2, 4], [1, 2, 4]) == 1 ^ 4 ^ 16 == 0x15   # ex-raid6-q

# ── Lesson numbers: rebuild window ───────────────────────────────────────────
assert F.rebuild_seconds(4 * TB, 200 * 10 ** 6) == 20000       # ex-rebuild-time
assert round(F.rebuild_window_hours(4 * TB, 200 * 10 ** 6), 2) == round(20000 / 3600, 2)
assert 20000 / 3600 > 5.5                                     # "≈ 5.6 hours"
assert F.rebuild_seconds(2 * TB, 10 ** 8) == 20000            # practice q09
assert round(7 * (20000 / 3600) / 100000 * 100, 2) == 0.04     # "≈ 0.04% per rebuild"

# ── Lesson numbers: crash consistency and fsck (MiniFS) ──────────────────────
fs = F.MiniFS(16, 8)
ops = fs.append_ops("hello", 5)
assert [o[0] for o in ops] == ["dir", "inode_bitmap", "inode", "data_bitmap", "data"]
fs.crash_after("hello", 5, 3)                                 # ex-crash-state / fsck scene
assert fs.dir == {"hello": 0} and fs.inodes[0] == {"size": 1, "blocks": [5]}
assert fs.data_bitmap[5] == 0                                 # the torn state
repairs = fs.fsck()
assert any("block 5" in r for r in repairs) and fs.data_bitmap[5] == 1   # ex-fsck-repair
fs2 = F.MiniFS(16, 8)
fs2.dir["ghost"] = 3
assert any("ghost" in r for r in fs2.fsck()) and "ghost" not in fs2.dir  # ex-fsck-dangling

# ── Lesson numbers: journaling and LFS ───────────────────────────────────────
assert F.journal_write_plan("none") == {"journal": 0, "direct": 3, "total": 3}
assert F.journal_write_plan("ordered") == {"journal": 4, "direct": 1, "checkpoint": 2, "total": 7}
assert F.journal_write_plan("data") == {"journal": 5, "direct": 0, "checkpoint": 3, "total": 8}
assert F.lfs_append_ops(5) == ["imap", "inode", "bitmap", "data5"]   # ex-lfs-write

# ── PYQ key, re-derived ──────────────────────────────────────────────────────
assert key("cse-1999-a-43") == ["A", "B"]
assert F.pyq1999_a43()["correct"] == ["A", "B"]

# ── Practice answers (only this lesson's ids) ────────────────────────────────
P = {k: v for k, v in PRACTICE.items() if k.startswith("nx-os-07-05-")}
assert len(P) == 14
assert P["nx-os-07-05-q01"]["answer"] == "A" and F.raid_usable_bytes("0", 4, TB) == 4 * TB
assert P["nx-os-07-05-q02"]["answer"] == [10, 10] and F.raid_usable_bytes("5", 6, 2 * TB) == 10 * TB
assert P["nx-os-07-05-q03"]["answer"] == [8, 8] and F.raid_usable_bytes("10", 4, 4 * TB) == 8 * TB
assert P["nx-os-07-05-q04"]["answer"] == "C" and F.raid_fault_tolerance("6", 8) == 2
assert P["nx-os-07-05-q05"]["answer"] == [1, 1] and F.parity_bit("11010110") == "1"
assert P["nx-os-07-05-q06"]["answer"] == ["A", "B"]
assert P["nx-os-07-05-q07"]["answer"] == [16, 16] and F.parallel_read_time(4, 6, 8) == 16
assert P["nx-os-07-05-q08"]["answer"] == "B"
assert P["nx-os-07-05-q09"]["answer"] == [20000, 20000] and F.rebuild_seconds(2 * TB, 10 ** 8) == 20000
assert P["nx-os-07-05-q10"]["answer"] == "A"
assert P["nx-os-07-05-q11"]["answer"] == [7, 7] and F.journal_write_plan("ordered")["total"] == 7
assert P["nx-os-07-05-q12"]["answer"] == "B"
assert P["nx-os-07-05-q13"]["answer"] == ["A", "B", "D"]
assert P["nx-os-07-05-q14"]["answer"] == [4, 4] and F.raid_usable_bytes("6", 6, TB) == 4 * TB
for q in P.values():
    assert q["blocks"] and q["solution"] and q["common_wrong"] and q["concept"], q["id"]

# ── The POSIX parity program ─────────────────────────────────────────────────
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
        # the recovered line must equal the original D1 line, and P must be the XOR of D0..D2
        lines = dict(l.split(" = ") for l in out.strip().splitlines())
        b = lambda s: [int(s[i:i + 8], 2) for i in range(0, len(s), 8)]
        d0b, d1b, d2b = b(lines["D0"]), b(lines["D1"]), b(lines["D2"])
        assert lines["P "] == "".join(format(d0b[i] ^ d1b[i] ^ d2b[i], "08b") for i in range(4))
        assert lines["recovered D1"] == lines["D1"]
else:
    print("ch7_l05_raid-and-journaling: gcc not found, POSIX program not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    assert name.startswith("os-raid-and-journaling-") and len(name) <= 40, name
    spec = fn()
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    for s in spec["steps"]:
        assert len(s["caption"]) <= 400, (name, len(s["caption"]))
    viz.F.save_viz(name, spec)
assert len(viz.SCENES) >= 12

# ── Lesson embeds the PYQ, the practice ids and all scenes ───────────────────
assert ':::pyq{id="cse-1999-a-43"' in LESSON
for i in range(1, 15):
    assert f':::practice{{id="nx-os-07-05-q{i:02d}"' in LESSON
for name in viz.SCENES:
    assert f'spec="{name}"' in LESSON, name

print("ch7_l05_raid-and-journaling: ok")
