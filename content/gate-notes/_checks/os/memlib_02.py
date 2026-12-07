"""Reference memory-management library for OS Chapter 5, Lesson 2:
segmentation, linking and loading.

Every segment-table walk, address translation, protection check, segmented-
paging translation, page-table sizing, relocation constant, overlay partition
size, storage-overhead comparison, worked-example answer, PYQ key, practice
answer and animation of the lesson is computed here, never by hand.
Run directly, it self-tests against hand-checkable cases.

Model (the conventions GATE uses; the lesson states them):

- A logical address in pure segmentation is a pair <s, d>: segment number s
  and offset d inside the segment. The segment table has one entry per
  segment: (base, limit, prot). Translation: if d >= limit, trap (segmentation
  fault); else physical = base[s] + d. The segment table lives in hardware
  registers (STBR/STLR style) or in memory, depending on the machine.
- Protection bits per segment: r, w, x (read/write/execute) plus a valid bit.
  An access the bits do not allow traps. Sharing: two processes' segment
  tables may point to the same base/limit for one segment.
- In segmented paging the logical address is <s, p, d>: the segment table
  entry for s holds the physical base of s's page table; entry p of that
  page table holds the frame f; physical = f * page_size + d. Page tables
  live in main memory, PTEs are pte_bytes each.
- A TLB caches (page → frame) translations; hit ratio h, access times t_tlb
  and t_mem (one memory access). EMAT (no page faults):
    pure segmentation (table in registers): t_mem
    paging with TLB:      h*(t_tlb + t_mem) + (1-h)*(t_tlb + 2*t_mem)
    segmented paging with TLB (hardware segment table):
                          h*(t_tlb + t_mem) + (1-h)*(t_tlb + 2*t_mem)
    segmented paging without TLB: 3 memory accesses -> 3*t_mem if the
    segment table is also in memory, else 2*t_mem.
- Linking/loading: modules of lengths L1..Ln loaded contiguously from 0 get
  relocation constants (load bases) 0, L1, L1+L2, ...  (prefix sums).
- Overlays: an overlay tree's required partition is the maximum, over all
  root-to-leaf paths, of the sum of the module sizes on the path.
"""
from dataclasses import dataclass, field
import json
import pathlib
import sys
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"
VIZ = CONTENT / "viz"


class SegFault(Exception):
    """Offset beyond the segment limit, or a protection violation."""


@dataclass
class SegEntry:
    name: str
    base: int
    limit: int
    prot: str = "rwx"  # subset of "rwx"; "-" for absent
    valid: bool = True

    def allows(self, op: str) -> bool:
        return self.valid and op in self.prot


@dataclass
class SegTable:
    entries: list

    def translate(self, s: int, d: int) -> int:
        if not (0 <= s < len(self.entries)) or not self.entries[s].valid:
            raise SegFault(f"segment {s} not valid")
        e = self.entries[s]
        if d < 0 or d >= e.limit:
            raise SegFault(f"offset {d} >= limit {e.limit} of segment {s} ({e.name})")
        return e.base + d

    def access(self, s: int, d: int, op: str) -> int:
        if not (0 <= s < len(self.entries)) or not self.entries[s].valid:
            raise SegFault(f"segment {s} not valid")
        e = self.entries[s]
        if d < 0 or d >= e.limit:
            raise SegFault(f"offset {d} >= limit {e.limit} of segment {s} ({e.name})")
        if not e.allows(op):
            raise SegFault(f"segment {s} ({e.name}) does not allow {op} (prot={e.prot})")
        return e.base + d


# ── The lesson's running example: one process's segment table ────────────────
# (our own numbers)
RUNNING = SegTable([
    SegEntry("code", 2048, 512, "rx"),     # s0
    SegEntry("data", 8192, 256, "rw"),     # s1
    SegEntry("stack", 15360, 1024, "rw"),  # s2
    SegEntry("heap", 4096, 2048, "rw"),    # s3
    SegEntry("lib", 12288, 768, "rx"),     # s4: shared library code
])


def split_logical(addr: int, seg_bits: int):
    """Split a flat logical address into (segment number, offset)."""
    off_bits = addr.bit_length()  # not used; kept for clarity of call sites
    mask = (1 << seg_bits) - 1
    return addr & mask, addr >> seg_bits


