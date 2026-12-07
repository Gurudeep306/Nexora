"""Reference memory-management model for OS Chapter 5, Lesson 5 (multilevel,
hashed and inverted page tables).

Every number in the lesson, its worked examples, its PYQ keys, its practice
answers and its animations is computed here, never by hand.  Run directly, it
self-tests against hand-checkable cases.

Conventions (the ones GATE uses; the lesson states them):

- Memory is byte addressable.  A virtual address of ``va_bits`` bits with page
  size ``page`` splits into a page number of ``va_bits - log2(page)`` bits and
  an offset of ``log2(page)`` bits.
- A single-level page table has one entry per virtual page, so it has
  ``2**(va_bits - off)`` entries of ``pte`` bytes: its size is
  ``2**(va_bits - off) * pte`` bytes.
- A k-level page table splits the page-number bits into ``splits = [b1, ..., bk]``
  (most significant first).  Every table at every level occupies exactly one
  page, so it holds ``page // pte`` entries and indexes ``log2(page // pte)``
  bits.  The outer table always exists (one page); an inner table exists only
  for outer entries that are valid, so a process uses
  ``1 + (number of distinct outer indices it touches)`` tables at level 2, and
  so on.  On a TLB miss a translation reads one entry per level plus the data:
  ``k + 1`` memory accesses.
- A next-level table of size ``s`` bytes stored in a ``pa_bits``-bit physical
  space needs ``pa_bits - log2(s)`` bits to address (its base is aligned to its
  own size).  A page frame of ``page`` bytes needs ``pa_bits - log2(page)``
  bits (the frame number).
- A hashed page table has one bucket per ``n_buckets``; ``hash(vpn) = vpn %
  n_buckets`` chains entries that collide.  Walking a chain of length ``L``
  costs ``L`` table reads before the data access.
- An inverted page table has exactly one entry per physical frame
  (``2**(pa_bits - off)`` entries); entry ``f`` stores ``(pid, vpn)`` of the
  page mapped to frame ``f``.  A lookup scans until it finds the match, so the
  number of reads depends on where the entry sits (not constant).
"""
import json
import math
import pathlib
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"
VIZ = CONTENT / "viz"


def log2i(x):
    assert x > 0 and (x & (x - 1)) == 0, f"not a power of two: {x}"
    return x.bit_length() - 1


def off_bits(page):
    return log2i(page)


def split_va(va, splits, page):
    """Split a virtual address into fields: [('L1', bits, value), ..., ('offset', bits, value)]."""
    o = off_bits(page)
    total = sum(splits) + o
    assert va < (1 << total), "address does not fit the given split"
    fields = []
    for i, b in enumerate(splits):
        shift = o + sum(splits[i + 1:])
        fields.append((f"L{i + 1}", b, (va >> shift) & ((1 << b) - 1)))
    fields.append(("offset", o, va & ((1 << o) - 1)))
    return fields


def vpn_of(va, page):
    return va >> off_bits(page)


def entries_per_table(page, pte):
    assert page % pte == 0
    return page // pte


def entries_bits(page, pte):
    return log2i(entries_per_table(page, pte))


def single_table_bytes(va_bits, page, pte):
    return (1 << (va_bits - off_bits(page))) * pte


def frames(pa_bits, page):
    return 1 << (pa_bits - off_bits(page))


def frame_bits(pa_bits, page):
    return pa_bits - off_bits(page)


def table_base_bits(pa_bits, table_bytes):
    """Bits needed in a PTE to point at a next-level page table of table_bytes bytes
    (the table's base address is aligned to its own size)."""
    return pa_bits - log2i(table_bytes)


def pte_free_bits(pte_bits, used_bits):
    assert used_bits <= pte_bits
    return pte_bits - used_bits


def tables_used(pages, splits, page, pte):
    """How many tables a process whose used virtual pages (VPNs) are `pages` needs.

    Returns (per_level_counts, total_tables, total_bytes).  The outermost level
    always has exactly one table; each deeper level has one table per distinct
    index used at the level above.
    """
    vpns = list(pages)  # already page numbers
    counts = [1]
    for level in range(1, len(splits)):
        shift = sum(splits[level:])  # a table at this level is indexed by the entries used above it
        counts.append(len({p >> shift for p in vpns}))
    total_tables = sum(counts)
    return counts, total_tables, total_tables * page


