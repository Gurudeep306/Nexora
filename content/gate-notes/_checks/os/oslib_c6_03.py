"""Reference library for OS Chapter 6, Lesson 3: working sets and thrashing.

Everything the lesson and its scenes compute goes through this module: the
working-set model W(t, Delta) (GATE's convention: a reference faults when the
page is not among the previous Delta references; the frames a process needs at
time t are |W(t, Delta)| including the current reference), the thrashing curve
(CPU utilisation against the degree of multiprogramming), the page-fault
frequency (PFF) control scheme, program-structure fault counting (row- vs
column-major array traversal under LRU), TLB reach against the working set,
and the working-set strategy for preventing thrashing (suspend / resume).

    python3 content/gate-notes/_checks/os/ch6_l03_working-sets-thrashing.py
"""
import json
import pathlib
import sys
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
VIZ = ROOT / "content" / "gate-notes" / "os" / "viz"


# ── Working-set model ────────────────────────────────────────────────────────

class WorkingSet:
    """The working-set model with window Delta, GATE's convention.

    reference(p) at time t: the page faults iff it is NOT among the distinct
    pages referenced in the window of the previous Delta references
    (W(t-1, Delta)); afterwards W(t, Delta) — the distinct pages of the last
    Delta references INCLUDING the current one — is the set of pages the
    process needs, so it needs |W(t, Delta)| frames.
    """

    def __init__(self, delta, initial=()):
        """initial: iterable of (time, page) history before t = 1, e.g.
        [(-2, 'e'), (-1, 'd'), (0, 'a')] for an initial working set {a, d, e}."""
        if delta <= 0:
            raise ValueError("delta must be positive")
        self.delta = delta
        self.hist = dict(initial)          # time -> page
        self.t = max(self.hist, default=0)
        self.faults = 0
        self.hits = 0
        self.sizes = []                    # |W(t, Delta)| after each reference
        self.trace = []                    # per-reference records

    def _window(self, upto):
        """Distinct pages referenced at times in (upto - Delta, upto]."""
        return {p for i, p in self.hist.items() if upto - self.delta < i <= upto}

    def reference(self, page):
        self.t += 1
        t = self.t
        before = self._window(t - 1)      # W(t-1, Delta)
        fault = page not in before
        if fault:
            self.faults += 1
        else:
            self.hits += 1
        self.hist[t] = page
        after = self._window(t)            # W(t, Delta)
        self.sizes.append(len(after))
        self.trace.append({"t": t, "page": page, "fault": fault,
                           "ws_before": sorted(before), "ws_after": sorted(after),
                           "frames": len(after)})
        return "fault" if fault else "hit"

    @property
    def avg_frames(self):
        return sum(self.sizes) / len(self.sizes) if self.sizes else 0.0


def working_set_trace(refs, delta, initial=()):
    """Run a reference string through the working-set model."""
    ws = WorkingSet(delta, initial)
    events = [ws.reference(p) for p in refs]
    return ws, events


# ── LRU page replacement (for program-structure fault counts) ────────────────

class LRU:
    """LRU page replacement with n_frames; list order = least to most recent."""

    def __init__(self, n_frames):
        if n_frames <= 0:
            raise ValueError("need at least one frame")
        self.n_frames = n_frames
        self.frames = []
        self.faults = 0
        self.hits = 0

    def reference(self, page):
        if page in self.frames:
            self.frames.remove(page)
            self.frames.append(page)
            self.hits += 1
            return "hit"
        self.faults += 1
        if len(self.frames) >= self.n_frames:
            self.frames.pop(0)             # evict least recently used
        self.frames.append(page)
        return "fault"


def lru_faults(pages, n_frames):
    lru = LRU(n_frames)
    for p in pages:
        lru.reference(p)
    return lru.faults, lru.hits


# ── Program structure: 2-D array traversal ───────────────────────────────────

