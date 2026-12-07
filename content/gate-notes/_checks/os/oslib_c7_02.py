"""Reference library for OS Chapter 7, Lesson 2 (file allocation: contiguous,
linked, indexed and inodes, and free-space management).

Every number, table and trace the lesson shows is computed here, and the check
content/gate-notes/_checks/os/ch7_l02_file-allocation.py re-derives them
(plus the PYQ keys and the practice answers) from this file.

    python3 content/gate-notes/_checks/os/oslib_c7_02.py        # self-test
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


# ── Block geometry ───────────────────────────────────────────────────────────
def addrs_per_block(block_bytes, addr_bytes):
    """How many disk-block addresses fit in one block."""
    return block_bytes // addr_bytes


# ── Contiguous allocation ────────────────────────────────────────────────────
class ContiguousDisk:
    """A row of blocks; contiguous allocation places a file in one run.

    blocks: list of None (free) or file id. Placement is first fit.
    """

    def __init__(self, n_blocks):
        self.blocks = [None] * n_blocks

    def allocate(self, fid, size):
        """First-fit placement. Returns the start block or None when no run
        of `size` free blocks exists (external fragmentation)."""
        run = 0
        for i, b in enumerate(self.blocks):
            run = run + 1 if b is None else 0
            if run == size:
                start = i - size + 1
                for j in range(start, start + size):
                    self.blocks[j] = fid
                return start
        return None

    def free_space(self):
        return sum(1 for b in self.blocks if b is None)

    def largest_free_run(self):
        best = run = 0
        for b in self.blocks:
            run = run + 1 if b is None else 0
            best = max(best, run)
        return best

    def external_fragmentation(self):
        """Free blocks that are not part of the largest free run — space a
        contiguous file of that size could not use."""
        return self.free_space() - self.largest_free_run()


def contiguous_accesses(block_index):
    """Disk reads to reach the k-th block of a contiguously allocated file
    (FCB/inode already in memory): the file's start block is in the FCB, so
    block k is at start + k — exactly ONE disk access, for any k."""
    assert block_index >= 0
    return 1


def contiguous_insert_accesses(n_blocks, pos):
    """Insert one new block at position `pos` (0-based: the new block becomes
    block number `pos`) of a contiguous file of n_blocks, with enough free
    space at the end and the FCB in memory. Blocks pos..n-1 shift up by one.

    Cost: read each shifted block, write it one slot higher, then write the
    new block: 2*(n - pos) + 1 accesses.
    """
    shifted = n_blocks - pos
    return 2 * shifted + 1


# ── Linked allocation ────────────────────────────────────────────────────────
class LinkedDisk:
    """Scattered blocks; each data block carries a pointer to the next.

    next_of: dict block -> next block (last block points to None).
    """

    def __init__(self, n_blocks):
        self.n = n_blocks
        self.next_of = {}
        self.used = set()

    def allocate_chain(self, fid, size, free_blocks):
        """Take `size` free blocks (given in the order taken) and link them
        in order. Returns the head block."""
        assert len(free_blocks) >= size
        taken = free_blocks[:size]
        for a, b in zip(taken, taken[1:]):
            self.next_of[a] = b
        self.next_of[taken[-1]] = None
        self.used.update(taken)
        return taken[0]

    def chain(self, head):
        out, cur = [], head
        while cur is not None:
            out.append(cur)
            cur = self.next_of.get(cur)
        return out


def linked_accesses_to_block(k):
    """Disk reads to REACH (read) the k-th data block (0-based) of a linked
    file: you must read blocks 0..k-1 to learn each next pointer, then read
    block k itself — k+1 accesses. Random access is O(k)."""
    assert k >= 0
    return k + 1


def linked_insert_accesses(pos):
    """Insert a new block after the pos-th block (0-based, pos blocks already
    read to arrive there) of a linked file: read pos blocks to reach the
    predecessor, write the predecessor (new pointer), write the new block:
    pos + 2 accesses. O(pos) — no shifting, ever."""
    assert pos >= 0
    return pos + 2


def linked_internal_fragmentation(file_bytes, block_bytes, ptr_bytes):
    """Space wasted inside the allocated blocks of a linked file: each block
    keeps ptr_bytes for the pointer, and the last block is only partly used.
    The pointer overhead itself is bookkeeping, not fragmentation."""
    usable = block_bytes - ptr_bytes
    n_blocks = ceil_div(file_bytes, usable)
    return n_blocks * usable - file_bytes


# ── FAT (linked allocation with the pointers in one table) ───────────────────
def fat_chain(fat, start, k=None):
    """Follow a FAT chain from `start`. With k=None return the whole chain,
    else the k-th entry (0-based)."""
    out = []
    cur = start
    while cur not in (None, -1) and (k is None or len(out) <= k):
        out.append(cur)
        if k is not None and len(out) == k + 1:
            return cur
        cur = fat.get(cur, -1)
    return out if k is None else None


def fat_max_file_bytes(disk_bytes, block_bytes, fat_entry_bytes):
    """GATE 2014-2: the FAT itself lives on the disk, one entry per block, so
    the largest file is the disk minus the FAT's own blocks:
    disk_bytes - (disk_bytes / block_bytes) * fat_entry_bytes."""
    n_blocks = disk_bytes // block_bytes
    return disk_bytes - n_blocks * fat_entry_bytes


# ── Indexed allocation ───────────────────────────────────────────────────────
def indexed_max_blocks(n_index_blocks, block_bytes, addr_bytes):
    """One index block holds block_bytes/addr_bytes addresses, so n index
    blocks address n * (block_bytes/addr_bytes) data blocks. (GATE 2002: the
    max file size depends on the block size, the NUMBER of index blocks and
    the address size — all three.)"""
    return n_index_blocks * addrs_per_block(block_bytes, addr_bytes)


def indexed_accesses(levels=1):
    """Disk reads for one data access with the index on disk: one read per
    index level, then the data block. (Index in memory: just 1.)"""
    return levels + 1


# ── Unix inode: direct + single/double/triple indirect ───────────────────────
def inode_max_blocks(n_direct, n_single, n_double, n_triple, apb):
    """Data blocks addressable by an inode with `apb` addresses per block:
    n_direct + n_single*apb + n_double*apb^2 + n_triple*apb^3."""
    return (n_direct
            + n_single * apb
            + n_double * apb ** 2
            + n_triple * apb ** 3)


def inode_max_bytes(n_direct, n_single, n_double, n_triple,
                    block_bytes, addr_bytes):
    apb = addrs_per_block(block_bytes, addr_bytes)
    return inode_max_blocks(n_direct, n_single, n_double, n_triple, apb) * block_bytes


def inode_accesses(block_index, n_direct, apb, inode_in_memory=True):
    """Disk reads to reach data block number `block_index` (0-based).
    With the inode in memory: 1 for a direct block, 2 through the single
    indirect, 3 through the double, 4 through the triple. The inode itself
    costs one more read when it is not already in memory."""
    if block_index < n_direct:
        lvl = 0
    elif block_index < n_direct + apb:
        lvl = 1
    elif block_index < n_direct + apb + apb ** 2:
        lvl = 2
    else:
        lvl = 3
    return lvl + 1 + (0 if inode_in_memory else 1)


def inode_layout(n_direct, apb):
    """The (kind, capacity-in-blocks) layout of an inode: direct pointers,
    then single/double/triple indirect capacities."""
    return [("direct", n_direct),
            ("single", apb),
            ("double", apb ** 2),
            ("triple", apb ** 3)]


# ── Free-space management ────────────────────────────────────────────────────
def bitmap_bits(n_blocks):
    """A bit vector (bit map) needs one bit per block."""
    return n_blocks


def free_list_bits(n_free, addr_bits):
    """A linked free list stores each free block's address: n_free * D bits."""
    return n_free * addr_bits


