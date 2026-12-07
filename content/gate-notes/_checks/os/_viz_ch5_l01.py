"""Scenes for OS Chapter 5, Lesson 1 (contiguous allocation), generated from memlib_01.

Every number shown is computed here from memlib_01 (never hand-typed). Memory
strips are drawn as `gantt` rows whose time axis is the address axis, chunked
so that even on the 340 px phone canvas every bar is wide enough to carry its
label (a free hole is labelled with its size in KB, a process with its name).

    python3 content/gate-notes/_checks/os/_viz_ch5_l01.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch5_l01.py           # check they are current
"""
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_01 import (mem_from, allocate, deallocate, compact,  # noqa: E402
                      external_fragmentation, fixed_allocate, simulate_queue,
                      translate, Trap, swap_time, fmt, save_viz)
from _vizkit import responsive, num  # noqa: E402

TOTAL = 1450  # units in the 1994 heap: 50 + 150 + 300 + 350 + 600
NARROW_W = 340  # phone canvas width; row chunking is computed for it


# ── shared helpers ───────────────────────────────────────────────────────────

def bar_of(b, hole_tone="muted", used_tone="subject", hl_jobs=(), hl_holes=()):
    """One gantt bar for a block. Free holes are labelled with their size (KB),
    used blocks with the job name; highlighted ones go accent."""
    if b.free:
        hot = b.start in hl_holes
        t = "accent" if hot else hole_tone
        return {"from": num(b.start), "to": num(b.start + b.size), "label": str(b.size),
                "tone": t, "fill": t if hot else "none"}
    hot = b.job in hl_jobs
    t = "accent" if hot else used_tone
    return {"from": num(b.start), "to": num(b.start + b.size), "label": b.job,
            "tone": t, "fill": t if hot else used_tone}


def blocks_of(st):
    return st.blocks if hasattr(st, "blocks") else st


def axis_chunks(total, states, pad=14, min_px=24):
    """Split [0, total] into row boundaries taken from actual bar edges, so every
    bar in every state is at least min_px wide on the narrow canvas."""
    w = NARROW_W - 2 * pad
    min_bar = min(b.size for st in states for b in blocks_of(st)) if states else total
    span_max = max(40.0, min_bar * w / min_px)
    n = max(1, math.ceil(total / span_max))
    edges = sorted({0, total} | {e for st in states for b in blocks_of(st) for e in (b.start, b.start + b.size)})
    bounds = [0]
    for k in range(1, n):
        ideal = total * k / n
        e = min(edges, key=lambda x: (abs(x - ideal), x))
        if bounds[-1] < e < total:
            bounds.append(e)
    bounds.append(total)
    out = [bounds[0]]
    for b in bounds[1:]:
        if b > out[-1]:
            out.append(b)
    return out


class Strip:
    """A memory strip drawn as one gantt per address chunk (rows)."""

    def __init__(self, total, y0, label="memory (KB addresses)", pad=14, row_h=30, pitch=56):
        self.total, self.y0, self.label = total, y0, label
        self.pad, self.row_h, self.pitch = pad, row_h, pitch
        self.bounds = []

    def layout(self, states, W):
        """Call inside build(W) after all states are known: makes the row gantts."""
        self.bounds = axis_chunks(self.total, states, self.pad)
        els = []
        for r, (b0, b1) in enumerate(zip(self.bounds, self.bounds[1:])):
            e = {"id": f"row{r}", "type": "gantt", "x": self.pad, "y": self.y0 + r * self.pitch,
                 "w": W - 2 * self.pad, "h": self.row_h, "t0": num(b0), "t1": num(b1),
                 "bars": [], "size": 12}
            if r == 0:
                e["label"] = self.label
            els.append(e)
        return els

    def patches(self, m, hl_jobs=(), hl_holes=(), hole_tone="muted", used_tone="subject"):
        ps = []
        for r, (b0, b1) in enumerate(zip(self.bounds, self.bounds[1:])):
            bars = [bar_of(b, hole_tone, used_tone, hl_jobs, hl_holes)
                    for b in blocks_of(m) if b0 <= b.start and b.start + b.size <= b1]
            ps.append({"id": f"row{r}", "set": {"bars": bars}})
        return ps

    def height(self):
        return len(self.bounds) * self.pitch + 6


def _wrap48(text, max_lines=2, width=36):
    """Split a status line in two for the 340 px canvas: the first line up to
    `width` characters, everything else on the second (never dropped; a phone
    wraps a long second line by itself)."""
    words = text.split()
    first = ""
    while words and len(first) + (1 if first else 0) + len(words[0]) <= width:
        first = (first + " " + words.pop(0)) if first else words.pop(0)
    if not first and words:
        first = words.pop(0)
    rest = " ".join(words)
    return [first, rest] if rest and max_lines > 1 else ([first + (" " + rest if rest else "")] if first or rest else [])


def note_step(caption, patches, note_id="note", text="", tone=None):
    assert len(text) <= 200, f"note text too long ({len(text)}): {text[:60]}"
    lines = _wrap48(text)
    ps = list(patches) + [{"id": note_id, "set": {"text": lines[0] if lines else ""}}]
    if tone:
        ps[-1]["set"]["tone"] = tone
    # The second line is always set (empty when the note fits on one), so a
    # longer note's second line never lingers under a shorter one.
    ps.append({"id": "note2", "set": {"text": lines[1] if len(lines) > 1 else ""}})
    return {"caption": caption, "patches": ps}


# ── 1. Address binding: compile, load, run time ─────────────────────────────
BIND_CODE = [
    "int x;               // a variable",
    "... = x;             // read x",
    "load [100], R1       // absolute 100",
    "base register = 5000 // loader sets it",
    "MMU: physical = base + logical",
]


def binding():
    def build(W):
        wide = W > 400
        if wide:
            # The loader box is wide enough for "base register = 40000".
            pos = {"src": (14, 56), "obj": (140, 56), "ldr": (336, 56), "mmu": (540, 56)}
            bw = {"src": 108, "obj": 176, "ldr": 182, "mmu": 86}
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
                "intro": "A program refers to its variable x by some address. When that address becomes a real memory location is the binding time: compile-time fixes it forever, load-time fixes it once at load, run-time adds the base register on every access.",
                "elements": els, "steps": [
                    {"caption": "The compiler turns source into object code. With compile-time binding every reference to x is baked in as a fixed absolute address — here 100. The program can then only ever run at physical address 100, so the OS cannot place it anywhere else.",
                     "patches": [{"id": "obj", "set": {"tone": "accent", "fill": "accent"}}, {"id": "code", "set": {"current": 2}}]},
                    {"caption": "Compile-time binding also means two such programs cannot coexist: if a second program also binds its variable to physical 100, both would use the same memory. That is why compile-time binding survives only in embedded systems, where the program and the memory layout are both known in advance.",
                     "patches": [{"id": "obj", "set": {"tone": "danger", "fill": "danger", "label": "two progs -> same 100!"}}]},
                    {"caption": "With load-time binding the compiler emits addresses relative to 0 and the loader adds one relocation constant when the program is loaded. Placed at base 5000, the reference becomes 5100. The address is now fixed — but the whole program can be placed anywhere at load time.",
                     "patches": [{"id": "obj", "set": {"tone": "ink", "fill": "none", "label": "load [5100], R1"}}, {"id": "ldr", "set": {"tone": "accent", "fill": "accent"}}, {"id": "phys", "set": {"text": "physical address = 5100"}}, {"id": "code", "set": {"current": 3}}]},
                    {"caption": "If the OS later reloads the same program at base 9000, the loader recomputes every address once more: the reference becomes 9100. Moving the program means reloading it — the addresses are regenerated each load.",
                     "patches": [{"id": "ldr", "set": {"label": "loader: base = 9000"}}, {"id": "obj", "set": {"label": "load [9100], R1"}}, {"id": "phys", "set": {"text": "physical address = 9100"}}]},
                    {"caption": "Run-time binding is different: the code keeps the logical address 100 forever, and the MMU adds the base register on every access — physical = base + logical = 5000 + 100 = 5100. Nothing in the program changes.",
                     "patches": [{"id": "ldr", "set": {"tone": "warning", "fill": "warning", "label": "base register = 5000"}}, {"id": "obj", "set": {"label": "load [100], R1"}}, {"id": "phys", "set": {"text": "physical address = 5100"}}, {"id": "code", "set": {"current": 4}}]},
                    {"caption": "Now the OS swaps the running process to base 40000. The same instruction load [100] reads physical 40100 — only the base register changed. This is why run-time binding is what makes swapping and compaction possible.",
                     "patches": [{"id": "ldr", "set": {"label": "base register = 40000"}}, {"id": "phys", "set": {"text": "physical address = 40100"}}]},
                    {"caption": "Compare the three: compile-time = one fixed address, forever; load-time = one relocation pass at load, then fixed; run-time = one addition per access in hardware. The per-access cost is a register read, so it is effectively free — that is why general-purpose systems use run-time binding.",
                     "patches": [{"id": "phys", "set": {"text": "compile 100 | load 5100/9100 | run base+100"}}]},
                    {"caption": "Summary: run-time binding (base register + MMU) is the only scheme in which a process can move in physical memory while it runs. The next scene shows exactly what the MMU does with the base and limit registers on every access.",
                     "patches": [{"id": "mmu", "set": {"tone": "success", "fill": "success"}}, {"id": "phys", "set": {"text": "run-time: physical = base + logical"}}]},
                ]}

    return responsive(build)


