"""Reference memory-management library for OS Chapter 5, Lesson 1 (contiguous allocation).

Every number in the lesson, its practice questions, its PYQ keys and its
animations is computed here, never by hand. Run directly, it self-tests
against cases small enough to check by hand.

Conventions (the ones GATE uses; the lesson states them):

- Memory sizes are in KB with 1 KB = 1024 bytes unless a question says
  otherwise (GATE 2026 states $1\\text{K} = 2^{10}$).
- Addresses are byte addresses. A process's **logical address space** is
  [0, limit); the **base register** holds its starting physical address; the
  MMU computes physical = base + logical and traps if logical >= limit.
- A variable-partition memory is a list of blocks in address order; a block is
  either free (job=None, a "hole") or allocated to a job.
- Fit strategies scan the holes: first fit = first hole that is big enough,
  best fit = smallest such hole, worst fit = largest, next fit = first such
  hole at or after a rotating pointer.
- Fixed partitions never split: a job goes into a partition that is big
  enough; the partition minus the job is internal fragmentation.
- Swapping: a process is swapped out to the swap space on disk and later
  swapped back in; swap time = size / transfer rate, out and back both count.
"""
import json
import pathlib
import sys
from fractions import Fraction
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
CONTENT = ROOT / "content" / "gate-notes" / "os"
VIZ = CONTENT / "viz"


class Trap(Exception):
    """The MMU raises a trap: the logical address is outside [0, limit)."""


# ── Address binding and the MMU ──────────────────────────────────────────────

def split_address(addr, page_size):
    """Split a byte address into (page number, offset) for a page size."""
    return addr // page_size, addr % page_size


def translate(logical, base, limit):
    """MMU translation with base and limit registers. Raises Trap if logical >= limit."""
    if logical < 0 or logical >= limit:
        raise Trap(f"logical {logical} outside [0, {limit})")
    return base + logical


class PageTable:
    """A flat page table: vpn -> frame. Used for the paging preview."""

    def __init__(self, mapping):
        self.mapping = dict(mapping)

    def translate(self, va, page_size):
        vpn, off = split_address(va, page_size)
        if vpn not in self.mapping:
            raise Trap(f"page {vpn} not present")
        return self.mapping[vpn] * page_size + off


def emat(tlb_hit, tlb_time, mem_time, fault_rate=0, fault_time=0):
    """Effective memory access time with a TLB (preview of the TLB lesson)."""
    t = Fraction(tlb_hit) * (Fraction(tlb_time) + Fraction(mem_time))
    t += (1 - Fraction(tlb_hit)) * (Fraction(tlb_time) + 2 * Fraction(mem_time))
    if fault_rate:
        t = (1 - Fraction(fault_rate)) * t + Fraction(fault_rate) * Fraction(fault_time)
    return t


# ── Variable-partition memory ────────────────────────────────────────────────

class Block:
    __slots__ = ("start", "size", "job")

    def __init__(self, start, size, job=None):
        self.start, self.size, self.job = start, size, job

    @property
    def free(self):
        return self.job is None


class Memory:
    """Contiguous variable-partition memory (MVT)."""

    def __init__(self, size, blocks=None):
        self.size = size
        self.blocks = blocks if blocks is not None else [Block(0, size)]
        self.next_ptr = 0  # for next fit

    def holes(self):
        return [b for b in self.blocks if b.free]

    def used(self):
        return [b for b in self.blocks if not b.free]

    def total_free(self):
        return sum(b.size for b in self.holes())

    def largest_hole(self):
        return max((b.size for b in self.holes()), default=0)

    def _pick(self, size, strategy):
        hs = self.holes()
        fitting = [b for b in hs if b.size >= size]
        if not fitting:
            return None
        if strategy == "first":
            return fitting[0]
        if strategy == "best":
            return min(fitting, key=lambda b: b.size)
        if strategy == "worst":
            return max(fitting, key=lambda b: b.size)
        if strategy == "next":
            after = [b for b in fitting if b.start >= self.next_ptr]
            return after[0] if after else fitting[0]
        raise ValueError(strategy)




def mem_from(spec):
    """spec: list of (size, job|None) in address order -> Memory."""
    m = Memory(sum(s for s, _ in spec))
    m.blocks = []
    at = 0
    for s, job in spec:
        m.blocks.append(Block(at, s, job))
        at += s
    return m


def allocate(m, job, size, strategy="first"):
    """Allocate in a Memory; returns (start, leftover_size) or None."""
    b = m._pick(size, strategy)
    if b is None:
        return None
    start, orig = b.start, b.size
    if strategy == "next":
        m.next_ptr = start + size
    b.job, b.size = job, size
    leftover = orig - size
    if leftover:
        idx = m.blocks.index(b)
        m.blocks.insert(idx + 1, Block(start + size, leftover))
    return start, leftover