# ── Segmented paging ─────────────────────────────────────────────────────────
@dataclass
class PageTable:
    frames: list  # page -> frame
    pte_bytes: int = 4

    @property
    def size_bytes(self) -> int:
        return len(self.frames) * self.pte_bytes


@dataclass
class SegPageEntry:
    name: str
    page_table: PageTable
    limit_pages: int  # segment size in pages


def translate_segpage(entries, s: int, p: int, d: int, page_size: int) -> int:
    """<s, p, d> -> physical. The segment table is hardware; page tables in memory."""
    e = entries[s]
    if p < 0 or p >= e.limit_pages:
        raise SegFault(f"page {p} outside segment {s} ({e.name})")
    if d < 0 or d >= page_size:
        raise SegFault(f"offset {d} outside page (page size {page_size})")
    return e.page_table.frames[p] * page_size + d


def min_page_size_one_page_table(segment_bytes: int, pte_bytes: int) -> int:
    """Smallest power-of-two page size with page_table_bytes <= page_size.

    pages = segment_bytes / page_size; table = pages * pte_bytes.
    Need pte_bytes * segment_bytes / ps <= ps  <=>  ps^2 >= pte_bytes*segment_bytes.
    """
    ps = 1
    while ps * ps < pte_bytes * segment_bytes:
        ps *= 2
    return ps


def tlb_tag_bits(va_bits: int, page_size: int, tlb_entries: int) -> int:
    """Direct-mapped TLB: tag bits = vpn_bits - log2(tlb_entries)."""
    vpn_bits = va_bits - (page_size.bit_length() - 1)
    sets = tlb_entries  # one entry per set in a direct-mapped cache
    idx_bits = sets.bit_length() - 1
    assert 1 << idx_bits == sets
    return vpn_bits - idx_bits


def pte_spare_bits(pte_bytes: int, page_size: int, pa_bits: int, used_bits: int) -> int:
    """Bits left in a PTE after the frame number and the used flag bits."""
    frame_bits = pa_bits - (page_size.bit_length() - 1)
    return pte_bytes * 8 - frame_bits - used_bits


def emat(t_mem: int, t_tlb: int = 0, hit: float = 1.0, extra_mem: int = 1) -> float:
    """Effective memory access time, no page faults.

    extra_mem = memory accesses on a TLB miss beyond the one always done
    (paging: 1 extra for the page table; segmented paging with a hardware
    segment table: also 1 extra; with the segment table in memory: 2).
    """
    return hit * (t_tlb + t_mem) + (1 - hit) * (t_tlb + (1 + extra_mem) * t_mem)


# ── Linking and loading ──────────────────────────────────────────────────────
def relocation_constants(lengths) -> list:
    """Load bases when modules are placed contiguously in the order given."""
    out, acc = [], 0
    for L in lengths:
        out.append(acc)
        acc += L
    return out


def overlay_partition(tree) -> int:
    """tree: (size, [children], name?). Required partition = max root-to-leaf path sum."""
    def best(node):
        size, kids = node[0], node[1]
        if not kids:
            return size
        return size + max(best(k) for k in kids)
    return best(tree)


def overlay_path_totals(tree, path=(), total=0):
    """Yield (path, total) for every root-to-leaf path."""
    size, kids = tree[0], tree[1]
    name = tree[2] if len(tree) > 2 else "?"
    total += size
    path = path + (name,)
    if not kids:
        yield path, total
    for k in kids:
        yield from overlay_path_totals(k, path, total)


