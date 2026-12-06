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
    min_page_size_one_page_table, tlb_tag_bits, pte_spare_bits, emat,
    overhead_paging_entry_based, overhead_segmentation,
    overhead_seg_paging_entry_based, save_viz, fmt,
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


def note_el(x, y, wide, size=13):
    return {"id": "note", "type": "text", "x": x, "y": y, "text": "", "size": size if wide else max(11, size - 1)}


# ── 1. Segment-table address translation ─────────────────────────────────────
WALKS = [(0, 100), (1, 255), (2, 1000), (3, 2047), (4, 767)]


def seg_translate():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = 110 if wide else 62
        els = [
            {"id": "st", "type": "table", "x": pad, "y": 40, "cellW": cw, "cellH": 26 if wide else 24,
             "rows": [list(r) for r in ST_ROWS], "header": True, "mono": True},
            {"id": "va", "type": "box", "x": pad, "y": 240 if wide else 220,
             "w": 150 if wide else 132, "h": 44, "label": "<0, 100>", "mono": True, "size": 15 if wide else 13,
             "tone": "accent", "fill": "accent"},
            {"id": "ar", "type": "arrow", "from": "va", "to": "phys", "label": "base[s]+d"},
            {"id": "phys", "type": "box", "x": 330 if wide else 190, "y": 240 if wide else 220,
             "w": 150 if wide else 138, "h": 44, "label": str(RUNNING.translate(0, 100)), "mono": True,
             "size": 15 if wide else 13, "tone": "success", "fill": "success"},
            note_el(pad, 310 if wide else 300, wide),
        ]
        return {"title": "Segmentation: logical address <s, d> to physical address",
                "height": 330 if wide else 320,
                "intro": "A segment table entry holds the base (starting physical address) and the limit (length) of one segment. To translate a logical address <s, d>, the hardware checks d against the limit of segment s and then adds the base.",
                "elements": els, "steps": translate_steps()}
    return responsive(build)


def translate_steps():
    out = []
    for s, d in WALKS:
        e = RUNNING.entries[s]
        pa = RUNNING.translate(s, d)
        out.append({
            "caption": (f"Step 1 — look up segment {s} in the table: it is the {e.name} segment, "
                        f"base {e.base}, limit {e.limit}. The base says where the segment starts in physical memory."),
            "patches": [
                {"id": "st", "set": {"highlight": [[s + 1, c] for c in range(5)]}},
                {"id": "va", "set": {"label": f"<{s}, {d}>", "tone": "accent", "fill": "accent"}},
            ],
        })
        out.append({
            "caption": (f"Step 2 — police the offset BEFORE any addition: is {d} < limit {e.limit}? "
                        f"Yes, so the access is inside the segment and may proceed. Checking first is what makes "
                        f"a wild offset a clean trap instead of silent corruption."),
            "patches": [
                {"id": "st", "set": {"highlight": [[s + 1, 3]]}},
                {"id": "note", "set": {"text": f"check: {d} < limit {e.limit}? yes"}},
            ],
        })
        out.append({
            "caption": (f"Step 3 — add: physical = base + offset = {e.base} + {d} = {pa}. "
                        f"Every legal offset maps to exactly one physical byte, and different segments land in "
                        f"different places because their bases differ."),
            "patches": [
                {"id": "phys", "set": {"label": str(pa), "tone": "success", "fill": "success"}},
                {"id": "note", "set": {"text": f"<{s}, {d}> -> {e.name}: {e.base} + {d} = {pa}"}},
            ],
        })
    try:
        RUNNING.translate(2, 1024)
        raise SystemExit("expected trap")
    except SegFault:
        pass
    out.append({
        "caption": ("Now <2, 1024>: segment 2 (stack) has limit 1024, and valid offsets are 0..1023. "
                    "1024 is NOT < 1024, so the hardware traps — no physical address is computed at all."),
        "patches": [
            {"id": "va", "set": {"label": "<2, 1024>", "tone": "danger", "fill": "danger"}},
            {"id": "phys", "set": {"label": "TRAP", "tone": "danger", "fill": "danger"}},
            {"id": "st", "set": {"highlight": [[3, 3]]}},
            {"id": "note", "set": {"text": "1024 >= limit 1024 -> segmentation fault"}},
        ],
    })
    out.append({
        "caption": ("Summary: the rule is always (1) valid segment number, (2) d < limit[s], (3) physical = base[s] + d. "
                    f"The five walks gave {', '.join(str(RUNNING.translate(s, d)) for s, d in WALKS)}; "
                    "the limit is a length, so the last legal offset is limit - 1."),
        "patches": [
            {"id": "va", "set": {"tone": "accent", "fill": "accent", "label": "<s, d>"}},
            {"id": "phys", "set": {"tone": "success", "fill": "success", "label": "base[s]+d"}},
            {"id": "note", "set": {"text": "rule: d < limit[s], then physical = base[s] + d"}},
        ],
    })
    return out


# ── 2. Protection and bounds violations ──────────────────────────────────────
def seg_protect():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = 110 if wide else 62
        els = [
            {"id": "st", "type": "table", "x": pad, "y": 40, "cellW": cw, "cellH": 26 if wide else 24,
             "rows": [list(r) for r in ST_ROWS], "header": True, "mono": True},
            {"id": "va", "type": "box", "x": pad, "y": 240 if wide else 220,
             "w": 170 if wide else 150, "h": 44, "label": "<2, 500> read", "mono": True, "size": 13 if wide else 11,
             "tone": "accent", "fill": "accent"},
            {"id": "phys", "type": "box", "x": 350 if wide else 220, "y": 240 if wide else 220,
             "w": 150 if wide else 108, "h": 44, "label": "", "mono": True, "size": 14 if wide else 12,
             "tone": "success", "fill": "success"},
            note_el(pad, 310 if wide else 300, wide),
        ]
        return {"title": "Bounds and protection checks trap bad accesses",
                "height": 330 if wide else 320,
                "intro": "Two things can go wrong when translating <s, d>: the offset can reach past the segment's limit, or the access type (read/write/execute) can be forbidden by the segment's protection bits. Both raise a trap to the OS.",
                "elements": els, "steps": protect_steps()}
    return responsive(build)


def protect_steps():
    pa = RUNNING.access(2, 500, "r")
    out = [
        {"caption": f"A normal read: <2, 500> with op read. Segment 2 (stack) has base {RUNNING.entries[2].base}, limit 1024, prot rw. The offset is legal, so the hardware computes the address.",
         "patches": [{"id": "st", "set": {"highlight": [[3, c] for c in range(5)]}},
                     {"id": "va", "set": {"label": "<2, 500> read"}}]},
        {"caption": f"The read bit is allowed (prot rw), so physical = {RUNNING.entries[2].base} + 500 = {pa}. A legal, permitted access costs one addition and nothing more.",
         "patches": [{"id": "phys", "set": {"label": str(pa), "tone": "success", "fill": "success"}},
                     {"id": "note", "set": {"text": f"read <2,500> OK -> {pa}"}}]},
    ]
    try:
        RUNNING.access(2, 1024, "r")
        raise SystemExit("expected trap")
    except SegFault:
        pass
    out += [
        {"caption": "Now <2, 1024> read: the offset equals the limit 1024. Valid offsets are 0..1023, so the bounds check fails BEFORE any address is formed.",
         "patches": [{"id": "va", "set": {"label": "<2, 1024> read", "tone": "danger", "fill": "danger"}},
                     {"id": "st", "set": {"highlight": [[3, 3]]}}]},
        {"caption": "The hardware raises a segmentation fault (trap to the OS). Had it added first, base + 1024 = 16384 would silently read the NEXT segment's memory — the limit check is what prevents that.",
         "patches": [{"id": "phys", "set": {"label": "TRAP", "tone": "danger", "fill": "danger"}},
                     {"id": "note", "set": {"text": "1024 >= limit 1024 -> segmentation fault"}}]},
    ]
    try:
        RUNNING.access(0, 10, "w")
        raise SystemExit("expected trap")
    except SegFault:
        pass
    out += [
        {"caption": "Now a WRITE to <0, 10>: the offset is fine (10 < 512), but segment 0 (code) has prot rx — no write bit. The bounds check passes; the protection check fails.",
         "patches": [{"id": "va", "set": {"label": "<0, 10> write", "tone": "danger", "fill": "danger"}},
                     {"id": "st", "set": {"highlight": [[1, 4]]}}]},
        {"caption": "Trap again: a program cannot scribble over its own code. Read and execute of <0, 10> would be allowed and return 2058 — only the write is forbidden.",
         "patches": [{"id": "phys", "set": {"label": "TRAP", "tone": "danger", "fill": "danger"}},
                     {"id": "note", "set": {"text": "prot rx: write not allowed -> trap"}}]},
    ]
    try:
        RUNNING.access(1, 0, "x")
        raise SystemExit("expected trap")
    except SegFault:
        pass
    out += [
        {"caption": "Finally EXECUTE <1, 0>: segment 1 (data) is rw, not executable. Data cannot be run as code — the x bit is missing, so the fetch traps.",
         "patches": [{"id": "va", "set": {"label": "<1, 0> exec", "tone": "danger", "fill": "danger"}},
                     {"id": "st", "set": {"highlight": [[2, 4]]}}]},
        {"caption": "Summary: bounds check (d < limit) and protection check (op allowed by prot) BOTH must pass; either failure traps to the OS. That is how segmentation gives memory protection in hardware.",
         "patches": [{"id": "phys", "set": {"label": "TRAP", "tone": "danger", "fill": "danger"}},
                     {"id": "note", "set": {"text": "d < limit AND op in prot, else trap"}}]},
    ]
    return out