def deallocate(m, job):
    """Free the block of `job`; merges with free neighbours."""
    for i, b in enumerate(m.blocks):
        if b.job == job:
            b.job = None
            break
    else:
        raise KeyError(job)
    merged = []
    for b in m.blocks:
        if merged and merged[-1].free and b.free:
            merged[-1].size += b.size
        else:
            merged.append(b)
    m.blocks = merged


def external_fragmentation(m):
    """(total free, largest hole): free memory that no single request can use."""
    return m.total_free(), m.largest_hole()


def compact(m):
    """Compaction: move all used blocks to low addresses, holes merge at the top.
    Returns the relocation list [(job, old_start, new_start)]."""
    reloc = []
    at = 0
    for b in m.blocks:
        if not b.free:
            reloc.append((b.job, b.start, at))
            b.start = at
            at += b.size
    free_total = m.total_free()
    m.blocks = [b for b in m.blocks if not b.free]
    if free_total:
        m.blocks.append(Block(at, free_total))
    return reloc


# ── Fixed partitions ─────────────────────────────────────────────────────────

def fixed_allocate(partitions, jobs, strategy="first"):
    """partitions: sizes (never split). jobs: list of (name, size) in arrival order.
    Returns {job: (partition_index, start)} and the internal fragmentation list.
    A job that fits no free partition waits (see simulate_queue for the timed case)."""
    free = list(range(len(partitions)))  # indexes of free partitions
    alloc, frag = {}, []
    for name, size in jobs:
        fitting = [i for i in free if partitions[i] >= size]
        if not fitting:
            continue
        if strategy == "first":
            i = fitting[0]
        elif strategy == "best":
            i = min(fitting, key=lambda k: partitions[k])
        elif strategy == "worst":
            i = max(fitting, key=lambda k: partitions[k])
        else:
            raise ValueError(strategy)
        free.remove(i)
        alloc[name] = (i, 0)
        frag.append(partitions[i] - size)
    return alloc, frag


def simulate_queue(partitions, jobs, strategy="best"):
    """Fixed partitions, requests queued FCFS at t=0, each job runs `time` once
    allocated; when a block frees, waiting requests are tried in queue order
    (best fit among the free blocks). Returns {name: completion_time}."""
    jobs = list(jobs)  # (name, size, time)
    free = [(i, s) for i, s in enumerate(partitions)]  # (index, size)
    running = []  # (end_time, name, index)
    queue = list(jobs)
    done = {}
    t = 0

    def try_allocate(now):
        nonlocal queue
        progressed = True
        while progressed:
            progressed = False
            for j in list(queue):
                name, size, dur = j
                fitting = [(i, s) for i, s in free if s >= size]
                if not fitting:
                    continue
                if strategy == "best":
                    i, s = min(fitting, key=lambda x: x[1])
                elif strategy == "first":
                    i, s = fitting[0]
                else:
                    raise ValueError(strategy)
                free.remove((i, s))
                queue.remove(j)
                running.append((now + dur, name, i))
                progressed = True

    try_allocate(0)
    while queue or running:
        t = min([e for e, _, _ in running] + [float("inf")])
        finished = [r for r in running if r[0] == t]
        for end, name, i in finished:
            running.remove((end, name, i))
            done[name] = end
            free.append((i, partitions[i]))
        try_allocate(t)
    return done


# ── Swapping ─────────────────────────────────────────────────────────────────

def swap_time(size_kb, rate_kb_per_s, both=True):
    """Time to swap a process of size_kb at rate_kb_per_s (out, and back in if both)."""
    t = Fraction(size_kb, rate_kb_per_s)
    return 2 * t if both else t


# ── The 50-percent rule ──────────────────────────────────────────────────────

def fifty_percent_rule(n):
    """Worst case: n equal used blocks alternating with n equal holes of the same
    size -> the fraction of memory that is holes. Returns (used, holes, fraction)."""
    used = n
    holes = n  # n used blocks create up to n+1 holes; worst case equal split uses n holes
    return used, holes, Fraction(holes, used + holes)


# ── Scene writing ────────────────────────────────────────────────────────────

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
    x = Fraction(x)
    return str(x.numerator) if x.denominator == 1 else f"{float(x):g}"


# ── Self-test on cases small enough to check by hand ─────────────────────────