def k_level_memory(used_bytes, va_bits, splits, page, pte):
    """Minimum page-table memory for a process using `used_bytes` of virtual memory
    (used pages assumed contiguous, which is the minimum).  Returns
    (per_level_table_counts outermost-first, total_bytes)."""
    assert used_bytes % page == 0
    n_pages = used_bytes // page
    epb = entries_bits(page, pte)
    assert sum(splits) == va_bits - off_bits(page)
    assert all(b <= epb for b in splits), "a level index must fit in one table"
    counts = []
    n = n_pages
    for level in reversed(range(len(splits))):
        if level == 0:
            tables = 1
        else:
            tables = math.ceil(n / (1 << epb))
        counts.append(tables)
        n = tables
    counts.reverse()
    return counts, sum(counts) * page


def levels_needed(va_bits, page, pte):
    """Minimum number of levels so that every level's index fits in one table."""
    epb = entries_bits(page, pte)
    pn_bits = va_bits - off_bits(page)
    return math.ceil(pn_bits / epb)


def mem_accesses(levels, tlb_hit):
    """Memory accesses for one translation: 1 on a TLB hit, levels+1 on a miss."""
    return 1 if tlb_hit else levels + 1


def emat(tlb_hit, levels, tlb_ns, mem_ns):
    """Effective memory access time with a TLB: hit -> tlb + 1 mem; miss -> tlb + (levels+1) mem."""
    return tlb_hit * (tlb_ns + mem_ns) + (1 - tlb_hit) * (tlb_ns + (levels + 1) * mem_ns)


class HashedPageTable:
    """hash(vpn) = vpn % n_buckets; each bucket is a chain of (pid, vpn, frame)."""

    def __init__(self, n_buckets):
        self.n_buckets = n_buckets
        self.buckets = [[] for _ in range(n_buckets)]

    def hash(self, vpn):
        return vpn % self.n_buckets

    def insert(self, pid, vpn, frame):
        self.buckets[self.hash(vpn)].append((pid, vpn, frame))

    def lookup(self, pid, vpn):
        """Returns (reads, frame): reads = entries examined until the match."""
        b = self.buckets[self.hash(vpn)]
        for i, (p, v, f) in enumerate(b, start=1):
            if p == pid and v == vpn:
                return i, f
        return None, None


class InvertedPageTable:
    """One entry per physical frame; entry f = (pid, vpn) or None."""

    def __init__(self, n_frames):
        self.table = [None] * n_frames

    def map(self, frame, pid, vpn):
        assert self.table[frame] is None
        self.table[frame] = (pid, vpn)

    def lookup(self, pid, vpn):
        """Returns (reads, frame): linear scan; reads depends on where the entry is."""
        for f, e in enumerate(self.table):
            if e is not None and e[0] == pid and e[1] == vpn:
                return f + 1, f
        return None, None


def save_viz(name, spec):
    """Write a generated scene. Without --write, only check that the file on disk is current."""
    import sys
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run this generator with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


# ── Self-test on cases small enough to check by hand ─────────────────────────

