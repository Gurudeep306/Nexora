"""Reference library for OS Chapter 6, Lesson 2 (page replacement: FIFO, OPT,
LRU, clock, Belady's anomaly).

Every algorithm simulates a reference string against a fixed number of frames
and returns a per-reference trace. The lesson's numbers, the viz scenes and
the check ch6_l02_page-replacement.py all come from this one implementation.

Conventions (GATE):
- Frames start empty; the first n distinct references always fault.
- A hit does not change FIFO order, but does refresh LRU/LFU positions and the
  clock reference bit.
- OPT evicts the resident page whose next use is furthest in the future
  (never used again = furthest possible).
- LRU evicts the least recently used page.
- Clock (second chance): a circular hand over the frames; on a fault, scan
  from the hand: if the reference bit is 1, clear it and advance; if 0, evict
  that frame. The hand advances past the new page.
- Enhanced clock uses (reference, dirty) pairs: evict the first frame with
  (0,0); else first with (0,1); else first with (1,0); else first with (1,1),
  clearing reference bits while scanning (two full passes at most).
- LFU evicts the least frequently used page (ties: least recently used).
- MFU evicts the most frequently used page (ties: most recently used).
- MRU evicts the most recently used page; LIFO evicts the last-in page.

    python3 content/gate-notes/_checks/os/oslib_c6_02.py     # self-test
"""
import json
import pathlib
import sys
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

VIZ = pathlib.Path(__file__).resolve().parents[2] / "os" / "viz"


# ── Trace simulation ─────────────────────────────────────────────────────────
def _trace(algo, refs, nframes, extra=None):
    """Run an eviction policy. `algo(state, i, refs, nframes)` returns the victim
    page (or None when a free frame is used). Returns a list of step dicts."""
    frames = []            # resident pages, display order
    load_order = []        # arrival order (FIFO/LIFO)
    last_use = {}          # page -> last reference index
    freq = {}              # page -> use count
    refbit = {}            # page -> reference bit (clock)
    dirty = {}             # page -> dirty bit (enhanced clock)
    hand = 0               # clock hand (index into frames)
    steps = []
    for i, p in enumerate(refs):
        hit = p in frames
        victim = None
        if hit:
            last_use[p] = i
            freq[p] = freq.get(p, 0) + 1
            refbit[p] = 1
        else:
            if len(frames) < nframes:
                frames.append(p)
                load_order.append(p)
            else:
                victim = algo(frames, load_order, last_use, freq, refbit, dirty, hand, i, refs, nframes)
                frames[frames.index(victim)] = p
                load_order.remove(victim)
                load_order.append(p)
            last_use[p] = i
            freq[p] = freq.get(p, 0) + 1
            refbit[p] = 1
        step = {"i": i, "ref": p, "hit": hit, "victim": victim,
                "frames": list(frames), "load": list(load_order),
                "last_use": dict(last_use), "freq": dict(freq),
                "refbit": dict(refbit), "dirty": dict(dirty)}
        if extra:
            step.update(extra(frames, load_order, last_use, freq, refbit, dirty, hand, i, refs, nframes, victim))
        steps.append(step)
        if extra is None and algo is _clock_step:
            pass
    return steps


def _next_use(p, i, refs):
    for j in range(i + 1, len(refs)):
        if refs[j] == p:
            return j
    return len(refs) + 10**9  # "never again" = furthest


def fifo(refs, nframes):
    def algo(frames, load_order, last_use, freq, refbit, dirty, hand, i, refs, n):
        return load_order[0]
    return _trace(algo, refs, nframes)


def opt(refs, nframes, lookahead=None):
    """Optimal. With lookahead=k, only the next k references (including the
    current one) are 'known' (GATE 2025-1's modified optimal)."""
    def algo(frames, load_order, last_use, freq, refbit, dirty, hand, i, refs, n):
        if lookahead is not None:
            window = refs[i:i + lookahead]
            best, best_key = None, None
            for p in frames:
                nxt = next((j for j in range(len(window)) if window[j] == p), None)
                key = (nxt is None, -(nxt if nxt is not None else -1))  # no-use first, then latest use
                key = (1 if nxt is None else 0, -(nxt or 0))
                if best is None or key > best_key:
                    best, best_key = p, key
            return best
        return max(frames, key=lambda p: _next_use(p, i, refs))
    return _trace(algo, refs, nframes)


def lru(refs, nframes):
    def algo(frames, load_order, last_use, freq, refbit, dirty, hand, i, refs, n):
        return min(frames, key=lambda p: last_use.get(p, -1))
    return _trace(algo, refs, nframes)