# ── 3. Sharing a segment between two processes ───────────────────────────────
def seg_sharing():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = 70 if wide else 54
        rows_p = [["P: s", "base", "lim"], ["0", "2048", "512"], ["4", "12288", "768"]]
        rows_q = [["Q: s", "base", "lim"], ["0", "30000", "512"], ["4", "12288", "768"]]
        if wide:
            els = [
                {"id": "tp", "type": "table", "x": pad, "y": 40, "cellW": cw, "cellH": 26, "rows": rows_p, "header": True, "mono": True},
                {"id": "tq", "type": "table", "x": pad, "y": 160, "cellW": cw, "cellH": 26, "rows": rows_q, "header": True, "mono": True},
                {"id": "mem", "type": "box", "x": 320, "y": 70, "w": 220, "h": 50, "label": "physical memory", "size": 13},
                {"id": "sh", "type": "box", "x": 320, "y": 140, "w": 220, "h": 44,
                 "label": "12288: shared lib", "tone": "info", "fill": "info", "size": 12, "mono": True},
                note_el(pad, 250, wide),
            ]
            h = 300
        else:
            els = [
                {"id": "tp", "type": "table", "x": pad, "y": 36, "cellW": cw, "cellH": 24, "rows": rows_p, "header": True, "mono": True},
                {"id": "tq", "type": "table", "x": 176, "y": 36, "cellW": cw, "cellH": 24, "rows": rows_q, "header": True, "mono": True},
                {"id": "mem", "type": "box", "x": pad, "y": 140, "w": 150, "h": 42, "label": "physical memory", "size": 11},
                {"id": "sh", "type": "box", "x": 176, "y": 140, "w": 152, "h": 42,
                 "label": "12288: shared lib", "tone": "info", "fill": "info", "size": 11, "mono": True},
                note_el(pad, 210, wide),
            ]
            h = 250
        return {"title": "Sharing: two processes, one shared segment",
                "height": h,
                "intro": "Process P and process Q each have their own segment table. Their code segments are private (different bases), but both tables point segment 4 at the same base 12288 and limit 768: a shared library.",
                "elements": els, "steps": sharing_steps()}
    return responsive(build)


def sharing_steps():
    return [
        {"caption": "P reads <4, 100>: P's segment 4 has base 12288, limit 768. The offset is legal, so P computes 12288 + 100 = 12388 — a byte inside the shared library.",
         "patches": [{"id": "tp", "set": {"highlight": [[2, 1], [2, 2]]}},
                     {"id": "sh", "set": {"tone": "accent", "fill": "accent"}},
                     {"id": "note", "set": {"text": "P: <4,100> -> 12388 (shared lib)"}}]},
        {"caption": "Q reads <4, 100>: Q's segment 4 has the SAME base 12288 and limit 768, so Q also gets 12388. Same table entry values mean same physical bytes — that is sharing.",
         "patches": [{"id": "tq", "set": {"highlight": [[2, 1], [2, 2]]}},
                     {"id": "note", "set": {"text": "Q: <4,100> -> 12388 as well"}}]},
        {"caption": "Both processes can therefore read the same library code through their own segment number 4, while each keeps its own private segments.",
         "patches": [{"id": "sh", "set": {"tone": "success", "fill": "success"}},
                     {"id": "note", "set": {"text": "shared segment: same base+limit in both tables"}}]},
        {"caption": "But P's <0, 100> maps to 2048 + 100 = 2148, while Q's <0, 100> maps to 30000 + 100 = 30100: private code segments have different bases.",
         "patches": [{"id": "tp", "set": {"highlight": [[1, 1]]}},
                     {"id": "note", "set": {"text": "P: <0,100> -> 2148"}}]},
        {"caption": "So the private segments stay separate — sharing is per segment, decided entry by entry, not a side effect of having the same segment number.",
         "patches": [{"id": "tq", "set": {"highlight": [[1, 1]]}},
                     {"id": "note", "set": {"text": "Q: <0,100> -> 30100 (different base)"}}]},
        {"caption": "Now P tries to WRITE <4, 10>: the offset is legal, but P's prot for segment 4 is rx — no write bit. The protection check traps, even though the segment is shared.",
         "patches": [{"id": "tp", "set": {"highlight": [[2, 1], [2, 2]]}},
                     {"id": "sh", "set": {"tone": "danger", "fill": "danger"}},
                     {"id": "note", "set": {"text": "P write <4,10> -> TRAP (rx)"}}]},
        {"caption": "If Q's entry for segment 4 said rw instead, Q's write would succeed to 12288 + 10 = 12298, and P — reading the same physical bytes — would see the change. Shared + writable = shared mutable memory.",
         "patches": [{"id": "sh", "set": {"tone": "warning", "fill": "warning"}},
                     {"id": "note", "set": {"text": "Q rw: write -> 12298, visible to P"}}]},
        {"caption": "Summary: sharing = two segment tables pointing at the same base/limit for one segment. Each process is still policed by its OWN entry's protection bits.",
         "patches": [{"id": "sh", "set": {"tone": "info", "fill": "info"}},
                     {"id": "note", "set": {"text": "share by base/limit; protect per process via prot bits"}}]},
    ]


# ── 4. Segmentation with paging: the three-part address walk ────────────────
SEGPAGE_WALKS = [(0, 2, 100), (1, 1, 511), (0, 0, 0)]


