"""Reference paging model for Operating Systems Chapter 5, Lesson 3 (paging).

Every address split, page table, translation, page-table size, fragmentation
number, worked-example answer, PYQ key, practice answer and animation of the
lesson is computed here, never by hand. Run directly, it self-tests against
hand-checkable cases.

Conventions (the ones GATE uses; the lesson states them):

- Memory is byte addressable. Page size is a power of two, so the offset is
  the low log2(page_size) bits and the rest of the address is the page number.
- A virtual (logical) address of L bits splits into a page number of
  L - log2(page_size) bits and an offset of log2(page_size) bits.
- A physical address of P bits splits into a frame number of
  P - log2(page_size) bits and the same offset.
- Physical address = frame_number * page_size + offset  (the offset is copied
  unchanged).
- A page table has one entry per virtual page, indexed by the page number.
  A PTE stores at least the frame number; plus control bits (valid, dirty,
  reference, protection). The page number itself is the index, not stored.
- The page-table base register (PTBR) holds the physical address of the
  current process's page table; the MMU adds page_number * pte_size to it.
- The page table lives in main memory, so one translation costs one extra
  memory access: effective access time without a TLB is 2 memory accesses.
- Paging has no external fragmentation; a process of B bytes occupies
  ceil(B / page_size) frames and wastes page_size - (B mod page_size)
  bytes inside its last page (0 when B is a multiple of the page size).
"""
from dataclasses import dataclass, field
import json
import pathlib
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"
VIZ = CONTENT / "viz"


def log2i(n):
    """log2 of a power of two, as an int."""
    assert isinstance(n, int) and n > 0 and (n & (n - 1)) == 0, f"{n} is not a power of two"
    return n.bit_length() - 1


def split(va, page_size):
    """Virtual address -> (page number, offset)."""
    return va // page_size, va % page_size


def join(frame, offset, page_size):
    """(frame number, offset) -> physical address."""
    return frame * page_size + offset


def split_bits(va, va_bits, page_size):
    """Virtual address -> (page number, offset, page_bits, offset_bits)."""
    off_bits = log2i(page_size)
    page_bits = va_bits - off_bits
    assert page_bits >= 0, "page bigger than the address"
    return (va >> off_bits) & ((1 << page_bits) - 1), va & (page_size - 1), page_bits, off_bits


def binstr(va, va_bits):
    return format(va, f"0{va_bits}b")


def table_entries(va_bits, page_size):
    """One entry per virtual page."""
    return 1 << (va_bits - log2i(page_size))


def table_bytes(va_bits, page_size, pte_bytes):
    return table_entries(va_bits, page_size) * pte_bytes


def frame_number_bits(pa_bits, page_size):
    return pa_bits - log2i(page_size)


def pte_bits_for(pa_bits, page_size, flags):
    """Bits a PTE needs: frame number + the given flag bits."""
    return frame_number_bits(pa_bits, page_size) + flags


def pte_spare_bits(pte_bits, pa_bits, page_size):
    """Bits left in a PTE for protection and other information."""
    return pte_bits - frame_number_bits(pa_bits, page_size)