def lru_stack(refs, nframes, seed=()):
    """LRU as a stack: most-recently-used on top. `seed` is the initial stack
    bottom-first (GATE 1996 gives a pre-loaded LRU list). The resident set
    with n frames is always a subset of the set with n+1 frames (inclusion
    property)."""
    stack = list(seed)  # bottom (LRU) first
    steps = []
    for i, p in enumerate(refs):
        hit = p in stack
        if hit:
            stack.remove(p)
            stack.append(p)
        else:
            if len(stack) >= nframes:
                victim = stack.pop(0)
            else:
                victim = None
            stack.append(p)
        steps.append({"i": i, "ref": p, "hit": hit, "victim": victim,
                      "stack": list(reversed(stack))})  # top first
    return steps


def _clock_step(frames, load_order, last_use, freq, refbit, dirty, hand, i, refs, n):
    return None  # handled specially below


def clock(refs, nframes):
    """Second-chance / clock. `hand` is the index into the frame list."""
    frames, refbit = [], {}
    hand = 0
    steps = []
    for i, p in enumerate(refs):
        hit = p in frames
        victim = None
        if hit:
            refbit[p] = 1
        else:
            if len(frames) < nframes:
                frames.append(p)
                refbit[p] = 1
                if hand >= len(frames):
                    hand = 0
            else:
                while True:
                    cand = frames[hand]
                    if refbit.get(cand, 0) == 1:
                        refbit[cand] = 0
                        hand = (hand + 1) % nframes
                    else:
                        victim = cand
                        frames[hand] = p
                        refbit[p] = 1
                        hand = (hand + 1) % nframes
                        break
        steps.append({"i": i, "ref": p, "hit": hit, "victim": victim,
                      "frames": list(frames), "refbit": dict(refbit), "hand": hand})
    return steps


def enhanced_clock(refs, nframes, dirty_pages=()):
    """Clock with (reference, dirty) bits: prefer (0,0), then (0,1), then
    (1,0), then (1,1). Dirty pages are given in `dirty_pages`."""
    frames, refbit, dirty = [], {}, {}
    for p in dirty_pages:
        dirty[p] = 1
    hand = 0
    steps = []
    for i, p in enumerate(refs):
        hit = p in frames
        victim = None
        if hit:
            refbit[p] = 1
        else:
            if len(frames) < nframes:
                frames.append(p)
                refbit[p] = 1
                dirty.setdefault(p, 0)
                if hand >= len(frames):
                    hand = 0
            else:
                def pair(q):
                    return (refbit.get(q, 0), dirty.get(q, 0))
                # scan for the best victim class (0,0), (0,1), (1,0), (1,1);
                # each class gets up to two full passes, clearing R bits as we go
                victim = None
                for want in ((0, 0), (0, 1), (1, 0), (1, 1)):
                    for _ in range(2 * nframes):
                        cand = frames[hand]
                        if pair(cand) == want:
                            victim = cand
                            frames[hand] = p
                            refbit[p] = 1
                            dirty[p] = dirty.get(p, 0)
                            hand = (hand + 1) % nframes
                            break
                        refbit[cand] = 0
                        hand = (hand + 1) % nframes
                    if victim is not None:
                        break
        steps.append({"i": i, "ref": p, "hit": hit, "victim": victim,
                      "frames": list(frames), "refbit": dict(refbit),
                      "dirty": dict(dirty), "hand": hand})
    return steps


def lfu(refs, nframes):
    def algo(frames, load_order, last_use, freq, refbit, dirty, hand, i, refs, n):
        return min(frames, key=lambda p: (freq.get(p, 0), last_use.get(p, -1)))
    return _trace(algo, refs, nframes)


def mfu(refs, nframes):
    def algo(frames, load_order, last_use, freq, refbit, dirty, hand, i, refs, n):
        return max(frames, key=lambda p: (freq.get(p, 0), last_use.get(p, -1)))
    return _trace(algo, refs, nframes)


def mru(refs, nframes):
    def algo(frames, load_order, last_use, freq, refbit, dirty, hand, i, refs, n):
        return max(frames, key=lambda p: last_use.get(p, -1))
    return _trace(algo, refs, nframes)


def lifo(refs, nframes):
    def algo(frames, load_order, last_use, freq, refbit, dirty, hand, i, refs, n):
        return load_order[-1]
    return _trace(algo, refs, nframes)


def faults(steps):
    return sum(1 for s in steps if not s["hit"])


def fault_positions(steps):
    return [s["i"] + 1 for s in steps if not s["hit"]]  # 1-based reference numbers


# ── Belady's anomaly and stack algorithms ────────────────────────────────────
def belady_curve(refs, algo=fifo, max_frames=8):
    """Faults for each frame count 1..max_frames."""
    return {n: faults(algo(refs, n)) for n in range(1, max_frames + 1)}


def has_inclusion_property(refs, max_frames=6):
    """LRU/OPT are stack algorithms: at every instant the resident set with n
    frames is a subset of the set with n+1 frames, so more frames never hurt."""
    runs = {n: lru_stack(refs, n) for n in range(1, max_frames + 1)}
    for i in range(len(refs)):
        for n in range(1, max_frames):
            small = set(runs[n][i]["stack"][:n])
            big = set(runs[n + 1][i]["stack"][:n + 1])
            if not small <= big:
                return False, i
    return True, None