def segpaging_walk():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        cw = 80 if wide else 78
        els = [
            {"id": "st", "type": "table", "x": pad, "y": 40, "cellW": cw, "cellH": 24,
             "rows": [list(r) for r in SEG_ROWS], "header": True, "mono": True},
            {"id": "pt", "type": "table", "x": pad, "y": 160 if wide else 150, "cellW": cw, "cellH": 24,
             "rows": [list(r) for r in PT_ROWS_CODE], "header": True, "mono": True},
            {"id": "va", "type": "box", "x": 420 if wide else 12, "y": 60 if wide else 288,
             "w": 150, "h": 44, "label": "<0, 2, 100>", "mono": True, "size": 14 if wide else 12,
             "tone": "accent", "fill": "accent"},
            {"id": "phys", "type": "box", "x": 420 if wide else 190, "y": 150 if wide else 288,
             "w": 150 if wide else 138, "h": 44, "label": str(translate_segpage(SEGPAGE, 0, 2, 100, PAGE)),
             "mono": True, "size": 14 if wide else 12, "tone": "success", "fill": "success"},
            note_el(pad, 300 if wide else 352, wide),
        ]
        return {"title": "Segmented paging: <s, p, d> walks segment table, then page table",
                "height": 330 if wide else 385,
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
        ptbase = 9000 + 500 * s
        out.append({
            "caption": (f"Translate <{s}, {p}, {d}>. First the segment table (kept in hardware registers): entry {s} "
                        f"({e.name}) holds the page-table base {ptbase} and the segment length {e.limit_pages} pages. "
                        f"Page {p} is within range, so we go to that page table in memory."),
            "patches": [
                {"id": "st", "set": {"highlight": [[s + 1, c] for c in range(4)]}},
                {"id": "va", "set": {"label": f"<{s}, {p}, {d}>"}},
                {"id": "note", "set": {"text": f"seg {s} -> page table at {ptbase}"}},
            ],
        })
        out.append({
            "caption": (f"Second, the page table (in main memory): entry {p} of {e.name}'s page table holds frame {frame}. "
                        f"Also check the offset: {d} < page size {PAGE}, legal."),
            "patches": [
                {"id": "pt", "set": {"rows": [list(r) for r in rows], "highlight": [[p + 1, c] for c in range(2)]}},
                {"id": "note", "set": {"text": f"page {p} -> frame {frame}; {d} < {PAGE} OK"}},
            ],
        })
        out.append({
            "caption": (f"Finally: physical = frame * page size + offset = {frame} * {PAGE} + {d} = {pa}. "
                        f"The segment only decides WHICH page table; the page table decides the frame — that is why a segment can be scattered across non-adjacent frames."),
            "patches": [
                {"id": "phys", "set": {"label": str(pa), "tone": "success", "fill": "success"}},
                {"id": "note", "set": {"text": f"<{s},{p},{d}> -> {frame}*{PAGE}+{d} = {pa}"}},
            ],
        })
    for s, p, d, why in [(0, 4, 0, f"segment 0 has only {SEGPAGE[0].limit_pages} pages, legal 0..3, so page 4 is outside the segment"),
                         (0, 1, 512, f"offsets run 0..{PAGE - 1}; {PAGE} is a whole page, outside the page")]:
        try:
            translate_segpage(SEGPAGE, s, p, d, PAGE)
            raise SystemExit("expected trap")
        except SegFault:
            pass
        out.append({
            "caption": f"Trap case <{s}, {p}, {d}>: {why}. The walk traps — segmented paging has two bounds: the page count in the segment table and the page size in the address format.",
            "patches": [
                {"id": "va", "set": {"label": f"<{s}, {p}, {d}>", "tone": "danger", "fill": "danger"}},
                {"id": "phys", "set": {"label": "TRAP", "tone": "danger", "fill": "danger"}},
                {"id": "note", "set": {"text": f"<{s},{p},{d}> -> trap"}},
            ],
        })
    out.append({
        "caption": ("Summary: <s, p, d> costs TWO memory-level lookups beyond the hardware segment table — one to read "
                    "the page table, one for the data itself. A TLB caches page-to-frame entries and cuts that cost; "
                    "that is the effective access time computed later in this lesson."),
        "patches": [
            {"id": "va", "set": {"tone": "accent", "fill": "accent", "label": "<s, p, d>"}},
            {"id": "phys", "set": {"tone": "success", "fill": "success", "label": "f*P+d"}},
            {"id": "note", "set": {"text": "ST (regs) -> PT (mem) -> frame -> data"}},
        ],
    })
    return out


# ── 5. How small must a page be for one segment's page table to fit one page ─
def segpage_fit():
    seg_bytes = 8192  # one segment of an 8-segment, 64 KiB address space
    pte = 2
    sizes = [32, 64, 128, 256, 512, 1024]
    rows = [["page size", "pages", "table B", "fits?"]]
    for ps in sizes:
        pages = seg_bytes // ps
        tb = pages * pte
        rows.append([str(ps), str(pages), str(tb), "yes" if tb <= ps else "no"])
    answer = min_page_size_one_page_table(seg_bytes, pte)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "tb", "type": "table", "x": pad, "y": 40, "cellW": 92 if wide else 76, "cellH": 24,
             "rows": [list(r) for r in rows], "header": True, "mono": True},
            {"id": "ch", "type": "chart", "x": pad, "y": 230 if wide else 240, "w": W - 2 * pad, "h": 150,
             "bars": [{"label": "-", "value": 0}], "max": 600, "unit": " B", "label": "page-table bytes per candidate page size"},
            note_el(pad, 212 if wide else 222, wide),
        ]
        return {"title": "Smallest page size whose page table fits in one page",
                "height": 400 if wide else 410,
                "intro": f"A segment of {seg_bytes} bytes with {pte}-byte entries: for a candidate page size ps there are {seg_bytes}/ps pages, so the page table needs {seg_bytes}/ps * {pte} bytes. The table must fit in one page of ps bytes.",
                "elements": els, "steps": fit_steps(sizes, seg_bytes, pte, answer)}
    return responsive(build)


def fit_steps(sizes, seg_bytes, pte, answer):
    out = []
    bars = []
    for i, ps in enumerate(sizes):
        pages = seg_bytes // ps
        tb = pages * pte
        fits = tb <= ps
        bars.append({"label": f"{ps}", "value": tb, "tone": "success" if fits else "danger"})
        out.append({
            "caption": (f"Page size {ps} B: the segment has {seg_bytes}/{ps} = {pages} pages, so its page table needs "
                        f"{pages} * {pte} = {tb} bytes. " +
                        (f"{tb} <= {ps}, so the whole table fits inside ONE page of {ps} B." if fits else
                         f"{tb} > {ps}, so the table spills into a second page — too big.")),
            "patches": [
                {"id": "tb", "set": {"highlight": [[i + 1, c] for c in range(4)]}},
                {"id": "ch", "set": {"bars": [dict(b) for b in bars]}},
                {"id": "note", "set": {"text": f"ps={ps}: table {tb} B {'fits' if fits else 'does NOT fit'} in one {ps} B page"}},
            ],
        })
    out.append({
        "caption": (f"Algebraically: pages = S/P, table bytes = (S/P)*B, and we need (S/P)*B <= P, i.e. P^2 >= S*B = "
                    f"{seg_bytes}*{pte} = {seg_bytes * pte}. The smallest power of two with P^2 >= {seg_bytes * pte} is {answer}."),
        "patches": [{"id": "note", "set": {"text": f"need P^2 >= S*B = {seg_bytes * pte}; smallest power of 2 is {answer}"}}],
    })
    out.append({
        "caption": (f"Answer: the minimum page size is {answer} B — its table needs exactly {answer} bytes = one page. "
                    f"At {answer // 2} B the table would need {answer} bytes and spill to two pages. So the page cannot be smaller than {answer} B."),
        "patches": [{"id": "note", "set": {"text": f"minimum page size = {answer} bytes (power of 2)"}}],
    })
    return out


# ── 6. PYQ walkthrough: cse-1999-b-67-a (page size so a segment's page table fits one page) ──
def pyq_1999a():
    seg_bytes = 2**16 // 8
    pte = 2
    answer = min_page_size_one_page_table(seg_bytes, pte)
    code_lines = [
        "S = 2^16 / 8 = 8192 B   # one segment",
        "need  (S/P)*B <= P",
        "P^2 >= S*B = 16384",
        "P >= sqrt(16384) = 128",
        "check P=64: 128*2 = 256 > 64  NO",
        "check P=128: 64*2 = 128 <= 128  YES",
    ]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "cd", "type": "code", "x": pad, "y": 40, "w": W - 2 * pad, "lineH": 26,
             "lines": code_lines, "current": 0, "numbers": True, "size": 12 if wide else 11},
            {"id": "tb", "type": "table", "x": pad, "y": 220 if wide else 230, "cellW": 100 if wide else 80, "cellH": 24,
             "rows": [["page size", "table B", "fits?"], ["64", "256", "no"], ["128", "128", "yes"]],
             "header": True, "mono": True},
            note_el(pad, 320 if wide else 330, wide),
        ]
        return {"title": "PYQ 1999(a): minimum page size so one segment's page table fits in one page",
                "height": 360 if wide else 380,
                "intro": "GATE 1999: a byte-addressable system with 2^16-byte virtual and physical spaces, split into 8 equal segments; page-table entries are 2 bytes. Find the minimum page size (power of 2) so that one segment's page table occupies at most one page.",
                "elements": els, "steps": pyq1999a_steps(answer)}
    return responsive(build)