def internal_frag(process_bytes, page_size):
    """(pages needed, bytes wasted inside the last page)."""
    pages = -(-process_bytes // page_size)  # ceil
    used_last = process_bytes - (pages - 1) * page_size
    return pages, page_size - used_last


@dataclass
class PTE:
    """One page-table entry. Control bits follow the common hardware layout."""
    frame: int = 0
    valid: bool = False
    read: bool = True
    write: bool = False
    execute: bool = False
    dirty: bool = False
    reference: bool = False

    def permits(self, write_access):
        if not self.valid:
            return "fault-invalid"
        if write_access and not self.write:
            return "fault-protection"
        if not write_access and not self.read:
            return "fault-protection"
        return "ok"


class PageFault(Exception):
    pass


@dataclass
class PageTable:
    """A page table: PTBR (physical base) + one PTE per virtual page."""
    base: int
    entries: list = field(default_factory=list)
    name: str = "PT"

    def get(self, page_no):
        if not (0 <= page_no < len(self.entries)):
            raise PageFault(f"page {page_no} out of range ({len(self.entries)} entries)")
        return self.entries[page_no]

    def translate(self, va, page_size, va_bits):
        """Full MMU walk. Returns a dict with the split and the physical address."""
        page_no, offset, page_bits, off_bits = split_bits(va, va_bits, page_size)
        pte_addr = self.base + page_no * 8  # 8-byte entries in this model
        pte = self.get(page_no)
        if not pte.valid:
            raise PageFault(f"va {va}: page {page_no} not valid (PTE at {pte_addr})")
        pa = join(pte.frame, offset, page_size)
        return {"va": va, "page": page_no, "offset": offset, "page_bits": page_bits,
                "off_bits": off_bits, "pte_addr": pte_addr, "frame": pte.frame, "pa": pa}


def make_table(base, mapping, npages=None, pte_size=8):
    """mapping: {page_no: PTE or frame int}. Missing pages are invalid PTEs."""
    n = npages if npages is not None else (max(mapping) + 1 if mapping else 0)
    entries = []
    for p in range(n):
        m = mapping.get(p)
        if m is None:
            entries.append(PTE())
        elif isinstance(m, PTE):
            entries.append(m)
        else:
            entries.append(PTE(frame=m, valid=True))
    return PageTable(base=base, entries=entries)


class FrameAllocator:
    """Physical memory as frames; a bitmap of free frames, first free frame first."""

    def __init__(self, nframes):
        self.nframes = nframes
        self.free = list(range(nframes))  # head = next frame handed out

    def alloc(self):
        if not self.free:
            raise PageFault("no free frame")
        return self.free.pop(0)

    def free_frame(self, f):
        self.free.insert(0, f)


def emat(mem_access_ns, page_table_in_memory=True, tlb_hit=None, tlb_access_ns=0):
    """Effective memory access time in ns. Without a TLB and with the page
    table in memory every access costs one extra memory read."""
    if tlb_hit is None:
        return 2 * mem_access_ns if page_table_in_memory else mem_access_ns
    miss = 1 - tlb_hit
    return tlb_access_ns + tlb_hit * mem_access_ns + miss * (mem_access_ns + mem_access_ns)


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


def _self_test():
    # 2 KB pages, VA 2500 (GATE 2024): page 1, offset 452.
    assert split(2500, 2048) == (1, 452)
    # pages 0..3 in frames 1,3,2,0 -> VA 2500 maps to 3*2048+452 = 6596.
    pt = make_table(0x1000, {0: 1, 1: 3, 2: 2, 3: 0}, npages=4)
    r = pt.translate(2500, 2048, 16)
    assert r["pa"] == 6596 and r["pte_addr"] == 0x1000 + 8
    # 32-bit VA, 4 KB pages: 2^20 entries; 4 B PTEs -> 4 MB.
    assert table_entries(32, 4096) == 2 ** 20 and table_bytes(32, 4096, 4) == 4 * 2 ** 20
    # 40-bit VA, 16 KB pages, 48-bit PTE -> 384 MB.
    assert table_bytes(40, 16384, 6) == 384 * 2 ** 20
    # PTE spare bits: 32-bit PTE, 30-bit PA, 4 KB pages -> 32-18 = 14.
    assert pte_spare_bits(32, 30, 4096) == 14
    # 2015-2-47: 8 KB pages, 32-bit PA, PTE = 19 frame + 5 flags = 24 bits = 3 B;
    # 24 MB table -> 2^23 entries -> VA = 23 + 13 = 36 bits.
    pte_b = pte_bits_for(32, 8192, flags=5)
    assert pte_b == 24 and (24 * 2 ** 20) // (pte_b // 8) == 2 ** 23
    assert 23 + log2i(8192) == 36
    # 1999-67a: segment 2^13 B, 2 B PTEs; page size 2^p fits one page iff 2^(14-p) <= 2^p.
    p = next(p for p in range(1, 17) if (2 ** 13 // 2 ** p) * 2 <= 2 ** p)
    assert p == 7 and 2 ** p == 128
    # 1999-67c: 16-bit PTE, 512 B pages in 2^16 B -> 7 frame bits, 5 flag bits, 4 spare.
    assert pte_spare_bits(16, 16, 512) - 5 == 4
    # Fragmentation: 10 KB process in 4 KB pages -> 3 pages, 2 KB wasted.
    assert internal_frag(10 * 1024, 4096) == (3, 2048)
    assert internal_frag(8192, 4096) == (2, 0)
    # EMAT without TLB: two memory accesses.
    assert emat(100) == 200 and emat(100, page_table_in_memory=False) == 100
    print("memlib_03 self-test: ok")


if __name__ == "__main__":
    _self_test()