# ── Page buffering ───────────────────────────────────────────────────────────
def page_buffering(refs, total):
    """Page buffering model: main memory has `total` frames. While some frames
    are still free (the free-frame pool is non-empty) a fault is served from
    the pool and NO victim is evicted; once the process's pages fill memory,
    FIFO evicts and the victim's frame returns to the pool. Returns fifo-style
    steps plus a 'free_pool' counter (frames left in the pool)."""
    resident = []
    steps = []
    for i, p in enumerate(refs):
        hit = p in resident
        victim = None
        if not hit:
            if len(resident) < total:
                resident.append(p)
            else:
                victim = resident.pop(0)
                resident.append(p)
        steps.append({"i": i, "ref": p, "hit": hit, "victim": victim,
                      "frames": list(resident), "load": list(resident),
                      "last_use": {}, "freq": {}, "refbit": {}, "dirty": {},
                      "free_pool": total - len(resident)})
    return steps


# ── Address helpers ──────────────────────────────────────────────────────────
def page_of(addr, page_bits):
    return addr >> page_bits


def pages_of_addrs(addrs, page_bits):
    return [page_of(a, page_bits) for a in addrs]


# ── Viz output ───────────────────────────────────────────────────────────────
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
    f = float(x)
    return str(int(f)) if f == int(f) else f"{f:.4g}"


# ── Self-test on hand-checked cases ──────────────────────────────────────────
if __name__ == "__main__":
    R = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]   # Belady's string
    assert faults(fifo(R, 3)) == 9 and faults(fifo(R, 4)) == 10   # Belady
    assert faults(opt(R, 3)) == 7 and faults(opt(R, 4)) == 6
    assert faults(lru(R, 3)) == 10 and faults(lru(R, 4)) == 8
    # GATE 2007: 1,2,1,3,7,4,5,6,3,1 with 3 frames
    R07 = [1, 2, 1, 3, 7, 4, 5, 6, 3, 1]
    assert faults(opt(R07, 3)) == 7
    assert faults(lru(R07, 3)) == 9
    # GATE 2010: 100 distinct then reversed, 4 frames, FIFO
    big = list(range(1, 101)) + list(range(100, 0, -1))
    assert faults(fifo(big, 4)) == 196
    # GATE 2012: 1,2,3,2,4,1,3,2,4,1 with 3 frames
    R12 = [1, 2, 3, 2, 4, 1, 3, 2, 4, 1]
    assert faults(opt(R12, 3)) == 5 and faults(fifo(R12, 3)) == 6 and faults(lru(R12, 3)) == 9
    # GATE 2014-1: OPT on 1,2,3,4,2,1,5,3,2,4,6 with 3 frames
    assert faults(opt([1, 2, 3, 4, 2, 1, 5, 3, 2, 4, 6], 3)) == 7
    # GATE 2014-3: LRU on 4,7,6,1,7,6,1,2,7,2 with 3 frames
    assert faults(lru([4, 7, 6, 1, 7, 6, 1, 2, 7, 2], 3)) == 6
    # GATE 2022: LRU fault rate on 16 refs with 4 frames = 9/16 -> 0.6
    R22 = [7, 2, 7, 3, 2, 5, 3, 4, 6, 7, 7, 1, 5, 6, 1]
    assert faults(lru(R22, 4)) == 9 and round(faults(lru(R22, 4)) / 16, 1) == 0.6
    # IT 2008: 16-byte pages, 4 frames, LRU
    addrs = [0, 4, 8, 20, 24, 36, 44, 12, 68, 72, 80, 84, 28, 32, 88, 92]
    pg = pages_of_addrs(addrs, 4)
    st = lru(pg, 4)
    assert faults(st) == 7 and set(st[-1]["frames"]) == {1, 2, 4, 5}
    # GATE 1993: 1 2 3 4 1 3 5 2 1 5 4 3 2 3 with 4 frames
    R93 = [1, 2, 3, 4, 1, 3, 5, 2, 1, 5, 4, 3, 2, 3]
    assert fault_positions(lru(R93, 4)) == [1, 2, 3, 4, 7, 8, 11, 12, 13]
    assert fault_positions(fifo(R93, 4)) == [1, 2, 3, 4, 7, 9, 13, 14]
    # GATE 2025-1: modified OPT with 4-reference lookahead, 3 frames
    R25 = [1, 3, 2, 4, 2, 3, 1, 2, 4, 3, 1, 4]
    assert faults(opt(R25, 3, lookahead=4)) == 6
    # GATE 2016-1: 20 distinct pages twice, 10 frames: LIFO - OPT = 1
    R16 = list(range(1, 21)) * 2
    assert faults(lifo(R16, 10)) - faults(opt(R16, 10)) == 1
    # Inclusion property of LRU
    ok, bad = has_inclusion_property(R, 5)
    assert ok, bad
    print("oslib_c6_02: ok")