def pyq1999a_steps(answer):
    steps = []
    caps = [
        "The virtual space is 2^16 = 65536 bytes, split into 8 equal segments: each segment is S = 65536/8 = 8192 = 2^13 bytes.",
        "A segment of S bytes with page size P has S/P pages, so its page table needs (S/P)*B bytes with B = 2-byte entries. We require that to fit in one page: (S/P)*B <= P.",
        "Multiply through by P: P^2 >= S*B = 8192*2 = 16384 = 2^14. The page size must be big enough that its square beats the table size.",
        "So P >= sqrt(16384) = 128. Since P must be a power of two, the smallest candidate is 128 bytes.",
        "Verify the failure below it: at P = 64 the segment has 8192/64 = 128 pages, needing 128*2 = 256 bytes of table — more than one 64-byte page. Not allowed.",
        "Verify the answer: at P = 128 the segment has 8192/128 = 64 pages, needing 64*2 = 128 bytes — exactly one page. Fits.",
    ]
    for i, c in enumerate(caps):
        patches = [{"id": "cd", "set": {"current": i}}]
        if i == 4:
            patches.append({"id": "tb", "set": {"highlight": [[1, c2] for c2 in range(3)]}})
            patches.append({"id": "note", "set": {"text": "P=64: table 256 B > 64 B page -> spills"}})
        if i == 5:
            patches.append({"id": "tb", "set": {"highlight": [[2, c2] for c2 in range(3)]}})
            patches.append({"id": "note", "set": {"text": "P=128: table 128 B = one page -> fits"}})
        steps.append({"caption": c, "patches": patches})
    steps.append({
        "caption": "Why the question cares: if the segment's page table spilled into several pages, translating one address could itself need extra page-table lookups — keeping it to one page keeps the walk short.",
        "patches": [{"id": "cd", "set": {"current": 1}},
                    {"id": "note", "set": {"text": "one-page table keeps the address walk short"}}],
    })
    steps.append({
        "caption": f"Answer: minimum page size = {answer} bytes (the stored key: '128 bytes'). The trap is guessing from '8 segments' alone instead of computing P^2 >= S*B; another trap is answering 64, which spills to two pages.",
        "patches": [{"id": "cd", "set": {"current": 3}},
                    {"id": "note", "set": {"text": f"answer: {answer} bytes"}}],
    })
    return steps


# ── 7. PYQ walkthrough: cse-1999-b-67-b (TLB tag bits) ───────────────────────
def pyq_1999b():
    va = 0x0A64  # 0000 1010 0110 0100: VPN (top 7 bits) = 0001010 = 10, offset = 001100100 = 100
    vpn = va >> 9
    off = va & 511
    assert (vpn, off) == (5, 100)
    va_bits = format(va, "016b")
    vpn_bits = format(vpn, "07b")
    tag = tlb_tag_bits(16, 512, 16)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        va_labels = [f"v{i}" for i in range(6, -1, -1)] + [f"o{i}" for i in range(8, -1, -1)]
        vpn_labels = [f"v{i}" for i in range(6, -1, -1)]
        split_labels = ["t2", "t1", "t0", "i3", "i2", "i1", "i0"]
        els = [
            {"id": "t1", "type": "text", "x": pad, "y": 26, "text": f"VA 0x0A64 = {va_bits}", "size": 13 if wide else 11, "mono": True},
            {"id": "va", "type": "bits", "x": pad, "y": 54, "bits": va_bits, "cell": 24 if wide else 16,
             "labels": va_labels, "highlight": list(range(7))},
            {"id": "t2", "type": "text", "x": pad, "y": 96 if wide else 92, "text": "VPN (page number) = high 7 bits", "size": 13 if wide else 11},
            {"id": "vpn", "type": "bits", "x": pad, "y": 130 if wide else 122, "bits": vpn_bits, "cell": 34 if wide else 28,
             "labels": vpn_labels, "highlight": list(range(7))},
            {"id": "t3", "type": "text", "x": pad, "y": 168 if wide else 164, "text": "direct-mapped TLB, 16 entries: VPN = tag + index", "size": 13 if wide else 11},
            {"id": "sp", "type": "bits", "x": pad, "y": 202 if wide else 194, "bits": vpn_bits, "cell": 34 if wide else 28,
             "labels": split_labels, "highlight": [3, 4, 5, 6]},
            note_el(pad, 262 if wide else 254, wide),
        ]
        return {"title": "PYQ 1999(b): tag bits in a 16-entry direct-mapped TLB",
                "height": 305 if wide else 295,
                "intro": "GATE 1999: 16-bit virtual addresses, 512-byte pages, a direct-mapped TLB with 16 entries. How many tag bits does each TLB entry store?",
                "elements": els, "steps": pyq1999b_steps(va_bits, vpn_bits, tag)}
    return responsive(build)


def pyq1999b_steps(va_bits, vpn_bits, tag):
    return [
        {"caption": "Page size 512 = 2^9, so the offset inside a page needs 9 bits: the LOW 9 bits of the virtual address. The remaining high bits are the virtual page number (VPN).",
         "patches": [{"id": "va", "set": {"highlight": list(range(7, 16))}},
                     {"id": "note", "set": {"text": "offset = low 9 bits; VPN = 16 - 9 = 7 bits"}}]},
        {"caption": f"For our example address 0x0A64 the high 7 bits are {va_bits[:7]} = page {int(va_bits[:7], 2)} and the low 9 bits are the offset {int(va_bits[7:], 2)}. So the VPN field is 7 bits wide: 128 possible pages.",
         "patches": [{"id": "va", "set": {"highlight": list(range(7))}},
                     {"id": "vpn", "set": {"highlight": list(range(7))}},
                     {"id": "note", "set": {"text": f"VPN bits = 16 - log2(512) = 7; example page = {int(va_bits[:7], 2)}"}}]},
        {"caption": "A direct-mapped TLB with 16 entries has 16 sets (one entry per set), so the VPN is split into an index of log2(16) = 4 bits and the rest is the tag stored with the entry.",
         "patches": [{"id": "sp", "set": {"highlight": [3, 4, 5, 6]}},
                     {"id": "note", "set": {"text": "16 sets -> index = log2(16) = 4 bits"}}]},
        {"caption": "The LOW 4 VPN bits choose the set (index i3..i0); the HIGH 3 bits are the tag (t2..t0) that must match on a hit.",
         "patches": [{"id": "sp", "set": {"highlight": [0, 1, 2]}},
                     {"id": "note", "set": {"text": "high 3 VPN bits = tag; low 4 = index"}}]},
        {"caption": f"Tag bits = VPN bits - index bits = 7 - 4 = {tag}. Check: tag + index = {tag} + 4 = 7 = all VPN bits, so nothing is lost.",
         "patches": [{"id": "sp", "set": {"highlight": [0, 1, 2]}},
                     {"id": "note", "set": {"text": f"tag = 7 - 4 = {tag} bits"}}]},
        {"caption": "Concrete check with our address: VPN 0000101 (page 5) — the low 4 bits 0101 pick set 5, and the high 3 bits 000 are the tag that must match in that set.",
         "patches": [{"id": "note", "set": {"text": "page 5: index 0101 -> set 5, tag 000"}}]},
        {"caption": "Why it matters: the tag is what the TLB compares on a lookup — a bigger TLB (more sets) means fewer tag bits and a smaller index. GATE asks exactly this subtraction.",
         "patches": [{"id": "note", "set": {"text": "TLB lookup = index selects set, tag must match"}}]},
        {"caption": f"Answer: {tag} tag bits per entry (stored key: '3'). The common mistake is forgetting to subtract the index bits and answering 7.",
         "patches": [{"id": "note", "set": {"text": f"answer: {tag} tag bits"}}]},
    ]


# ── 8. PYQ walkthrough: cse-1999-b-67-c (spare PTE bits) ─────────────────────
def pyq_1999c():
    spare = pte_spare_bits(2, 512, 16, 1 + 3 + 1)
    frame_bits = 16 - 9
    labels = [f"f{i}" for i in range(frame_bits - 1, -1, -1)] + ["v", "p2", "p1", "p0", "d", "s3", "s2", "s1", "s0"]
    bits = "0" * 7 + "10110" + "0000"
    assert len(bits) == 16 and len(labels) == 16

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "t1", "type": "text", "x": pad, "y": 28, "text": "2-byte PTE = 16 bits; page size 512 B", "size": 13 if wide else 11, "mono": True},
            {"id": "pte", "type": "bits", "x": pad, "y": 56, "bits": bits, "cell": 24 if wide else 16,
             "labels": labels, "highlight": list(range(7))},
            {"id": "lg", "type": "text", "x": pad, "y": 118 if wide else 110, "text": "f = frame, v = valid, p = prot, d = dirty, s = spare", "size": 12 if wide else 11},
            note_el(pad, 172 if wide else 164, wide),
        ]
        return {"title": "PYQ 1999(c): bits left in a PTE for aging information",
                "height": 215 if wide else 205,
                "intro": "GATE 1999: physical space 2^16 bytes, page size 512 B, 2-byte PTEs that already use 1 valid bit, 3 protection bits and 1 dirty bit. How many bits remain for aging?",
                "elements": els, "steps": pyq1999c_steps(spare)}
    return responsive(build)


