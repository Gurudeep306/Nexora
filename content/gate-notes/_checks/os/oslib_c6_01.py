"""Reference library for OS Chapter 6, Lesson 1: demand paging and page faults.

Everything the lesson and its scenes compute goes through this module: the
valid/invalid bit and the page-table entry, a small demand-paging machine that
walks a reference string and records every page fault, the page-fault service
steps, effective access time with faults (plain, per-instruction, with a TLB,
with dirty write-backs), copy-on-write reference counting, frame allocation
(equal vs proportional), swap-space accounting and the 64-bit address-space
arithmetic.

    python3 content/gate-notes/_checks/os/ch6_l01_demand-paging.py   # re-derives everything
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


# ── Pages, PTEs, addresses ───────────────────────────────────────────────────

def page_of(addr, page_size):
    """The virtual page number of a byte address."""
    if not 0 <= addr:
        raise ValueError("address must be non-negative")
    return addr // page_size


class PTE:
    """One page-table entry: valid/invalid bit, dirty bit, protection and the
    frame number (meaningful only when valid)."""
    __slots__ = ("valid", "dirty", "prot", "frame")

    def __init__(self, valid=False, dirty=False, prot="rw", frame=None):
        self.valid = valid
        self.dirty = dirty
        self.prot = prot
        self.frame = frame

    def __repr__(self):
        return f"PTE(v={int(self.valid)}, d={int(self.dirty)}, f={self.frame})"


# ── A small demand-paging machine ────────────────────────────────────────────

class DemandPager:
    """A demand-paging system with a fixed number of frames.

    The page table maps vpn -> PTE. A referenced page that is not valid causes
    a page fault: the pager takes a free frame if one exists, otherwise it
    evicts the occupant of the lowest-numbered occupied frame (a stand-in
    victim policy; replacement algorithms are the next lesson). Faults and
    hits are recorded so scenes can replay them.
    """

    def __init__(self, n_frames, present=()):
        self.n_frames = n_frames
        self.frames = [None] * n_frames          # frame -> vpn or None
        self.pt = {}                             # vpn -> PTE
        for vpn in present:
            self.load(vpn, frame=self.free_frame())
        self.faults = 0
        self.hits = 0
        self.trace = []                          # one entry per reference
        self.writebacks = 0

    def free_frame(self):
        for i, v in enumerate(self.frames):
            if v is None:
                return i
        return None

    def load(self, vpn, frame):
        """Bring a page into a frame (what the fault handler does)."""
        self.frames[frame] = vpn
        self.pt[vpn] = PTE(valid=True, frame=frame)

    def evict(self, frame):
        vpn = self.frames[frame]
        if vpn is not None and self.pt[vpn].dirty:
            self.writebacks += 1                 # write-back to swap/disk first
        self.pt[vpn].valid = False
        self.frames[frame] = None
        return vpn

    def reference(self, vpn, write=False):
        """One memory reference. Returns 'hit' or 'fault'."""
        pte = self.pt.get(vpn)
        if pte is not None and pte.valid:
            if write:
                pte.dirty = True
            self.hits += 1
            self.trace.append({"vpn": vpn, "event": "hit", "frame": pte.frame})
            return "hit"
        self.faults += 1
        frame = self.free_frame()
        evicted = None
        if frame is None:
            frame = min(i for i, v in enumerate(self.frames) if v is not None)
            evicted = self.evict(frame)
        self.load(vpn, frame)
        if write:
            self.pt[vpn].dirty = True
        self.trace.append({"vpn": vpn, "event": "fault", "frame": frame,
                           "evicted": evicted})
        return "fault"


def trace_addresses(addrs, page_size, n_frames):
    """Walk a list of byte addresses; return (pager, [(addr, page, fault)])."""
    pager = DemandPager(n_frames)
    rows = []
    for a in addrs:
        p = page_of(a, page_size)
        ev = pager.reference(p)
        rows.append((a, p, ev == "fault"))
    return pager, rows


# ── Page-fault service ───────────────────────────────────────────────────────

# The steps of a page-fault handler, in order (used by the fault-steps scene).
FAULT_STEPS = [
    "trap to the OS (hardware raises the page-fault interrupt)",
    "save the state of the interrupted process (registers, PC)",
    "check the page table: the access is legal but the page is not in memory",
    "find a free frame, or choose a victim frame and write it back if dirty",
    "schedule the disk read: bring the missing page into the frame",
    "wait for the disk I/O (the process is blocked; the CPU runs others)",
    "update the page table: set valid = 1, store the frame number",
    "restore the process state and retry the faulting instruction",
]

FAULT_SERVICE_PARTS = ["trap + OS overhead", "find frame / evict victim",
                       "disk read of the page", "update PTE + retry"]


def fault_service_time(trap, evict, read, retry=0):
    """Total time to service one page fault, in whatever unit is given."""
    return trap + evict + read + retry


# ── Effective access time with page faults ───────────────────────────────────

def emat_fault(mem_time, fault_time, p_fault):
    """GATE model: a faulting access costs fault_time INSTEAD of mem_time."""
    return (1 - p_fault) * mem_time + p_fault * fault_time


def emat_fault_additive(mem_time, fault_time, p_fault):
    """Variant wording: the fault costs fault_time and the access is then
    repeated, so a fault costs fault_time + mem_time (GATE 1998's 'additional')."""
    return (1 - p_fault) * mem_time + p_fault * (fault_time + mem_time)


def emat_instruction(instr_time, fault_time, faults_per_instr):
    """GATE 1998: an instruction takes i, a page fault adds j, and on average one
    fault occurs every k instructions: effective time = i + j/k."""
    return instr_time + fault_time * faults_per_instr


def emat_tlb_fault(tlb_time, mem_time, hit, fault_time, p_fault, levels=1):
    """TLB + demand paging: a TLB hit proves the page is present, so faults are
    only discovered on the TLB-miss path (the page-present bit lives in the PTE).
    EMAT = h(t_tlb + t_m) + (1-h)(t_tlb + (levels+1) t_m) + (1-h) p t_fault."""
    base = hit * (tlb_time + mem_time) + (1 - hit) * (tlb_time + (levels + 1) * mem_time)
    return base + (1 - hit) * p_fault * fault_time


def emat_fault_dirty(mem_time, fault_time, p_fault, p_dirty, write_time):
    """Of the faults, a fraction p_dirty must first write the victim back."""
    return (1 - p_fault) * mem_time + p_fault * (fault_time + p_dirty * write_time)


def fault_rate_from_emat(m, d, x):
    """x = (1-p) m + p d  =>  p = (x - m) / (d - m)."""
    return (x - m) / (d - m)


# ── Copy-on-write ────────────────────────────────────────────────────────────

class CowPage:
    __slots__ = ("vpn", "data", "refcount", "cow")

    def __init__(self, vpn, data=""):
        self.vpn = vpn
        self.data = data
        self.refcount = 1
        self.cow = False


class CowSystem:
    """A tiny copy-on-write model: fork() shares frames and marks the pages
    copy-on-write; the first write to a shared page copies it (one fault)."""

    def __init__(self, pages):
        self.pages = {vpn: CowPage(vpn, data) for vpn, data in pages.items()}
        self.copies = 0
        self.faults = 0

    def fork(self):
        for p in self.pages.values():
            p.refcount += 1
            p.cow = True

    def write(self, vpn):
        p = self.pages[vpn]
        if p.cow and p.refcount > 1:
            p.refcount -= 1
            new = CowPage(vpn, p.data)
            self.pages[vpn] = new          # caller now owns the fresh copy
            self.copies += 1
            self.faults += 1               # the write trapped once (CoW fault)
            return new
        return p


# ── Frame allocation ─────────────────────────────────────────────────────────

def alloc_equal(total_frames, n_procs):
    """Equal allocation: every process gets total/n frames."""
    if n_procs <= 0:
        raise ValueError("need at least one process")
    base = total_frames // n_procs
    return [base] * n_procs               # remainder stays in the free pool


def alloc_proportional(total_frames, sizes):
    """Proportional allocation: frames in proportion to each process's size,
    largest-remainder rounding so the parts sum to total_frames."""
    total_size = sum(sizes)
    if total_size <= 0:
        raise ValueError("sizes must be positive")
    exact = [total_frames * s / total_size for s in sizes]
    parts = [int(math.floor(e)) for e in exact]
    left = total_frames - sum(parts)
    order = sorted(range(len(sizes)), key=lambda i: exact[i] - parts[i], reverse=True)
    for i in order[:left]:
        parts[i] += 1
    return parts


# ── Address-space arithmetic (the 64-bit case) ───────────────────────────────

def va_space_bytes(va_bits):
    return 1 << va_bits


def page_table_entries(va_bits, page_bits):
    """Entries in a single-level page table for a va_bits address space."""
    return 1 << (va_bits - page_bits)


def page_table_size_bytes(va_bits, page_bits, pte_bytes):
    return page_table_entries(va_bits, page_bits) * pte_bytes


def swap_space_for(va_bytes, phys_bytes):
    """Swap space must hold the pages that do not fit in memory:
    at least va_bytes - phys_bytes of backing store (in practice more)."""
    return max(0, va_bytes - phys_bytes)


# ── Viz helper (same contract as the other OS libs) ─────────────────────────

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


if __name__ == "__main__":
    # Self-test on hand-checked cases.
    assert page_of(0x3A2F, 1024) == 14 and page_of(499, 100) == 4
    # GATE 1995: 13 addresses, 100 records/page, 1 frame -> 7 faults.
    # the addresses in the paper are decimal: 100, 200, ...
    addrs = [100, 200, 430, 499, 510, 530, 560, 120, 220, 240, 260, 320, 370]
    pager, rows = trace_addresses(addrs, 100, 1)
    assert pager.faults == 7 and sum(1 for r in rows if r[2]) == 7
    # IT 2007: same but last address 410 -> 8 faults.
    addrs2 = [100, 200, 430, 499, 510, 530, 560, 120, 220, 240, 260, 320, 410]
    pager2, _ = trace_addresses(addrs2, 100, 1)
    assert pager2.faults == 8
    # EMAT with faults.
    assert abs(emat_fault(20, 10_000_000, 1e-6) - 30) < 1e-4
    assert abs(emat_fault_additive(1, 10_000, 1e-4) - 2.0) < 1e-9
    assert emat_instruction(2, 10_000, 1 / 100) == 102      # GATE 1998 shape
    assert abs(emat_tlb_fault(10, 50, 0.9, 1_000_000, 0.01) -
               (0.9 * 60 + 0.1 * 110 + 0.1 * 0.01 * 1_000_000)) < 1e-9
    assert abs(emat_fault_dirty(20, 10_000_000, 1e-6, 0.5, 5_000_000) - 32.5) < 1e-3
    assert abs(fault_rate_from_emat(100, 10_000_000, 200) - 100 / (10_000_000 - 100)) < 1e-15
    # Copy-on-write.
    cow = CowSystem({1: "a", 2: "b", 3: "c"})
    cow.fork()
    cow.write(2)
    assert cow.copies == 1 and cow.faults == 1
    assert cow.pages[2].refcount == 1 and cow.pages[1].refcount == 2
    # Allocation.
    assert alloc_equal(100, 2) == [50, 50]
    assert alloc_proportional(100, [10, 30]) == [25, 75]
    assert sum(alloc_proportional(37, [10, 30, 5])) == 37
    # 64-bit arithmetic.
    assert page_table_entries(32, 12) == 2**20
    assert page_table_size_bytes(32, 12, 4) == 4 * 2**20
    assert page_table_entries(64, 12) == 2**52
    assert page_table_size_bytes(64, 12, 8) == 8 * 2**52
    assert page_table_size_bytes(48, 12, 8) == 8 * 2**36
    assert swap_space_for(2**64, 2**32) == 2**64 - 2**32
    print("oslib_c6_01: ok")
