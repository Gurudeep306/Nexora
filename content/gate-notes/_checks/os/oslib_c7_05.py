"""Reference library for OS Chapter 7, Lesson 5 (RAID levels 0/1/4/5/6/10 with
capacity and failure numericals, XOR parity computed bit by bit, crash
consistency, fsck, journaling and log-structured file systems).

Every number, table and trace the lesson shows is computed here, and the check
content/gate-notes/_checks/os/ch7_l05_raid-and-journaling.py re-derives them
(plus the PYQ key, the practice answers and the POSIX program's output).

    python3 content/gate-notes/_checks/os/oslib_c7_05.py        # self-test
"""
import json
import math
import pathlib
import sys
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
VIZ = ROOT / "content" / "gate-notes" / "os" / "viz"


def save_viz(name, spec):
    """Write a generated scene. Without --write, only check that the file on
    disk is current."""
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run this generator with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


def fmt(x):
    """Format a number the way the lesson prints it."""
    f = float(x)
    if f == int(f):
        return str(int(f))
    return f"{f:.4g}"


def ceil_div(a, b):
    return -(-a // b)


# ── RAID levels: capacity and fault tolerance ───────────────────────────────
RAID_LEVELS = ["0", "1", "4", "5", "6", "10"]


def raid_usable_bytes(level, n_disks, disk_bytes):
    """Usable (data) capacity of an array of n_disks equal disks.

    0: everything striped, no redundancy            -> n*d
    1: mirrored pairs                               -> d (n/2 pairs, each pair holds d)
    4, 5: one disk's worth of parity                -> (n-1)*d
    6: two disks' worth of parity                   -> (n-2)*d
    10: stripe of mirror pairs                      -> (n/2)*d
    """
    level = str(level)
    if level == "0":
        return n_disks * disk_bytes
    if level == "1":
        assert n_disks % 2 == 0
        return disk_bytes
    if level in ("4", "5"):
        return (n_disks - 1) * disk_bytes
    if level == "6":
        return (n_disks - 2) * disk_bytes
    if level == "10":
        assert n_disks % 2 == 0
        return (n_disks // 2) * disk_bytes
    raise ValueError(level)


def raid_capacity_fraction(level, n_disks):
    """Usable capacity as a fraction of raw capacity."""
    return raid_usable_bytes(level, n_disks, 1) / n_disks


def raid_fault_tolerance(level, n_disks):
    """How many simultaneous disk failures the array still serves all data.

    0: none. 1: one per mirror pair -> n/2. 4, 5: one. 6: two.
    10: one per mirror pair -> n/2 (worst case), typically quoted as 1-2.
    """
    level = str(level)
    if level == "0":
        return 0
    if level == "1":
        return n_disks // 2
    if level in ("4", "5"):
        return 1
    if level == "6":
        return 2
    if level == "10":
        return n_disks // 2
    raise ValueError(level)


def raid_parity_cost(level):
    """Disks (or disk-equivalents) spent on redundancy."""
    level = str(level)
    return {"0": 0, "1": "half", "4": 1, "5": 1, "6": 2, "10": "half"}[level]


# ── Striping ─────────────────────────────────────────────────────────────────
def stripe_chunk_map(n_disks, n_chunks):
    """Chunk i lives on disk i % n_disks (round-robin striping, RAID 0/5/10)."""
    return [(i, i % n_disks) for i in range(n_chunks)]


def parallel_read_time(n_disks, chunks_to_read, per_chunk_time):
    """Time to read `chunks_to_read` chunks from n_disks striped disks when the
    disks work in parallel: ceil(chunks/n_disks) rounds of per_chunk_time."""
    return ceil_div(chunks_to_read, n_disks) * per_chunk_time


def single_disk_read_time(chunks_to_read, per_chunk_time):
    """The same read on one disk: every chunk in sequence."""
    return chunks_to_read * per_chunk_time


# ── XOR parity, bit by bit ───────────────────────────────────────────────────
def xor_bit(a, b):
    assert a in "01" and b in "01"
    return "1" if a != b else "0"


def parity_bit(bits):
    """Parity bit of a bit string: XOR of all bits (odd number of 1s -> '1')."""
    assert set(bits) <= {"0", "1"}
    p = "0"
    for b in bits:
        p = xor_bit(p, b)
    return p


def xor_block(a, b):
    """Bitwise XOR of two equal-length bit strings."""
    assert len(a) == len(b) and set(a + b) <= {"0", "1"}
    return "".join(xor_bit(x, y) for x, y in zip(a, b))


def parity_block(blocks):
    """Parity block of a list of equal-length blocks: bitwise XOR of all of
    them. XOR of everything (data + parity) is the all-zero block."""
    assert blocks
    p = "0" * len(blocks[0])
    for b in blocks:
        p = xor_block(p, b)
    return p


def recover_block(blocks_with_one_missing, missing_index):
    """Recover the lost block: XOR of all surviving blocks (parity included).
    blocks_with_one_missing[missing_index] is ignored."""
    survivors = [b for i, b in enumerate(blocks_with_one_missing) if i != missing_index]
    return parity_block(survivors)


def parity_check(blocks):
    """XOR of all blocks including parity: all zeros iff consistent."""
    return parity_block(blocks)


# ── GF(2^8) for RAID 6's Q parity (Reed-Solomon style) ──────────────────────
GF_POLY = 0x11D


def gf_mul(a, b):
    """Multiply in GF(2^8) modulo the polynomial x^8+x^4+x^3+x^2+1 (0x11D)."""
    r = 0
    for _ in range(8):
        if b & 1:
            r ^= a
        b >>= 1
        a <<= 1
        if a & 0x100:
            a ^= GF_POLY
    return r & 0xFF


def raid6_q_byte(data_bytes, coeffs):
    """One Q-parity byte: Q = XOR of coeffs[i]*D_i in GF(2^8), with
    coeffs[i] = 2^i (g^i) — the classic Reed-Solomon choice."""
    assert len(data_bytes) == len(coeffs)
    q = 0
    for d, c in zip(data_bytes, coeffs):
        q ^= gf_mul(d, c)
    return q


def raid6_coeffs(n):
    """Coefficients g^0, g^1, ..., g^(n-1) in GF(2^8) with g = 2."""
    out, g = [], 1
    for _ in range(n):
        out.append(g)
        g = gf_mul(g, 2)
    return out


# ── Rebuild after a failure ──────────────────────────────────────────────────
def rebuild_seconds(disk_bytes, rate_bytes_per_sec):
    """Time to rebuild a failed disk's whole contents onto a replacement at a
    sustained rebuild rate."""
    return disk_bytes / rate_bytes_per_sec


def rebuild_window_hours(disk_bytes, rate_bytes_per_sec):
    return rebuild_seconds(disk_bytes, rate_bytes_per_sec) / 3600.0


# ── Crash consistency: a tiny file system to crash and repair ────────────────
class MiniFS:
    """A tiny file system with the classic on-disk structures, so a crash can
    be simulated by applying only the first k writes of an operation.

    Structures: a directory (name -> inode), an inode bitmap, an inode table
    (each inode: size in blocks + list of data blocks) and a data bitmap.
    Appending one block to a file writes, in order: the directory entry (if
    the file is new), the inode bitmap, the inode, the data bitmap, the data
    block.
    """

    def __init__(self, n_blocks, n_inodes):
        self.n_blocks = n_blocks
        self.n_inodes = n_inodes
        self.dir = {}                       # name -> inode number
        self.inode_bitmap = [0] * n_inodes  # 1 = inode allocated
        self.data_bitmap = [0] * n_blocks   # 1 = block allocated
        self.inodes = [None] * n_inodes     # None or {"size": int, "blocks": [int]}

    def append_ops(self, name, data_block):
        """The ordered list of writes appending `data_block` to file `name`
        (creating it if needed). Each op is (structure, key, value)."""
        ops = []
        if name not in self.dir:
            ino = self.inode_bitmap.index(0)
            ops.append(("dir", name, ino))
            ops.append(("inode_bitmap", ino, 1))
            ops.append(("inode", ino, {"size": 1, "blocks": [data_block]}))
        else:
            ino = self.dir[name]
            ops.append(("inode", ino, {"size": self.inodes[ino]["size"] + 1,
                                       "blocks": self.inodes[ino]["blocks"] + [data_block]}))
        ops.append(("data_bitmap", data_block, 1))
        ops.append(("data", data_block, "DATA"))
        return ops

    def apply(self, ops):
        for struct, key, val in ops:
            if struct == "dir":
                self.dir[key] = val
            elif struct == "inode_bitmap":
                self.inode_bitmap[key] = val
            elif struct == "data_bitmap":
                self.data_bitmap[key] = val
            elif struct == "inode":
                self.inodes[key] = val
            elif struct == "data":
                pass  # data blocks are not modelled beyond the bitmap

    def crash_after(self, name, data_block, k):
        """Run the append but 'crash' after the first k writes."""
        self.apply(self.append_ops(name, data_block)[:k])

    def fsck(self):
        """Scan every structure and repair inconsistencies, trusting the inode
        table as the source of truth. Returns the list of repairs made."""
        repairs = []
        used_blocks = set()
        for ino, node in enumerate(self.inodes):
            if node is None:
                if self.inode_bitmap[ino]:
                    self.inode_bitmap[ino] = 0
                    repairs.append(f"inode {ino} marked allocated but empty: freed")
                continue
            if not self.inode_bitmap[ino]:
                self.inode_bitmap[ino] = 1
                repairs.append(f"inode {ino} in use but bitmap said free: bitmap set")
            for b in node["blocks"]:
                used_blocks.add(b)
                if not self.data_bitmap[b]:
                    self.data_bitmap[b] = 1
                    repairs.append(f"inode {ino} uses block {b} but bitmap said free: bitmap set")
        for b in range(self.n_blocks):
            if self.data_bitmap[b] and b not in used_blocks:
                self.data_bitmap[b] = 0
                repairs.append(f"block {b} marked used but no inode references it: freed")
        for name, ino in list(self.dir.items()):
            if ino >= self.n_inodes or self.inodes[ino] is None:
                del self.dir[name]
                repairs.append(f"directory entry '{name}' points at unallocated inode {ino}: removed")
        return repairs


def journal_write_plan(mode):
    """Writes needed to append one data block to a file, by journaling mode.

    mode="none":     write inode, data bitmap, data block directly — 3 writes,
                     a crash between them leaves the disk inconsistent.
    mode="ordered":  write the DATA block first (1 write), then to the journal
                     TxB + inode + bitmap + TxE (4 writes), then checkpoint the
                     metadata to its final place (2 writes) — 7 in all, but a
                     crash only ever loses uncommitted journal data.
    mode="data":     journal everything: TxB + inode + bitmap + data + TxE
                     (5 writes), then checkpoint inode + bitmap + data
                     (3 writes) — 8 in all; even the data is never torn.
    """
    if mode == "none":
        return {"journal": 0, "direct": 3, "total": 3}
    if mode == "ordered":
        return {"journal": 4, "direct": 1, "checkpoint": 2, "total": 7}
    if mode == "data":
        return {"journal": 5, "direct": 0, "checkpoint": 3, "total": 8}
    raise ValueError(mode)


def crash_safe_modes():
    return ["ordered", "data"]


# ── Log-structured file system (brief) ───────────────────────────────────────
def lfs_append_ops(data_block):
    """In an LFS every write appends a fresh copy of everything it touches to
    the log: the inode-map entry, the inode, the (data) bitmap and the data
    block itself — 4 log blocks per appended data block."""
    return ["imap", "inode", "bitmap", f"data{data_block}"]


# ── PYQ re-derivation ────────────────────────────────────────────────────────
def pyq1999_a43():
    """cse-1999-a-43 (MSQ): 'RAID configurations of disks are used to provide
    …' — correct: A fault-tolerance, B high speed. Redundancy (mirroring /
    parity) survives disk failures; striping + parallel I/O raises speed.
    Data density PER DISK is unchanged (usable density actually drops), so C
    is wrong and D is wrong."""
    return {"correct": ["A", "B"],
            "why": {"A": "mirroring/parity survive disk failure",
                    "B": "striping reads/writes several disks in parallel",
                    "C": "per-disk density is a hardware property; RAID lowers usable capacity",
                    "D": "A and B are both provided"}}


if __name__ == "__main__":
    TB = 2 * 10 ** 12  # 2 TB
    # Capacity numericals used in the lesson.
    assert raid_usable_bytes("0", 4, TB) == 8 * 10 ** 12
    assert raid_usable_bytes("1", 2, TB) == TB
    assert raid_usable_bytes("4", 5, TB) == 8 * 10 ** 12
    assert raid_usable_bytes("5", 5, TB) == 8 * 10 ** 12
    assert raid_usable_bytes("6", 8, 4 * 10 ** 12) == 24 * 10 ** 12
    assert raid_usable_bytes("10", 4, 4 * 10 ** 12) == 8 * 10 ** 12
    assert raid_capacity_fraction("5", 5) == 0.8
    assert raid_capacity_fraction("6", 6) == 4 / 6
    # Fault tolerance.
    assert raid_fault_tolerance("0", 4) == 0
    assert raid_fault_tolerance("1", 2) == 1 and raid_fault_tolerance("1", 4) == 2
    assert raid_fault_tolerance("4", 5) == 1 and raid_fault_tolerance("5", 5) == 1
    assert raid_fault_tolerance("6", 8) == 2
    assert raid_fault_tolerance("10", 4) == 2
    # Striping.
    assert stripe_chunk_map(4, 8) == [(0, 0), (1, 1), (2, 2), (3, 3),
                                      (4, 0), (5, 1), (6, 2), (7, 3)]
    assert parallel_read_time(4, 4, 10) == 10 and single_disk_read_time(4, 10) == 40
    assert parallel_read_time(4, 5, 10) == 20
    # XOR parity, bit by bit.
    assert xor_bit("1", "0") == "1" and xor_bit("1", "1") == "0"
    assert parity_bit("1101011") == "1"          # five 1s -> odd -> 1
    assert parity_bit("11010110") == "1"         # five 1s -> odd -> 1
    assert parity_bit("1101") == "1"             # three 1s -> odd -> 1
    assert parity_bit("1100") == "0"             # two 1s -> even -> 0
    assert parity_bit("") == "0"
    blocks = ["1100", "1010", "0110"]
    p = parity_block(blocks)
    assert p == xor_block(xor_block(blocks[0], blocks[1]), blocks[2])
    assert parity_check(blocks + [p]) == "0000"
    assert recover_block(blocks + [p], 1) == blocks[1]
    assert recover_block(blocks + [p], 3) == p
    # GF(2^8): known identities.
    assert gf_mul(1, 1) == 1 and gf_mul(2, 2) == 4 and gf_mul(0x57, 0x83) == 0x31
    assert gf_mul(0x80, 2) == 0x1D               # x^7 * x = x^8 = 0x1D mod 0x11D
    assert gf_mul(0x53, 0xCA) == 0x8F
    assert raid6_coeffs(4) == [1, 2, 4, 8]
    assert raid6_q_byte([1, 1, 0, 0], raid6_coeffs(4)) == 1 ^ 2
    # Rebuild.
    assert rebuild_seconds(4 * 10 ** 12, 200 * 10 ** 6) == 20000
    assert math.isclose(rebuild_window_hours(4 * 10 ** 12, 200 * 10 ** 6), 20000 / 3600)
    # MiniFS crash + fsck.
    fs = MiniFS(16, 8)
    ops = fs.append_ops("hello", 5)
    assert [o[0] for o in ops] == ["dir", "inode_bitmap", "inode", "data_bitmap", "data"]
    fs.crash_after("hello", 5, 3)   # dir, inode bitmap, inode written; bitmap+data not
    assert fs.dir == {"hello": 0} and fs.inode_bitmap[0] == 1
    assert fs.inodes[0] == {"size": 1, "blocks": [5]} and fs.data_bitmap[5] == 0
    repairs = fs.fsck()
    assert any("block 5" in r for r in repairs) and fs.data_bitmap[5] == 1
    fs2 = MiniFS(16, 8)
    fs2.crash_after("hello", 5, 4)  # data bitmap written, data block write lost
    assert fs2.data_bitmap[5] == 1 and fs2.inodes[0]["blocks"] == [5]
    assert fs2.fsck() == []          # consistent already: bitmap matches inode
    fs3 = MiniFS(16, 8)
    fs3.dir["ghost"] = 3             # dangling directory entry
    assert any("ghost" in r for r in fs3.fsck()) and "ghost" not in fs3.dir
    # Journaling write plans.
    assert journal_write_plan("none") == {"journal": 0, "direct": 3, "total": 3}
    assert journal_write_plan("ordered")["total"] == 7
    assert journal_write_plan("data")["total"] == 8
    # LFS.
    assert lfs_append_ops(9) == ["imap", "inode", "bitmap", "data9"]
    # PYQ key.
    assert pyq1999_a43()["correct"] == ["A", "B"]
    print("oslib_c7_05: ok")