def pyq1999c_steps(spare):
    return [
        {"caption": "A page-table entry is 2 bytes, so it holds 16 bits that the hardware and the OS must share: some pick the frame, some are fixed flags, and whatever is left is spare.",
         "patches": [{"id": "note", "set": {"text": "PTE = 2 B = 16 bits to account for"}}]},
        {"caption": "The PTE is 2 bytes = 16 bits. The frame number needs log2(physical space / page size) = log2(2^16 / 2^9) = 7 bits: 128 frames exist, so 7 bits pick one.",
         "patches": [{"id": "pte", "set": {"highlight": list(range(7))}},
                     {"id": "note", "set": {"text": "frame bits = 16 - 9 = 7"}}]},
        {"caption": "The fixed flags take 1 valid + 3 protection + 1 dirty = 5 bits. These are the bits the hardware already uses.",
         "patches": [{"id": "pte", "set": {"highlight": [7, 8, 9, 10, 11]}},
                     {"id": "note", "set": {"text": "flags = 1 + 3 + 1 = 5 bits"}}]},
        {"caption": "Used so far: 7 + 5 = 12 bits. Everything else in the entry is free for the OS.",
         "patches": [{"id": "pte", "set": {"highlight": list(range(12))}},
                     {"id": "note", "set": {"text": "used = 7 + 5 = 12 of 16 bits"}}]},
        {"caption": f"Spare = 16 - 12 = {spare} bits — these are what an aging/reference counter can use.",
         "patches": [{"id": "pte", "set": {"highlight": [12, 13, 14, 15]}},
                     {"id": "note", "set": {"text": f"spare = 16 - 12 = {spare} bits"}}]},
        {"caption": "The accounting is the whole question: PTE bits minus frame bits minus fixed flag bits. Frame bits come from PHYSICAL space and page size; flags are given in the question.",
         "patches": [{"id": "note", "set": {"text": "spare = 8*B - frame bits - used flags"}}]},
        {"caption": "Those spare bits are where the OS keeps its aging/reference counter, updated on clock ticks to help page replacement.",
         "patches": [{"id": "note", "set": {"text": "spare bits hold the aging counter"}}]},
        {"caption": f"Answer: {spare} bits (stored key: '4'). The common mistake is using the VIRTUAL address width for the frame number — the frame lives in PHYSICAL space.",
         "patches": [{"id": "note", "set": {"text": f"answer: {spare} bits for aging"}}]},
    ]


# ── 9. PYQ walkthrough: it-2006-cs-56 (storage overhead ordering) ───────────
def pyq_it2006():
    sizes, segs = [195, 254, 45, 364], [4, 5, 3, 8]
    P_e, pages, outer = overhead_paging_entry_based(sizes)
    S_e = overhead_segmentation(sum(segs), 4)
    T_e = overhead_seg_paging_entry_based(sizes, sum(segs), 4)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["scheme", "counted as", "bytes"],
                ["paging P", f"{pages}+{outer} entries", str(P_e)],
                ["seg S", f"{sum(segs)} entries x4", str(S_e)],
                ["seg+page T", f"{pages} PTEs+seg", str(T_e)]]
        els = [
            {"id": "tb", "type": "table", "x": pad, "y": 40, "cellW": 130 if wide else 104, "cellH": 24,
             "rows": rows, "header": True, "mono": True},
            {"id": "ch", "type": "chart", "x": pad, "y": 170 if wide else 178, "w": W - 2 * pad, "h": 150,
             "bars": [{"label": "S", "value": S_e, "tone": "info"},
                      {"label": "P", "value": P_e, "tone": "accent"},
                      {"label": "T", "value": T_e, "tone": "warning"}],
             "max": T_e + 200, "unit": " B", "label": "storage overhead of the three schemes"},
            note_el(pad, 150 if wide else 152, wide),
        ]
        return {"title": "PYQ IT-2006: order the overheads of segmentation, paging, and both",
                "height": 340 if wide else 330,
                "intro": "GATE IT-2006: four processes of sizes 195, 254, 45, 364 KB with 4, 5, 3, 8 segments; page size 1 KB, PTE 4 bytes, segment-table entry 4 bytes. Order the storage overheads: S (segmentation), P (paging), T (segmentation + paging).",
                "elements": els, "steps": it2006_steps(P_e, pages, outer, S_e, T_e, sum(segs))}
    return responsive(build)


def it2006_steps(P_e, pages, outer, S_e, T_e, nseg):
    return [
        {"caption": f"Paging pays one PTE per PAGE. Total pages = 195+254+45+364 = {pages}; with 4-byte PTEs the inner tables hold {pages} entries. Plus one outer entry per page table (256 entries per 1 KB page): ceil of each size over 256 gives 1+1+1+2 = {outer} outer entries.",
         "patches": [{"id": "tb", "set": {"highlight": [[1, c] for c in range(3)]}},
                     {"id": "note", "set": {"text": f"paging: {pages} inner + {outer} outer entries"}}]},
        {"caption": f"So P = ({pages} + {outer}) * 4 = {P_e} bytes. Paging's cost grows with the number of PAGES, which is large.",
         "patches": [{"id": "note", "set": {"text": f"P = ({pages}+{outer})*4 = {P_e} B"}}]},
        {"caption": f"Segmentation pays one entry per SEGMENT: 4+5+3+8 = {nseg} entries * 4 B = {S_e} bytes. Segments are few, so S is small.",
         "patches": [{"id": "tb", "set": {"highlight": [[2, c] for c in range(3)]}},
                     {"id": "note", "set": {"text": f"segmentation: {nseg}*4 = {S_e} B"}}]},
        {"caption": f"Segmentation + paging pays BOTH: every segment has its own page table (at least {pages} PTEs = {pages * 4} B) plus the segment table ({S_e} B): T = {pages * 4} + {S_e} = {T_e} bytes.",
         "patches": [{"id": "tb", "set": {"highlight": [[3, c] for c in range(3)]}},
                     {"id": "note", "set": {"text": f"T = {pages * 4} + {S_e} = {T_e} B"}}]},
        {"caption": f"Ordering: {S_e} < {P_e} < {T_e}, i.e. S < P < T. The chart makes it visible: one entry per segment is the cheapest, one PTE per page is next, and paying both is the most.",
         "patches": [{"id": "ch", "set": {"bars": [{"label": "S", "value": S_e, "tone": "success"},
                                                    {"label": "P", "value": P_e, "tone": "accent"},
                                                    {"label": "T", "value": T_e, "tone": "warning"}]}},
                     {"id": "note", "set": {"text": f"S={S_e} < P={P_e} < T={T_e}"}}]},
        {"caption": "Cross-check counting whole table PAGES instead: paging's tables occupy 2+2+2+3 = 9 KB; segmentation's table is 80 B; segmentation+paging needs those 9 KB plus the segment tables — the same order S < P < T.",
         "patches": [{"id": "note", "set": {"text": "in table pages: 9 KB vs 80 B vs 9 KB+"}}]},
        {"caption": "Count ENTRIES, not tables: paging has one entry per page (858 of them), segmentation one per segment (20). Comparing 'number of tables' is the classic wrong reasoning.",
         "patches": [{"id": "note", "set": {"text": "count entries: pages >> segments"}}]},
        {"caption": f"Answer: S < P < T (option B in the original paper). A process usually has far more pages than segments, so segmentation alone is the cheapest scheme.",
         "patches": [{"id": "note", "set": {"text": "answer: S < P < T (option B)"}}]},
    ]


# ── 10. Effective access time with a TLB ─────────────────────────────────────
def emat_scene():
    tm, ttlb, h = 100, 10, 0.8
    hit_path = ttlb + tm
    miss_path = ttlb + 2 * tm
    e = emat(tm, ttlb, h, 1)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "tb", "type": "table", "x": pad, "y": 40, "cellW": 150 if wide else 104, "cellH": 24,
             "rows": [["path", "accesses", "time"],
                      ["TLB hit", "tlb + mem", f"{hit_path} ns"],
                      ["TLB miss", "tlb + PT + mem", f"{miss_path} ns"]],
             "header": True, "mono": True},
            {"id": "ch", "type": "chart", "x": pad, "y": 170 if wide else 160, "w": W - 2 * pad, "h": 140,
             "bars": [{"label": "pure seg", "value": 100, "tone": "info"},
                      {"label": "no TLB", "value": 200, "tone": "danger"},
                      {"label": "TLB 80%", "value": num(e), "tone": "success"}],
             "max": 220, "unit": " ns", "label": "effective access time (ns)"},
            note_el(pad, 150 if wide else 140, wide),
        ]
        return {"title": "Effective access time: how a TLB cuts segmented-paging cost",
                "height": 330 if wide else 320,
                "intro": f"One memory access takes {tm} ns, a TLB lookup {ttlb} ns, hit ratio {h}. Segment table in hardware registers: a TLB hit needs one memory access, a miss needs two (page table, then data).",
                "elements": els, "steps": emat_steps(tm, ttlb, h, hit_path, miss_path, num(e))}
    return responsive(build)


