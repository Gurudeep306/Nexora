"""Scenes for OS Chapter 5, Lesson 2 (segmentation, linking and loading),
generated from memlib_02.

    python3 content/gate-notes/_checks/os/_viz_ch5_l02.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch5_l02.py           # check they are current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from memlib_02 import (  # noqa: E402
    RUNNING, SegFault, SegPageEntry, PageTable, translate_segpage,
    relocation_constants, overlay_partition, overlay_path_totals,
    min_page_size_one_page_table, save_viz, fmt,
)
from _vizkit import responsive, num  # noqa: E402

# The lesson's running segment table, as rows: [seg, name, base, limit, prot].
ST_ROWS = [["seg", "name", "base", "limit", "prot"]] + [
    [str(i), e.name, str(e.base), str(e.limit), e.prot] for i, e in enumerate(RUNNING.entries)
]

# Segmented-paging running example: page size 512 B, 2-byte PTEs.
PAGE = 512
SEGPAGE = [
    SegPageEntry("code", PageTable([10, 11, 12, 13], 2), 4),
    SegPageEntry("data", PageTable([40, 41], 2), 2),
]
SEG_ROWS = [["seg", "name", "PT base", "pages"]] + [
    [str(i), e.name, str(9000 + 500 * i), str(e.limit_pages)] for i, e in enumerate(SEGPAGE)
]
PT_ROWS_CODE = [["page", "frame"]] + [[str(p), str(f)] for p, f in enumerate(SEGPAGE[0].page_table.frames)]
PT_ROWS_DATA = [["page", "frame"]] + [[str(p), str(f)] for p, f in enumerate(SEGPAGE[1].page_table.frames)]

# Loader example (cse-1998-a-28 pattern, our own retelling).
MODULES = [("M1", 200), ("M2", 800), ("M3", 600), ("M4", 500)]
RELOC = relocation_constants([L for _, L in MODULES])

# Overlay tree (cse-1998-a-51 pattern, our own retelling):
# root 2 KB; A 4 (D 6, E 8); B 6 (F 2); C 8 (G 4).
OVERLAY = (2, [(4, [(6, [], "D"), (8, [], "E")], "A"),
               (6, [(2, [], "F")], "B"),
               (8, [(4, [], "G")], "C")], "root")
PATHS = list(overlay_path_totals(OVERLAY))  # [((root,A,D),12), ((root,A,E),14), ((root,B,F),10), ((root,C,G),14)]


# ── 1. Segment-table address translation ─────────────────────────────────────
WALKS = [(0, 100), (1, 255), (2, 1000), (3, 2047), (4, 767)]


def seg_translate():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        tw = 5 * (74 if wide else 60)
        els = [
            {"id": "st", "type": "table", "x": pad, "y": 44, "cellW": 74 if wide else 60, "cellH": 26,
             "rows": [list(r) for r in ST_ROWS], "header": True, "mono": True},
            {"id": "va", "type": "box", "x": pad + tw + (40 if wide else 16), "y": 60,
             "w": 120 if wide else 96, "h": 44, "label": "<0, 100>", "mono": True, "size": 15,
             "tone": "accent", "fill": "accent"},
            {"id": "ar", "type": "arrow", "from": "va", "to": "phys", "label": "base[s] + d"},
            {"id": "phys", "type": "box", "x": pad + tw + (40 if wide else 16), "y": 150,
             "w": 120 if wide else 96, "h": 44, "label": str(RUNNING.translate(0, 100)), "mono": True, "size": 15,
             "tone": "success", "fill": "success"},
            {"id": "note", "type": "text", "x": pad, "y": 250 if wide else 300,
             "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "Segmentation: logical address <s, d> to physical address",
                "height": 290 if wide else 340,
                "intro": "A segment table entry holds the base (starting physical address) and the limit (length) of one segment. To translate a logical address <s, d>, the hardware checks d against the limit of segment s and then adds the base.",
                "elements": els, "steps": translate_steps()}
    return responsive(build)


def translate_steps():
    out = []
    for s, d in WALKS:
        e = RUNNING.entries[s]
        pa = RUNNING.translate(s, d)
        out.append({
            "caption": (f"Translate <{s}, {d}>: segment {s} is {e.name}, base {e.base}, limit {e.limit}. "
                        f"Check the offset: {d} < {e.limit}, so it is inside the segment. "
                        f"Physical address = base + offset = {e.base} + {d} = {pa}."),
            "patches": [
                {"id": "st", "set": {"highlight": [[s + 1, c] for c in range(5)]}},
                {"id": "va", "set": {"label": f"<{s}, {d}>"}},
                {"id": "phys", "set": {"label": str(pa)}},
                {"id": "note", "set": {"text": f"<{s}, {d}> -> {e.name}: {d} < {e.limit} OK, {e.base} + {d} = {pa}"}},
            ],
        })
    out.append({
        "caption": ("Every valid logical address maps to exactly one physical address, base[s] + d, as long as "
                    "d < limit[s]. The limit check is what turns a wild offset into a trap instead of silent "
                    "memory corruption (next scene)."),
        "patches": [{"id": "note", "set": {"text": "rule: d < limit[s], then physical = base[s] + d"}}],
    })
    return out


# ── 2. Protection and bounds violations ──────────────────────────────────────
def seg_protect():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        tw = 5 * (74 if wide else 60)
        els = [
            {"id": "st", "type": "table", "x": pad, "y": 44, "cellW": 74 if wide else 60, "cellH": 26,
             "rows": [list(r) for r in ST_ROWS], "header": True, "mono": True},
            {"id": "va", "type": "box", "x": pad + tw + (40 if wide else 16), "y": 60,
             "w": 128 if wide else 100, "h": 44, "label": "<2, 500> read", "mono": True, "size": 13, "tone": "accent", "fill": "accent"},
            {"id": "phys", "type": "box", "x": pad + tw + (40 if wide else 16), "y": 150,
             "w": 128 if wide else 100, "h": 44, "label": str(RUNNING.translate(2, 500)), "mono": True, "size": 14, "tone": "success", "fill": "success"},
            {"id": "note", "type": "text", "x": pad, "y": 250 if wide else 300, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "Bounds and protection checks trap bad accesses",
                "height": 290 if wide else 340,
                "intro": "Two things can go wrong when translating <s, d>: the offset can reach past the segment's limit, or the access type (read/write/execute) can be forbidden by the segment's protection bits. Both raise a trap to the OS.",
                "elements": els, "steps": protect_steps()}
    return responsive(build)


def protect_steps():
    out = []
    pa = RUNNING.access(2, 500, "r")
    out.append({
        "caption": f"A normal read: <2, 500> with op read. Segment 2 (stack) has limit 1024 and prot rw, so 500 < 1024 and r is allowed: physical = {RUNNING.entries[2].base} + 500 = {pa}.",
        "patches": [
            {"id": "st", "set": {"highlight": [[3, c] for c in range(5)]}},
            {"id": "phys", "set": {"label": str(pa), "tone": "success", "fill": "success"}},
            {"id": "note", "set": {"text": f"read <2, 500> OK -> {pa}"}},
        ],
    })
    try:
        RUNNING.access(2, 1024, "r")
        raise SystemExit("expected trap")
    except SegFault as ex:
        pass
    out.append({
        "caption": ("Now <2, 1024>: the offset equals the limit 1024. Valid offsets are 0..1023, so this is out of "
                    "bounds. The hardware raises a segmentation fault (trap) instead of computing base + 1024, "
                    "which would silently read the next segment's memory."),
        "patches": [
            {"id": "va", "set": {"label": "<2, 1024> read", "tone": "danger", "fill": "danger"}},
            {"id": "phys", "set": {"label": "TRAP", "tone": "danger", "fill": "danger"}},
            {"id": "st", "set": {"highlight": [[3, 3]]}},
            {"id": "note", "set": {"text": "1024 >= limit 1024 -> segmentation fault"}},
        ],
    })
    try:
        RUNNING.access(0, 10, "w")
        raise SystemExit("expected trap")
    except SegFault:
        pass
    out.append({
        "caption": ("Finally a write to <0, 10>: the offset is fine (10 < 512), but segment 0 (code) has prot rx — "
                    "no write bit. The protection check fails and the OS is trapped: a program cannot scribble over "
                    "its own code. Read and execute are allowed and would return 2058."),
        "patches": [
            {"id": "va", "set": {"label": "<0, 10> write", "tone": "danger", "fill": "danger"}},
            {"id": "phys", "set": {"label": "TRAP", "tone": "danger", "fill": "danger"}},
            {"id": "st", "set": {"highlight": [[1, 4]]}},
            {"id": "note", "set": {"text": "prot of segment 0 is rx: write not allowed -> trap"}},
        ],
    })
    return out


# ── 3. Sharing a segment between two processes ───────────────────────────────
def seg_sharing():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows_p = [["s", "base", "limit"], ["0", "2048", "512"], ["4", "12288", "768"]]
        rows_q = [["s", "base", "limit"], ["0", "30000", "512"], ["4", "12288", "768"]]
        els = [
            {"id": "tp", "type": "table", "x": pad, "y": 44, "cellW": 62 if wide else 52, "cellH": 24,
             "rows": rows_p, "header": True, "mono": True},
            {"id": "tq", "type": "table", "x": pad, "y": 150 if wide else 160, "cellW": 62 if wide else 52, "cellH": 24,
             "rows": rows_q, "header": True, "mono": True},
            {"id": "mem", "type": "box", "x": pad + 220 if wide else pad + 190, "y": 90 if wide else 100,
             "w": 150 if wide else 120, "h": 60, "label": "physical memory", "size": 12},
            {"id": "sh", "type": "box", "x": pad + 220 if wide else pad + 190, "y": 170 if wide else 180,
             "w": 150 if wide else 120, "h": 40, "label": "12288: shared lib", "tone": "info", "fill": "info", "size": 11, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 260 if wide else 300, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "Sharing: two processes, one shared segment",
                "height": 300 if wide else 340,
                "intro": "Process P and process Q each have their own segment table. Their code segments are private (different bases), but both tables point segment 4 at the same base 12288 and limit 768: a shared library.",
                "elements": els, "steps": sharing_steps()}
    return responsive(build)


def sharing_steps():
    return [
        {"caption": "P reads <4, 100>: its segment 4 has base 12288, limit 768. 100 < 768, so the physical address is 12288 + 100 = 12388 — inside the shared library.",
         "patches": [{"id": "tp", "set": {"highlight": [[2, 1], [2, 2]]}},
                     {"id": "sh", "set": {"tone": "accent", "fill": "accent"}},
                     {"id": "note", "set": {"text": "P: <4,100> -> 12388 (shared lib)"}}]},
        {"caption": "Q reads <4, 100>: Q's segment 4 has the SAME base 12288 and limit 768, so Q gets 12288 + 100 = 12388 too. Both processes see the same physical bytes — that is sharing.",
         "patches": [{"id": "tq", "set": {"highlight": [[2, 1], [2, 2]]}},
                     {"id": "sh", "set": {"tone": "success", "fill": "success"}},
                     {"id": "note", "set": {"text": "Q: <4,100> -> 12388 as well: same physical memory"}}]},
        {"caption": "But P's <0, 100> maps to 2048 + 100 = 2148 while Q's <0, 100> maps to 30000 + 100 = 30100: private code segments have different bases, so they stay separate. Sharing is per segment, by pointing entries at the same base.",
         "patches": [{"id": "tp", "set": {"highlight": [[1, 1]]}}, {"id": "tq", "set": {"highlight": [[1, 1]]}},
                     {"id": "sh", "set": {"tone": "info", "fill": "info"}},
                     {"id": "note", "set": {"text": "private segments: P <0,100> -> 2148, Q <0,100> -> 30100"}}]},
    ]


# ── 4. Segmentation with paging: the three-part address walk ────────────────
SEGPAGE_WALKS = [(0, 2, 100), (1, 1, 511), (0, 0, 0)]


def segpaging_walk():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "st", "type": "table", "x": pad, "y": 44, "cellW": 70 if wide else 56, "cellH": 24,
             "rows": [list(r) for r in SEG_ROWS], "header": True, "mono": True},
            {"id": "pt", "type": "table", "x": pad, "y": 130 if wide else 140, "cellW": 70 if wide else 56, "cellH": 24,
             "rows": [list(r) for r in PT_ROWS_CODE], "header": True, "mono": True},
            {"id": "va", "type": "box", "x": pad + 300 if wide else pad + 240, "y": 60,
             "w": 130 if wide else 90, "h": 44, "label": "<0, 2, 100>", "mono": True, "size": 14, "tone": "accent", "fill": "accent"},
            {"id": "phys", "type": "box", "x": pad + 300 if wide else pad + 240, "y": 150,
             "w": 130 if wide else 90, "h": 44, "label": str(translate_segpage(SEGPAGE, 0, 2, 100, PAGE)), "mono": True, "size": 14, "tone": "success", "fill": "success"},
            {"id": "note", "type": "text", "x": pad, "y": 240 if wide else 250, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "Segmented paging: <s, p, d> walks segment table, then page table",
                "height": 290 if wide else 310,
                "intro": f"With paging inside each segment the logical address has three parts: <s, p, d> (segment, page, offset in page; page size {PAGE} B here). The segment table entry gives the page table's address; the page table entry gives the frame; physical = frame * {PAGE} + d.",
                "elements": els, "steps": segpage_steps()}
    return responsive(build)


def segpage_steps():
    out = []
    for s, p, d in SEGPAGE_WALKS:
        e = SEGPAGE[s]
        pa = translate_segpage(SEGPAGE, s, p, d, PAGE)
        frame = e.page_table.frames[p]
        rows = PT_ROWS_CODE if s == 0 else PT_ROWS_DATA
        out.append({
            "caption": (f"Translate <{s}, {p}, {d}>: segment table entry {s} ({e.name}) holds page-table base "
                        f"{9000 + 500 * s}. Page {p} of that table holds frame {frame}. Check {d} < page size {PAGE}. "
                        f"Physical = {frame} * {PAGE} + {d} = {pa}."),
            "patches": [
                {"id": "st", "set": {"highlight": [[s + 1, c] for c in range(4)]}},
                {"id": "pt", "set": {"rows": [list(r) for r in rows],
                                      "highlight": [[p + 1, c] for c in range(2)]}},
                {"id": "va", "set": {"label": f"<{s}, {p}, {d}>"}},
                {"id": "phys", "set": {"label": str(pa)}},
                {"id": "note", "set": {"text": f"<{s},{p},{d}> -> frame {frame}, phys {frame}*{PAGE}+{d} = {pa}"}},
            ],
        })
    out.append({
        "caption": ("The walk costs extra memory accesses: the page table is in main memory, so a data access needs "
                    "one access for the page table plus one for the data (the segment table itself is in hardware "
                    "registers). A TLB caches page-to-frame entries and cuts that cost — that is the effective "
                    "access time computed later in this lesson."),
        "patches": [{"id": "note", "set": {"text": "walk: segment table (registers) -> page table (memory) -> frame -> data (memory)"}}],
    })
    return out


# ── 5. How small must a page be for one segment's page table to fit one page ─
def segpage_fit():
    seg_bytes = 8192  # one segment of an 8-segment, 64 KiB address space
    pte = 2
    sizes = [64, 128, 256, 512, 1024, 2048]
    rows = [["page size", "pages in seg", "table bytes", "fits?"]]
    bars0 = []
    for ps in sizes:
        pages = seg_bytes // ps
        tb = pages * pte
        rows.append([str(ps), str(pages), str(tb), "yes" if tb <= ps else "no"])
        bars0.append({"label": f"{ps}", "value": tb, "tone": "success" if tb <= ps else "danger"})
    answer = min_page_size_one_page_table(seg_bytes, pte)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "tb", "type": "table", "x": pad, "y": 44, "cellW": 82 if wide else 66, "cellH": 24,
             "rows": [list(r) for r in rows], "header": True, "mono": True},
            {"id": "ch", "type": "chart", "x": pad, "y": 230 if wide else 250, "w": W - 2 * pad, "h": 150,
             "bars": [{"label": "-", "value": 0}], "max": 300, "unit": " B", "label": "page-table bytes per candidate page size"},
            {"id": "note", "type": "text", "x": pad, "y": 210 if wide else 230, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "Smallest page size whose page table fits in one page",
                "height": 400 if wide else 420,
                "intro": f"A segment of {seg_bytes} bytes with {pte}-byte entries: for a candidate page size ps there are {seg_bytes}/ps pages, so the page table needs {seg_bytes}/ps * {pte} bytes. The table must fit in one page of ps bytes.",
                "elements": els, "steps": fit_steps(sizes, seg_bytes, pte, answer)}
    return responsive(build)


def fit_steps(sizes, seg_bytes, pte, answer):
    out = []
    bars = []
    for ps in sizes:
        pages = seg_bytes // ps
        tb = pages * pte
        fits = tb <= ps
        bars.append({"label": f"{ps}", "value": tb, "tone": "success" if fits else "danger"})
        out.append({
            "caption": (f"Page size {ps} B: the segment has {seg_bytes}/{ps} = {pages} pages, so its page table needs "
                        f"{pages} * {pte} = {tb} bytes. {'It fits in one page of ' + str(ps) + ' B.' if fits else f'{tb} > {ps}, so the table spills into a second page.'}"),
            "patches": [
                {"id": "tb", "set": {"highlight": [[sizes.index(ps) + 1, c] for c in range(4)]}},
                {"id": "ch", "set": {"bars": [dict(b) for b in bars]}},
                {"id": "note", "set": {"text": f"ps={ps}: table {tb} B {'fits' if fits else 'does NOT fit'} in one {ps} B page"}},
            ],
        })
    out.append({
        "caption": (f"The first page size that works is {answer} B: its table needs exactly {answer} bytes = one page. "
                    f"So a segment of {seg_bytes} bytes with {pte}-byte PTEs needs pages of at least {answer} bytes for the page table to occupy at most one page."),
        "patches": [{"id": "note", "set": {"text": f"minimum page size = {answer} bytes (power of 2)"}}],
    })
    return out


# ── 6. Loading modules: relocation constants ─────────────────────────────────
def relocation():
    total = sum(L for _, L in MODULES)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["module", "length", "reloc const"]] + [[n, str(L), ""] for n, L in MODULES]
        els = [
            {"id": "g", "type": "gantt", "x": pad, "y": 50, "w": W - 2 * pad, "h": 44, "t0": 0, "t1": total,
             "bars": [], "cursor": 0, "label": "load module memory (words)"},
            {"id": "tb", "type": "table", "x": pad, "y": 130 if wide else 140, "cellW": 110 if wide else 88, "cellH": 24,
             "rows": [list(r) for r in rows], "header": True, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 260 if wide else 280, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "A loader places modules one after another: relocation constants are the load bases",
                "height": 310 if wide else 340,
                "intro": f"Four object modules of lengths {', '.join(str(L) for _, L in MODULES)} words are loaded contiguously starting at physical address 0. Each module's relocation constant is the address where it starts.",
                "elements": els, "steps": reloc_steps()}
    return responsive(build)


def reloc_steps():
    out = []
    bars, rows = [], [["module", "length", "reloc const"]] + [[n, str(L), ""] for n, L in MODULES]
    for i, (n, L) in enumerate(MODULES):
        bars.append({"from": RELOC[i], "to": RELOC[i] + L, "label": n})
        rows[i + 1][2] = str(RELOC[i])
        out.append({
            "caption": (f"Module {n} is {L} words long and is placed at the next free address, {RELOC[i]}. "
                        f"Its relocation constant is {RELOC[i]}: every address inside it is shifted by this amount when loaded."),
            "patches": [
                {"id": "g", "set": {"bars": [dict(b) for b in bars], "cursor": RELOC[i] + L}},
                {"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[i + 1, 2]]}},
                {"id": "note", "set": {"text": f"{n}: starts at {RELOC[i]}, ends at {RELOC[i] + L}"}},
            ],
        })
    out.append({
        "caption": (f"Loaded in order, the relocation constants are {', '.join(str(r) for r in RELOC)} — each is the sum of the lengths of all modules loaded before it. "
                    f"Total footprint: {sum(L for _, L in MODULES)} words."),
        "patches": [{"id": "note", "set": {"text": f"relocation constants: {', '.join(str(r) for r in RELOC)}"}}],
    })
    return out


# ── 7. Overlays: the partition must fit the largest root-to-leaf path ────────
NODE_POS_WIDE = {"root": (320, 46), "A": (150, 126), "B": (320, 126), "C": (490, 126),
                 "D": (80, 206), "E": (220, 206), "F": (320, 206), "G": (490, 206)}
NODE_POS_NARROW = {"root": (170, 40), "A": (62, 108), "B": (170, 108), "C": (278, 108),
                   "D": (45, 176), "E": (125, 176), "F": (215, 176), "G": (295, 176)}
EDGES = [("root", "A"), ("root", "B"), ("root", "C"), ("A", "D"), ("A", "E"), ("B", "F"), ("C", "G")]
SIZES = {"root": 2, "A": 4, "B": 6, "C": 8, "D": 6, "E": 8, "F": 2, "G": 4}


def overlays():
    answer = overlay_partition(OVERLAY)

    def build(W):
        wide = W > 400
        pos = NODE_POS_WIDE if wide else NODE_POS_NARROW
        r = 17 if wide else 15
        els = []
        for a, b in EDGES:
            els.append({"id": f"e{a}{b}", "type": "arrow", "from": a, "to": b, "tone": "muted", "head": "end"})
        for name, (x, y) in pos.items():
            els.append({"id": name, "type": "node", "cx": x, "cy": y, "r": r,
                        "label": f"{name} {SIZES[name]}", "size": 10 if not wide else 11, "mono": True})
        els += [
            {"id": "ch", "type": "chart", "x": 20 if wide else 12, "y": 260 if wide else 230, "w": W - (40 if wide else 24), "h": 140,
             "bars": [{"label": "-", "value": 0}], "max": answer + 2, "unit": " KB", "label": "memory needed per root-to-leaf path"},
            {"id": "note", "type": "text", "x": 20 if wide else 12, "y": 248 if wide else 218, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "Overlays: only one root-to-leaf path is in memory at a time",
                "height": 420 if wide else 390,
                "intro": "The overlay tree: root (2 KB) calls A (4 KB), B (6 KB) or C (8 KB); A calls D (6 KB) or E (8 KB); B calls F (2 KB); C calls G (4 KB). At run time only one path from root to a leaf is resident.",
                "elements": els, "steps": overlay_steps(answer)}
    return responsive(build)


def overlay_steps(answer):
    out = []
    bars = []
    for path, total in PATHS:
        bars.append({"label": "-".join(path[1:]), "value": total, "tone": "accent" if total == answer else "info"})
        names = list(path)
        patches = [{"id": n, "set": {"tone": "accent", "fill": "accent"}} for n in names]
        patches += [
            {"id": "ch", "set": {"bars": [dict(b) for b in bars]}},
            {"id": "note", "set": {"text": f"path {' -> '.join(f'{n} ({SIZES[n]} KB)' for n in names)} needs {total} KB"}},
        ]
        out.append({
            "caption": (f"Path {' -> '.join(names)}: sizes {' + '.join(str(SIZES[n]) for n in names)} = {total} KB. "
                        f"Only this path's modules are in memory at once, so this path needs a {total} KB partition."),
            "patches": patches,
        })
    out.append({
        "caption": (f"The partition must hold the WORST path, the maximum over all four: max(12, 14, 10, 14) = {answer} KB. "
                    f"A {answer} KB partition can run the whole program even though the modules sum to more than that."),
        "patches": [{"id": "note", "set": {"text": f"required partition = max path = {answer} KB"}},
                    {"id": "ch", "set": {"bars": [dict(b) for b in bars]}}],
    })
    return out


# ── 8. Static vs dynamic linking ─────────────────────────────────────────────
def dynlink():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "t1", "type": "text", "x": pad, "y": 40, "text": "static linking: each program embeds its own copy of the library", "size": 13 if wide else 11, "weight": "bold"},
            {"id": "p1", "type": "box", "x": pad, "y": 56, "w": 150 if wide else 120, "h": 40, "label": "P1 exe: 10+4=14 KB", "size": 11, "mono": True},
            {"id": "p2", "type": "box", "x": pad, "y": 108, "w": 150 if wide else 120, "h": 40, "label": "P2 exe: 10+4=14 KB", "size": 11, "mono": True},
            {"id": "m1", "type": "box", "x": pad + (190 if wide else 150), "y": 82, "w": 150 if wide else 130, "h": 40,
             "label": "memory: 28 KB of code", "tone": "warning", "fill": "warning", "size": 11, "mono": True},
            {"id": "t2", "type": "text", "x": pad, "y": 190 if wide else 200, "text": "dynamic linking: one shared copy, mapped into both", "size": 13 if wide else 11, "weight": "bold"},
            {"id": "q1", "type": "box", "x": pad, "y": 206 if wide else 216, "w": 150 if wide else 120, "h": 40, "label": "P1 exe: 10 KB", "size": 11, "mono": True},
            {"id": "q2", "type": "box", "x": pad, "y": 258 if wide else 268, "w": 150 if wide else 120, "h": 40, "label": "P2 exe: 10 KB", "size": 11, "mono": True},
            {"id": "m2", "type": "box", "x": pad + (190 if wide else 150), "y": 232 if wide else 242, "w": 150 if wide else 130, "h": 40,
             "label": "memory: 10+10+4=24 KB", "tone": "success", "fill": "success", "size": 11, "mono": True},
            {"id": "note", "type": "text", "x": pad, "y": 340 if wide else 350, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "Static vs dynamic linking of a shared library",
                "height": 380 if wide else 390,
                "intro": "A 10 KB program uses a 4 KB library. Statically linked, each executable carries its own copy of the library. Dynamically linked, one copy of the library sits in memory and both programs map to it.",
                "elements": els, "steps": [
                    {"caption": "Static linking: the linker copies the 4 KB library into each executable at link time. P1 and P2 are each 14 KB, and running both needs 28 KB of memory for what is really one 4 KB library.",
                     "patches": [{"id": "m1", "set": {"tone": "warning", "fill": "warning"}},
                                 {"id": "note", "set": {"text": "static: 14 + 14 = 28 KB in memory"}}]},
                    {"caption": "Dynamic linking: the executables stay 10 KB and contain only a reference to the library. At load/run time the loader maps the ONE shared 4 KB copy into both processes' address spaces.",
                     "patches": [{"id": "m2", "set": {"tone": "success", "fill": "success"}},
                                 {"id": "note", "set": {"text": "dynamic: 10 + 10 + 4 = 24 KB; the 4 KB library exists once"}}]},
                    {"caption": "Consequences: smaller executables, fewer page faults (one copy is paged in, not two), and a library update needs no re-linking of the programs. The trade-off: the search path is resolved at run time (a security concern) and startup is SLOWER, because linking happens at load time.",
                     "patches": [{"id": "note", "set": {"text": "dynamic: smaller exes, fewer faults, no re-link on update, but slower startup + run-time path lookup"}}]},
                ]}
    return responsive(build)


# ── 9. Dynamic loading: a routine is loaded on first call ────────────────────
def dynload():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "g", "type": "gantt", "x": pad, "y": 60, "w": W - 2 * pad, "h": 46, "t0": 0, "t1": 16,
             "bars": [{"from": 0, "to": 10, "label": "main"}], "cursor": 0, "label": "memory (KB)"},
            {"id": "call", "type": "box", "x": pad, "y": 150 if wide else 160, "w": 170 if wide else 140, "h": 40,
             "label": "call foo()", "tone": "accent", "fill": "accent", "size": 13},
            {"id": "note", "type": "text", "x": pad, "y": 240 if wide else 260, "text": "", "size": 13 if wide else 12},
        ]
        return {"title": "Dynamic loading: foo() is not in memory until it is called",
                "height": 290 if wide else 320,
                "intro": "With dynamic loading, a routine is not loaded when the program starts. Only main (10 KB) is in memory. The first call to foo() traps to the OS, which loads foo (6 KB) and relocates it at run time.",
                "elements": els, "steps": [
                    {"caption": "At start, only main is loaded: memory holds 10 KB. foo (6 KB) exists only on disk — nothing about it occupies memory yet.",
                     "patches": [{"id": "g", "set": {"bars": [{"from": 0, "to": 10, "label": "main"}], "cursor": 10}},
                                 {"id": "note", "set": {"text": "loaded: main 10 KB; foo still on disk"}}]},
                    {"caption": "The program calls foo(). The call targets an address with no code behind it, so the hardware traps ('module not loaded'). The OS finds foo on disk, allocates 6 KB, loads it and patches the call.",
                     "patches": [{"id": "call", "set": {"tone": "warning", "fill": "warning", "label": "call foo() -> TRAP"}},
                                 {"id": "note", "set": {"text": "first call to foo traps: not loaded yet"}}]},
                    {"caption": "After the load, memory holds main 10 KB plus foo 6 KB = 16 KB, and foo's addresses were relocated at run time to wherever it landed (here 10..16). Later calls jump straight in — no trap.",
                     "patches": [{"id": "g", "set": {"bars": [{"from": 0, "to": 10, "label": "main"}, {"from": 10, "to": 16, "label": "foo", "tone": "success", "fill": "success"}], "cursor": 16}},
                                 {"id": "call", "set": {"tone": "success", "fill": "success", "label": "call foo()"}},
                                 {"id": "note", "set": {"text": "foo loaded at 10..16 KB, relocated at run time; later calls are direct"}}]},
                ]}
    return responsive(build)


SCENES = {
    "os-mem-seg-translate": seg_translate,
    "os-mem-seg-protect": seg_protect,
    "os-mem-seg-sharing": seg_sharing,
    "os-mem-segpaging": segpaging_walk,
    "os-mem-segpage-fit": segpage_fit,
    "os-mem-relocation": relocation,
    "os-mem-overlays": overlays,
    "os-mem-dynlink": dynlink,
    "os-mem-dynload": dynload,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