# ── Storage overheads (the it-2006-cs-56 pattern) ────────────────────────────
def overhead_paging_entry_based(sizes_kb, page_kb=1, pte_bytes=4):
    """Two-level paging, counted in table entries (bytes):
    one PTE per page plus one outer entry per page table (256 entries/page)."""
    per_page = page_kb * 1024 // pte_bytes
    pages = sum(sizes_kb)  # page_kb == 1
    inner = pages * pte_bytes
    outer = sum(-(-s // per_page) for s in sizes_kb) * pte_bytes
    return inner + outer, pages, sum(-(-s // per_page) for s in sizes_kb)


def overhead_paging_page_based(sizes_kb, page_kb=1, pte_bytes=4):
    """Same, counted in whole 1 KB pages occupied by the tables."""
    per_page = page_kb * 1024 // pte_bytes
    total = 0
    for s in sizes_kb:
        total += 1  # outer page table page
        total += -(-s // per_page)  # inner page table pages
    return total * page_kb * 1024  # bytes


def overhead_segmentation(n_segments, entry_bytes):
    return n_segments * entry_bytes


def overhead_seg_paging_entry_based(sizes_kb, n_segments, entry_bytes, page_kb=1, pte_bytes=4):
    """Segmentation + paging: every segment has its own page table."""
    _, pages, _ = overhead_paging_entry_based(sizes_kb, page_kb, pte_bytes)
    return pages * pte_bytes + n_segments * entry_bytes


def save_viz(name, spec):
    """Write a generated scene. Without --write, only check the file is current."""
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run this generator with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


def fmt(x):
    """Fraction/int/float -> compact string for captions."""
    f = float(x)
    return str(int(f)) if f == int(f) else f"{f:g}"


# ── Self-test on cases small enough to check by hand ─────────────────────────
def _self_test():
    # Running example translations.
    st = RUNNING
    assert st.translate(0, 100) == 2148
    assert st.translate(2, 1000) == 16360
    assert st.translate(1, 255) == 8447
    for s, d in [(2, 1024), (3, 2048), (1, 256), (5, 0)]:
        try:
            st.translate(s, d)
            raise SystemExit(f"expected trap for <{s},{d}>")
        except SegFault:
            pass
    # Protection: code is rx only.
    assert st.access(0, 10, "r") == 2058 and st.access(0, 10, "x") == 2058
    for op in ("w",):
        try:
            st.access(0, 10, op)
            raise SystemExit("expected protection trap")
        except SegFault:
            pass
    # cse-1998-a-28: relocation constants.
    assert relocation_constants([200, 800, 600, 500]) == [0, 200, 1000, 1600]
    # cse-1998-a-51: overlay tree (root 2; A 4 -> D 6, E 8; B 6 -> F 2; C 8 -> G 4).
    tree = (2, [(4, [(6, [], "D"), (8, [], "E")], "A"), (6, [(2, [], "F")], "B"), (8, [(4, [], "G")], "C")], "root")
    assert overlay_partition(tree) == 14
    totals = {p: t for p, t in overlay_path_totals(tree)}
    assert totals[("root", "A", "E")] == 14 and totals[("root", "C", "G")] == 14
    assert totals[("root", "A", "D")] == 12 and totals[("root", "B", "F")] == 10
    # cse-1999-b-67-a: 2^16 bytes, 8 segments, 2-byte PTEs -> 128-byte pages.
    seg_bytes = 2**16 // 8
    assert min_page_size_one_page_table(seg_bytes, 2) == 128
    # cse-1999-b-67-b: TLB tag bits with 512-byte pages, 16-entry direct-mapped TLB.
    assert tlb_tag_bits(16, 512, 16) == 3
    # cse-1999-b-67-c: 2-byte PTE, 512-byte pages, 16-bit physical, 5 used bits -> 4 spare.
    assert pte_spare_bits(2, 512, 16, 5) == 4
    # Segmented paging translation.
    entries = [
        SegPageEntry("code", PageTable([10, 11, 12, 13], 2), 4),
        SegPageEntry("data", PageTable([40, 41], 2), 2),
    ]
    assert translate_segpage(entries, 0, 2, 100, 512) == 12 * 512 + 100
    try:
        translate_segpage(entries, 0, 4, 0, 512)
        raise SystemExit("expected page-out-of-segment trap")
    except SegFault:
        pass
    # EMAT numbers used in the lesson.
    assert emat(100, 0, 1.0, 0) == 100  # pure segmentation, table in registers
    assert emat(100, 10, 0.8, 1) == 130  # paging or segmented paging, 80% hits
    # it-2006-cs-56 overheads: S < P < T in both counting conventions.
    sizes = [195, 254, 45, 364]
    segs = [4, 5, 3, 8]
    P_e, pages, outer = overhead_paging_entry_based(sizes)
    assert (pages, outer) == (858, 5) and P_e == 3452
    S_e = overhead_segmentation(sum(segs), 4)
    T_e = overhead_seg_paging_entry_based(sizes, sum(segs), 4)
    assert S_e == 80 and T_e == 3512 and S_e < P_e < T_e
    P_p = overhead_paging_page_based(sizes)
    assert P_p == 9 * 1024  # 2+2+2+3 table pages
    print("memlib_02: self-test ok")


if __name__ == "__main__":
    _self_test()