def emat_steps(tm, ttlb, h, hit_path, miss_path, e):
    return [
        {"caption": f"TLB hit: look up the TLB ({ttlb} ns), find the frame, then fetch the data from memory ({tm} ns): {ttlb} + {tm} = {hit_path} ns, and it happens with probability h = {h}.",
         "patches": [{"id": "tb", "set": {"highlight": [[1, c] for c in range(3)]}},
                     {"id": "note", "set": {"text": f"hit path = {ttlb}+{tm} = {hit_path} ns"}}]},
        {"caption": f"TLB miss: TLB lookup ({ttlb} ns), then walk the page table in memory ({tm} ns), then fetch the data ({tm} ns): {ttlb} + 2*{tm} = {miss_path} ns, with probability 1 - h = {round(1 - h, 6):g}.",
         "patches": [{"id": "tb", "set": {"highlight": [[2, c] for c in range(3)]}},
                     {"id": "note", "set": {"text": f"miss path = {ttlb}+2*{tm} = {miss_path} ns"}}]},
        {"caption": f"Weighted: hit contributes {h} * {hit_path} = {h * hit_path} ns; miss contributes {round(1 - h, 6):g} * {miss_path} = {round((1 - h) * miss_path, 1)} ns.",
         "patches": [{"id": "note", "set": {"text": f"{h}*{hit_path} + {round(1 - h, 6):g}*{miss_path}"}}]},
        {"caption": f"EMAT = {h * hit_path} + {round((1 - h) * miss_path, 1)} = {e} ns. Compare: with no TLB every access is 2 memory accesses = {2 * tm} ns; pure segmentation (table in registers, no paging) needs just {tm} ns.",
         "patches": [{"id": "note", "set": {"text": f"EMAT = {e} ns; no TLB = {2 * tm} ns; pure seg = {tm} ns"}}]},
        {"caption": f"The TLB saves {2 * tm - e} ns per access here ({2 * tm} -> {e}). That is the whole reason TLBs exist: paging's extra memory access is expensive, and the TLB removes it on most accesses.",
         "patches": [{"id": "ch", "set": {"bars": [{"label": "pure seg", "value": tm, "tone": "info"},
                                                      {"label": "no TLB", "value": 2 * tm, "tone": "danger"},
                                                      {"label": "TLB 80%", "value": e, "tone": "success"}]}},
                     {"id": "note", "set": {"text": f"TLB saves {2 * tm - e} ns per access"}}]},
        {"caption": f"Sanity bound: if every access hit (h = 1), EMAT would be just t_tlb + t_m = {ttlb + tm} ns; if every access missed, t_tlb + 2*t_m = {miss_path} ns. The real {e} ns lies between them, weighted by h.",
         "patches": [{"id": "note", "set": {"text": f"bounds: {ttlb + tm} ns (all hits) .. {miss_path} ns (all misses)"}}]},
        {"caption": f"Formula: EMAT = h*(t_tlb + t_m) + (1-h)*(t_tlb + 2*t_m) = {e} ns with these numbers. If the segment table were also in memory, add one more t_m on the miss path.",
         "patches": [{"id": "note", "set": {"text": "EMAT = h(t_tlb+t_m) + (1-h)(t_tlb+2 t_m)"}}]},
        {"caption": f"Summary: {e} ns with the TLB, {2 * tm} ns without, {tm} ns for pure segmentation. Segmentation alone is cheapest per access — its price is paid in fragmentation, not in access time.",
         "patches": [{"id": "note", "set": {"text": f"answer: EMAT = {e} ns"}}]},
    ]


# ── 11. Loading modules: relocation constants ─────────────────────────────────
def relocation():
    total = sum(L for _, L in MODULES)

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        rows = [["module", "length", "reloc const"]] + [[n, str(L), ""] for n, L in MODULES]
        els = [
            {"id": "g", "type": "gantt", "x": pad, "y": 46, "w": W - 2 * pad, "h": 44, "t0": 0, "t1": total,
             "bars": [], "cursor": 0, "label": "load-module memory (words)"},
            {"id": "tb", "type": "table", "x": pad, "y": 120 if wide else 130, "cellW": 110 if wide else 98, "cellH": 24,
             "rows": [list(r) for r in rows], "header": True, "mono": True},
            note_el(pad, 250 if wide else 270, wide),
        ]
        return {"title": "A loader places modules one after another: relocation constants are the load bases",
                "height": 300 if wide else 320,
                "intro": f"Four object modules of lengths {', '.join(str(L) for _, L in MODULES)} words are loaded contiguously starting at physical address 0. Each module's relocation constant is the address where it starts.",
                "elements": els, "steps": reloc_steps()}
    return responsive(build)


def reloc_steps():
    out = []
    bars, rows = [], [["module", "length", "reloc const"]] + [[n, str(L), ""] for n, L in MODULES]
    for i, (n, L) in enumerate(MODULES):
        bars.append({"from": RELOC[i], "to": RELOC[i] + L, "label": n})
        out.append({
            "caption": (f"Module {n} is {L} words long; the next free address is {RELOC[i]}, so it is placed at "
                        f"[{RELOC[i]}, {RELOC[i] + L}). Its relocation constant is {RELOC[i]} — every address inside "
                        f"the module is shifted by this amount when it is loaded."),
            "patches": [
                {"id": "g", "set": {"bars": [dict(b) for b in bars], "cursor": RELOC[i] + L}},
                {"id": "note", "set": {"text": f"{n}: [{RELOC[i]}, {RELOC[i] + L})"}},
            ],
        })
        rows[i + 1][2] = str(RELOC[i])
        out.append({
            "caption": (f"Record the constant in the loader's table: module {n} starts at {RELOC[i]}. The constant is "
                        f"just the sum of the lengths of all modules loaded before it (a prefix sum)."),
            "patches": [
                {"id": "tb", "set": {"rows": [list(r) for r in rows], "highlight": [[i + 1, 2]]}},
                {"id": "note", "set": {"text": f"{n} relocation constant = {RELOC[i]}"}},
            ],
        })
    out.append({
        "caption": (f"Loaded in order, the relocation constants are {', '.join(str(r) for r in RELOC)}. "
                    f"Sanity check: the last module ends at {RELOC[-1] + MODULES[-1][1]} = the total of all lengths "
                    f"({sum(L for _, L in MODULES)} words). Consistent."),
        "patches": [{"id": "note", "set": {"text": f"relocation constants: {', '.join(str(r) for r in RELOC)}"}}],
    })
    return out


# ── 12. PYQ walkthrough: cse-1998-a-28 (relocation constants of four modules) ─
def pyq_1998a28():
    total = sum(L for _, L in MODULES)
    opts = [["option", "constants", "ok?"],
            ["A", "0,200,500,600", "no"],
            ["B", "0,200,1000,1600", "YES"],
            ["C", "200,800,600,500", "no"],
            ["D", "0,200,800,1400", "no"]]

    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "g", "type": "gantt", "x": pad, "y": 46, "w": W - 2 * pad, "h": 44, "t0": 0, "t1": total,
             "bars": [], "cursor": 0, "label": "memory (words)"},
            {"id": "tb", "type": "table", "x": pad, "y": 120 if wide else 130, "cellW": 150 if wide else 104, "cellH": 24,
             "rows": [list(r) for r in opts], "header": True, "mono": True},
            note_el(pad, 260 if wide else 280, wide),
        ]
        return {"title": "PYQ 1998: relocation constants of modules 200, 800, 600, 500 loaded in order",
                "height": 310 if wide else 330,
                "intro": "GATE 1998: a linker reads four modules of lengths 200, 800, 600 and 500 words and loads them in that order starting at address 0. What are the relocation constants?",
                "elements": els, "steps": pyq1998_steps()}
    return responsive(build)