def _self_test():
    # MMU base/limit.
    assert translate(346, 1000, 500) == 1346
    try:
        translate(500, 1000, 500)
        raise AssertionError("expected Trap")
    except Trap:
        pass
    # Address splitting.
    assert split_address(5013, 4096) == (1, 917)
    pt = PageTable({0: 5, 1: 9})
    assert pt.translate(5013, 4096) == 9 * 4096 + 917
    # 1994 heap, first fit vs best fit.
    heap = mem_from([(50, "U1"), (150, None), (300, "U2"), (350, None), (600, "U3")])
    reqs = [300, 25, 125, 50]
    ff = [allocate(heap, f"R{i}", r, "first") for i, r in enumerate(reqs)]
    assert all(x is not None for x in ff), ff
    heap2 = mem_from([(50, "U1"), (150, None), (300, "U2"), (350, None), (600, "U3")])
    bf = [allocate(heap2, f"R{i}", r, "best") for i, r in enumerate(reqs)]
    assert bf[:3] is not None and bf[3] is None, bf
    # 1995 jobs sequence, first fit.
    m = Memory(1000)
    assert allocate(m, "J1", 200, "first") == (0, 800)
    assert allocate(m, "J2", 350, "first") == (200, 450)
    assert allocate(m, "J3", 300, "first") == (550, 150)
    deallocate(m, "J1")
    assert allocate(m, "J4", 120, "first") == (0, 80)
    assert allocate(m, "J5", 150, "first") == (850, 0)
    assert allocate(m, "J6", 80, "first") == (120, 0)
    # same under best fit: J6 fails.
    m = Memory(1000)
    for j, s in [("J1", 200), ("J2", 350), ("J3", 300)]:
        allocate(m, j, s, "best")
    deallocate(m, "J1")
    assert allocate(m, "J4", 120, "best") == (850, 30)
    assert allocate(m, "J5", 150, "best") == (0, 50)
    assert allocate(m, "J6", 80, "best") is None
    # 1996: free 540 split into at most 3 holes -> smallest denied = ceil(540/3)+1.
    import math
    assert math.ceil(540 / 3) + 1 == 181
    # Fixed partitions, 2015: 200,400,600,500,300,250 vs 357,210,468,491 best fit.
    alloc, frag = fixed_allocate([200, 400, 600, 500, 300, 250],
                                 [("P1", 357), ("P2", 210), ("P3", 468), ("P4", 491)], "best")
    assert alloc == {"P1": (1, 0), "P2": (5, 0), "P3": (3, 0), "P4": (2, 0)}, alloc
    assert sorted(i for i in range(6) if i not in {v[0] for v in alloc.values()}) == [0, 4]
    # Queued fixed-partition simulations (1998-a-59-b and it-2007-cs-11 -> 19).
    d = simulate_queue([4, 8, 20, 2], [(f"J{i+1}", s, t) for i, (s, t) in enumerate(
        [(2, 4), (14, 10), (3, 2), (6, 1), (6, 4), (10, 1), (20, 8), (2, 6)])])
    assert d["J7"] == 19, d
    d = simulate_queue([4, 8, 20, 2], [(f"J{i+1}", s, t) for i, (s, t) in enumerate(
        [(2, 4), (14, 10), (3, 2), (6, 8), (6, 4), (10, 1), (7, 8), (20, 6)])])
    assert d["J7"] == 19, d
    # 2026: holes 20,4,25,18,7,9,15,12; P1 16 -> 18 (left 2), P2 9 -> 9 (left 0).
    m = mem_from([(20, None), (4, None), (25, None), (18, None), (7, None), (9, None), (15, None), (12, None)])
    assert allocate(m, "P1", 16, "best") == (20 + 4 + 25, 2)
    assert allocate(m, "P2", 9, "best") == (20 + 4 + 25 + 18 + 7, 0)
    assert sum(1 for b in m.holes() if b.size < 8) == 3
    # Compaction merges holes.
    m = mem_from([(100, "A"), (50, None), (200, "B"), (80, None), (70, "C")])
    reloc = compact(m)
    assert reloc == [("A", 0, 0), ("B", 150, 100), ("C", 430, 300)], reloc
    assert m.total_free() == 130 and m.largest_hole() == 130
    assert [b.job for b in m.blocks] == ["A", "B", "C", None]
    # 50-percent rule.
    assert fifty_percent_rule(8) == (8, 8, Fraction(1, 2))
    # Swapping: 4 MB at 2 MB/s, out and back = 4 s (1 MB = 1024 KB).
    assert swap_time(4 * 1024, 2 * 1024) == 4
    print("memlib_01 self-test: ok")


if __name__ == "__main__":
    _self_test()