def free_list_smaller(n_free, addr_bits, n_blocks):
    """GATE 1998: the free list uses less space than the bit map exactly when
    F*D < B."""
    return free_list_bits(n_free, addr_bits) < bitmap_bits(n_blocks)


def free_list_blocks(disk_bytes, block_bytes, ptr_bytes):
    """GATE 2026: linked-list free space — each list block holds
    (block_bytes - ptr_bytes)/ptr_bytes free-block numbers plus one pointer
    to the next list block. Returns how many list blocks are needed to hold
    every block number of the disk."""
    n_blocks = disk_bytes // block_bytes
    per_block = (block_bytes - ptr_bytes) // ptr_bytes
    return ceil_div(n_blocks, per_block)


def grouping_counts(n_blocks, group_size):
    """Grouping: one block stores up to group_size free block numbers plus a
    pointer to the next group block; the first block of each group also
    stores a COUNT of free blocks in that group. Returns the number of group
    blocks needed to cover n_blocks free blocks."""
    per_group = group_size - 1
    return ceil_div(n_blocks, per_group)


def counting_pairs(n_free_runs):
    """Counting: each run of free blocks is stored as (first address, run
    length) — 2 addresses per run instead of one per block."""
    return 2 * n_free_runs


# ── Block-size bookkeeping (IT 2005 Q63) ─────────────────────────────────────
def blocks_for_file(file_bytes, block_bytes):
    return ceil_div(file_bytes, block_bytes)