def pyq1998_steps():
    out = []
    bars = []
    for i, (n, L) in enumerate(MODULES):
        bars.append({"from": RELOC[i], "to": RELOC[i] + L, "label": n})
        prefix = " + ".join(str(l) for _, l in MODULES[:i]) if i else "0"
        out.append({
            "caption": (f"Module {i + 1} ({n}, {L} words) is placed at the running total of previous lengths: "
                        f"{prefix} = {RELOC[i]}. That running total IS its relocation constant."),
            "patches": [
                {"id": "g", "set": {"bars": [dict(b) for b in bars], "cursor": RELOC[i] + L}},
                {"id": "note", "set": {"text": f"{n} starts at {RELOC[i]} (prefix sum of lengths)"}},
            ],
        })
    out.append({
        "caption": (f"As prefix sums: 0, 0+200 = 200, 200+800 = 1000, 1000+600 = 1600. "
                    f"The constants are {', '.join(str(r) for r in RELOC)}."),
        "patches": [{"id": "note", "set": {"text": "prefix sums: 0, 200, 1000, 1600"}}]},
    )
    out.append({
        "caption": (f"So the constants are {', '.join(str(r) for r in RELOC)} — match against the options: "
                    f"option B lists exactly 0, 200, 1000, 1600."),
        "patches": [{"id": "tb", "set": {"highlight": [[2, c] for c in range(3)]}},
                    {"id": "note", "set": {"text": f"constants: {', '.join(str(r) for r in RELOC)} = option B"}}],
    })
    out.append({
        "caption": "Why the wrong options fail: A (0,200,500,600) adds each module's own length instead of the running total; C lists the lengths themselves, not addresses; D skips the 600-word module. Prefix sums, not increments.",
        "patches": [{"id": "tb", "set": {"highlight": [[1, c] for c in range(3)]}},
                    {"id": "note", "set": {"text": "wrong options add lengths, not prefix sums"}}],
    })
    out.append({
        "caption": f"Answer: 0, 200, 1000, 1600 (option B). Sanity check: the last constant 1600 plus the last length 500 = 2100 = 200+800+600+500, the total footprint.",
        "patches": [{"id": "tb", "set": {"highlight": [[2, c] for c in range(3)]}},
                    {"id": "note", "set": {"text": "answer: option B, 0/200/1000/1600; total 2100"}}],
    })
    return out


# ── 13. Overlays: the partition must fit the largest root-to-leaf path ───────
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
            {"id": "ch", "type": "chart", "x": 20 if wide else 12, "y": 260 if wide else 230, "w": W - (40 if wide else 24), "h": 130,
             "bars": [{"label": "-", "value": 0}], "max": answer + 2, "unit": " KB", "label": "KB needed per root-to-leaf path"},
            note_el(20 if wide else 12, 248 if wide else 218, wide),
        ]
        return {"title": "Overlays: only one root-to-leaf path is in memory at a time",
                "height": 410 if wide else 380,
                "intro": "The overlay tree: root (2 KB) calls A (4 KB), B (6 KB) or C (8 KB); A calls D (6 KB) or E (8 KB); B calls F (2 KB); C calls G (4 KB). At run time only one path from root to a leaf is resident.",
                "elements": els, "steps": overlay_steps(answer)}
    return responsive(build)


def overlay_steps(answer):
    out = []
    bars = []
    for path, total in PATHS:
        names = list(path)
        out.append({
            "caption": (f"Consider the path {' -> '.join(names)}: only these modules are in memory at once "
                        f"(siblings overlay each other). Their sizes sum to "
                        f"{' + '.join(str(SIZES[n]) for n in names)} = {total} KB."),
            "patches": [{"id": n, "set": {"tone": "accent", "fill": "accent"}} for n in names] + [
                {"id": "note", "set": {"text": f"path {' -> '.join(names)}: {total} KB resident"}}],
        })
        bars.append({"label": "-".join(path[1:]), "value": total,
                     "tone": "accent" if total == answer else "info"})
        out.append({
            "caption": f"This path needs a {total} KB partition. Record it as a bar.",
            "patches": [
                {"id": "ch", "set": {"bars": [dict(b) for b in bars]}},
                {"id": "note", "set": {"text": f"path totals so far: {', '.join(str(t) for _, t in PATHS[:len(bars)])} KB"}},
            ],
        })
    out.append({
        "caption": (f"The partition must hold the WORST path, the maximum over all root-to-leaf paths: "
                    f"max({', '.join(str(t) for _, t in PATHS)}) = {answer} KB. A {answer} KB partition runs the whole "
                    f"program even though the modules sum to {sum(SIZES.values())} KB."),
        "patches": [{"id": "note", "set": {"text": f"required partition = max path = {answer} KB"}},
                    {"id": "ch", "set": {"bars": [dict(b) for b in bars]}}],
    })
    return out


# ── 14. PYQ walkthrough: cse-1998-a-51 (overlay partition size) ─────────────
def pyq_1998a51():
    answer = overlay_partition(OVERLAY)
    opts = [["candidate", "KB", "verdict"],
            ["sum of all", str(sum(SIZES.values())), "wrong"],
            ["max module", "8", "wrong"],
            ["max path", str(answer), "RIGHT"]]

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
            {"id": "tb", "type": "table", "x": 20 if wide else 12, "y": 260 if wide else 230,
             "cellW": 140 if wide else 100, "cellH": 24, "rows": [list(r) for r in opts], "header": True, "mono": True},
            note_el(20 if wide else 12, 248 if wide else 218, wide),
        ]
        return {"title": "PYQ 1998: partition size for the overlay tree (root 2; A 4 -> D 6, E 8; B 6 -> F 2; C 8 -> G 4)",
                "height": 400 if wide else 380,
                "intro": "GATE 1998: an overlay tree has root 2 KB; children A 4 KB, B 6 KB, C 8 KB; A's children D 6 KB, E 8 KB; B's child F 2 KB; C's child G 4 KB. What partition size is required to load and run the program?",
                "elements": els, "steps": pyq1998a51_steps(answer)}
    return responsive(build)


def pyq1998a51_steps(answer):
    out = [{
        "caption": "The call structure is a tree: the root is always resident, and each node calls only its own children, so at any moment exactly one root-to-leaf path is active. Siblings never run at the same time and can share one memory region (overlay each other).",
        "patches": [{"id": "note", "set": {"text": "resident set = root + one root-to-leaf path"}}]},
    ]
    for path, total in PATHS:
        names = list(path)
        out.append({
            "caption": (f"Root-to-leaf path {' -> '.join(names)}: sizes {' + '.join(str(SIZES[n]) for n in names)} = {total} KB. "
                        f"Only this path is resident at once, so this path needs {total} KB."),
            "patches": [{"id": n, "set": {"tone": "accent", "fill": "accent"}} for n in names] + [
                {"id": "note", "set": {"text": f"{' -> '.join(names)} = {total} KB"}}],
        })
    out.append({
        "caption": (f"All four paths: {', '.join('/'.join(p[1:]) + '=' + str(t) for p, t in PATHS)}. "
                    f"The partition must cover the maximum: max = {answer} KB."),
        "patches": [{"id": "tb", "set": {"highlight": [[3, c] for c in range(3)]}},
                    {"id": "note", "set": {"text": f"max path = {answer} KB"}}]},
    )
    out.append({
        "caption": f"The sum of ALL modules ({sum(SIZES.values())} KB) is a trap — no execution ever holds all of them; the largest single module (8 KB) is another trap — a path also needs the root and the parent.",
        "patches": [{"id": "tb", "set": {"highlight": [[1, c] for c in range(3)]}},
                    {"id": "note", "set": {"text": f"total {sum(SIZES.values())} KB and max module 8 KB are wrong"}}]},
    )
    out.append({
        "caption": f"Answer: {answer} KB (option B in the original). Rule: overlay partition = maximum over root-to-leaf paths of the summed module sizes.",
        "patches": [{"id": "tb", "set": {"highlight": [[3, c] for c in range(3)]}},
                    {"id": "note", "set": {"text": f"answer: {answer} KB (option B)"}}]},
    )
    return out


