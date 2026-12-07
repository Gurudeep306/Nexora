"""Reference library for OS Chapter 5, Lesson 4: the TLB and effective memory
access time (EMAT).

Everything the lesson and its scenes compute goes through this module:
address splitting, page tables, the TLB (fully associative and set-associative,
with ASIDs), TLB tag-bit and TLB-reach calculations, and every EMAT variant
GATE asks about (plain, TLB hit/miss, page faults, dirty pages, multilevel
page tables, per-instruction time).

    python3 content/gate-notes/_checks/os/ch5_l04_tlb.py   # re-derives everything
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


# ── Address splitting ────────────────────────────────────────────────────────

def split_va(va, va_bits, page_bits):
    """Split a virtual address into (vpn, offset). va is an int address."""
    if not 0 <= va < (1 << va_bits):
        raise ValueError("virtual address out of range")
    off = va & ((1 << page_bits) - 1)
    vpn = va >> page_bits
    return vpn, off


def va_fields(va_bits, page_bits, levels=1):
    """Bit layout of a virtual address: (vpn_bits, offset_bits) and, for
    multilevel tables, the per-level vpn slices (most significant first)."""
    vpn_bits = va_bits - page_bits
    if levels == 1:
        return vpn_bits, page_bits, [vpn_bits]
    if vpn_bits % levels:
        raise ValueError("vpn bits must split evenly across levels")
    per = vpn_bits // levels
    return vpn_bits, page_bits, [per] * levels


# ── Page tables ──────────────────────────────────────────────────────────────

class PageTable:
    """A single-level page table: vpn -> frame, stored in main memory."""

    def __init__(self, mapping=None):
        self.map = dict(mapping or {})

    def translate(self, vpn):
        return self.map[vpn]  # raises KeyError on a page fault


class TwoLevelTable:
    """Two-level page table: l1[i] -> PageTable for level 2."""

    def __init__(self, mapping=None):
        self.l1 = {}
        for (i, j), frame in (mapping or {}).items():
            self.l1.setdefault(i, {})[j] = frame

    def translate(self, i, j):
        return self.l1[i][j]


# ── TLB ──────────────────────────────────────────────────────────────────────

class TLBEntry:
    __slots__ = ("valid", "asid", "vpn", "frame", "dirty")

    def __init__(self, vpn, frame, asid=0, valid=True, dirty=False):
        self.valid = valid
        self.asid = asid
        self.vpn = vpn
        self.frame = frame
        self.dirty = dirty


class TLB:
    """A TLB. `ways` = 1 means fully associative; the set index is then unused.
    lookup(vpn, asid) -> entry or None (a miss). With ASIDs, an entry matches
    only when its asid equals the current one (unless asid is None)."""

    def __init__(self, entries, ways=1):
        self.entries = list(entries)
        self.ways = ways
        self.hits = 0
        self.misses = 0

    def lookup(self, vpn, asid=0):
        for e in self.entries:
            if e.valid and e.vpn == vpn and (asid is None or e.asid == asid):
                self.hits += 1
                return e
        self.misses += 1
        return None

    def insert(self, entry):
        self.entries.append(entry)

    def flush(self):
        """Context switch without ASIDs: every entry becomes invalid."""
        for e in self.entries:
            e.valid = False

    @property
    def hit_ratio(self):
        total = self.hits + self.misses
        return self.hits / total if total else 0.0


def tlb_sets(entries, ways):
    if entries % ways:
        raise ValueError("entries must be a multiple of ways")
    return entries // ways


def tlb_tag_bits(va_bits, page_bits, entries, ways=1):
    """Minimum tag bits per TLB entry: vpn bits minus the set-index bits.
    The tag must identify the vpn among all vpn values that map to one set."""
    vpn_bits = va_bits - page_bits
    sets = tlb_sets(entries, ways)
    index_bits = int(math.log2(sets))
    if 2 ** index_bits != sets:
        raise ValueError("sets must be a power of two")
    return vpn_bits - index_bits


def tlb_reach_bytes(entries, page_size):
    """TLB reach: how many bytes of memory the TLB entries can translate."""
    return entries * page_size


def tlb_size_bytes(entries, page_size, va_bits, pa_bits, asid_bits=0, control_bits=2):
    """Total TLB storage: entries x (asid + vpn + frame + control) bits."""
    vpn_bits = va_bits - int(math.log2(page_size))
    frame_bits = pa_bits - int(math.log2(page_size))
    entry_bits = asid_bits + vpn_bits + frame_bits + control_bits
    return entries * entry_bits // 8


# ── Effective memory access time ─────────────────────────────────────────────

def emat_no_tlb(mem_time, levels=1):
    """No TLB: every reference walks the page table in memory, then accesses
    the word: levels page-table accesses + 1 data access."""
    return (levels + 1) * mem_time


def emat_tlb(tlb_time, mem_time, hit, levels=1):
    """TLB with hit ratio `hit`; page table lives in memory. Hit: tlb + one
    memory access. Miss: tlb + levels page-table accesses + data access."""
    return hit * (tlb_time + mem_time) + (1 - hit) * (tlb_time + (levels + 1) * mem_time)


def emat_fault(mem_time, fault_time, p_fault):
    """Demand paging without a TLB: a fraction p_fault of accesses fault.
    A fault costs fault_time (which replaces the plain access in the usual
    GATE model)."""
    return (1 - p_fault) * mem_time + p_fault * fault_time


def emat_tlb_fault(tlb_time, mem_time, hit, fault_time, p_fault, levels=1):
    """TLB + demand paging. Convention (GATE 2020): the fault probability
    applies on the path that reaches the page table (the TLB-miss path is
    where the page-present bit is checked); on a hit the page is in memory."""
    base = emat_tlb(tlb_time, mem_time, hit, levels)
    miss = 1 - hit
    fault_cost = fault_time
    return base + miss * p_fault * fault_cost


def emat_tlb_fault_dirty(tlb_time, mem_time, hit, p_fault, p_dirty,
                         read_time, write_time=0, levels=1):
    """TLB + demand paging + dirty pages (GATE 2020 style): of the faults, a
    fraction p_dirty need a write-back (extra write_time) before the read."""
    base = emat_tlb(tlb_time, mem_time, hit, levels)
    miss = 1 - hit
    fault_cost = read_time + p_dirty * write_time
    return base + miss * p_fault * fault_cost


def emat_cache_tlb(tlb_time, cache_time, mem_time, tlb_hit, cache_hit, levels=1):
    """Physically addressed cache + TLB (GATE 2003 style): always pay the TLB
    lookup; on a TLB miss pay `levels` memory accesses for the page table;
    then the data comes from the cache (cache_time) with probability cache_hit,
    else from memory (mem_time)."""
    translation = tlb_time + (1 - tlb_hit) * levels * mem_time
    data = cache_hit * cache_time + (1 - cache_hit) * mem_time
    return translation + data


def emat_instruction(cpu_time, accesses, access_time, fault_time, p_fault_per_instr):
    """Effective time per instruction (GATE 2004 style): cpu_time plus
    `accesses` memory accesses at access_time each, plus the expected fault
    cost p_fault_per_instr * fault_time."""
    return cpu_time + accesses * access_time + p_fault_per_instr * fault_time


def fault_rate_from_emat(m, d, x):
    """GATE 2018: x = (1-p) m + p d  =>  p = (x - m) / (d - m)."""
    return (x - m) / (d - m)


def solve_fault_rate(mem_time, fault_time, dirty_time, p_dirty_given_fault, emat):
    """IT 2007: emat = (1-p) mem + p (fault + p_dirty * dirty) — solve the
    quadratic for p in [0, 1] and return it."""
    # emat = mem + p (fault - mem) + p^2 p_dirty dirty
    a = p_dirty_given_fault * dirty_time
    b = fault_time - mem_time
    c = mem_time - emat
    disc = b * b - 4 * a * c
    if disc < 0:
        raise ValueError("no real solution")
    r1 = (-b + math.sqrt(disc)) / (2 * a)
    r2 = (-b - math.sqrt(disc)) / (2 * a)
    roots = [r for r in (r1, r2) if 0 <= r <= 1]
    if len(roots) != 1:
        raise ValueError(f"expected one root in [0,1], got {roots}")
    return roots[0]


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
    assert split_va(0x12345678, 32, 12) == (0x12345, 0x678)
    assert va_fields(32, 12) == (20, 12, [20])
    assert va_fields(32, 12, levels=2) == (20, 12, [10, 10])
    assert tlb_tag_bits(32, 12, 128, ways=4) == 15          # GATE 2006
    assert tlb_tag_bits(40, 13, 128, ways=4) == 22           # GATE 2015-2
    assert tlb_tag_bits(16, 9, 16, ways=1) == 3              # GATE 1999
    assert emat_tlb(10, 80, 0.6) == 122                      # GATE 2014-3
    assert emat_tlb(10, 50, 0.9) == 65                       # IT 2008
    assert abs(emat_fault(20, 10_000_000, 1e-6) - 30) < 1e-4  # GATE 2011
    assert abs(emat_fault(1, 10_000, 0.0001) - 1.9999) < 1e-9  # GATE 2000 (µs units)
    assert abs(emat_tlb_fault_dirty(20, 100, 0.95, 0.10, 0.20, 5000, 5000) - 155) < 1e-9  # GATE 2020
    assert abs(emat_cache_tlb(1, 1, 10, 0.96, 0.90, levels=2) - 3.7) < 1e-9           # GATE 2003
    assert emat_instruction(100, 2, 165, 8_000_000, 1e-4) == 1230  # GATE 2004
    assert fault_rate_from_emat(100, 10_000_000, 200) - 100 / (10_000_000 - 100) < 1e-12  # GATE 2018
    assert tlb_reach_bytes(128, 8192) == 128 * 8192          # GATE 2019
    assert tlb_size_bytes(256, 4096, 36, 30, asid_bits=4) == 1536  # GATE 2026-2 (64 GB VA)
    # IT 2007: EAT = (1-p)*1 + p*(100 + p*300) = 3  ->  300p^2 + 99p - 2 = 0
    disc = 99 ** 2 + 4 * 300 * 2
    p_it2007 = (-99 + math.sqrt(disc)) / 600
    assert abs(p_it2007 - 0.0191) < 1e-3
    print("memlib_04: ok")