def storage_total(file_bytes_list, block_bytes, book_bytes):
    """IT-2005 Q63: per file, data occupies ceil(size/b) blocks and the
    bookkeeping (book_bytes per used block) occupies its OWN blocks (a block
    holds data OR bookkeeping, never both). Returns the total bytes."""
    total = 0
    for size in file_bytes_list:
        nd = blocks_for_file(size, block_bytes)
        total += nd * block_bytes + ceil_div(nd * book_bytes, block_bytes) * block_bytes
    return total


# ── PYQ re-derivations (keys re-checked in ch7_l02_file-allocation.py) ───────
def pyq1998_77a():
    """cse-1998-b-77-a: disk with 13 blocks, addresses need D bits, F free.
    Free list < bit map iff F*D < 13 (generally F*D < B)."""
    B, F, D = 13, 5, 3  # example: 5 free blocks, 3-bit addresses
    return {"condition": "F*D < B", "example": free_list_bits(F, D) < bitmap_bits(B)}


def pyq2004_cs49():
    """cse-2004-cs-49: 10 direct + single + double + triple; block 1 KiB,
    32-bit address (4 B) -> 256 addresses/block. Max file ~ 2^34 bytes."""
    blocks = inode_max_blocks(10, 1, 1, 1, addrs_per_block(1024, 4))
    nbytes = blocks * 1024
    return {"blocks": blocks, "bytes": nbytes,
            "pow2": math.floor(math.log2(nbytes)), "is_C": 2 ** 34 <= nbytes < 2 ** 35}


def pyq2012_cs41():
    """cse-2012-cs-41: 8 direct + 1 single + 1 double; block 128 B, address
    8 B -> 16/block. 8+16+256 = 280 blocks = 35840 B = 35 KB."""
    blocks = inode_max_blocks(8, 1, 1, 0, addrs_per_block(128, 8))
    return {"blocks": blocks, "bytes": blocks * 128, "kb": blocks * 128 / 1024}