def array_pages(rows, cols, elems_per_page, order):
    """Page sequence touched when traversing a rows x cols row-major array.

    order='row': for i: for j: A[i][j]   (consecutive memory)
    order='col': for i: for j: A[j][i]   (stride = cols elements)
    Element A[r][c] lives at index r*cols + c; page = index // elems_per_page.
    """
    if elems_per_page <= 0 or cols <= 0:
        raise ValueError("bad array geometry")
    if order == "row":
        return [(i * cols + j) // elems_per_page for i in range(rows) for j in range(cols)]
    if order == "col":
        return [(j * cols + i) // elems_per_page for i in range(cols) for j in range(rows)]
    raise ValueError("order must be 'row' or 'col'")


def array_faults(rows, cols, elems_per_page, n_frames, order):
    """(faults, hits, distinct pages) for a traversal under LRU."""
    pages = array_pages(rows, cols, elems_per_page, order)
    f, h = lru_faults(pages, n_frames)
    return f, h, len(set(pages))


# ── Thrashing: CPU utilisation vs degree of multiprogramming ─────────────────

def thrashing_curve(per_process_pages, total_frames, max_dmp,
                    io_share=0.5, fault_factor=1000.0):
    """A small model of the classic thrashing curve.

    With d processes each needing per_process_pages pages and total_frames
    frames, each process gets total_frames/d frames. A well-fed process keeps
    the CPU busy a fraction io_share of its lifetime (the rest is I/O waits),
    so d processes give utilisation min(1, d * io_share). Once frames per
    process drop below the working-set size, every reference faults: each
    process makes progress fault_factor times slower, and the utilisation
    collapses to d * io_share / fault_factor.

    Returns a list of (dmp, utilisation) pairs with utilisation in [0, 1].
    """
    if max_dmp <= 0 or total_frames <= 0 or not 0 < io_share <= 1:
        raise ValueError("bad parameters")
    curve = []
    for d in range(1, max_dmp + 1):
        frames_each = total_frames / d
        if frames_each >= per_process_pages:
            util = min(1.0, d * io_share)
        else:
            util = min(1.0, d * io_share / fault_factor)
        curve.append((d, util))
    return curve


def thrashing_point(per_process_pages, total_frames):
    """The degree of multiprogramming at which frames per process drops below
    the working-set size — the knee of the curve where thrashing begins."""
    return total_frames // per_process_pages


# ── Page-fault frequency (PFF) control ───────────────────────────────────────

def pff_decision(pff, upper, lower):
    """PFF replacement control: returns 'suspend', 'resume' or 'keep'.

    If the page-fault frequency of a process exceeds the upper bound, the
    process gets more frames (or, in the suspend variant, is suspended if no
    frames are free); below the lower bound it may give frames back.
    """
    if not 0 <= lower < upper:
        raise ValueError("need 0 <= lower < upper")
    if pff > upper:
        return "too-high"
    if pff < lower:
        return "too-low"
    return "ok"


def pff_frames(pff, upper, lower, frames, min_frames, max_frames):
    """The PFF rule for how many frames a process should hold.

    pff > upper  -> the process is thrashing: it needs MORE frames (allocate up
                    to max_frames; if none are free the working-set strategy
                    suspends it instead).
    pff < lower  -> it has spare frames: give one back (down to min_frames).
    otherwise    -> keep.
    """
    if pff > upper:
        return min(max_frames, frames + 1), "needs more frames"
    if pff < lower:
        return max(min_frames, frames - 1), "can give one back"
    return frames, "keep"


# ── Working-set strategy: suspend / resume (GATE IT 2006) ───────────────────

def ws_strategy_decision(ws_sizes, total_frames, suspended=()):
    """The working-set strategy for preventing thrashing.

    sum of the working sets of all RUNNING processes must fit in the frames:
    if sum(ws_sizes of running) > total_frames, suspend the process(es) whose
    working set is largest until it fits; if there are enough spare frames,
    a suspended process may be resumed (another process initiated).

    Returns (action, running) where action is 'initiate' | 'suspend' | 'keep'.
    """
    running = [i for i in range(len(ws_sizes)) if i not in suspended]
    total = sum(ws_sizes[i] for i in running)
    if total <= total_frames:
        spare = total_frames - total
        waiting = [ws_sizes[i] for i in range(len(ws_sizes)) if i in suspended]
        # initiate (resume) a suspended process only if its working set fits in the spare frames
        if waiting and min(waiting) <= spare:
            return "initiate", running
        return "keep", running
    # suspend the largest working set among the running processes
    victim = max(running, key=lambda i: ws_sizes[i])
    return "suspend", [i for i in running if i != victim]


# ── TLB reach vs the working set ─────────────────────────────────────────────

def tlb_reach(entries, page_size):
    """Total bytes whose translations the TLB can hold: entries x page size."""
    return entries * page_size


def tlb_covers_ws(entries, page_size, ws_pages):
    """True if the TLB reach covers the whole working set (in pages)."""
    return tlb_reach(entries, page_size) >= ws_pages * page_size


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
    # GATE 1992: refs c c d b c e c e a d, Delta = 4, initial WS {a, d, e}
    # (a@0, d@-1, e@-2) -> 5 faults, average 3.2 frames.
    ws, ev = working_set_trace(list("ccdbcecead"), 4,
                               initial=[(-2, "e"), (-1, "d"), (0, "a")])
    assert ws.faults == 5 and ws.hits == 5
    assert abs(ws.avg_frames - 3.2) < 1e-12
    # GATE 2023: D[128][128], 512 elements per frame, 30 frames, LRU,
    # column traversal D[j][i] -> 4096 faults; row traversal -> 32.
    fc, hc, dc = array_faults(128, 128, 512, 30, "col")
    fr, hr, dr = array_faults(128, 128, 512, 30, "row")
    assert (fc, dc) == (4096, 32) and (fr, dr) == (32, 32)
    assert fc == 128 * 32 and fr == 32
    # Thrashing knee: 100 frames, each process needs 10 -> knee at d = 10.
    assert thrashing_point(10, 100) == 10
    curve = thrashing_curve(10, 100, 20)
    assert len(curve) == 20 and all(0 <= u <= 1 for _, u in curve)
    # PFF rules.
    assert pff_decision(0.5, 0.4, 0.1) == "too-high"
    assert pff_decision(0.05, 0.4, 0.1) == "too-low"
    assert pff_decision(0.2, 0.4, 0.1) == "ok"
    assert pff_frames(0.5, 0.4, 0.1, 5, 2, 8) == (6, "needs more frames")
    assert pff_frames(0.05, 0.4, 0.1, 5, 2, 8) == (4, "can give one back")
    assert pff_frames(0.2, 0.4, 0.1, 5, 2, 8) == (5, "keep")
    # Working-set strategy (IT 2006): sum of WS sizes > frames -> suspend.
    assert ws_strategy_decision([4, 5, 3], 10) == ("suspend", [0, 2])
    assert ws_strategy_decision([4, 5, 3], 12) == ("keep", [0, 1, 2])
    assert ws_strategy_decision([6, 4, 5], 16, suspended=(2,)) == ("initiate", [0, 1])
    assert ws_strategy_decision([6, 4, 7], 16, suspended=(2,)) == ("keep", [0, 1])
    # TLB reach.
    assert tlb_reach(128, 4096) == 512 * 1024
    assert tlb_covers_ws(128, 4096, 128) and not tlb_covers_ws(128, 4096, 129)
    print("oslib_c6_03: ok")