# ── 15. Static vs dynamic linking ─────────────────────────────────────────────
def dynlink():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        bw = 150 if wide else 120
        bx2 = pad + (190 if wide else 150)
        mw = 190 if wide else 158
        els = [
            {"id": "t1", "type": "text", "x": pad, "y": 36, "text": "static linking: each program embeds the library", "size": 13 if wide else 11, "weight": "bold"},
            {"id": "p1", "type": "box", "x": pad, "y": 50, "w": bw, "h": 38, "label": "P1 exe: 14 KB", "size": 11, "mono": True},
            {"id": "p2", "type": "box", "x": pad, "y": 98, "w": bw, "h": 38, "label": "P2 exe: 14 KB", "size": 11, "mono": True},
            {"id": "m1", "type": "box", "x": bx2, "y": 74, "w": mw, "h": 38,
             "label": "memory: 28 KB", "tone": "warning", "fill": "warning", "size": 11, "mono": True},
            {"id": "t2", "type": "text", "x": pad, "y": 176 if wide else 186, "text": "dynamic linking: one shared copy", "size": 13 if wide else 11, "weight": "bold"},
            {"id": "q1", "type": "box", "x": pad, "y": 190 if wide else 200, "w": bw, "h": 38, "label": "P1 exe: 10 KB", "size": 11, "mono": True},
            {"id": "q2", "type": "box", "x": pad, "y": 238 if wide else 248, "w": bw, "h": 38, "label": "P2 exe: 10 KB", "size": 11, "mono": True},
            {"id": "m2", "type": "box", "x": bx2, "y": 214 if wide else 224, "w": mw, "h": 38,
             "label": "memory: 24 KB", "tone": "success", "fill": "success", "size": 11, "mono": True},
            note_el(pad, 310 if wide else 320, wide),
        ]
        return {"title": "Static vs dynamic linking of a shared library",
                "height": 350 if wide else 360,
                "intro": "A 10 KB program uses a 4 KB library. Statically linked, each executable carries its own copy of the library. Dynamically linked, one copy of the library sits in memory and both programs map to it.",
                "elements": els, "steps": dynlink_steps()}
    return responsive(build)


def dynlink_steps():
    return [
        {"caption": "Static linking: the linker copies the 4 KB library into EACH executable at link time. P1 becomes 14 KB.",
         "patches": [{"id": "p1", "set": {"tone": "warning", "fill": "warning"}},
                     {"id": "note", "set": {"text": "P1 = 10 + 4 = 14 KB (library embedded)"}}]},
        {"caption": "P2 also embeds its own copy: another 14 KB. The same 4 KB of library code now exists twice in memory.",
         "patches": [{"id": "p2", "set": {"tone": "warning", "fill": "warning"}},
                     {"id": "note", "set": {"text": "P2 = 14 KB too; library duplicated"}}]},
        {"caption": "Running both needs 14 + 14 = 28 KB — and every page of the duplicated library can fault in separately.",
         "patches": [{"id": "m1", "set": {"tone": "warning", "fill": "warning"}},
                     {"id": "note", "set": {"text": "static total: 28 KB in memory"}}]},
        {"caption": "Dynamic linking: each executable keeps only a reference to the library and stays 10 KB.",
         "patches": [{"id": "q1", "set": {"tone": "info", "fill": "info"}},
                     {"id": "q2", "set": {"tone": "info", "fill": "info"}},
                     {"id": "note", "set": {"text": "dynamic: exes stay 10 KB"}}]},
        {"caption": "At load time the loader maps the ONE shared 4 KB copy into both processes' address spaces (same physical pages, via the sharing mechanism).",
         "patches": [{"id": "m2", "set": {"tone": "success", "fill": "success"}},
                     {"id": "note", "set": {"text": "one 4 KB copy mapped into both"}}]},
        {"caption": "Total memory: 10 + 10 + 4 = 24 KB instead of 28 KB. Smaller executables and fewer page faults (one copy paged in, not two). A library update needs no re-linking of the programs.",
         "patches": [{"id": "note", "set": {"text": "24 KB; fewer faults; no re-link on update"}}]},
        {"caption": "The trade-offs: startup is SLOWER (linking happens at load/run time), and the library search path is resolved at run time — the security concern of GATE 2002.",
         "patches": [{"id": "note", "set": {"text": "but: slower startup + run-time search path (security)"}}]},
        {"caption": "Summary: static 28 KB in memory with two library copies; dynamic 24 KB with one shared copy — smaller exes, fewer faults, no re-link on update, at the price of slower startup and a run-time search path.",
         "patches": [{"id": "note", "set": {"text": "static 28 KB vs dynamic 24 KB, one shared copy"}}]},
    ]


# ── 16. Dynamic loading: a routine is loaded on first call ────────────────────
DYNLOAD_CODE = [
    "main() {",
    "  ...",
    "  foo();   // first call",
    "  foo();   // second call",
    "}",
]


def dynload():
    def build(W):
        wide = W > 400
        pad = 20 if wide else 12
        els = [
            {"id": "g", "type": "gantt", "x": pad, "y": 46, "w": W - 2 * pad, "h": 44, "t0": 0, "t1": 16,
             "bars": [{"from": 0, "to": 10, "label": "main"}], "cursor": 10, "label": "memory (KB)"},
            {"id": "cd", "type": "code", "x": pad, "y": 120 if wide else 130, "w": W - 2 * pad, "lineH": 24,
             "lines": DYNLOAD_CODE, "current": 2, "numbers": True, "size": 12 if wide else 11},
            note_el(pad, 260 if wide else 270, wide),
        ]
        return {"title": "Dynamic loading: foo() is not in memory until it is called",
                "height": 300 if wide else 320,
                "intro": "With dynamic loading, a routine is not loaded when the program starts. Only main (10 KB) is in memory. The first call to foo() traps to the OS, which loads foo (6 KB) and relocates it at run time.",
                "elements": els, "steps": [
                    {"caption": "At start, only main is loaded: memory holds 10 KB. foo (6 KB) exists only on disk — nothing about it occupies memory yet.",
                     "patches": [{"id": "g", "set": {"bars": [{"from": 0, "to": 10, "label": "main"}], "cursor": 10}},
                                 {"id": "note", "set": {"text": "loaded: main 10 KB; foo still on disk"}}]},
                    {"caption": "The program reaches 'foo();' (line 3). foo's code is not in memory, so the call traps to the OS with 'module not loaded'.",
                     "patches": [{"id": "cd", "set": {"current": 2}},
                                 {"id": "note", "set": {"text": "call foo() -> TRAP: not loaded"}}]},
                    {"caption": "The OS finds foo on disk, allocates the next free 6 KB, and loads it there — here at 10..16 KB.",
                     "patches": [{"id": "g", "set": {"bars": [{"from": 0, "to": 10, "label": "main"},
                                                                {"from": 10, "to": 16, "label": "foo", "tone": "warning", "fill": "warning"}],
                                                     "cursor": 16}},
                                 {"id": "note", "set": {"text": "loader places foo at 10..16 KB"}}]},
                    {"caption": "Because foo landed at 10 KB, every address inside it is relocated at run time by adding 10 KB (its run-time relocation constant), and the call is patched. Only then does foo run.",
                     "patches": [{"id": "g", "set": {"bars": [{"from": 0, "to": 10, "label": "main"},
                                                                {"from": 10, "to": 16, "label": "foo", "tone": "success", "fill": "success"}]}},
                                 {"id": "note", "set": {"text": "foo relocated at run time by +10 KB; call patched"}}]},
                    {"caption": "Memory now holds main 10 KB + foo 6 KB = 16 KB.",
                     "patches": [{"id": "note", "set": {"text": "resident: 10 + 6 = 16 KB"}}]},
                    {"caption": "The second call (line 4) finds foo already resident and relocated: it jumps straight in — no trap, no load, no I/O.",
                     "patches": [{"id": "cd", "set": {"current": 3}},
                                 {"id": "note", "set": {"text": "second call: direct, no trap"}}]},
                    {"caption": "A routine that is never called never occupies memory — that is the point of dynamic loading (and of overlays): memory holds only what the current execution actually needs.",
                     "patches": [{"id": "note", "set": {"text": "never called -> never loaded"}}]},
                    {"caption": "Summary: dynamic loading defers each routine until its first call: 10 KB at start, a trap + load + run-time relocation on the first call, 16 KB resident after it, and direct calls afterwards.",
                     "patches": [{"id": "note", "set": {"text": "10 KB -> trap -> 16 KB; later calls direct"}}]},
                ]}
    return responsive(build)


SCENES = {
    "os-mem-seg-translate": seg_translate,
    "os-mem-seg-protect": seg_protect,
    "os-mem-seg-sharing": seg_sharing,
    "os-mem-segpaging": segpaging_walk,
    "os-mem-segpage-fit": segpage_fit,
    "os-mem-pyq-1999a": pyq_1999a,
    "os-mem-pyq-1999b": pyq_1999b,
    "os-mem-pyq-1999c": pyq_1999c,
    "os-mem-pyq-it2006": pyq_it2006,
    "os-mem-emat": emat_scene,
    "os-mem-relocation": relocation,
    "os-mem-pyq-1998a28": pyq_1998a28,
    "os-mem-overlays": overlays,
    "os-mem-pyq-1998a51": pyq_1998a51,
    "os-mem-dynlink": dynlink,
    "os-mem-dynload": dynload,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        print(save_viz(name, fn()))