def pyq2014_2_cs20():
    """cse-2014-2-cs-20: 100e6-byte disk, 1e3-byte blocks -> 1e5 blocks; FAT
    entry 4 B -> FAT takes 4e5 B; max file = 99.6e6 B = 99.6 (units of 1e6)."""
    mx = fat_max_file_bytes(100 * 10 ** 6, 10 ** 3, 4)
    return {"fat_bytes": (100 * 10 ** 6 // 10 ** 3) * 4, "max_file": mx,
            "in_1e6": mx / 10 ** 6}


def pyq2019_cs42():
    """cse-2019-cs-42: 12 direct + single + double; block 4 KiB, 32-bit addr
    -> 1024/block. Blocks = 12+1024+1048576; bytes = 4299161088 = 4.0029 GiB."""
    blocks = inode_max_blocks(12, 1, 1, 0, addrs_per_block(4096, 4))
    nbytes = blocks * 4096
    return {"blocks": blocks, "bytes": nbytes, "gb": nbytes / 2 ** 30}


def pyq_it2004_it67():
    """it-2004-it-67: 10 direct + 3 indirect; block 1024 B, 128 addrs/block.
    Blocks = 10+128+128^2+128^3 = 2113674; bytes = 2164402176 ~ 2.016 GB."""
    blocks = inode_max_blocks(10, 1, 1, 1, 128)
    nbytes = blocks * 1024
    return {"blocks": blocks, "bytes": nbytes, "gb": nbytes / 2 ** 30}


def pyq2022_cs53():
    """cse-2022-cs-53: insert between the 50th and 51st block of a 100-block
    file. Contiguous: shift 50 blocks (50 reads + 50 writes) + write the new
    block = 101. Linked: read 50 blocks to reach the 50th, write it, write
    the new block = 52. Sum = 153."""
    n_a = contiguous_insert_accesses(100, 50)
    n_b = linked_insert_accesses(50)
    return {"n_A": n_a, "n_B": n_b, "sum": n_a + n_b}


def pyq2025_1_cs41():
    """cse-2025-1-cs-41: 64 KiB blocks, 4 B pointer -> 65532 usable. 1 MiB
    file needs ceil(1048576/65532) = 17 blocks; internal fragmentation =
    17*65532 - 1048576 = 65468 bytes."""
    frag = linked_internal_fragmentation(2 ** 20, 2 ** 16, 4)
    return {"blocks": ceil_div(2 ** 20, 2 ** 16 - 4), "frag": frag}


def pyq2026_2_cs43():
    """cse-2026-2-cs-43: 16 GiB disk, 2 KiB blocks -> 2^23 blocks; each list
    block holds (2048-4)/4 = 511 numbers; list blocks = ceil(2^23/511) = 16417."""
    n = free_list_blocks(16 * 2 ** 30, 2 * 2 ** 10, 4)
    return {"disk_blocks": (16 * 2 ** 30) // (2 * 2 ** 10),
            "per_list_block": (2048 - 4) // 4, "list_blocks": n}


def pyq_it2005_cs63():
    """it-2005-cs-63: four files 11050, 4990, 5170, 12640 B; 4 B bookkeeping
    per used block, in separate blocks. Totals: 35600 (100 B blocks) and
    35400 (200 B blocks) -> option C."""
    sizes = [11050, 4990, 5170, 12640]
    return {"b100": storage_total(sizes, 100, 4), "b200": storage_total(sizes, 200, 4)}


# ── GATE radar data for this lesson ──────────────────────────────────────────
PYQ_IDS = [
    "cse-1998-b-77-a",   # free list vs bit map: F*D < B (DESC)
    "cse-2002-a-47",     # indexed allocation: what max file size depends on (MCQ)
    "cse-2003-cs-25",    # larger block size: throughput vs utilisation (MCQ)
    "cse-2004-cs-49",    # inode max file size ~ 2^34 (MCQ)
    "cse-2008-cs-20",    # Unix allocates via an extension of indexed (MCQ)
    "cse-2012-cs-41",    # inode max file size 35 KB (MCQ)
    "cse-2014-2-cs-20",  # FAT: max file 99.6e6 B (NAT)
    "cse-2017-2-cs-8",   # no external fragmentation: linked + indexed (MCQ)
    "cse-2019-cs-42",    # inode max file size 4.0 GB (NAT)
    "cse-2022-cs-53",    # contiguous vs linked insert: 101 + 52 = 153 (NAT)
    "cse-2025-1-cs-41",  # linked allocation internal fragmentation 65468 (NAT)
    "cse-2026-2-cs-43",  # free list: 16417 blocks (NAT)
    "it-2004-it-67",     # inode max file ~ 2 GB (MCQ)
    "it-2005-cs-63",     # block bookkeeping totals 35600 / 35400 (MCQ)
]


if __name__ == "__main__":
    # Contiguous placement and fragmentation.
    d = ContiguousDisk(20)
    assert d.allocate("a", 4) == 0 and d.allocate("b", 6) == 4
    assert d.allocate("c", 5) == 10 and d.allocate("d", 2) == 15
    assert d.free_space() == 3 and d.largest_free_run() == 3
    d2 = ContiguousDisk(12)
    d2.allocate("a", 4)          # 0-3
    d2.allocate("b", 4)          # 4-7
    assert d2.allocate("big", 5) is None      # only runs of 4 remain -> external frag
    assert d2.free_space() == 4 and d2.largest_free_run() == 4
    d2.blocks[4] = None          # punch a hole: free {4} + {8,9,10,11}
    assert d2.free_space() == 5 and d2.largest_free_run() == 4
    assert d2.external_fragmentation() == 1
    assert contiguous_accesses(0) == 1 and contiguous_accesses(999) == 1
    assert contiguous_insert_accesses(100, 50) == 101
    assert contiguous_insert_accesses(10, 0) == 21

    # Linked allocation.
    ld = LinkedDisk(50)
    head = ld.allocate_chain("f", 5, [7, 3, 19, 42, 8])
    assert head == 7 and ld.chain(7) == [7, 3, 19, 42, 8]
    assert linked_accesses_to_block(0) == 1
    assert linked_accesses_to_block(4) == 5
    assert linked_accesses_to_block(99) == 100
    assert linked_insert_accesses(50) == 52
    assert linked_internal_fragmentation(2 ** 20, 2 ** 16, 4) == 65468
    assert linked_internal_fragmentation(1000, 512, 4) == 16   # ceil(1000/508)=2 blocks -> 1016-1000

    # FAT.
    fat = {0: 5, 5: 9, 9: -1}
    assert fat_chain(fat, 0) == [0, 5, 9] and fat_chain(fat, 0, 2) == 9
    assert fat_max_file_bytes(100 * 10 ** 6, 10 ** 3, 4) == 99_600_000

    # Indexed.
    assert indexed_max_blocks(1, 1024, 4) == 256
    assert indexed_max_blocks(2, 512, 8) == 128
    assert indexed_accesses(1) == 2 and indexed_accesses(2) == 3

    # Inode.
    assert addrs_per_block(1024, 4) == 256
    assert inode_max_blocks(10, 1, 1, 1, 256) == 10 + 256 + 256 ** 2 + 256 ** 3
    assert inode_accesses(0, 10, 256) == 1
    assert inode_accesses(10, 10, 256) == 2
    assert inode_accesses(10 + 256, 10, 256) == 3
    assert inode_accesses(10 + 256 + 256 ** 2, 10, 256) == 4
    assert inode_accesses(9, 10, 256, inode_in_memory=False) == 2
    assert inode_layout(12, 1024) == [("direct", 12), ("single", 1024),
                                      ("double", 1024 ** 2), ("triple", 1024 ** 3)]

    # Free space.
    assert bitmap_bits(13) == 13
    assert free_list_bits(5, 3) == 15 and not free_list_smaller(5, 3, 13)
    assert free_list_smaller(4, 3, 13)          # 12 < 13
    assert free_list_blocks(16 * 2 ** 30, 2048, 4) == 16417
    assert grouping_counts(1000, 100) == ceil_div(1000, 99)
    assert counting_pairs(7) == 14

    # Bookkeeping.
    assert blocks_for_file(11050, 100) == 111
    assert storage_total([11050, 4990, 5170, 12640], 100, 4) == 35600
    assert storage_total([11050, 4990, 5170, 12640], 200, 4) == 35400

    # PYQ re-derivations.
    p = pyq2004_cs49()
    assert p["blocks"] == 16843018 and p["is_C"] and p["pow2"] == 34
    p = pyq2012_cs41()
    assert p["blocks"] == 280 and p["bytes"] == 35840 and p["kb"] == 35
    p = pyq2014_2_cs20()
    assert p["fat_bytes"] == 400000 and p["in_1e6"] == 99.6
    p = pyq2019_cs42()
    assert p["blocks"] == 1049612 and round(p["gb"], 1) == 4.0
    p = pyq_it2004_it67()
    assert p["blocks"] == 2113674 and round(p["gb"], 1) == 2.0
    p = pyq2022_cs53()
    assert (p["n_A"], p["n_B"], p["sum"]) == (101, 52, 153)
    assert pyq2025_1_cs41()["frag"] == 65468 and pyq2025_1_cs41()["blocks"] == 17
    p = pyq2026_2_cs43()
    assert p["disk_blocks"] == 2 ** 23 and p["per_list_block"] == 511 and p["list_blocks"] == 16417
    p = pyq_it2005_cs63()
    assert (p["b100"], p["b200"]) == (35600, 35400)
    assert pyq1998_77a()["condition"] == "F*D < B"

    print("oslib_c7_02: ok")
