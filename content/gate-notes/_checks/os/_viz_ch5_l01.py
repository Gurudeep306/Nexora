"""Scenes for OS Chapter 5, Lesson 1 (contiguous allocation), generated from memlib_01.

Memory strips are drawn as `gantt` timelines whose time axis is the address
axis, so step patches carry addresses (layout independent) and only the
canvas geometry differs between the wide and narrow builds.

    python3 content/gate-notes/_checks/os/_viz_ch5_l01.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch5_l01.py           # check they are current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_01 import (mem_from, allocate, deallocate, compact,  # noqa: E402
                      external_fragmentation, fixed_allocate,
                      swap_time, fmt, save_viz)
from _vizkit import responsive, num  # noqa: E402

TOTAL = 1450  # units in the 1994 heap: 50 + 150 + 300 + 350 + 600


def mem_bars(blocks, hole_tone="muted", used_tone="subject"):
    """gantt bars for a list of blocks, in address units."""
    out = []
    for b in blocks:
        if b.free:
            out.append({"from": num(b.start), "to": num(b.start + b.size), "label": f"free {b.size}",
                        "tone": hole_tone, "fill": "none"})
        else:
            out.append({"from": num(b.start), "to": num(b.start + b.size), "label": f"{b.job} {b.size}",
                        "tone": used_tone, "fill": used_tone})
    return out


# ── 1. Address binding: compile, load, run time ─────────────────────────────
BIND_CODE = [
    "int x;                  // a variable",
    "... = x;                // read x",
    "load [100], R1          // compiled: absolute addr 100",
    "base register = 5000    // set once by the loader",
    "MMU: physical = base + logical   // every access, at run time",
]


def binding():
    def build(W):
        wide = W > 400
        if wide:
            pos = {"src": (16, 56), "obj": (176, 56), "ldr": (356, 56), "mmu": (516, 56)}
            bw = {"src": 130, "obj": 150, "ldr": 130, "mmu": 108}
            code_y, phys_y = 170, 140
        else:
            pos = {"src": (14, 40), "obj": (14, 96), "ldr": (14, 152), "mmu": (14, 208)}
            bw = {"src": 150, "obj": 180, "ldr": 160, "mmu": 170}
            code_y, phys_y = 300, 268
        els = [
            {"id": "src", "type": "box", "x": pos["src"][0], "y": pos["src"][1], "w": bw["src"], "h": 44, "label": "source code", "size": 13},
            {"id": "a1", "type": "arrow", "from": "src", "to": "obj", "tone": "muted"},
            {"id": "obj", "type": "box", "x": pos["obj"][0], "y": pos["obj"][1], "w": bw["obj"], "h": 44, "label": "load [100], R1", "mono": True, "size": 12},
            {"id": "a2", "type": "arrow", "from": "obj", "to": "ldr", "tone": "muted"},
            {"id": "ldr", "type": "box", "x": pos["ldr"][0], "y": pos["ldr"][1], "w": bw["ldr"], "h": 44, "label": "loader: base = 5000", "mono": True, "size": 12},
            {"id": "a3", "type": "arrow", "from": "ldr", "to": "mmu", "tone": "muted"},
            {"id": "mmu", "type": "box", "x": pos["mmu"][0], "y": pos["mmu"][1], "w": bw["mmu"], "h": 44, "label": "MMU", "tone": "accent", "fill": "accent", "size": 14},
            {"id": "phys", "type": "text", "x": W / 2, "y": phys_y, "anchor": "middle", "text": "physical address = 5100", "mono": True, "weight": "bold", "size": 14},
            {"id": "code", "type": "code", "x": 14 if not wide else 16, "y": code_y, "w": W - 28 if not wide else W - 32, "lineH": 24, "lines": BIND_CODE, "size": 12},
        ]
        return {"title": "Address binding at compile, load and run time", "height": 420 if wide else 470,
                "intro": "A program refers to its variable x by some address. When that address becomes a real memory location is the binding time. Compile-time binding fixes it forever; load-time binding fixes it once when the program is loaded; run-time binding adds the base register on every access.",
                "elements": els, "steps": [
                    {"caption": "The compiler turns source into object code. If it binds addresses now, every reference to x becomes a fixed absolute address, here 100. The program can then only ever run at physical address 100: compile-time binding cannot be moved later.",
                     "patches": [{"id": "obj", "set": {"tone": "accent", "fill": "accent"}}, {"id": "code", "set": {"current": 2}}]},
                    {"caption": "The loader places the program at base 5000 and adds a relocation constant: the reference becomes 5100. This is load-time binding — fixed once, when the program is loaded; moving the program means reloading it.",
                     "patches": [{"id": "obj", "set": {"tone": "ink", "fill": "none", "label": "load [5100], R1"}}, {"id": "ldr", "set": {"tone": "accent", "fill": "accent"}}, {"id": "phys", "set": {"text": "physical address = 5100"}}, {"id": "code", "set": {"current": 3}}]},
                    {"caption": "With run-time binding the code keeps the logical address 100 and the MMU adds the base register on every access: physical = base + logical = 5000 + 100 = 5100. If the OS later swaps the process to base 40000, the same instruction reads 40100 — no change to the code.",
                     "patches": [{"id": "obj", "set": {"label": "load [100], R1"}}, {"id": "ldr", "set": {"tone": "warning", "fill": "warning", "label": "base register = 40000"}}, {"id": "phys", "set": {"text": "physical address = 40100"}}, {"id": "code", "set": {"current": 4}}]},
                ]}

    return responsive(build)


# ── 2. The MMU: base and limit registers ─────────────────────────────────────
def mmu():
    def build(W):
        wide = W > 400
        if wide:
            els = [
                {"id": "log", "type": "box", "x": 20, "y": 60, "w": 170, "h": 46, "label": "logical = 346", "mono": True, "size": 13},
                {"id": "base", "type": "box", "x": 20, "y": 130, "w": 170, "h": 46, "label": "base = 1000", "mono": True, "size": 13},
                {"id": "lim", "type": "box", "x": 20, "y": 200, "w": 170, "h": 46, "label": "limit = 500", "mono": True, "size": 13},
                {"id": "a1", "type": "arrow", "from": "log", "to": "mmu"},
                {"id": "a2", "type": "arrow", "from": "base", "to": "mmu"},
                {"id": "a3", "type": "arrow", "from": "lim", "to": "mmu", "label": "check < limit"},
                {"id": "mmu", "type": "box", "x": 300, "y": 120, "w": 130, "h": 60, "label": "MMU", "tone": "accent", "fill": "accent", "size": 16},
                {"id": "a4", "type": "arrow", "from": "mmu", "to": "phys"},
                {"id": "phys", "type": "box", "x": 500, "y": 120, "w": 124, "h": 60, "label": "physical = 1346", "mono": True, "tone": "success", "fill": "success", "size": 13},
                {"id": "a5", "type": "arrow", "from": "mmu", "to": "trap", "curve": 0.3, "hidden": True},
                {"id": "trap", "type": "box", "x": 500, "y": 220, "w": 124, "h": 52, "label": "trap to OS", "tone": "danger", "fill": "danger", "hidden": True, "size": 13},
                {"id": "note", "type": "text", "x": 20, "y": 310, "text": "", "size": 13, "anchor": "start"},
            ]
        else:
            els = [
                {"id": "log", "type": "box", "x": 14, "y": 40, "w": 150, "h": 42, "label": "logical = 346", "mono": True, "size": 12},
                {"id": "base", "type": "box", "x": 14, "y": 96, "w": 150, "h": 42, "label": "base = 1000", "mono": True, "size": 12},
                {"id": "lim", "type": "box", "x": 14, "y": 152, "w": 150, "h": 42, "label": "limit = 500", "mono": True, "size": 12},
                {"id": "a1", "type": "arrow", "from": "log", "to": "mmu"},
                {"id": "a2", "type": "arrow", "from": "base", "to": "mmu"},
                {"id": "a3", "type": "arrow", "from": "lim", "to": "mmu", "label": "check < limit"},
                {"id": "mmu", "type": "box", "x": 200, "y": 96, "w": 120, "h": 56, "label": "MMU", "tone": "accent", "fill": "accent", "size": 15},
                {"id": "a4", "type": "arrow", "from": "mmu", "to": "phys"},
                {"id": "phys", "type": "box", "x": 200, "y": 180, "w": 126, "h": 52, "label": "physical = 1346", "mono": True, "tone": "success", "fill": "success", "size": 12},
                {"id": "a5", "type": "arrow", "from": "mmu", "to": "trap", "curve": -0.3, "hidden": True},
                {"id": "trap", "type": "box", "x": 200, "y": 252, "w": 126, "h": 48, "label": "trap to OS", "tone": "danger", "fill": "danger", "hidden": True, "size": 12},
                {"id": "note", "type": "text", "x": 14, "y": 330, "text": "", "size": 12, "anchor": "start"},
            ]
        return {"title": "The MMU: base and limit registers on every access", "height": 350 if wide else 380,
                "intro": "A process loaded at physical base 1000 has a logical address space of 500 bytes. On every memory access the MMU adds the base register and checks the limit register.",
                "elements": els, "steps": [
                    {"caption": "The CPU emits logical address 346 for its variable. The MMU first checks the limit register: is 346 < 500? Yes, the access is legal, so the limit check passes.",
                     "patches": [{"id": "log", "set": {"tone": "accent", "fill": "accent"}}, {"id": "a3", "set": {"tone": "success"}}, {"id": "note", "set": {"text": "limit check: 346 < 500, legal"}}]},
                    {"caption": "The MMU adds the base register: physical = 1000 + 346 = 1346. This happens in hardware on every single access, so it costs almost no time. The process believes it owns addresses 0..499, but they are really 1000..1499.",
                     "patches": [{"id": "log", "set": {"tone": "ink", "fill": "none"}}, {"id": "a2", "set": {"tone": "info"}}, {"id": "note", "set": {"text": "physical = base + logical = 1000 + 346 = 1346"}}]},
                    {"caption": "Now the program accesses logical address 612. The limit check fails: 612 is not < 500, so the MMU raises a trap (an interrupt) to the OS instead of touching memory. The process can never read or write another process's memory: this is hardware memory protection.",
                     "patches": [{"id": "log", "set": {"tone": "danger", "fill": "danger", "label": "logical = 612"}}, {"id": "a3", "set": {"tone": "danger"}}, {"id": "a5", "set": {"hidden": False, "tone": "danger"}}, {"id": "trap", "set": {"hidden": False}}, {"id": "phys", "set": {"label": "no access", "tone": "muted", "fill": "none"}}, {"id": "note", "set": {"text": "612 >= 500: trap; the OS stops the process"}}]},
                ]}

    return responsive(build)


# ── 3. Swapping ──────────────────────────────────────────────────────────────
def swapping():
    m0 = mem_from([(300, "A"), (500, "B"), (200, None)])
    rate = 100  # KB per ms
    out_t = swap_time(300, rate, both=False)
    in_t = swap_time(250, rate, both=False)
    m1 = mem_from([(300, None), (500, "B"), (200, None)])
    # merge neighbours like deallocate does
    from memlib_01 import Memory, Block
    m1.blocks = [Block(0, 500), Block(500, 500, "B")]
    m2 = mem_from([(250, "C"), (250, None), (500, "B")])

    def build(W):
        wide = W > 400
        pad = 16
        y = 56
        els = [
            {"id": "mem", "type": "gantt", "x": pad, "y": y, "w": W - 2 * pad, "h": 44, "t0": 0, "t1": 1000,
             "bars": mem_bars(m0.blocks), "label": "main memory (KB addresses)", "size": 12},
            {"id": "disk", "type": "box", "x": pad, "y": y + 70, "w": 210 if wide else 180, "h": 44, "label": "disk (swap space): empty", "mono": True, "size": 12},
            {"id": "new", "type": "box", "x": pad + (230 if wide else 0), "y": y + 70 if wide else y + 124, "w": 180, "h": 44, "label": "C arrives: 250 KB", "tone": "warning", "fill": "warning", "mono": True, "size": 12},
            {"id": "note", "type": "text", "x": pad, "y": y + 150, "text": "", "size": 13, "anchor": "start"},
        ]
        return {"title": "Swapping: roll A out, roll C in", "height": 290 if wide else 320,
                "intro": "Memory is 1000 KB: process A uses 300 KB, B uses 500 KB, and one hole of 200 KB is left. A new process C of 250 KB arrives. The largest hole (200 KB) is too small, so the OS swaps a victim out to disk first.",
                "elements": els, "steps": [
                    {"caption": "C needs 250 KB but the only hole is 200 KB. No contiguous free region fits, so the OS must make one: it picks a victim process (here A) and swaps it out to the swap space on disk.",
                     "patches": [{"id": "new", "set": {"tone": "danger", "fill": "danger", "label": "C needs 250 KB > hole 200 KB"}}, {"id": "note", "set": {"text": "largest hole = 200 KB < 250 KB: C cannot be loaded yet"}}]},
                    {"caption": f"A (300 KB) is written to the swap space on disk; its memory becomes free and merges with the 200 KB hole into one 500 KB hole at address 0. Swapping A out takes 300/100 = {fmt(out_t)} ms at a disk rate of 100 KB/ms.",
                     "patches": [{"id": "mem", "set": {"bars": mem_bars(m1.blocks)}}, {"id": "disk", "set": {"label": "disk: A (300 KB)", "tone": "info", "fill": "info"}}, {"id": "note", "set": {"text": f"A swapped out: 300 KB at 100 KB/ms = {fmt(out_t)} ms"}}]},
                    {"caption": f"Now C (250 KB) is swapped in from disk into the hole at address 0, leaving a 250 KB hole. Swapping C in takes 250/100 = {fmt(in_t)} ms; total swap overhead {fmt(out_t + in_t)} ms, during which the CPU can run B.",
                     "patches": [{"id": "mem", "set": {"bars": mem_bars(m2.blocks)}}, {"id": "disk", "set": {"label": "disk: empty (C in memory)", "tone": "muted", "fill": "none"}}, {"id": "note", "set": {"text": f"C swapped in: {fmt(in_t)} ms; total {fmt(out_t + in_t)} ms"}}]},
                    {"caption": "The swap space is a reserved region of the disk holding swapped-out process data. Swap time grows with process size — which is why swapping whole processes is slow and modern systems swap individual pages instead.",
                     "patches": [{"id": "note", "set": {"text": "swap space lives on disk; swap time = size / disk rate"}}]},
                ]}

    return responsive(build)


# ── 4. Fixed partitions and internal fragmentation ──────────────────────────
FPARTS = [100, 200, 300, 400]
FJOBS = [("P1", 90), ("P2", 150), ("P3", 250)]


def fixed_partitions():
    alloc, frag = fixed_allocate(FPARTS, FJOBS, "first")
    total_frag = sum(frag)

    def build(W):
        wide = W > 400
        pad = 16
        els = []
        for i, p in enumerate(FPARTS):
            y = 46 + i * 52
            els.append({"id": f"l{i}", "type": "text", "x": pad, "y": y + 18, "text": f"part {p}K", "anchor": "start", "size": 12, "mono": True})
            els.append({"id": f"g{i}", "type": "gantt", "x": pad + 64, "y": y, "w": W - pad - 80, "h": 30, "t0": 0, "t1": p,
                        "bars": [{"from": 0, "to": p, "label": "free", "tone": "muted", "fill": "none"}], "size": 11})
        els += [
            {"id": "ch", "type": "chart", "x": pad + (110 if wide else 10), "y": 268, "w": W - 2 * pad - (220 if wide else 20), "h": 100,
             "bars": [{"label": "P1", "value": 0}, {"label": "P2", "value": 0}, {"label": "P3", "value": 0}], "max": 60, "unit": "K", "label": "internal fragmentation (KB)"},
            {"id": "note", "type": "text", "x": pad, "y": 386, "text": "", "size": 13, "anchor": "start"},
        ]
        return {"title": "Fixed partitions: every partition wastes its leftover", "height": 420 if wide else 430,
                "intro": "Memory of 1000 KB is divided once into four fixed partitions of 100, 200, 300 and 400 KB. Jobs P1 (90 KB), P2 (150 KB) and P3 (250 KB) go to the first partition big enough (first fit).",
                "elements": els, "steps": [
                    {"caption": "P1 needs 90 KB. The first partition big enough is the 100 KB one, so P1 goes there. A fixed partition cannot be split, so the 10 KB left inside it is wasted — internal fragmentation.",
                     "patches": [{"id": "g0", "set": {"bars": [{"from": 0, "to": 90, "label": "P1 90", "tone": "subject", "fill": "subject"}, {"from": 90, "to": 100, "label": "waste 10", "tone": "warning", "fill": "warning"}]}},
                                 {"id": "ch", "set": {"bars": [{"label": "P1", "value": 10, "tone": "warning"}, {"label": "P2", "value": 0}, {"label": "P3", "value": 0}]}}]},
                    {"caption": "P2 needs 150 KB: the 100 KB partition is taken, so the 200 KB partition goes to P2, wasting 50 KB inside it.",
                     "patches": [{"id": "g1", "set": {"bars": [{"from": 0, "to": 150, "label": "P2 150", "tone": "subject", "fill": "subject"}, {"from": 150, "to": 200, "label": "waste 50", "tone": "warning", "fill": "warning"}]}},
                                 {"id": "ch", "set": {"bars": [{"label": "P1", "value": 10, "tone": "warning"}, {"label": "P2", "value": 50, "tone": "warning"}, {"label": "P3", "value": 0}]}}]},
                    {"caption": "P3 needs 250 KB and takes the 300 KB partition, wasting another 50 KB. Total internal fragmentation is now 10 + 50 + 50 = 110 KB of 1000 KB, about 11 %: memory inside a partition that nobody can use.",
                     "patches": [{"id": "g2", "set": {"bars": [{"from": 0, "to": 250, "label": "P3 250", "tone": "subject", "fill": "subject"}, {"from": 250, "to": 300, "label": "waste 50", "tone": "warning", "fill": "warning"}]}},
                                 {"id": "ch", "set": {"bars": [{"label": "P1", "value": 10, "tone": "warning"}, {"label": "P2", "value": 50, "tone": "warning"}, {"label": "P3", "value": 50, "tone": "warning"}]}},
                                 {"id": "note", "set": {"text": f"internal fragmentation = {total_frag} KB of 1000 KB ({fmt(100 * total_frag / 1000)} %)"}}]},
                    {"caption": "A job larger than every partition (say 450 KB) can never load, no matter how much is free: the degree of multiprogramming is fixed at 4, and the 400 KB partition sits empty. Fixed partitions are simple but waste memory inside partitions and cap the process count.",
                     "patches": [{"id": "g3", "set": {"bars": [{"from": 0, "to": 400, "label": "450K job: no fit", "tone": "danger", "fill": "none"}]}},
                                 {"id": "note", "set": {"text": "job > largest partition: denied even though memory is free"}}]},
                ]}

    return responsive(build)


# ── 5 + 6. First fit vs best fit on the 1994 heap ───────────────────────────
HEAP = [(50, "U1"), (150, None), (300, "U2"), (350, None), (600, "U3")]
REQS = [300, 25, 125, 50]


def _fit_scene(strategy):
    m = mem_from(HEAP)
    trace = []
    for i, r in enumerate(REQS):
        res = allocate(m, f"R{i + 1}", r, strategy)
        trace.append((r, res))
    ok = all(res is not None for _, res in trace)
    snapshots = []
    m = mem_from(HEAP)
    for i, r in enumerate(REQS):
        if trace[i][1] is not None:
            allocate(m, f"R{i + 1}", r, strategy)
        snapshots.append(mem_bars(m.blocks))

    def build(W):
        wide = W > 400
        pad = 16
        els = [
            {"id": "mem", "type": "gantt", "x": pad, "y": 50, "w": W - 2 * pad, "h": 46, "t0": 0, "t1": TOTAL,
             "bars": mem_bars(mem_from(HEAP).blocks), "label": "memory (KB addresses)", "size": 12},
            {"id": "req", "type": "text", "x": pad, "y": 128, "text": "", "size": 13, "anchor": "start", "weight": "bold"},
            {"id": "note", "type": "text", "x": pad, "y": 158, "text": "", "size": 13, "anchor": "start"},
        ]
        return {"title": f"{'First' if strategy == 'first' else 'Best'} fit on a heap: requests 300, 25, 125, 50",
                "height": 210 if wide else 220,
                "intro": "Memory strip: used blocks U1 (50), U2 (300), U3 (600) and two holes of 150 and 350. Four requests arrive in order: 300, 25, 125, 50. " + ("The first hole big enough is used." if strategy == "first" else "The smallest hole that is big enough is used."),
                "elements": els, "steps": _fit_steps(strategy, trace, snapshots, ok)}

    return responsive(build)


def _fit_steps(strategy, trace, snapshots, ok):
    steps = []
    for i, (r, res) in enumerate(trace):
        patches = [{"id": "mem", "set": {"bars": snapshots[i]}}]
        if res is None:
            holes = ", ".join(str(b.size) for b in mem_from(HEAP).blocks if b.free)  # placeholder, fixed below
            cap = (f"Request R{i + 1} of {r} FAILS: no remaining hole is ≥ {r}. Under {strategy} fit the request is denied.")
            patches += [{"id": "req", "set": {"text": f"R{i + 1}: {r} — FAILS", "tone": "danger"}}]
        else:
            if res[1]:
                cap = (f"Request R{i + 1} of {r} goes into the hole at address {res[0]} "
                       f"({'first' if strategy == 'first' else 'smallest fitting'} hole); {res[1]} KB is left over as a new smaller hole.")
            else:
                cap = f"Request R{i + 1} of {r} exactly fills the hole at address {res[0]}."
            patches += [{"id": "req", "set": {"text": f"R{i + 1}: {r} -> address {res[0]}", "tone": "accent"}}]
        steps.append({"caption": cap, "patches": patches})
    if ok:
        steps.append({"caption": f"All four requests fit under {strategy} fit: every request found a contiguous hole, and only small leftovers remain.",
                      "patches": [{"id": "note", "set": {"text": f"{strategy} fit: 4/4 requests placed"}}]})
    else:
        steps.append({"caption": f"Under {strategy} fit the last request is denied: the leftovers are too small. Under the other strategy all four fit — which strategy succeeds here is exactly GATE 1994's question.",
                      "patches": [{"id": "note", "set": {"text": f"{strategy} fit: 3/4 placed, R4 denied", "tone": "danger"}}]})
    return steps


# ── 7. External fragmentation and the 50-percent rule ───────────────────────
EXT = [(200, "A"), (100, None), (150, "B"), (250, None), (100, "C"), (200, None)]


def external_frag():
    m = mem_from(EXT)
    free, largest = external_fragmentation(m)

    def build(W):
        wide = W > 400
        pad = 16
        els = [
            {"id": "mem", "type": "gantt", "x": pad, "y": 46, "w": W - 2 * pad, "h": 44, "t0": 0, "t1": 1000,
             "bars": mem_bars(m.blocks), "label": "memory (KB addresses)", "size": 12},
            {"id": "ch", "type": "chart", "x": pad + (10 if not wide else 150), "y": 122, "w": W - 2 * pad - (20 if not wide else 300), "h": 105,
             "bars": [{"label": "total free", "value": free}, {"label": "largest hole", "value": largest}, {"label": "request", "value": 300}], "max": 600, "unit": "K", "label": "KB"},
            {"id": "rule", "type": "text", "x": pad, "y": 258, "text": "", "size": 13, "anchor": "start"},
            {"id": "note", "type": "text", "x": pad, "y": 288, "text": "", "size": 13, "anchor": "start"},
        ]
        hole_bars = mem_bars(m.blocks)
        for i in (1, 3, 5):
            hole_bars[i]["tone"] = "warning"
            hole_bars[i]["fill"] = "warning"
        return {"title": "External fragmentation: enough free memory, no big enough hole", "height": 320 if wide else 330,
                "intro": "After A, B and C finish parts of their work, memory has three holes of 100, 250 and 200 KB. A new request of 300 KB arrives. Total free memory is 550 KB, yet no single hole fits 300 KB.",
                "elements": els, "steps": [
                    {"caption": f"The three holes (100, 250 and 200 KB) are highlighted. A request of 300 KB needs one contiguous hole of at least 300 KB; the largest hole is only {largest} KB, so the request is DENIED even though {free} KB are free in total.",
                     "patches": [{"id": "mem", "set": {"bars": hole_bars}}, {"id": "note", "set": {"text": f"request 300 KB > largest hole {largest} KB: denied"}}]},
                    {"caption": f"This is external fragmentation: free memory exists but is scattered into holes too small to use. The chart compares total free ({free} KB) with the largest hole ({largest} KB) and the request (300 KB).",
                     "patches": [{"id": "ch", "set": {"bars": [{"label": "total free", "value": free, "tone": "info"}, {"label": "largest hole", "value": largest, "tone": "warning"}, {"label": "request", "value": 300, "tone": "danger"}]}}]},
                    {"caption": "Worst case, used blocks and holes alternate with equal sizes: n used blocks of size s can leave n holes of size s, so half of all memory is holes — the 50-percent rule. Measured first-fit waste is lower (about a third), but the worst case is 50 %.",
                     "patches": [{"id": "rule", "set": {"text": "50-percent rule: n used + n equal holes => 50 % of memory is unusable holes"}}]},
                ]}

    return responsive(build)


# ── 8. Compaction ────────────────────────────────────────────────────────────
def compaction():
    free, largest = external_fragmentation(mem_from(EXT))
    reloc = compact(mem_from(EXT))
    after = compact(mem_from(EXT))
    m_after = mem_from(EXT)
    compact(m_after)

    def build(W):
        wide = W > 400
        pad = 16
        rows = [["job", "old base", "new base"]] + [[j, str(o), str(n)] for j, o, n in reloc]
        els = [
            {"id": "mem", "type": "gantt", "x": pad, "y": 46, "w": W - 2 * pad, "h": 44, "t0": 0, "t1": 1000,
             "bars": mem_bars(mem_from(EXT).blocks), "label": "memory before compaction", "size": 12},
            {"id": "tb", "type": "table", "x": pad, "y": 116, "cellW": 70 if wide else 60, "cellH": 24, "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 116 + 4 * 24 + 16, "text": "", "size": 13, "anchor": "start"},
        ]
        return {"title": "Compaction: shuffle the used blocks down, merge the holes", "height": 300 if wide else 320,
                "intro": "The same memory as before: used blocks A, B, C scattered among holes of 100, 250 and 200 KB. Compaction moves every used block to low addresses so all free space becomes one hole at the top.",
                "elements": els, "steps": _compact_steps(reloc, m_after, free) }

    return responsive(build)


def _compact_steps(reloc, m_after, free):
    m = mem_from(EXT)
    steps = []
    for j, old, new in reloc:
        for b in m.blocks:
            if b.job == j:
                b.start = new
        m.blocks = sorted(m.blocks, key=lambda x: x.start)
        steps.append({"caption": f"{j} moves from base {old} to base {new}: its base register is updated and its bytes are copied to the new location (run-time binding makes this possible).",
                      "patches": [{"id": "mem", "set": {"bars": mem_bars(m.blocks)}}]})
    steps.append({"caption": f"The holes merge into a single hole of {free} KB at the top, so the 300 KB request now fits. The cost: every moved process's base register must be updated, and the copying takes time proportional to the used memory — compaction is done only when fragmentation is severe.",
                  "patches": [{"id": "mem", "set": {"bars": mem_bars(m_after.blocks), "label": "memory after compaction"}},
                              {"id": "note", "set": {"text": f"one hole of {free} KB: the 300 KB request fits now"}}]})
    return steps


SCENES = {
    "os-mem-binding": binding,
    "os-mem-mmu": mmu,
    "os-mem-swapping": swapping,
    "os-mem-fixed-partitions": fixed_partitions,
    "os-mem-first-fit": lambda: _fit_scene("first"),
    "os-mem-best-fit": lambda: _fit_scene("best"),
    "os-mem-external-frag": external_frag,
    "os-mem-compaction": compaction,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