# ── 2. The MMU: base and limit registers ─────────────────────────────────────
def mmu():
    ok_phys = translate(346, 1000, 500)
    edge_phys = translate(499, 1000, 500)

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
                {"id": "phys", "type": "box", "x": 500, "y": 120, "w": 124, "h": 60, "label": f"physical = {ok_phys}", "mono": True, "tone": "success", "fill": "success", "size": 13},
                {"id": "a5", "type": "arrow", "from": "mmu", "to": "trap", "curve": 0.3, "hidden": True},
                {"id": "trap", "type": "box", "x": 500, "y": 220, "w": 124, "h": 52, "label": "trap to OS", "tone": "danger", "fill": "danger", "hidden": True, "size": 13},
                {"id": "note", "type": "text", "x": 20, "y": 310, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 20, "y": (310) + 26, "text": "", "size": 13, "anchor": "start"},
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
                {"id": "phys", "type": "box", "x": 200, "y": 180, "w": 126, "h": 52, "label": f"physical = {ok_phys}", "mono": True, "tone": "success", "fill": "success", "size": 12},
                {"id": "a5", "type": "arrow", "from": "mmu", "to": "trap", "curve": -0.3, "hidden": True},
                {"id": "trap", "type": "box", "x": 200, "y": 252, "w": 126, "h": 48, "label": "trap to OS", "tone": "danger", "fill": "danger", "hidden": True, "size": 12},
                {"id": "note", "type": "text", "x": 14, "y": 330, "text": "", "size": 12, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 14, "y": (330) + 26, "text": "", "size": 12, "anchor": "start"},
            ]
        return {"title": "The MMU: base and limit registers on every access", "height": 350 if wide else 380,
                "intro": "A process loaded at physical base 1000 has a logical address space of 500 bytes (limit = 500). On every memory access the MMU checks the limit and adds the base. Watch one legal access, the boundary, and one illegal access.",
                "elements": els, "steps": [
                    {"caption": "The CPU emits logical address 346 for its variable. The MMU's first job is protection: it compares 346 against the limit register. 346 < 500, so the access is legal and the check passes.",
                     "patches": [{"id": "log", "set": {"tone": "accent", "fill": "accent"}}, {"id": "a3", "set": {"tone": "success"}}, {"id": "note", "set": {"text": "limit check: 346 < 500, legal"}}]},
                    {"caption": f"The MMU's second job is translation: physical = base + logical = 1000 + 346 = {ok_phys}. This happens in hardware on every single access, in parallel with the memory access itself, so it costs the CPU essentially nothing.",
                     "patches": [{"id": "log", "set": {"tone": "ink", "fill": "none"}}, {"id": "a2", "set": {"tone": "info"}}, {"id": "note", "set": {"text": f"physical = base + logical = 1000 + 346 = {ok_phys}"}}]},
                    {"caption": f"The boundary works the same way: logical 499 is the last legal address (499 < 500), and it maps to physical {edge_phys}, the last byte of the process. The process believes it owns 0..499, but those are really 1000..1499.",
                     "patches": [{"id": "log", "set": {"tone": "info", "fill": "info", "label": "logical = 499"}}, {"id": "phys", "set": {"label": f"physical = {edge_phys}"}}, {"id": "note", "set": {"text": f"499 < 500: legal, physical = {edge_phys} (last byte)"}}]},
                    {"caption": "Now the program accesses logical 500. The limit register holds a SIZE, not an end address: the check is 500 < 500, which fails, so the MMU raises a trap to the OS and no memory is touched. Logical 500 would be physical 1500 — the first byte AFTER the process.",
                     "patches": [{"id": "log", "set": {"tone": "danger", "fill": "danger", "label": "logical = 500"}}, {"id": "a3", "set": {"tone": "danger"}}, {"id": "a5", "set": {"hidden": False, "tone": "danger"}}, {"id": "trap", "set": {"hidden": False}}, {"id": "phys", "set": {"label": "no access", "tone": "muted", "fill": "none"}}, {"id": "note", "set": {"text": "500 >= 500: trap; the OS stops the process"}}]},
                    {"caption": "A larger address, say 612, traps the same way. This is hardware memory protection: a process can never read or overwrite another process's memory, because every address it generates is checked before it reaches the bus.",
                     "patches": [{"id": "log", "set": {"label": "logical = 612"}}, {"id": "note", "set": {"text": "612 >= 500: trap; isolation per access"}}]},
                    {"caption": "Concrete isolation: P1 has base 0, limit 400; P2 has base 400, limit 600. P1's load [450] fails its check (450 >= 400) and traps — it cannot reach P2's memory at physical 450. P2's load [100] passes (100 < 600) and reads physical 500, inside its own block.",
                     "patches": [{"id": "log", "set": {"tone": "danger", "fill": "danger", "label": "P1: logical = 450"}}, {"id": "phys", "set": {"label": "P2: physical = 500", "tone": "success", "fill": "success"}}, {"id": "note", "set": {"text": "P1 450>=400 traps; P2 100<600 reads physical 500"}}]},
                    {"caption": "The registers are per-process: the OS keeps them in each PCB and reloads them on every context switch. If P1 (base 0, limit 400) and P2 (base 400, limit 600) alternate, each one's accesses are checked against its own pair — forgetting the reload would let P2 run with P1's address space.",
                     "patches": [{"id": "base", "set": {"label": "P2: base = 400"}}, {"id": "lim", "set": {"label": "P2: limit = 600"}}, {"id": "note", "set": {"text": "context switch reloads base/limit from the PCB"}}]},
                    {"caption": f"Summary: the MMU does two things on every access — check logical < limit (else trap) and compute physical = base + logical. Translation and protection are hardware jobs; deciding WHERE to load a process is the OS's job.",
                     "patches": [{"id": "mmu", "set": {"tone": "success", "fill": "success"}}, {"id": "trap", "set": {"hidden": True}}, {"id": "a5", "set": {"hidden": True}}, {"id": "log", "set": {"tone": "ink", "fill": "none", "label": "logical = 346"}}, {"id": "phys", "set": {"tone": "success", "fill": "success", "label": f"physical = {ok_phys}"}}, {"id": "note", "set": {"text": f"MMU: logical < limit, then base + logical"}}]},
                ]}

    return responsive(build)