def _self_test():
    # cse-2001-a-46: 32-bit VA, 4 KB pages, 64 MB physical -> 2^20 entries, 14-bit frame no -> 2 B PTE -> 2 MB.
    assert single_table_bytes(32, 4096, 2) == 2 * 1024 * 1024
    assert frame_bits(26, 4096) == 14
    # cse-2015-1-cs-12: 32-bit VA, 4 KB, 4 B PTE -> 4 MB.
    assert single_table_bytes(32, 4096, 4) == 4 * 1024 * 1024
    # cse-2016-1-cs-47: 40-bit VA, 16 KB, 48-bit PTE -> 2^26 * 6 B = 384 MB.
    assert single_table_bytes(40, 16384, 6) == 384 * 1024 * 1024
    # cse-2002-b-67: 32-bit VA, 4 KB, PTE 4 B, split 10|10|12.
    assert entries_per_table(4096, 4) == 1024
    assert frame_bits(32, 4096) == 20 and pte_free_bits(32, 20) == 12
    f = split_va(0xFFFFF000, [10, 10], 4096)
    assert [x[2] for x in f] == [1023, 1023, 0], f
    f2 = split_va(0x00401ABC, [10, 10], 4096)
    assert [x[2] for x in f2] == [1, 1, 0xABC], f2
    # cse-2003-cs-79: code pages 0,1 ; data pages 0x400000>>12, 0x401000>>12 ; stack 0xFFFFF000>>12.
    pages = [0x00000000 >> 12, 0x00001000 >> 12, 0x00400000 >> 12, 0x00401000 >> 12, 0xFFFFF000 >> 12]
    counts, total, nbytes = tables_used(pages, [10, 10], 4096, 4)
    assert counts == [1, 3] and total == 4 and nbytes == 16 * 1024
    # cse-2008-cs-67: 36-bit PA, 4 KB pages; L2/L3 tables hold 2^9 entries * 4 B = 2 KB -> 36-11 = 25 bits; frame 24.
    assert table_base_bits(36, 2048) == 25 and frame_bits(36, 4096) == 24
    # cse-2021-2-cs-48: 39-bit VA, 9|9|9|12, PTE 8 B, 2 GB used.
    counts, nbytes = k_level_memory(2 * 1024**3, 39, [9, 9, 9], 4096, 8)
    assert counts == [1, 2, 1024] and nbytes == 4108 * 1024, (counts, nbytes)
    # cse-2023-cs-48: 57-bit VA, 4 KB, PTE 8 B -> 9 bits/level, 45/9 = 5 levels.
    assert levels_needed(57, 4096, 8) == 5
    # cse-2024-2-cs-54: 2000 unique pages, outer 1 page of 1024 entries, inner tables of 1024 entries.
    inner_min = math.ceil(2000 / 1024)
    inner_max = min(2000, 1024)
    assert 1 + inner_min + 1 + inner_max == 1028
    # cse-2025-2-cs-48: 32-bit VA, 4 KB page, inner PTE 8 B -> 512 entries -> 9 bits; b = 32-12-9 = 11.
    assert 32 - off_bits(4096) - entries_bits(4096, 8) == 11
    # cse-1999-b-67-c: 2^16 B spaces, 8 segments, 512 B pages -> 16 entries per segment table (2 B each);
    # frame number = 16-9 = 7 bits; PTE 16 bits; 16 - (7+1+3+1) = 4 aging bits.
    assert 2**16 // 8 // 512 == 16 and pte_free_bits(16, 7 + 1 + 3 + 1) == 4
    # cse-2015-2-cs-47: 8 KB pages, 32-bit PA -> 19 frame bits + 5 flag bits = 24-bit PTE = 3 B;
    # 24 MB / 3 B = 2^23 entries -> 2^23 * 2^13 B = 2^36 -> 36-bit VA.
    pte_bits = frame_bits(32, 8192) + 5
    assert pte_bits == 24 and (24 * 1024 * 1024) // (pte_bits // 8) == 2**23
    assert 23 + off_bits(8192) == 36
    # it-2004-it-66: 30-bit PA, 4 KB -> 18 frame bits; 32-bit PTE -> 14 free.
    assert pte_free_bits(32, frame_bits(30, 4096)) == 14
    # EMAT sanity: 2-level, 90% hit, tlb 10 ns, mem 100 ns -> 0.9*110 + 0.1*310 = 130 ns.
    assert emat(0.9, 2, 10, 100) == 130
    # Hashed table: chain walk cost.
    h = HashedPageTable(4)
    h.insert(1, 5, 100)
    h.insert(1, 9, 101)  # 9 % 4 = 1 and 5 % 4 = 1 -> same bucket
    assert h.hash(5) == 1 and h.hash(9) == 1
    assert h.lookup(1, 5) == (1, 100) and h.lookup(1, 9) == (2, 101)
    # Inverted table: scan cost depends on position.
    inv = InvertedPageTable(8)
    inv.map(3, 7, 42)
    inv.map(6, 7, 43)
    assert inv.lookup(7, 42) == (4, 3) and inv.lookup(7, 43) == (7, 6)


if __name__ == "__main__":
    _self_test()
    print("memlib_05: ok")