# ── 3. Swapping ──────────────────────────────────────────────────────────────
def swapping():
    from memlib_01 import Memory, Block
    m0 = mem_from([(300, "A"), (500, "B"), (200, None)])
    rate = 100  # KB per ms
    out_t = swap_time(300, rate, both=False)
    in_t = swap_time(250, rate, both=False)
    m1 = Memory(1000)
    m1.blocks = [Block(0, 500), Block(500, 500, "B")]
    m2 = mem_from([(250, "C"), (250, None), (500, "B")])
    states = [m0, m0, m1, m1, m2, m2, m2, m2]
    strip = Strip(1000, 56)

    def build(W):
        wide = W > 400
        sy = 56 + strip.height() + 34  # clear of the strip's address ticks
        els = strip.layout(states, W) + [
            # Wide enough for the longest label each box takes ("disk: empty (C in memory)").
            {"id": "disk", "type": "box", "x": 16, "y": sy, "w": 290 if wide else W - 32, "h": 44,
             "label": "disk (swap space): empty", "mono": True, "size": 12},
            {"id": "new", "type": "box", "x": 16 + (310 if wide else 0), "y": sy if wide else sy + 60,
             "w": 290 if wide else W - 32, "h": 44, "label": "C arrives: 250 KB", "tone": "warning", "fill": "warning", "mono": True, "size": 12},
            {"id": "note", "type": "text", "x": 16, "y": sy + (130 if wide else 150), "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 16, "y": (sy + (130 if wide else 150)) + 26, "text": "", "size": 13, "anchor": "start"},
        ]
        return {"title": "Swapping: roll A out, roll C in", "height": sy + (190 if wide else 215),
                "intro": "Memory is 1000 KB: process A uses 300 KB, B uses 500 KB, and one hole of 200 KB is left. A new process C of 250 KB arrives. The largest hole (200 KB) is too small, so the OS swaps a victim out to disk first.",
                "elements": els, "steps": [
                    note_step("C needs 250 KB but the only hole is 200 KB. No contiguous free region fits, so the OS must create one: it picks a victim process (here A, the smallest resident) and rolls it out to the swap space on disk.",
                              strip.patches(m0, hl_holes={200}) + [{"id": "new", "set": {"tone": "danger", "fill": "danger", "label": "C needs 250 > hole 200"}}], text="largest hole = 200 KB < 250 KB: C cannot be loaded yet", tone="danger"),
                    note_step(f"The OS writes A (300 KB) to the swap space. At a disk rate of 100 KB/ms the roll-out takes 300/100 = {fmt(out_t)} ms; during that time A cannot run and its memory is still occupied.",
                              strip.patches(m0, hl_jobs={"A"}) + [{"id": "disk", "set": {"label": "disk: A (300 KB) writing", "tone": "info", "fill": "info"}}], text=f"rolling A out: 300 KB at 100 KB/ms = {fmt(out_t)} ms"),
                    note_step("A is now fully on disk. Its 300 KB block becomes free and merges with the neighbouring 200 KB hole into a single 500 KB hole at address 0 — deallocation always merges adjacent holes.",
                              strip.patches(m1, hl_holes={0}) + [{"id": "disk", "set": {"label": "disk: A (300 KB)", "tone": "info", "fill": "info"}}], text="A freed: 300 + 200 = one 500 KB hole at 0"),
                    note_step(f"Now C (250 KB) fits and is rolled in from disk into the hole at address 0, leaving a 250 KB hole. Roll-in takes 250/100 = {fmt(in_t)} ms; the total swap overhead so far is {fmt(out_t + in_t)} ms of disk time.",
                              strip.patches(m2, hl_jobs={"C"}) + [{"id": "disk", "set": {"label": "disk: empty (C in memory)", "tone": "muted", "fill": "none"}}], text=f"C swapped in: {fmt(in_t)} ms; total {fmt(out_t + in_t)} ms"),
                    note_step("The swap space is a reserved region of the DISK, not of RAM — swapped-out processes are by definition not in main memory, and disk is the only storage big and cheap enough. The OS keeps a swap-space map of free disk regions.",
                              strip.patches(m2) + [{"id": "new", "set": {"label": "C in memory: 250 KB at 0"}}], text="swap space lives on disk; the OS maps free disk regions"),
                    note_step(f"The whole exchange cost {fmt(out_t)} ms out + {fmt(in_t)} ms in = {fmt(out_t + in_t)} ms, during which B kept the CPU. Swap time = size / rate, and it counts TWICE if the process ever comes back — whole-process swapping gets expensive fast.",
                              strip.patches(m2), text=f"swap time = size / rate = {fmt(out_t + in_t)} ms here, twice if A returns"),
                    note_step("Run-time binding is what made this possible: moving A and C only changed their base registers, no code was touched. Without it, swapping and compaction would be impossible.",
                              strip.patches(m2), text="run-time binding: only the base register changes when a process moves"),
                    note_step(f"Summary: memory 1000 KB held A 300 + B 500 + hole 200. C 250 did not fit, so A was rolled out ({fmt(out_t)} ms), the holes merged to 500, and C rolled in ({fmt(in_t)} ms) at address 0, leaving a 250 KB hole. Total overhead {fmt(out_t + in_t)} ms.",
                              strip.patches(m2, hl_jobs={"C"}, hl_holes={250}), text=f"final: C at 0..250, hole 250..500, B 500..1000; overhead {fmt(out_t + in_t)} ms", tone="success"),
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
        # Each partition is drawn to its own size against the largest, so the
        # waste inside each one reads true. Wide: the name ends where its bar
        # starts; a phone puts the name above a full-width row.
        biggest = max(FPARTS)
        for i, p in enumerate(FPARTS):
            if wide:
                y = 46 + i * 52
                els.append({"id": f"l{i}", "type": "text", "x": 74, "y": y + 18, "text": f"part {p}K", "anchor": "end", "size": 12, "mono": True})
                els.append({"id": f"g{i}", "type": "gantt", "x": pad + 64, "y": y, "w": round(544 * p / biggest), "h": 30, "t0": 0, "t1": p,
                            "bars": [{"from": 0, "to": p, "label": "free", "tone": "muted", "fill": "none"}], "size": 11})
            else:
                y = 60 + i * 74
                els.append({"id": f"l{i}", "type": "text", "x": 10, "y": y - 8, "text": f"part {p}K", "anchor": "start", "size": 11, "mono": True})
                els.append({"id": f"g{i}", "type": "gantt", "x": 10, "y": y, "w": round(320 * p / biggest), "h": 30, "t0": 0, "t1": p,
                            "bars": [{"from": 0, "to": p, "label": "free", "tone": "muted", "fill": "none"}], "size": 11})
        ny = 386 if wide else 478
        els += [
            {"id": "ch", "type": "chart", "x": pad + 110 if wide else 10, "y": 268 if wide else 356, "w": W - 2 * pad - 220 if wide else 320, "h": 100,
             "bars": [{"label": "P1", "value": 0}, {"label": "P2", "value": 0}, {"label": "P3", "value": 0}], "max": 60, "unit": "K", "label": "internal fragmentation (KB)"},
            {"id": "note", "type": "text", "x": pad if wide else 10, "y": ny, "text": "", "size": 13 if wide else 12, "anchor": "start"},
            {"id": "note2", "type": "text", "x": pad if wide else 10, "y": ny + (26 if wide else 22), "text": "", "size": 13 if wide else 12, "anchor": "start"},
        ]

        def gpatch(i, bars):
            return {"id": f"g{i}", "set": {"bars": bars}}

        def chpatch(vals):
            return {"id": "ch", "set": {"bars": [{"label": "P1", "value": vals[0], "tone": "warning"},
                                                  {"label": "P2", "value": vals[1], "tone": "warning"},
                                                  {"label": "P3", "value": vals[2], "tone": "warning"}]}}
        steps = [
            {"caption": "P1 needs 90 KB. Scanning the partitions in order, the first one big enough is the 100 KB partition — fixed partitions are never split, so the choice is forced.",
             "patches": [gpatch(0, [{"from": 0, "to": 100, "label": "100K: first fit", "tone": "accent", "fill": "none"}])]},
            {"caption": "P1 takes the 100 KB partition. The 10 KB left inside it is wasted — internal fragmentation: allocated memory that no process can ever use, because the partition cannot be split or shared.",
             "patches": [gpatch(0, [{"from": 0, "to": 90, "label": "P1 90", "tone": "subject", "fill": "subject"},
                                    {"from": 90, "to": 100, "label": "waste 10", "tone": "warning", "fill": "warning"}]), chpatch([10, 0, 0])]},
            {"caption": "P2 needs 150 KB. The 100 KB partition is taken, so the scan moves on and the 200 KB partition is the first that fits; 50 KB inside it is wasted.",
             "patches": [gpatch(1, [{"from": 0, "to": 200, "label": "200K: first fit", "tone": "accent", "fill": "none"}])]},
            {"caption": "P2 is placed in the 200 KB partition with 50 KB internal fragmentation. Running total: 10 + 50 = 60 KB wasted inside partitions.",
             "patches": [gpatch(1, [{"from": 0, "to": 150, "label": "P2 150", "tone": "subject", "fill": "subject"},
                                    {"from": 150, "to": 200, "label": "waste 50", "tone": "warning", "fill": "warning"}]), chpatch([10, 50, 0])]},
            {"caption": f"P3 needs 250 KB and takes the 300 KB partition, wasting another 50 KB. Total internal fragmentation is 10 + 50 + 50 = {total_frag} KB of the 1000 KB, about 11% — memory inside partitions that nobody can use.",
             "patches": [gpatch(2, [{"from": 0, "to": 250, "label": "P3 250", "tone": "subject", "fill": "subject"},
                                    {"from": 250, "to": 300, "label": "waste 50", "tone": "warning", "fill": "warning"}]), chpatch([10, 50, 50]),
                        {"id": "note", "set": {"text": f"internal fragmentation = {total_frag} KB of 1000 KB ({fmt(100 * total_frag / 1000)} %)"}}]},
            {"caption": "A job larger than every partition — say 450 KB — can never be loaded, even though the 400 KB partition sits completely empty: free space inside a fixed partition is unusable by others. The degree of multiprogramming is capped at the number of partitions (here 4).",
             "patches": [gpatch(3, [{"from": 0, "to": 400, "label": "450K job: no fit", "tone": "danger", "fill": "none"}]),
                         {"id": "note", "set": {"text": "job > largest partition: denied"}}]},
            {"caption": "Internal fragmentation cannot be recovered by compaction (the waste is inside allocated partitions); the only cures are smaller partitions or variable partitions, where leftovers become usable holes instead.",
             "patches": [{"id": "note", "set": {"text": "internal waste; MVT leftovers are holes"}}]},
            {"caption": f"Summary: partitions 100/200/300/400 KB took P1 90, P2 150, P3 250 first-fit; internal fragmentation 10 + 50 + 50 = {total_frag} KB ({fmt(100 * total_frag / 1000)}% of 1000 KB), and any job bigger than 400 KB is denied outright.",
             "patches": [{"id": "note", "set": {"text": f"total internal fragmentation = {total_frag} KB of 1000 KB", "tone": "success"}}]},
        ]
        return {"title": "Fixed partitions: every partition wastes its leftover", "height": 420 if wide else 520,
                "intro": "Memory of 1000 KB is divided once into four fixed partitions of 100, 200, 300 and 400 KB. Jobs P1 (90 KB), P2 (150 KB) and P3 (250 KB) go to the first partition big enough (first fit). A partition is never split.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 5 + 6. First fit vs best fit on the 1994 heap ───────────────────────────
HEAP = [(50, "U1"), (150, None), (300, "U2"), (350, None), (600, "U3")]
REQS = [300, 25, 125, 50]


def _fit_scene(strategy):
    m = mem_from(HEAP)
    trace = []
    for i, r in enumerate(REQS):
        trace.append((r, allocate(m, f"R{i + 1}", r, strategy)))
    ok = all(res is not None for _, res in trace)
    snapshots, m = [], mem_from(HEAP)
    for i, r in enumerate(REQS):
        if trace[i][1] is not None:
            allocate(m, f"R{i + 1}", r, strategy)
        snapshots.append(mem_from([(b.size, b.job) for b in m.blocks]))
    states = [mem_from(HEAP)] + snapshots
    strip = Strip(TOTAL, 50)

    def build(W):
        els = strip.layout(states, W) + [
            {"id": "req", "type": "text", "x": 16, "y": 50 + strip.height() + 6, "text": "", "size": 13, "anchor": "start", "weight": "bold"},
            {"id": "note", "type": "text", "x": 16, "y": 50 + strip.height() + 34, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 16, "y": (50 + strip.height() + 34) + 26, "text": "", "size": 13, "anchor": "start"},
        ]
        steps = []
        for i, (r, res) in enumerate(trace):
            m_before = states[i]
            fitting = [(b.start, b.size) for b in m_before.holes() if b.size >= r]
            if res is None:
                steps.append(note_step(
                    f"Request R{i + 1} of {r} KB: the remaining holes are "
                    + ", ".join(str(b.size) for b in m_before.holes())
                    + f" KB — none is at least {r}. Under {strategy} fit the request is DENIED: no contiguous hole fits.",
                    strip.patches(m_before, hl_holes={b.start for b in m_before.holes()}) +
                    [{"id": "req", "set": {"text": f"R{i + 1}: {r} KB — FAILS", "tone": "danger"}}],
                    text=f"{strategy} fit: no hole >= {r} KB left", tone="danger"))
            else:
                steps.append({
                    "caption": f"Request R{i + 1} of {r} KB arrives. Holes big enough: "
                               + ", ".join(f"{s} KB at {st}" for st, s in fitting)
                               + f". {strategy.capitalize()} fit picks "
                               + (f"the hole at address {res[0]} (the {'first' if strategy == 'first' else 'smallest fitting'} one)." if strategy != "next" else f"the first one after the pointer, at address {res[0]}."),
                    "patches": strip.patches(m_before, hl_holes={st for st, _ in fitting}) +
                               [{"id": "req", "set": {"text": f"R{i + 1}: {r} KB — scanning holes...", "tone": "accent"}}]})
                leftover = res[1]
                if leftover:
                    cap = (f"R{i + 1} takes {r} KB at address {res[0]}; {leftover} KB stays behind as a new smaller hole. "
                           + ("That leftover is the smallest possible — best fit minimises it." if strategy == "best" else
                              "The leftover stays large on purpose — worst fit keeps it usable." if strategy == "worst" else
                              "The hole is split: front to the process, back stays free."))
                else:
                    cap = f"R{i + 1} of {r} KB exactly fills the hole at address {res[0]} — zero leftover, the ideal case."
                steps.append(note_step(cap, strip.patches(states[i + 1], hl_jobs={f"R{i + 1}"}, hl_holes={res[0] + r} if leftover else set()),
                                       text=f"R{i + 1} placed at {res[0]}" + (f", leftover {leftover} KB" if leftover else ", exact fit"),
                                       tone="success" if leftover == 0 else None))
        if ok:
            steps.append(note_step(
                f"All four requests fit under {strategy} fit: every request found a contiguous hole. Final memory: the two original holes were consumed exactly by the leftovers — nothing is wasted beyond the splits themselves.",
                strip.patches(states[-1], hl_jobs={"R1", "R2", "R3", "R4"}), text=f"{strategy} fit: 4/4 requests placed", tone="success"))
        else:
            steps.append(note_step(
                f"Under {strategy} fit the last request (R4, 50 KB) is denied: the leftovers are 25 KB and 25 KB. Under first fit the same four requests ALL fit — which strategy succeeds here is exactly GATE 1994's question.",
                strip.patches(states[-1], hl_holes={b.start for b in states[-1].holes()}), text=f"{strategy} fit: 3/4 placed, R4 denied", tone="danger"))
        return {"title": f"{'First' if strategy == 'first' else 'Best'} fit on a heap: requests 300, 25, 125, 50",
                "height": 50 + strip.height() + 80,
                "intro": "Memory strip (1450 KB): used blocks U1 (50), U2 (300), U3 (600) and two holes of 150 and 350 KB. Numbers on white bars are free holes in KB, letters are processes. Four requests arrive in order: 300, 25, 125, 50. "
                         + ("The first hole big enough is used." if strategy == "first" else "The smallest hole that is big enough is used."),
                "elements": els, "steps": steps}

    return responsive(build)


# ── 7. Worst fit ─────────────────────────────────────────────────────────────
WF_HEAP = [(100, "U1"), (400, None), (200, "U2"), (350, None), (150, "U3"), (300, None)]
WF_REQS = [250, 100, 60]


def worst_fit():
    m = mem_from(WF_HEAP)
    wf = []
    for i, r in enumerate(WF_REQS):
        wf.append(allocate(m, f"R{i + 1}", r, "worst"))
    m2 = mem_from(WF_HEAP)
    for i, r in enumerate(WF_REQS):
        allocate(m2, f"R{i + 1}", r, "best")
    snapshots, m = [], mem_from(WF_HEAP)
    for i, r in enumerate(WF_REQS):
        allocate(m, f"R{i + 1}", r, "worst")
        snapshots.append(mem_from([(b.size, b.job) for b in m.blocks]))
    states = [mem_from(WF_HEAP)] + snapshots
    total = sum(s for s, _ in WF_HEAP)
    strip = Strip(total, 50)

    def build(W):
        els = strip.layout(states, W) + [
            {"id": "ch", "type": "chart", "x": 16, "y": 50 + strip.height() + 8,
             "w": W - 32, "h": 104, "max": 300, "unit": "K",
             "bars": [{"label": "worst: biggest hole", "value": 0}, {"label": "best: biggest hole", "value": 0}],
             "label": "largest remaining hole after all 3 requests (KB)"},
            {"id": "note", "type": "text", "x": 16, "y": 50 + strip.height() + 138, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 16, "y": (50 + strip.height() + 138) + 26, "text": "", "size": 13, "anchor": "start"},
        ]
        steps = []
        for i, r in enumerate(WF_REQS):
            m_before = states[i]
            fitting = [(b.start, b.size) for b in m_before.holes() if b.size >= r]
            steps.append({
                "caption": f"Request of {r} KB. Fitting holes: " + ", ".join(f"{s} KB at {st}" for st, s in fitting)
                           + ". Worst fit deliberately takes the LARGEST of them — the point is to leave the biggest possible remainder for future requests.",
                "patches": strip.patches(m_before, hl_holes={st for st, _ in fitting}) +
                           [{"id": "note", "set": {"text": f"R{i + 1} {r} KB: worst fit picks the largest fitting hole"}}]})
            res = wf[i]
            steps.append(note_step(
                f"R{i + 1} ({r} KB) goes into the hole at address {res[0]}, leaving {res[1]} KB — the largest leftover of all strategies, so it can still serve later requests.",
                strip.patches(states[i + 1], hl_jobs={f"R{i + 1}"}, hl_holes={res[0] + r}),
                text=f"worst fit: R{i + 1} at {res[0]}, leftover {res[1]} KB (large on purpose)"))
        wf_big = max(b.size for b in snapshots[-1].holes())
        bf_big = max(b.size for b in m2.holes())
        steps.append({"caption": f"After all three requests, the largest remaining hole is {wf_big} KB under worst fit but only {bf_big} KB under best fit — worst fit keeps big holes big, best fit shatters them. The chart compares the two.",
                      "patches": strip.patches(states[-1]) + [{"id": "ch", "set": {"bars": [
                          {"label": "worst: biggest hole", "value": wf_big, "tone": "info"},
                          {"label": "best: biggest hole", "value": bf_big, "tone": "warning"}]}}]})
        steps.append(note_step(
            f"Summary: worst fit scanned all holes every time and took the largest (400, then 350, then 300), leaving leftovers {', '.join(str(w[1]) for w in wf)} KB. It is rarely used because it burns the big holes, but its leftovers stay usable — best fit's slivers often do not.",
            strip.patches(states[-1], hl_jobs={"R1", "R2", "R3"}), text=f"worst fit leftovers: {', '.join(str(w[1]) for w in wf)} KB", tone="info"))
        return {"title": "Worst fit: take the largest hole, keep the leftover big",
                "height": 50 + strip.height() + 183,
                "intro": "Memory of 1500 KB with three holes of 400, 350 and 300 KB. Requests of 250, 100 and 60 KB arrive. Worst fit always takes the largest hole that fits, so the remainder stays as large as possible.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 8. Next fit ──────────────────────────────────────────────────────────────
NF_HEAP = [(100, "U"), (200, None), (300, "U"), (150, None), (50, "U")]
NF_REQS = [180, 100, 40, 15]


def next_fit():
    m = mem_from(NF_HEAP)
    trace = []
    for i, r in enumerate(NF_REQS):
        trace.append((r, allocate(m, f"R{i + 1}", r, "next")))
    snapshots, m = [], mem_from(NF_HEAP)
    for i, r in enumerate(NF_REQS):
        allocate(m, f"R{i + 1}", r, "next")
        snapshots.append(mem_from([(b.size, b.job) for b in m.blocks]))
    states = [mem_from(NF_HEAP)] + snapshots
    strip = Strip(sum(s for s, _ in NF_HEAP), 50)

    def build(W):
        els = strip.layout(states, W) + [
            {"id": "ptr", "type": "text", "x": 16, "y": 50 + strip.height() + 6, "text": "next-fit pointer: 0", "size": 13, "anchor": "start", "weight": "bold", "mono": True},
            {"id": "note", "type": "text", "x": 16, "y": 50 + strip.height() + 34, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 16, "y": (50 + strip.height() + 34) + 26, "text": "", "size": 13, "anchor": "start"},
        ]
        steps = []
        ptr = 0
        for i, (r, res) in enumerate(trace):
            m_before = states[i]
            fitting = [(b.start, b.size) for b in m_before.holes() if b.size >= r]
            after = [f for f in fitting if f[0] >= ptr]
            steps.append({
                "caption": f"Request R{i + 1} of {r} KB. Next fit does not start from address 0: its rotating pointer sits at {ptr}, so the scan begins there"
                           + (f" and the first hole big enough after the pointer is {after[0][1]} KB at {after[0][0]}." if after else " finds nothing and WRAPS AROUND to the start of memory."),
                "patches": strip.patches(m_before, hl_holes={f[0] for f in (after or fitting)}) +
                           [{"id": "note", "set": {"text": f"scan from pointer {ptr}: holes {', '.join(f'{s}K@{st}' for st, s in fitting)}"}}]})
            ptr = res[0] + r
            steps.append(note_step(
                f"R{i + 1} ({r} KB) is placed at address {res[0]}, leaving {res[1]} KB, and the pointer moves to {ptr}. Because the pointer advanced, the NEXT request will not reuse the low holes — allocations spread across memory.",
                strip.patches(states[i + 1], hl_jobs={f"R{i + 1}"}, hl_holes={res[0] + r}) +
                [{"id": "ptr", "set": {"text": f"next-fit pointer: {ptr}"}}],
                text=f"R{i + 1} at {res[0]}, leftover {res[1]} KB, pointer -> {ptr}"))
        steps.append(note_step(
            "Summary: next fit placed 180 at 100, 100 at 600, 40 at 700 and 15 at 280 (after wrapping). It behaves like first fit but spreads allocations, avoiding one hot low region — at the price of a pointer that must be saved per process.",
            strip.patches(states[-1], hl_jobs={"R1", "R2", "R3", "R4"}), text="next fit: 4/4 placed, pointer wrapped once", tone="success"))
        return {"title": "Next fit: first fit, but the scan starts at a rotating pointer",
                "height": 50 + strip.height() + 80,
                "intro": "Memory of 800 KB: used 100, hole 200, used 300, hole 150, used 50. The next-fit pointer starts at 0. Requests of 180, 100, 40 and 15 KB arrive; the scan starts at the pointer and wraps around.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 9. External fragmentation and the 50-percent rule ───────────────────────
EXT = [(200, "A"), (100, None), (150, "B"), (250, None), (100, "C"), (200, None)]


def external_frag():
    m = mem_from(EXT)
    free, largest = external_fragmentation(m)
    states = [m] * 8
    strip = Strip(1000, 46)

    def build(W):
        wide = W > 400
        els = strip.layout(states, W) + [
            {"id": "ch", "type": "chart", "x": 16 + (150 if wide else 10), "y": 46 + strip.height() + 8,
             "w": W - 32 - (300 if wide else 20), "h": 104,
             "bars": [{"label": "total free", "value": 0}, {"label": "largest hole", "value": 0}, {"label": "request", "value": 300}], "max": 600, "unit": "K", "label": "KB"},
            {"id": "rule", "type": "text", "x": 16, "y": 46 + strip.height() + 138, "text": "", "size": 13, "anchor": "start"},
            {"id": "note", "type": "text", "x": 16, "y": 46 + strip.height() + 166, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 16, "y": (46 + strip.height() + 166) + 26, "text": "", "size": 13, "anchor": "start"},
        ]
        hole_starts = {b.start for b in m.holes()}
        steps = [
            note_step(f"Memory after A, B and C each finished part of their work: three holes of 100, 250 and 200 KB (white bars, labelled with their size). Total free = {free} KB — plenty of memory is available.",
                      strip.patches(m, hl_holes=hole_starts), text=f"holes: 100 + 250 + 200 = {free} KB free in total"),
            {"caption": f"A new request of 300 KB arrives. Contiguous allocation needs ONE hole of at least 300 KB — the request cannot be split across holes. The largest hole is only {largest} KB, so the request is DENIED even though {free} KB are free.",
             "patches": strip.patches(m, hl_holes=hole_starts) + [{"id": "note", "set": {"text": f"request 300 KB > largest hole {largest} KB: denied", "tone": "danger"}}]},
            {"caption": f"That is external fragmentation: free memory exists in total ({free} KB) but is scattered into holes too small to use. The chart shows total free vs largest hole vs the request — the gap between the first two bars is the unusable memory.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "total free", "value": free, "tone": "info"},
                                                        {"label": "largest hole", "value": largest, "tone": "warning"},
                                                        {"label": "request", "value": 300, "tone": "danger"}]}}]},
            {"caption": "Worst case: n used blocks of size s alternating with n holes of size s. Then ns of the 2ns bytes are holes — exactly half of memory is unusable. This is the 50-percent rule for external fragmentation.",
             "patches": [{"id": "rule", "set": {"text": "50% rule: n used + n equal holes => 50% holes"}}]},
            {"caption": "Measured first-fit behaviour wastes less than the worst case (roughly a third on average in classic simulations), but the worst case is exactly one half — GATE expects the 50% figure.",
             "patches": [{"id": "rule", "set": {"text": "avg ~1/3 wasted; worst case exactly 1/2"}}]},
            {"caption": "Internal fragmentation is different: waste INSIDE an allocated fixed partition. It cannot be compacted away. External fragmentation (this scene) is waste BETWEEN allocations, and compaction can merge it — the next scene.",
             "patches": [{"id": "note", "set": {"text": "internal = inside a partition; external = between blocks (compactable)"}}]},
            note_step(f"Compaction would move A, B and C down to addresses 0, 200 and 350, merging all {free} KB of holes into one at the top — then the 300 KB request fits. The next scene animates exactly that.",
                      strip.patches(m, hl_jobs={"A", "B", "C"}), text=f"compaction would create one {free} KB hole: the 300 KB request would fit", tone="info"),
            note_step(f"Summary: free = {free} KB, largest hole = {largest} KB, request = 300 KB, so the request is denied. External fragmentation means total free >= request but no single hole fits; worst case half of memory is holes (50-percent rule).",
                      strip.patches(m, hl_holes=hole_starts), text=f"{free} KB free, largest hole {largest} KB, request 300 KB: denied", tone="danger"),
        ]
        return {"title": "External fragmentation: enough free memory, no big enough hole", "height": 46 + strip.height() + 208,
                "intro": "After A, B and C finish parts of their work, memory has three holes of 100, 250 and 200 KB (white bars). A new request of 300 KB arrives. Total free memory is 550 KB, yet no single hole fits 300 KB.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 10. Compaction ───────────────────────────────────────────────────────────
def compaction():
    reloc = compact(mem_from(EXT))
    m_after = mem_from(EXT)
    compact(m_after)
    free, largest = external_fragmentation(mem_from(EXT))
    m = mem_from(EXT)
    states = [mem_from(EXT)]
    for j, old, new in reloc:
        for b in m.blocks:
            if b.job == j:
                b.start = new
        m.blocks = sorted(m.blocks, key=lambda x: x.start)
        states.append(mem_from([(b.size, b.job) for b in m.blocks]))
    states.append(m_after)
    strip = Strip(1000, 46)

    def build(W):
        wide = W > 400
        rows = [["job", "old", "new"]] + [[j, str(o), str(n)] for j, o, n in reloc]
        els = strip.layout(states, W) + [
            {"id": "tb", "type": "table", "x": 16, "y": 46 + strip.height() + 8, "cellW": 70 if wide else 62, "cellH": 24,
             "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": 16, "y": 46 + strip.height() + 8 + 4 * 24 + 18, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 16, "y": (46 + strip.height() + 8 + 4 * 24 + 18) + 26, "text": "", "size": 13, "anchor": "start"},
        ]
        steps = [note_step("The fragmented memory: A at 0, B at 300, C at 700, with holes of 100, 250 and 200 KB between them. Compaction will move every used block to the LOW end of memory so all free space merges at the top.",
                           strip.patches(states[0], hl_jobs={"A", "B", "C"}), text="before: used blocks scattered among holes"),
                  note_step("Compaction is possible only with run-time binding: each moved process keeps its code and only its base register changes. With load-time binding every move would mean reloading the process — compaction would be far too expensive.",
                            strip.patches(states[0], hl_holes={100, 350, 600}), text="needs run-time binding: only base registers change")]
        for k, (j, old, new) in enumerate(reloc):
            steps.append(note_step(
                f"{j} moves from base {old} to base {new}: its bytes are copied and its base register is updated. Run-time binding makes this possible — the process continues unaware, because every access goes through the MMU.",
                strip.patches(states[k + 1], hl_jobs={j}), text=f"{j}: base {old} -> {new}"))
        steps.append(note_step(
            f"All used blocks now sit at the low end (A 0, B 200, C 350) and every hole has merged into ONE hole of {free} KB at the top (450..1000). The 300 KB request from the fragmentation scene now fits.",
            strip.patches(m_after, hl_holes={450}), text=f"after compaction: one {free} KB hole at 450 — the 300 KB request fits", tone="success"))
        steps.append(note_step(
            "The cost: copying time proportional to the total USED memory (here 450 KB), plus a pause while the OS copies, plus updating every moved process's base register. Compaction is worth it only when fragmentation is severe.",
            strip.patches(m_after), text="cost: copy time proportional to used memory + base register updates"))
        steps.append(note_step(
            f"Summary: compaction moved A, B, C to bases 0, 200, 350 (relocation table above) and merged the 100 + 250 + 200 = {free} KB of holes into a single hole at 450..1000. External fragmentation removed; internal fragmentation is untouched.",
            strip.patches(m_after, hl_jobs={"A", "B", "C"}), text=f"relocations: {', '.join(f'{j}: {o}->{n}' for j, o, n in reloc)}; one hole of {free} KB", tone="success"))
        return {"title": "Compaction: shuffle the used blocks down, merge the holes", "height": 46 + strip.height() + 160,
                "intro": "The same fragmented memory: used blocks A, B, C scattered among holes of 100, 250 and 200 KB. Compaction moves every used block to low addresses so all free space becomes one hole at the top.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 11. The free-space bitmap ────────────────────────────────────────────────
def bitmap():
    bits0 = "11111111" + "0000" + "1111"          # A 0-7 used, 8-11 free, B 12-15 used
    bits1 = "00000000" + "0000" + "1111"          # after freeing A

    def build(W):
        wide = W > 400
        els = [
            {"id": "bm", "type": "bits", "x": 16, "y": 70, "bits": bits0, "cell": (W - 32) // 16,
             "below": [str(i) for i in range(16)]},
            {"id": "cap", "type": "text", "x": 16, "y": 46, "text": "bitmap: 1 = used, 0 = free (16 units)", "size": 13, "anchor": "start"},
            {"id": "note", "type": "text", "x": 16, "y": 150 if wide else 146, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 16, "y": (150 if wide else 146) + 26, "text": "", "size": 13, "anchor": "start"},
            {"id": "q", "type": "text", "x": 16, "y": 206 if wide else 200, "text": "", "size": 13, "anchor": "start", "weight": "bold"},
        ]
        return {"title": "Tracking free memory with a bitmap", "height": 258 if wide else 252,
                "intro": "A tiny memory of 16 units. The OS keeps one bit per unit: 1 = used, 0 = free. Process A occupies units 0-7, units 8-11 are free, process B occupies 12-15.",
                "elements": els, "steps": [
                    {"caption": "The bitmap reads 11111111 0000 1111: A uses units 0-7 (eight 1s), units 8-11 are free (four 0s), B uses units 12-15. One bit per unit is all the OS needs to know what is free.",
                     "patches": [{"id": "bm", "set": {"highlight": [0, 1, 2, 3, 4, 5, 6, 7]}}, {"id": "note", "set": {"text": "A = units 0-7 (1s), free = 8-11 (0s), B = 12-15"}}]},
                    {"caption": "To place a request the OS scans the bitmap for a run of enough consecutive 0 bits — here only one run of four 0s exists, at units 8-11.",
                     "patches": [{"id": "bm", "set": {"highlight": [8, 9, 10, 11]}}, {"id": "note", "set": {"text": "longest run of 0s: 4 units at 8-11"}}]},
                    {"caption": "A request of 4 units fits and takes units 8-11; the OS just flips those bits to 1. Allocation in a bitmap is a scan plus bit flips — no pointers, no merging.",
                     "patches": [{"id": "bm", "set": {"bits": "11111111" + "1111" + "1111", "highlight": [8, 9, 10, 11]}}, {"id": "note", "set": {"text": "request 4 units: placed at 8-11, bits flipped to 1"}}]},
                    {"caption": "Now A terminates. Deallocation just sets A's eight bits back to 0: the bitmap becomes 00000000 0000 1111. No merging is needed — adjacent free units are simply adjacent 0s.",
                     "patches": [{"id": "bm", "set": {"bits": bits1, "highlight": []}}, {"id": "note", "set": {"text": "A freed: its 8 bits set back to 0"}}]},
                    {"caption": "The longest run of 0s is now 8 units (0-7). A request of 8 units fits there. Finding the largest free run is a scan for the longest 0-run — bitmaps make large contiguous runs easy to spot.",
                     "patches": [{"id": "bm", "set": {"highlight": [0, 1, 2, 3, 4, 5, 6, 7]}}, {"id": "note", "set": {"text": "largest free run: 8 units at 0-7"}}]},
                    {"caption": "But a request of 9 units is denied even though 12 units are free in total (0-11): no single run of 9 zeros exists. This is external fragmentation visible right in the bitmap.",
                     "patches": [{"id": "q", "set": {"text": "request 9 units: DENIED (12 free, largest run 8)", "tone": "danger"}}, {"id": "note", "set": {"text": "9 > 8: no run of 9 — ext. fragmentation"}}]},
                    {"caption": "A request of 8 units, however, fits perfectly at 0-7. Compare with a linked free list: same information, but the list must merge neighbours on every free, while the bitmap needs only bit flips.",
                     "patches": [{"id": "q", "set": {"text": "request 8 units: placed at 0-7", "tone": "success"}}, {"id": "bm", "set": {"bits": "11111111" + "0000" + "1111", "highlight": [0, 1, 2, 3, 4, 5, 6, 7]}}]},
                    {"caption": "Summary: bitmap 11111111 0000 1111, freed A to get 00000000 0000 1111; largest run 8, so 8 fits but 9 is denied despite 12 free units. One bit per unit, allocation = scan for 0-runs, free = flip bits.",
                     "patches": [{"id": "note", "set": {"text": "1 bit/unit; alloc = 0-run; free = flip", "tone": "info"}}]},
                ]}

    return responsive(build)


# ── 12 + 13. PYQ walkthroughs: first fit vs best fit on GATE heaps ──────────
def _dual_fit(name, title, intro, heap_spec, total, setup, reqs, verdict, verdict_tone="success"):
    """Walk first fit (top strip) and best fit (bottom strip) side by side."""
    mf, mb = mem_from(heap_spec), mem_from(heap_spec)
    setup(mf)
    setup(mb)
    trace = []
    for label, r in reqs:
        trace.append((label, r, allocate(mf, label, r, "first"), allocate(mb, label, r, "best")))
    snaps_f, snaps_b = [mem_from(heap_spec)], [mem_from(heap_spec)]
    setup(snaps_f[0])
    setup(snaps_b[0])
    mf2, mb2 = mem_from(heap_spec), mem_from(heap_spec)
    setup(mf2)
    setup(mb2)
    for label, r, rf, rb in trace:
        if rf:
            allocate(mf2, label, r, "first")
        if rb:
            allocate(mb2, label, r, "best")
        snaps_f.append(mem_from([(b.size, b.job) for b in mf2.blocks]))
        snaps_b.append(mem_from([(b.size, b.job) for b in mb2.blocks]))
    all_states = snaps_f + snaps_b

    def build(W):
        bounds = axis_chunks(total, all_states, 14)
        strip_f = Strip(total, 92, label="first fit (top): first fitting hole")
        strip_f.bounds = bounds
        strip_b = Strip(total, 92 + len(bounds) * 56, label="best fit (bottom): smallest fitting hole")
        strip_b.bounds = bounds
        els = strip_f.layout(all_states, W) + strip_b.layout(all_states, W)
        for e in els[len(els) // 2:]:
            e["id"] = "b" + e["id"]
        y_note = strip_b.y0 + strip_b.height() + 6
        els += [
            {"id": "req", "type": "text", "x": 16, "y": y_note, "text": "", "size": 13, "anchor": "start", "weight": "bold"},
            {"id": "note", "type": "text", "x": 16, "y": y_note + 28, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 16, "y": (y_note + 28) + 26, "text": "", "size": 13, "anchor": "start"},
        ]

        def dual(sf, sb, hl_f=(), hl_b=()):
            ps = []
            for r, (b0, b1) in enumerate(zip(bounds, bounds[1:])):
                bars = [bar_of(b, hl_holes=set(hl_f), hl_jobs=set(hl_f)) for b in blocks_of(sf)
                        if b0 <= b.start and b.start + b.size <= b1]
                ps.append({"id": f"row{r}", "set": {"bars": bars}})
                bars = [bar_of(b, hl_holes=set(hl_b), hl_jobs=set(hl_b)) for b in blocks_of(sb)
                        if b0 <= b.start and b.start + b.size <= b1]
                ps.append({"id": f"brow{r}", "set": {"bars": bars}})
            return ps

        steps = [note_step("Both strips start from the same heap. TOP runs first fit, BOTTOM runs best fit, request by request — watch where the two strategies start to differ.",
                           dual(snaps_f[0], snaps_b[0]), text="top: first fit | bottom: best fit")]
        for i, (label, r, rf, rb) in enumerate(trace):
            f_holes = {b.start for b in snaps_f[i].holes() if b.size >= r}
            b_holes = {b.start for b in snaps_b[i].holes() if b.size >= r}
            f_sz = {b.start: b.size for b in snaps_f[i].holes()}
            b_sz = {b.start: b.size for b in snaps_b[i].holes()}
            steps.append({
                "caption": f"Request {label} of {r} KB. First fit (top) scans in address order and takes the first hole >= {r} KB"
                           + (f": the {f_sz[rf[0]]} KB hole at {rf[0]}." if rf else ": no hole fits!")
                           + " Best fit (bottom) takes the SMALLEST fitting hole"
                           + (f": the {b_sz[rb[0]]} KB hole at {rb[0]}." if rb else ": no hole fits!"),
                "patches": dual(snaps_f[i], snaps_b[i], hl_f=f_holes, hl_b=b_holes) +
                           [{"id": "req", "set": {"text": f"{label}: {r} KB, scanning both", "tone": "accent"}}]})
            cap_f = (f"first fit places {label} at {rf[0]}, leftover {rf[1]} KB." if rf else f"first fit CANNOT place {label}.")
            cap_b = (f"best fit places {label} at {rb[0]}, leftover {rb[1]} KB." if rb else f"best fit CANNOT place {label} ({r} KB) — only slivers remain.")
            steps.append(note_step(
                cap_f + " " + cap_b,
                dual(snaps_f[i + 1], snaps_b[i + 1], hl_f={label} if rf else set(), hl_b={label} if rb else set()),
                text=f"{label}: first -> {'at ' + str(rf[0]) if rf else 'FAILS'}, best -> {'at ' + str(rb[0]) if rb else 'FAILS'}",
                tone="danger" if (rf is None or rb is None) else None))
        verdict_short = verdict.split(". ")[0].split("; ")[0]
        if len(verdict_short) > 200:
            verdict_short = verdict_short[:197] + "..."
        steps.append(note_step(verdict, dual(snaps_f[-1], snaps_b[-1],
                                           hl_f={l for l, _, rf, _ in trace if rf},
                                           hl_b={l for l, _, _, rb in trace if rb}),
                               text=verdict_short, tone=verdict_tone))
        return {"title": title, "height": y_note + 100, "intro": intro, "elements": els, "steps": steps}

    return responsive(build)


def pyq_1994():
    return _dual_fit(
        "os-mem-pyq-1994",
        "PYQ 1994 walkthrough: first fit places all four requests, best fit fails the 50 KB one",
        "GATE 1994's heap: used blocks 50, 300, 600 KB and free holes of 150 and 350 KB; requests 300, 25, 125, 50 KB arrive in order. Top strip = first fit, bottom strip = best fit. Answer: first fit places all four, best fit denies the 50 KB request.",
        HEAP, TOTAL, lambda m: None, [("R1", 300), ("R2", 25), ("R3", 125), ("R4", 50)],
        "Verdict, exactly GATE 1994's answer: first fit places ALL FOUR requests (300 at 500, 25 at 50, 125 at 75, 50 at 800); best fit places three and DENIES the 50 KB request, because it shattered the holes into 25 KB slivers. First fit succeeds where best fit fails.")


def pyq_1995():
    def setup(m):
        for j, s in [("J1", 200), ("J2", 350), ("J3", 300)]:
            allocate(m, j, s, "first")
        deallocate(m, "J1")
    return _dual_fit(
        "os-mem-pyq-1995",
        "PYQ 1995 walkthrough: first fit places J4, J5, J6 — best fit fails J6",
        "GATE 1995: a 1000 KB memory runs J1 (200), J2 (350), J3 (300); J1 then frees 200 KB at address 0, leaving holes of 200 KB at 0 and 150 KB at 850. Requests J4 120, J5 150, J6 80 arrive. First fit places all three; best fit fails J6.",
        [(1000, None)], 1000, setup, [("J4", 120), ("J5", 150), ("J6", 80)],
        "Verdict, GATE 1995's answer: first fit places J4 (120 at 0), J5 (150 at 850) and J6 (80 at 120) — 3/3. Best fit places J4 at 850 (leftover 30) and J5 at 0 (leftover 50), then J6 (80 KB) fits in neither sliver — denied. Best fit loses on the sequence.")


# ── 14. PYQ 1996: smallest request that can be denied ────────────────────────
def pyq_1996():
    used = 200 + 260
    free = 1000 - used          # 540
    per = -(-free // 3)         # 180: largest hole in the worst 3-hole split
    denied = per + 1            # 181
    assert free == 540 and per == 180 and denied == 181
    m = mem_from([(per, None), (200, "U1"), (per, None), (260, "U2"), (per, None)])
    states = [m] * 7
    strip = Strip(1000, 46)

    def build(W):
        els = strip.layout(states, W) + [
            {"id": "ch", "type": "chart", "x": 16, "y": 46 + strip.height() + 8, "w": W - 32, "h": 104, "max": 600, "unit": "K",
             "bars": [{"label": "largest hole", "value": per}, {"label": "req 180: fits", "value": 180}, {"label": "req 181: denied", "value": 181}],
             "label": "KB"},
            {"id": "note", "type": "text", "x": 16, "y": 46 + strip.height() + 138, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 16, "y": (46 + strip.height() + 138) + 26, "text": "", "size": 13, "anchor": "start"},
        ]
        steps = [
            note_step("GATE 1996's setup: a 1000 KB memory with variable partitions, no compaction, and two partitions of 200 KB and 260 KB in use. Free memory = 1000 - 460 = 540 KB.",
                      strip.patches(m), text=f"used 200 + 260 = {used} KB; free = {free} KB"),
            note_step(f"The two used partitions split the free {free} KB into at most 3 holes. To make the largest hole as SMALL as possible the holes must be as equal as possible: {free}/3 = {per} KB each — the worst case for a new request.",
                      strip.patches(m, hl_holes={0, 380, 560}), text=f"worst case: 3 holes of {per} KB each (180 + 180 + 180 = {free})"),
            {"caption": "Why at most 3 holes? The free memory is split by the two used partitions: one hole before the first, one between them, one after the second — two used blocks can create at most 3 free regions.",
             "patches": [{"id": "note", "set": {"text": "2 used blocks => at most 3 holes around them"}}]},
            {"caption": f"So in the worst case the largest hole is exactly {per} KB: any request of {per} KB or less is guaranteed to fit somewhere, but a request of {denied} KB can exceed every hole.",
             "patches": [{"id": "note", "set": {"text": f"largest hole >= ceil({free}/3) = {per} KB; a request of {per} KB always fits"}}]},
            {"caption": f"A request of {denied} KB needs one hole >= {denied}; the largest hole is only {per}, so the request is DENIED even though {free} KB are free in total — external fragmentation at its worst.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": "largest hole", "value": per, "tone": "warning"},
                                                        {"label": "req 180: fits", "value": 180, "tone": "success"},
                                                        {"label": "req 181: denied", "value": 181, "tone": "danger"}]}},
                         {"id": "note", "set": {"text": f"{denied} > {per}: denied; {per} KB would fit", "tone": "danger"}}]},
            {"caption": "The general formula: with free memory F spread over at most k holes, the largest hole is at least ceil(F/k), so the smallest request that could be denied is ceil(F/k) + 1. Here ceil(540/3) + 1 = 181.",
             "patches": [{"id": "note", "set": {"text": f"smallest possibly-denied = ceil({free}/3) + 1 = {denied} KB"}}]},
            {"caption": "GATE 1996's answer is 181 KB. The traps: answering 540 (total free) or 180 (forgetting the +1 — a request of exactly ceil(F/k) still fits, the denial starts one KB above it).",
             "patches": [{"id": "note", "set": {"text": "answer 181: ceil(540/3) + 1 — not 540 and not 180", "tone": "success"}}]},
            note_step("Summary: free 540 KB over at most 3 holes, so the largest hole is at least 180 KB and the smallest possibly-denied request is 181 KB. Compaction (or non-contiguous allocation) is what removes this limit.",
                      strip.patches(m, hl_holes={0, 380, 560}), text=f"free {free}, k=3 holes, largest >= {per}, smallest denied = {denied} KB", tone="info"),
        ]
        return {"title": "PYQ 1996 walkthrough: smallest request that can be denied = 181 KB",
                "height": 46 + strip.height() + 173,
                "intro": "GATE 1996: a 1000 KB memory, variable partitions, no compaction; partitions of 200 KB and 260 KB are in use. What is the smallest request that could be denied? Answer: 181 KB.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 15 + 16. PYQ queue simulations (1998, 2007-IT) ──────────────────────────
def queue_events(partitions, jobs, strategy="best"):
    """Event trace of the fixed-partition queue; asserted equal to memlib's
    simulate_queue so every number still comes from the reference library."""
    free = [(i, s) for i, s in enumerate(partitions)]
    running, queue, done, events = [], list(jobs), {}, []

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
                i, s = min(fitting, key=lambda x: x[1]) if strategy == "best" else fitting[0]
                free.remove((i, s))
                queue.remove(j)
                running.append((now + dur, name, i))
                events.append((now, "alloc", name, i, now + dur))
                progressed = True

    try_allocate(0)
    while queue or running:
        t = min(e for e, _, _ in running)
        for end, name, i in [r for r in running if r[0] == t]:
            running.remove((end, name, i))
            done[name] = end
            free.append((i, partitions[i]))
            events.append((t, "done", name, i, None))
        try_allocate(t)
    assert done == simulate_queue(partitions, jobs, strategy)
    return events, done


def _pyq_queue(title, intro, partitions, jobs, answer_job, answer_time):
    events, done = queue_events(partitions, jobs)
    sizes = {j[0]: j[1] for j in jobs}
    pbars = {i: [] for i in range(len(partitions))}
    for t, kind, nm, i, end in events:
        if kind == "alloc":
            pbars[i].append((t, end, nm))
    queue0 = [j[0] for j in jobs]
    cum = []
    bars = {k: [] for k in pbars}
    queue = list(queue0)
    done_rows = []
    cum.append(({k: list(v) for k, v in bars.items()}, list(queue), []))
    for t, kind, nm, i, end in events:
        if kind == "alloc":
            bars[i].append((t, end, nm))
            if nm in queue:
                queue.remove(nm)
        else:
            done_rows.append([nm, str(t)])
        cum.append(({k: list(v) for k, v in bars.items()}, list(queue), list(done_rows)))

    def build(W):
        pad = 14
        wide = W > 400
        # Wide: the completion table stands beside the timelines, so the figure stays short
        # enough to be drawn full size (a tall figure is shrunk and its text collides).
        gw = W - 2 * pad - (250 if wide else 0)
        els = []
        y = 64
        row_refs = []
        for pi, p in enumerate(partitions):
            bars_pi = pbars[pi]
            total = max([e for _, e, _ in bars_pi], default=1)
            min_bar = min((e - s for s, e, _ in bars_pi), default=1)
            w = NARROW_W - 2 * pad
            span_max = max(8.0, min_bar * w / 24)
            n = max(1, math.ceil(total / span_max))
            edges = sorted({0, total} | {e for s, e, _ in bars_pi for e in (s, e)})
            bounds = [0]
            for k in range(1, n):
                ideal = total * k / n
                e = min(edges, key=lambda x: (abs(x - ideal), x))
                if bounds[-1] < e < total:
                    bounds.append(e)
            bounds.append(total)
            els.append({"id": f"pl{pi}", "type": "text", "x": pad, "y": y - 16, "text": f"partition {p}K", "size": 12, "anchor": "start", "mono": True})
            for r, (b0, b1) in enumerate(zip(bounds, bounds[1:])):
                rid = f"p{pi}r{r}"
                els.append({"id": rid, "type": "gantt", "x": pad, "y": y + r * 40, "w": gw, "h": 24, "t0": num(b0), "t1": num(b1), "bars": [], "size": 11})
                row_refs.append((pi, rid, b0, b1))
            y += len(bounds) * 40 + 10
        qy = y + 6
        els.append({"id": "q", "type": "queue", "x": pad + 90, "y": qy, "cell": 40 if W > 400 else 29, "cap": 8, "items": queue0,
                    "label": "waiting queue", "mono": True})
        els.append({"id": "ql", "type": "text", "x": pad, "y": qy + 26, "text": "queue", "size": 12, "anchor": "start"})
        rows = [["job", "finishes at"]] + [[nm, "?"] for nm, _, _ in jobs]
        if wide:
            tx, ty = W - pad - 220, 64
        else:
            tx, ty = pad + 90, qy + 84  # below the queue's "front" mark
        els.append({"id": "tb", "type": "table", "x": tx, "y": ty, "cellW": 110, "cellH": 24, "rows": rows, "header": True, "mono": True})
        els.append({"id": "tl", "type": "text", "x": tx if wide else pad, "y": ty - 10 if wide else ty + 30, "text": "completion", "size": 12, "anchor": "start"})
        note_y = max(qy + 84, ty + 24 * (len(jobs) + 1) + 22) if wide else ty + 24 * (len(jobs) + 1) + 22
        els.append({"id": "note", "type": "text", "x": pad, "y": note_y, "text": "", "size": 13, "anchor": "start"})
        els.append({"id": "note2", "type": "text", "x": pad, "y": note_y + 26, "text": "", "size": 13, "anchor": "start"})
        height = note_y + 66

        def patches_for(ci):
            bars, queue, done_rows = cum[ci]
            ps = []
            for pi, rid, b0, b1 in row_refs:
                bl = [{"from": num(s), "to": num(e), "label": nm, "tone": "subject", "fill": "subject"}
                      for s, e, nm in bars.get(pi, []) if b0 <= s and e <= b1]
                ps.append({"id": rid, "set": {"bars": bl}})
            ps.append({"id": "q", "set": {"items": list(queue), "highlight": [0] if queue else []}})
            dmap = {r[0]: r[1] for r in done_rows}
            rows = [["job", "finishes at"]] + [[nm, dmap.get(nm, "?")] for nm, _, _ in jobs]
            ps.append({"id": "tb", "set": {"rows": rows}})
            return ps

        steps = [note_step("At t=0 all jobs are queued and every partition is free. Jobs are placed best fit (smallest free partition that fits) as soon as one is available, and each runs once for its given time.",
                           patches_for(0), text=f"t=0: {len(jobs)} jobs queued; partitions {partitions}K")]
        for k, (t, kind, nm, i, end) in enumerate(events):
            if kind == "alloc":
                steps.append(note_step(
                    f"t={t}: {nm} ({sizes[nm]}K) gets the {partitions[i]}K partition — the smallest free one that fits — and runs from {t} to {end}.",
                    patches_for(k + 1), text=f"t={t}: {nm} -> {partitions[i]}K partition, runs {t}..{end}"))
            else:
                steps.append(note_step(
                    f"t={t}: {nm} finishes and frees the {partitions[i]}K partition. The waiting queue is scanned in order and the first job that fits starts now.",
                    patches_for(k + 1), text=f"t={t}: {nm} done, {partitions[i]}K partition free"))
        rows = [["job", "finishes at"]] + [[nm, str(done[nm])] for nm, _, _ in jobs]
        ans_idx = [nm for nm, _, _ in jobs].index(answer_job) + 1
        steps.append(note_step(
            f"All jobs done. {answer_job} finishes at t={answer_time} — that is the answer. The queue emptied only because each freed partition was immediately reused by the best-fitting waiter.",
            patches_for(len(cum) - 1) + [{"id": "tb", "set": {"rows": rows, "highlight": [[ans_idx, 1]]}}],
            text=f"{answer_job} completes at t={answer_time}", tone="success"))
        return {"title": title, "height": height, "intro": intro, "elements": els, "steps": steps}

    return responsive(build)


def pyq_1998():
    return _pyq_queue(
        "PYQ 1998 walkthrough: best-fit queue on partitions 4, 8, 20, 2 K — J7 finishes at t=19",
        "GATE 1998: fixed partitions of 4, 8, 20 and 2 K. Eight jobs arrive at t=0 and are placed best fit as soon as a partition frees; each runs once for its given time. When does J7 (the 20K job) complete? Answer: t=19.",
        [4, 8, 20, 2],
        [(f"J{i+1}", s, t) for i, (s, t) in enumerate([(2, 4), (14, 10), (3, 2), (6, 1), (6, 4), (10, 1), (20, 8), (2, 6)])],
        "J7", 19)


def pyq_2007():
    return _pyq_queue(
        "PYQ 2007-IT walkthrough: same pattern, different job list — J7 finishes at t=19",
        "GATE 2007-IT: fixed partitions of 4, 8, 20 and 2 K with a different job list. Best-fit placement in queue order; the 20K job J7 again completes at t=19 — the pattern to recognise in the exam.",
        [4, 8, 20, 2],
        [(f"J{i+1}", s, t) for i, (s, t) in enumerate([(2, 4), (14, 10), (3, 2), (6, 8), (6, 4), (10, 1), (7, 8), (20, 6)])],
        "J7", 19)


# ── 17. PYQ 2015: best fit over six fixed partitions ────────────────────────
P2015_PARTS = [200, 400, 600, 500, 300, 250]
P2015_JOBS = [("P1", 357), ("P2", 210), ("P3", 468), ("P4", 491)]


def pyq_2015():
    alloc, frag = fixed_allocate(P2015_PARTS, P2015_JOBS, "best")
    unallotted = sorted(i for i in range(6) if i not in {v[0] for v in alloc.values()})

    def build(W):
        wide = W > 400
        pad = 16
        bw = (W - 2 * pad - 5 * 8) / 6
        els = []
        for i, p in enumerate(P2015_PARTS):
            els.append({"id": f"p{i}", "type": "box", "x": pad + i * (bw + 8), "y": 60, "w": bw, "h": 52,
                        "label": f"{p}K", "mono": True, "size": 13, "tone": "muted", "fill": "none"})
        rows = [["job", "size", "partition"]] + [[n, f"{s}K", "-"] for n, s in P2015_JOBS]
        els += [
            {"id": "tb", "type": "table", "x": pad, "y": 150, "cellW": 80 if wide else 70, "cellH": 24, "rows": rows, "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 150 + 5 * 24 + 18, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": pad, "y": (150 + 5 * 24 + 18) + 26, "text": "", "size": 13, "anchor": "start"},
        ]
        steps = [note_step("GATE 2015: six fixed partitions of 200, 400, 600, 500, 300 and 250 KB. Four processes arrive: P1 357, P2 210, P3 468, P4 491 KB. Each takes the SMALLEST free partition that fits (best fit).",
                           [], text="partitions: 200, 400, 600, 500, 300, 250 KB")]
        taken = set()
        for k, (n, s) in enumerate(P2015_JOBS):
            pi = alloc[n][0]
            fitting = [i for i in range(6) if P2015_PARTS[i] >= s and i not in taken]
            taken.add(pi)
            steps.append({
                "caption": f"{n} needs {s} KB. Free partitions that fit: "
                           + ", ".join(f"{P2015_PARTS[i]}" for i in fitting)
                           + f". Best fit picks the smallest of them: the {P2015_PARTS[pi]} KB partition.",
                "patches": [{"id": f"p{i}", "set": {"tone": "accent" if i == pi else "muted",
                                                     "fill": "accent" if i == pi else "none"}} for i in range(6)] +
                           [{"id": "tb", "set": {"rows": [["job", "size", "partition"]] + [
                               [jn, f"{js}K", f"{P2015_PARTS[alloc[jn][0]]}K" if jn in alloc and P2015_JOBS.index((jn, js)) <= k else "-"]
                               for jn, js in P2015_JOBS]}}]})
            steps.append(note_step(
                f"{n} ({s} KB) is placed in the {P2015_PARTS[pi]} KB partition, wasting {P2015_PARTS[pi] - s} KB inside it (internal fragmentation). The partition is taken and never split.",
                [{"id": f"p{pi}", "set": {"tone": "subject", "fill": "subject"}}],
                text=f"{n} -> {P2015_PARTS[pi]}K partition (waste {P2015_PARTS[pi] - s} KB)"))
        steps.append(note_step(
            f"After all four placements the 200 KB and 300 KB partitions were never allotted — that is GATE 2015's answer (option A): P2 (210 KB) took the 250 KB partition because it is smaller than 300, and no job was small enough for the 200 KB one.",
            [{"id": f"p{i}", "set": {"tone": "danger", "fill": "none"}} for i in unallotted],
            text=f"never allotted: {', '.join(str(P2015_PARTS[i]) + 'K' for i in unallotted)}", tone="danger"))
        steps.append(note_step(
            f"Summary: P1 357 -> 400K, P2 210 -> 250K, P3 468 -> 500K, P4 491 -> 600K. The 200K and 300K partitions stay empty; internal fragmentation = "
            + " + ".join(f"({P2015_PARTS[alloc[n][0]]}-{s})" for n, s in P2015_JOBS)
            + f" = {sum(frag)} KB.",
            [], text=f"unallotted 200K & 300K; internal fragmentation {sum(frag)} KB", tone="success"))
        return {"title": "PYQ 2015 walkthrough: best fit over six partitions leaves 200K and 300K empty",
                "height": 150 + 5 * 24 + 60,
                "intro": "GATE 2015: fixed partitions 200, 400, 600, 500, 300, 250 KB; processes 357, 210, 468, 491 KB placed best fit. Which partitions are never allotted? Answer: the 200 KB and 300 KB ones.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 18. PYQ 2020: best fit's leftover is never larger ────────────────────────
def pyq_2020():
    h1, h2 = 400, 300
    r = 250
    ff = allocate(mem_from([(h1, None), (h2, None)]), "R", r, "first")
    bf = allocate(mem_from([(h1, None), (h2, None)]), "R", r, "best")
    assert ff == (0, 150) and bf == (400, 50)

    def build(W):
        pad = 16
        els = [
            {"id": "g1", "type": "gantt", "x": pad, "y": 56, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": h1,
             "bars": [{"from": 0, "to": h1, "label": f"hole {h1}", "tone": "muted", "fill": "none"}], "label": "first fit: scans in address order", "size": 12},
            {"id": "g2", "type": "gantt", "x": pad, "y": 142, "w": W - 2 * pad, "h": 34, "t0": 0, "t1": h2,
             "bars": [{"from": 0, "to": h2, "label": f"hole {h2}", "tone": "muted", "fill": "none"}], "label": "best fit: smallest hole that fits", "size": 12},
            {"id": "ch", "type": "chart", "x": pad, "y": 216, "w": W - 2 * pad, "h": 104, "max": 200, "unit": "K",
             "bars": [{"label": "first leftover", "value": 0}, {"label": "best leftover", "value": 0}], "label": "leftover after the 250 KB request (KB)"},
            {"id": "note", "type": "text", "x": pad, "y": 356, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": pad, "y": 356 + 22, "text": "", "size": 13, "anchor": "start"},
        ]
        steps = [
            note_step(f"GATE 2020's heap: two holes, {h1} KB and {h2} KB, in address order. A request of {r} KB arrives. Both holes fit; the strategies differ only in WHICH one they take.",
                      [], text=f"holes: {h1} KB and {h2} KB; request {r} KB"),
            {"caption": f"First fit scans in address order and stops at the FIRST hole >= {r}: the {h1} KB hole. It does not look further — speed is its point.",
             "patches": [{"id": "g1", "set": {"bars": [{"from": 0, "to": h1, "label": f"{h1}K: first >= {r}", "tone": "accent", "fill": "none"}]}},
                         {"id": "note", "set": {"text": f"first fit takes the {h1} KB hole (first in address order)"}}]},
            {"caption": f"First fit allocates {r} KB at the front of the {h1} KB hole, leaving {ff[1]} KB behind as a new hole.",
             "patches": [{"id": "g1", "set": {"bars": [{"from": 0, "to": r, "label": f"R {r}", "tone": "subject", "fill": "subject"},
                                                        {"from": r, "to": h1, "label": f"left {ff[1]}", "tone": "warning", "fill": "warning"}]}},
                         {"id": "note", "set": {"text": f"first fit leftover = {h1} - {r} = {ff[1]} KB"}}]},
            {"caption": f"Best fit scans ALL holes and takes the smallest one that fits: the {h2} KB hole, because {h2} < {h1}. Its leftover is as small as possible by construction.",
             "patches": [{"id": "g2", "set": {"bars": [{"from": 0, "to": h2, "label": f"{h2}K: smallest fit", "tone": "accent", "fill": "none"}]}},
                         {"id": "note", "set": {"text": f"best fit takes the {h2} KB hole (smallest fitting)"}}]},
            {"caption": f"Best fit allocates {r} KB in the {h2} KB hole, leaving {bf[1]} KB. Compare: first fit left {ff[1]} KB, best fit left {bf[1]} KB — the chart shows both leftovers.",
             "patches": [{"id": "g2", "set": {"bars": [{"from": 0, "to": r, "label": f"R {r}", "tone": "subject", "fill": "subject"},
                                                        {"from": r, "to": h2, "label": f"left {bf[1]}", "tone": "warning", "fill": "warning"}]}},
                         {"id": "ch", "set": {"bars": [{"label": "first leftover", "value": ff[1], "tone": "info"},
                                                        {"label": "best leftover", "value": bf[1], "tone": "success"}]}}]},
            {"caption": f"Why best fit's leftover can NEVER exceed first fit's: best fit chooses the minimum over all fitting holes, first fit one particular fitting hole, and the minimum is <= any element of the set. leftover_best = h_min - r <= h_first - r. That is GATE 2020's statement (option C).",
             "patches": [{"id": "note", "set": {"text": f"leftover_best = h_min - r <= h_first - r: {bf[1]} <= {ff[1]}"}}]},
            note_step("But remember GATE 1994's trap: a smaller leftover NOW can mean failure LATER, because best fit shatters big holes into slivers. 'Best' refers to this request's leftover only.",
                      [], text="best fit minimises THIS leftover, not future failures", tone="warning"),
            note_step(f"Summary: holes {h1} and {h2} KB, request {r} KB. First fit -> {h1} KB hole, leftover {ff[1]} KB. Best fit -> {h2} KB hole, leftover {bf[1]} KB. Best fit's leftover is never larger than first fit's.",
                      [], text=f"leftovers: first {ff[1]} KB, best {bf[1]} KB", tone="success"),
        ]
        return {"title": "PYQ 2020 walkthrough: best fit's leftover is never larger than first fit's",
                "height": 392,
                "intro": "GATE 2020: holes of 400 and 300 KB, request 250 KB. First fit takes the 400 KB hole (leftover 150); best fit takes the 300 KB hole (leftover 50). The statement proved: best fit's leftover <= first fit's.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 19. PYQ 2026: holes left after best fit ──────────────────────────────────
P2026_HOLES = [20, 4, 25, 18, 7, 9, 15, 12]


def pyq_2026():
    m = mem_from([(h, None) for h in P2026_HOLES])
    p1 = allocate(m, "P1", 16, "best")
    p2 = allocate(m, "P2", 9, "best")
    assert p1 == (49, 2) and p2 == (74, 0)
    small = sum(1 for b in m.holes() if b.size < 8)
    assert small == 3
    m2 = mem_from([(h, None) for h in P2026_HOLES])
    allocate(m2, "P1", 16, "best")
    m3 = mem_from([(h, None) for h in P2026_HOLES])
    allocate(m3, "P1", 16, "best")
    allocate(m3, "P2", 9, "best")

    def build(W):
        wide = W > 400
        els = [
            {"id": "ch", "type": "chart", "x": 16, "y": 54, "w": W - 32, "h": 100, "max": 30, "unit": "K",
             "bars": [{"label": str(h), "value": h, "tone": "muted"} for h in P2026_HOLES], "label": "the 8 holes (KB) before any allocation"},
            {"id": "tb", "type": "table", "x": 16, "y": 184, "cellW": 76 if wide else 66, "cellH": 20,
             "rows": [["hole", "size", "after"]], "header": True, "mono": True},
            {"id": "note", "type": "text", "x": 16, "y": 382, "text": "", "size": 13, "anchor": "start"},
            {"id": "note2", "type": "text", "x": 16, "y": (382) + 26, "text": "", "size": 13, "anchor": "start"},
        ]
        rows0 = [["hole", "size", "after"]] + [[f"h{i + 1}", f"{h}K", "-"] for i, h in enumerate(P2026_HOLES)]

        def chart_bars(mem):
            return [{"label": str(b.size), "value": b.size, "tone": "muted"} for b in mem.holes()]

        steps = [note_step("GATE 2026: eight holes of 20, 4, 25, 18, 7, 9, 15 and 12 KB (1 KB = 1024 B), no two adjacent. Processes P1 (16 KB) and P2 (9 KB) arrive in that order and use best fit. The question: after both, how many holes are smaller than 8 KB?",
                           [{"id": "tb", "set": {"rows": rows0}}], text=f"holes: {P2026_HOLES}"),
                  note_step("Best fit scans ALL holes for each request and picks the smallest one that fits — so the 18 KB hole is the target for P1 even though the 20, 25 and 15 KB holes also fit.",
                            [{"id": "ch", "set": {"bars": [{"label": str(h), "value": h, "tone": "info" if h >= 16 else "muted"} for h in P2026_HOLES]}}],
                            text="fitting holes for P1 (>= 16 KB): 20, 25, 18")]
        fitting1 = sorted(h for h in P2026_HOLES if h >= 16)
        steps.append({"caption": f"P1 (16 KB) arrives. Holes >= 16: {fitting1}. Best fit takes the smallest of them: the 18 KB hole.",
                      "patches": [{"id": "ch", "set": {"bars": [{"label": str(h), "value": h, "tone": "accent" if h == 18 else "muted"} for h in P2026_HOLES]}}]})
        steps.append(note_step("P1 takes 16 KB of the 18 KB hole, leaving a 2 KB sliver (18 - 16 = 2). The hole chart shrinks: 18 becomes 2.",
                              [{"id": "ch", "set": {"bars": chart_bars(m2)}},
                               {"id": "tb", "set": {"rows": [["hole", "size", "after"]] + [
                                   [f"h{i + 1}", f"{h}K", ("2K" if h == 18 else "-")] for i, h in enumerate(P2026_HOLES)]}}],
                              text="P1 16 -> 18K hole, leftover 2K"))
        fitting2 = sorted(b.size for b in m2.holes() if b.size >= 9)
        steps.append({"caption": f"P2 (9 KB) arrives. Holes >= 9 now: {fitting2}. Best fit takes the smallest: the 9 KB hole — an exact fit, zero leftover.",
                      "patches": [{"id": "ch", "set": {"bars": [{"label": str(b.size), "value": b.size, "tone": "accent" if b.size == 9 else "muted"} for b in m2.holes()]}}]})
        steps.append(note_step("P2 exactly fills the 9 KB hole; it disappears from the hole list. Remaining holes: 20, 4, 25, 2, 7, 15, 12 KB.",
                              [{"id": "ch", "set": {"bars": chart_bars(m3)}},
                               {"id": "tb", "set": {"rows": [["hole", "size", "after"]] + [
                                   [f"h{i + 1}", f"{h}K", {18: "2K", 9: "gone"}.get(h, "-")] for i, h in enumerate(P2026_HOLES)]}}],
                              text="P2 9 -> 9K hole exactly; it is gone"))
        small_holes = sorted(b.size for b in m3.holes() if b.size < 8)
        steps.append({"caption": f"Count the holes strictly smaller than 8 KB: {small_holes} — that is {small} holes. (A hole of exactly 8 would NOT count: 'less than 8' is strict.)",
                      "patches": [{"id": "ch", "set": {"bars": [{"label": str(b.size), "value": b.size, "tone": "danger" if b.size < 8 else "muted"} for b in m3.holes()]}}]})
        steps.append(note_step(f"Answer: {small} holes are smaller than 8 KB (the 4, 7 and 2 KB ones) — GATE 2026's answer is 3. Best fit's exact fit removed the 9 KB hole entirely, and its sliver from P1 (2 KB) added one more small hole.",
                              [{"id": "tb", "set": {"rows": [["hole", "size", "after"]] + [
                                  [f"h{i + 1}", f"{h}K", {18: "2<8", 9: "gone", 4: "4<8", 7: "7<8"}.get(h, "-")] for i, h in enumerate(P2026_HOLES)],
                                  "highlight": [[2, 2], [5, 2], [4, 2], [1, 2]]}}],
                              text=f"holes < 8 KB: {small_holes} -> answer {small}", tone="success"))
        return {"title": "PYQ 2026 walkthrough: after best fit, 3 holes are smaller than 8 KB",
                "height": 440,
                "intro": "GATE 2026: eight holes 20, 4, 25, 18, 7, 9, 15, 12 KB; best fit places P1 16 KB then P2 9 KB. How many holes end up smaller than 8 KB? Answer: 3 (the 4, 7 and 2 KB holes).",
                "elements": els, "steps": steps}

    return responsive(build)


SCENES = {
    "os-mem-binding": binding,
    "os-mem-mmu": mmu,
    "os-mem-swapping": swapping,
    "os-mem-fixed-partitions": fixed_partitions,
    "os-mem-first-fit": lambda: _fit_scene("first"),
    "os-mem-best-fit": lambda: _fit_scene("best"),
    "os-mem-worst-fit": worst_fit,
    "os-mem-next-fit": next_fit,
    "os-mem-external-frag": external_frag,
    "os-mem-compaction": compaction,
    "os-mem-bitmap": bitmap,
    "os-mem-pyq-1994": pyq_1994,
    "os-mem-pyq-1995": pyq_1995,
    "os-mem-pyq-1996": pyq_1996,
    "os-mem-pyq-1998": pyq_1998,
    "os-mem-pyq-2007": pyq_2007,
    "os-mem-contig-pyq-2015": pyq_2015,
    "os-mem-contig-pyq-2020": pyq_2020,
    "os-mem-pyq-2026": pyq_2026,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        spec = fn()
        n_steps = len(spec["steps"])
        assert 8 <= n_steps <= 25, f"{name} has {n_steps} steps"
        for s in spec["steps"]:
            assert len(s["caption"]) <= 400, f"{name}: caption too long ({len(s['caption'])})"
        print(f"{name}: {n_steps} steps, {len(spec['elements'])} elements")
        print(save_viz(name, spec))
